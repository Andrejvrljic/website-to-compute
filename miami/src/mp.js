// Multiplayer: Mitspieler in Echtzeit sehen, Klassenchat, Rangliste und Cloud-Spielstand.
// Server: Cloudflare Worker (/api, D1-Datenbank) + Durable Object pro Klasse (/ws). Quellcode in ../../cloudflare.
// Beitreten nur mit dem Klassennamen: Jede Klasse ist ein eigener Raum. Der Name kommt aus dem Spielerprofil,
// das Gerät erzeugt pro Profil einen geheimen Schlüssel (kein Passwort, keine PIN).
// Ohne Anmeldung bleibt alles wie bisher: Das Spiel läuft komplett offline.
import * as THREE from 'three';
import * as E from './entities.js';
import * as M from './mission.js';
import * as SH from './shop.js';
import * as UI from './ui.js';

/* global __MP_SERVER__ */
const BUILD_SERVER = typeof __MP_SERVER__ !== 'undefined' ? __MP_SERVER__ : '';
const LS = 'niceCity.mp';
const SEND_MOVE = 0.2, SEND_IDLE = 2, RENDER_DELAY = 250, VIEW_DIST = 260, SAVE_DELAY = 15000;
const EMO = { wave: '👋', dance: '💃', laugh: '😂', thumbs: '👍', heart: '❤️', cool: '😎' };
const QUICK = ['Hi! 👋', 'Wo bist du?', 'Komm mal her!', 'Mission geschafft! 🎉', 'Brauche Hilfe!', 'Wettrennen?', 'Bis gleich!'];
const COLORS = ['#38bdf8', '#a3e635', '#f472b6', '#facc15', '#fb923c', '#c084fc', '#2dd4bf', '#f87171'];

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wrap = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
const colorFor = (id) => { let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return COLORS[h % COLORS.length]; };

let scene = null, hooks = {};
let cfg = { server: '', acc: {}, keys: {} };   // acc: je Spielerprofil {token, name, room, id, v}; keys: Geräteschlüssel je Profil
try { Object.assign(cfg, JSON.parse(localStorage.getItem(LS) || '{}')); } catch (_) {}
if (!cfg.keys || typeof cfg.keys !== 'object') cfg.keys = {};
if (!cfg.acc || typeof cfg.acc !== 'object') cfg.acc = {};
const saveCfg = () => { try { localStorage.setItem(LS, JSON.stringify(cfg)); } catch (_) {} };

let profileKey = '';          // lokales Profil (Kleinbuchstaben)
let account = null;           // {token, name, room, id, v}
let ws = null, wsState = 'off', retryT = null, retryN = 0, pingT = null, userClosed = false;
let myId = null, chatOn = true, syncReady = false, saveTimer = null, lastOutfit = '';
let sendAcc = 0, idleAcc = 0, last = null, panelOpen = false, boardCache = null, boardT = 0;
const remotes = new Map();
const chatLines = [];

export function server() {
  const s = (cfg.server || BUILD_SERVER || '').trim();
  if (s) return s.replace(/\/+$/, '');
  return /^https?:$/.test(location.protocol) ? location.origin : '';
}

// ---------- HTTP ----------
async function call(path, opt = {}) {
  const base = server(); if (!base) throw new Error('Kein Server eingestellt.');
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), opt.timeout || 10000);
  try {
    const r = await fetch(base + path, {
      method: opt.method || 'GET', signal: ctl.signal, keepalive: !!opt.keepalive,
      headers: { 'content-type': 'application/json', ...(account && account.token ? { authorization: 'Bearer ' + account.token } : {}) },
      body: opt.body ? JSON.stringify(opt.body) : undefined,
    });
    let data = null; try { data = await r.json(); } catch (_) {}
    if (!r.ok) { const e = new Error((data && data.msg) || `Server antwortet mit Fehler ${r.status}.`); e.status = r.status; throw e; }
    return data;
  } catch (e) {
    if (e.name === 'AbortError' || e instanceof TypeError) { const x = new Error('Server nicht erreichbar. Bist du online?'); x.status = 0; throw x; }
    throw e;
  } finally { clearTimeout(to); }
}

