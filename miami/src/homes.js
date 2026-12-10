// Begehbare Gebäude (generisch): Jedes normale Gebäude bekommt eine Tür. Innenräume werden erst beim Betreten
// aus einem Startwert pro Gebäude erzeugt (immer gleich) und beim Verlassen wieder abgebaut – kein Speicher im Freien.
// Privathäuser: Bewohner wehrt sich + 1 Fahndungsstern (Hausfriedensbruch). Wohnblöcke: öffentliches Treppenhaus.
// Hochhäuser/Hotels: Lobby + 1–2 Etagen per Aufzug. Easter Egg: Tresor (10 000 $) im obersten Stock des höchsten Hochhauses.
import * as THREE from 'three';
import * as W from './world.js';
import * as E from './entities.js';
import * as I from './interior.js';
import * as G from './geo.js';
import * as UI from './ui.js';
import * as M from './mission.js';
import { makeSign } from './build.js';

let hooks = { crime: () => {}, pause: () => {}, lab: () => {} };
// [Lab, Name, Belohnung] – Aufgaben siehe klabs.js (help_*)
const HELP = [['help_sicherung', 'Herr Alvarez', 200], ['help_lichterkette', 'Frau Nguyen', 150], ['help_standby', 'Familie Rossi', 200], ['help_glas', 'Oma Hildegard', 100], ['help_klavier', 'Herr Okafor', 250],
  ['help_brille', 'Frau Kowalski', 150], ['help_daemmung', 'Herr Silva', 200], ['help_pflanze', 'Frau Haddad', 150], ['help_hund', 'Familie Johnson', 200], ['help_blutzucker', 'Opa Ernesto', 200],
  ['help_allergie', 'Frau Tanaka', 200], ['help_aquarium', 'Kevin', 100], ['help_antibiotikum', 'Herr Müller', 150], ['help_schimmel', 'Lena', 100], ['help_bienen', 'Herr Garcia', 150],
  ['help_sonne', 'Mr. Brown', 150], ['help_karies', 'Familie Kim', 150], ['help_rauchen', 'Herr Becker', 200], ['help_kompost', 'Frau Santos', 150]];
const doors = [], cells = new Map(), CELL = 24;
let safeIdx = -1, cur = null;   // cur: { d, resident, warned, hitT, lobby, floors }
const OX = [3000, 3070, 3140], OZ = -3000;
const B = G.box, F = I.FURN;

const seeded = (s) => () => { s = (s * 16807 + 11) % 2147483647; return (s - 1) / 2147483646; };
const key = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- Türen ----------
export function init(scene, excl, h) {
  hooks = { ...hooks, ...h };
  const ok = (b) => ['house', 'tower', 'hotel', 'deco'].includes(b.kind);
  let tallest = null;
  W.buildings.forEach((b, i) => {
    if (!ok(b)) return;
    // vorhandenen Eingang aus build.js benutzen (Haustür bzw. Glastür mit Vordach) – keine zusätzlichen Türen
    let best = null;
    if (b.kind === 'house' && b.door && b.front) best = [b.door.x + b.front[0] * 0.9, b.door.z + b.front[1] * 0.9, b.front[0], b.front[1]];
    else if (b.entry && b.entry.drawn) best = [b.entry.x + b.entry.nx * 1.0, b.entry.z + b.entry.nz * 1.0, b.entry.nx, b.entry.nz];
    if (!best || W.pointInBuilding(best[0], 1, best[1])) return;
    if (excl.some(([ex, ez]) => Math.hypot(ex - best[0], ez - best[1]) < 10)) return;
    const d = { i, b, x: best[0], z: best[1], nx: best[2], nz: best[3], type: b.kind === 'house' ? 'house' : b.kind === 'deco' ? 'flat' : b.kind };
    doors.push(d);
    const k = key(d.x, d.z); (cells.get(k) || cells.set(k, []).get(k)).push(d);
    if (b.kind === 'tower' && (!tallest || b.h > tallest.b.h)) tallest = d;
  });
  if (tallest) { safeIdx = tallest.i; tallest.safe = true; }
  // Nachbarschaftshilfe: 19 über die Stadt verteilte Privathäuser mit Schild „Hilfe gesucht!“ (Zufallsbegegnungen, nicht auf der Karte)
  const R = seeded(2024), pool = doors.filter((d) => d.type === 'house').sort(() => R() - 0.5), chosen = [];
  for (const d of pool) { if (chosen.length >= HELP.length) break; if (chosen.every((c) => Math.hypot(c.x - d.x, c.z - d.z) > 45)) chosen.push(d); }
  chosen.forEach((d, k) => {
    d.help = HELP[k];
    const sg = makeSign(['HILFE', 'GESUCHT!'], 1.3, 0.85, '#ffd23f', '#14102b', '#14102b');
    sg.position.set(d.x - d.nx * 0.78 + (d.nz ? 1.35 : 0), 1.6, d.z - d.nz * 0.78 + (d.nx ? 1.35 : 0)); sg.rotation.y = Math.atan2(d.nx, d.nz); scene.add(sg);
  });
}

