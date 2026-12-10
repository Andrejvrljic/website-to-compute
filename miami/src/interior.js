// Innenräume (Draufsicht wie in einem Puppenhaus). Sie liegen weit südlich-nördlich außerhalb der Stadt (z ≈ -2000),
// der Spieler wird beim Betreten dorthin versetzt. Wände sind normale Kollisionsboxen.
import * as THREE from 'three';
import * as W from './world.js';
import * as E from './entities.js';
import * as G from './geo.js';

let scene = null;
const ROOMS = {};
let active = null, back = null;
const mat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#3a3a3a' });

// def: { id, title, ox, oz, w, d, floor, wall, walls: [[x0,z0,x1,z1,h]], entry:{x,z}, exit:{x,z} } – Koordinaten relativ zum Mittelpunkt
// ---------- Texturen für Innenräume (gecacht) ----------
const TEXC = new Map();
function cvTex(key, draw, size = 512) {
  if (TEXC.has(key)) return TEXC.get(key);
  const cv = document.createElement('canvas'); cv.width = cv.height = size; draw(cv.getContext('2d'), size);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  TEXC.set(key, t); return t;
}
const rnd = (() => { let s = 7; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); })();
function guessFloor(hex) {
  const c = new THREE.Color(hex), r = c.r * 255, g = c.g * 255, b = c.b * 255;
  if (r > g && g > b && r - b > 35) return 'wood';
  if (Math.abs(r - g) < 12 && Math.abs(g - b) < 12 && r < 170) return 'concrete';
  return 'tile';
}
const hexS = (hex, f) => { const c = new THREE.Color(hex).multiplyScalar(f); return `rgb(${Math.min(255, c.r * 255) | 0},${Math.min(255, c.g * 255) | 0},${Math.min(255, c.b * 255) | 0})`; };
// 512 px = 4 m
export function floorTex(type, base) {
  return cvTex(type + base, (c, N) => {
    c.fillStyle = hexS(base, 1); c.fillRect(0, 0, N, N);
    if (type === 'wood') {
      const pw = N / 20;   // 20 cm breite Dielen
      for (let r = 0; r < 20; r++) { let x = -rnd() * 200; while (x < N) { const L = 120 + rnd() * 200, f = 0.86 + rnd() * 0.22; c.fillStyle = hexS(base, f); c.fillRect(x, r * pw, L, pw);
        c.strokeStyle = hexS(base, f * 0.82); c.lineWidth = 1; for (let k = 0; k < 3; k++) { c.beginPath(); const y0 = r * pw + 3 + rnd() * (pw - 6); c.moveTo(x, y0); for (let xx = x; xx < x + L; xx += 12) c.lineTo(xx, y0 + Math.sin(xx * 0.05 + k) * 1.4); c.stroke(); }
        c.fillStyle = hexS(base, 0.55); c.fillRect(x, r * pw, 2, pw); x += L; } c.fillStyle = hexS(base, 0.6); c.fillRect(0, r * pw, N, 1.5); }
    } else if (type === 'tile' || type === 'checker') {
      const n = 8, t = N / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const dark = type === 'checker' && (i + j) % 2; c.fillStyle = dark ? '#2b2b30' : hexS(base, 0.95 + rnd() * 0.08); c.fillRect(i * t, j * t, t, t);
        if (type === 'checker' || rnd() < 0.3) { c.strokeStyle = dark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.06)'; c.beginPath(); c.moveTo(i * t + rnd() * t, j * t); c.bezierCurveTo(i * t + rnd() * t, j * t + t * 0.4, i * t + rnd() * t, j * t + t * 0.6, i * t + rnd() * t, j * t + t); c.stroke(); } }
      c.fillStyle = type === 'checker' ? '#9a958c' : hexS(base, 0.78); for (let k = 0; k <= n; k++) { c.fillRect(k * t - 1.5, 0, 3, N); c.fillRect(0, k * t - 1.5, N, 3); }
    } else if (type === 'concrete') {
      const img = c.getImageData(0, 0, N, N), d = img.data; for (let i = 0; i < d.length; i += 4) { const f = 0.9 + rnd() * 0.16; d[i] *= f; d[i + 1] *= f; d[i + 2] *= f; } c.putImageData(img, 0, 0);
      for (let k = 0; k < 6; k++) { c.fillStyle = 'rgba(0,0,0,0.06)'; c.beginPath(); c.ellipse(rnd() * N, rnd() * N, 20 + rnd() * 60, 10 + rnd() * 40, rnd() * 3, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, 0, N, 2); c.fillRect(0, 0, 2, N); c.fillRect(0, N / 2, N, 1.5); c.fillRect(N / 2, 0, 1.5, N);
    } else if (type === 'carpet') {
      const img = c.getImageData(0, 0, N, N), d = img.data; for (let i = 0; i < d.length; i += 4) { const f = 0.88 + rnd() * 0.2; d[i] *= f; d[i + 1] *= f; d[i + 2] *= f; } c.putImageData(img, 0, 0);
    } else if (type === 'terrazzo') {
      for (let k = 0; k < 900; k++) { c.fillStyle = ['#d8cfc2', '#9c948a', '#e76f51', '#2a9d8f', '#f4a261', '#ffffff'][k % 6]; c.beginPath(); c.arc(rnd() * N, rnd() * N, 1 + rnd() * 4, 0, 7); c.fill(); }
    }
  });
}
const plaster = () => cvTex('plaster', (c, N) => { c.fillStyle = '#fff'; c.fillRect(0, 0, N, N); const img = c.getImageData(0, 0, N, N), d = img.data; for (let i = 0; i < d.length; i += 4) { const f = 0.93 + rnd() * 0.07; d[i] *= f; d[i + 1] *= f; d[i + 2] *= f; } c.putImageData(img, 0, 0); }, 256);
const sunTex = () => cvTex('sun', (c, N) => { const g = c.createLinearGradient(0, 0, 0, N); g.addColorStop(0, 'rgba(255,240,200,0.9)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.fillRect(N * 0.1, 0, N * 0.8, N); c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(N * 0.48, 0, N * 0.04, N); }, 128);
const wallMat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#2e2e2e' });

// def: { id, title, ox, oz, w, d, floor, floorType?, wall, walls: [[x0,z0,x1,z1,h]], entry:{x,z}, exit:{x,z}, windows? } – Koordinaten relativ zum Mittelpunkt
export function build(sc, def) {
  scene = sc;
  if (!wallMat.map) { wallMat.map = plaster(); wallMat.needsUpdate = true; }
  const g = new THREE.Group(); g.position.set(def.ox, 0, def.oz);
  const parts = [], wp = [], caps = [], glass = [];
  const hw = def.w / 2, hd = def.d / 2;
  // Boden: echte Textur (Dielen, Fliesen, Beton …)
  const ft = def.floorType || guessFloor(def.floor);
  const ftex = floorTex(ft, def.floor).clone(); ftex.needsUpdate = true; ftex.repeat.set(def.w / 4, def.d / 4);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(def.w, def.d), new THREE.MeshLambertMaterial({ map: ftex, emissive: '#1c1c1c' }));
  fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  for (const zone of def.zones || []) {
    const zt = zone[5] || 'tile', zx = zone[2] - zone[0], zz = zone[3] - zone[1];
    const t = floorTex(zt, zone[4]).clone(); t.needsUpdate = true; t.repeat.set(zx / 4, zz / 4);
    const zm = new THREE.Mesh(new THREE.PlaneGeometry(zx, zz), new THREE.MeshLambertMaterial({ map: t, emissive: '#1c1c1c' })); zm.rotation.x = -Math.PI / 2; zm.position.set((zone[0] + zone[2]) / 2, 0.012, (zone[1] + zone[3]) / 2); zm.receiveShadow = true; g.add(zm);
  }
  // Außenwände (Südwand niedrig, damit man hineinsieht) + Innenwände; dunkle Wandkronen wie im Grundriss
  const T = 0.25;
  const outer = [[-hw, -hd - T, hw, -hd, 2.8], [-hw - T, -hd - T, -hw, hd + T, 2.8], [hw, -hd - T, hw + T, hd + T, 2.8]];
  const doorX = def.exit.x;
  outer.push([-hw, hd, doorX - 1, hd + T, 0.7], [doorX + 1, hd, hw, hd + T, 0.7]);
  for (const [x0, z0, x1, z1, h] of [...outer, ...(def.walls || [])]) {
    wp.push(G.box(x1 - x0, h, z1 - z0, (x0 + x1) / 2, h / 2, (z0 + z1) / 2, h > 2 ? def.wall : shade(def.wall, 0.9)));
    caps.push(G.box(x1 - x0 + 0.02, 0.04, z1 - z0 + 0.02, (x0 + x1) / 2, h + 0.02, (z0 + z1) / 2, '#2f2a38'));
    W.addBox(def.ox + x0, def.ox + x1, def.oz + z0, def.oz + z1, 5);
  }
  // Sockelleisten innen
  const sk = shade(def.wall, 0.72);
  wp.push(G.box(def.w, 0.14, 0.05, 0, 0.07, -hd + 0.025, sk), G.box(0.05, 0.14, def.d, -hw + 0.025, 0.07, 0, sk), G.box(0.05, 0.14, def.d, hw - 0.025, 0.07, 0, sk));
  // Türschwelle (kein hoher Rahmen – der würde die Sicht von vorne versperren)
  wp.push(G.box(2.1, 0.06, 0.4, doorX, 0.03, hd + 0.12, '#6b4f3a'));
  W.addBox(def.ox + doorX - 1, def.ox + doorX + 1, def.oz + hd + 1.2, def.oz + hd + 1.6, 5);   // unsichtbare Sperre hinter der Tür
  parts.push(G.box(2, 0.05, 1.2, doorX, 0.01, hd + 0.6, '#7a5a3a'));                         // Fußmatte
  // Fenster in der Rückwand (mit Licht auf dem Boden)
  const suns = [];
  if (def.windows !== false) for (let x = -hw + 2; x <= hw - 2; x += 3.6) {
    if ((def.walls || []).some(([x0, z0, x1, z1]) => z0 <= -hd + 0.5 && x > x0 - 1.2 && x < x1 + 1.2)) continue;
    if ((def.winSkip || []).some((sx) => Math.abs(sx - x) < 1.6)) continue;
    glass.push(G.box(1.6, 1.3, 0.04, x, 1.65, -hd + 0.03, '#bfe3ff'));
    wp.push(G.box(1.8, 0.08, 0.1, x, 2.34, -hd + 0.05, '#ffffff'), G.box(1.8, 0.1, 0.18, x, 0.98, -hd + 0.09, '#ffffff'), G.box(0.08, 1.4, 0.1, x - 0.86, 1.65, -hd + 0.05, '#ffffff'), G.box(0.08, 1.4, 0.1, x + 0.86, 1.65, -hd + 0.05, '#ffffff'), G.box(0.05, 1.3, 0.08, x, 1.65, -hd + 0.05, '#ffffff'));
    suns.push(x);
  }
  const m = new THREE.Mesh(G.merge(parts), mat); m.receiveShadow = true; g.add(m);
  const wm = new THREE.Mesh(G.merge(wp), wallMat); wm.receiveShadow = true; wm.castShadow = true; g.add(wm);
  g.add(new THREE.Mesh(G.merge(caps), new THREE.MeshBasicMaterial({ vertexColors: true })));
  if (glass.length) g.add(new THREE.Mesh(G.merge(glass), new THREE.MeshBasicMaterial({ vertexColors: true })));
  if (suns.length) { const sm = new THREE.MeshBasicMaterial({ map: sunTex(), transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending });
    for (const x of suns) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.6), sm); pl.rotation.x = -Math.PI / 2; pl.position.set(x, 0.02, -hd + 1.35); g.add(pl); } }
  const voidP = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshBasicMaterial({ color: '#0d0a1a' }));
  voidP.rotation.x = -Math.PI / 2; voidP.position.y = -0.25; g.add(voidP);
  sc.add(g);
  const room = { def, group: g, spots: [], items: new Map() };
  ROOMS[def.id] = room;
  return room;
}
export function shade(hex, f) { const c = new THREE.Color(hex); c.multiplyScalar(f); return '#' + c.getHexString(); }

