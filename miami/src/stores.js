// Begehbare Läden und Treffpunkte: Kleidung, Möbelhaus, Waffenladen, Handwerker, Café, Bar, Spielhalle, Diner, Bibliothek.
// Man geht hinein und wählt an den Regalen, Tischen, Automaten und Personen aus – nicht mehr über ein Menü an der Tür.
import * as THREE from 'three';
import * as I from './interior.js';
import * as G from './geo.js';
import * as E from './entities.js';
import { makeSign } from './build.js';
import * as W from './world.js';

const B = G.box, C = G.cyl, MG = (p) => G.merge(p);
let hooks = { entered: () => {} };
const people = [];   // {g, parts, t0} für leichte Idle-Animation

// ---------- Bausteine ----------
const FX = {
  rack: (cols, w = 2.4) => MG([B(w, 0.05, 0.05, 0, 1.62, 0, '#b7bec6'), B(0.05, 1.62, 0.05, -w / 2, 0.81, 0, '#8d949b'), B(0.05, 1.62, 0.05, w / 2, 0.81, 0, '#8d949b'), B(0.5, 0.04, 0.5, -w / 2, 0.02, 0, '#6c737a'), B(0.5, 0.04, 0.5, w / 2, 0.02, 0, '#6c737a'),
    ...cols.map((c, i) => B(0.07, 0.72, 0.55, -w / 2 + 0.25 + i * ((w - 0.5) / Math.max(1, cols.length - 1)), 1.2, 0, c)), ...cols.map((c, i) => B(0.03, 0.1, 0.03, -w / 2 + 0.25 + i * ((w - 0.5) / Math.max(1, cols.length - 1)), 1.6, 0, '#666'))]),
  stackTable: (cols) => MG([B(2.0, 0.06, 1.0, 0, 0.8, 0, '#c9a46a'), ...[[-0.9, -0.42], [0.9, -0.42], [-0.9, 0.42], [0.9, 0.42]].map(([x, z]) => B(0.07, 0.8, 0.07, x, 0.4, z, '#8b6446')),
    ...cols.flatMap((c, i) => [0, 1, 2, 3].map((k) => B(0.5, 0.09, 0.38, -0.65 + (i % 3) * 0.65, 0.88 + k * 0.1, i < 3 ? -0.22 : 0.22, c)))]),
  hatStand: (cols) => MG([C(0.04, 0.04, 1.8, 6, 0, 0.9, 0, '#7a7f85'), C(0.35, 0.4, 0.06, 12, 0, 0.03, 0, '#555'),
    ...cols.flatMap((c, i) => { const a = i / cols.length * Math.PI * 2, y = 1.1 + (i % 2) * 0.45, x = Math.cos(a) * 0.35, z = Math.sin(a) * 0.35; return [C(0.2, 0.22, 0.14, 10, x, y + 0.07, z, c), C(0.33, 0.33, 0.03, 12, x, y, z, c), B(0.3, 0.03, 0.03, x / 2, y - 0.05, z / 2, '#7a7f85', 0, -a)]; })]),
  glassStand: () => MG([B(0.6, 1.9, 0.5, 0, 0.95, 0, '#f1f1f1'), B(0.5, 0.35, 0.03, 0, 1.75, 0.26, '#cfe8ff'), ...[0, 1, 2, 3, 4].flatMap((r) => [-0.15, 0.15].map((x) => B(0.22, 0.06, 0.03, x, 0.5 + r * 0.22, 0.26, ['#111', '#7b2cbf', '#e63946', '#111', '#ffd23f'][r])))]),
  salon: () => MG([C(0.25, 0.3, 0.35, 10, 0, 0.18, 0, '#333'), B(0.6, 0.12, 0.6, 0, 0.5, 0, '#c1121f'), B(0.6, 0.7, 0.1, 0, 0.9, -0.28, '#c1121f'), B(0.08, 0.06, 0.45, -0.32, 0.65, 0, '#333'), B(0.08, 0.06, 0.45, 0.32, 0.65, 0, '#333')]),
  mirror: () => MG([B(1.1, 1.9, 0.06, 0, 1.25, 0, '#d4a373'), B(0.95, 1.75, 0.07, 0, 1.25, 0.01, '#d6ecf5')]),
  counter: (col = '#e9e2d0', w = 2.8) => MG([B(w, 1.0, 0.7, 0, 0.5, 0, col), B(w + 0.1, 0.06, 0.78, 0, 1.02, 0, '#3d4247'), B(0.45, 0.25, 0.35, w / 2 - 0.5, 1.17, 0, '#222'), B(0.35, 0.22, 0.04, w / 2 - 0.5, 1.4, -0.08, '#06d6a0')]),
  platform: (w, d) => MG([B(w, 0.12, d, 0, 0.06, 0, '#e9ecef'), B(w + 0.06, 0.02, d + 0.06, 0, 0.005, 0, '#adb5bd')]),
  pegboard: (w) => MG([B(w, 2.0, 0.06, 0, 1.4, 0, '#c8a97e'), ...Array.from({ length: Math.floor(w / 0.25) }, (_, i) => B(0.02, 1.9, 0.07, -w / 2 + 0.12 + i * 0.25, 1.4, 0.005, '#b08f66'))]),
  case: (w) => MG([B(w, 0.9, 0.7, 0, 0.45, 0, '#2b2d42'), B(w, 0.35, 0.68, 0, 1.08, 0, '#bfe3ff'), B(w + 0.04, 0.03, 0.72, 0, 1.26, 0, '#adb5bd')]),
  lane: () => MG([B(0.1, 1.1, 6, -1.2, 0.55, 0, '#5a5f66'), B(0.1, 1.1, 6, 1.2, 0.55, 0, '#5a5f66'), B(2.3, 0.05, 0.4, 0, 1.12, 2.8, '#3d4247')]),
  target: () => MG([C(0.45, 0.45, 0.04, 20, 0, 1.4, 0, '#ffffff', Math.PI / 2), C(0.33, 0.33, 0.05, 20, 0, 1.4, 0.005, '#e63946', Math.PI / 2), C(0.2, 0.2, 0.06, 20, 0, 1.4, 0.01, '#ffffff', Math.PI / 2), C(0.08, 0.08, 0.07, 12, 0, 1.4, 0.015, '#e63946', Math.PI / 2)]),
  stool: (col = '#c1121f') => MG([C(0.05, 0.05, 0.7, 6, 0, 0.35, 0, '#9aa1a8'), C(0.22, 0.22, 0.09, 12, 0, 0.74, 0, col), C(0.2, 0.25, 0.03, 12, 0, 0.02, 0, '#6c737a')]),
  roundTable: (top = '#f1faee') => MG([C(0.45, 0.45, 0.05, 16, 0, 0.75, 0, top), C(0.05, 0.05, 0.72, 6, 0, 0.36, 0, '#333'), C(0.25, 0.28, 0.03, 12, 0, 0.02, 0, '#333')]),
  chair: (col = '#8b5a2b') => MG([B(0.45, 0.06, 0.45, 0, 0.46, 0, col), B(0.45, 0.5, 0.06, 0, 0.72, -0.2, col), ...[[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].map(([x, z]) => B(0.05, 0.46, 0.05, x, 0.23, z, '#3d2b1f'))]),
  chessTable: () => MG([B(0.9, 0.06, 0.9, 0, 0.75, 0, '#6b4423'), B(0.1, 0.72, 0.1, 0, 0.36, 0, '#3d2b1f'), ...Array.from({ length: 64 }, (_, k) => B(0.08, 0.012, 0.08, -0.28 + (k % 8) * 0.08, 0.785, -0.28 + Math.floor(k / 8) * 0.08, ((k % 8) + Math.floor(k / 8)) % 2 ? '#3d2b1f' : '#f0d9b5')),
    ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => [C(0.025, 0.03, 0.08, 6, -0.28 + i * 0.08, 0.83, -0.28, '#111'), C(0.025, 0.03, 0.08, 6, -0.28 + i * 0.08, 0.83, 0.28, '#f5f5f5')])]),
  espresso: () => MG([B(0.7, 0.5, 0.45, 0, 1.3, 0, '#c0c4c8'), B(0.6, 0.08, 0.3, 0, 1.08, 0.08, '#333'), C(0.05, 0.05, 0.12, 8, -0.15, 1.12, 0.15, '#111'), C(0.05, 0.05, 0.12, 8, 0.15, 1.12, 0.15, '#111'), C(0.12, 0.1, 0.25, 8, 0, 1.68, 0, '#8b5a2b')]),
  pastry: () => MG([B(1.2, 0.35, 0.55, 0, 1.2, 0, '#e8f6ff'), ...Array.from({ length: 8 }, (_, k) => C(0.08, 0.1, 0.06, 8, -0.45 + (k % 4) * 0.3, 1.1, k < 4 ? -0.1 : 0.12, ['#e9c46a', '#f4a261', '#e76f51', '#ffd6a5'][k % 4]))]),
  bottles: (w = 3) => MG([B(w, 1.4, 0.3, 0, 1.6, 0, '#3a2a1e'), ...[1.25, 1.7].flatMap((y) => [B(w, 0.04, 0.3, 0, y - 0.02, 0, '#5a4030'), ...Array.from({ length: Math.floor(w / 0.18) }, (_, k) => C(0.05, 0.05, 0.3, 6, -w / 2 + 0.12 + k * 0.18, y + 0.15, 0.02, ['#ff2fa0', '#00e5ff', '#ffd23f', '#7CFF4F', '#ff8a00', '#c04bff'][(k + Math.round(y * 3)) % 6]))])]),
  poolTable: () => MG([B(2.6, 0.12, 1.5, 0, 0.8, 0, '#1f7a4d'), B(2.8, 0.18, 0.12, 0, 0.84, 0.75, '#5a3a1e'), B(2.8, 0.18, 0.12, 0, 0.84, -0.75, '#5a3a1e'), B(0.12, 0.18, 1.6, 1.36, 0.84, 0, '#5a3a1e'), B(0.12, 0.18, 1.6, -1.36, 0.84, 0, '#5a3a1e'),
    ...[[-1.15, -0.6], [1.15, -0.6], [-1.15, 0.6], [1.15, 0.6]].map(([x, z]) => B(0.18, 0.76, 0.18, x, 0.38, z, '#3d2b1f')), ...['#ffffff', '#ffd23f', '#3a86ff', '#e63946', '#7b2cbf', '#ff8a00', '#2a9d8f', '#111111'].map((c, k) => G.blob(0.05, -0.6 + (k % 4) * 0.18 + (k > 3 ? 0.6 : 0), 0.91, -0.2 + (k % 3) * 0.18, c)),
    B(1.5, 0.03, 0.03, 0.3, 0.92, 0.55, '#d4a373', 0, 0.2)]),
  dartboard: () => MG([B(1.0, 1.0, 0.05, 0, 1.75, 0, '#2b2118'), C(0.34, 0.34, 0.04, 20, 0, 1.75, 0.04, '#111', Math.PI / 2), C(0.3, 0.3, 0.05, 20, 0, 1.75, 0.045, '#f3e3c3', Math.PI / 2), C(0.2, 0.2, 0.06, 20, 0, 1.75, 0.05, '#2a9d8f', Math.PI / 2), C(0.16, 0.16, 0.07, 20, 0, 1.75, 0.055, '#111', Math.PI / 2), C(0.04, 0.04, 0.08, 10, 0, 1.75, 0.06, '#d62828', Math.PI / 2)]),
  pinball: (col = '#ff2fa0') => MG([B(0.75, 0.9, 1.4, 0, 0.45, 0, '#14102b'), B(0.72, 0.08, 1.3, 0, 1.0, 0.05, col, -0.12), B(0.66, 0.02, 1.2, 0, 1.06, 0.05, '#7fdfff', -0.12), B(0.75, 0.8, 0.12, 0, 1.4, -0.66, col), B(0.65, 0.5, 0.04, 0, 1.45, -0.6, '#00e5ff'), ...[-0.3, 0.3].flatMap((x) => [B(0.06, 0.9, 0.06, x, 0.45, 0.65, '#888'), B(0.06, 0.9, 0.06, x, 0.45, -0.62, '#888')])]),
  booth: (col = '#c1121f') => MG([B(1.6, 0.45, 0.6, 0, 0.23, -0.75, col), B(1.6, 0.6, 0.15, 0, 0.75, -1.0, col), B(1.6, 0.45, 0.6, 0, 0.23, 0.75, col), B(1.6, 0.6, 0.15, 0, 0.75, 1.0, col), B(1.3, 0.06, 0.8, 0, 0.75, 0, '#e9ecef'), B(0.1, 0.72, 0.1, 0, 0.36, 0, '#9aa1a8'), B(0.15, 0.2, 0.15, 0.4, 0.88, 0, '#e63946'), B(0.15, 0.2, 0.15, 0.2, 0.88, 0, '#ffd23f')]),
  jukebox: () => MG([B(1.0, 1.4, 0.6, 0, 0.7, 0, '#8d0801'), C(0.5, 0.5, 0.6, 16, 0, 1.4, 0, '#ffb703', Math.PI / 2), B(0.7, 0.45, 0.03, 0, 1.0, 0.31, '#f1faee'), ...[0, 1, 2, 3].map((k) => B(0.04, 1.2, 0.04, -0.4 + k * 0.27, 0.75, 0.31, ['#ff2fa0', '#00e5ff', '#7CFF4F', '#ffd23f'][k]))]),
  menuBoard: () => MG([B(2.6, 1.3, 0.06, 0, 2.0, 0, '#1b1b1b'), B(2.7, 0.06, 0.08, 0, 2.66, 0, '#8b5a2b'), B(2.7, 0.06, 0.08, 0, 1.34, 0, '#8b5a2b')]),
  bookshelf: (w = 3, seed = 0) => MG([B(w, 2.4, 0.5, 0, 1.2, 0, '#6b4423'), ...[0.35, 0.9, 1.45, 2.0].flatMap((y, r) => [B(w - 0.1, 0.04, 0.46, 0, y - 0.03, 0.02, '#5a3a1f'), ...Array.from({ length: Math.floor((w - 0.2) / 0.11) }, (_, k) => B(0.09, 0.3 + ((k * 7 + r * 3 + seed) % 5) * 0.03, 0.32, -w / 2 + 0.15 + k * 0.11, y + 0.15, 0.05, ['#e63946', '#2a9d8f', '#ffd166', '#457b9d', '#8338ec', '#f4a261', '#264653', '#e9c46a'][(k + r * 3 + seed) % 8]))])]),
  readTable: () => MG([B(2.4, 0.06, 1.1, 0, 0.75, 0, '#8b5a2b'), ...[[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]].map(([x, z]) => B(0.08, 0.75, 0.08, x, 0.37, z, '#5a3a1f')), B(0.06, 0.35, 0.06, 0, 0.95, 0, '#c9a227'), B(0.4, 0.12, 0.2, 0, 1.12, 0, '#1b7340'), B(0.35, 0.03, 0.25, -0.6, 0.79, 0.1, '#f1faee'), B(0.35, 0.03, 0.25, 0.6, 0.79, -0.1, '#fefae0')]),
  globe: () => MG([C(0.25, 0.3, 0.06, 10, 0, 0.03, 0, '#5a3a1f'), C(0.04, 0.04, 0.8, 6, 0, 0.43, 0, '#c9a227'), G.blob(0.32, 0, 1.08, 0, '#3a86ff'), G.blob(0.15, 0.12, 1.15, 0.2, '#2d6a4f'), G.blob(0.12, -0.15, 1.0, 0.22, '#2d6a4f')]),
  toolwall: () => MG([B(3, 1.8, 0.06, 0, 1.4, 0, '#c8a97e'), B(0.08, 0.6, 0.08, -1.1, 1.5, 0.05, '#e63946'), B(0.5, 0.08, 0.08, -1.1, 1.8, 0.05, '#5c636b'), B(0.07, 0.7, 0.05, -0.4, 1.4, 0.05, '#ffb703'), B(0.35, 0.1, 0.07, 0.2, 1.7, 0.05, '#264653'), B(0.06, 0.5, 0.06, 0.2, 1.45, 0.05, '#8b5a2b'), C(0.18, 0.18, 0.08, 12, 0.9, 1.5, 0.05, '#ffb703', Math.PI / 2)]),
  samples: (cols) => MG([B(2.6, 1.6, 0.06, 0, 1.5, 0, '#f8f9fa'), ...cols.map((c, k) => B(0.5, 0.5, 0.07, -0.9 + (k % 4) * 0.6, 1.8 - Math.floor(k / 4) * 0.6, 0.01, c))]),
  buckets: () => MG([...['#bde8d4', '#bcdcf5', '#ffe8a3', '#4a4e57', '#e63946'].map((c, k) => C(0.18, 0.16, 0.35, 10, -0.8 + k * 0.4, 0.18, (k % 2) * 0.2, c)), B(0.4, 2.0, 0.08, 1.3, 1.0, 0, '#adb5bd', 0, 0, 0.15)]),
  slushie: () => MG([B(0.8, 0.5, 0.5, 0, 1.25, 0, '#c0c4c8'), B(0.3, 0.5, 0.35, -0.18, 1.75, 0, '#00e5ff'), B(0.3, 0.5, 0.35, 0.18, 1.75, 0, '#ff2fa0')]),
  breadShelf: (w = 3) => MG([B(w, 2.0, 0.45, 0, 1.0, 0, '#8b5a2b'), ...[0.55, 1.1, 1.65].flatMap((y, r) => [B(w - 0.1, 0.04, 0.42, 0, y - 0.03, 0.02, '#6b4423'),
    ...Array.from({ length: Math.floor((w - 0.3) / 0.42) }, (_, k) => (r === 1 ? C(0.13, 0.13, 0.34, 10, -w / 2 + 0.35 + k * 0.42, y + 0.1, 0.05, ['#c8843c', '#a0522d', '#d4a373'][k % 3], 0, Math.PI / 2) : B(0.34, 0.18, 0.22, -w / 2 + 0.35 + k * 0.42, y + 0.09, 0.04, ['#d4a373', '#c8843c', '#e9c46a', '#a0522d'][(k + r) % 4])))])]),
  cakeStand: () => MG([C(0.3, 0.3, 0.04, 16, 0, 1.12, 0, '#ffffff'), C(0.04, 0.04, 0.14, 6, 0, 1.05, 0, '#ffffff'), C(0.24, 0.24, 0.16, 16, 0, 1.22, 0, '#ffd6e0'), C(0.24, 0.24, 0.03, 16, 0, 1.31, 0, '#e63946')]),
  plant: () => I.FURN.plant(),
  sofa: () => I.FURN.sofa(),
  arcade: () => I.FURN.arcade(),
};