function nearest(p) {
  let best = null, bd = 2.3;
  const cx = Math.floor(p.x / CELL), cz = Math.floor(p.z / CELL);
  for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (const d of cells.get(`${cx + a},${cz + c}`) || []) { const dd = Math.hypot(p.x - d.x, p.z - d.z); if (dd < bd) { bd = dd; best = d; } }
  return best;
}
const LABEL = { house: '🏠 Privathaus betreten', flat: '🏢 Treppenhaus betreten', tower: '🏙️ Hochhaus betreten', hotel: '🏨 Hotel-Lobby betreten' };
export function context(p) {
  if (p.inVeh || I.current()) return null;
  const d = nearest(p); if (!d) return null;
  if (d.help) return { label: (M.save.help || {})[d.help[0]] ? `🔔 Bei ${d.help[1]} klingeln` : '🔔 Klingeln – „Hilfe gesucht!“', run: () => enter(d) };
  return { label: LABEL[d.type], run: () => enter(d) };
}

// ---------- Einrichtung ----------
const FOOT = { sofa: [2.4, 1], tv: [1.8, 0.5], bed: [2.2, 1.7], table: [1.2, 0.7], shelf: [1.6, 0.4], aquarium: [1.6, 0.5], fridge: [0.8, 0.7], dining: [1.6, 1.0], counter: [3.2, 0.7], pc: [1.4, 0.7], arcade: [0.8, 0.75], cabinet: [0, 0], plant: [0.5, 0.5], lamp: [0.4, 0.4], nightstand: [0.5, 0.45], box: [1.2, 0.8], sink: [0.9, 0.5], toilet: [0.45, 0.6], safe: [0.9, 0.8], trash: [0.5, 0.5] };
function put(r, k, item, x, z, ry = 0, solid = true) {
  I.placeItem(r.def.id, k, F[item](), x, z, ry);
  const f = FOOT[item]; if (!solid || !f || !f[0]) return;
  const sw = Math.abs(Math.sin(ry)) > 0.5, w = (sw ? f[1] : f[0]) / 2, dd = (sw ? f[0] : f[1]) / 2;
  W.addBox(r.def.ox + x - w, r.def.ox + x + w, r.def.oz + z - dd, r.def.oz + z + dd, 2);
}
const any = (R, arr) => arr[Math.floor(R() * arr.length)];
const WALLS = ['#f1e3d3', '#e8f1f2', '#fde2e4', '#e2ece9', '#fff1c1', '#dfe7fd', '#f0efeb'];
const FLOORS = [['#b07d4f', 'wood'], ['#c9a46a', 'wood'], ['#d9d4c7', 'tile'], ['#9aa3a8', 'concrete'], ['#e3d5c0', 'tile']];
function roomDef(id, title, ox, w, d, R, extra = {}) {
  const [floor, floorType] = any(R, FLOORS);
  return { id, title, ox, oz: OZ, w, d, floor, floorType, wall: any(R, WALLS), entry: { x: 0, z: d / 2 - 1.3 }, exit: { x: 0 }, group: 'home', ...extra };
}
function person(r, cols, x, z, ry = 0) { const { g, parts } = E.makePersonGroup(cols, false); g.position.set(x, 0, z); g.rotation.y = ry; I.addObject(r.def.id, g); return { g, parts }; }
const SHIRTS = ['#e63946', '#2a9d8f', '#ffb703', '#8338ec', '#3a86ff', '#ff70a6', '#6c757d'], SKINS = ['#f1c27d', '#e0ac69', '#c68e64', '#8d5524', '#ffdbac'];
const COLS = (R) => ({ shirt: any(R, SHIRTS), skin: any(R, SKINS), hair: any(R, ['#111', '#3d2b1f', '#a0522d', '#e9c46a', '#888']), pants: any(R, ['#1d3557', '#2b2d42', '#6b4423', '#495057']) });