// Möbelstück (Liste von Box-Parametern) in einem Raum platzieren
export function placeItem(roomId, key, geo, x, z, ry = 0, y = 0) {
  const r = ROOMS[roomId];
  removeItem(roomId, key);
  const m = new THREE.Mesh(geo, mat); m.castShadow = true;
  m.position.set(x, y, z); m.rotation.y = ry; r.group.add(m); r.items.set(key, m);
  return m;
}
export function removeItem(roomId, key) { const r = ROOMS[roomId]; const m = r.items.get(key); if (m) { r.group.remove(m); r.items.delete(key); } }
export function addObject(roomId, obj) { ROOMS[roomId].group.add(obj); return obj; }
export function addSpot(roomId, spot) { ROOMS[roomId].spots.push(spot); return spot; }   // {x,z,label,run,show?}
export function world(roomId, x, z) { const d = ROOMS[roomId].def; return { x: d.ox + x, z: d.oz + z }; }

// Lazy-Räume: werden erst beim Betreten gebaut und beim Verlassen wieder entfernt (spart Speicher)
const LAZY = {};
export function registerLazy(def, populate, onDestroy) { LAZY[def.id] = { def, populate, onDestroy }; }
function buildLazy(id) {
  const L = LAZY[id], obs = [];
  W.setCollector(obs);
  const room = build(scene, L.def);
  L.populate && L.populate(room);
  W.setCollector(null);
  room.obs = obs; room.lazy = true;
  return room;
}
function destroy(room) {
  for (const o of room.obs || []) o.dead = true;
  scene.remove(room.group);
  room.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
  delete ROOMS[room.def.id];
  LAZY[room.def.id].onDestroy && LAZY[room.def.id].onDestroy(room);
}
export function setScene(sc) { scene = sc; }
export const has = (id) => !!ROOMS[id];
export function ensure(id) { if (!ROOMS[id] && LAZY[id]) buildLazy(id); return ROOMS[id]; }   // Nebenraum (z. B. Etage) bauen, ohne den Rückweg zu ändern
export function enter(id, from) {
  if (!ROOMS[id] && LAZY[id]) buildLazy(id);
  const r = ROOMS[id], p = E.state.player;
  if (p.inVeh) E.exitVehicle();
  back = { x: from.x, z: from.z, rot: from.rot ?? p.rot };
  active = r;
  p.x = r.def.ox + r.def.entry.x; p.z = r.def.oz + r.def.entry.z; p.y = 0; p.vy = 0; p.rot = Math.PI;
  document.body.classList.add('indoor');
}
export function exit() {
  if (!active) return;
  const p = E.state.player;
  p.x = back.x; p.z = back.z; p.y = 0; p.rot = back.rot;
  const was = active;
  active = null; document.body.classList.remove('indoor');
  if (was && was.lazy) destroy(was);
  // zugehörige Nebenräume (Etagen, Wohnungsteile) desselben Gebäudes mit abbauen
  if (was && was.def.group) for (const r of Object.values(ROOMS)) if (r.lazy && r.def.group === was.def.group) destroy(r);
}
// Wechsel zwischen Wohnung und Anbau-Räumen (Bad, Küche), ohne den Rückweg nach draußen zu verlieren
let snap = false;
export function switchRoom(id, local, rot = Math.PI) {
  const r = ROOMS[id], p = E.state.player;
  active = r; p.x = r.def.ox + local.x; p.z = r.def.oz + local.z; p.y = 0; p.vy = 0; p.rot = rot; snap = true;
}
export const current = () => active;
export function context(p) {
  if (!active) return null;
  const d = active.def;
  const lx = p.x - d.ox, lz = p.z - d.oz;
  let best = null, bd = 1.9;
  for (const s of active.spots) {
    if (s.show && !s.show()) continue;
    const dd = Math.hypot(lx - s.x, lz - s.z);
    if (dd < bd) { bd = dd; best = s; }
  }
  if (best) return { label: best.label, run: best.run };
  if (Math.hypot(lx - d.exit.x, lz - (d.d / 2 - 0.6)) < 1.8) return d.parent ? { label: d.parentLabel || 'Zurück ins Wohnzimmer', run: () => switchRoom(d.parent, d.back, d.backRot) } : { label: 'Hinausgehen', run: exit };
  return null;
}
const _v = new THREE.Vector3();
export let closeup = false;
export function setCloseup(on) { closeup = on; }
export function updateCamera(camera, dt) {
  if (!active) return false;
  const p = E.state.player;
  if (closeup) { _v.set(p.x + 0.6, 2.2, p.z + 3.4); camera.position.lerp(_v, Math.min(1, dt * 5)); camera.lookAt(p.x, 1.1, p.z); return true; }
  _v.set(p.x, 11.5, p.z + 9.5);
  if (snap) { camera.position.copy(_v); snap = false; } else camera.position.lerp(_v, Math.min(1, dt * 6));
  camera.lookAt(p.x, 0.6, p.z - 0.9);
  return true;
}
export function jumpCamera(camera) { const p = E.state.player; camera.position.set(p.x, 11.5, p.z + 9.5); camera.lookAt(p.x, 0.6, p.z - 0.9); }