function room(id, def, populate) { I.registerLazy({ id, ox: def.ox, oz: -2600, entry: { x: def.door, z: def.d / 2 - 1.3 }, exit: { x: def.door }, ...def }, populate, () => { for (let i = people.length - 1; i >= 0; i--) if (people[i].room === id) people.splice(i, 1); }); }
function put(r, key, geo, x, z, ry = 0, y = 0) { return I.placeItem(r.def.id, key, geo, x, z, ry, y); }
function person(r, cols, x, z, ry = 0, shades = false) {
  const { g, parts } = E.makePersonGroup(cols, shades); g.position.set(x, 0, z); g.rotation.y = ry; g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); I.addObject(r.def.id, g);
  people.push({ g, parts, t0: Math.random() * 6, room: r.def.id }); return g;
}
function sign(r, lines, w, h, x, y, z, bg = '#14102b', fg = '#ffffff', tilt = -0.45, border) {
  const s = makeSign(lines, w, h, bg, fg, border); s.position.set(x, y, z); s.rotation.x = tilt; I.addObject(r.def.id, s); return s;
}
const solid = (r, x0, z0, x1, z1) => W.addBox(r.def.ox + x0, r.def.ox + x1, r.def.oz + z0, r.def.oz + z1, 3);
const spot = (r, x, z, label, run, show) => I.addSpot(r.def.id, { x, z, label, run, show });
const wallBox = (r, geo, x, z) => { put(r, 'w' + x + z, geo, x, z); };
const col = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });

// ---------- Kleidungsläden ----------
const CLOTH = {
  beach: { name: 'Ocean Threads', ox: -1500, floor: '#e8dcc2', floorType: 'wood', wall: '#ffd6e7', accent: '#ff4fa8' },
  havana: { name: 'Havana Style', ox: -1380, floor: '#c8643c', floorType: 'tile', wall: '#fff3d6', accent: '#d4a017' },
  downtown: { name: 'Downtown Fashion', ox: -1260, floor: '#d9dde1', floorType: 'tile', wall: '#eef1f4', accent: '#1d3557' },
};
function registerClothes(SH) {
  for (const [sid, c] of Object.entries(CLOTH)) {
    room('cl_' + sid, { title: c.name, ox: c.ox, w: 16, d: 12, door: 0, floor: c.floor, floorType: c.floorType, wall: c.wall }, (r) => {
      sign(r, [c.name.toUpperCase(), 'Mode für Gangster mit Stil'], 6, 1.2, 0, 2.6, -5.85, c.accent, '#ffffff', 0);
      const RACK = [['shirt', 'OBERTEILE', -5, -3.6, ['#ff5fa2', '#2ec4b6', '#ffbf69', '#3a86ff', '#ffffff', '#8ac926']], ['pants', 'HOSEN', 0, -3.6, null], ['hat', 'HÜTE', 5, -3.6, null], ['glasses', 'BRILLEN', -5.6, 1.2, null], ['hair', 'FRISEUR', 5.3, 1.4, null]];
      for (const [slot, label, x, z, cs] of RACK) {
        if (slot === 'shirt') put(r, 'rack', FX.rack(cs), x, z);
        if (slot === 'pants') put(r, 'pants', FX.stackTable(['#2b2d42', '#f2f2f2', '#3d5a80', '#c9ada7', '#264653', '#e9c46a']), x, z);
        if (slot === 'hat') put(r, 'hats', FX.hatStand(['#f4f1de', '#e63946', '#111111', '#2a9d8f', '#ffd166', '#8338ec']), x, z);
        if (slot === 'glasses') put(r, 'glasses', FX.glassStand(), x, z, Math.PI / 2);
        if (slot === 'hair') { put(r, 'salon', FX.salon(), x, z, Math.PI); put(r, 'salonM', FX.mirror(), x, z - 1.0); }
        sign(r, [label], 1.8, 0.45, x, 2.5, z - 0.6, c.accent, '#fff', -0.5);
        spot(r, x, z + 1.0, `${label[0] + label.slice(1).toLowerCase()} ansehen`, () => SH.clothesAt(sid, slot));
      }
      put(r, 'rack2', FX.rack(['#ff006e', '#6a4c93', '#f15bb5', '#00bbf9', '#222222']), -2.5, 0.6, Math.PI / 2);
      put(r, 'mirror', FX.mirror(), 1.8, -5.6);
      spot(r, 1.8, -4.6, 'In den Spiegel schauen (alles anprobieren)', () => SH.clothesAt(sid, null));
      put(r, 'counter', FX.counter('#ffffff', 2.6), 5.3, 4.2); solid(r, 4.0, 3.85, 6.6, 4.55);
      person(r, col(c.accent, '#c68e64', '#2b1d14', '#2b2d42'), 5.3, 4.9 - 1.4, 0);
      for (const [x, z, s] of [[-6.2, 4.4, '#ff5fa2'], [-3.8, 4.6, '#3a86ff']]) person(r, col(s, '#e8e8e8', '#e8e8e8', '#f2f2f2'), x, z, Math.PI);   // Schaufensterpuppen
      put(r, 'plant1', FX.plant(), -7.3, -5.2); put(r, 'plant2', FX.plant(), 7.3, -5.2);
    });
  }
}