// Privathaus: Wohnbereich links, Schlafbereich rechts (Zwischenwand mit Durchgang), Küchenecke
function house(d, R) {
  const w = clamp(Math.round(d.b.x1 - d.b.x0) + 3, 12, 16), dep = clamp(Math.round(d.b.z1 - d.b.z0) + 1, 9, 12);
  const hw = w / 2, hd = dep / 2, wx = hw - 5.2;
  const def = roomDef(`h_${d.i}`, 'Privathaus', OX[0], w, dep, R, { walls: [[wx, -hd, wx + 0.2, hd - 2.6, 2.8]], exit: { x: -hw + 2.5 }, entry: { x: -hw + 2.5, z: hd - 1.3 } });
  return { def, fill: (r) => {
    put(r, 'rug', 'rug', -hw + 4.8, -0.4, 0, false); put(r, 'sofa', 'sofa', -hw + 4.8, 0.9, Math.PI); put(r, 'tv', 'tv', -hw + 4.8, -hd + 0.5);
    put(r, 'tbl', 'table', -hw + 4.8, -0.6);
    if (R() < 0.6) put(r, 'shelf', 'shelf', -hw + 0.4, -1.5, Math.PI / 2); else put(r, 'aq', 'aquarium', -hw + 0.5, -1.5, Math.PI / 2);
    put(r, 'pl1', 'plant', -hw + 0.6, -hd + 0.6); if (R() < 0.7) put(r, 'lamp', 'lamp', wx - 0.6, -hd + 0.6);
    put(r, 'fridge', 'fridge', -hw + 0.6, hd - 3.2, Math.PI / 2); if (R() < 0.5) put(r, 'din', 'dining', -hw + 3.2, hd - 3.6);
    put(r, 'bed', 'bed', hw - 2.6, -hd + 1.4, -Math.PI / 2); put(r, 'ns', 'nightstand', hw - 0.5, -hd + 3.3); put(r, 'cab', 'cabinet', hw - 2.6, -hd + 0.15, 0, false);
    if (R() < 0.5) put(r, 'pc', 'pc', hw - 1.2, 1.2, -Math.PI / 2); else put(r, 'box', 'box', hw - 1.2, 1.4);
    if (R() < 0.3) put(r, 'arc', 'arcade', hw - 0.6, hd - 2.0, -Math.PI / 2);
    if (d.help) {
      person(r, COLS(R), -hw + 2.4, 1.2, 0);   // freundlicher Bewohner steht frei erreichbar neben dem Sofa
      const [lab, who, pay] = d.help;
      I.addSpot(r.def.id, { x: -hw + 2.4, z: 2.2, label: (M.save.help || {})[lab] ? `💬 ${who} grüßen` : `💬 ${who} helfen`, run: () => {
        if ((M.save.help || {})[lab]) return UI.toast(`😊 ${who}: „Schön, dich zu sehen! Danke nochmal für deine Hilfe.“`, 3);
        hooks.lab(lab, () => { M.save.help = M.save.help || {}; M.save.help[lab] = true; M.addMoney(pay); M.persist(); UI.toast(`🙏 ${who}: „Vielen Dank! Hier, für dich.“ +${pay} $`, 4); });
      } });
      return {};
    }
    const res = person(r, COLS(R), -hw + 4.8, -1.8, 0);
    return { resident: { ...res, x: -hw + 4.8, z: -1.8, ph: 0 } };
  } };
}
// Wohnblock: öffentliches Treppenhaus mit Briefkästen und geschlossenen Wohnungstüren
function flat(d, R) {
  const def = roomDef(`h_${d.i}`, 'Treppenhaus', OX[0], 12, 9, R, { floor: '#d9d4c7', floorType: 'tile' });
  const names = ['Garcia', 'Nguyen', 'Müller', 'Okafor', 'Rossi', 'Kowalski', 'Haddad', 'Silva', 'Tanaka', 'Johnson'];
  return { def, fill: (r) => {
    I.addObject(r.def.id, new THREE.Mesh(G.merge([...Array.from({ length: 8 }, (_, k) => B(2.4, 0.25 * (k + 1), 0.45, 4.2, 0.125 * (k + 1), -4.2 + k * 0.45, '#bfb6a8')), B(0.08, 1.0, 3.6, 3.0, 1.0, -2.6, '#555')]), new THREE.MeshLambertMaterial({ vertexColors: true })));
    W.addBox(r.def.ox + 3.0, r.def.ox + 5.4, r.def.oz - 4.5, r.def.oz - 0.8, 2);
    I.addObject(r.def.id, new THREE.Mesh(G.merge([...Array.from({ length: 6 }, (_, k) => B(0.5, 0.35, 0.3, -4.6 + (k % 3) * 0.55, 1.2 + Math.floor(k / 3) * 0.4, -4.3, '#c0c4c8')), B(1.8, 0.05, 0.3, -4.05, 0.98, -4.3, '#888')]), new THREE.MeshLambertMaterial({ vertexColors: true })));
    for (const [x, z, n] of [[-1.5, -4.35, 0], [1.2, -4.35, 1], [-5.85, 0, 2]]) {
      const m = I.addObject(r.def.id, new THREE.Mesh(G.merge([B(1.1, 2.2, 0.08, 0, 1.1, 0, '#6b4423'), B(0.08, 0.08, 0.1, 0.38, 1.05, 0.06, '#d4af37')]), new THREE.MeshLambertMaterial({ vertexColors: true })));
      m.position.set(x, 0, z); if (n === 2) m.rotation.y = Math.PI / 2;
      const nm = any(R, names);
      I.addSpot(r.def.id, { x: n === 2 ? x + 1 : x, z: n === 2 ? z : z + 1, label: `🔔 Bei „${nm}“ klingeln`, run: () => UI.toast(any(Math.random, [`🔔 „${nm}“: „Wer ist da? … Ich kaufe nichts!“`, '🔔 Niemand macht auf.', `🔔 „${nm}“: „Moment, ich hab gerade den Herd an – komm später wieder!“`, '🔔 Ein Hund bellt hinter der Tür. Sonst passiert nichts.']), 3) });
    }
    I.addSpot(r.def.id, { x: -4.05, z: -3.3, label: '📬 Briefkästen ansehen', run: () => UI.toast('📬 Werbung, Rechnungen – und ein Brief „An die Bewohner: Bitte keine Fahrräder im Flur!“', 3.5) });
    put(r, 'pl', 'plant', -5.4, 3.4); put(r, 'bike', 'box', 1.5, 2.6, 0.3);
    return {};
  } };
}
// Hochhaus/Hotel: Lobby mit Empfang + Aufzug
function lobby(d, R) {
  const hotel = d.type === 'hotel';
  const def = roomDef(`h_${d.i}`, hotel ? 'Hotel-Lobby' : 'Lobby', OX[0], 16, 11, R, { floor: any(R, ['#e3d5c0', '#d9dde1', '#c9b79c']), floorType: 'tile' });
  const floors = d.b.h > 60 || d.safe ? 2 : 1;
  return { def, floors, fill: (r) => {
    put(r, 'cnt', 'counter', 3.5, -3.2); person(r, COLS(R), 3.5, -4.2, 0);
    put(r, 'sofa', 'sofa', -4.5, 1.5, Math.PI / 2); put(r, 'pl1', 'plant', -7.2, -4.8); put(r, 'pl2', 'plant', 7.2, -4.8); put(r, 'rug', 'rug', -4.5, 1.5, Math.PI / 2, false);
    I.addObject(r.def.id, new THREE.Mesh(G.merge([B(2.4, 2.6, 0.2, -3, 1.3, -5.4, '#adb5bd'), B(1.0, 2.2, 0.05, -3.5, 1.1, -5.28, '#ced4da'), B(1.0, 2.2, 0.05, -2.5, 1.1, -5.28, '#ced4da'), B(0.3, 0.3, 0.06, -1.6, 1.3, -5.28, '#ffd23f')]), new THREE.MeshLambertMaterial({ vertexColors: true })));
    I.addSpot(r.def.id, { x: -3, z: -4.3, label: '🛗 Aufzug nach oben', run: () => goFloor(1) });
    I.addSpot(r.def.id, { x: 3.5, z: -2.0, label: hotel ? '🛎️ Mit der Rezeption reden' : '💬 Mit dem Empfang reden', run: () => UI.toast(hotel ? '🛎️ „Willkommen! Leider sind alle Zimmer belegt. Die Bar oben ist aber offen.“' : `💬 „Willkommen im ${d.safe ? 'Skyline Tower' : 'Bürohaus'}. Besucher bitte mit dem Aufzug nach oben.“`, 3.5) });
    return {};
  } };
}
function floorDef(d, n, R) {
  const top = d.safe && n === cur.floors;
  const def = roomDef(`h_${d.i}_f${n}`, top ? 'Chefetage' : d.type === 'hotel' ? `Hotelflur, Etage ${n * 7}` : `Büroetage ${n * 9}`, OX[n], 16, 11, R,
    { floor: top ? '#3d2b1f' : '#9aa3a8', floorType: top ? 'wood' : 'concrete', parent: `h_${d.i}`, back: { x: -3, z: -3.6 }, backRot: Math.PI, parentLabel: '🛗 Aufzug ins Erdgeschoss', exit: { x: 0 } });
  return { def, fill: (r) => {
    const lift = (x) => [B(2.0, 0.05, 1.0, x, 0.03, 4.7, '#ffd23f'), B(1.6, 0.06, 0.6, x, 0.04, 4.7, '#14102b'), B(2.4, 0.7, 0.2, x, 0.35, 5.45, '#adb5bd')];
    I.addObject(r.def.id, new THREE.Mesh(G.merge([...lift(0), ...(cur.floors > 1 ? lift(4.5) : [])]), new THREE.MeshLambertMaterial({ vertexColors: true })));
    if (top) {
      put(r, 'desk', 'pc', 0, -3.6); put(r, 'sofa', 'sofa', -5, 1.5, Math.PI / 2); put(r, 'aq', 'aquarium', 6.5, -4.8); put(r, 'shelf', 'shelf', -6.5, -5.1); put(r, 'rug', 'rug', 0, -1.5, 0, false);
      put(r, 'safe', 'safe', 6.6, 1.5, -Math.PI / 2);
      I.addSpot(r.def.id, { x: 0.8, z: -2.6, label: '📝 Notizzettel am Monitor lesen', run: () => UI.toast('📝 „Tresor-Code, damit ich ihn nicht vergesse: vier Ziffern, absteigend, alle verschieden. Quersumme 20. Vorne die 9, hinten die 1 – und die beiden in der Mitte so weit auseinander wie möglich.“', 9) });
      I.addSpot(r.def.id, { x: 5.6, z: 1.5, label: '🔐 Tresor öffnen', run: openSafe });
    } else if (d.type === 'hotel') {
      for (let k = 0; k < 4; k++) I.addObject(r.def.id, new THREE.Mesh(G.merge([B(1.1, 2.2, 0.08, 0, 1.1, 0, '#6b4423'), B(0.4, 0.12, 0.05, 0, 2.0, 0.05, '#d4af37')]), new THREE.MeshLambertMaterial({ vertexColors: true }))).position.set(-6 + k * 4, 0, -5.4);
      put(r, 'cart', 'box', 3, 1); put(r, 'pl', 'plant', -7, 4.5); put(r, 'rug', 'rug', 0, 0, 0, false);
    } else {
      for (let k = 0; k < 6; k++) put(r, 'd' + k, 'pc', -5 + (k % 3) * 5, -3.6 + Math.floor(k / 3) * 3.4);
      put(r, 'pl1', 'plant', -7.2, 4.6); put(r, 'pl2', 'plant', 7.2, -4.8); put(r, 'sh', 'shelf', 7.4, 1.5, -Math.PI / 2);
      for (let k = 0; k < 2; k++) person(r, COLS(R), -5 + k * 5, -2.7, Math.PI);
    }
    if (cur.floors > 1) I.addSpot(r.def.id, { x: 4.5, z: 4.4, label: n === 1 ? '🛗 Aufzug eine Etage höher' : '🛗 Aufzug eine Etage tiefer', run: () => goFloor(n === 1 ? 2 : 1) });
  } };
}
function goFloor(n) {
  const d = cur.d, R = seeded(d.i * 31 + n * 7);
  if (n > cur.floors) return;
  const { def, fill } = floorDef(d, n, R);
  if (!I.has(def.id)) { I.registerLazy(def, fill); I.ensure(def.id); }
  I.switchRoom(def.id, { x: 0, z: 4.2 });
  UI.toast(`🛗 ${def.title}`, 2);
}

