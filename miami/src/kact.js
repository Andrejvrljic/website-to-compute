// Interaktive Missions-Aktionen: Sammeln, Verfolgen, Beschatten, Kurierfahrt mit Zeitlimit,
// Checkpoint-Rennen, Reaktionstest und Gedächtnisspiel. Jede Aktion liefert ein Ziel für den Navigationspfeil.
import * as THREE from 'three';
import * as W from './world.js';
import * as E from './entities.js';
import * as UI from './ui.js';

// ---------- Verlassen-Knopf: Jedes Overlay hat „✕ Verlassen“. Timer und Animationen eines verlassenen Overlays laufen nicht weiter. ----------
let ovGen = 0, curGen = 0, quitDefault = null;
const killed = new Set();
const _st = window.setTimeout.bind(window), _si = window.setInterval.bind(window), _raf = window.requestAnimationFrame.bind(window);
function setTimeout(fn, ms) { const g = curGen; return _st(() => { if (!killed.has(g)) fn(); }, ms); }
function setInterval(fn, ms) { const g = curGen; const id = _si(() => { if (killed.has(g)) { clearInterval(id); return; } fn(); }, ms); return id; }
function requestAnimationFrame(fn) { const g = curGen; return _raf((t) => { if (!killed.has(g)) fn(t); }); }
export const timers = { setTimeout, setInterval, requestAnimationFrame };
export const setQuitDefault = (f) => { quitDefault = f; };
// o.cleanup: lokales Aufräumen (Animation stoppen); o.onQuit: ersetzt die Standardbehandlung (Aktion abbrechen)
export function quitOverlay(o) {
  if (!o || !o.isConnected) return;
  killed.add(o.__gen); if (curGen === o.__gen) curGen = 0;
  try { o.cleanup && o.cleanup(); } catch (e) { console.warn(e); }
  o.remove(); busy(false); hud(null);
  if (o.onQuit) o.onQuit(); else if (quitDefault) quitDefault();
}
let scene = null, busy = () => {};
export const setScene = (s, b) => { scene = s; if (b) busy = b; };
const rnd = (a, b) => a + Math.random() * (b - a);
const clear = (x, z, r) => {
  const t = W.terrainAt(x, z);
  if (!(W.walkable(t) || t === W.T.ROAD)) return false;
  let ok = true;
  W.nearObstacles(x, z, r + 2, (o) => { if (!ok || o.dead) return; const d = o.b ? Math.hypot(Math.max(o.x0 - x, 0, x - o.x1), Math.max(o.z0 - z, 0, z - o.z1)) : Math.hypot(o.x - x, o.z - z) - o.r; if (d < r) ok = false; });
  return ok;
};
function hud(text, warn) {
  let el = document.getElementById('actHud');
  if (!el) { el = document.createElement('div'); el.id = 'actHud'; document.body.appendChild(el); }
  if (!text) { el.classList.remove('on'); return; }
  el.textContent = text; el.classList.add('on'); el.classList.toggle('warn', !!warn);
}

// ---------- Fachkarten (Overlay, pausiert das Spiel). Falsche Antworten: Erklärung, dann neuer Versuch ----------
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function cards(list, head, done, onQuit) {
  if (!list || !list.length) { done(); return; }
  busy(true);
  const o = overlay(head); if (onQuit) o.onQuit = onQuit; const msg = o.querySelector('.msg'), area = o.querySelector('.area'), h2 = o.querySelector('h2');
  area.classList.add('col');
  let i = 0;
  const show = () => {
    const c = list[i]; h2.textContent = c.t || head; area.innerHTML = ''; let tried = false;
    msg.textContent = c.q; msg.className = 'msg';
    o.querySelector('.tag').textContent = list.length > 1 ? `${head.toUpperCase()} · ${i + 1}/${list.length}` : head.toUpperCase();
    for (const raw of shuffle(c.o)) {
      const ok = raw.startsWith('*'), b = document.createElement('button'); b.className = 'opt'; b.textContent = ok ? raw.slice(1) : raw;
      b.onclick = () => {
        dispatchEvent(new CustomEvent('ncAnswer', { detail: { ok, first: !tried } })); tried = true;
        for (const x of area.querySelectorAll('.opt')) x.disabled = true;
        b.classList.add(ok ? 'right' : 'wrong');
        const ex = document.createElement('p'); ex.className = 'ex ' + (ok ? 'good' : 'bad'); ex.textContent = (ok ? '✔ ' : '✘ Nicht ganz. ') + (c.x || ''); area.appendChild(ex);
        const nx = document.createElement('button'); nx.className = 'pb main'; nx.textContent = ok ? (i + 1 < list.length ? 'Weiter' : 'Fertig') : 'Nochmal versuchen'; area.appendChild(nx);
        nx.onclick = () => { if (ok) i++; if (i < list.length) show(); else { o.remove(); busy(false); done(); } };
      };
      area.appendChild(b);
    }
  };
  show();
}

// ---------- Action-Details (seit v29, Runde 2): Wachen, Beute, Fahndung – per Daten zuschaltbar ----------
// a.guardAt: ab dem n-ten Fund taucht eine Wache auf und jagt dich (a.guardName, a.guardCols, a.guardMsg, a.caughtMsg).
// Erwischt sie dich, ist die Aktion gescheitert und startet neu. Niemand wird verletzt – sie hält dich nur fest.
// a.loot: Geld pro Fund / beim Schnappen (Ereignis 'nc-loot'), a.heat: Fahndung (Ereignis 'nc-crime').
const loot = (n, why) => { if (n > 0) { window.dispatchEvent(new CustomEvent('nc-loot', { detail: { n } })); UI.toast(`💵 +$${n} ${why || ''}`.trim(), 1.8); } };
const crime = (type) => { if (type) window.dispatchEvent(new CustomEvent('nc-crime', { detail: { type } })); };
function makeGuard(a, at, p) {
  const { g, parts } = E.makePersonGroup(a.guardCols || { shirt: '#1d3557', skin: '#c68e64', hair: '#111111', pants: '#222222' }, false);
  // Startpunkt: ein Stück vom Spieler weg, Richtung Schauplatz-Mitte gespiegelt
  let dx = at.x - p.x, dz = at.z - p.z, d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
  const far = a.klein ? 22 : 16, r = W.resolveCircle(p.x + dx * far, p.z + dz * far, 0.4, 0);
  const q = { x: r.x, z: r.z, g, parts, ph: 0, stun: a.klein ? 2.2 : 1.2 }; g.position.set(q.x, 0, q.z); scene.add(g);
  UI.toast(a.guardMsg || `${a.guardName || 'Die Wache'}: „HEY! Was machst du da?!“`, 4);
  return {
    q,
    update(dt, pl) {
      if (q.stun > 0) { q.stun -= dt; return null; }
      const ex = pl.x - q.x, ez = pl.z - q.z, dd = Math.hypot(ex, ez);
      if (dd < 1.0 && !pl.inVeh) return 'caught';
      const sp = (a.guardSpeed || 5.2) * (a.klein ? 0.7 : 1) * dt, rr = W.resolveCircle(q.x + ex / dd * sp, q.z + ez / dd * sp, 0.4, 0); q.x = rr.x; q.z = rr.z;
      q.ph += dt * 10; const sw = Math.sin(q.ph);
      parts.legL.rotation.x = sw * 0.8; parts.legR.rotation.x = -sw * 0.8; parts.armL.rotation.x = -sw * 0.7; parts.armR.rotation.x = sw * 0.7;
      g.position.set(q.x, 0, q.z); g.rotation.y = Math.atan2(ex, ez);
      if (dd < 60) hud(`🚨 ${a.guardName || 'Die Wache'} ist ${Math.round(dd)} m hinter dir!`, dd < 8);
      return null;
    },
    stunned(t) { q.stun = Math.max(q.stun, t); },
    remove() { scene.remove(g); },
  };
}

// ---------- Sammeln: jedes Beweisstück trägt eine Fachkarte ----------
function collect(a, at) {
  const items = [], list = a.cards || [];
  const box = new THREE.BoxGeometry(0.7, 0.7, 0.7), ring = new THREE.TorusGeometry(0.9, 0.08, 6, 20).rotateX(Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color: a.type === 'photo' ? '#ffffff' : a.color || '#ffd23f' }), rmat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const n = list.length || a.n || 3;
  for (let i = 0, tries = 0; i < n && tries < 400; tries++) {
    const ang = rnd(0, Math.PI * 2), r = rnd(5, a.r || 20), x = at.x + Math.cos(ang) * r, z = at.z + Math.sin(ang) * r;
    if (!clear(x, z, 1.1) || items.some((q) => Math.hypot(q.x - x, q.z - z) < 5)) continue;
    const g = new THREE.Group(); const m = new THREE.Mesh(box, mat); m.position.y = 1.0; const rg = new THREE.Mesh(ring, rmat); rg.position.y = 0.1;
    g.add(m, rg); g.position.set(x, 0, z); scene.add(g); items.push({ x, z, g, m, card: list[i] }); i++;
  }
  let got = 0, open = false, guard = null;
  const obj = {
    target: () => { const p = E.state.player; let b = null, bd = 1e9; for (const q of items) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; b = q; } } return b; },
    update(dt, p, tt) {
      if (open) return 'run';
      if (guard && guard.update(dt, p) === 'caught') { guard.remove(); guard = null; crime(a.caughtHeat); obj.failMsg = a.caughtMsg || `${a.guardName || 'Die Wache'} hat dich erwischt und rausgeworfen. Versuch es nochmal!`; return 'fail'; }
      for (const q of items) {
        q.m.rotation.y += dt * 2; q.m.position.y = 1 + Math.sin(tt * 3 + q.x) * 0.15;
        const o = p.inVeh || p, rr = a.type === 'photo' ? 6 : p.inVeh ? 3.2 : 1.9, dq = Math.hypot(q.x - o.x, q.z - o.z);
        if (q.cool) { if (dq > rr + 2.5) q.cool = false; continue; }
        if (dq < rr) {
          const back = () => { open = false; q.cool = true; UI.toast('Später weiter – geh kurz weg und wieder hin.', 2.5); };
          const take = () => {
            scene.remove(q.g); items.splice(items.indexOf(q), 1); got++; open = false; UI.toast(`${a.item} gesichert: ${got}/${n}`, 1.4);
            if (a.loot) loot(a.loot, a.lootWhy);
            if (a.guardAt && got === Math.min(a.guardAt + (a.klein ? 1 : 0), n - 1) && !guard && items.length) { guard = makeGuard(a, at, p); crime(a.heat); }
            if (guard) guard.stunned(1.0);
          };
          if (a.type === 'photo') { if (p.inVeh) continue; open = true; viewfinder(q.card, take, back); }
          else if (q.card && !q.card.o) { open = true; info(q.card, a.item, take, back); }
          else if (q.card) { open = true; cards([q.card], a.item, take, back); } else take();
          break;
        }
      }
      if (!guard) hud(a.type === 'photo' ? `📷 Beweisfotos: ${got}/${n} – geh nah an die weißen Markierungen` : `📦 ${a.item}: ${got}/${n}`);
      return items.length ? 'run' : 'ok';
    },
    stop() { for (const q of items) scene.remove(q.g); if (guard) { guard.remove(); guard = null; } },
    guardOn: () => !!guard, guardPos: () => guard && [Math.round(guard.q.x), Math.round(guard.q.z), +guard.q.stun.toFixed(1)],
    failMsg: '',
  };
  return obj;
}

// ---------- Verfolgung zu Fuß, danach Verhör ----------
function chase(a, at) {
  const cols = a.cols || { shirt: '#e63946', skin: '#c68e64', hair: '#111111', pants: '#222222' };
  const { g, parts } = E.makePersonGroup(cols, false);
  const s = { x: at.x + 2, z: at.z + 2, ph: 0, wan: rnd(0, 6) };
  g.position.set(s.x, 0, s.z); scene.add(g);
  UI.toast(`${a.who || 'Der Verdächtige'} haut ab! Schnapp ihn dir!`, 3);
  return {
    target: () => s,
    follow: 'person',   // Zielmarkierung (leuchtender Pfeil + Ring) in main.js
    after: 'Verhör',
    update(dt, p) {
      const o = p.inVeh || p, dx = s.x - o.x, dz = s.z - o.z, d = Math.hypot(dx, dz);
      if (d < (p.inVeh ? 3.4 : 1.6)) { if (a.loot) loot(a.loot, a.lootWhy || `– ${a.who || 'er'} hatte Bargeld dabei`); crime(a.heat); return 'ok'; }
      if (d > 120) return 'fail';
      s.wan += dt * 0.8;
      let ax = dx / (d || 1) + Math.sin(s.wan) * 0.6, az = dz / (d || 1) + Math.cos(s.wan * 1.3) * 0.6;
      const lx = at.x - s.x, lz = at.z - s.z, ld = Math.hypot(lx, lz);
      if (ld > 60) { ax += lx / ld * 1.6; az += lz / ld * 1.6; }
      const nn = Math.hypot(ax, az) || 1, sp = d > 40 ? 2.5 : (a.speed || 6.2) * (a.klein ? 0.88 : 1);
      const r = W.resolveCircle(s.x + ax / nn * sp * dt, s.z + az / nn * sp * dt, 0.4, 0);
      if (W.terrainAt(r.x, r.z) <= W.T.SHALLOW) { s.wan += 1.5; } else { s.x = r.x; s.z = r.z; }
      s.ph += dt * 11; const sw = Math.sin(s.ph);
      parts.legL.rotation.x = sw * 0.8; parts.legR.rotation.x = -sw * 0.8; parts.armL.rotation.x = -sw * 0.7; parts.armR.rotation.x = sw * 0.7;
      g.position.set(s.x, 0, s.z); g.rotation.y = Math.atan2(ax, az);
      hud(`🏃 ${a.who || 'Verdächtiger'}: ${Math.round(d)} m – tipp auf Sprinten!`, d > 70);
      return 'run';
    },
    stop() { scene.remove(g); },
    failMsg: `${a.who || 'Er'} ist entkommen! Am Schauplatz kannst du es noch einmal versuchen.`,
  };
}

// ---------- Beschatten bis zum Ziel, danach Abhören ----------
function tail(a, at) {
  let best = null, bd = 1e9;
  for (const n of W.nodes.values()) { const d = Math.hypot(n.x - at.x, n.z - at.z); if (d < bd && d > 12) { bd = d; best = n; } }
  const v = E.spawnVehicle(scene, a.car || 'sedan', best.x, best.z, 0, a.color || '#2b2b2b');
  E.giveAI(v); v.ai.cruise = a.cruise || 9;
  const total = a.dist || 380; let odo = 0, lx = v.x, lz = v.z, close = 0, far = 0, parked = false;
  UI.toast(`${a.who || 'Die Zielperson'} fährt los. Bleib dran – aber nicht zu nah!`, 3.5);
  return {
    target: () => v,
    follow: 'car',
    after: 'Abgehört',
    update(dt, p) {
      const o = p.inVeh || p, d = Math.hypot(v.x - o.x, v.z - o.z);
      odo += Math.hypot(v.x - lx, v.z - lz); lx = v.x; lz = v.z;
      if (!parked && odo >= total) { parked = true; v.ai = null; v.speed = 0; UI.toast(`${a.who || 'Die Zielperson'} hält an. Fahr ran und hör mit!`, 3); }
      if (parked) { hud(`🚗 ${a.who || 'Zielperson'} parkt – noch ${Math.round(d)} m`); return d < 25 ? 'ok' : 'run'; }
      if (v.ai) v.ai.cruise = a.cruise || 9;
      close = d < 5 ? close + dt : Math.max(0, close - dt);
      far = d > 90 ? far + dt : Math.max(0, far - dt);
      if (close > 4) { this.failMsg = 'Zu nah dran – du wurdest bemerkt! Versuch es am Schauplatz noch einmal.'; return 'fail'; }
      if (far > 10) { this.failMsg = 'Zielperson verloren! Versuch es am Schauplatz noch einmal.'; return 'fail'; }
      const stt = d < 9 ? 'zu nah!' : d > 75 ? 'zu weit!' : 'gut';
      hud(`🚗 Beschatten: Abstand ${Math.round(d)} m (${stt}) · Strecke ${Math.min(99, Math.round(odo / total * 100))} %`, stt !== 'gut');
      return 'run';
    },
    stop() { if (E.state.player.inVeh !== v) E.removeVehicle(scene, v); },
    failMsg: '',
  };
}

// ---------- Lieferung: erst fachlich richtig packen (Karten), dann ohne Zeitdruck ans Ziel ----------
function carry(a, at, from) {
  const prop = a.prop === false ? null : new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.5), new THREE.MeshLambertMaterial({ color: a.color || '#8ecae6' }));
  let ready = false;
  cards(a.cards, a.item || 'Vorbereitung', () => { ready = true; if (prop) scene.add(prop); UI.toast(a.startMsg || 'Gut vorbereitet – jetzt ab zum Ziel. Der Pfeil zeigt dir den Weg.', 3.5); });
  return {
    target: () => at,
    update(dt, p) {
      if (!ready) return 'run';
      const o = p.inVeh || p;
      if (prop) { prop.position.set(o.x, (p.inVeh ? 2.3 : 2.4) + (p.y || 0), o.z); prop.rotation.y += dt; }
      const d = Math.hypot(at.x - o.x, at.z - o.z);
      if (d < (p.inVeh ? 6 : 3)) return 'ok';
      hud(`${a.icon || '📦'} ${a.item || 'Lieferung'}: noch ${Math.round(d)} m`);
      return 'run';
    },
    stop() { if (prop) scene.remove(prop); },
    failMsg: '',
    from,
  };
}

// ---------- Checkpoint-Fahrt (ohne Zeitlimit), danach Auswertung ----------
function race(a, at) {
  let n0 = null, bd = 1e9;
  for (const n of W.nodes.values()) { const d = Math.hypot(n.x - at.x, n.z - at.z); if (d < bd) { bd = d; n0 = n; } }
  const pts = [n0], used = new Set([n0]); let cur = n0, prev = null;
  for (let k = 0; k < (a.n || 5); k++) {
    const opts = cur.nb.filter((q) => q !== prev && !used.has(q));
    if (!opts.length) break;
    const nx = opts[Math.floor(Math.random() * opts.length)];
    prev = cur; cur = nx; used.add(nx); pts.push(nx);
  }
  const mat = new THREE.MeshBasicMaterial({ color: '#00e5ff', transparent: true, opacity: 0.75 });
  const rings = pts.map((q) => { const m = new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.35, 8, 28), mat); m.position.set(q.x, 4.5, q.z); scene.add(m); return m; });
  let i = 0, t0 = 0;
  UI.toast(`Probefahrt: ${pts.length} Checkpoints – fahr sauber durch alle Ringe.`, 3.5);
  return {
    target: () => pts[i],
    after: 'Auswertung',
    update(dt, p, tt) {
      t0 += dt;
      for (let k = 0; k < rings.length; k++) { rings[k].visible = k >= i; rings[k].rotation.y = tt * 1.5; rings[k].scale.setScalar(k === i ? 1 + Math.sin(tt * 5) * 0.08 : 0.7); }
      const q = pts[i], o = p.inVeh || p;
      if (Math.hypot(q.x - o.x, q.z - o.z) < 7) { i++; UI.toast(`Checkpoint ${i}/${pts.length}`, 1); if (i >= pts.length) { UI.toast(`Ziel! Deine Zeit: ${Math.round(t0)} s`, 3); return 'ok'; } }
      hud(`🏁 Checkpoint ${i + 1}/${pts.length} · ${Math.round(t0)} s`);
      return 'run';
    },
    stop() { for (const r of rings) scene.remove(r); },
    failMsg: '',
  };
}