// ---------- Anmelden / Verbinden ----------
function deviceKey() {
  let k = cfg.keys[profileKey];
  if (!/^[0-9a-f]{64}$/.test(k || '')) { k = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, '0')).join(''); cfg.keys[profileKey] = k; saveCfg(); }
  return k;
}
async function login(room) {
  const r = await call('/api/join', { method: 'POST', body: { room, name: M.currentName(), key: deviceKey() } });
  account = { token: r.token, name: r.player.name, room: r.player.room, id: r.player.id, v: 2 };
  cfg.lastRoom = r.player.room;
  cfg.acc[profileKey] = account; saveCfg();
  await cloudSyncOnLogin();
  connect();
  return r;
}
function logout() {   // „Klasse wechseln“: Verbindung trennen, Geräteschlüssel bleibt (Rangliste/Cloud-Stand gehen mit)
  disconnect();
  if (cfg.acc[profileKey]) { delete cfg.acc[profileKey]; saveCfg(); }
  account = null; syncReady = false; boardCache = null;
  renderPanel();
}
export function connect() {
  if (!account || !server()) return;
  userClosed = false; clearTimeout(retryT);
  if (ws) { try { ws.onclose = null; ws.close(); } catch (_) {} }
  const url = server().replace(/^http/, 'ws') + '/ws?token=' + encodeURIComponent(account.token);
  setState('connecting');
  let sock;
  try { sock = new WebSocket(url); } catch (_) { scheduleRetry(); return; }
  ws = sock;
  sock.onopen = () => { retryN = 0; last = null; lastOutfit = ''; };
  sock.onmessage = (ev) => { let m; try { m = JSON.parse(ev.data); } catch (_) { return; } onMessage(m); };
  sock.onclose = (ev) => {
    if (ws !== sock) return;
    ws = null; clearInterval(pingT); clearRemotes();
    if (userClosed || ev.code === 4001 || ev.code === 4002) { setState('off'); return; }
    scheduleRetry();
  };
  sock.onerror = () => {};
  clearInterval(pingT);
  pingT = setInterval(() => { if (ws && ws.readyState === 1) ws.send('{"t":"ping"}'); }, 25000);
}
function disconnect() {
  userClosed = true; clearTimeout(retryT); clearInterval(pingT);
  if (ws) { try { ws.close(1000); } catch (_) {} ws = null; }
  clearRemotes(); setState('off');
}
async function scheduleRetry() {
  setState('connecting');
  retryN++;
  if (retryN === 3) {   // Anmeldung abgelaufen?
    try { await call('/api/me'); } catch (e) { if (e.status === 401) { UI.toast('🌐 Multiplayer: Bitte deine Klasse neu eingeben.', 4); logout(); return; } }
  }
  clearTimeout(retryT);
  retryT = setTimeout(connect, Math.min(30000, 1000 * 2 ** Math.min(retryN, 5)));
}
function send(o) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }
function setState(s) {
  wsState = s;
  const b = $('bNet'); if (b) { b.classList.toggle('online', s === 'online'); b.classList.toggle('connecting', s === 'connecting'); }
  updateBadge(); if (panelOpen) renderPanel();
}
function updateBadge() { const n = $('bNetN'); if (n) n.textContent = wsState === 'online' ? String(remotes.size + 1) : ''; }