// ---------- Möbelhaus ----------
function registerFurniture(SH) {
  room('furn', { title: 'Casa Bonita Möbel', ox: -1140, w: 24, d: 16, door: 0, floor: '#d9d4c7', floorType: 'concrete', wall: '#f7e1c6' }, (r) => {
    sign(r, ['CASA BONITA', 'Möbel für dein Zuhause in Nice City'], 7, 1.3, 0, 2.6, -7.85, '#e76f51', '#fff', 0);
    const items = SH.FURNITURE.filter((f) => f.price > 0);
    items.forEach((f, k) => {
      const col2 = k % 5, row = Math.floor(k / 5), x = -9 + col2 * 4.5, z = -4.6 + row * 4.2;
      put(r, 'pf' + f.id, FX.platform(3.4, 2.6), x, z); solid(r, x - 1.5, z - 1.2, x + 1.5, z + 1.1);
      put(r, 'it' + f.id, I.FURN[f.id](), x, z, 0, 0.12);
      sign(r, [`${f.icon} ${f.name}`, `$${f.price.toLocaleString('de-DE')}`], 2.6, 0.6, x, 0.55, z + 1.45, '#ffffff', '#1d3557', -1.1, '#e76f51');
      spot(r, x, z + 1.9, `${f.name} ansehen`, () => SH.furnitureAt(f.id));
    });
    put(r, 'counter', FX.counter('#f4a261', 3), 8.5, 6.2);
    person(r, col('#e76f51', '#8d5a3b', '#111111', '#264653'), 8.5, 5.0, 0);
    spot(r, 8.5, 7.0, 'Beratung: ganzes Sortiment', () => SH.furnitureAt(null));
  });
}