// ---------- Strahlenlabor: Abschirmung testen und Strahlungsart bestimmen ----------
function shield(a, at, from, done) {
  busy(true);
  const KIND = shuffle(['α', 'β', 'γ']), ABS = ['Luft', 'Papier', 'Aluminium 3 mm', 'Blei 5 cm'];
  const T = { 'α': [1, 0, 0, 0], 'β': [1, 0.95, 0.03, 0], 'γ': [1, 1, 0.9, 0.25] };
  const o = overlay('Messwagen: Abschirmung testen'), msg = o.querySelector('.msg'), area = o.querySelector('.area');
  area.classList.add('col');
  msg.textContent = 'Drei Proben aus der Kapsel. Stell jede vor den Geigerzähler, schieb verschiedene Materialien dazwischen und beobachte die Zählrate. Dann bestimme die Strahlungsart.';
  area.innerHTML = `<div class="shRow"><b>Probe:</b><span class="shP"></span></div><div class="shRow"><b>Absorber:</b><span class="shA"></span></div>
    <div class="shMeter"><div class="shBar"></div><span class="shVal">–</span></div><p class="shNote">Hintergrundstrahlung: etwa 3 Impulse/s ist immer da.</p>
    <div class="shRow"><b>Deine Bestimmung:</b></div><div class="shGuess"></div><button class="pb main shCheck">Auswerten</button><p class="ex shMsg"></p>`;
  let P = 0, Ab = 0; const guess = [null, null, null];
  const mk = (sel, labels, get, set) => { const box = area.querySelector(sel); labels.forEach((l, i) => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = l; b.onclick = () => { set(i); paint(); }; box.appendChild(b); }); return box; };
  const pB = mk('.shP', ['A', 'B', 'C'], () => P, (i) => { P = i; }), aB = mk('.shA', ABS, () => Ab, (i) => { Ab = i; });
  const gBox = area.querySelector('.shGuess');
  ['A', 'B', 'C'].forEach((l, k) => { const row = document.createElement('div'); row.className = 'shRow'; row.innerHTML = `<b>Probe ${l}:</b>`; for (const g of ['α', 'β', 'γ']) { const b = document.createElement('button'); b.className = 'chip'; b.textContent = g; b.onclick = () => { guess[k] = g; paint(); }; row.appendChild(b); } gBox.appendChild(row); });
  const paint = () => {
    [...pB.children].forEach((b, i) => b.classList.toggle('on', i === P));
    [...aB.children].forEach((b, i) => b.classList.toggle('on', i === Ab));
    [...gBox.children].forEach((row, k) => [...row.querySelectorAll('.chip')].forEach((b) => b.classList.toggle('on', b.textContent === guess[k])));
  };
  paint();
  const bar = area.querySelector('.shBar'), val = area.querySelector('.shVal');
  const tick = setInterval(() => {
    const mean = 3 + 60 * T[KIND[P]][Ab], n = Math.max(0, Math.round(mean + (Math.random() * 2 - 1) * Math.sqrt(mean) * 1.2));
    val.textContent = `${n} Impulse/s`; bar.style.width = Math.min(100, n / 66 * 100) + '%';
  }, 600);
  area.querySelector('.shCheck').onclick = () => {
    const m = area.querySelector('.shMsg');
    if (guess.includes(null)) { m.className = 'ex shMsg bad'; m.textContent = 'Bestimme erst alle drei Proben.'; return; }
    const wrong = guess.map((g, k) => g !== KIND[k] ? 'ABC'[k] : null).filter(Boolean);
    if (wrong.length) { m.className = 'ex shMsg bad'; m.textContent = `✘ Probe ${wrong.join(' und ')} stimmt noch nicht. Tipp: α stoppt schon Papier, β erst Aluminium, γ wird selbst von Blei nur geschwächt.`; return; }
    clearInterval(tick); m.className = 'ex shMsg good';
    m.textContent = '✔ Richtig! α: Papier reicht. β: einige mm Aluminium. γ: dickes Blei oder Beton – und selbst das schwächt nur ab. Die Kapsel mit der γ-Quelle kommt in den Bleibehälter.';
    const b = area.querySelector('.shCheck'); b.textContent = 'Weiter'; b.onclick = () => { o.remove(); busy(false); done('ok'); };
  };
  return null;
}

// ---------- Mini-Spiele als Overlay ----------
function overlay(title) {
  const o = document.createElement('div'); o.className = 'actOv';
  o.innerHTML = '<div class="card"><button class="xQuit">✕ Verlassen</button><div class="tag">AKTION</div><h2></h2><p class="msg"></p><div class="area"></div></div>';
  o.querySelector('h2').textContent = title;
  o.__gen = curGen = ++ovGen;
  o.querySelector('.xQuit').onclick = (e) => { e.stopPropagation(); quitOverlay(o); };
  document.body.appendChild(o); return o;
}
// Reaktionstest: 3 Runden, die letzte mit „Handy-Ablenkung“
function reaction(a, at, from, done) {
  busy(true);
  const o = overlay('Reaktionstest'), msg = o.querySelector('.msg'), area = o.querySelector('.area');
  const pad = document.createElement('button'); pad.className = 'pad'; area.appendChild(pad);
  const times = []; let round = 0, state = 'idle', t0 = 0, timer = null;
  const next = () => {
    round++; state = 'wait'; pad.className = 'pad wait'; pad.textContent = 'Warten …';
    msg.textContent = round === 3 ? `Runde 3 von 3 – jetzt mit Handy in der Hand! 📱` : `Runde ${round} von 3: Tippe, sobald das Feld GRÜN wird.`;
    if (round === 3) { const ph = document.createElement('div'); ph.className = 'phone'; ph.textContent = '📱 Neue Nachricht von Tito: „Wo bleibst du?? 😂😂“'; area.appendChild(ph); setTimeout(() => ph.remove(), 2600); }
    timer = setTimeout(() => { state = 'go'; pad.className = 'pad go'; pad.textContent = 'JETZT!'; t0 = performance.now(); }, 1300 + Math.random() * 2200 + (round === 3 ? 900 : 0));
  };
  pad.onclick = () => {
    if (state === 'wait') { clearTimeout(timer); msg.textContent = 'Fehlstart! Erst tippen, wenn es grün ist.'; round--; setTimeout(next, 900); state = 'idle'; return; }
    if (state !== 'go') return;
    let ms = Math.round(performance.now() - t0); if (round === 3) ms += 350;   // Ablenkung kostet Zeit
    times.push(ms); state = 'idle'; pad.className = 'pad'; pad.textContent = `${ms} ms`;
    if (round < 3) setTimeout(next, 900);
    else {
      const avg = Math.round((times[0] + times[1]) / 2);
      msg.textContent = `Ohne Handy: ${avg} ms im Schnitt. Mit Handy: ${times[2]} ms. Bei 100 km/h fährst du in ${times[2]} ms schon ${(27.8 * times[2] / 1000).toFixed(1)} m blind!`;
      pad.textContent = 'Weiter'; pad.className = 'pad'; pad.onclick = () => { o.remove(); busy(false); done('ok'); };
    }
  };
  next();
  return null;
}
// Gedächtnisspiel: Farbfolge merken und nachtippen (Länge 3 bis 6)
function memory(a, at, from, done) {
  busy(true);
  const o = overlay(a.title || 'Der Tresorcode'), msg = o.querySelector('.msg'), area = o.querySelector('.area');
  const cols = ['#e63946', '#ffd23f', '#2a9d8f', '#3a86ff'], btns = cols.map((c, i) => { const b = document.createElement('button'); b.className = 'mem'; b.style.background = c; b.textContent = ['1', '4', '7', '9'][i]; area.appendChild(b); return b; });
  let seq = [], pos = 0, len = 3, lock = true;
  const flash = (i, ms = 420) => { btns[i].classList.add('lit'); setTimeout(() => btns[i].classList.remove('lit'), ms); };
  const play = () => {
    lock = true; seq = Array.from({ length: len }, () => Math.floor(Math.random() * 4)); pos = 0;
    msg.textContent = `Merk dir die Folge (${len} Tasten) …`;
    seq.forEach((i, k) => setTimeout(() => flash(i), 700 + k * 650));
    setTimeout(() => { lock = false; msg.textContent = 'Jetzt du: Tippe die Folge nach.'; }, 700 + seq.length * 650);
  };
  btns.forEach((b, i) => b.onclick = () => {
    if (lock) return; flash(i, 200);
    if (i !== seq[pos]) { msg.textContent = 'Falsch! Fingers flucht. Neuer Versuch …'; lock = true; len = Math.max(3, len - 1); setTimeout(play, 1200); return; }
    pos++;
    if (pos === seq.length) {
      if (len >= (a.max || 6)) { lock = true; msg.textContent = 'Klick … Klack … Der Tresor ist offen!'; setTimeout(() => { o.remove(); busy(false); done('ok'); }, 1300); return; }
      len++; lock = true; msg.textContent = 'Richtig! Die nächste Folge wird länger …'; setTimeout(play, 1000);
    }
  });
  play();
  return null;
}


// Einzelne Frage direkt im Overlay (Simulation bleibt sichtbar)
function inlineQ(box, c, onOk) {
  box.innerHTML = ''; const q = document.createElement('p'); q.className = 'msg'; q.textContent = c.q; box.appendChild(q); let tried = false;
  for (const raw of shuffle(c.o)) {
    const ok = raw.startsWith('*'), b = document.createElement('button'); b.className = 'opt'; b.textContent = ok ? raw.slice(1) : raw;
    b.onclick = () => {
      if (b.disabled) return; dispatchEvent(new CustomEvent('ncAnswer', { detail: { ok, first: !tried } })); tried = true;
      let ex = box.querySelector('.ex'); if (!ex) { ex = document.createElement('p'); box.appendChild(ex); }
      ex.className = 'ex ' + (ok ? 'good' : 'bad'); ex.textContent = ok ? '✔ ' + (c.x || '') : '✘ Schau noch mal in die Simulation.';
      if (ok) { for (const x of box.querySelectorAll('.opt')) x.disabled = true; const n = document.createElement('button'); n.className = 'pb main'; n.textContent = 'Weiter'; n.onclick = onOk; box.appendChild(n); }
    };
    box.appendChild(b);
  }
}

// ---------- Fusionsreaktor-Test: Brennstoff, Temperatur, Magnetfeld ----------
function fusion(a, at, from, done) {
  busy(true);
  const o = overlay('Solanos „Fusionsreaktor“'), msg = o.querySelector('.msg'), area = o.querySelector('.area');
  area.classList.add('col');
  msg.textContent = 'Stell den Reaktor ein und zünde. Finde heraus, unter welchen Bedingungen Kerne wirklich verschmelzen.';
  area.innerHTML = `<div class="shRow"><b>Brennstoff:</b><span class="fF"></span></div>
    <div class="shRow"><b>Temperatur:</b><input type="range" class="fT" min="0" max="300" step="5" value="20"><span class="fTv"></span></div>
    <div class="shRow"><b>Magnetfeld:</b><span class="fM"></span></div>
    <div class="plasma"><div class="ring"></div></div>
    <div class="shMeter"><div class="shBar"></div><span class="shVal">Fusionsrate: –</span></div>
    <button class="pb main fGo">Zünden!</button><p class="ex shMsg"></p>`;
  const FUEL = ['Wasserstoff (wie in der Sonne)', 'Deuterium + Tritium', 'Uran-235'];
  let F = 0, Mg = 0, won = false;
  const chips = (sel, labels, set) => { const b = area.querySelector(sel); labels.forEach((l, i) => { const c = document.createElement('button'); c.className = 'chip'; c.textContent = l; c.onclick = () => { set(i); paint(); }; b.appendChild(c); }); return b; };
  const fB = chips('.fF', FUEL, (i) => { F = i; }), mB = chips('.fM', ['aus', 'an'], (i) => { Mg = i; });
  const tI = area.querySelector('.fT'), tV = area.querySelector('.fTv'), ring = area.querySelector('.ring');
  const paint = () => {
    [...fB.children].forEach((b, i) => b.classList.toggle('on', i === F)); [...mB.children].forEach((b, i) => b.classList.toggle('on', i === Mg));
    const T = +tI.value; tV.textContent = `${T} Mio. °C`;
    const h = Math.min(1, T / 150); ring.style.background = `radial-gradient(circle, rgba(255,255,255,${0.2 + h * 0.6}), hsl(${280 - h * 260} 100% ${30 + h * 30}%) 60%, transparent 72%)`;
    ring.style.transform = Mg ? 'scale(0.75)' : 'scale(1.1)';
  };
  tI.oninput = paint; paint();
  const m = area.querySelector('.shMsg'), bar = area.querySelector('.shBar'), val = area.querySelector('.shVal');
  area.querySelector('.fGo').onclick = () => {
    const T = +tI.value; let rate = 0, txt, good = false;
    if (F === 2) txt = 'Nichts passiert. Uran ist ein schwerer Kern – den spaltet man (AKW). Verschmelzen lassen sich nur leichte Kerne.';
    else if (T < 10) txt = 'Viel zu kalt: Die positiv geladenen Kerne stoßen sich ab – kein einziger verschmilzt.';
    else if (!Mg) txt = 'Zisch! Das heiße Plasma berührt die Wand und kühlt sofort ab. Ohne magnetischen Einschluss keine Fusion.';
    else if (F === 0) { rate = 0.03; txt = 'Ein paar Kerne verschmelzen – aber Wasserstoff-Fusion ist extrem langsam. Die Sonne schafft das nur mit riesigem Druck und Milliarden Jahren Zeit. Für einen Reaktor brauchst du einen anderen Brennstoff.'; }
    else if (T < 60) { rate = 0.15; txt = 'Erste Fusionen! Aber die Heizung verbraucht viel mehr Energie, als herauskommt. Heißer!'; }
    else if (T < 100) { rate = 0.5; txt = 'Schon deutlich mehr Fusionen – noch nicht genug. Noch etwas heißer!'; }
    else { rate = T > 250 ? 0.8 : 1; good = true; txt = `FUSION! Bei ${T} Mio. °C verschmelzen Deuterium und Tritium zu Helium – dabei fliegen schnelle Neutronen heraus. Mehr als das Zehnfache der Sonnenkern-Temperatur!`; }
    bar.style.width = rate * 100 + '%'; val.textContent = `Fusionsrate: ${Math.round(rate * 100)} %`;
    m.className = 'ex shMsg ' + (good ? 'good' : 'bad'); m.textContent = txt;
    if (good && !won) { won = true; const b = document.createElement('button'); b.className = 'pb main'; b.textContent = 'Weiter'; b.onclick = () => { o.remove(); busy(false); done('ok'); }; area.appendChild(b); }
  };
  return null;
}

// ---------- Zeitmaschine: Abklingen von Atommüll über bis zu 1 Mio. Jahre ----------
function decay(a, at, from, done) {
  busy(true);
  const NUC = [['Iod-131', 8 / 365.25], ['Strontium-90', 28.8], ['Cäsium-137', 30.2], ['Plutonium-239', 24110], ['Uran-235', 7.04e8]];
  const o = overlay('Zeitmaschine: Wie lange strahlt der Müll?'), msg = o.querySelector('.msg'), area = o.querySelector('.area');
  area.classList.add('col');
  msg.textContent = 'Schieb die Zeit vor. Die Balken zeigen, wie viel von jedem Stoff noch übrig ist.';
  area.innerHTML = `<div class="shRow"><b>Zeit:</b><input type="range" class="dT" min="0" max="1000" value="0" style="flex:1"><span class="dTv"></span></div><div class="dRows"></div><div class="dQ"></div>`;
  const rows = area.querySelector('.dRows'), tI = area.querySelector('.dT'), tV = area.querySelector('.dTv');
  const els = NUC.map(([n, h]) => { const r = document.createElement('div'); r.className = 'dRow'; r.innerHTML = `<span class="dN">${n}<small> · T½ ${h < 1 ? '8 Tage' : h >= 1e6 ? '704 Mio. a' : h.toLocaleString('de-DE') + ' a'}</small></span><span class="dB"><i></i></span><span class="dP"></span>`; rows.appendChild(r); return r; });
  const yrs = () => Math.round(Math.pow(10, +tI.value / 1000 * 6));
  const fmtP = (p) => p >= 10 ? p.toFixed(0) + ' %' : p >= 0.1 ? p.toFixed(1).replace('.', ',') + ' %' : p >= 0.001 ? p.toFixed(3).replace('.', ',') + ' %' : '< 0,001 %';
  const paint = () => {
    const t = yrs(); tV.textContent = `${t.toLocaleString('de-DE')} Jahre`;
    NUC.forEach(([, h], i) => { const p = 100 * Math.pow(0.5, t / h); els[i].querySelector('i').style.width = Math.max(0.5, p) + '%'; els[i].querySelector('.dP').textContent = fmtP(p); els[i].classList.toggle('low', p < 0.1); });
  };
  tI.oninput = paint; paint();
  const qs = [
    { q: 'Nach etwa wie vielen Jahren ist von Cäsium-137 weniger als 0,1 % übrig?', o: ['*etwa 300 Jahre', 'etwa 30 Jahre', 'etwa 3 000 Jahre'], x: '300 Jahre = 10 Halbwertszeiten: (½)¹⁰ ≈ 1/1000.' },
    { q: 'Und bei Plutonium-239?', o: ['*etwa 240 000 Jahre', 'etwa 24 000 Jahre', 'etwa 2 400 Jahre'], x: 'Auch hier 10 Halbwertszeiten: 10 × 24 000 Jahre. Uran-235 strahlt sogar noch länger – aber sehr schwach, weil es so langsam zerfällt.' },
  ];
  const box = area.querySelector('.dQ'); let k = 0;
  const next = () => { if (k < qs.length) inlineQ(box, qs[k++], next); else { o.remove(); busy(false); done('ok'); } };
  next();
  return null;
}

// ---------- Info-Karte (Fund ohne Frage) ----------
function info(c, head, done, onQuit) {
  busy(true);
  const o = overlay(c.t || head); if (onQuit) o.onQuit = onQuit; const area = o.querySelector('.area');
  o.querySelector('.tag').textContent = head.toUpperCase();
  o.querySelector('.msg').textContent = c.x || '';
  if (c.e) { const big = document.createElement('div'); big.className = 'polaroid'; big.textContent = c.e; area.prepend(big); }
  const b = document.createElement('button'); b.className = 'pb main'; b.textContent = 'Weiter'; area.appendChild(b);
  b.onclick = () => { o.remove(); busy(false); done(); };
}

// ---------- Beweisfotos: hingehen, im Sucher scharf stellen, auslösen ----------
function viewfinder(f, done, onQuit) {
  busy(true);
  const o = overlay('Beweisfoto'); if (onQuit) o.onQuit = onQuit; const area = o.querySelector('.area');
  o.querySelector('.msg').textContent = 'Halte das Motiv in der Mitte des Suchers und löse aus!';
  area.innerHTML = '<div class="vf"><div class="vfC"></div><div class="vfT"></div></div><button class="pb main vfB">📷 Auslösen</button><p class="ex vfM"></p>';
  const tg = area.querySelector('.vfT'); tg.textContent = f.e || '❓';
  let x = 0.2, y = 0.3, vx = 0.23, vy = 0.17, raf = 0, last = performance.now();
  const step = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    vx += (Math.random() - 0.5) * 0.9 * dt; vy += (Math.random() - 0.5) * 0.9 * dt;
    x += vx * dt; y += vy * dt;
    if (x < 0.08 || x > 0.92) vx = -vx; if (y < 0.1 || y > 0.9) vy = -vy;
    x = Math.min(0.92, Math.max(0.08, x)); y = Math.min(0.9, Math.max(0.1, y));
    tg.style.left = x * 100 + '%'; tg.style.top = y * 100 + '%';
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  area.querySelector('.vfB').onclick = () => {
    const d = Math.hypot(x - 0.5, (y - 0.5) * 0.75);
    if (d > 0.13) { area.querySelector('.vfM').className = 'ex vfM bad'; area.querySelector('.vfM').textContent = 'Verwackelt – das Motiv war nicht in der Mitte. Nochmal!'; return; }
    cancelAnimationFrame(raf); o.classList.add('flash');
    setTimeout(() => { o.remove(); busy(false); info({ t: f.t, x: f.x, e: f.e }, 'Beweisfoto', done, onQuit); }, 350);
  };
}

// ---------- Schleichen: an Wachen mit Sichtkegeln vorbei ----------
function sneak(a, at) {
  const guards = [], R = (a.r || 9) * (a.klein ? 0.75 : 1), HALF = a.klein ? 0.42 : 0.5;   // Kleinkrimineller: kürzere, schmalere Sichtkegel
  const coneGeo = (() => { const pos = [0, 0.05, 0]; for (let i = 0; i <= 12; i++) { const t = -HALF + (2 * HALF * i) / 12; pos.push(Math.sin(t) * R, 0.05, Math.cos(t) * R); }
    const idx = []; for (let i = 1; i <= 12; i++) idx.push(0, i, i + 1); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g; })();
  const cmat = new THREE.MeshBasicMaterial({ color: '#ff3b3b', transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
  for (let i = 0, tries = 0; i < (a.n || 3) && tries < 300; tries++) {
    const ang = (i / (a.n || 3)) * Math.PI * 2 + rnd(-0.4, 0.4), r = rnd(4.5, 8), x = at.x + Math.cos(ang) * r, z = at.z + Math.sin(ang) * r;
    if (!clear(x, z, 0.8)) continue;
    const { g, parts } = E.makePersonGroup(a.cols || { shirt: '#1d1d1d', skin: '#c68e64', hair: '#111111', pants: '#1d1d1d' }, true);
    const cone = new THREE.Mesh(coneGeo, cmat); g.position.set(x, 0, z); cone.position.set(x, 0, z);
    scene.add(g, cone);
    guards.push({ x, z, g, cone, base: Math.atan2(x - at.x, z - at.z), ph: rnd(0, 6), sp: rnd(0.55, 0.8) }); i++;
  }
  let entry = null, grace = 0, caught = 0, tt = 0;
  UI.toast(a.startMsg || 'Wachen! Bleib aus den roten Sichtkegeln und schleich dich zum Ziel.', 3.5);
  return {
    target: () => at,
    after: 'Auswertung',
    update(dt, p) {
      tt += dt;
      for (const q of guards) { q.h = q.base + Math.sin(tt * q.sp + q.ph) * 1.25; q.g.rotation.y = q.h; q.cone.rotation.y = q.h; }
      if (p.inVeh) { hud('🤫 Zu laut! Steig aus und schleich zu Fuß hinein.', true); return 'run'; }
      if (!entry) entry = { x: p.x, z: p.z };
      if (Math.hypot(at.x - p.x, at.z - p.z) < 2.2) return 'ok';
      grace = Math.max(0, grace - dt);
      if (!grace) for (const q of guards) {
        const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz); if (d > R || d < 0.3) continue;
        let da = Math.atan2(dx, dz) - q.h; da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) < HALF) { caught++; grace = 2; p.x = entry.x; p.z = entry.z; UI.toast(a.caughtMsg || 'Entdeckt! Du verschwindest schnell – versuch es noch einmal.', 2.5); break; }
      }
      hud(`🤫 Schleichen: ${Math.round(Math.hypot(at.x - p.x, at.z - p.z))} m bis zum Ziel${caught ? ` · entdeckt: ${caught}×` : ''}`);
      return 'run';
    },
    stop() { for (const q of guards) scene.remove(q.g, q.cone); },
    failMsg: '',
  };
}