// ---------- Tresor (Easter Egg) ----------
function openSafe() {
  if (M.save.towerSafe) return UI.toast('🔐 Der Tresor ist leer. Hier war schon jemand …', 3);
  hooks.pause(true);
  const ov = document.createElement('div'); ov.className = 'panel on'; ov.id = 'safePad';
  ov.innerHTML = '<div class="card tc"><div class="tag">TRESOR</div><h2>Code eingeben</h2><p id="safeShow" style="font:900 34px ui-monospace,monospace;letter-spacing:10px">____</p><div id="safeKeys" style="display:grid;grid-template-columns:repeat(3,64px);gap:8px;justify-content:center"></div><div class="row"><button class="pb" id="safeX">Abbrechen</button></div></div>';
  document.body.appendChild(ov);
  let code = '';
  const show = () => { ov.querySelector('#safeShow').textContent = (code + '____').slice(0, 4); };
  const close = () => { ov.remove(); hooks.pause(false); };
  for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '↺', '0', '✔']) {
    const b = document.createElement('button'); b.className = 'pb'; b.textContent = k; ov.querySelector('#safeKeys').appendChild(b);
    b.onclick = () => {
      if (k === '↺') code = ''; else if (k === '✔') {
        if (code === '9821') { close(); M.save.towerSafe = true; M.addMoney(10000); M.persist(); hooks.crime('safe'); UI.toast('💰 KLICK! Der Tresor ist offen: 10 000 $! … und irgendwo schrillt ein stiller Alarm. ⭐', 5); return; }
        code = ''; UI.toast('❌ Falscher Code. Lies den Zettel noch einmal genau.', 2.5);
      } else if (code.length < 4) code += k;
      show();
    };
  }
  ov.querySelector('#safeX').onclick = close;
}