// ---------- Nachrichten vom Server ----------
function onMessage(m) {
  switch (m.t) {
    case 'hi':
      myId = m.id; chatOn = m.chatOn !== false; clearRemotes();
      for (const p of m.players || []) { const r = addRemote(p.id, p.name); if (p.o) setOutfit(r, p.o); if (p.s) pushState(r, p.s); }
      chatLines.length = 0;
      for (const c of m.chat || []) chatLines.push({ name: c.name, m: c.m, ts: c.ts, mine: c.id === myId, old: true });
      setState('online'); renderChat();
      UI.toast(`🌐 Online in Klasse ${m.room} · ${remotes.size ? (remotes.size === 1 ? '1 weiterer Spieler da' : remotes.size + ' weitere Spieler da') : 'noch allein hier'}`, 3.5);
      break;
    case 'j': { addRemote(m.id, m.name); sysLine(`${m.name} ist da.`); updateBadge(); if (panelOpen) renderPanel(); break; }
    case 'l': { const r = remotes.get(m.id); if (r) { sysLine(`${r.name} ist gegangen.`); removeRemote(r); } updateBadge(); if (panelOpen) renderPanel(); break; }
    case 's': { const r = remotes.get(m.id); if (r) pushState(r, m); break; }
    case 'o': { const r = remotes.get(m.id); if (r) setOutfit(r, m.o); break; }
    case 'e': { const r = remotes.get(m.id); if (r) { r.emote = m.e; r.emoteT = 3.5; drawTag(r); } break; }
    case 'c': {
      chatLines.push({ name: m.name, m: m.m, ts: m.ts, mine: m.id === myId });
      if (chatLines.length > 60) chatLines.shift();
      const r = remotes.get(m.id); if (r) { r.bubble = m.m; r.bubbleT = 6; drawTag(r); }
      renderChat(); break;
    }
    case 'err':
      UI.toast('🌐 ' + (m.msg || 'Fehler'), 3.5);
      if (m.code === 'replaced' || m.code === 'full') userClosed = true;
      break;
  }
}
function sysLine(t) { chatLines.push({ sys: true, m: t, ts: Date.now() }); renderChat(); }