// ---------- Flucht: Verfolger zu Fuß, du musst das Ziel erreichen (wer dich erwischt, wird abgeschüttelt) ----------
function escape(a, at, from) {
  const p0 = E.state.player, o0 = p0.inVeh || p0, ps = [];
  for (let i = 0; i < (a.n || 2); i++) {
    const { g, parts } = E.makePersonGroup(a.cols || { shirt: '#e63946', skin: '#e0ac69', hair: '#111111', pants: '#222222' }, i === 0);
    const ang = rnd(0, Math.PI * 2), q = { x: o0.x + Math.cos(ang) * 16, z: o0.z + Math.sin(ang) * 16, g, parts, ph: 0, stun: 1.5 };
    g.position.set(q.x, 0, q.z); scene.add(g); ps.push(q);
  }
  let lost = false, grabbed = 0;
  UI.toast(a.startMsg || 'Sie haben dich gesehen! Lauf – sprinte zum Ziel!', 3.5);
  return {
    target: () => at,
    after: 'Auswertung',
    update(dt, p) {
      const o = p.inVeh || p, dg = Math.hypot(at.x - o.x, at.z - o.z);
      if (dg < (p.inVeh ? 6 : 3)) return 'ok';
      let near = 1e9;
      for (const q of ps) {
        const dx = o.x - q.x, dz = o.z - q.z, d = Math.hypot(dx, dz); near = Math.min(near, d);
        if (lost) continue;
        if (q.stun > 0) { q.stun -= dt; continue; }
        if (d < 1.4 && !p.inVeh) { grabbed++; q.stun = 2.5; const r = W.resolveCircle(q.x - dx / d * 14, q.z - dz / d * 14, 0.4, 0); q.x = r.x; q.z = r.z; UI.toast(a.grabMsg || 'Gepackt – aber du reißt dich los!', 1.8); continue; }
        const sp = (a.speed || 5.6) * (a.klein ? 0.82 : 1), r = W.resolveCircle(q.x + dx / d * sp * dt, q.z + dz / d * sp * dt, 0.4, 0);
        if (W.terrainAt(r.x, r.z) > W.T.SHALLOW) { q.x = r.x; q.z = r.z; }
        q.ph += dt * 11; const sw = Math.sin(q.ph);
        q.parts.legL.rotation.x = sw * 0.8; q.parts.legR.rotation.x = -sw * 0.8; q.parts.armL.rotation.x = -sw * 0.7; q.parts.armR.rotation.x = sw * 0.7;
        q.g.position.set(q.x, 0, q.z); q.g.rotation.y = Math.atan2(dx, dz);
      }
      if (!lost && near > 70) { lost = true; UI.toast('Abgehängt! Jetzt ab zum Ziel.', 2.5); for (const q of ps) scene.remove(q.g); }
      hud(lost ? `🏁 Abgehängt – noch ${Math.round(dg)} m` : `🏃 Verfolger ${Math.round(near)} m hinter dir · Ziel ${Math.round(dg)} m`, !lost && near < 8);
      return 'run';
    },
    stop() { for (const q of ps) scene.remove(q.g); },
    failMsg: '',
  };
}

// ---------- Brandanschlag: Kanister → alle Ziele tränken → anzünden → weg vom Feuer ----------
// a.fields: Ziele [x,z] (Felder oder Kisten), a.fuse: Zündstelle, a.what: 'Felder'/'Kisten', a.props: 'crates' stellt Kisten hin,
// a.itemCards: Fachkarte je Ziel (beim Tränken), a.chaseAt/a.chaserName: Verfolger ab dem n-ten Ziel (erwischt → Kanister weg),
// a.scene: Kulisse, die auf das Feuer reagiert (z. B. 'plantation' in mendel.js). Niemand wird verletzt – das Feuer trifft nur Sachen.
const FIRE_M = () => [new THREE.MeshBasicMaterial({ color: '#ff6a00', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })];
function flames(points, spread, secs) {
  const [m1, m2] = FIRE_M(), smoke = new THREE.MeshLambertMaterial({ color: '#555555', transparent: true, opacity: 0.45, depthWrite: false }), parts = [];
  for (const q of points) for (let k = 0; k < 4; k++) {
    const g = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.9, 6), k % 2 ? m1 : m2); g.position.set(q.x + (Math.random() - 0.5) * spread, 1.0, q.z + (Math.random() - 0.5) * spread);
    const sm = new THREE.Mesh(new THREE.IcosahedronGeometry(1.0, 0), smoke); sm.position.set(g.position.x, 4, g.position.z);
    scene.add(g, sm); parts.push({ g, sm, ph: Math.random() * 6 });
  }
  let left = secs;
  const id = _si(() => {
    left -= 0.05;
    for (const f of parts) { f.ph += 0.4; const k = 0.75 + Math.sin(f.ph) * 0.25; f.g.scale.set(k, 0.8 + Math.sin(f.ph * 1.3) * 0.3, k); f.sm.position.y += 0.1; f.sm.scale.setScalar(1 + (f.sm.position.y - 4) * 0.12); if (f.sm.position.y > 18) f.sm.position.y = 4; }
    if (left <= 0) { clearInterval(id); for (const f of parts) scene.remove(f.g, f.sm); }
  }, 50);
}
function crateMesh(color) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, 0.8), new THREE.MeshLambertMaterial({ color: color || '#a0703c' })); b.position.y = 0.4; b.castShadow = true;
  const band = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.12, 0.82), new THREE.MeshLambertMaterial({ color: '#3b2a1a' })); band.position.y = 0.55;
  g.add(b, band); return g;
}
function arson(a, at) {
  const fields = a.fields.map(([x, z]) => ({ x, z })), fuse = { x: a.fuse[0], z: a.fuse[1] }, got = [], props = [];
  const what = a.what || 'Felder', reach = a.reach || (a.props ? 2.4 : 5), who = a.chaserName || 'Verde';
  let lit = false, ch = null, open = false;
  const obj = { failMsg: a.caughtMsg || 'Erwischt! Der Kanister ist weg. Hol dir am Startpunkt einen neuen.' };
  if (a.props === 'crates') for (const f of fields) { const m = crateMesh(a.color); m.position.set(f.x, 0, f.z); m.rotation.y = Math.random() * 3; scene.add(m); props.push(m); }
  UI.toast(a.startMsg || `Verteile das Benzin auf alle ${what} – dann zünde es an!`, 4.5);
  const spawnChaser = () => {
    const c0 = fields[0], { g, parts } = E.makePersonGroup(a.cols || { shirt: '#2f5d3a', skin: '#c68e64', hair: '#222222', pants: '#5c4a32' }, false);
    if (a.hat !== false) { const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 12), new THREE.MeshLambertMaterial({ color: '#e8d29a' })); hat.position.y = 0.46; parts.head.add(hat); }
    const st = a.chaserFrom ? { x: a.chaserFrom[0], z: a.chaserFrom[1] } : { x: c0.x, z: c0.z - 20 };
    ch = { x: st.x, z: st.z, g, parts, ph: 0, stun: 1.2 }; g.position.set(ch.x, 0, ch.z); scene.add(g);
    UI.toast(a.chaseMsg || '„HEY! Was machst du da mit dem Benzin?!“ – Beeil dich!', 4);
  };
  const dropChaser = () => { if (ch) { scene.remove(ch.g); ch = null; } };
  obj.target = () => lit ? at : (fields.find((f, i) => !got.includes(i)) || fuse);
  obj.update = (dt, p) => {
    if (open) return 'run';
    if (p.inVeh) { hud('🛢️ Mit dem Kanister geht das nur zu Fuß – steig aus!', true); return 'run'; }
    if (!lit) {
      for (let i = 0; i < fields.length; i++) {
        const f = fields[i]; if (got.includes(i) || Math.hypot(p.x - f.x, p.z - f.z) > reach) continue;
        got.push(i); UI.toast(`${what.slice(0, -1) || what} ${got.length}/${fields.length} mit Benzin getränkt.`, 1.5);
        if (got.length === Math.min((a.chaseAt || 3) + (a.klein ? 1 : 0), fields.length) && !ch && a.chaseAt !== 0) spawnChaser();
        const c = (a.itemCards || [])[i];
        if (c) { open = true; const fin = () => { open = false; if (ch) ch.stun = Math.max(ch.stun, 1.0); }; if (c.o) cards([c], a.item || what, fin, fin); else info(c, a.item || what, fin, fin); }
        break;
      }
      if (got.length === fields.length && Math.hypot(p.x - fuse.x, p.z - fuse.z) < 3) {
        lit = true; dropChaser();
        window.dispatchEvent(new CustomEvent('nc-ignite', { detail: { scene: a.scene || null } }));
        if (a.props) { flames(fields, 1.2, 45); for (const m of props) m.traverse((o) => { if (o.material) o.material = new THREE.MeshLambertMaterial({ color: '#2a2622' }); }); }
        else if (!a.scene) flames(fields, 3, 45);
        if (a.heat) window.dispatchEvent(new CustomEvent('nc-crime', { detail: { type: a.heat } }));
        UI.toast(a.fireMsg || '🔥 Es brennt! Schnell weg vom Feuer!', 4);
      }
      if (ch) {
        if (ch.stun > 0) ch.stun -= dt;
        else {
          const dx = p.x - ch.x, dz = p.z - ch.z, d = Math.hypot(dx, dz);
          if (d < 1.0) { dropChaser(); return 'fail'; }
          const cs = (a.speed || 5.4) * (a.klein ? 0.75 : 1), r = W.resolveCircle(ch.x + dx / d * cs * dt, ch.z + dz / d * cs * dt, 0.4, 0); ch.x = r.x; ch.z = r.z;
          ch.ph += dt * 10; const sw = Math.sin(ch.ph);
          ch.parts.legL.rotation.x = sw * 0.8; ch.parts.legR.rotation.x = -sw * 0.8; ch.parts.armL.rotation.x = -sw * 0.7; ch.parts.armR.rotation.x = sw * 0.7;
          ch.g.position.set(ch.x, 0, ch.z); ch.g.rotation.y = Math.atan2(dx, dz);
        }
      }
      const near = ch ? Math.round(Math.hypot(p.x - ch.x, p.z - ch.z)) : null;
      hud(got.length < fields.length ? `🛢️ ${what} getränkt: ${got.length}/${fields.length}${near != null ? ` · ${who} ${near} m hinter dir!` : ''}` : `🔥 Ab zur Zündstelle!${near != null ? ` · ${who} ${near} m hinter dir!` : ''}`, near != null && near < 8);
      return 'run';
    }
    const d = Math.hypot(p.x - fuse.x, p.z - fuse.z);
    if (d > (a.safe || 26)) return 'ok';
    hud(`🔥 Weg vom Feuer! Noch ${Math.max(0, Math.round((a.safe || 26) - d))} m`, true);
    return 'run';
  };
  obj.stop = () => { dropChaser(); const ps = props.slice(); if (lit) _st(() => ps.forEach((m) => scene.remove(m)), 60000); else ps.forEach((m) => scene.remove(m)); };
  return obj;
}

// ---------- Zerlegen (Sabotage): Kisten, Stände, Kühlschränke, Bagger oder ein Auto kaputt hauen ----------
// Nur Sachen, nie Personen. In den Trümmern liegt je eine Fachkarte (a.cards). a.heat: Fahndung beim ersten Treffer (z. B. Streifenwagen).
const SMASH_HP = { crate: 3, stand: 5, fridge: 4, machine: 6, drone: 3 };
function smashMesh(k, color) {
  const g = new THREE.Group(), M = (c) => new THREE.MeshLambertMaterial({ color: c });
  const B = (w, h, d, x, y, z, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  if (k === 'stand') { B(2.2, 0.9, 1.0, 0, 0.45, 0, color || '#e9c46a'); B(0.08, 2.2, 0.08, -1.0, 1.1, -0.45, '#555'); B(0.08, 2.2, 0.08, 1.0, 1.1, -0.45, '#555'); B(2.5, 0.1, 1.4, 0, 2.2, 0, '#e63946'); B(0.5, 0.35, 0.4, -0.5, 1.07, 0, '#ffffff'); B(0.5, 0.35, 0.4, 0.4, 1.07, 0, '#ffd23f'); }
  else if (k === 'fridge') { B(0.9, 1.9, 0.75, 0, 0.95, 0, color || '#f1faee'); B(0.06, 0.6, 0.06, 0.32, 1.25, 0.39, '#777'); }
  else if (k === 'machine') { B(2.4, 1.0, 1.6, 0, 0.7, 0, color || '#ffb703'); B(1.0, 1.0, 1.1, -0.5, 1.7, 0, color || '#ffb703'); B(0.2, 0.2, 2.2, 0.9, 1.5, 0.9, '#333'); B(2.6, 0.35, 1.8, 0, 0.18, 0, '#222'); }
  else if (k === 'drone') {   // Sprühdrohne auf Landeplatte: Rumpf, Tank, vier Arme mit Rotoren
    B(1.6, 0.06, 1.6, 0, 0.03, 0, '#495057'); B(0.6, 0.22, 0.6, 0, 0.45, 0, color || '#ced4da'); B(0.4, 0.3, 0.4, 0, 0.2, 0, '#7cb342');
    for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const arm = B(0.85, 0.06, 0.08, dx * 0.32, 0.5, dz * 0.32, '#212529'); arm.rotation.y = dx * dz > 0 ? -Math.PI / 4 : Math.PI / 4; B(0.5, 0.03, 0.08, dx * 0.6, 0.6, dz * 0.6, '#adb5bd'); B(0.06, 0.12, 0.06, dx * 0.6, 0.53, dz * 0.6, '#212529'); }
  }
  else return crateMesh(color);
  return g;
}
function smash(a, at) {
  const list = a.cards || [], n = a.n || list.length || 3, tg = [];
  const kind = a.kind || 'crate';
  for (let i = 0; i < n; i++) {
    const off = (a.offsets || [])[i], rr = a.r || 4.5;
    let ang = (i / n) * Math.PI * 2 + 0.4, x = at.x + (off ? off[0] : Math.cos(ang) * rr), z = at.z + (off ? off[1] : Math.sin(ang) * rr);
    // Ziele nicht auf die Fahrbahn stellen (Autos würden hindurchfahren) – Streifenwagen dürfen am Straßenrand stehen
    for (let tr = 0; !off && tr < 12 && kind !== 'copcar' && kind !== 'car' && W.terrainAt(x, z) === W.T.ROAD; tr++) { ang += 0.55; const r2 = rr * (1 + (tr % 3) * 0.25); x = at.x + Math.cos(ang) * r2; z = at.z + Math.sin(ang) * r2; }
    const res = W.resolveCircle(x, z, kind === 'car' || kind === 'copcar' || kind === 'machine' ? 1.6 : 0.8, 0); x = res.x; z = res.z;
    for (let k = 0; k < 6 && W.terrainAt(x, z) <= W.T.SHALLOW; k++) { x = (x + at.x) / 2; z = (z + at.z) / 2; }
    const t = { i, x, z, r: 0.8, hp: Math.ceil((SMASH_HP[kind] || 3) * (a.klein ? 0.67 : 1)), broken: false, read: !list[i], dead: false, cool: false };
    if (kind === 'car' || kind === 'copcar') {
      t.v = E.spawnVehicle(scene, kind === 'copcar' ? 'police' : (a.car || 'sedan'), x, z, a.h || 0, a.color);
      t.r = 1.6;
    } else { t.m = smashMesh(kind, a.color); t.m.position.set(x, 0, z); t.m.rotation.y = (a.h || 0) + i * 0.5; scene.add(t.m); }
    t.hit = (wp) => {
      if (t.broken) return;
      if (a.heat && !obj.heated) { obj.heated = true; window.dispatchEvent(new CustomEvent('nc-crime', { detail: { type: a.heat } })); }
      if (t.v) { E.damageVehicle(t.v, wp === 'fist' ? 14 : 34); t.broken = t.v.damage >= 85; }
      else { t.hp -= wp === 'fist' ? 1 : 3; t.m.rotation.z = (Math.random() - 0.5) * 0.25; if (t.hp <= 0) t.broken = true; }
      if (t.broken) {
        t.dead = true;
        if (t.m) { t.m.scale.y = 0.35; t.m.rotation.z = (Math.random() - 0.5) * 0.6; t.m.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.55); } });
          for (let k = 0; k < 4; k++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 0.35), new THREE.MeshLambertMaterial({ color: '#7a5a3a' })); d.position.set(t.x + (Math.random() - 0.5) * 2.2, 0.05, t.z + (Math.random() - 0.5) * 2.2); d.rotation.y = Math.random() * 3; scene.add(d); (t.deb = t.deb || []).push(d); } }
        UI.toast(`💥 ${a.item || 'Ziel'} ${tg.filter((q) => q.broken).length}/${n} zerlegt!`, 1.6);
        if (a.loot) loot(a.loot, a.lootWhy);
      }
    };
    tg.push(t); E.state.extra.push(t);
  }
  let open = false;
  const obj = { failMsg: '' };
  UI.toast(a.startMsg || 'Zerleg alles – tipp auf „Hauen“!', 4);
  obj.target = () => { const t = tg.find((q) => !q.broken) || tg.find((q) => !q.read); return t ? { x: t.x, z: t.z } : at; };
  obj.update = (dt, p) => {
    for (const t of tg) if (t.v) { t.x = t.v.x; t.z = t.v.z; }
    if (open) return 'run';
    for (const t of tg) {
      if (!t.broken || t.read) continue;
      const d = Math.hypot(p.x - t.x, p.z - t.z);
      if (t.cool) { if (d > 4) t.cool = false; continue; }
      if (d < (t.v ? 3.2 : 2.2) && !p.inVeh) {
        const c = list[t.i]; open = true;
        const fin = () => { open = false; t.read = true; }, back = () => { open = false; t.cool = true; };
        if (c.o) cards([c], a.cardHead || a.item || 'Fund', fin, back); else info(c, a.cardHead || a.item || 'Fund', fin, back);
        break;
      }
    }
    const b = tg.filter((q) => q.broken).length, r = tg.filter((q) => q.read).length;
    if (b === n && r === n) return 'ok';
    hud(b < n ? `🔨 ${a.item || 'Ziele'} zerlegt: ${b}/${n} – tipp auf „Hauen“${p.inVeh ? ' (erst aussteigen!)' : ''}` : `🔍 Durchsuch die Trümmer: ${r}/${n}`);
    return 'run';
  };
  obj.stop = () => {
    E.state.extra = E.state.extra.filter((q) => !tg.includes(q));
    const done = tg.every((q) => q.broken);
    for (const t of tg) {
      if (t.v) { if (!t.broken) E.removeVehicle(scene, t.v); }
      else { const m = t.m, deb = t.deb || []; if (done) _st(() => { scene.remove(m); deb.forEach((d) => scene.remove(d)); }, 90000); else { scene.remove(m); deb.forEach((d) => scene.remove(d)); } }
    }
  };
  return obj;
}

// ---------- Spürgerät-Suche (Anzeige über den Geigerzähler-Mechanismus in gkurs.js) ----------
function search(a) { UI.toast(a.foundMsg || 'Gefunden!', 2.5); if (a.loot) loot(a.loot, a.lootWhy); crime(a.heat); return { update: () => 'ok', target: () => null, failMsg: '' }; }