// ---------- Waffenladen ----------
const WGEO = {
  water: () => MG([B(0.55, 0.2, 0.07, 0, 0, 0, '#3a86ff'), B(0.12, 0.28, 0.07, -0.12, -0.2, 0, '#3a86ff'), C(0.09, 0.09, 0.22, 10, 0.08, 0.2, 0, '#ff8a00')]),
  golf: () => MG([B(0.04, 1.1, 0.04, 0, 0, 0, '#c0c4c8', 0, 0, 0.12), B(0.16, 0.07, 0.07, 0.1, -0.55, 0, '#555')]),
  pepper: () => MG([C(0.07, 0.07, 0.28, 10, 0, 0, 0, '#d62828'), C(0.05, 0.05, 0.07, 8, 0, 0.17, 0, '#111')]),
  bat: () => MG([C(0.06, 0.03, 0.95, 10, 0, 0, 0, '#c8a97e')]),
  taser: () => MG([B(0.14, 0.32, 0.07, 0, 0, 0, '#ffd23f'), B(0.1, 0.08, 0.07, 0, 0.2, 0, '#111')]),
  harpoon: () => MG([B(1.3, 0.05, 0.05, 0, 0, 0, '#5c636b'), B(0.18, 0.12, 0.08, -0.5, -0.08, 0, '#264653'), B(0.12, 0.08, 0.05, 0.7, 0, 0, '#c0c4c8')]),
  pistol: () => MG([B(0.34, 0.09, 0.06, 0.04, 0, 0, '#2b2b2b'), B(0.09, 0.2, 0.06, -0.08, -0.12, 0, '#4a3b2a')]),
  shotgun: () => MG([B(1.1, 0.07, 0.07, 0.15, 0, 0, '#2b2d42'), B(0.38, 0.15, 0.08, -0.55, -0.04, 0, '#8b5a2b'), B(0.2, 0.06, 0.08, 0.1, -0.07, 0, '#8b5a2b')]),
};
function registerWeapons(SH) {
  room('weap', { title: 'Bullseye Waffen', ox: -1020, w: 16, d: 12, door: 0, floor: '#6c737a', floorType: 'concrete', wall: '#5a5f66', walls: [[-8, -2, -1.5, -1.8, 1.1], [1.5, -2, 8, -1.8, 1.1]] }, (r) => {
    sign(r, ['BULLSEYE', 'Waffen · Schießstand'], 5, 1.1, 0, 2.6, -5.85, '#d62828', '#fff', 0);
    for (const x of [-5.5, -2.8, 2.8, 5.5]) { put(r, 'lane' + x, FX.lane(), x, -3.8); put(r, 'tg' + x, FX.target(), x, -5.85); }
    put(r, 'peg', FX.pegboard(7.5), -3.6, 0.1); solid(r, -7.4, 0.05, 0.2, 0.2);
    SH.WEAPONS.forEach((w, k) => {
      const x = -6.6 + (k % 4) * 2.0, y = k < 4 ? 1.9 : 1.1;
      put(r, 'wp' + w.id, (WGEO[w.id] || WGEO.bat)(), x, 0.22, 0, y);   // Fallback: fehlendes Modell darf den Laden nie lahmlegen
      sign(r, [`${w.icon} ${w.name}`, `$${w.price.toLocaleString('de-DE')}`], 1.8, 0.5, x, y - 0.42, 0.2, '#1d1f22', '#ffd23f', 0);
    });
    const SP = SH.WEAPONS.map((w, k) => [w, -6.6 + (k % 4) * 2.0]);
    for (const [w, x] of SP.slice(0, 4)) spot(r, x, 1.2, `${w.name} ansehen`, () => SH.weaponAt(w.id));
    for (const [w, x] of SP.slice(4)) spot(r, x, 2.6, `${w.name} ansehen`, () => SH.weaponAt(w.id));
    put(r, 'case', FX.case(3), 4.5, 1.8);
    put(r, 'counter', FX.counter('#2b2d42', 3), 4.5, 3.8); solid(r, 3.0, 3.45, 6.0, 4.15); solid(r, 3.0, 1.45, 6.0, 2.15);
    person(r, col('#3d405b', '#e0ac69', '#555555', '#2b2d42'), 4.5, 2.7, 0, true);
    spot(r, 4.5, 4.9, 'Mit dem Verkäufer reden (alle Waffen)', () => SH.weaponAt(null));
    for (let k = 0; k < 4; k++) put(r, 'box' + k, I.FURN.box(), -6.5 + k * 1.4, 5.0);
  });
}

