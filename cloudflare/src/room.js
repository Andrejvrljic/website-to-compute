// Durable Object „Room“: die gemeinsame Lobby (eine Instanz für alle).
// Leitet Positionen, Outfits, Emotes und Chat in Echtzeit an alle im Raum weiter.
// Nutzt die WebSocket-Hibernation-API: Ist niemand aktiv, schläft das Objekt und kostet nichts.
import { DurableObject } from 'cloudflare:workers';
import { cleanChat, now } from './util.js';

const VEH = /^[a-z]{2,12}$/, COLOR = /^#[0-9a-fA-F]{6}$/, WEAP = /^[a-z]{2,10}$/, OUTFIT_KEYS = ['shirt', 'pants', 'hat', 'glasses', 'hair'];
const EMOTES = ['wave', 'dance', 'laugh', 'thumbs', 'heart', 'cool'];
const num = (v, lim) => (typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= lim ? Math.round(v * 100) / 100 : null);

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    // Herzschlag beantwortet Cloudflare selbst, ohne das Objekt zu wecken
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}'));
  }

  async fetch(req) {
    const id = req.headers.get('X-Player-Id'), room = req.headers.get('X-Room');
    const name = decodeURIComponent(req.headers.get('X-Player-Name') || '');
    if (!id || !room) return new Response('Fehlende Angaben', { status: 400 });
    const pair = new WebSocketPair(), [client, server] = Object.values(pair);
    // Derselbe Spieler auf einem zweiten Gerät/Tab: alte Verbindung beenden
    for (const old of this.ctx.getWebSockets(id)) { try { old.send(JSON.stringify({ t: 'err', code: 'replaced', msg: 'Du hast dich auf einem anderen Gerät angemeldet.' })); old.close(4001, 'replaced'); } catch (_) {} }
    this.ctx.acceptWebSocket(server, [id]);
    const others = this.open().filter((w) => w !== server && this.att(w).id !== id);
    const max = +this.env.MAX_PLAYERS || 40;
    if (others.length >= max) {
      server.send(JSON.stringify({ t: 'err', code: 'full', msg: `Die Stadt ist gerade voll (max. ${max} Spieler online). Versuch es gleich nochmal.` }));
      server.close(4002, 'full');
      return new Response(null, { status: 101, webSocket: client });
    }
    server.serializeAttachment({ id, name, room, s: null, o: null, lc: 0, cn: 0 });
    let chat = [];
    try {
      const { results } = await this.env.DB.prepare('SELECT player_id AS id, name, text AS m, ts FROM chat WHERE room = ? ORDER BY ts DESC LIMIT 20').bind(room).all();
      chat = results.reverse();
    } catch (e) { console.error('chat history', e); }
    server.send(JSON.stringify({ t: 'hi', id, room, max, chatOn: this.env.CHAT_ENABLED !== '0', players: others.map((w) => { const a = this.att(w); return { id: a.id, name: a.name, s: a.s, o: a.o }; }), chat }));
    this.broadcast({ t: 'j', id, name }, server);
    return new Response(null, { status: 101, webSocket: client });
  }

  att(ws) { try { return ws.deserializeAttachment() || {}; } catch (_) { return {}; } }
  open() { return this.ctx.getWebSockets().filter((w) => w.readyState === 1); }
  broadcast(msg, except) {
    const s = typeof msg === 'string' ? msg : JSON.stringify(msg);
    for (const w of this.ctx.getWebSockets()) { if (w !== except) { try { w.send(s); } catch (_) {} } }
  }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 2048) return;
    let m; try { m = JSON.parse(raw); } catch (_) { return; }
    const a = this.att(ws); if (!a.id) return;
    switch (m.t) {
      case 's': {   // Zustand: Position, Blickrichtung, Fahrzeug …
        const x = num(m.x, 5000), z = num(m.z, 5000), y = num(m.y, 500), r = num(m.r, 10);
        if (x === null || z === null) return;
        const s = { x, z, y: y || 0, r: r || 0, sp: num(m.sp, 200) || 0,
          v: typeof m.v === 'string' && VEH.test(m.v) ? m.v : null,
          c: typeof m.c === 'string' && COLOR.test(m.c) ? m.c : null,
          w: typeof m.w === 'string' && WEAP.test(m.w) ? m.w : null,
          st: Math.max(0, Math.min(5, m.st | 0)), in: !!m.in, sw: !!m.sw, a: m.a === 1 ? 1 : 0 };
        a.s = s; ws.serializeAttachment(a);
        this.broadcast(JSON.stringify({ t: 's', id: a.id, ...s }), ws);
        break;
      }
      case 'o': {   // Outfit (Kleidung aus dem Laden)
        if (!m.o || typeof m.o !== 'object') return;
        const o = {};
        for (const k of OUTFIT_KEYS) if (typeof m.o[k] === 'string' && m.o[k].length <= 24) o[k] = m.o[k];
        a.o = o; ws.serializeAttachment(a);
        this.broadcast({ t: 'o', id: a.id, o }, ws);
        break;
      }
      case 'e': {   // Emote
        if (!EMOTES.includes(m.e)) return;
        this.broadcast({ t: 'e', id: a.id, e: m.e }, ws);
        break;
      }
      case 'c': {   // Chat
        if (this.env.CHAT_ENABLED === '0') { ws.send(JSON.stringify({ t: 'err', code: 'chatoff', msg: 'Der Chat ist ausgeschaltet.' })); return; }
        const t = now();
        if (t - a.lc < 1500) { ws.send(JSON.stringify({ t: 'err', code: 'slow', msg: 'Nicht so schnell! Warte kurz.' })); return; }
        const text = cleanChat(m.m);
        if (!text) return;
        a.lc = t; ws.serializeAttachment(a);
        const msg = { t: 'c', id: a.id, name: a.name, m: text, ts: t };
        this.broadcast(msg);   // auch an den Absender (Bestätigung)
        try {
          await this.env.DB.prepare('INSERT INTO chat (room, player_id, name, text, ts) VALUES (?, ?, ?, ?, ?)').bind(a.room, a.id, a.name, text, t).run();
          if (Math.random() < 0.02) await this.env.DB.prepare('DELETE FROM chat WHERE ts < ?').bind(t - 7 * 864e5).run();
        } catch (e) { console.error('chat insert', e); }
        break;
      }
    }
  }

  async webSocketClose(ws, code) { this.left(ws); try { ws.close(code === 1005 ? 1000 : code, 'bye'); } catch (_) {} }
  async webSocketError(ws) { this.left(ws); }
  left(ws) {
    const a = this.att(ws); if (!a.id) return;
    // Hat sich derselbe Spieler neu verbunden, nicht als „weg“ melden
    if (this.ctx.getWebSockets(a.id).some((w) => w !== ws && w.readyState === 1)) return;
    this.broadcast({ t: 'l', id: a.id }, ws);
  }
}
