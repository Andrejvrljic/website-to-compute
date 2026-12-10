// Nice City – Multiplayer-Server (Cloudflare Worker)
// Jede Klasse ist ein eigener Raum. Beitreten nur mit dem Klassennamen; der Spielername kommt aus dem Spiel.
// Jedes Gerät erzeugt pro Spielerprofil einen geheimen Schlüssel (64 Hex-Zeichen) – er ist zugleich das Anmelde-Token.
// Routen:
//   POST /api/join         {room, name, key}  → {token, player}   (legt das Konto an oder aktualisiert Klasse/Name)
//   GET  /api/me                              → {player}
//   GET  /api/save                            → {data, updated_at} | {data:null}
//   PUT  /api/save         {data}             → {updated_at}
//   GET  /api/board                           → Rangliste der eigenen Klasse
//   GET  /api/health
//   GET  /ws?token=…       WebSocket → Durable Object der Klasse (Echtzeit)
// Alles andere: statische Dateien des Spiels (siehe [assets] in wrangler.toml).
import { Room } from './room.js';
import { now, cleanRoom, cleanName, sha256, json, fail, readJson } from './util.js';
export { Room };

const SAVE_MAX = 400 * 1024;          // max. Größe eines Spielstands

function corsHeaders(env, origin) {
  const allowed = String(env.ALLOWED_ORIGINS || '*').split(',').map((s) => s.trim()).filter(Boolean);
  const o = allowed.includes('*') ? '*' : (origin && allowed.includes(origin) ? origin : allowed[0] || '');
  return { 'access-control-allow-origin': o, 'access-control-allow-methods': 'GET,POST,PUT,OPTIONS', 'access-control-allow-headers': 'authorization,content-type', 'access-control-max-age': '86400', vary: 'Origin' };
}
function withCors(res, env, origin) {
  const h = new Headers(res.headers);
  for (const [k, v] of Object.entries(corsHeaders(env, origin))) h.set(k, v);
  return new Response(res.body, { status: res.status, headers: h });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), origin = req.headers.get('Origin');
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(env, origin) });
    try {
      if (url.pathname === '/ws') return await websocket(req, env, url);
      if (url.pathname.startsWith('/api/')) return withCors(await api(req, env, url, ctx), env, origin);
      return new Response('Nicht gefunden', { status: 404 });
    } catch (e) {
      const status = e.status || 500;
      if (status === 500) console.error(e);
      return withCors(fail(status, 'server', status === 500 ? 'Serverfehler – bitte später nochmal versuchen.' : e.message), env, origin);
    }
  },
};

async function api(req, env, url, ctx) {
  const p = url.pathname.replace(/\/+$/, ''), m = req.method;
  if (p === '/api/health') return json({ ok: true, t: now() });
  if (p === '/api/join' && m === 'POST') return join(req, env);
  const me = await auth(req, env, url, ctx);
  if (!me) return fail(401, 'auth', 'Bitte neu anmelden.');
  if (p === '/api/me' && m === 'GET') return json({ player: pub(me) });
  if (p === '/api/save' && m === 'GET') {
    const r = await env.DB.prepare('SELECT data, updated_at FROM saves WHERE player_id = ?').bind(me.id).first();
    return json(r ? { data: JSON.parse(r.data), updated_at: r.updated_at } : { data: null, updated_at: 0 });
  }
  if (p === '/api/save' && m === 'PUT') {
    const b = await readJson(req, SAVE_MAX);
    if (!b.data || typeof b.data !== 'object' || Array.isArray(b.data)) return fail(400, 'data', 'Kein gültiger Spielstand.');
    const d = b.data, t = now();
    const missions = Array.isArray(d.finished) ? d.finished.length : 0;
    const money = Math.max(-1e9, Math.min(1e9, Math.round((+d.money || 0) + (+d.bank || 0))));
    await env.DB.batch([
      env.DB.prepare('INSERT INTO saves (player_id, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(player_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at').bind(me.id, JSON.stringify(d), t),
      env.DB.prepare('UPDATE players SET missions = ?, money = ?, last_seen = ? WHERE id = ?').bind(missions, money, t, me.id),
    ]);
    return json({ updated_at: t });
  }
  if (p === '/api/board' && m === 'GET') {
    const { results } = await env.DB.prepare('SELECT id, name, missions, money, last_seen FROM players WHERE room = ? ORDER BY missions DESC, money DESC, name LIMIT 60').bind(me.room).all();
    return json({ room: me.room, players: results });
  }
  return fail(404, 'route', 'Unbekannte Adresse.');
}