// ---------- Mitspieler darstellen ----------
function addRemote(id, name) {
  let r = remotes.get(id);
  if (r) { r.name = name; drawTag(r); return r; }
  const { g, parts } = E.makePersonGroup({ shirt: '#ff5fa2', skin: '#d9a77c', hair: '#2b1d14', pants: '#f2f2f2' });
  g.visible = false; scene.add(g);
  const cvs = document.createElement('canvas'); cvs.width = 512; cvs.height = 160;
  const tex = new THREE.CanvasTexture(cvs); tex.colorSpace = THREE.SRGBColorSpace;
  const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  tag.center.set(0.5, 0); tag.renderOrder = 900; tag.visible = false; scene.add(tag);
  r = { id, name, color: colorFor(id), g, parts, tag, cvs, tex, veh: null, buf: [], cur: null, phase: 0, st: 0, emote: null, emoteT: 0, bubble: null, bubbleT: 0, o: null };
  remotes.set(id, r); drawTag(r);
  return r;
}
function removeRemote(r) {
  scene.remove(r.g); scene.remove(r.tag); r.tex.dispose(); r.tag.material.dispose();
  if (r.veh) scene.remove(r.veh.g);
  remotes.delete(r.id);
}
function clearRemotes() { for (const r of [...remotes.values()]) removeRemote(r); updateBadge(); }
function setOutfit(r, o) { r.o = o; try { SH.applyOutfit(o, r.parts); } catch (_) {} }
function pushState(r, s) {
  const t = performance.now();
  r.buf.push({ t, x: s.x, z: s.z, y: s.y || 0, r: s.r || 0, sp: s.sp || 0, v: s.v || null, c: s.c || null, w: s.w || null, in: !!s.in, sw: !!s.sw, a: s.a || 0 });
  if (r.buf.length > 12) r.buf.shift();
  if ((s.st | 0) !== r.st) { r.st = s.st | 0; drawTag(r); }
}
function sample(r, t) {
  const b = r.buf; if (!b.length) return null;
  if (t <= b[0].t) return b[0];
  for (let i = b.length - 1; i >= 0; i--) {
    if (b[i].t > t) continue;
    const a = b[i], c = b[i + 1];
    if (!c || c.v !== a.v || Math.hypot(c.x - a.x, c.z - a.z) > 60) return a;   // kein Gleiten bei Ein-/Aussteigen oder Teleport
    const k = (t - a.t) / Math.max(1, c.t - a.t);
    return { ...a, x: a.x + (c.x - a.x) * k, z: a.z + (c.z - a.z) * k, y: a.y + (c.y - a.y) * k, r: a.r + wrap(c.r - a.r) * k, sp: a.sp + (c.sp - a.sp) * k };
  }
  return b[b.length - 1];
}
function roundRect(x, X, Y, w, h, rad) { x.beginPath(); x.moveTo(X + rad, Y); x.arcTo(X + w, Y, X + w, Y + h, rad); x.arcTo(X + w, Y + h, X, Y + h, rad); x.arcTo(X, Y + h, X, Y, rad); x.arcTo(X, Y, X + w, Y, rad); x.closePath(); }
function drawTag(r) {
  const x = r.cvs.getContext('2d'), W = r.cvs.width, H = r.cvs.height;
  x.clearRect(0, 0, W, H);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  // Sprechblase (Chat) bzw. Emote über dem Namen
  if (r.bubbleT > 0 && r.bubble) {
    x.font = '600 30px system-ui, sans-serif';
    let t = r.bubble; while (x.measureText(t).width > W - 40 && t.length > 4) t = t.slice(0, -2);
    if (t !== r.bubble) t = t.slice(0, -1) + '…';
    const w = Math.min(W - 8, x.measureText(t).width + 36);
    x.fillStyle = 'rgba(255,255,255,0.95)'; roundRect(x, (W - w) / 2, 6, w, 54, 18); x.fill();
    x.fillStyle = '#1b1240'; x.fillText(t, W / 2, 34);
  } else if (r.emoteT > 0 && r.emote) { x.font = '52px system-ui, sans-serif'; x.fillText(EMO[r.emote] || '', W / 2, 34); }
  x.font = '800 36px system-ui, sans-serif';
  const stars = r.st ? '  ' + '★'.repeat(r.st) : '', nw = x.measureText(r.name).width, sw = stars ? x.measureText(stars).width : 0;
  const w = Math.min(W - 8, nw + sw + 40);
  x.fillStyle = 'rgba(15,10,35,0.78)'; roundRect(x, (W - w) / 2, 78, w, 60, 20); x.fill();
  x.lineWidth = 4; x.strokeStyle = r.color; x.stroke();
  const x0 = W / 2 - (nw + sw) / 2; x.textAlign = 'left';
  x.fillStyle = '#ffffff'; x.fillText(r.name, x0, 109);
  if (stars) { x.fillStyle = '#ffd23f'; x.fillText(stars, x0 + nw, 109); }
  r.tex.needsUpdate = true;
}
function updateRemotes(dt, cam) {
  const t = performance.now() - RENDER_DELAY;
  for (const r of remotes.values()) {
    const s = sample(r, t);
    if (!s) continue;
    r.cur = s;
    const d = cam ? Math.hypot(s.x - cam.x, s.z - cam.z) : 0, show = d < VIEW_DIST;
    // Fahrzeug
    if (s.v) {
      if (!r.veh || r.veh.type !== s.v || (s.c && r.veh.color !== s.c)) {
        if (r.veh) scene.remove(r.veh.g);
        r.veh = E.makeVehicleVisual(s.v, s.c); scene.add(r.veh.g);
      }
      const v = r.veh; v.g.visible = show;
      v.g.position.set(s.x, s.y, s.z); v.g.rotation.y = s.r;
      if (v.prop) v.prop.rotation.z += dt * 30;
      if (v.beacon) { const on = Math.floor(performance.now() / 250) % 2 === 0; v.beacon[0].visible = on; v.beacon[1].visible = !on; }
      r.g.visible = false;
    } else {
      if (r.veh) { scene.remove(r.veh.g); r.veh = null; }
      r.g.visible = show;
      r.g.position.set(s.x, s.sw ? -0.75 : s.y, s.z); r.g.rotation.y = s.r; r.g.rotation.x = s.sw ? 1.2 : 0;
      r.phase += dt * (s.sw ? 4 : 2.1 * s.sp + 0.01);
      E.animatePerson(r.parts, r.phase, Math.min(1, s.sp / 4), s.sw ? 'swim' : s.y > 0.5 ? 'air' : 'walk');
      r.parts.torso.rotation.y = 0;
      if (s.a) r.parts.armR.rotation.x = -1.6;                                         // zuschlagen
      if (r.emoteT > 0 && r.emote === 'wave') r.parts.armR.rotation.x = -2.7 + Math.sin(performance.now() / 120) * 0.35;
      if (r.emoteT > 0 && r.emote === 'dance') { r.g.rotation.y += performance.now() / 300; r.parts.armL.rotation.x = r.parts.armR.rotation.x = -2.5 + Math.sin(performance.now() / 150) * 0.6; }
    }
    // Namensschild: wächst mit der Entfernung, damit es lesbar bleibt
    const top = s.v ? 2.9 : 2.2, k = Math.max(1, d / 22);
    r.tag.visible = show;
    r.tag.position.set(s.x, (s.v ? s.y : s.sw ? -0.75 : s.y) + top, s.z);
    r.tag.scale.set(4.8 * k, 1.5 * k, 1);
    if (r.emoteT > 0) { r.emoteT -= dt; if (r.emoteT <= 0) drawTag(r); }
    if (r.bubbleT > 0) { r.bubbleT -= dt; if (r.bubbleT <= 0) drawTag(r); }
  }
}