// ---------- Betreten / Bewohner ----------
function enter(d) {
  const R = seeded(d.i * 131 + 17);
  const spec = d.type === 'house' ? house(d, R) : d.type === 'flat' ? flat(d, R) : lobby(d, R);
  cur = { d, floors: spec.floors || 0, resident: null, warned: false, hitT: 0, t: 0 };
  I.registerLazy(spec.def, (r) => { const o = spec.fill(r) || {}; cur.resident = o.resident || null; }, () => {});
  I.enter(spec.def.id, { x: d.x + d.nx * 0.6, z: d.z + d.nz * 0.6, rot: Math.atan2(d.nx, d.nz) });
  if (d.help) UI.toast(`🔔 ${d.help[1]}: „Oh, gut, dass du klingelst! Komm rein – ich brauche Hilfe.“`, 3.5);
  else if (d.type === 'house') UI.toast('🏠 Ein fremdes Wohnzimmer …', 2);
}
export function update(dt, t) {
  const room = I.current();
  if (!cur || !room || !String(room.def.id).startsWith(`h_${cur.d.i}`)) { if (cur && !room) cur = null; return; }
  const r = cur.resident; if (!r) return;
  const p = E.state.player, lx = p.x - room.def.ox, lz = p.z - room.def.oz;
  cur.t += dt;
  if (!cur.warned && cur.t > 0.8) {
    cur.warned = true; hooks.crime('trespass');
    UI.toast(any(Math.random, ['🏠 „Hey! Das ist MEIN Haus! Raus hier, sofort!“', '🏠 „Was machst du in meiner Wohnung?! Ich ruf die Polizei!“', '🏠 „Einbrecher! Verschwinde!“']) + ' ⭐ Hausfriedensbruch', 4);
  }
  if (!cur.warned) { r.g.rotation.y = Math.atan2(lx - r.x, lz - r.z); return; }
  const dx = lx - r.x, dz = lz - r.z, dist = Math.hypot(dx, dz);
  if (dist > 1.0) { const sp = 3.3 * dt; r.x += dx / dist * sp; r.z += dz / dist * sp; r.ph += dt * 10; }
  r.g.position.set(r.x, 0, r.z); r.g.rotation.y = Math.atan2(dx, dz);
  const s = Math.sin(r.ph); r.parts.legL.rotation.x = s * 0.7; r.parts.legR.rotation.x = -s * 0.7; r.parts.armL.rotation.x = -1.2 + s * 0.4; r.parts.armR.rotation.x = -1.2 - s * 0.4;
  cur.hitT -= dt;
  if (dist < 1.25 && cur.hitT <= 0) { cur.hitT = 1.1; E.hurtPlayer(7); UI.toast(any(Math.random, ['👊 Der Bewohner schubst dich zur Tür!', '👊 „Raus!“ – er geht auf dich los!', '🧹 Sie wirft mit einem Kissen und schubst dich!']), 1.5); }
}
export const debug = { HELP, helpDoors: () => doors.filter((d) => d.help), doors, enter, openSafe, safeDoor: () => doors.find((d) => d.safe), goFloor, cur: () => cur };