// ---------- Handwerker ----------
function registerCraft(SH) {
  room('craft', { title: 'Hammer & Söhne', ox: -900, w: 14, d: 10, door: 0, floor: '#c9a46a', floorType: 'wood', wall: '#e9c46a' }, (r) => {
    sign(r, ['HAMMER & SÖHNE', 'Umbau · Anbau · Renovierung'], 5.5, 1.1, 0, 2.6, -4.85, '#264653', '#ffd23f', 0);
    put(r, 'samples', FX.samples(['#f1f1f1', '#2b2b30', '#6b4423', '#c9a46a', '#bde8d4', '#bcdcf5', '#ffe8a3', '#4a4e57']), -3.5, -4.8);
    sign(r, ['BÖDEN & WANDFARBEN'], 2.6, 0.45, -3.5, 2.6, -4.6, '#264653', '#fff', -0.3);
    put(r, 'tools', FX.toolwall(), 3.5, -4.8);
    put(r, 'buckets', FX.buckets(), -5.2, 2.6);
    put(r, 'counter', FX.counter('#8b5a2b', 3.2), 2.5, 0.8); solid(r, 0.9, 0.45, 4.1, 1.15);
    person(r, col('#ffb703', '#c68e64', '#5c4a32', '#1d3557'), 2.5, -0.3, 0);
    sign(r, ['🛁 BAD  🍳 KÜCHE  🧱 BODEN'], 3, 0.5, 2.5, 1.7, 0.5, '#ffffff', '#264653', -0.6);
    spot(r, 2.5, 1.9, 'Umbau besprechen', () => SH.renoAt(null));
    spot(r, -3.5, -3.6, 'Muster ansehen (Böden & Farben)', () => SH.renoAt('look'));
  });
}

