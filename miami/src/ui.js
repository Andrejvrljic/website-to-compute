// Eingabe (Touch, Maus, Tastatur) und HUD.
import * as W from './world.js';

export const input = { mx: 0, my: 0, camDX: 0, camDY: 0, jump: false, action: false, sprint: false, horn: false, info: false, menu: false, punch: false };
const $ = (id) => document.getElementById(id);

// ---------- Touch: Joystick links, Kamera rechts ----------
let joyId = null, joyX = 0, joyY = 0;
const camPtrs = new Map();
const JR = 60;
export function initInput() {
  const layer = $('touch'), base = $('joy'), knob = $('knob');
  const setJoy = (dx, dy) => {
    const d = Math.hypot(dx, dy), k = d > JR ? JR / d : 1;
    dx *= k; dy *= k;
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    input.mx = dx / JR; input.my = -dy / JR;
  };
  layer.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (e.pointerType !== 'mouse' && joyId === null && e.clientX < window.innerWidth * 0.45) {
      joyId = e.pointerId; joyX = e.clientX; joyY = e.clientY;
      base.style.left = joyX + 'px'; base.style.top = joyY + 'px'; base.classList.add('on');
      setJoy(0, 0);
    } else camPtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { layer.setPointerCapture(e.pointerId); } catch (_) {}
  });
  layer.addEventListener('pointermove', (e) => {
    if (e.pointerId === joyId) setJoy(e.clientX - joyX, e.clientY - joyY);
    const c = camPtrs.get(e.pointerId);
    if (c) { input.camDX += e.clientX - c.x; input.camDY += e.clientY - c.y; c.x = e.clientX; c.y = e.clientY; }
  });
  const up = (e) => {
    if (e.pointerId === joyId) { joyId = null; base.classList.remove('on'); input.mx = 0; input.my = 0; knob.style.transform = ''; }
    camPtrs.delete(e.pointerId);
  };
  layer.addEventListener('pointerup', up); layer.addEventListener('pointercancel', up); layer.addEventListener('lostpointercapture', up);

  // Buttons
  const hold = (id, key) => {
    const el = $(id);
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); input[key] = true; el.classList.add('down'); });
    const rel = (e) => { if (key !== 'action' && key !== 'info' && key !== 'menu') input[key] = false; el.classList.remove('down'); };
    el.addEventListener('pointerup', rel); el.addEventListener('pointercancel', rel); el.addEventListener('pointerleave', rel);
  };
  hold('bAction', 'action'); hold('bWeapon', 'weapon'); hold('bJump', 'jump'); hold('bHorn', 'horn'); hold('bInfo', 'info'); hold('bMenu', 'menu');

  // Tastatur
  const keys = new Set();
  const applyKeys = () => {
    if (joyId !== null) return;
    input.mx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    input.my = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
    input.sprint = keys.has('shift'); input.jump = keys.has(' '); input.horn = keys.has('h');
  };
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const k = e.key.toLowerCase();
    if (k === 'e' || k === 'f' || k === 'enter') input.action = true;
    if (k === 'i') input.info = true;
    if (k === 'q' || k === 'r') input.punch = true;
    if (k === 'x' || k === 'tab') { input.weapon = true; e.preventDefault(); }
    if (k === 'escape' || k === 'p') input.menu = true;
    keys.add(k); applyKeys();
    if (k === ' ' || k.startsWith('arrow')) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { const k = e.key.toLowerCase(); keys.delete(k); if (k === 'x' || k === 'tab') input.weapon = false; applyKeys(); });
  window.addEventListener('blur', () => { keys.clear(); applyKeys(); });
  // iOS: Zoom-Gesten verhindern
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault());
}
export function endFrameInput() { input.punch = false; input.action = false; input.info = false; input.menu = false; input.camDX = 0; input.camDY = 0; }