// ---------------- Möbel-Modelle (zusammengeführte Boxen) ----------------
const B = G.box;
export const FURN = {
  matress: () => G.merge([B(2.0, 0.25, 1.4, 0, 0.12, 0, '#e8e2d0'), B(0.5, 0.12, 1.1, -0.7, 0.3, 0, '#ffffff')]),
  lamp: () => G.merge([B(0.4, 0.06, 0.4, 0, 0.03, 0, '#333'), B(0.06, 1.6, 0.06, 0, 0.8, 0, '#333'), G.cyl(0.18, 0.3, 0.4, 8, 0, 1.7, 0, '#ffe7a8')]),
  sofa: () => G.merge([B(2.4, 0.45, 0.95, 0, 0.22, 0, '#2a9d8f'), B(2.4, 0.6, 0.25, 0, 0.6, -0.35, '#21867a'), B(0.25, 0.65, 0.95, -1.1, 0.33, 0, '#21867a'), B(0.25, 0.65, 0.95, 1.1, 0.33, 0, '#21867a'), B(0.5, 0.12, 0.4, -0.6, 0.5, 0.05, '#ff70a6'), B(0.5, 0.12, 0.4, 0.6, 0.5, 0.05, '#ffd166')]),
  table: () => G.merge([B(1.2, 0.08, 0.7, 0, 0.42, 0, '#8b5a2b'), ...[[-0.5, -0.28], [0.5, -0.28], [-0.5, 0.28], [0.5, 0.28]].map(([x, z]) => B(0.07, 0.42, 0.07, x, 0.21, z, '#6b4423'))]),
  tv: () => G.merge([B(1.8, 0.5, 0.45, 0, 0.25, 0, '#3b2f2f'), B(1.6, 0.9, 0.08, 0, 1.0, 0, '#111111'), B(1.45, 0.78, 0.02, 0, 1.0, 0.05, '#3a86ff')]),
  bed: () => G.merge([B(2.2, 0.4, 1.7, 0, 0.2, 0, '#6b4423'), B(2.0, 0.2, 1.6, 0.05, 0.5, 0, '#f1faee'), B(1.1, 0.06, 1.62, 0.5, 0.62, 0, '#457b9d'), B(0.45, 0.14, 1.3, -0.75, 0.66, 0, '#ffffff'), B(0.12, 0.9, 1.7, -1.1, 0.45, 0, '#5a3a1f')]),
  rug: () => G.merge([B(3.2, 0.03, 2.2, 0, 0.015, 0, '#e76f51'), B(2.6, 0.035, 1.6, 0, 0.02, 0, '#f4a261'), B(1.6, 0.04, 0.6, 0, 0.025, 0, '#e9c46a')]),
  plant: () => G.merge([G.cyl(0.25, 0.2, 0.45, 8, 0, 0.22, 0, '#c8643c'), G.blob(0.45, 0, 0.85, 0, '#3f8f3a', 1, 1.2, 1), G.blob(0.3, 0.15, 1.25, 0.1, '#57a843')]),
  shelf: () => G.merge([B(1.6, 2.0, 0.4, 0, 1.0, 0, '#a0785a'), ...[0.45, 0.95, 1.45].flatMap((y, i) => [B(1.5, 0.04, 0.36, 0, y, 0.02, '#8b6446'), ...[0, 1, 2, 3, 4].map((k) => B(0.12, 0.32, 0.26, -0.55 + k * 0.27, y + 0.18, 0.04, ['#e63946', '#2a9d8f', '#ffd166', '#457b9d', '#8338ec'][(k + i) % 5]))])]),
  aquarium: () => G.merge([B(1.6, 0.7, 0.5, 0, 0.35, 0, '#2b2b2b'), B(1.5, 0.8, 0.42, 0, 1.1, 0, '#5ec8e8'), B(0.2, 0.1, 0.05, -0.3, 1.2, 0.22, '#ff8a00'), B(0.15, 0.08, 0.05, 0.4, 0.95, 0.22, '#ffd23f'), B(1.5, 0.12, 0.42, 0, 0.75, 0, '#e9d8a6')]),
  arcade: () => G.merge([B(0.8, 1.9, 0.75, 0, 0.95, 0, '#8338ec'), B(0.66, 0.5, 0.05, 0, 1.4, 0.38, '#00e5ff'), B(0.7, 0.12, 0.3, 0, 1.0, 0.45, '#222'), B(0.82, 0.25, 0.77, 0, 1.95, 0, '#ff006e')]),
  flamingo: () => { const p = G.flamingoGeo(0, 0, 0); for (const q of p) q.scale(0.9, 0.9, 0.9); return G.merge([...p, G.cyl(0.4, 0.45, 0.15, 10, 0, 0.07, 0, '#dddddd')]); },
  poster: () => G.merge([B(1.2, 0.8, 0.04, 0, 1.7, 0, '#14102b'), B(1.0, 0.25, 0.05, 0, 1.85, 0, '#ff4fa8'), B(1.0, 0.12, 0.05, 0, 1.55, 0, '#00e5ff')]),
  pc: () => G.merge([B(1.4, 0.06, 0.7, 0, 0.75, 0, '#222'), B(0.06, 0.75, 0.6, -0.6, 0.37, 0, '#222'), B(0.06, 0.75, 0.6, 0.6, 0.37, 0, '#222'), B(0.9, 0.5, 0.05, 0, 1.1, -0.2, '#111'), B(0.82, 0.42, 0.02, 0, 1.1, -0.17, '#06d6a0'), B(0.25, 0.5, 0.5, 0.45, 0.25, 0, '#ff006e')]),
  fridge: () => G.merge([B(0.8, 1.9, 0.7, 0, 0.95, 0, '#e9ecef'), B(0.04, 0.5, 0.04, 0.3, 1.35, 0.36, '#999')]),
  dining: () => G.merge([B(1.6, 0.08, 1.0, 0, 0.75, 0, '#c9a46a'), ...[[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]].map(([x, z]) => B(0.08, 0.75, 0.08, x, 0.37, z, '#8b6446')), ...[-0.45, 0.45].flatMap((x) => [B(0.45, 0.45, 0.45, x, 0.23, -0.8, '#457b9d'), B(0.45, 0.45, 0.45, x, 0.23, 0.8, '#457b9d')])]),
  safe: () => G.merge([B(0.9, 1.1, 0.8, 0, 0.55, 0, '#3d4148'), B(0.7, 0.85, 0.04, 0, 0.58, 0.41, '#4b5058'), G.cyl(0.12, 0.12, 0.05, 12, 0.15, 0.62, 0.44, '#c9ced4', Math.PI / 2), B(0.06, 0.3, 0.06, -0.2, 0.6, 0.45, '#c9ced4')]),
  bigfoto: () => G.merge([B(0.9, 1.1, 0.06, 0, 1.6, 0, '#6b4423'), B(0.75, 0.95, 0.07, 0, 1.6, 0.01, '#2f5d3a'), B(0.25, 0.6, 0.08, 0.05, 1.5, 0.02, '#4a3020'), B(0.18, 0.18, 0.08, 0.05, 1.88, 0.02, '#4a3020')]),
  // Requisiten für Jennys Haus
  counter: () => G.merge([B(3.2, 0.9, 0.7, 0, 0.45, 0, '#e9e2d0'), B(3.2, 0.06, 0.74, 0, 0.92, 0, '#555'), B(0.6, 0.05, 0.45, -0.8, 0.96, 0, '#aaa')]),
  sink: () => G.merge([B(0.9, 0.8, 0.5, 0, 0.4, 0, '#ffffff'), B(0.6, 0.06, 0.35, 0, 0.82, 0, '#cfe8ff'), B(0.6, 0.8, 0.12, 0, 1.6, -0.2, '#bfe6ff')]),
  toilet: () => G.merge([B(0.45, 0.45, 0.6, 0, 0.22, 0.05, '#ffffff'), B(0.45, 0.5, 0.2, 0, 0.5, -0.25, '#ffffff')]),
  cabinet: () => G.merge([B(0.8, 0.7, 0.18, 0, 1.6, 0, '#f6f6f6'), B(0.36, 0.62, 0.02, -0.19, 1.6, 0.1, '#e1e1e1'), B(0.36, 0.62, 0.02, 0.19, 1.6, 0.1, '#e1e1e1')]),
  trash: () => G.merge([G.cyl(0.25, 0.22, 0.6, 8, 0, 0.3, 0, '#4a4a4a'), B(0.3, 0.3, 0.05, 0.1, 0.62, 0, '#c9a46a', 0.5)]),
  box: () => G.merge([B(1.2, 0.5, 0.8, 0, 0.25, 0, '#c9a46a'), B(1.22, 0.05, 0.1, 0, 0.5, 0, '#8b6446')]),
  nightstand: () => G.merge([B(0.5, 0.55, 0.45, 0, 0.27, 0, '#8b6446'), B(0.15, 0.12, 0.08, 0.1, 0.6, 0, '#ffffff'), B(0.12, 0.1, 0.06, -0.1, 0.6, 0.05, '#ffd166')]),
  mess: () => G.merge([...Array.from({ length: 7 }, (_, k) => B(0.1, 0.32, 0.1, Math.cos(k * 1.7) * 0.6, 0.16, Math.sin(k * 2.3) * 0.4, ['#2f6b2a', '#6b3a17', '#c9c9c9'][k % 3], 0, 0, k % 2 ? 1.57 : 0)), B(0.5, 0.06, 0.5, 0.2, 0.03, -0.3, '#e9d8a6')]),
};