// ---------- eigenen Zustand senden ----------
function sendState(dt) {
  if (!ws || ws.readyState !== 1 || wsState !== 'online') return;
  const p = E.state.player; if (!p) return;
  const v = p.inVeh, o = v || p;
  const s = { t: 's', x: +o.x.toFixed(2), z: +o.z.toFixed(2), y: +(o.y || 0).toFixed(2), r: +(v ? v.h : p.rot).toFixed(3), sp: +Math.abs(v ? v.speed : p.speed || 0).toFixed(1),
    v: v ? v.type : null, c: v ? v.color : null, w: p.weapon || null, st: Math.floor(hooks.wanted ? hooks.wanted() : 0), in: !!(hooks.indoor && hooks.indoor()), sw: !!p.swim, a: p.punchT > 0 ? 1 : 0 };
  sendAcc += dt; idleAcc += dt;
  const moved = !last || Math.hypot(s.x - last.x, s.z - last.z) > 0.05 || Math.abs(wrap(s.r - last.r)) > 0.03 || s.v !== last.v || s.c !== last.c || s.st !== last.st || s.a !== last.a || Math.abs(s.y - last.y) > 0.1;
  if ((moved && sendAcc >= SEND_MOVE) || idleAcc >= SEND_IDLE) {
    send(s); last = s; sendAcc = 0; idleAcc = 0;
  }
  const of = JSON.stringify(M.save.outfit || {});
  if (of !== lastOutfit) { lastOutfit = of; send({ t: 'o', o: M.save.outfit || {} }); }
}