// ---------- Treffpunkte ----------
function registerVenues(VN) {
  room('v_cafe', { title: 'Café Cubano', ox: -780, w: 16, d: 12, door: -4, floor: '#c8643c', floorType: 'tile', wall: '#f6bd60' }, (r) => {
    put(r, 'board', FX.menuBoard(), -3, -5.9); sign(r, ['☕ CAFÉ CUBANO', 'Café con leche · Pastelitos · Cubano'], 2.5, 1.2, -3, 2.0, -5.85, '#1b1b1b', '#f6bd60', 0);
    put(r, 'counter', FX.counter('#84a59d', 4.5), -3, -3.6); solid(r, -5.25, -3.95, -0.75, -3.25); put(r, 'esp', FX.espresso(), -4.3, -3.6); put(r, 'pastry', FX.pastry(), -1.8, -3.6);
    person(r, col('#ffffff', '#c68e64', '#2b1d14', '#222'), -3, -4.8, 0);
    spot(r, -3, -2.4, 'Bestellen', () => VN.orderAt('cafe'));
    for (const [x, z] of [[-6, 0.5], [-6, 3.6], [-2.2, 1.2]]) { put(r, 'rt' + x + z, FX.roundTable(), x, z); put(r, 'c1' + x + z, FX.chair(), x - 0.7, z, Math.PI / 2); put(r, 'c2' + x + z, FX.chair(), x + 0.7, z, -Math.PI / 2); }
    for (const [x, z, k] of [[3.5, -2.5, 0], [6, -2.5, 1], [4.8, 1.2, 2]]) { put(r, 'ch' + k, FX.chessTable(), x, z); put(r, 'cc' + k, FX.chair('#5a3a1e'), x, z - 0.75); put(r, 'cd' + k, FX.chair('#5a3a1e'), x, z + 0.75, Math.PI); }
    person(r, col('#f1faee', '#e0ac69', '#cccccc', '#6b4423'), 3.5, -3.25, 0);   // Don Ernesto am Schachtisch
    spot(r, 3.5, -1.3, 'Schach gegen Don Ernesto', () => VN.gameAt('cafe', 0));
    spot(r, 2.4, -3.3, 'Mit Don Ernesto reden', () => VN.talkAt('cafe', 'ernesto'));
    put(r, 'plant', FX.plant(), 7.3, 5); put(r, 'plant2', FX.plant(), -7.3, -5.2);
  });
  room('v_bakery', { title: 'Bäckerei Pepe', ox: -1620, w: 14, d: 10, door: 0, floor: '#e9e2d0', floorType: 'tile', wall: '#fff1d6' }, (r) => {
    sign(r, ['🥐 BÄCKEREI PEPE', 'Seit 1987 · Familienbetrieb'], 5, 1.1, 0, 2.6, -4.85, '#9c6644', '#fff1d6', 0, '#ffb703');
    put(r, 'shelfL', FX.breadShelf(3.4), -3.4, -4.55); put(r, 'shelfR', FX.breadShelf(3.4), 3.4, -4.55);
    put(r, 'counter', FX.counter('#d4a373', 5), 0, -2.4); solid(r, -2.55, -2.75, 2.55, -2.05);
    put(r, 'pastry1', FX.pastry(), -1.3, -2.4); put(r, 'pastry2', FX.pastry(), 1.2, -2.4); put(r, 'cake', FX.cakeStand(), 2.2, -2.4);
    person(r, col('#ffffff', '#c68e64', '#2b1d14', '#9c6644'), 0, -3.5, 0);   // Lucía hinter der Theke
    spot(r, 0, -1.2, 'Bei Lucía bestellen', () => VN.orderAt('bakery'));
    put(r, 'board', FX.menuBoard(), -4.6, -1.0, Math.PI / 2);
    for (const [x, z] of [[-4.2, 2.2], [3.8, 2.4]]) { put(r, 'rt' + x, FX.roundTable('#ffffff'), x, z); put(r, 'c1' + x, FX.chair('#c8843c'), x - 0.7, z, Math.PI / 2); put(r, 'c2' + x, FX.chair('#c8843c'), x + 0.7, z, -Math.PI / 2); }
    put(r, 'plant', FX.plant(), 6.2, -4.2); put(r, 'plant2', FX.plant(), -6.2, 3.6);
  });
  room('v_lounge', { title: 'Eight Ball Lounge', ox: -660, w: 18, d: 14, door: 5, floor: '#7a5538', floorType: 'wood', wall: '#5a5f8a' }, (r) => {
    put(r, 'neon', MG([B(17.5, 0.08, 0.06, 0, 2.7, -6.95, '#ff2fa0'), B(0.06, 0.08, 13.5, -8.95, 2.7, 0, '#00e5ff'), B(0.06, 0.08, 13.5, 8.95, 2.7, 0, '#00e5ff')]), 0, 0);
    put(r, 'bottles', FX.bottles(4), -4.5, -6.75); put(r, 'bar', FX.counter('#3a2a1e', 5), -4.5, -4.6); solid(r, -7, -4.95, -2, -4.25);
    for (let k = 0; k < 5; k++) put(r, 'st' + k, FX.stool('#e07a5f'), -6.5 + k, -3.6);
    person(r, col('#111111', '#8d5a3b', '#111111', '#111111'), -4.5, -5.6, 0);
    spot(r, -4.5, -2.9, 'Bestellen (Mocktails & Snacks)', () => VN.orderAt('lounge'));
    sign(r, ['EIGHT BALL'], 3.5, 0.9, -4.5, 2.6, -6.88, '#120a1f', '#ff2fa0', 0, '#ff2fa0');
    put(r, 'pool', FX.poolTable(), 2.5, -1.5); solid(r, 1.1, -2.3, 3.9, -0.7);
    spot(r, 2.5, 0.2, 'Billard-Challenge', () => VN.gameAt('lounge', 0));
    put(r, 'dart', FX.dartboard(), -8.95, 2.2, Math.PI / 2); put(r, 'oche', MG([B(0.05, 0.02, 1.2, 0, 0.01, 0, '#f1faee')]), -6.6, 2.2);
    spot(r, -6.0, 2.2, 'Darts gegen Big Mike', () => VN.gameAt('lounge', 1));
    person(r, col('#3d405b', '#5c3a21', '#111111', '#2b2d42'), -7.2, 3.4, Math.PI / 2, true);   // Big Mike
    spot(r, -6.6, 4.2, 'Mit Big Mike reden', () => VN.talkAt('lounge', 'mike'));
    person(r, col('#e63946', '#c68e64', '#2b1d14', '#111111'), 4.3, -0.4, -Math.PI / 2);   // Valentina
    spot(r, 4.9, 0.6, 'Valentina ansprechen', () => VN.talkAt('lounge', 'vale'));
    put(r, 'sofa', FX.sofa(), 6.0, 4.6, Math.PI); put(r, 'plant', FX.plant(), 8.2, -6.2);
  });
  room('v_arcade', { title: 'Neon Arcade', ox: -540, w: 18, d: 12, door: 0, floor: '#1b1b3a', floorType: 'terrazzo', wall: '#1b1b3a' }, (r) => {
    sign(r, ['NEON ARCADE'], 5, 1.0, 0, 2.6, -5.88, '#03045e', '#00e5ff', 0, '#00e5ff');
    for (let k = 0; k < 4; k++) put(r, 'pb' + k, FX.pinball(['#ff2fa0', '#00e5ff', '#7CFF4F', '#ffd23f'][k]), -6 + k * 1.3, -4.6);
    spot(r, -4.0, -3.0, 'Flipper „Nice City Nights“', () => VN.gameAt('arcade', 0));
    for (let k = 0; k < 5; k++) put(r, 'ac' + k, FX.arcade(), 2.2 + k * 1.1, -5.3);
    put(r, 'ed', FX.dartboard(), 8.95, 1.0, -Math.PI / 2);
    spot(r, 7.0, 1.0, 'Elektro-Darts gegen Kiki', () => VN.gameAt('arcade', 1));
    person(r, col('#c04bff', '#f1c27d', '#ff70a6', '#111111'), 7.8, 2.4, -Math.PI / 2);   // Kiki
    put(r, 'counter', FX.counter('#14102b', 3), -5.5, 3.8); put(r, 'slush', FX.slushie(), -6.4, 3.8);
    spot(r, -5.5, 2.6, 'Snacks holen', () => VN.orderAt('arcade'));
    person(r, col('#2a9d8f', '#f1c27d', '#a0522d', '#264653'), -4.0, -3.3, Math.PI);   // Leo am Flipper
    spot(r, -2.6, -3.0, 'Leo ansprechen', () => VN.talkAt('arcade', 'leo'));
  });
  room('v_diner', { title: 'Big Gator Diner', ox: -420, w: 18, d: 12, door: 5, floor: '#f2f2f2', floorType: 'checker', wall: '#f1faee' }, (r) => {
    sign(r, ['BIG GATOR DINER', 'Burger · Shakes · 24/7'], 5.5, 1.1, 0, 2.6, -5.88, '#d62828', '#fff', 0);
    for (let k = 0; k < 4; k++) { put(r, 'bo' + k, FX.booth(), -6.5 + k * 2.6, -4.6, Math.PI / 2); solid(r, -6.5 + k * 2.6 - 1.15, -5.4, -6.5 + k * 2.6 + 1.15, -3.8); }
    put(r, 'counter', FX.counter('#d62828', 6), -2, 1.0); solid(r, -5, 0.65, 1, 1.35);
    for (let k = 0; k < 6; k++) put(r, 'st' + k, FX.stool('#d62828'), -4.5 + k, 2.0);
    put(r, 'board', FX.menuBoard(), -2, -0.1); sign(r, ['🍔 Gator-Burger · 🥞 Pancakes · 🥤 Shakes'], 2.5, 0.5, -2, 2.0, -0.05, '#1b1b1b', '#ffd23f', 0);
    person(r, col('#ffffff', '#f1c27d', '#ffd166', '#d62828'), -2, 0.1 + 0.6, 0);   // Bedienung hinter der Theke
    spot(r, -2, 3.0, 'Bestellen', () => VN.orderAt('diner'));
    put(r, 'juke', FX.jukebox(), 8.0, -5.4);
    spot(r, 8.0, -4.2, 'Jukebox', () => VN.jukebox());
    put(r, 'dart', FX.dartboard(), 8.95, 2.0, -Math.PI / 2);
    spot(r, 6.8, 2.0, 'Darts gegen Trucker Hank', () => VN.gameAt('diner', 0));
    person(r, col('#6c584c', '#f1c27d', '#a0522d', '#3d5a80'), 1.5, 2.0, Math.PI, false);   // Hank auf dem Hocker
    spot(r, 1.5, 3.0, 'Mit Trucker Hank reden', () => VN.talkAt('diner', 'hank'));
  });
}