// ---------- Oszilloskop: Aktionspotenzial am Tintenfisch-Axon ----------
function ap(a, at, from, done) {
  busy(true);
  const o = overlay('Oszilloskop: Riesenaxon'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Reize das Axon mit verschiedenen Stärken – einmal kurz und als Dauerreiz. Beobachte die Kurve.';
  area.innerHTML = `<canvas class="osc" width="560" height="220"></canvas>
    <div class="shRow"><b>Reizstärke:</b><input type="range" class="aS" min="1" max="10" value="3"><span class="aSv"></span></div>
    <div class="shRow"><b>Reiz:</b><span class="aM"></span></div><button class="pb main aGo">⚡ Reizen</button><p class="ex aMsg"></p><div class="dQ"></div>`;
  const cv = area.querySelector('.osc'), c = cv.getContext('2d'), sI = area.querySelector('.aS'), sV = area.querySelector('.aSv');
  let mode = 0, tries = new Set(); const mB = area.querySelector('.aM');
  ['kurz', 'Dauerreiz'].forEach((l, i) => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = l; b.onclick = () => { mode = i; [...mB.children].forEach((x, k) => x.classList.toggle('on', k === mode)); }; mB.appendChild(b); });
  mB.children[0].classList.add('on');
  const show = () => { sV.textContent = `${sI.value}`; }; sI.oninput = show; show();
  const Y = (mv) => 200 - (mv + 90) / 130 * 190;
  const axes = () => { c.fillStyle = '#071a10'; c.fillRect(0, 0, 560, 220); c.strokeStyle = '#1f5c3a'; c.lineWidth = 1;
    for (const mv of [-70, -55, 0, 30]) { c.beginPath(); c.moveTo(0, Y(mv)); c.lineTo(560, Y(mv)); c.stroke(); c.fillStyle = '#4caf7a'; c.font = '12px system-ui'; c.fillText(`${mv} mV${mv === -55 ? ' (Schwelle)' : ''}`, 4, Y(mv) - 3); } };
  axes();
  const vAt = (t, s) => {   // t in ms, Reiz ab 1 ms
    if (t < 1) return -70;
    if (s < 5) { const peak = 3 * s; return -70 + peak * Math.exp(-(t - 1) / (mode ? 30 : 1.5)) * (mode ? 1 : 1); }
    const per = mode ? 40 / (s - 3) : 1e9; const tt = (t - 1) % per;
    if (tt < 0.6) return -70 + (tt / 0.6) * 15;
    if (tt < 1.4) return -55 + ((tt - 0.6) / 0.8) * 85;
    if (tt < 2.6) return 30 - ((tt - 1.4) / 1.2) * 110;
    if (tt < 5) return -80 + ((tt - 2.6) / 2.4) * 10;
    return mode ? -70 + Math.min(15, (tt - 5) * 1.5 * (s - 4)) * 0 : -70;
  };
  area.querySelector('.aGo').onclick = () => {
    const s = +sI.value, span = 40; axes(); c.strokeStyle = '#7CFFB2'; c.lineWidth = 2.5; c.beginPath();
    for (let i = 0; i <= 560; i++) { const t = i / 560 * span, v = vAt(t, s); i ? c.lineTo(i, Y(v)) : c.moveTo(i, Y(v)); }
    c.stroke();
    const m = area.querySelector('.aMsg');
    if (s < 5) { m.className = 'ex aMsg bad'; m.textContent = 'Unterschwellig: Die Spannung steigt kurz, erreicht die Schwelle (−55 mV) nicht – kein Aktionspotenzial.'; }
    else if (!mode) { m.className = 'ex aMsg good'; m.textContent = 'Aktionspotenzial! Es ist immer gleich hoch (+30 mV) – egal, wie stark du über der Schwelle reizt.'; }
    else { m.className = 'ex aMsg good'; m.textContent = `Dauerreiz Stärke ${s}: ${Math.floor(39 / (40 / (s - 3))) + 1} Aktionspotenziale. Je stärker der Reiz, desto dichter folgen sie aufeinander.`; }
    tries.add((s >= 5 ? 'sup' : 'sub') + mode + (mode && s >= 5 ? (s > 7 ? 'h' : 'l') : ''));
    if (tries.size >= 3 && !area.querySelector('.dQ').childElementCount) next();
  };
  const qs = [
    { q: 'Was passiert, wenn du über der Schwelle reizt – schwach oder stark?', o: ['*Es entsteht immer ein gleich hohes Aktionspotenzial (Alles-oder-Nichts).', 'Je stärker der Reiz, desto höher das Aktionspotenzial.', 'Es entsteht nie ein Aktionspotenzial.'], x: 'Alles-oder-Nichts-Gesetz: Unter der Schwelle nichts, darüber immer dieselbe Amplitude.' },
    { q: 'Wie verschlüsselt die Nervenzelle, dass ein Dauerreiz stärker ist?', o: ['*Durch mehr Aktionspotenziale pro Sekunde (Frequenz).', 'Durch höhere Aktionspotenziale.', 'Gar nicht.'], x: 'Frequenzcodierung: Reizstärke = Anzahl der Aktionspotenziale pro Zeit.' },
  ];
  let k = 0; const box = area.querySelector('.dQ');
  const next = () => { if (k < qs.length) inlineQ(box, qs[k++], next); else { o.remove(); busy(false); done('ok'); } };
  return null;
}