// ---------- Cloud-Spielstand ----------
const mis = (n) => `${n} Mission${n === 1 ? '' : 'en'}`;
const progress = (d) => ({ m: (d && Array.isArray(d.finished) ? d.finished.length : 0), money: Math.round(((d && d.money) || 0) + ((d && d.bank) || 0)) });
let pendingCloud = null;   // Cloud-Stand, über den die Spielerin/der Spieler noch entscheiden muss
async function cloudSyncOnLogin() {
  syncReady = false; pendingCloud = null;
  try {
    const r = await call('/api/save');
    const loc = progress(M.save), cl = progress(r.data);
    if (!r.data) { syncReady = true; await uploadSave(); return; }
    const localEmpty = loc.m === 0 && loc.money <= 0;
    if (localEmpty) { applyCloud(r.data); return; }
    if (cl.m === loc.m && cl.money === loc.money) { syncReady = true; return; }
    pendingCloud = r.data;   // Entscheidung im Fenster
    if (!panelOpen) openPanel();
    renderPanel();
  } catch (e) { UI.toast('🌐 Cloud-Spielstand: ' + e.message, 4); syncReady = true; }
}
function applyCloud(data) {
  try { M.importData(data); hooks.profileLoaded && hooks.profileLoaded(); UI.toast('☁️ Spielstand aus der Cloud geladen!', 3.5); }
  catch (_) { UI.toast('☁️ Der Cloud-Spielstand ist beschädigt – dein lokaler Stand bleibt.', 4); }
  pendingCloud = null; syncReady = true; renderPanel();
}
async function uploadSave(keepalive) {
  if (!account || !syncReady || !M.save.name) return;
  clearTimeout(saveTimer); saveTimer = null;
  try { await call('/api/save', { method: 'PUT', body: { data: M.save }, keepalive: !!keepalive && JSON.stringify(M.save).length < 60000 }); boardT = 0; }
  catch (e) { if (e.status === 401) { UI.toast('🌐 Bitte deine Klasse neu eingeben.', 4); logout(); } }
}
function scheduleSave() { if (!account || !syncReady || saveTimer) return; saveTimer = setTimeout(() => { saveTimer = null; uploadSave(); }, SAVE_DELAY); }