const pub = (p) => ({ id: p.id, name: p.name, room: p.room });

async function join(req, env) {
  const b = await readJson(req, 2048);
  const room = cleanRoom(b.room), name = cleanName(b.name), key = String(b.key || '');
  if (!room) return fail(400, 'room', 'Klasse: 2–24 Buchstaben oder Ziffern (z. B. 8b oder Q1 Bio).');
  if (!name) return fail(400, 'name', 'Dein Spielername passt nicht (1–20 Zeichen: Buchstaben, Ziffern, Leerzeichen). Starte das Spiel mit einem anderen Namen.');
  if (!/^[0-9a-f]{64}$/.test(key)) return fail(400, 'key', 'Ungültiger Geräteschlüssel – bitte die Seite neu laden.');
  const kh = await sha256(key), t = now();
  let p = await env.DB.prepare('SELECT * FROM players WHERE dev_hash = ?').bind(kh).first();
  if (p) {
    await env.DB.prepare('UPDATE players SET room = ?, name = ?, last_seen = ? WHERE id = ?').bind(room, name, t, p.id).run();
    p = { ...p, room, name };
  } else {
    const id = crypto.randomUUID();
    // name_key = id: Namen dürfen in einer Klasse doppelt vorkommen (zwei „Max“ stören sich nicht)
    await env.DB.prepare("INSERT INTO players (id, room, name, name_key, pin_hash, pin_salt, dev_hash, created_at, last_seen) VALUES (?, ?, ?, ?, '-', '-', ?, ?, ?)")
      .bind(id, room, name, id, kh, t, t).run();
    p = { id, room, name };
  }
  await env.DB.prepare('INSERT INTO sessions (token_hash, player_id, created_at, last_used) VALUES (?, ?, ?, ?) ON CONFLICT(token_hash) DO UPDATE SET last_used = excluded.last_used').bind(kh, p.id, t, t).run();
  return json({ token: key, player: pub(p) });
}

async function auth(req, env, url, ctx) {
  const h = req.headers.get('authorization') || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : url.searchParams.get('token');
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return null;
  const th = await sha256(token);
  const r = await env.DB.prepare('SELECT s.last_used, p.id, p.name, p.room FROM sessions s JOIN players p ON p.id = s.player_id WHERE s.token_hash = ?').bind(th).first();
  if (!r) return null;
  const t = now();
  if (t - r.last_used > 3600e3) {   // höchstens stündlich schreiben
    const w = env.DB.batch([env.DB.prepare('UPDATE sessions SET last_used = ? WHERE token_hash = ?').bind(t, th), env.DB.prepare('UPDATE players SET last_seen = ? WHERE id = ?').bind(t, r.id)]);
    if (ctx) ctx.waitUntil(w); else await w;
  }
  return r;
}

async function websocket(req, env, url) {
  if ((req.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') return new Response('WebSocket erwartet', { status: 426 });
  const me = await auth(req, env, url, null);
  if (!me) return new Response('Bitte neu anmelden', { status: 401 });
  const room = me.room;
  const stub = env.ROOMS.get(env.ROOMS.idFromName(room), { locationHint: 'weur' });
  const h = new Headers(req.headers);
  h.set('X-Player-Id', me.id); h.set('X-Player-Name', encodeURIComponent(me.name)); h.set('X-Room', room);
  return stub.fetch(new Request(req.url, { method: 'GET', headers: h }));
}
