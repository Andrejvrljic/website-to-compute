// Nice City – Multiplayer-Server (Cloudflare Worker)
// Alle Spieler sind in einer gemeinsamen Lobby (LOBBY in wrangler.toml).
// Routen:
//   POST /api/login        {name, pin}        → {token, player}
//   GET  /api/me                              → {player}
//   GET  /api/save                            → {data, updated_at} | {data:null}
//   PUT  /api/save         {data}             → {updated_at}
//   GET  /api/board                           → Rangliste aller Spieler
//   GET  /api/health
//   GET  /ws?token=…       WebSocket → Durable Object der Lobby (Echtzeit)
// Alles andere: statische Dateien des Spiels (siehe [assets] in wrangler.toml).
import { Room } from './room.js';
import { now, cleanRoom, cleanName, randHex, sha256, pinHash, sameHex, json, fail, readJson } from './util.js';
export { Room };

const SAVE_MAX = 400 * 1024;          // max. Größe eines Spielstands
const LOCK_MS = 10 * 60 * 1000;       // Sperre nach 5 falschen PINs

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
  if (p === '/api/login' && m === 'POST') return login(req, env);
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
    const { results } = await env.DB.prepare('SELECT id, name, missions, money, last_seen FROM players WHERE room = ? ORDER BY missions DESC, money DESC, name LIMIT 60').bind(lobby(env)).all();
    return json({ room: lobby(env), players: results });
  }
  return fail(404, 'route', 'Unbekannte Adresse.');
}

const pub = (p) => ({ id: p.id, name: p.name, room: p.room });
// Es gibt nur eine gemeinsame Lobby (Name in wrangler.toml: LOBBY)
const lobby = (env) => cleanRoom(env.LOBBY) || 'WELT';

async function login(req, env) {
  const b = await readJson(req, 2048);
  const room = lobby(env), name = cleanName(b.name), pin = String(b.pin || '');   // alle in derselben Lobby
  if (!name) return fail(400, 'name', 'Name: 2–20 Zeichen (Buchstaben, Ziffern, Leerzeichen).');
  if (!/^\d{4,8}$/.test(pin)) return fail(400, 'pin', 'Die PIN muss aus 4 bis 8 Ziffern bestehen.');
  const key = name.toLowerCase(), t = now();
  let p = await env.DB.prepare('SELECT * FROM players WHERE room = ? AND name_key = ?').bind(room, key).first();
  let created = false;
  if (!p) {
    const salt = randHex(16), id = crypto.randomUUID();
    const r = await env.DB.prepare('INSERT INTO players (id, room, name, name_key, pin_hash, pin_salt, created_at, last_seen) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(room, name_key) DO NOTHING')
      .bind(id, room, name, key, await pinHash(pin, salt), salt, t, t).run();
    created = r.meta.changes > 0;
    p = await env.DB.prepare('SELECT * FROM players WHERE room = ? AND name_key = ?').bind(room, key).first();
  }
  if (!created) {
    if (p.locked_until > t) return fail(429, 'locked', `Zu viele falsche PINs. Bitte in ${Math.ceil((p.locked_until - t) / 60000)} Minuten nochmal versuchen.`);
    if (!sameHex(await pinHash(pin, p.pin_salt), p.pin_hash)) {
      const fails = p.fails + 1, lock = fails >= 5;
      await env.DB.prepare('UPDATE players SET fails = ?, locked_until = ? WHERE id = ?').bind(lock ? 0 : fails, lock ? t + LOCK_MS : 0, p.id).run();
      return fail(401, 'pin', `Falsche PIN. Den Namen „${p.name}“ gibt es schon – wenn du das nicht bist, wähle einen anderen Namen.`);
    }
  }
  const token = randHex(32);
  await env.DB.batch([
    env.DB.prepare('UPDATE players SET fails = 0, locked_until = 0, last_seen = ? WHERE id = ?').bind(t, p.id),
    env.DB.prepare('INSERT INTO sessions (token_hash, player_id, created_at, last_used) VALUES (?, ?, ?, ?)').bind(await sha256(token), p.id, t, t),
    // höchstens 10 Anmeldungen (Geräte) pro Spieler behalten
    env.DB.prepare('DELETE FROM sessions WHERE player_id = ? AND token_hash NOT IN (SELECT token_hash FROM sessions WHERE player_id = ? ORDER BY last_used DESC LIMIT 10)').bind(p.id, p.id),
  ]);
  return json({ token, player: pub(p), created });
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
  const room = lobby(env);   // alle in dieselbe Lobby, auch ältere Konten aus Raumcode-Zeiten
  const stub = env.ROOMS.get(env.ROOMS.idFromName(room), { locationHint: 'weur' });
  const h = new Headers(req.headers);
  h.set('X-Player-Id', me.id); h.set('X-Player-Name', encodeURIComponent(me.name)); h.set('X-Room', room);
  return stub.fetch(new Request(req.url, { method: 'GET', headers: h }));
}