// ---------- Oberfläche ----------
function renderChat() {
  const box = $('mpChat'); if (!box) return;
  const nowT = Date.now();
  box.innerHTML = chatLines.slice(-6).map((c) => {
    const fresh = !c.old && nowT - c.ts < 14000;
    return `<div class="${fresh ? 'on' : ''}${c.sys ? ' sys' : ''}">${c.sys ? esc(c.m) : `<b>${esc(c.name)}:</b> ${esc(c.m)}`}</div>`;
  }).join('');
  const log = $('mpLog');
  if (log) { log.innerHTML = chatLines.map((c) => c.sys ? `<div class="sys">${esc(c.m)}</div>` : `<div class="${c.mine ? 'mine' : ''}"><b>${esc(c.name)}</b> ${esc(c.m)}</div>`).join('') || '<div class="sys">Noch keine Nachrichten.</div>'; log.scrollTop = log.scrollHeight; }
}
export function openPanel(focusChat) {
  if (panelOpen) { if (focusChat) setTimeout(() => $('mpMsg') && $('mpMsg').focus(), 30); return; }
  panelOpen = true; hooks.pause && hooks.pause(true);
  $('mpPanel').classList.add('on'); renderPanel();
  if (focusChat) setTimeout(() => $('mpMsg') && $('mpMsg').focus(), 30);
}
function closePanel() {
  panelOpen = false; $('mpPanel').classList.remove('on');
  const a = document.activeElement; if (a && a.blur) a.blur();
  hooks.pause && hooks.pause(false);
}
async function loadBoard() {
  if (!account) return;
  try { boardCache = await call('/api/board'); boardT = performance.now(); if (panelOpen) renderBoard(); } catch (_) {}
}
function renderBoard() {
  const el = $('mpBoard'); if (!el) return;
  if (!boardCache) { el.innerHTML = '<p class="mpNote">Rangliste wird geladen …</p>'; return; }
  const online = new Set([myId, ...remotes.keys()]);
  el.innerHTML = `<table><tr><th>#</th><th>Name</th><th>Missionen</th><th>Geld</th></tr>${boardCache.players.map((p, i) =>
    `<tr class="${p.id === myId ? 'me' : ''}"><td>${i + 1}</td><td>${online.has(p.id) && wsState === 'online' ? '<i class="dot"></i>' : ''}${esc(p.name)}</td><td>${p.missions}</td><td>$${(p.money || 0).toLocaleString('de-DE')}</td></tr>`).join('')}</table>`;
}
function renderPanel() {
  const body = $('mpBody'); if (!body || !panelOpen) return;
  if (!server()) {
    body.innerHTML = `<p class="mpNote">Für den Multiplayer muss das Spiel über den Nice-City-Server laufen (Cloudflare). Trag hier die Adresse ein:</p>
      <input id="mpSrv" placeholder="https://nice-city.….workers.dev"><div class="row"><button class="pb" id="mpSrvOk">Speichern</button></div>`;
    $('mpSrvOk').onclick = () => { cfg.server = $('mpSrv').value.trim(); saveCfg(); renderPanel(); };
    return;
  }
  if (!account) {
    const nm = M.currentName() || '';
    body.innerHTML = `<p class="mpNote">Gib den Namen deiner <b>Klasse</b> ein. Alle, die dieselbe Klasse eingeben, sind mit dir in derselben Stadt. Du spielst als <b>${esc(nm)}</b>.</p>
      <label>Klasse<input id="mpRoom" autocomplete="off" autocapitalize="characters" maxlength="24" placeholder="z. B. 8b" value="${esc(cfg.lastRoom || '')}"></label>
      <p class="mpErr" id="mpErr"></p>
      <div class="row"><button class="pb main" id="mpJoin">🌐 Beitreten</button></div>
      <details class="mpAdv"><summary>Erweitert</summary><label>Server<input id="mpSrv" value="${esc(cfg.server || '')}" placeholder="${esc(server())}"></label><button class="pb small" id="mpSrvOk">Server speichern</button></details>`;
    const go = async () => {
      const room = $('mpRoom').value, btn = $('mpJoin');
      if (!room.trim()) { $('mpErr').textContent = 'Bitte deine Klasse eingeben.'; return; }
      btn.disabled = true; btn.textContent = 'Verbinde …'; $('mpErr').textContent = '';
      try { await login(room); renderPanel(); loadBoard(); }
      catch (e) { $('mpErr').textContent = e.message; btn.disabled = false; btn.textContent = '🌐 Beitreten'; }
    };
    $('mpJoin').onclick = go;
    $('mpRoom').addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    setTimeout(() => { const i = $('mpRoom'); if (i && !i.value) i.focus(); }, 50);
    $('mpSrvOk').onclick = () => { cfg.server = $('mpSrv').value.trim(); saveCfg(); UI.toast('Server gespeichert.'); renderPanel(); };
    return;
  }
  const st = { online: '🟢 online', connecting: '🟡 verbinde …', off: '⚪ getrennt' }[wsState];
  let html = `<div class="mpHead"><div><b>${esc(account.name)}</b> · Klasse <b>${esc(account.room)}</b><br><small>${st}${wsState === 'online' ? ` · ${remotes.size + 1} Spieler` : ''}</small></div>
    <div>${wsState === 'off' ? '<button class="pb small" id="mpConn">Verbinden</button>' : '<button class="pb small" id="mpDisc">Trennen</button>'} <button class="pb small" id="mpOut">Klasse wechseln</button></div></div>`;
  if (pendingCloud) {
    const c = progress(pendingCloud), l = progress(M.save);
    html += `<div class="mpAsk"><b>☁️ Welchen Spielstand möchtest du benutzen?</b>
      <div class="row"><button class="pb" id="mpUseCloud">Cloud: ${mis(c.m)}, $${c.money.toLocaleString('de-DE')}</button><button class="pb" id="mpUseLocal">Dieses iPad: ${mis(l.m)}, $${l.money.toLocaleString('de-DE')}</button></div>
      <small>Der andere Stand wird dabei überschrieben.</small></div>`;
  }
  html += `<h3>💬 Chat</h3><div id="mpLog"></div>`;
  html += chatOn ? `<div class="mpSend"><input id="mpMsg" maxlength="140" autocomplete="off" placeholder="Nachricht … (freundlich bleiben!)"><button class="pb" id="mpSendB">Senden</button></div>
    <div class="mpQuick">${QUICK.map((q, i) => `<button class="pb small" data-q="${i}">${esc(q)}</button>`).join('')}</div>` : '<p class="mpNote">Der Chat ist ausgeschaltet.</p>';
  html += `<div class="mpQuick mpEmo">${Object.entries(EMO).map(([k, v]) => `<button class="pb small" data-e="${k}">${v}</button>`).join('')}</div>`;
  html += `<h3>🏆 Rangliste Klasse ${esc(account.room)}</h3><div id="mpBoard"></div>
    <div class="row"><button class="pb small" id="mpUp">☁️ Jetzt in der Cloud sichern</button></div>`;
  body.innerHTML = html;
  renderChat(); renderBoard();
  if (!boardCache || performance.now() - boardT > 20000) loadBoard();
  const sendMsg = (t) => { t = (t || '').trim(); if (!t) return; if (wsState !== 'online') { UI.toast('Nicht verbunden.'); return; } send({ t: 'c', m: t }); };
  if ($('mpSendB')) {
    $('mpSendB').onclick = () => { sendMsg($('mpMsg').value); $('mpMsg').value = ''; $('mpMsg').focus(); };
    $('mpMsg').addEventListener('keydown', (e) => { if (e.key === 'Enter') { sendMsg($('mpMsg').value); $('mpMsg').value = ''; } if (e.key === 'Escape') closePanel(); });
  }
  body.querySelectorAll('[data-q]').forEach((b) => b.onclick = () => sendMsg(QUICK[+b.dataset.q]));
  body.querySelectorAll('[data-e]').forEach((b) => b.onclick = () => { send({ t: 'e', e: b.dataset.e }); UI.toast(EMO[b.dataset.e], 1); closePanel(); });
  if ($('mpConn')) $('mpConn').onclick = () => connect();
  if ($('mpDisc')) $('mpDisc').onclick = () => disconnect();
  $('mpOut').onclick = () => logout();
  $('mpUp').onclick = async () => { await uploadSave(); UI.toast('☁️ In der Cloud gesichert.'); loadBoard(); };
  if ($('mpUseCloud')) {
    $('mpUseCloud').onclick = () => applyCloud(pendingCloud);
    $('mpUseLocal').onclick = async () => { pendingCloud = null; syncReady = true; await uploadSave(); UI.toast('☁️ Dein iPad-Spielstand ist jetzt in der Cloud.'); renderPanel(); };
  }
}