// ---------- HUD ----------
let toastT = 0;
export function toast(msg, dur = 3.2) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); toastT = dur; }
let bigT = 0;
export function bigLabel(msg) { const b = $('big'); b.textContent = msg; b.classList.add('on'); bigT = 3; }
export function hudTick(dt) {
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('on'); }
  if (bigT > 0) { bigT -= dt; if (bigT <= 0) $('big').classList.remove('on'); }
}
const cache = {};
const setText = (id, txt) => { if (cache[id] !== txt) { cache[id] = txt; $(id).textContent = txt; } };
export function setHud({ clock, district, speed, action, jumpLabel, info, hornLabel }) {
  setText('bHornL', hornLabel); setText('bHornI', hornLabel === 'Hupe' ? '📯' : '👊');
  setText('clock', clock); setText('district', district);
  const sp = $('speed');
  if (speed == null) sp.classList.remove('on'); else { sp.classList.add('on'); setText('speedv', String(speed)); }
  setText('bActionL', action || '–'); $('bAction').classList.toggle('off', !action);
  setText('bJumpL', jumpLabel);
  $('bInfo').classList.toggle('on', !!info);
}

// ---------- Minimap ----------
let mmCtx = null, mmSrc = null;
export function initMinimap(src) { mmSrc = src; const c = $('minimap'); mmCtx = c.getContext('2d'); }
export function drawMinimap(px, pz, heading, pois, vehicles, extras = []) {
  const c = mmCtx.canvas, S = c.width, R = 140, sc = S / (2 * R);
  const ctx = mmCtx;
  ctx.save();
  ctx.clearRect(0, 0, S, S);
  ctx.beginPath(); ctx.arc(S / 2, S / 2, S / 2 - 2, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#1d6f86'; ctx.fillRect(0, 0, S, S);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(mmSrc, px - R - W.WX0, pz - R - W.WZ0, 2 * R, 2 * R, 0, 0, S, S);
  for (const v of vehicles) {
    if (v.driven) continue;
    const x = (v.x - px) * sc + S / 2, y = (v.z - pz) * sc + S / 2;
    if (x < 0 || y < 0 || x > S || y > S) continue;
    ctx.fillStyle = v.def.water ? '#ffffff' : '#9ad1ff'; ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
  }
  for (const p of pois) {
    let x = (p.x - px) * sc, y = (p.z - pz) * sc;
    const d = Math.hypot(x, y), m = S / 2 - 9;
    if (d > m) { x *= m / d; y *= m / d; }
    ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x + S / 2, y + S / 2, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  for (const m of extras) {
    let x = (m.x - px) * sc, y = (m.z - pz) * sc;
    const d = Math.hypot(x, y), mx = S / 2 - 10;
    if (d > mx) { if (!m.clamp) continue; x *= mx / d; y *= mx / d; }
    ctx.fillStyle = m.color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    if (m.small) { ctx.beginPath(); ctx.arc(x + S / 2, y + S / 2, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); continue; }
    ctx.beginPath(); ctx.arc(x + S / 2, y + S / 2, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(m.label, x + S / 2, y + S / 2 + 0.5); ctx.textBaseline = 'alphabetic';
  }
  // Spielerpfeil
  ctx.translate(S / 2, S / 2); ctx.rotate(Math.PI - heading);
  ctx.fillStyle = '#ff3b8d'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6.5, 7); ctx.lineTo(0, 3.5); ctx.lineTo(-6.5, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(S / 2, S / 2, S / 2 - 2, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center'; ctx.fillText('N', S / 2, 15);
}

// ---------- Dialoge ----------
export function showInfo(poi, onClose) {
  $('infoTitle').textContent = poi.name; $('infoText').textContent = poi.text;
  $('info').classList.add('on');
  $('infoClose').onclick = () => { $('info').classList.remove('on'); onClose(); };
}

// ---------- Geld & Auftrag ----------
let moneyShown = -1;
export function setMoney(m, delta) {
  const el = $('money');
  if (m !== moneyShown) { el.textContent = '$' + m.toLocaleString('de-DE'); moneyShown = m; }
  if (delta) {
    const f = document.createElement('div'); f.className = 'moneyfx'; f.textContent = (delta > 0 ? '+$' : '-$') + Math.abs(delta);
    document.body.appendChild(f); setTimeout(() => f.remove(), 1600);
  }
}
export function setBank(b) { const el = $('bank'); el.textContent = b > 0 ? `🔒 Tresor: $${b.toLocaleString('de-DE')}` : ''; }
export function setObjective(text) {
  const el = $('objective');
  if (!text) { el.classList.remove('on'); return; }
  $('objText').textContent = text; el.classList.add('on');
}

// ---------- Dialoge & Wissensfragen ----------
// „✕ Verlassen“ im Gesprächs-/Fragefenster: schließt ohne Auswahl (Spielstand bleibt, wie er war)
let dlgQuit = null;
export const onDialogQuit = (f) => { dlgQuit = f; };
export function showDialog({ who, text, opts, quiz, doc }, onPick) {
  const card = $('dlg').querySelector('.card');
  if (!card.querySelector('.xQuit')) { const x = document.createElement('button'); x.className = 'xQuit'; x.textContent = '✕ Verlassen'; x.onclick = (e) => { e.stopPropagation(); if (dlgQuit) dlgQuit(); else closeDialog(); }; card.prepend(x); }
  $('dlg').classList.toggle('doc', !!doc);
  $('dlgTag').textContent = quiz ? 'WISSENSFRAGE' : doc ? 'HINWEIS' : 'GESPRÄCH';
  $('dlgTag').className = 'tag' + (quiz ? ' quiz' : '');
  $('dlgWho').textContent = who; $('dlgText').textContent = text;
  const box = $('dlgOpts'); box.innerHTML = '';
  opts.forEach((t, i) => {
    const b = document.createElement('button'); b.className = 'opt'; b.textContent = (quiz ? String.fromCharCode(65 + i) + ')  ' : '› ') + t;
    b.onclick = (e) => { e.stopPropagation(); onPick(i); };
    box.appendChild(b);
  });
  $('dlg').classList.add('on');
}
export function showFeedback({ ok, text, reward, right }, onNext) {
  $('dlgTag').textContent = ok ? 'RICHTIG' + (reward ? `  +$${reward}` : '') : 'LEIDER FALSCH';
  $('dlgTag').className = 'tag ' + (ok ? 'ok' : 'bad');
  $('dlgText').textContent = (ok ? '' : `Richtig wäre: „${right}“\n\n`) + text;
  const box = $('dlgOpts'); box.innerHTML = '';
  const b = document.createElement('button'); b.className = 'pb main'; b.textContent = 'Weiter';
  b.onclick = (e) => { e.stopPropagation(); onNext(); }; box.appendChild(b);
}
export function closeDialog() { $('dlg').classList.remove('on'); }
export function showDone({ title, reward, score, total, facts }, onClose) {
  $('doneTitle').textContent = title;
  $('doneSub').textContent = `Belohnung: $${reward} · Wissensfragen: ${score} von ${total} richtig`;
  const ul = $('doneFacts'); ul.innerHTML = '';
  for (const f of facts) { const li = document.createElement('li'); li.textContent = f; ul.appendChild(li); }
  $('done').classList.add('on');
  $('doneClose').onclick = () => { $('done').classList.remove('on'); onClose(); };
}

// ---------- Große Karte ----------
export function showBigMap(src, places, px, pz, heading, onClose, onPick) {
  const panel = $('bigmap'), cv = $('bigmapC'), list = $('bmList'), sel = $('bmSel');
  const land = window.innerWidth > window.innerHeight;
  const maxW = land ? Math.min(window.innerWidth * 0.94 - 310, 900) : Math.min(window.innerWidth * 0.9, 900), maxH = land ? window.innerHeight * 0.74 : window.innerHeight * 0.44;
  const sc = Math.min(maxW / W.WW, maxH / W.WH), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.style.width = W.WW * sc + 'px'; cv.style.height = W.WH * sc + 'px';
  cv.width = W.WW * sc * dpr; cv.height = W.WH * sc * dpr;
  list.style.maxHeight = land ? W.WH * sc + 'px' : '';
  const ctx = cv.getContext('2d');
  const X = (x) => x - W.WX0, Z = (z) => z - W.WZ0, f = 1 / sc;
  let picked = null;
  // Zeichnen: nur Kürzel in den Punkten, der Name erscheint erst beim Antippen – so überlagert sich keine Schrift
  const draw = () => {
    ctx.setTransform(dpr * sc, 0, 0, dpr * sc, 0, 0);
    ctx.fillStyle = '#1d6f86'; ctx.fillRect(0, 0, W.WW, W.WH); ctx.drawImage(src, 0, 0);
    ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    const order = [...places].sort((a, b) => (a.cat === 'mission') - (b.cat === 'mission'));
    for (const p of order) {
      const x = X(p.x), y = Z(p.z), big = p.cat === 'mission' || p.cat === 'ziel', lab = p.label || '';
      ctx.font = `800 ${(big ? 10 : 9) * f}px system-ui`;
      const w = big ? Math.max(14 * f, ctx.measureText(lab).width + 8 * f) : 14 * f, h = (big ? 16 : 14) * f;
      ctx.fillStyle = p.color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * f;
      ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = p.color === '#ffd23f' ? '#14102b' : '#fff'; ctx.fillText(lab, x, y + 0.5 * f);
    }
    if (picked) {
      const x = X(picked.x), y = Z(picked.z);
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3 * f; ctx.beginPath(); ctx.arc(x, y, 15 * f, 0, Math.PI * 2); ctx.stroke();
      ctx.font = `700 ${12 * f}px system-ui`; ctx.textAlign = x > W.WW * 0.6 ? 'right' : 'left';
      const tx = x + (ctx.textAlign === 'left' ? 19 : -19) * f;
      ctx.lineWidth = 4 * f; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText(picked.name, tx, y); ctx.fillStyle = '#fff'; ctx.fillText(picked.name, tx, y);
    }
    ctx.save(); ctx.translate(X(px), Z(pz)); ctx.rotate(Math.PI - heading); ctx.scale(1.6 * f, 1.6 * f);
    ctx.fillStyle = '#ff3b8d'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6.5, 7); ctx.lineTo(0, 3.5); ctx.lineTo(-6.5, 7); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  };
  const dist = (p) => { const d = Math.hypot(p.x - px, p.z - pz); return d > 950 ? `${(d / 1000).toFixed(1).replace('.', ',')} km` : `${Math.round(d / 10) * 10} m`; };
  const pick = (p) => {
    picked = p; draw();
    for (const b of list.querySelectorAll('.it')) b.classList.toggle('sel', b._p === p);
    sel.innerHTML = ''; sel.classList.add('on');
    const t = document.createElement('span'); t.textContent = `${p.name} · ${dist(p)}`;
    const b = document.createElement('button'); b.className = 'pb main'; b.textContent = 'Pfeil dorthin';
    b.onclick = () => { onPick && onPick(p); panel.classList.remove('on'); onClose(); };
    sel.append(t, b);
  };
  // Stationsübersicht
  list.innerHTML = ''; sel.classList.remove('on');
  const groups = [['ziel', 'Aktuelles Ziel', true], ['mission', 'Missionen (startbar)', true], ['ort', 'Orte & Läden', false], ['info', 'Sehenswürdigkeiten & Länder-Infotafeln', false]];
  for (const [cat, title, open] of groups) {
    const items = places.filter((p) => (p.cat || 'ort') === cat).sort((a, b) => (a.label || '').localeCompare(b.label || '', 'de', { numeric: true }));
    if (!items.length) continue;
    const d = document.createElement('details'); d.open = open; d.innerHTML = `<summary>${title} (${items.length})</summary>`;
    for (const p of items) {
      const b = document.createElement('button'); b.className = 'it'; b._p = p;
      b.innerHTML = `<span class="bd"></span><span class="nm"></span><small>${dist(p)}</small>`;
      b.querySelector('.bd').textContent = p.label || ''; b.querySelector('.bd').style.background = p.color; if (p.color === '#ffd23f') b.querySelector('.bd').style.color = '#14102b';
      b.querySelector('.nm').textContent = p.name;
      b.onclick = () => pick(p); d.appendChild(b);
    }
    list.appendChild(d);
  }
  cv.onpointerdown = (e) => {
    const r = cv.getBoundingClientRect(), mx = (e.clientX - r.left) / sc + W.WX0, mz = (e.clientY - r.top) / sc + W.WZ0;
    let best = null, bd = 18 / sc;
    for (const p of places) { const d = Math.hypot(p.x - mx, p.z - mz); if (d < bd) { bd = d; best = p; } }
    if (best) pick(best);
  };
  draw();
  panel.classList.add('on');
  $('bigmapClose').onclick = () => { panel.classList.remove('on'); onClose(); };
}