// ---------- Thermocycler: PCR programmieren ----------
function pcr(a, at, from, done) {
  busy(true);
  const o = overlay('Carmens Thermocycler'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Programmiere die drei Schritte eines PCR-Zyklus. Dann starte 30 Zyklen.';
  const ST = ['1. Doppelstrang trennen', '2. Primer binden', '3. Strang verlängern'], T = [37, 55, 72, 95], sel = [null, null, null];
  area.innerHTML = '<div class="pS"></div><button class="pb main pGo">▶ 30 Zyklen starten</button><div class="shMeter"><div class="shBar"></div><span class="shVal">Kopien: 1</span></div><p class="ex pMsg"></p><div class="dQ"></div>';
  const box = area.querySelector('.pS');
  ST.forEach((s, i) => { const r = document.createElement('div'); r.className = 'shRow'; r.innerHTML = `<b style="min-width:180px">${s}:</b>`; for (const t of T) { const b = document.createElement('button'); b.className = 'chip'; b.textContent = `${t} °C`; b.onclick = () => { sel[i] = t; [...r.querySelectorAll('.chip')].forEach((x) => x.classList.toggle('on', x === b)); }; r.appendChild(b); } box.appendChild(r); });
  const m = area.querySelector('.pMsg'), bar = area.querySelector('.shBar'), val = area.querySelector('.shVal');
  let ran = false;
  area.querySelector('.pGo').onclick = () => {
    if (ran) return;
    const bad = (t) => { m.className = 'ex pMsg bad'; m.textContent = t; };
    if (sel.includes(null)) return bad('Stell erst alle drei Temperaturen ein.');
    if (sel[0] !== 95) return bad('Schritt 1: Die beiden DNA-Stränge trennen sich erst bei etwa 95 °C – dann brechen die Wasserstoffbrücken.');
    if (sel[1] !== 55) return bad(sel[1] === 37 ? 'Schritt 2: Bei 37 °C binden die Primer auch an falsche Stellen – das Ergebnis wäre Müll. Etwas wärmer!' : 'Schritt 2: So heiß können die Primer nicht an die DNA binden. Kühler!');
    if (sel[2] !== 72) return bad('Schritt 3: Die hitzestabile Taq-Polymerase (aus heißen Quellen) arbeitet am besten bei 72 °C.');
    ran = true; m.className = 'ex pMsg good'; m.textContent = 'Programm läuft …'; let n = 0;
    const tick = setInterval(() => { n++; bar.style.width = n / 30 * 100 + '%'; val.textContent = `Zyklus ${n}: ${Math.pow(2, n).toLocaleString('de-DE')} Kopien`;
      if (n >= 30) { clearInterval(tick); m.textContent = 'Fertig! Aus einem einzigen DNA-Stück ist genug für eine Analyse geworden.'; inlineQ(area.querySelector('.dQ'), { q: 'Warum verdoppelt sich die DNA-Menge in jedem Zyklus?', o: ['*Jeder Strang dient als Vorlage für einen neuen Strang.', 'Weil die Polymerase sich teilt.', 'Weil man in jedem Zyklus neue Probe dazugibt.'], x: '2ⁿ: nach 30 Zyklen rund eine Milliarde Kopien (2³⁰ ≈ 1,07 Mrd.).' }, () => { o.remove(); busy(false); done('ok'); }); } }, 110);
  };
  return null;
}

// ---------- Gelelektrophorese ----------
function gel(a, at, from, done) {
  busy(true);
  const o = overlay('Volts Gelkammer'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Lade die Proben und leg die Spannung an. Wo die Proben hinkommen, entscheidest du.';
  area.innerHTML = '<canvas class="gelC" width="420" height="260"></canvas><div class="shRow"><b>Probentaschen am:</b><span class="gP"></span></div><button class="pb main gGo">⚡ Spannung an</button><p class="ex gMsg"></p><div class="dQ"></div>';
  const cv = area.querySelector('.gelC'), c = cv.getContext('2d');
  const match = Math.random() < 0.5 ? 1 : 2;
  const L = [['Marker', [100, 200, 400, 800, 1600]], ['Tatort', [300, 900]], ['Verd. A', match === 1 ? [300, 900] : [250, 1200]], ['Verd. B', match === 2 ? [300, 900] : [500, 700]]];
  let pole = null, t = 0, raf = 0;
  const pB = area.querySelector('.gP'); ['Minuspol (−)', 'Pluspol (+)'].forEach((l, i) => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = l; b.onclick = () => { pole = i; t = 0; draw(); [...pB.children].forEach((x, k) => x.classList.toggle('on', k === i)); }; pB.appendChild(b); });
  const draw = () => {
    c.fillStyle = '#1b2a3a'; c.fillRect(0, 0, 420, 260); c.fillStyle = '#2b4a63'; c.fillRect(20, 30, 380, 210);
    c.fillStyle = '#fff'; c.font = 'bold 12px system-ui'; c.fillText(pole === 1 ? '+ Pluspol' : '− Minuspol', 160, 20); c.fillText(pole === 1 ? '− Minuspol' : '+ Pluspol', 160, 255);
    L.forEach(([n, fr], i) => { const x = 45 + i * 92; c.fillStyle = '#0d1621'; c.fillRect(x, 36, 60, 6); c.fillStyle = '#ddd'; c.font = '11px system-ui'; c.fillText(n, x + 4, 52 + 0);
      for (const f of fr) { const sp = 1 / Math.log10(f); let y = 40 + t * sp * 520 * (pole === 1 ? -1 : 1); if (y < 30 || y > 238) continue; c.fillStyle = '#9efcff'; c.shadowColor = '#9efcff'; c.shadowBlur = 8; c.fillRect(x, y, 60, 4); c.shadowBlur = 0; } });
  };
  draw();
  area.querySelector('.gGo').onclick = () => {
    const m = area.querySelector('.gMsg');
    if (pole === null) { m.className = 'ex gMsg bad'; m.textContent = 'Wähle zuerst, an welchem Pol die Probentaschen liegen.'; return; }
    cancelAnimationFrame(raf); t = 0;
    let t0 = performance.now();
    const run = (now = performance.now()) => { t = Math.min(0.45, (now - t0) / 1000 * 0.25); draw(); if (t < 0.45) raf = requestAnimationFrame(run); else finish(); };
    const finish = () => {
      if (pole === 1) { m.className = 'ex gMsg bad'; m.textContent = 'Die DNA ist aus dem Gel gelaufen – nach oben weg! DNA ist negativ geladen (Phosphatgruppen) und wandert zum Pluspol. Taschen also an den Minuspol.'; return; }
      m.className = 'ex gMsg good'; m.textContent = 'Sauber getrennt: Kurze Stücke sind am weitesten gewandert, lange stecken oben fest.';
      if (!area.querySelector('.dQ').childElementCount) inlineQ(area.querySelector('.dQ'), { q: 'Welcher Verdächtige passt zur Tatortspur?', o: match === 1 ? ['*Verdächtiger A', 'Verdächtiger B', 'Keiner'] : ['Verdächtiger A', '*Verdächtiger B', 'Keiner'], x: 'Gleiches Bandenmuster = gleich lange Fragmente an denselben Stellen.' },
        () => inlineQ(area.querySelector('.dQ'), { q: 'Welche Bande ist im Marker am weitesten gewandert?', o: ['*Die mit 100 Basenpaaren', 'Die mit 1600 Basenpaaren', 'Alle gleich weit'], x: 'Kleine Fragmente schlüpfen leichter durch die Poren des Gels.' }, () => { o.remove(); busy(false); done('ok'); }));
    };
    run();
  };
  return null;
}

// ---------- Leitstand: Reaktor mit Steuerstäben stabil fahren ----------
function reactor(a, at, from, done) {
  busy(true);
  const o = overlay('Leitstand Turkey Bay'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Der Insider hat den Reaktor heruntergefahren. Fahr ihn mit den Steuerstäben auf 100 % Leistung und halte ihn dort stabil.';
  area.innerHTML = `<div class="shRow"><b>Steuerstäbe eingefahren:</b><input type="range" class="rR" min="0" max="100" value="80"><span class="rRv"></span></div>
    <div class="shMeter"><div class="shBar"></div><span class="shVal"></span></div><div class="rK"></div><p class="ex rMsg"></p><div class="dQ"></div>`;
  const rI = area.querySelector('.rR'), rV = area.querySelector('.rRv'), bar = area.querySelector('.shBar'), val = area.querySelector('.shVal'), kE = area.querySelector('.rK'), m = area.querySelector('.rMsg');
  let P = 30, hold = 0, scram = 0, won = false;
  const tick = setInterval(() => {
    const dt = 0.1, rods = +rI.value; rV.textContent = `${rods} %`;
    if (scram > 0) { scram -= dt; rI.value = 100; }
    const k = 1 + (50 - rods) * 0.0009;
    P = Math.max(1, P * Math.pow(k, dt * 25));
    if (P > 150 && scram <= 0) { scram = 3; m.className = 'ex rMsg bad'; m.textContent = 'NOTABSCHALTUNG! Die Leistung stieg zu schnell (k > 1). Alle Steuerstäbe fallen ein. Versuch es behutsamer.'; }
    bar.style.width = Math.min(100, P / 150 * 100) + '%'; val.textContent = `Leistung: ${Math.round(P)} %`;
    kE.textContent = `Vermehrungsfaktor k = ${k.toFixed(3).replace('.', ',')}  ${k > 1.0015 ? '▲ steigt' : k < 0.9985 ? '▼ sinkt' : '● stabil'}`;
    if (P >= 90 && P <= 110) hold += dt; else hold = Math.max(0, hold - dt * 2);
    if (!won && hold >= 5) { won = true; clearInterval(tick); m.className = 'ex rMsg good'; m.textContent = 'Stabil bei 100 %! Pro Spaltung löst im Mittel genau ein Neutron eine neue Spaltung aus.';
      inlineQ(area.querySelector('.dQ'), { q: 'Was hast du mit den Steuerstäben gemacht, als die Leistung stimmte?', o: ['*So eingestellt, dass k = 1 ist – die Kettenreaktion bleibt konstant.', 'Ganz herausgezogen.', 'Ganz eingefahren.'], x: 'Steuerstäbe fangen Neutronen ein. Herausziehen → k > 1 (Leistung steigt), Einfahren → k < 1 (Leistung sinkt).' }, () => { o.remove(); busy(false); done('ok'); }); }
    else if (!won && hold > 0 && scram <= 0) { m.className = 'ex rMsg good'; m.textContent = `Im grünen Bereich – halten! (${hold.toFixed(1).replace('.', ',')} / 5 s)`; }
  }, 100);
  return null;
}

// ---------- Epigenetik: Methylgruppen setzen ----------
function methyl(a, at, from, done) {
  busy(true);
  const o = overlay('Dr. Kims Methylierungs-Scanner'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Tippe auf die Gene, um Methylgruppen (CH₃) zu setzen oder zu entfernen. Stell das Muster der Tatortprobe nach.';
  const G = [['AHRR', 'Raucher-Marker'], ['Gen 2', 'Stoffwechsel'], ['Gen 3', 'Immunsystem'], ['Gen 4', 'Stressantwort']], want = [true, false, true, false];
  const me = [true, true, true, true];
  area.innerHTML = '<div class="mT"></div><div class="mG"></div><p class="ex mMsg"></p><div class="dQ"></div>';
  area.querySelector('.mT').innerHTML = '<b>Messung Tatortprobe – aktiv (an):</b> ' + G.map((g, i) => `${g[0]} ${want[i] ? '💡' : '⚫'}`).join(' · ');
  const box = area.querySelector('.mG'), m = area.querySelector('.mMsg');
  const paint = () => {
    box.innerHTML = '';
    G.forEach(([n, d], i) => { const b = document.createElement('button'); b.className = 'gene' + (me[i] ? ' me' : ''); b.innerHTML = `<span class="lamp">${me[i] ? '⚫' : '💡'}</span><b>${n}</b><small>${d}</small><span class="ch3">${me[i] ? 'CH₃ CH₃ CH₃' : '—'}</span>`;
      b.onclick = () => { me[i] = !me[i]; paint(); check(); }; box.appendChild(b); });
  };
  const check = () => {
    if (me.every((x, i) => !x === want[i])) { m.className = 'ex mMsg good'; m.textContent = 'Treffer! Bei Tony ist AHRR kaum methyliert – typisch für langjährige Raucher. Sein Zwilling (Nichtraucher) hat dort viele Methylgruppen.';
      if (!area.querySelector('.dQ').childElementCount) inlineQ(area.querySelector('.dQ'), { q: 'Was bewirken viele Methylgruppen an einem Gen?', o: ['*Das Gen wird abgeschaltet (nicht abgelesen).', 'Das Gen wird stärker abgelesen.', 'Die Basenfolge ändert sich.'], x: 'Methylierung verpackt die DNA dichter – die Transkription wird blockiert. Die Basenfolge bleibt gleich.' }, () => { o.remove(); busy(false); done('ok'); }); }
    else { m.className = 'ex mMsg'; m.textContent = 'Methylgruppe = Gen aus, keine Methylgruppe = Gen an.'; }
  };
  paint(); check();
  return null;
}

// ---------- Blutzucker: einen Tag lang Bauchspeicheldrüse spielen ----------
function glucose(a, at, from, done) {
  busy(true);
  const o = overlay('Ein Tag als Bauchspeicheldrüse'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Halte den Blutzucker zwischen 70 und 140 mg/dl. Insulin senkt ihn, Glukagon hebt ihn. Achte auf Mahlzeiten und Sport!';
  area.innerHTML = '<canvas class="gC" width="560" height="200"></canvas><div class="gInfo"></div><div class="shRow gBtns"><button class="pb main gI">💉 Insulin</button><button class="pb gG">⬆ Glukagon</button></div><button class="pb gStart main">▶ Tag starten</button><p class="ex gMsg"></p><div class="dQ"></div>';
  const cv = area.querySelector('.gC'), c = cv.getContext('2d'), info = area.querySelector('.gInfo'), m = area.querySelector('.gMsg');
  const EV = [[7, 'Frühstück 🥐', 55], [12.5, 'Mittagessen 🍝', 70], [16, 'Fußballtraining ⚽', -45], [19, 'Abendessen 🌮', 50], [21, 'Cola 🥤', 35]];
  let g, h, ins, glu, carb, hist, inR, tick = null, ev;
  const Y = (v) => 190 - (v - 30) / 200 * 180;
  const draw = () => {
    c.fillStyle = '#10142a'; c.fillRect(0, 0, 560, 200); c.fillStyle = 'rgba(45,198,83,.18)'; c.fillRect(0, Y(140), 560, Y(70) - Y(140));
    c.fillStyle = '#9aa'; c.font = '11px system-ui'; c.fillText('140', 2, Y(140) - 2); c.fillText('70', 2, Y(70) + 11);
    c.strokeStyle = '#ffd23f'; c.lineWidth = 2.5; c.beginPath(); hist.forEach(([t, v], i) => { const x = t / 24 * 560; i ? c.lineTo(x, Y(v)) : c.moveTo(x, Y(v)); }); c.stroke();
    for (const [t, n] of EV) { c.fillStyle = '#fff'; c.fillText(n.split(' ')[1], t / 24 * 560 - 6, 14); }
    if (g !== undefined) { c.font = 'bold 15px system-ui'; c.textAlign = 'right'; c.fillStyle = g < 70 || g > 140 ? '#ff6b6b' : '#7CFFB2'; c.fillText(`${Math.round(g)} mg/dl · ${Math.floor(h)}:00 Uhr`, 552, 36); c.textAlign = 'left'; }
  };
  const start = () => {
    g = 90; h = 6; ins = 0; glu = 0; carb = 0; hist = [[6, 90]]; inR = 0; ev = 0; m.textContent = ''; draw();
    clearInterval(tick); tick = setInterval(() => {
      const dt = 0.05; h += dt;
      while (ev < EV.length && h >= EV[ev][0]) { carb += EV[ev][2]; info.textContent = `${EV[ev][1]} – ${EV[ev][2] > 0 ? 'Zucker strömt ins Blut' : 'Muskeln verbrauchen Zucker'}`; ev++; }
      const take = carb * Math.min(1, dt * 1.6); carb -= take; g += take;
      g -= ins * dt * 2.2; ins = Math.max(0, ins - dt * 1.2 * Math.max(ins, 4));
      g += glu * dt * 2.2; glu = Math.max(0, glu - dt * 1.2 * Math.max(glu, 4));
      g -= dt * 4; g = Math.max(35, Math.min(260, g));
      if (g >= 70 && g <= 140) inR += dt;
      hist.push([h, g]); draw();
      if (g < 60) info.textContent = '⚠ Unterzucker: Zittern, Schwitzen, Heißhunger! Glukagon!'; else if (g > 180) info.textContent = '⚠ Überzucker: Müdigkeit, Durst. Insulin!';
      if (h >= 24) { clearInterval(tick); tick = null; const pct = Math.round(inR / 18 * 100);
        if (pct >= 75) { m.className = 'ex gMsg good'; m.textContent = `Geschafft: ${pct} % des Tages im grünen Bereich. So arbeitet eine gesunde Bauchspeicheldrüse – nur ohne Knöpfe, ganz automatisch.`;
          inlineQ(area.querySelector('.dQ'), { q: 'Was hast du nach dem Mittagessen gebraucht?', o: ['*Insulin – damit Zellen Glukose aufnehmen und die Leber Glykogen speichert.', 'Glukagon.', 'Gar nichts.'], x: 'Insulin und Glukagon sind Gegenspieler: Insulin senkt, Glukagon hebt den Blutzucker.' }, () => { o.remove(); busy(false); done('ok'); }); }
        else { m.className = 'ex gMsg bad'; m.textContent = `Nur ${pct} % im grünen Bereich – reagiere früher auf Mahlzeiten und Sport. Neuer Tag?`; area.querySelector('.gStart').style.display = ''; } }
    }, 70);
    area.querySelector('.gStart').style.display = 'none';
  };
  area.querySelector('.gI').onclick = () => { if (tick) ins += 9; };
  area.querySelector('.gG').onclick = () => { if (tick) glu += 9; };
  area.querySelector('.gStart').onclick = start;
  hist = [[6, 90]]; draw();
  return null;
}

// ---------- Regelkreis: Anabolika und negative Rückkopplung ----------
function feedback(a, at, from, done) {
  busy(true);
  const o = overlay('Sportmedizin: Hormon-Regelkreis'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Simuliere einen Sportler, der Anabolika (künstliches Testosteron) spritzt. Beobachte, was der Körper selbst macht.';
  area.innerHTML = `<div class="shRow"><b>Anabolika-Dosis:</b><input type="range" class="fD" min="0" max="100" value="0"><span class="fDv"></span></div><div class="fbRows"></div><p class="ex fbMsg"></p><div class="dQ"></div>`;
  const rows = area.querySelector('.fbRows'), dI = area.querySelector('.fD'), dV = area.querySelector('.fDv');
  const N = ['Hypophyse: LH-Signal', 'Hoden: eigenes Testosteron', 'Hodengröße', 'Testosteron im Blut gesamt'];
  const els = N.map((n) => { const r = document.createElement('div'); r.className = 'dRow'; r.innerHTML = `<span class="dN">${n}</span><span class="dB"><i></i></span><span class="dP"></span>`; rows.appendChild(r); return r; });
  let seen = 0, asked = false;
  const paint = () => {
    const d = +dI.value; dV.textContent = d ? `${d} %` : 'keine';
    const lh = Math.max(5, 100 - d * 1.4), own = lh, size = 55 + lh * 0.45, tot = Math.min(100, own * 0.5 + d * 1.2);
    [lh, own, size, tot].forEach((v, i) => { els[i].querySelector('i').style.width = v + '%'; els[i].querySelector('.dP').textContent = Math.round(v) + ' %'; els[i].classList.toggle('low', false); });
    if (d >= 60) seen++;
    const m = area.querySelector('.fbMsg');
    m.className = 'ex fbMsg'; m.textContent = d ? 'Das Gehirn misst: „Genug Testosteron im Blut!“ – und drosselt das LH-Signal. Die Hoden bekommen keinen Auftrag mehr.' : 'Ohne Doping: Das Gehirn regelt die Testosteron-Produktion selbst.';
    if (seen && !asked) { asked = true; next(); }
  };
  const qs = [
    { q: 'Was passiert mit der eigenen Testosteron-Produktion bei hoher Anabolika-Dosis?', o: ['*Sie sinkt fast auf null – die Hoden schrumpfen.', 'Sie steigt mit.', 'Sie bleibt gleich.'], x: 'Negative Rückkopplung: Viel Hormon im Blut hemmt Hypothalamus und Hypophyse.' },
    { q: 'Was passiert nach dem Absetzen der Anabolika?', o: ['*Erst einmal Testosteron-Mangel, bis der Regelkreis wieder anläuft – manchmal mit bleibenden Schäden.', 'Sofort alles normal.', 'Der Körper produziert dann doppelt so viel.'], x: 'Die Hormonachse braucht Wochen bis Monate, um sich zu erholen.' },
  ];
  let k = 0; const box = area.querySelector('.dQ');
  const next = () => { if (k < qs.length) inlineQ(box, qs[k++], next); else { o.remove(); busy(false); done('ok'); } };
  dI.oninput = paint; paint();
  return null;
}

// ---------- Du bist der Falke: Selektion selbst erzeugen ----------
function predator(a, at, from, done) {
  busy(true);
  const o = overlay('Du bist der Falke'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Auf der Baumrinde sitzen braune und grüne Echsen. Tippe in jeder Runde so viele an, wie du entdeckst. Die Überlebenden bekommen Nachkommen.';
  area.innerHTML = '<canvas class="hawk" width="560" height="300"></canvas><div class="hInfo"></div><button class="pb main hGo">▶ Jagd starten (Generation 1)</button><div class="fbRows hBars"></div><p class="ex hMsg"></p><div class="dQ"></div>';
  const cv = area.querySelector('.hawk'), c = cv.getContext('2d'), info = area.querySelector('.hInfo'), bars = area.querySelector('.hBars');
  // Rinde: Rauschen in Brauntönen, einmal erzeugt
  const bark = document.createElement('canvas'); bark.width = 560; bark.height = 300; const b = bark.getContext('2d');
  b.fillStyle = '#6b4a2b'; b.fillRect(0, 0, 560, 300);
  for (let i = 0; i < 2600; i++) { b.fillStyle = ['#5a3d22', '#7a5634', '#4e351e', '#866040'][i % 4]; b.fillRect(Math.random() * 560, Math.random() * 300, 3 + Math.random() * 14, 2 + Math.random() * 4); }
  let pop = Array.from({ length: 20 }, (_, i) => (i % 2 ? 'g' : 'b')), gen = 1, liz = [], hunting = false, hist = [];
  const freq = () => pop.filter((x) => x === 'b').length / pop.length;
  const drawBars = () => { bars.innerHTML = ''; hist.forEach(([g, f]) => { const r = document.createElement('div'); r.className = 'dRow'; r.innerHTML = `<span class="dN">Generation ${g}</span><span class="dB"><i style="width:${f * 100}%;background:#8b5e34"></i></span><span class="dP">${Math.round(f * 100)} % braun</span>`; bars.appendChild(r); }); };
  hist.push([1, freq()]); drawBars();
  const place = () => { liz = pop.map((m) => ({ m, x: 20 + Math.random() * 520, y: 20 + Math.random() * 260, r: Math.random() * 6.28, alive: true })); cv._liz = liz; };
  const draw = () => {
    c.drawImage(bark, 0, 0);
    for (const l of liz) if (l.alive) { c.save(); c.translate(l.x, l.y); c.rotate(l.r); c.fillStyle = l.m === 'g' ? '#5fbf3a' : '#8a6440'; c.beginPath(); c.ellipse(0, 0, 11, 4.5, 0, 0, 7); c.fill(); c.fillRect(-20, -1.2, 10, 2.4); c.fillStyle = '#1a1208'; c.fillRect(7, -1, 2, 2); c.restore(); }
  };
  place(); draw();
  cv.onpointerdown = (e) => {
    if (!hunting) return;
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * 560 / r.width, y = (e.clientY - r.top) * 300 / r.height;
    for (const l of liz) if (l.alive && Math.hypot(l.x - x, l.y - y) < 16) { l.alive = false; draw(); break; }
  };
  const goBtn = area.querySelector('.hGo');
  goBtn.onclick = () => {
    if (hunting) return; hunting = true; goBtn.disabled = true; place(); draw();
    let t = 8; info.textContent = `Jagd läuft … ${t} s`;
    const iv = setInterval(() => { t--; info.textContent = `Jagd läuft … ${t} s`; if (t > 0) return;
      clearInterval(iv); hunting = false; goBtn.disabled = false;
      const surv = liz.filter((l) => l.alive).map((l) => l.m), eaten = liz.length - surv.length;
      // Überlebende vermehren sich wieder auf 20 (Nachkommen erben die Farbe)
      const next = []; for (let i = 0; i < 20; i++) next.push(surv.length ? surv[Math.floor(Math.random() * surv.length)] : (i % 2 ? 'g' : 'b'));
      pop = next; gen++; hist.push([gen, freq()]); drawBars();
      info.textContent = `Du hast ${eaten} Echsen erwischt. Die Überlebenden haben Nachkommen bekommen.`;
      if (gen <= 3 || freq() < 0.6) { goBtn.textContent = `▶ Jagd starten (Generation ${gen})`; if (gen > 3) info.textContent += ' Noch kaum Veränderung – jag weiter, eine Generation mehr!'; }
      else { goBtn.style.display = 'none'; const m = area.querySelector('.hMsg'); m.className = 'ex hMsg good';
        m.textContent = `Start: 50 % braun – jetzt: ${Math.round(freq() * 100)} % braun. Du hast nichts „entschieden“ – du hast nur die auffälligen Echsen leichter gesehen.`;
        const qs = [
          { q: 'Warum gibt es jetzt mehr braune Echsen?', o: ['*Braune Echsen wurden auf der Rinde seltener entdeckt, überlebten öfter und vererbten ihre Farbe.', 'Die Echsen haben sich absichtlich braun gefärbt.', 'Braune Echsen sind stärker.'], x: 'Natürliche Selektion: Der Fressfeind „sortiert“, die Vererbung gibt das Merkmal weiter.' },
          { q: 'Was würde passieren, wenn die Echsen auf grünen Blättern leben?', o: ['*Dann wären grüne Echsen im Vorteil und würden häufiger.', 'Sie würden trotzdem braun bleiben.', 'Alle Echsen würden aussterben.'], x: 'Welches Merkmal „passt“, hängt von der Umwelt ab – Selektion hat kein festes Ziel.' } ];
        let k = 0; const nx = () => { if (k < qs.length) inlineQ(area.querySelector('.dQ'), qs[k++], nx); else { o.remove(); busy(false); done('ok'); } }; nx(); }
    }, 1000);
  };
  return null;
}

// ---------- Zwei Inseln: Genfluss und Artbildung ----------
function islands(a, at, from, done) {
  busy(true);
  const o = overlay('Inselsimulator: Darwinfinken'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Auf Insel A gibt es harte, große Samen, auf Insel B kleine, weiche. Lass Generationen vergehen – mit und ohne Brücke zwischen den Inseln.';
  area.innerHTML = `<canvas class="isl" width="560" height="220"></canvas>
    <div class="shRow"><b>Generationen:</b><input type="range" class="iG" min="0" max="200" value="0"><span class="iGv"></span></div>
    <div class="shRow"><b>Landbrücke (Genfluss):</b><span class="iB"></span></div><p class="ex iMsg"></p><div class="dQ"></div>`;
  const cv = area.querySelector('.isl'), c = cv.getContext('2d'), gI = area.querySelector('.iG'), gV = area.querySelector('.iGv');
  let bridge = 1, seenSplit = false, seenBridge = false, asked = false;
  const bB = area.querySelector('.iB'); ['an', 'aus'].forEach((l, i) => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = l; b.onclick = () => { bridge = i === 0 ? 1 : 0; paint(); }; bB.appendChild(b); });
  const hist = (lx, mean, col, label) => {
    c.fillStyle = col; for (let x = 2; x <= 18; x += 0.25) { const h = 140 * Math.exp(-((x - mean) ** 2) / (2 * 1.3 ** 2)); c.fillRect(20 + (x - 2) * 32, 180 - h, 6, h); }
    c.fillStyle = col; c.font = 'bold 13px system-ui'; c.fillText(label, lx, 200);
  };
  const paint = () => {
    const g = +gI.value; gV.textContent = g;
    [...bB.children].forEach((b, i) => b.classList.toggle('on', (i === 0) === !!bridge));
    const f = 1 - Math.exp(-g / 45), d = bridge ? 0.6 * f : 4.5 * f;
    c.fillStyle = '#0b2a3d'; c.fillRect(0, 0, 560, 220);
    c.fillStyle = '#9aa'; c.font = '11px system-ui'; c.fillText('Schnabeltiefe →', 470, 214);
    hist(20, 10 + d, 'rgba(255,183,3,.85)', `Insel A: ${(10 + d).toFixed(1).replace('.', ',')} mm`);
    hist(290, 10 - d, 'rgba(76,201,240,.85)', `Insel B: ${(10 - d).toFixed(1).replace('.', ',')} mm`);
    const m = area.querySelector('.iMsg');
    if (g > 120 && !bridge) { seenSplit = true; m.className = 'ex iMsg good'; m.textContent = 'Die Schnäbel haben sich weit auseinanderentwickelt. Nach so langer Trennung erkennen sich die Finken nicht mehr als Partner: zwei Arten.'; }
    else if (g > 120 && bridge) { seenBridge = true; m.className = 'ex iMsg'; m.textContent = 'Mit Brücke wandern Finken hin und her und paaren sich – die Gene vermischen sich ständig. Kaum Unterschiede.'; }
    else { m.className = 'ex iMsg'; m.textContent = ''; }
    if (seenSplit && seenBridge && !asked) { asked = true; next(); }
  };
  const qs = [
    { q: 'Warum bleiben die Finken mit Brücke fast gleich?', o: ['*Durch den Genfluss vermischen sich die Gene beider Inseln immer wieder.', 'Weil es auf beiden Inseln dasselbe Futter gibt.', 'Weil Brücken Mutationen verhindern.'], x: 'Erst die Trennung (Isolation) unterbricht den Genfluss – dann können sich Populationen auseinanderentwickeln.' },
    { q: 'Ab wann spricht man von zwei Arten?', o: ['*Wenn sie sich nicht mehr miteinander fortpflanzen (reproduktive Isolation).', 'Sobald die Schnäbel 1 mm verschieden sind.', 'Wenn sie auf verschiedenen Inseln wohnen.'], x: 'Das Aussehen allein entscheidet nicht – entscheidend sind fruchtbare gemeinsame Nachkommen.' },
  ];
  let k = 0; const next = () => { if (k < qs.length) inlineQ(area.querySelector('.dQ'), qs[k++], next); else { o.remove(); busy(false); done('ok'); } };
  gI.oninput = paint; paint();
  return null;
}

// ---------- Datierungslabor: C-14 und Kalium-Argon ----------
function dating(a, at, from, done) {
  busy(true);
  const o = overlay('Museumslabor: Altersbestimmung'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Wähle eine Probe und eine Messmethode. Das Gerät zeigt, wie viel vom radioaktiven Ausgangsstoff noch übrig ist.';
  const S = [['Rex’ „T-Rex-Zahn“', 0.5, null], ['Knochen aus einer Höhle', 0.25, null], ['Vulkanasche unter einem echten T-Rex', 0, 0.964]];
  const MT = [['C-14 (T½ = 5730 Jahre)', 1], ['Kalium-40 (T½ = 1,25 Mrd. Jahre)', 2]];
  area.innerHTML = '<div class="shRow"><b>Probe:</b><span class="dS"></span></div><div class="shRow"><b>Methode:</b><span class="dM"></span></div><div class="shMeter"><div class="shBar"></div><span class="shVal">–</span></div><p class="ex dMsg"></p><div class="dQ"></div>';
  let sI = 0, mI = 0; const seen = new Set();
  const chips = (sel, list, set) => { const box = area.querySelector(sel); list.forEach(([l], i) => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = l; b.onclick = () => { set(i); paint(); }; box.appendChild(b); }); return box; };
  const sB = chips('.dS', S, (i) => { sI = i; }), mB = chips('.dM', MT, (i) => { mI = i; });
  const bar = area.querySelector('.shBar'), val = area.querySelector('.shVal'), m = area.querySelector('.dMsg');
  const paint = () => {
    [...sB.children].forEach((b, i) => b.classList.toggle('on', i === sI)); [...mB.children].forEach((b, i) => b.classList.toggle('on', i === mI));
    const s = S[sI], r = mI === 0 ? s[1] : s[2];
    if (mI === 0 && s[1] === 0) { bar.style.width = '0%'; val.textContent = 'C-14: nicht messbar (< 0,1 %)'; m.className = 'ex dMsg'; m.textContent = 'Nach rund 50 000 Jahren ist kaum noch C-14 übrig – für Millionen Jahre alte Proben ist die Methode blind.'; }
    else if (mI === 1 && s[2] === null) { bar.style.width = '0%'; val.textContent = 'Kalium-Argon: für Knochen ungeeignet'; m.className = 'ex dMsg'; m.textContent = 'Kalium-Argon funktioniert bei vulkanischem Gestein – und für junge Proben ist die Halbwertszeit viel zu lang.'; }
    else { bar.style.width = r * 100 + '%'; val.textContent = `Restanteil ${mI === 0 ? 'C-14' : 'K-40'}: ${(r * 100).toFixed(1).replace('.', ',')} %`; m.className = 'ex dMsg'; m.textContent = ''; seen.add(sI); }
    if (seen.size >= 3 && !area.querySelector('.dQ').childElementCount) next();
  };
  const qs = [
    { q: 'Rex’ „T-Rex-Zahn“ hat noch 50 % C-14. Wie alt ist er?', o: ['*Etwa 5700 Jahre – also keinesfalls ein Dinosaurier.', 'Etwa 66 Millionen Jahre', 'Etwa 570 Jahre'], x: '50 % = eine Halbwertszeit = 5730 Jahre. Dinosaurier starben vor rund 66 Millionen Jahren aus – Fälschung (oder ein moderner Knochen mit Gips)!' },
    { q: 'Der Höhlenknochen hat noch 25 % C-14. Wie alt ist er?', o: ['*Etwa 11 500 Jahre (zwei Halbwertszeiten)', 'Etwa 2900 Jahre', 'Etwa 25 000 Jahre'], x: '100 % → 50 % → 25 %: zwei Halbwertszeiten = 2 × 5730 Jahre.' },
    { q: 'Wie bestimmt man das Alter echter Dinosaurier?', o: ['*Über langlebige Isotope wie Kalium-40 in Vulkanschichten darüber und darunter.', 'Mit C-14 direkt am Knochen.', 'Am Gewicht des Knochens.'], x: 'Die Vulkanasche unter dem T-Rex ist etwa 66 Millionen Jahre alt – damit ist der Fund datiert.' },
  ];
  let k = 0; const next = () => { if (k < qs.length) inlineQ(area.querySelector('.dQ'), qs[k++], next); else { o.remove(); busy(false); done('ok'); } };
  paint();
  return null;
}

// ---------- Schädel-Messstation ----------
function skulls(a, at, from, done) {
  busy(true);
  const o = overlay('Schädel-Messstation'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'In der Kiste lagen drei Schädel ohne Etikett. Miss sie aus und bestimme, wer wer ist.';
  const SP = shuffle([
    { n: 'Australopithecus afarensis („Lucy“)', vol: '≈ 450 cm³', brow: 'deutlich', face: 'weit vorgewölbt (Schnauze)', fm: 'eher zentral' },
    { n: 'Homo erectus', vol: '≈ 900 cm³', brow: 'sehr kräftiger Wulst', face: 'leicht vorgewölbt', fm: 'zentral' },
    { n: 'Homo sapiens', vol: '≈ 1350 cm³', brow: 'kaum vorhanden', face: 'flach, steile Stirn', fm: 'zentral' },
  ]);
  const names = ['Australopithecus afarensis („Lucy“)', 'Homo erectus', 'Homo sapiens'], guess = [null, null, null];
  area.innerHTML = '<div class="skG"></div><button class="pb main skC">Auswerten</button><p class="ex skM"></p>';
  const box = area.querySelector('.skG');
  SP.forEach((s, i) => {
    const d = document.createElement('div'); d.className = 'skull';
    d.innerHTML = `<b>Schädel ${'ABC'[i]}</b> <span class="skE">💀</span><button class="chip skMe">📏 Messen</button><div class="skD"></div><div class="skN"></div>`;
    d.querySelector('.skMe').onclick = () => { d.querySelector('.skD').innerHTML = `Gehirnvolumen: <b>${s.vol}</b><br>Überaugenwulst: ${s.brow}<br>Gesicht: ${s.face}<br>Hinterhauptsloch: ${s.fm}`; };
    const nb = d.querySelector('.skN'); names.forEach((n) => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = n.split(' („')[0]; b.onclick = () => { guess[i] = n; [...nb.children].forEach((x) => x.classList.toggle('on', x === b)); }; nb.appendChild(b); });
    box.appendChild(d);
  });
  area.querySelector('.skC').onclick = () => {
    const m = area.querySelector('.skM');
    if (guess.includes(null)) { m.className = 'ex skM bad'; m.textContent = 'Ordne erst allen drei Schädeln einen Namen zu.'; return; }
    const wrong = guess.map((g, i) => (g !== SP[i].n ? 'ABC'[i] : null)).filter(Boolean);
    if (wrong.length) { m.className = 'ex skM bad'; m.textContent = `✘ Schädel ${wrong.join(' und ')} stimmt noch nicht. Tipp: Das Gehirn ist im Lauf der Menschwerdung immer größer geworden, das Gesicht flacher.`; return; }
    m.className = 'ex skM good'; m.textContent = '✔ Richtig! Erst kam der aufrechte Gang (Lucy, kleines Gehirn), dann wuchs das Gehirn: Homo erectus etwa doppelt, Homo sapiens etwa dreimal so groß wie bei Lucy.';
    const b = area.querySelector('.skC'); b.textContent = 'Weiter'; b.onclick = () => { o.remove(); busy(false); done('ok'); };
  };
  return null;
}

// Kleiner Liniengraph für Simulationen
function lineChart(c, W2, H2, series, xmax, ymax, xl) {
  c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, W2, H2);
  c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 1; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(30, H2 - 20 - k * (H2 - 30) / 4); c.lineTo(W2, H2 - 20 - k * (H2 - 30) / 4); c.stroke(); }
  c.fillStyle = '#9aa'; c.font = '11px system-ui'; c.fillText(xl, W2 - 70, H2 - 5);
  series.forEach((s, i) => {
    c.strokeStyle = s.col; c.lineWidth = 2.5; c.beginPath();
    s.pts.forEach(([x, y], k) => { const px = 30 + x / xmax * (W2 - 36), py = H2 - 20 - Math.min(1, y / ymax) * (H2 - 30); k ? c.lineTo(px, py) : c.moveTo(px, py); }); c.stroke();
    c.fillStyle = s.col; c.font = 'bold 12px system-ui'; c.fillText(s.name, 34 + i * ((W2 - 40) / series.length), 14);
  });
}

// ---------- Nahrungsnetz: Was passiert, wenn Pythons ausgesetzt werden? ----------
function foodweb(a, at, from, done) {
  busy(true);
  const o = overlay('Nahrungsnetz-Simulator Everglades'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Simuliere 20 Jahre Sumpf – einmal ohne und einmal mit ausgesetzten Pythons. Vergleiche die Bestände.';
  area.innerHTML = '<canvas class="fw" width="560" height="230"></canvas><div class="shRow"><b>Pythons ausgesetzt:</b><span class="fP"></span></div><button class="pb main fGo">▶ 20 Jahre simulieren</button><p class="ex fMsg"></p><div class="dQ"></div>';
  const cv = area.querySelector('.fw'), c = cv.getContext('2d'); let py = 0; const seen = new Set();
  const pB = area.querySelector('.fP'); ['nein', 'ja'].forEach((l, i) => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = l; b.onclick = () => { py = i; [...pB.children].forEach((x, k) => x.classList.toggle('on', k === i)); }; pB.appendChild(b); });
  pB.children[0].classList.add('on');
  const sim = (withP) => {
    let pl = 60, ha = 50, wa = 30, pyt = withP ? 2 : 0; const S = [[], [], [], []];
    for (let y = 0; y <= 20; y += 0.25) {
      S[0].push([y, pl]); S[1].push([y, ha]); S[2].push([y, wa]); S[3].push([y, pyt * 2.5]);
      const dt = 0.25;
      const dpl = 0.5 * pl * (1 - pl / 100) - 0.012 * pl * ha;
      const dha = 0.006 * pl * ha - 0.2 * ha - 0.004 * ha * wa - 0.03 * ha * pyt;
      const dwa = 0.003 * ha * wa - 0.08 * wa - 0.03 * wa * pyt;
      const dpy = withP ? 0.5 * pyt * (1 - pyt / 30) : 0;
      pl = Math.max(1, pl + dpl * dt); ha = Math.max(0.3, ha + dha * dt); wa = Math.max(0.2, wa + dwa * dt); pyt = Math.max(0, pyt + dpy * dt);
    }
    return S;
  };
  const draw = (S) => lineChart(c, 560, 230, [{ name: 'Pflanzen', col: '#7CFF4F', pts: S[0] }, { name: 'Sumpfkaninchen', col: '#ffd23f', pts: S[1] }, { name: 'Waschbären', col: '#ff9f6b', pts: S[2] }, { name: 'Pythons', col: '#ff4fa8', pts: S[3] }], 20, 100, 'Jahre →');
  draw(sim(false));
  area.querySelector('.fGo').onclick = () => {
    const S = sim(!!py); draw(S); seen.add(py);
    const m = area.querySelector('.fMsg'); m.className = 'ex fMsg';
    const fm = (v) => v < 1 ? 'unter 1' : Math.round(v), ha = fm(S[1][S[1].length - 1][1]), wa = fm(S[2][S[2].length - 1][1]);
    m.textContent = py ? `Mit Pythons: Kaninchen ${ha}, Waschbären ${wa} – fast verschwunden. Die Pflanzen wachsen dagegen üppiger.` : `Ohne Pythons pendeln sich die Bestände ein: Kaninchen ${ha}, Waschbären ${wa}.`;
    if (seen.size === 2 && !area.querySelector('.dQ').childElementCount) next();
  };
  const qs = [
    { q: 'Warum nehmen die Pflanzen zu, wenn Pythons dazukommen?', o: ['*Die Pythons fressen die Pflanzenfresser – es wird weniger Pflanzen gefressen.', 'Pythons düngen die Pflanzen.', 'Pythons fressen Pflanzen nicht, deshalb ändert sich nichts.'], x: 'Eine Änderung oben im Nahrungsnetz wirkt bis zu den Produzenten hinunter (trophische Kaskade).' },
    { q: 'Warum geht es den Waschbären auch schlecht, obwohl die Python nicht nur sie frisst?', o: ['*Die Python frisst sie UND ihre Beute – sie verlieren doppelt.', 'Waschbären mögen keine Schlangen.', 'Das ist Zufall.'], x: 'Die Python ist Fressfeind und Nahrungskonkurrent zugleich.' },
  ];
  let k = 0; const next = () => { if (k < qs.length) inlineQ(area.querySelector('.dQ'), qs[k++], next); else { o.remove(); busy(false); done('ok'); } };
  return null;
}

// ---------- Toleranzkurven: Salzgehalt ----------
function tolerance(a, at, from, done) {
  busy(true);
  const o = overlay('Meereslabor: Salztoleranz'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Stelle den Salzgehalt im Testbecken ein und beobachte, wie gut die drei Pflanzen wachsen. Normales Meerwasser hat etwa 35 ‰.';
  const SP = [['Sägegras', 0, 7, '#c9b458'], ['Sumpfzypresse', 2, 10, '#7a9a4a'], ['Rote Mangrove', 25, 30, '#2a9d8f']];
  area.innerHTML = '<canvas class="tol" width="560" height="210"></canvas><div class="shRow"><b>Salzgehalt:</b><input type="range" class="tS" min="0" max="45" value="0"><span class="tSv"></span></div><div class="fbRows tB"></div><div class="dQ"></div>';
  const cv = area.querySelector('.tol'), c = cv.getContext('2d'), sI = area.querySelector('.tS'), sV = area.querySelector('.tSv'), bars = area.querySelector('.tB');
  const g = (sp, x) => { const [, , w] = sp; const opt = sp[1]; return Math.max(0, 1 - ((x - (opt + w * 0.6)) / (w * 1.4)) ** 2); };
  const growth = (sp, x) => sp[0] === 'Rote Mangrove' ? Math.max(0, 1 - ((x - 25) / 22) ** 2) * (x < 3 ? 0.55 : 1) : sp[0] === 'Sägegras' ? Math.max(0, 1 - (x / 10) ** 2) : Math.max(0, 1 - ((x - 1) / 9) ** 2);
  const els = SP.map(([n]) => { const r = document.createElement('div'); r.className = 'dRow'; r.innerHTML = `<span class="dN">${n}</span><span class="dB"><i></i></span><span class="dP"></span>`; bars.appendChild(r); return r; });
  const seen = new Set();
  const paint = () => {
    const x = +sI.value; sV.textContent = `${x} ‰`;
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 210);
    SP.forEach((sp, i) => { c.strokeStyle = sp[3]; c.lineWidth = 3; c.beginPath(); for (let s = 0; s <= 45; s += 0.5) { const px = 20 + s / 45 * 530, py = 185 - growth(sp, s) * 160; s ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.fillStyle = sp[3]; c.font = 'bold 12px system-ui'; c.fillText(sp[0], 24 + i * 150, 16); });
    c.strokeStyle = '#fff'; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(20 + x / 45 * 530, 20); c.lineTo(20 + x / 45 * 530, 190); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#9aa'; c.font = '11px system-ui'; c.fillText('0 ‰ Süßwasser', 22, 204); c.fillText('35 ‰ Meer', 20 + 35 / 45 * 530 - 25, 204);
    SP.forEach((sp, i) => { const v = Math.round(growth(sp, x) * 100); els[i].querySelector('i').style.width = v + '%'; els[i].querySelector('.dP').textContent = v ? v + ' %' : 'stirbt'; els[i].classList.toggle('low', false); });
    seen.add(x < 5 ? 'low' : x > 28 ? 'high' : 'mid');
    if (seen.size === 3 && !area.querySelector('.dQ').childElementCount) next();
  };
  const qs = [
    { q: 'Warum wachsen an der Meeresküste fast nur Mangroven?', o: ['*Nur sie tolerieren den hohen Salzgehalt – andere Pflanzen sterben dort ab.', 'Weil Mangroven die anderen Pflanzen fressen.', 'Weil dort niemand anderes gepflanzt wird.'], x: 'Der Salzgehalt ist hier der entscheidende abiotische Faktor.' },
    { q: 'Wo liegt das Optimum des Sägegrases?', o: ['*Im Süßwasser, bei fast 0 ‰', 'Bei 35 ‰ wie im Meer', 'Bei 45 ‰'], x: 'Steigt der Meeresspiegel, dringt Salzwasser in die Everglades – das Sägegras wird verdrängt.' },
  ];
  let k = 0; const next = () => { if (k < qs.length) inlineQ(area.querySelector('.dQ'), qs[k++], next); else { o.remove(); busy(false); done('ok'); } };
  sI.oninput = paint; paint();
  return null;
}

// ---------- Treibhauseffekt: CO2-Regler ----------
function greenhouse(a, at, from, done) {
  busy(true);
  const o = overlay('Klimastation: Treibhaus-Modell'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Verändere den CO₂-Gehalt der Atmosphäre. Gelbe Pfeile: Sonnenlicht. Rote Pfeile: Wärmestrahlung der Erde.';
  area.innerHTML = '<canvas class="gh" width="560" height="240"></canvas><div class="shRow"><b>CO₂:</b><input type="range" class="gC2" min="180" max="840" step="10" value="280"><span class="gCv"></span></div><p class="ex gMsg2"></p><div class="dQ"></div>';
  const cv = area.querySelector('.gh'), c = cv.getContext('2d'), cI = area.querySelector('.gC2'), cV = area.querySelector('.gCv'), m = area.querySelector('.gMsg2');
  let t = 0, raf = 0; const seen = new Set();
  const temp = (ppm) => 14 + 3 * Math.log2(ppm / 280);
  const frame = () => {
    t += 0.016; const ppm = +cI.value, T = temp(ppm), back = Math.min(0.85, 0.25 + 0.5 * Math.log2(ppm / 180) / 2.2);
    c.fillStyle = '#071226'; c.fillRect(0, 0, 560, 240);
    c.fillStyle = `rgba(160,190,255,${0.08 + back * 0.25})`; c.fillRect(0, 40, 560, 70);
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText('Atmosphäre mit Treibhausgasen', 8, 54);
    const gcol = T > 16.5 ? '#c9a46a' : T > 15 ? '#7aa35a' : '#5a9a6a'; c.fillStyle = gcol; c.fillRect(0, 200, 560, 40);
    c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(40, 22, 14, 0, 7); c.fill();
    for (let i = 0; i < 6; i++) { const x = 80 + i * 75, ph = (t * 0.6 + i * 0.17) % 1; c.strokeStyle = '#ffd23f'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, 10 + ph * 180); c.lineTo(x + 6, 22 + ph * 180); c.stroke(); }
    for (let i = 0; i < 6; i++) { const x = 115 + i * 75, ph = (t * 0.5 + i * 0.23) % 1, y = 200 - ph * 160, refl = i / 6 < back;
      c.strokeStyle = '#ff5a5a'; c.lineWidth = 2.5; c.beginPath();
      if (refl && y < 90) { const yb = 90 + (90 - y); c.moveTo(x, yb); c.lineTo(x - 5, yb + 10); } else { c.moveTo(x, y); c.lineTo(x + 5, y - 10); }
      c.stroke(); }
    c.fillStyle = '#fff'; c.font = 'bold 15px system-ui'; c.textAlign = 'right'; c.fillText(`Mitteltemperatur ≈ ${T.toFixed(1).replace('.', ',')} °C (${T - 14 >= 0 ? '+' : ''}${(T - 14).toFixed(1).replace('.', ',')} °C)`, 550, 225); c.textAlign = 'left';
    raf = requestAnimationFrame(frame);
  };
  const upd = () => {
    const ppm = +cI.value, d = temp(ppm) - 14; cV.textContent = `${ppm} ppm${ppm === 280 ? ' (vor der Industrialisierung)' : ppm >= 420 && ppm <= 430 ? ' (heute)' : ''}`;
    m.className = 'ex gMsg2'; m.textContent = d < -1 ? 'Eiszeit-Niveau: In der letzten Eiszeit lag CO₂ bei etwa 180–200 ppm.' : d > 2.5 ? 'Starke Erwärmung: Korallenriffe würden großflächig sterben, der Meeresspiegel stiege über Jahrhunderte um Meter.' : d > 1.2 ? 'Spürbare Erwärmung: mehr Hitzewellen, Korallenbleichen, steigender Meeresspiegel.' : 'Relativ stabiles Klima.';
    seen.add(ppm < 260 ? 'lo' : ppm > 500 ? 'hi' : 'mid');
    if (seen.size >= 2 && seen.has('hi') && !area.querySelector('.dQ').childElementCount) next();
  };
  const qs = [
    { q: 'Welche Strahlung halten die Treibhausgase zurück?', o: ['*Die Wärmestrahlung (Infrarot), die die Erde abgibt', 'Das sichtbare Sonnenlicht', 'Radioaktive Strahlung'], x: 'Sonnenlicht kommt fast ungehindert herein – die langwellige Wärmestrahlung wird teilweise zurückgehalten.' },
    { q: 'Was zeigt das Modell bei Verdopplung von 280 auf 560 ppm?', o: ['*Etwa +3 °C – so schätzt es auch die Klimaforschung (mit Unsicherheitsbereich).', 'Etwa +30 °C', 'Gar keine Änderung'], x: 'Das Modell ist stark vereinfacht. Echte Klimamodelle berechnen zusätzlich Wolken, Ozeane, Eis und vieles mehr.' },
  ];
  let k = 0; const next = () => { if (k < qs.length) inlineQ(area.querySelector('.dQ'), qs[k++], next); else { cancelAnimationFrame(raf); o.remove(); busy(false); done('ok'); } };
  cI.oninput = upd; upd(); frame();
  return null;
}

// ---------- Eutrophierung: Phosphat im See ----------
function lake(a, at, from, done) {
  busy(true);
  const o = overlay('Wasserlabor: Ein See in 30 Tagen'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Wie viel Phosphat gelangt in den See? Starte die Simulation und beobachte Algen, Sauerstoff und Fische.';
  area.innerHTML = '<canvas class="lk" width="560" height="230"></canvas><div class="shRow"><b>Phosphat-Eintrag:</b><input type="range" class="lP" min="0" max="100" value="10"><span class="lPv"></span></div><button class="pb main lGo">▶ 30 Tage simulieren</button><p class="ex lMsg"></p><div class="dQ"></div>';
  const cv = area.querySelector('.lk'), c = cv.getContext('2d'), pI = area.querySelector('.lP'), pV = area.querySelector('.lPv'), m = area.querySelector('.lMsg');
  const seen = new Set();
  const sim = (P) => {
    let al = 10, ox = 90, fi = 80, dead = 0; const S = [[], [], []];
    for (let d = 0; d <= 30; d += 0.25) {
      S[0].push([d, al]); S[1].push([d, ox]); S[2].push([d, fi]);
      const dt = 0.25, cap = 15 + P * 1.6, grow = 0.6 * al * (1 - al / cap), die = al > 40 && d > 8 ? 0.15 * al : 0.03 * al;
      al = Math.max(1, al + (grow - die) * dt); dead += die * dt;
      const prod = d % 1 < 0.5 ? 0.25 * al : 0, use = 0.09 * dead + 0.02 * fi; dead *= 1 - 0.08 * dt;
      ox = Math.max(0, Math.min(100, ox + (prod * 0.3 - use + (90 - ox) * 0.08) * dt));
      fi = Math.max(0, fi - (ox < 30 ? (30 - ox) * 0.25 : 0) * dt);
    }
    return S;
  };
  const show = () => { pV.textContent = `${pI.value} %`; };
  pI.oninput = show; show();
  lineChart(c, 560, 230, [{ name: 'Algen', col: '#7CFF4F', pts: [] }, { name: 'Sauerstoff', col: '#4cc9f0', pts: [] }, { name: 'Fische', col: '#ffd23f', pts: [] }], 30, 100, 'Tage →');
  area.querySelector('.lGo').onclick = () => {
    const P = +pI.value, S = sim(P);
    lineChart(c, 560, 230, [{ name: 'Algen', col: '#7CFF4F', pts: S[0] }, { name: 'Sauerstoff', col: '#4cc9f0', pts: S[1] }, { name: 'Fische', col: '#ffd23f', pts: S[2] }], 30, 100, 'Tage →');
    const f = S[2][S[2].length - 1][1];
    m.className = 'ex lMsg ' + (f < 40 ? 'bad' : 'good');
    m.textContent = f < 40 ? `Der See ist umgekippt: Nach der Algenblüte fällt der Sauerstoff – nur noch ${Math.round(f)} % der Fische überleben.` : `Der See bleibt stabil: ${Math.round(f)} % der Fische leben.`;
    seen.add(f < 40 ? 'kipp' : 'ok');
    if (seen.size === 2 && !area.querySelector('.dQ').childElementCount) next();
  };
  const qs = [
    { q: 'Algen produzieren doch Sauerstoff. Warum sinkt er trotzdem?', o: ['*Wenn die vielen Algen absterben, verbrauchen Bakterien beim Zersetzen sehr viel Sauerstoff.', 'Die Algen atmen den Sauerstoff der Fische weg.', 'Das Phosphat verbrennt den Sauerstoff.'], x: 'Die Sauerstoffzehrung durch Destruenten übersteigt die Produktion – vor allem am Grund und nachts.' },
    { q: 'Was wäre die beste Maßnahme gegen das Umkippen?', o: ['*Den Nährstoffeintrag stoppen (weniger Dünger, Kläranlagen, Pufferstreifen am Ufer)', 'Mehr Fische einsetzen', 'Das Wasser blau färben'], x: 'Ursachen bekämpfen statt Symptome: Ohne Phosphat-Nachschub erholt sich der See langsam.' },
  ];
  let k = 0; const next = () => { if (k < qs.length) inlineQ(area.querySelector('.dQ'), qs[k++], next); else { o.remove(); busy(false); done('ok'); } };
  return null;
}

// ---------- Spektrum-Regler ----------
function spectrum(a, at, from, done) {
  busy(true);
  const o = overlay('Funkmessstelle: Das Spektrum'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Dreh am Frequenzregler und fahr einmal durch das ganze elektromagnetische Spektrum.';
  const B = [[4, 9, 'Radiowellen', '#ff9f6b', 'Radio, Polizeifunk, Fernsehen'], [9, 11.5, 'Mikrowellen', '#ffd166', 'WLAN, Handy, Mikrowellenherd, Radar'], [11.5, 14.6, 'Infrarot', '#ef476f', 'Fernbedienung, Wärmebild'], [14.6, 14.9, 'Sichtbares Licht', '#ffffff', 'Alles, was du siehst'], [14.9, 16.5, 'Ultraviolett', '#b388ff', 'Sonnenbrand, Schwarzlicht'], [16.5, 19, 'Röntgen', '#90e0ef', 'Arzt, Gepäckscanner'], [19, 21, 'Gamma', '#7CFF4F', 'Radioaktiver Zerfall']];
  area.innerHTML = '<canvas class="sp" width="560" height="120"></canvas><div class="shRow"><b>Frequenz:</b><input type="range" class="sF" min="4" max="21" step="0.05" value="8"><span class="sFv"></span></div><div class="spInfo libCard flip" style="min-height:90px;cursor:default"></div><div class="dQ"></div>';
  const cv = area.querySelector('.sp'), c = cv.getContext('2d'), fI = area.querySelector('.sF'), fV = area.querySelector('.sFv'), info = area.querySelector('.spInfo');
  const seen = new Set();
  const fmtF = (f) => { const u = [[1e18, 'EHz'], [1e15, 'PHz'], [1e12, 'THz'], [1e9, 'GHz'], [1e6, 'MHz'], [1e3, 'kHz']].find(([v]) => f >= v) || [1, 'Hz']; return `${(f / u[0]).toPrecision(3).replace('.', ',')} ${u[1]}`; };
  const fmtL = (l) => { const u = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm'], [1e-12, 'pm']].find(([v]) => l >= v) || [1e-15, 'fm']; return `${(l / u[0]).toPrecision(3).replace('.', ',')} ${u[1]}`; };
  const paint = () => {
    const e = +fI.value, f = Math.pow(10, e), l = 3e8 / f, b = B.find(([a0, a1]) => e >= a0 && e < a1) || B[B.length - 1];
    c.clearRect(0, 0, 560, 120);
    for (const [a0, a1, , col] of B) { c.fillStyle = col; c.globalAlpha = 0.75; c.fillRect((a0 - 4) / 17 * 560, 40, (a1 - a0) / 17 * 560, 40); }
    c.globalAlpha = 1; const grd = c.createLinearGradient((14.6 - 4) / 17 * 560, 0, (14.9 - 4) / 17 * 560, 0); ['#ff0000', '#ffff00', '#00ff00', '#0000ff', '#8000ff'].forEach((k, i) => grd.addColorStop(i / 4, k)); c.fillStyle = grd; c.fillRect((14.6 - 4) / 17 * 560, 40, 0.3 / 17 * 560, 40);
    // Welle zeichnen
    c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); const k = 0.02 + (e - 4) / 17 * 1.2; for (let x = 0; x < 560; x += 2) { const y = 20 + Math.sin(x * k) * 12; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    const px = (e - 4) / 17 * 560; c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(px, 84); c.lineTo(px - 8, 100); c.lineTo(px + 8, 100); c.fill();
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText('lange Wellen, wenig Energie', 4, 116); c.textAlign = 'right'; c.fillText('kurze Wellen, viel Energie', 556, 116); c.textAlign = 'left';
    fV.textContent = fmtF(f);
    const ion = e >= 15.4;
    info.innerHTML = `<small>${fmtF(f)} · Wellenlänge λ = c / f = ${fmtL(l)}</small><b>${b[2]}</b><p>${b[4]}${ion ? ' · ⚠ ionisierend' : ''}</p>`;
    seen.add(b[2]);
    if (seen.size >= 5 && !area.querySelector('.dQ').childElementCount) next();
  };
  const qs = [
    { q: 'Stell 100 MHz ein (UKW-Radio). Welche Wellenlänge zeigt das Gerät?', o: ['*3 m', '30 cm', '300 m'], x: 'λ = 300 000 000 m/s : 100 000 000 Hz = 3 m.' },
    { q: 'Ab welchem Bereich kann Strahlung Atome ionisieren und Zellen schädigen?', o: ['*Ab dem (energiereichen) Ultraviolett', 'Schon bei Radiowellen', 'Erst bei Gamma'], x: 'Deshalb schützt man sich vor UV mit Sonnencreme und vor Röntgen mit Blei.' },
  ];
  let k = 0; const next = () => { if (k < qs.length) inlineQ(area.querySelector('.dQ'), qs[k++], next); else { o.remove(); busy(false); done('ok'); } };
  fI.oninput = paint; paint();
  return null;
}

// ---------- Faraday-Labor ----------
function faraday(a, at, from, done) {
  busy(true);
  const o = overlay('Funklabor: Was schirmt ab?'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Leg das Handy in einen Behälter und ruf es an. Teste mehrere Behälter und beide Funkdienste.';
  const BOX = [['Holzkiste', () => 0.9], ['Plastikbox', () => 0.95], ['Alufolie, rundum zu', () => 0], ['Grobes Metallgitter (Maschen 20 cm)', (lam) => lam > 0.3 ? 0.35 : 0.85], ['Feines Metallgitter (Maschen 1 cm)', () => 0.03]];
  const NET = [['Mobilfunk 800 MHz (λ ≈ 37 cm)', 0.375], ['WLAN 2,4 GHz (λ ≈ 12 cm)', 0.125]];
  area.innerHTML = '<div class="shRow"><b>Behälter:</b><span class="fBx"></span></div><div class="shRow"><b>Funk:</b><span class="fNt"></span></div><div class="fPhone">📱</div><button class="pb main fCall">📞 Anrufen</button><div class="shMeter"><div class="shBar"></div><span class="shVal">Empfang: –</span></div><p class="ex fRes"></p><div class="dQ"></div>';
  let bI = 0, nI = 0; const seen = new Set();
  const chips = (sel, list, set) => { const b = area.querySelector(sel); list.forEach(([l], i) => { const c = document.createElement('button'); c.className = 'chip'; c.textContent = l; c.onclick = () => { set(i); paint(); }; b.appendChild(c); }); return b; };
  const bB = chips('.fBx', BOX, (i) => { bI = i; }), nB = chips('.fNt', NET, (i) => { nI = i; });
  const paint = () => { [...bB.children].forEach((x, i) => x.classList.toggle('on', i === bI)); [...nB.children].forEach((x, i) => x.classList.toggle('on', i === nI)); };
  paint();
  area.querySelector('.fCall').onclick = () => {
    const t = BOX[bI][1](NET[nI][1]), bars = Math.round(t * 5), r = area.querySelector('.fRes');
    area.querySelector('.shBar').style.width = t * 100 + '%'; area.querySelector('.shVal').textContent = `Empfang: ${'▮'.repeat(bars)}${'▯'.repeat(5 - bars)}`;
    area.querySelector('.fPhone').textContent = bars >= 2 ? '📱🔔' : '📱💤';
    r.className = 'ex fRes ' + (bars >= 2 ? 'good' : 'bad');
    r.textContent = bars >= 2 ? `Es klingelt! ${BOX[bI][0]} lässt die Wellen durch.` : `Kein Empfang – ${BOX[bI][0]} schirmt ab.`;
    seen.add(bI + '-' + nI);
    if (seen.size >= 4 && !area.querySelector('.dQ').childElementCount) next();
  };
  const qs = [
    { q: 'Warum blockt das feine Gitter, obwohl es Löcher hat?', o: ['*Die Maschen sind viel kleiner als die Wellenlänge – die Welle passt nicht hindurch.', 'Weil Metall die Wellen frisst wie ein Schwamm.', 'Weil das Gitter magnetisch ist.'], x: 'Beim groben Gitter (20 cm) kommt das WLAN (12 cm) durch, der Mobilfunk (37 cm) wird stärker geschwächt.' },
    { q: 'Warum können Gangs geklaute Handys in Alu-Taschen verstecken?', o: ['*Die geschlossene Metallhülle wirkt als Faraday-Käfig – das Handy ist nicht mehr erreichbar und kaum zu orten.', 'Alu macht Handys unsichtbar.', 'Das funktioniert gar nicht.'], x: 'Darum prüft die Polizei bei Verdacht auch solche Taschen.' },
  ];
  let k = 0; const next = () => { if (k < qs.length) inlineQ(area.querySelector('.dQ'), qs[k++], next); else { o.remove(); busy(false); done('ok'); } };
  return null;
}

// ---------- Digitalisierung: Abtastrate und Bittiefe ----------
function sampling(a, at, from, done) {
  busy(true);
  const o = overlay('Rechenzentrum: Stimme wird Zahl'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Die gelbe Kurve ist die Sprachaufnahme (analog). Stell Abtastrate und Bittiefe ein – die blaue Treppe ist das, was digital gespeichert wird.';
  area.innerHTML = '<canvas class="smp" width="560" height="200"></canvas><div class="shRow"><b>Messungen:</b><input type="range" class="sR" min="4" max="80" value="8"><span class="sRv"></span></div><div class="shRow"><b>Bittiefe:</b><input type="range" class="sB" min="1" max="8" value="2"><span class="sBv"></span></div><p class="ex sInfo"></p><div class="dQ"></div>';
  const cv = area.querySelector('.smp'), c = cv.getContext('2d'), rI = area.querySelector('.sR'), bI = area.querySelector('.sB');
  const sig = (x) => 0.55 * Math.sin(x * 2 * Math.PI * 2) + 0.3 * Math.sin(x * 2 * Math.PI * 5 + 1) + 0.1 * Math.sin(x * 2 * Math.PI * 11);
  const seen = new Set();
  const paint = () => {
    const n = +rI.value, bits = +bI.value, lv = Math.pow(2, bits);
    area.querySelector('.sRv').textContent = `${n} pro Abschnitt`; area.querySelector('.sBv').textContent = `${bits} Bit = ${lv} Stufen`;
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    const Y = (v) => 100 - v * 85;
    c.strokeStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < lv && lv <= 32; i++) { const y = Y(-1 + (i + 0.5) * 2 / lv); c.beginPath(); c.moveTo(0, y); c.lineTo(560, y); c.stroke(); }
    c.strokeStyle = '#ffd23f'; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= 560; i++) { const y = Y(sig(i / 560)); i ? c.lineTo(i, y) : c.moveTo(i, y); } c.stroke();
    let err = 0; c.strokeStyle = '#4cc9f0'; c.lineWidth = 2.5; c.beginPath();
    for (let k = 0; k < n; k++) {
      const x0 = k / n, v = sig(x0), q = Math.max(0, Math.min(lv - 1, Math.round((v + 1) / 2 * (lv - 1)))), vq = q / (lv - 1) * 2 - 1;
      const px0 = x0 * 560, px1 = (k + 1) / n * 560; k ? c.lineTo(px0, Y(vq)) : c.moveTo(px0, Y(vq)); c.lineTo(px1, Y(vq));
      c.fillStyle = '#4cc9f0'; c.fillRect(px0 - 2, Y(vq) - 2, 4, 4);
      for (let s = 0; s < 8; s++) { const xs = (k + s / 8) / n; err += Math.abs(sig(xs) - vq); }
    }
    c.stroke();
    const qual = Math.max(0, Math.round(100 - err / (n * 8) * 160));
    const kb = Math.round(n * 2.2 * bits * 60 / 8);   // Datenmenge für 1 Minute (Spielwert)
    const info = area.querySelector('.sInfo'); info.className = 'ex sInfo ' + (qual > 80 ? 'good' : 'bad');
    info.textContent = `Ähnlichkeit zum Original: ${qual} % · Datenmenge für 1 Minute Sprache: ca. ${kb.toLocaleString('de-DE')} kB`;
    seen.add(qual > 85 ? 'hi' : qual < 50 ? 'lo' : 'mid');
    if (seen.has('hi') && seen.has('lo') && !area.querySelector('.dQ').childElementCount) next();
  };
  const qs = [
    { q: 'Was ist der Preis für eine bessere Qualität?', o: ['*Eine größere Datenmenge – mehr Messungen und mehr Bits brauchen mehr Speicher.', 'Es gibt keinen Preis.', 'Der Ton wird leiser.'], x: 'Deshalb komprimiert man Musik (z. B. MP3) und Sprache beim Telefonieren.' },
    { q: 'Was bewirkt eine höhere Bittiefe?', o: ['*Mehr Stufen – jeder Messwert wird genauer gespeichert.', 'Mehr Messungen pro Sekunde.', 'Einen lauteren Ton.'], x: 'Mit 1 Bit gibt es nur 2 Stufen, mit 8 Bit schon 256, mit 16 Bit (CD) 65 536.' },
  ];
  let k = 0; const next = () => { if (k < qs.length) inlineQ(area.querySelector('.dQ'), qs[k++], next); else { o.remove(); busy(false); done('ok'); } };
  rI.oninput = paint; bI.oninput = paint; paint();
  return null;
}

// ---------- Totalreflexion ----------
function fiber(a, at, from, done) {
  busy(true);
  const o = overlay('Netzzentrale: Licht an der Grenze'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Ein Laser im Glas zielt auf die Grenze zur Luft. Ändere den Einfallswinkel und beobachte, was mit dem Licht passiert.';
  area.innerHTML = '<canvas class="fib" width="560" height="240"></canvas><div class="shRow"><b>Einfallswinkel:</b><input type="range" class="fA" min="0" max="85" value="20"><span class="fAv"></span></div><p class="ex fbRes"></p><div class="dQ"></div>';
  const cv = area.querySelector('.fib'), c = cv.getContext('2d'), aI = area.querySelector('.fA');
  const seen = new Set(), n1 = 1.5, crit = Math.asin(1 / n1) * 180 / Math.PI;
  const paint = () => {
    const al = +aI.value, ar = al * Math.PI / 180, X = 280, Yb = 120, L = 130;
    area.querySelector('.fAv').textContent = `${al}°`;
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 240);
    c.fillStyle = 'rgba(144,224,239,.25)'; c.fillRect(0, Yb, 560, 120); c.fillStyle = '#9ab'; c.font = '12px system-ui'; c.fillText('Luft (n = 1,0)', 10, 20); c.fillText('Glas (n = 1,5)', 10, 232);
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(X, 10); c.lineTo(X, 230); c.stroke(); c.setLineDash([]);
    const sx = X - Math.sin(ar) * L, sy = Yb + Math.cos(ar) * L;
    c.strokeStyle = '#ff3b3b'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx, sy); c.lineTo(X, Yb); c.stroke();
    const sb = n1 * Math.sin(ar), r = area.querySelector('.fbRes');
    if (sb < 1) {
      const be = Math.asin(sb), refl = 0.15 + 0.85 * Math.pow(sb, 8);
      c.strokeStyle = `rgba(255,59,59,${1 - refl * 0.8})`; c.beginPath(); c.moveTo(X, Yb); c.lineTo(X + Math.sin(be) * L * 1.3, Yb - Math.cos(be) * L * 1.3); c.stroke();
      c.strokeStyle = `rgba(255,59,59,${refl})`; c.beginPath(); c.moveTo(X, Yb); c.lineTo(X + Math.sin(ar) * L, Yb + Math.cos(ar) * L); c.stroke();
      r.className = 'ex fbRes'; r.textContent = `Brechung: Das Licht tritt in die Luft aus und wird vom Lot weg gebrochen (Austrittswinkel ${Math.round(be * 180 / Math.PI)}°).`;
      seen.add(al < crit - 8 ? 'b' : 'nah');
    } else {
      c.strokeStyle = '#ff3b3b'; c.beginPath(); c.moveTo(X, Yb); c.lineTo(X + Math.sin(ar) * L, Yb + Math.cos(ar) * L); c.stroke();
      r.className = 'ex fbRes good'; r.textContent = `Totalreflexion! Ab ca. ${Math.round(crit)}° kommt kein Licht mehr aus dem Glas – genau so bleibt es in der Glasfaser.`;
      seen.add('t');
    }
    c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(sx, sy, 6, 0, 7); c.fill();
    if (seen.has('b') && seen.has('t') && !area.querySelector('.dQ').childElementCount) next();
  };
  const qs = [
    { q: 'Ab welchem Einfallswinkel tritt bei Glas → Luft Totalreflexion ein?', o: ['*Ab etwa 42°', 'Ab etwa 10°', 'Erst bei 90°'], x: 'Grenzwinkel: sin α_g = 1 / n = 1 / 1,5 → α_g ≈ 42°.' },
    { q: 'Warum funktioniert Totalreflexion NICHT, wenn Licht von Luft ins Glas geht?', o: ['*Sie tritt nur beim Übergang ins optisch dünnere Medium auf.', 'Weil Luft zu kalt ist.', 'Sie funktioniert in beide Richtungen gleich.'], x: 'Von Luft in Glas wird das Licht zum Lot hin gebrochen – es kann immer eintreten.' },
  ];
  let k = 0; const next = () => { if (k < qs.length) inlineQ(area.querySelector('.dQ'), qs[k++], next); else { o.remove(); busy(false); done('ok'); } };
  aI.oninput = paint; paint();
  return null;
}

// ---------- Datenpakete umleiten ----------
function packets(a, at, from, done) {
  busy(true);
  const o = overlay('Seekabel-Station: Pakete umleiten'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Die Bande hat Router im Netz gekapert. Tippe nacheinander die Knoten an, über die dein Datenpaket von der Bank nach Europa reisen soll.';
  const N = { A: [40, 110, 'Bank'], R1: [150, 50], R2: [150, 170], R3: [270, 40], R4: [270, 110], R5: [270, 190], R6: [390, 80], R7: [390, 160], Z: [510, 110, 'Europa'] };
  const E2 = [['A', 'R1'], ['A', 'R2'], ['R1', 'R3'], ['R1', 'R4'], ['R2', 'R4'], ['R2', 'R5'], ['R3', 'R6'], ['R4', 'R6'], ['R4', 'R7'], ['R5', 'R7'], ['R6', 'Z'], ['R7', 'Z']];
  const ROUNDS = [{ bad: ['R4'], cut: [] , txt: 'Paket 1: Router R4 gehört der Bande (rot). Klick einen Weg von der Bank nach Europa – ohne R4.' }, { bad: ['R3'], cut: ['R5-R7'], txt: 'Paket 2: Jetzt ist R3 gekapert und die Leitung R5–R7 ist gekappt. Finde einen neuen Weg.' }];
  area.innerHTML = '<canvas class="pk" width="560" height="230"></canvas><p class="ex pMsg2"></p><div class="shRow"><button class="pb pReset">↺ Weg neu</button><button class="pb main pSend">📦 Senden</button></div><div class="dQ"></div>';
  const cv = area.querySelector('.pk'), c = cv.getContext('2d'), m = area.querySelector('.pMsg2');
  let rI = 0, path = ['A'];
  const key = (u, v) => [u, v].sort().join('-');
  const adj = (u, v) => E2.some(([p, q]) => (p === u && q === v) || (p === v && q === u)) && !ROUNDS[rI].cut.includes(key(u, v)) && !ROUNDS[rI].cut.includes([v, u].join('-')) && !ROUNDS[rI].cut.includes([u, v].join('-'));
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 230);
    for (const [u, v] of E2) { const cut = ROUNDS[rI].cut.includes([u, v].join('-')); c.strokeStyle = cut ? '#ff4f4f' : 'rgba(255,255,255,.35)'; c.setLineDash(cut ? [4, 6] : []); c.lineWidth = 2; c.beginPath(); c.moveTo(N[u][0], N[u][1]); c.lineTo(N[v][0], N[v][1]); c.stroke(); }
    c.setLineDash([]);
    c.strokeStyle = '#ffd23f'; c.lineWidth = 5; c.beginPath(); path.forEach((p, i) => i ? c.lineTo(N[p][0], N[p][1]) : c.moveTo(N[p][0], N[p][1])); c.stroke();
    for (const [id, [x, y, lab]] of Object.entries(N)) {
      const bad = ROUNDS[rI].bad.includes(id); c.fillStyle = bad ? '#e63946' : lab ? '#2a9d8f' : '#3a86ff';
      c.beginPath(); c.arc(x, y, lab ? 22 : 17, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 12px system-ui'; c.textAlign = 'center'; c.fillText(lab || id, x, y + 4); c.textAlign = 'left';
    }
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText('Seekabel →', 440, 220);
  };
  const reset = () => { path = ['A']; m.className = 'ex pMsg2'; m.textContent = ROUNDS[rI].txt; draw(); };
  cv.onpointerdown = (e) => {
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * 560 / r.width, y = (e.clientY - r.top) * 230 / r.height;
    const hit = Object.entries(N).find(([, [nx, ny]]) => Math.hypot(nx - x, ny - y) < 24); if (!hit) return;
    const id = hit[0], last = path[path.length - 1];
    if (path.includes(id)) return;
    if (!adj(last, id)) { m.className = 'ex pMsg2 bad'; m.textContent = `Keine Verbindung von ${last} nach ${id}.`; return; }
    path.push(id); m.className = 'ex pMsg2'; m.textContent = `Weg: ${path.map((p) => N[p][2] || p).join(' → ')}`; draw();
  };
  area.querySelector('.pReset').onclick = reset;
  area.querySelector('.pSend').onclick = () => {
    if (path[path.length - 1] !== 'Z') { m.className = 'ex pMsg2 bad'; m.textContent = 'Der Weg muss bis nach Europa führen.'; return; }
    const badHit = path.find((p) => ROUNDS[rI].bad.includes(p));
    if (badHit) { m.className = 'ex pMsg2 bad'; m.textContent = `Abgefangen! Das Paket lief über ${badHit} – die Bande liest mit. Neuer Versuch.`; return reset2(); }
    m.className = 'ex pMsg2 good'; m.textContent = `Paket ${rI + 1} ist sicher angekommen!`;
    rI++;
    if (rI < ROUNDS.length) setTimeout(reset, 900);
    else setTimeout(() => { m.textContent = 'Beide Pakete sind da – sie kamen über verschiedene Wege und werden am Ziel zusammengesetzt.'; next(); }, 700);
  };
  const reset2 = () => setTimeout(reset, 1200);
  const qs = [
    { q: 'Warum ist das Internet so ausfallsicher?', o: ['*Es gibt viele mögliche Wege – fällt ein Router oder eine Leitung aus, nehmen die Pakete einen anderen.', 'Weil es nur eine einzige, sehr dicke Leitung gibt.', 'Weil Daten nie verloren gehen können.'], x: 'Genau so hast du die Pakete um die gekaperten Router herumgeleitet.' },
    { q: 'Was schützt Daten, wenn sie doch über einen fremden Router laufen?', o: ['*Verschlüsselung (z. B. HTTPS) – der Mitleser sieht nur Zeichensalat.', 'Ein besonders schneller Router.', 'Großbuchstaben.'], x: 'Darum sollten Banken, Shops und Mail-Dienste immer verschlüsselt verbinden.' },
  ];
  let k = 0; const next = () => { if (k < qs.length) inlineQ(area.querySelector('.dQ'), qs[k++], next); else { o.remove(); busy(false); done('ok'); } };
  reset();
  return null;
}

// Messreihe: Punkte in ein Diagramm eintragen
function scatter(c, W2, H2, pts, xmax, ymax, xl, yl, col, x0 = 0) {
  c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, W2, H2);
  c.strokeStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.moveTo(40, 10); c.lineTo(40, H2 - 25); c.lineTo(W2 - 10, H2 - 25); c.stroke();
  c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText(xl, W2 - c.measureText(xl).width - 8, H2 - 2); c.save(); c.translate(12, H2 / 2 + 30); c.rotate(-Math.PI / 2); c.fillText(yl, 0, 0); c.restore();
  for (let k = 0; k <= 4; k++) { const x = 40 + k / 4 * (W2 - 55); c.fillText(String(Math.round(x0 + (xmax - x0) * k / 4)), x - 6, H2 - 12); }
  const P = pts.slice().sort((a, b) => a[0] - b[0]).map(([x, y]) => [x - x0, y]); xmax -= x0;
  c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); P.forEach(([x, y], i) => { const px = 40 + x / xmax * (W2 - 55), py = H2 - 25 - y / ymax * (H2 - 40); i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.stroke();
  for (const [x, y] of P) { const px = 40 + x / xmax * (W2 - 55), py = H2 - 25 - y / ymax * (H2 - 40); c.fillStyle = col; c.beginPath(); c.arc(px, py, 5, 0, 7); c.fill(); }
}

// ---------- Enzym-Labor: Eiweißtrübung + Protease bei verschiedenen Temperaturen/pH ----------
function enzyme(a, at, from, done) {
  busy(true);
  const o = overlay('Verbraucherlabor: Enzym-Test'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Im Reagenzglas: trübe Eiweißlösung (wie ein Blutfleck) + Enzym-Pulver. Je schneller es klar wird, desto aktiver das Enzym. Miss bei verschiedenen Temperaturen – dann beim pH-Wert.';
  area.innerHTML = '<div class="labRow"><div class="tube"><div class="liq"></div></div><div class="labCtl"><div class="shRow"><b>Temperatur:</b><input type="range" class="eT" min="0" max="100" step="5" value="20"><span class="eTv"></span></div><div class="shRow"><b>pH-Wert:</b><input type="range" class="eP" min="1" max="13" value="9"><span class="ePv"></span></div><button class="pb main eGo">🧪 Versuch starten</button><p class="ex eMsg"></p></div></div><div style="display:flex;gap:8px"><canvas class="eC" width="300" height="170" style="width:50%"></canvas><canvas class="eC2" width="300" height="170" style="width:50%"></canvas></div><div class="dQ"></div>';
  const T = area.querySelector('.eT'), Pp = area.querySelector('.eP'), liq = area.querySelector('.liq'), m = area.querySelector('.eMsg'), cv = area.querySelector('.eC'), c = cv.getContext('2d');
  const act = (t, ph) => { const temp = t <= 45 ? Math.pow(2, (t - 45) / 10) : Math.max(0, 1 - (t - 45) / 17); return temp * Math.exp(-((ph - 9) ** 2) / 6); };
  const dataT = [], dataP = [];
  const upd = () => { area.querySelector('.eTv').textContent = `${T.value} °C`; area.querySelector('.ePv').textContent = `pH ${Pp.value}`; };
  T.oninput = upd; Pp.oninput = upd; upd();
  const c2 = area.querySelector('.eC2').getContext('2d');
  const plot = () => { scatter(c, 300, 170, dataT, 100, 1.05, 'Temperatur °C', 'Aktivität', '#7CFF4F'); scatter(c2, 300, 170, dataP, 13, 1.05, 'pH (bei 35–50 °C)', 'Aktivität', '#ffd23f'); };
  let running = false;
  plot();
  area.querySelector('.eGo').onclick = () => {
    if (running) return; running = true;
    const t = +T.value, ph = +Pp.value, A = act(t, ph), dur = A > 0.03 ? Math.min(6, 1.2 / A) : 6;
    liq.style.transition = 'none'; liq.style.opacity = 1; void liq.offsetWidth;
    liq.style.transition = `opacity ${dur}s linear`; liq.style.opacity = A > 0.03 ? 0.05 : 0.92;
    m.className = 'ex eMsg'; m.textContent = 'Läuft …';
    setTimeout(() => {
      running = false;
      const sec = A > 0.03 ? Math.round(60 / A) : null;
      if (t >= 35 && t <= 50) { const i = dataP.findIndex(([x]) => x === ph); if (i >= 0) dataP.splice(i, 1); dataP.push([ph, A]); }
      if (ph === 9) { const i = dataT.findIndex(([x]) => x === t); if (i >= 0) dataT.splice(i, 1); dataT.push([t, A]); }
      plot();
      m.className = 'ex eMsg ' + (sec ? 'good' : 'bad');
      m.textContent = sec ? `Klar nach ca. ${sec} s (Aktivität ${Math.round(A * 100)} %).` : (t > 70 ? 'Bleibt trüb – das Enzym ist denaturiert. Auch nach dem Abkühlen bleibt es kaputt.' : 'Bleibt trüb – das Enzym arbeitet hier praktisch nicht.');
      const hasHot = dataT.some(([x]) => x >= 70), hasOpt = dataT.some(([x]) => x >= 35 && x <= 55), hasCold = dataT.some(([x]) => x <= 20);
      if (hasHot && hasOpt && hasCold && dataP.some(([x]) => x <= 5) && dataP.some(([x]) => x >= 12) && !area.querySelector('.dQ').childElementCount) next();
      else if (!area.querySelector('.dQ').childElementCount) m.textContent += hasHot && hasOpt && hasCold ? ' Jetzt teste bei 40 °C verschiedene pH-Werte (z. B. pH 3 und pH 12).' + (ph !== 9 && (t < 35 || t > 50) ? ' (pH-Tests nur bei 35–50 °C, sonst ist der Vergleich unfair.)' : '') : ' Miss noch bei kalt, mittel und sehr heiß.';
    }, dur * 1000 + 100);
  };
  const qs = [
    { q: 'Bei welcher Temperatur arbeitet das Waschmittel-Enzym am besten?', o: ['*Bei etwa 40–50 °C', 'Bei 95 °C', 'Bei 0 °C'], x: 'Bis zum Optimum steigt die Aktivität (RGT-Regel), darüber zerstört die Hitze die Enzymform.' },
    { q: 'Warum hilft das Pulver bei 95 °C nicht – auch nicht nach dem Abkühlen?', o: ['*Die Hitze hat die räumliche Struktur des Enzyms dauerhaft zerstört (Denaturierung).', 'Das Enzym schläft und wacht wieder auf.', 'Das Wasser ist zu sauber.'], x: 'Denaturierung ist irreversibel – wie beim gekochten Ei.' },
  ];
  let k = 0; const next = () => { if (k < qs.length) inlineQ(area.querySelector('.dQ'), qs[k++], next); else { o.remove(); busy(false); done('ok'); } };
  return null;
}

// ---------- Wasserpest-Versuch: Bläschen zählen ----------
function photosynthesis(a, at, from, done) {
  busy(true);
  const o = overlay('Pflanzenlabor: Der Wasserpest-Versuch'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Eine Wasserpest im Wasserglas, davor eine Lampe. Zähl die Sauerstoffbläschen pro Minute bei verschiedenen Lampenabständen – und probier dann mehr CO₂ (Natron ins Wasser).';
  area.innerHTML = '<canvas class="ph" width="560" height="200"></canvas><div class="shRow"><b>Lampenabstand:</b><input type="range" class="pD" min="10" max="80" step="5" value="40"><span class="pDv"></span></div><div class="shRow"><b>CO₂ im Wasser:</b><span class="pC"></span></div><button class="pb main pGo">⏱ 1 Minute zählen</button><p class="ex pMs"></p><canvas class="pG" width="560" height="160"></canvas><div class="dQ"></div>';
  const cv = area.querySelector('.ph'), c = cv.getContext('2d'), D = area.querySelector('.pD'), m = area.querySelector('.pMs'), g = area.querySelector('.pG').getContext('2d');
  let co2 = 0, bubbles = [], raf = 0, last = performance.now(), rate = 0, counting = false, count = 0, tLeft = 0;
  const cB = area.querySelector('.pC'); ['normal', 'viel (Natron)'].forEach((l, i) => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = l; b.onclick = () => { co2 = i; [...cB.children].forEach((x, k) => x.classList.toggle('on', k === i)); }; cB.appendChild(b); }); cB.children[0].classList.add('on');
  const data = [[], []];
  const R = (d, co) => { const light = 40000 / (d * d); const sat = co ? 60 : 26; return sat * (1 - Math.exp(-light / sat)) * (0.96 + Math.random() * 0.08); };
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const d = +D.value; area.querySelector('.pDv').textContent = `${d} cm`;
    const cur = R(d, co2) / 60;
    if (Math.random() < cur * dt * 6) bubbles.push({ x: 360 + Math.random() * 20, y: 150, v: 30 + Math.random() * 20 });
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    const lx = 340 - d * 3.6; c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(lx, 100, 14, 0, 7); c.fill(); c.fillStyle = 'rgba(255,210,63,.12)'; c.beginPath(); c.moveTo(lx, 100); c.lineTo(330, 40); c.lineTo(330, 170); c.fill();
    c.strokeStyle = '#cfe8ff'; c.lineWidth = 3; c.strokeRect(330, 40, 90, 140); c.fillStyle = co2 ? 'rgba(120,200,255,.35)' : 'rgba(90,170,255,.25)'; c.fillRect(332, 55, 86, 123);
    c.strokeStyle = '#2d8a3e'; c.lineWidth = 4; c.beginPath(); c.moveTo(375, 175); c.quadraticCurveTo(360, 130, 372, 90); c.stroke(); for (let k = 0; k < 7; k++) { c.beginPath(); c.moveTo(370 - k, 170 - k * 11); c.lineTo(352 - k, 160 - k * 11); c.moveTo(372 - k, 170 - k * 11); c.lineTo(392 - k, 160 - k * 11); c.stroke(); }
    c.fillStyle = '#fff'; for (const b of bubbles) { b.y -= b.v * dt; c.beginPath(); c.arc(b.x, b.y, 3, 0, 7); c.fill(); }
    bubbles = bubbles.filter((b) => b.y > 58);
    c.fillStyle = '#9ab'; c.font = '12px system-ui'; c.fillText(`Abstand ${d} cm`, lx - 30, 130);
    if (counting) { tLeft -= dt * 6; c.fillStyle = '#fff'; c.font = 'bold 14px system-ui'; c.fillText(`zählen … ${Math.max(0, Math.ceil(tLeft))} s`, 440, 30); if (tLeft <= 0) finish(); }
    raf = requestAnimationFrame(frame);
  };
  const plot = () => { g.clearRect(0, 0, 560, 160); scatter(g, 560, 160, data[0].length ? data[0] : [[0, 0]], 80, 70, 'Lampenabstand in cm →', 'Bläschen/min', '#7CFF4F'); if (data[1].length) { const P = data[1].slice().sort((x, y) => x[0] - y[0]); g.strokeStyle = '#4cc9f0'; g.beginPath(); P.forEach(([x, y], i) => { const px = 40 + x / 80 * 505, py = 135 - y / 70 * 120; i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke(); for (const [x, y] of P) { g.fillStyle = '#4cc9f0'; g.beginPath(); g.arc(40 + x / 80 * 505, 135 - y / 70 * 120, 5, 0, 7); g.fill(); } g.fillText('blau: viel CO₂', 450, 20); } };
  const finish = () => {
    counting = false; const d = +D.value, n = Math.round(R(d, co2));
    const arr = data[co2]; const i = arr.findIndex(([x]) => x === d); if (i >= 0) arr.splice(i, 1); arr.push([d, n]); plot();
    m.className = 'ex pMs good'; m.textContent = `${n} Bläschen pro Minute bei ${d} cm${co2 ? ' mit viel CO₂' : ''}.`;
    const near = data[0].some(([x]) => x <= 15), far = data[0].some(([x]) => x >= 50), co2n = data[1].some(([x]) => x <= 20);
    if (near && far && co2n && !area.querySelector('.dQ').childElementCount) next();
    else if (!area.querySelector('.dQ').childElementCount) m.textContent += near && far ? ' Jetzt: Lampe ganz nah und viel CO₂!' : ' Miss bei nahem (10–15 cm) und fernem (über 50 cm) Abstand.';
  };
  area.querySelector('.pGo').onclick = () => { if (counting) return; counting = true; tLeft = 60; m.className = 'ex pMs'; m.textContent = 'Zeitraffer: Die Minute läuft …'; };
  const qs = [
    { q: 'Warum steigen bei ganz naher Lampe ohne Natron kaum mehr Bläschen als bei 15 cm?', o: ['*Dann ist CO₂ der begrenzende Faktor – mehr Licht bringt nichts mehr.', 'Die Pflanze ist müde.', 'Das Licht ist zu hell zum Zählen.'], x: 'Minimumprinzip: Erst mit mehr CO₂ steigt die Rate weiter an.' },
    { q: 'Was zeigen die Bläschen?', o: ['*Sauerstoff aus der Fotosynthese – ein Maß für ihre Geschwindigkeit', 'Kohlenstoffdioxid aus der Atmung', 'Luft, die die Pflanze verschluckt hat'], x: 'Mit Glimmspanprobe lässt sich zeigen, dass es Sauerstoff ist.' },
  ];
  let k = 0; const next = () => { if (k < qs.length) inlineQ(area.querySelector('.dQ'), qs[k++], next); else { cancelAnimationFrame(raf); o.remove(); busy(false); done('ok'); } };
  plot(); raf = requestAnimationFrame(frame);
  return null;
}

// ---------- Ballon-Versuch mit Hefe ----------
function yeast(a, at, from, done) {
  busy(true);
  const o = overlay('Lebensmittellabor: Der Ballon-Versuch'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Vier Flaschen mit Hefe und Wasser, über jeder ein Luftballon. Plane den Versuch wie ein Profi: Flasche 1 ist dein Normalansatz (Zucker, 30 °C). Ändere in den anderen Flaschen jeweils NUR EINE Sache – ohne Zucker, kalt, heiß – und lass dann 30 Minuten vergehen.';
  const TEMPS = [5, 30, 70];
  const B2 = [{ sug: 1, t: 1 }, { sug: 1, t: 1 }, { sug: 1, t: 1 }, { sug: 1, t: 1 }];
  area.innerHTML = '<div class="btl"></div><button class="pb main yGo">⏩ 30 Minuten warten</button><p class="ex yMs"></p><div class="dQ"></div>';
  const box = area.querySelector('.btl'), m = area.querySelector('.yMs'); let ran = 0;
  const render = (grow) => {
    box.innerHTML = '';
    B2.forEach((b, i) => {
      const gas = grow ? (b.sug ? [0.15, 1, 0][b.t] : 0.05) : 0;
      const d = document.createElement('div'); d.className = 'bottle';
      d.innerHTML = `<div class="ball" style="transform:scale(${0.35 + gas * 0.9})"></div><div class="neck"></div><div class="body"><span>${b.sug ? '🍬 Zucker' : 'ohne Zucker'}</span><span>${TEMPS[b.t]} °C</span></div><div class="bc"></div>`;
      const bc = d.querySelector('.bc');
      const s = document.createElement('button'); s.className = 'chip'; s.textContent = b.sug ? 'Zucker: ja' : 'Zucker: nein'; s.onclick = () => { b.sug ^= 1; render(false); };
      const t = document.createElement('button'); t.className = 'chip'; t.textContent = `${TEMPS[b.t]} °C`; t.onclick = () => { b.t = (b.t + 1) % 3; render(false); };
      bc.append(s, t); box.appendChild(d);
    });
  };
  render(false);
  area.querySelector('.yGo').onclick = () => {
    render(true); ran++;
    const has = (sg, t) => B2.some((b) => b.sug === sg && b.t === t);
    const full = has(1, 1) && has(0, 1) && has(1, 0) && has(1, 2);
    m.className = 'ex yMs ' + (full ? 'good' : '');
    m.textContent = full ? 'Nur bei Zucker UND warmem Wasser bläst sich der Ballon richtig auf – die Hefe vergärt den Zucker zu CO₂. Ohne Zucker passiert nichts, kalt kaum etwas, bei 70 °C gar nichts mehr.'
      : 'Noch kein sauberer Vergleich. Du brauchst: Zucker 30 °C (Normalansatz), ohne Zucker 30 °C, Zucker 5 °C und Zucker 70 °C – immer nur eine Änderung!';
    if (full && !area.querySelector('.dQ').childElementCount) next();
  };
  const qs = [
    { q: 'Welches Gas bläst die Ballons auf?', o: ['*Kohlenstoffdioxid (CO₂) aus der Gärung', 'Sauerstoff', 'Wasserdampf'], x: 'Glukose → Ethanol + CO₂. Mit Kalkwasser lässt sich das CO₂ nachweisen (Trübung).' },
    { q: 'Wofür ist die Flasche ohne Zucker wichtig?', o: ['*Als Kontrollansatz: Sie zeigt, dass der Zucker die Ursache ist.', 'Sie ist überflüssig.', 'Damit es mehr Flaschen sind.'], x: 'Ein sauberes Experiment ändert immer nur eine Variable – und hat einen Kontrollansatz.' },
  ];
  let k = 0; const next = () => { if (k < qs.length) inlineQ(area.querySelector('.dQ'), qs[k++], next); else { o.remove(); busy(false); done('ok'); } };
  return null;
}

// ---------- Laufband-Test: Laktat und Tempo ----------
function lactate(a, at, from, done) {
  busy(true);
  const o = overlay('Sportlabor: Stufentest auf dem Laufband'), msg = o.querySelector('.msg'), area = o.querySelector('.area'); area.classList.add('col');
  msg.textContent = 'Tomás läuft. Erhöhe das Tempo stufenweise und miss nach jeder Stufe Puls und Laktat. Finde seine Laktatschwelle (4 mmol/l).';
  area.innerHTML = '<div class="tread">🏃</div><div class="shRow"><b>Tempo:</b><input type="range" class="lV" min="8" max="22" value="10"><span class="lVv"></span></div><button class="pb main lGo">🩸 Stufe laufen & messen</button><canvas class="lC" width="560" height="190"></canvas><p class="ex lMs"></p><div class="dQ"></div>';
  const V = area.querySelector('.lV'), c = area.querySelector('.lC').getContext('2d'), m = area.querySelector('.lMs'), run = area.querySelector('.tread');
  const lac = (v) => 1.1 + 0.02 * Math.pow(Math.max(0, v - 8), 2.1) * (v > 16 ? 1 + (v - 16) * 0.35 : 1);
  const hr = (v) => Math.round(70 + v * 6.2 + (v > 16 ? (v - 16) * 3 : 0));
  const data = [];
  const upd = () => { area.querySelector('.lVv').textContent = `${V.value} km/h`; run.style.animationDuration = (2.2 - V.value / 14) + 's'; };
  V.oninput = upd; upd();
  const plot = () => { scatter(c, 560, 190, data, 22, 12, 'Tempo in km/h →', 'Laktat mmol/l', '#ff6b6b', 8); c.strokeStyle = '#ffd23f'; c.setLineDash([5, 4]); const y = 165 - 4 / 12 * 150; c.beginPath(); c.moveTo(40, y); c.lineTo(550, y); c.stroke(); c.setLineDash([]); c.fillStyle = '#ffd23f'; c.fillText('4 mmol/l', 500, y - 4); };
  plot();
  area.querySelector('.lGo').onclick = () => {
    const v = +V.value, l = lac(v), h = hr(v);
    const i = data.findIndex(([x]) => x === v); if (i >= 0) data.splice(i, 1); data.push([v, l]); plot();
    m.className = 'ex lMs ' + (l > 4 ? 'bad' : 'good');
    m.textContent = `${v} km/h: Puls ${h}/min, Laktat ${l.toFixed(1).replace('.', ',')} mmol/l` + (l > 4 ? ' – über der Schwelle! So hält Tomás keinen Marathon durch.' : ' – das kann er lange durchhalten.');
    const lo = data.some(([, x]) => x < 2.5), hi = data.some(([, x]) => x > 5);
    if (lo && hi && data.length >= 4 && !area.querySelector('.dQ').childElementCount) next();
  };
  const qs = [
    { q: 'Was zeigt deine Messkurve?', o: ['*Bis zu einem bestimmten Tempo bleibt Laktat niedrig – danach steigt es steil an.', 'Laktat steigt gleichmäßig von Anfang an.', 'Laktat sinkt mit dem Tempo.'], x: 'Der Knick liegt an der Laktatschwelle – bei Tomás bei etwa 17 km/h.' },
    { q: 'Welches Marathontempo empfiehlst du Tomás?', o: ['*Knapp unter seiner Schwelle (ca. 15–16 km/h)', 'Volle Kraft: 22 km/h', 'So langsam wie möglich: 8 km/h'], x: 'Unter der Schwelle wird Energie fast nur aerob gewonnen – Laktat sammelt sich nicht an.' },
  ];
  let k = 0; const next = () => { if (k < qs.length) inlineQ(area.querySelector('.dQ'), qs[k++], next); else { o.remove(); busy(false); done('ok'); } };
  return null;
}

import { LABS } from './klabs.js';
export { overlay, inlineQ, shuffle };
export const labBusy = (b) => busy(b);
export function lab(name, fin) { return LABS[name]({}, null, null, () => fin()); }
export const _killedCount = () => killed.size;
const TYPES = { ...LABS, arson, smash, collect, chase, tail, carry, race, reaction, memory, shield, fusion, decay, sneak, escape, search, photo: collect, ap, pcr, gel, reactor, methyl, glucose, feedback, predator, islands, dating, skulls, foodweb, tolerance, greenhouse, lake, spectrum, faraday, sampling, fiber, packets, enzyme, photosynthesis, yeast, lactate };
export const startsOnArrival = (a) => ['collect', 'photo', 'chase', 'tail', 'sneak', 'smash'].includes(a.type);
export const startsOnStep = (a) => a.type === 'carry' || a.type === 'escape';
// Startet eine Aktion. Overlay-Spiele melden sich per done(); Weltaktionen liefern ein Objekt mit update()
export function start(a, at, from, done) { return TYPES[a.type](a, at, from, done); }
export function hideHud() { hud(null); }
export { hud };