// ---------- Bibliothek ----------
function registerLibrary(LB, subjects) {
  room('library', { title: 'Stadtbibliothek', ox: -300, w: 28, d: 18, door: 0, floor: '#a67c52', floorType: 'wood', wall: '#efe6d2' }, (r) => {
    sign(r, ['STADTBIBLIOTHEK NICE CITY', 'Wissen ist die beste Waffe'], 8, 1.3, 0, 2.6, -8.88, '#1d3557', '#f1faee', 0);
    const secs = [{ id: 'sex', name: 'Sexualkunde', icon: '🤰' }, ...subjects];
    secs.forEach((s, k) => {
      const col2 = k % 6, row = Math.floor(k / 6), x = -11 + col2 * 4.4, z = -6.6 + row * 4.4;
      put(r, 'bs' + k, FX.bookshelf(3, k), x, z); solid(r, x - 1.5, z - 0.25, x + 1.5, z + 0.25);
      sign(r, [`${s.icon} ${s.name}`], 2.8, 0.55, x, 2.75, z + 0.1, '#1d3557', '#ffffff', -0.55);
      spot(r, x, z + 1.2, `Regal „${s.name}“`, () => LB.openAt(s.id));
    });
    put(r, 'desk', FX.counter('#6b4423', 4), 8.5, 5.6); solid(r, 6.5, 5.25, 10.5, 5.95);
    person(r, col('#457b9d', '#e0ac69', '#cccccc', '#264653'), 8.5, 4.5, 0);
    spot(r, 8.5, 6.8, 'Bibliothekarin: alle Akten & Suche', () => LB.openAt(null));
    for (const [x, z] of [[-8, 5.5], [-2.5, 5.5]]) { put(r, 'rt' + x, FX.readTable(), x, z); for (const dx of [-0.7, 0.7]) { put(r, 'ch' + x + dx, FX.chair('#5a3a1e'), x + dx, z - 0.85); put(r, 'cj' + x + dx, FX.chair('#5a3a1e'), x + dx, z + 0.85, Math.PI); } }
    put(r, 'pc1', I.FURN.pc(), 3.2, 2.4); put(r, 'pc2', I.FURN.pc(), 5.0, 2.4);
    spot(r, 4.1, 3.4, 'Lerncomputer: Test üben', () => LB.openAt(null, 'test'));
    put(r, 'globe', FX.globe(), 12.5, 5.5); put(r, 'plant', FX.plant(), -13, 7.6); put(r, 'plant2', FX.plant(), 13, -8);
    person(r, col('#ffd166', '#c68e64', '#111111', '#3d5a80'), -8, 4.65, 0);   // lernende Schülerin
  });
}

// ---------- Schnittstelle ----------
export function init(h, mods) {
  hooks = { ...hooks, ...h };
  registerClothes(mods.SH); registerFurniture(mods.SH); registerWeapons(mods.SH); registerCraft(mods.SH); registerVenues(mods.VN); registerLibrary(mods.LB, mods.subjects);
}
export function enter(id, from) { I.enter(id, from); hooks.entered && hooks.entered(); }
export function update(t) {
  for (const p of people) { const s = Math.sin(t * 1.6 + p.t0); p.parts.head.rotation.y = s * 0.25; p.parts.armL.rotation.x = s * 0.06; p.parts.armR.rotation.x = -s * 0.06; }
}