// ---------- öffentliche Schnittstelle ----------
export function init(sc, h) {
  scene = sc; hooks = h || {};
  M.onPersist(() => scheduleSave());
  $('bNet').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (hooks.canOpen && !hooks.canOpen()) return; openPanel(); });
  $('mpClose').onclick = () => closePanel();
  $('mpPanel').addEventListener('pointerdown', (e) => { if (e.target === $('mpPanel')) closePanel(); });
  // T = Chat (Tastatur)
  addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.key.toLowerCase() === 't' && account && (!hooks.canOpen || hooks.canOpen())) { e.preventDefault(); openPanel(true); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { if (saveTimer) uploadSave(true); }
    else if (account && !userClosed && (!ws || ws.readyState > 1)) connect();
  });
  setInterval(renderChat, 3000);   // alte Zeilen ausblenden
}
// Wird beim Start/Wechsel eines lokalen Spielerprofils aufgerufen
export function onProfile(name) {
  const key = (name || '').trim().toLowerCase();
  if (key === profileKey && account) return;
  disconnect(); profileKey = key; account = null; syncReady = false; boardCache = null; pendingCloud = null;
  $('bNet').classList.add('on');
  const a = cfg.acc[key];
  // ältere Konten (Name + PIN) gelten nicht mehr
  if (a && a.token && a.v === 2 && server()) { account = a; syncReady = false; cloudSyncOnLogin().then(() => connect()); }
}
export function update(dt, cam) {
  if (!scene) return;
  sendState(dt);
  if (remotes.size) updateRemotes(dt, cam);
}
export function mapMarkers() {
  const out = [];
  for (const r of remotes.values()) if (r.cur && !r.cur.in) out.push({ x: r.cur.x, z: r.cur.z, color: r.color, label: (r.name[0] || '?').toUpperCase(), clamp: true, name: r.name });
  return out;
}
export const debug = { get remotes() { return remotes; }, get account() { return account; }, get state() { return wsState; }, get chat() { return chatLines; }, cfg, login, logout, connect, disconnect, uploadSave, send, server };
