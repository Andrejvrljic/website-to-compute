// Weltlayout: Terrain, Straßen, Gebäude, Kollision, Straßengraph.
// Koordinaten: x = Osten(+)/Westen(-), z = Süden(+)/Norden(-). 1 Einheit ≈ 1 Meter.
import { fbm, vnoise, rng, rand, randi, pick, hash2 } from './noise.js';

export const WX0 = -600, WX1 = 600, WZ0 = -400, WZ1 = 400, WW = 1200, WH = 800;
export const T = { DEEP: 0, SHALLOW: 1, GRASS: 2, SAND: 3, MARSH: 4, URBAN: 5, ROAD: 6, HAMMOCK: 7, DOCK: 8 };
export const ROAD_HALF = 6;
export const isWater = (t) => t === T.DEEP || t === T.SHALLOW;

// ---------- Straßen ----------
export const MV = [-425, -370, -320, -250, -180, -100, -40, 20, 80, 128];   // Festland Nord-Süd (Westchester/Hialeah bis -425)
export const MH = [-330, -200, -100, 0, 100, 200, 330];          // Festland Ost-West
export const IV = [272, 322, 374];                               // Miami Beach Nord-Süd
export const IH = [-300, -200, -100, 0, 100, 200, 300];          // Miami Beach Ost-West
const ISL_Z = 386;

const roads = [];   // Achsenstraßen (Rohdaten) – das eigentliche Netz entsteht in buildNetwork()
const vName = { [-425]: 'Krome Avenue', [-370]: 'Palm Avenue', 128: 'Biscayne Blvd', 272: 'Alton Road', 322: 'Collins Avenue', 374: 'Ocean Drive' };
// Kein perfektes Schachbrett: Einige Straßenstücke fehlen. So entstehen Großblöcke und T-Kreuzungen.
// Format: Achse, Lage der Straße, von, bis (immer von Kreuzung zu Kreuzung – keine Sackgassen für den Verkehr)
export const GAPS = [
  ['h', -200, -320, -250], ['h', 100, -320, -250], ['h', -200, 20, 80],   // Großblöcke in Coral Gables / Downtown-Süd
  ['v', -40, 100, 200], ['v', 20, 200, 330],                              // Großblöcke in Brickell
  ['h', 200, -180, -100],                                                 // Großblock in Coral Gables
  ['h', -200, 272, 322], ['h', 300, 272, 322], ['h', 100, 272, 322],      // große Hotelanlagen in Nice Beach
  ['h', -100, 322, 374],                                                  // langer Art-déco-Block am Ocean Drive
  ['h', -100, -425, -370], ['h', 200, -370, -320],                       // Gewerbe-Großblock Hialeah, Großblock Westchester
];
function addRoad(axis, c, a0, a1, extra) {
  let segs = [[a0, a1]];
  for (const [ax, gc, g0, g1] of GAPS) if (ax === axis && gc === c) segs = segs.flatMap(([s0, s1]) => (g1 <= s0 || g0 >= s1) ? [[s0, s1]] : [[s0, g0], [g1, s1]].filter(([u, v]) => v - u > 1));
  for (const [s0, s1] of segs) roads.push({ axis, c, a0: s0, a1: s1, ...extra });
}
for (const x of MV) addRoad('v', x, -330, 330, { name: vName[x] || 'Avenue' });
for (const z of MH) addRoad('h', z, -425, 128, { name: 'Street' });
for (const x of IV) addRoad('v', x, -ISL_Z, ISL_Z, { name: vName[x] });
for (const z of IH) addRoad('h', z, 272, 374, { name: 'Street' });
roads.push({ axis: 'h', c: -100, a0: 128, a1: 272, name: 'MacArthur Causeway', bridge: true });
roads.push({ axis: 'h', c: 200, a0: 128, a1: 272, name: 'Julia Tuttle Causeway', bridge: true });
roads.push({ axis: 'h', c: 0, a0: -598, a1: -425, name: 'Tamiami Trail', bridge: true });

export const bridges = roads.filter((r) => r.bridge);
export function roadRect(r, pad = 0) {   // nur noch für die geraden Brücken
  const h = ROAD_HALF + pad;
  return r.axis === 'v'
    ? { x0: r.c - h, x1: r.c + h, z0: r.a0 - h, z1: r.a1 + h }
    : { x0: r.a0 - h, x1: r.a1 + h, z0: r.c - h, z1: r.c + h };
}

// ================= Straßennetz v2: Linien → Graph =================
// Die Stadt ist kein reines Schachbrett: Coral Gables hat geschwungene Straßen (wie das Vorbild),
// die Landstraße am Everglades-Rand folgt dem Sumpf, der Dixie Highway schneidet schräg durch Little Havana,
// und in Coral Gables liegt ein Kreisverkehr mit Brunnen. Alles wird zu einem Graphen aus Knoten und Kanten verschnitten.
export const DIAG = [{ ax: -320, az: -120, bx: -180, bz: -330, half: 5, name: 'Dixie Highway' }];
const win = (v, a, b) => (v <= a || v >= b ? 0 : Math.sin(Math.PI * (v - a) / (b - a)));
const PROTECT = [
  { x0: -316, x1: -254, z0: 204, z1: 326 },   // Gärtnerei Verde
  { x0: -150, x1: -126, z0: 109.5, z1: 124 }, // Waffenladen
  { x0: -119, x1: -109, z0: 135, z1: 149 },   // Diner
  { x0: -228, x1: -206, z0: 9.5, z1: 21 },    // Havana Style
];
function protectF(x, z) {
  let f = 1;
  for (const r of PROTECT) { const d = Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1)); f = Math.min(f, Math.min(1, Math.max(0, (d - 10) / 22))); }
  return f * f * (3 - 2 * f);
}
export function bendAt(x, z) {
  let dx = 0, dz = 0;
  const w1 = win(x, -320, -100) * win(z, 0, 330);
  if (w1) { dx += w1 * 13 * Math.sin(z * 0.022 + 1.1); dz += w1 * 10 * Math.sin(x * 0.026 + 0.5); }
  const fx = Math.max(0, 1 - Math.abs(x + 425) / 45);
  if (fx) { const wz = z > 0 ? win(z, 18, 345) : win(z, -345, -18); dx -= fx * wz * (6 + 5 * Math.sin(z * 0.017)); }
  if (!dx && !dz) return [0, 0];
  const f = protectF(x, z); return [dx * f, dz * f];
}
export const RBT = (() => { const [dx, dz] = bendAt(-180, 100); return { x: -180 + dx, z: 100 + dz, R: 15, half: 5 }; })();

export const edges = [];      // {pts:[[x,z]…], half, name, bridge, ring, a, b, len}
export const segs = [];       // {ax,az,bx,bz,half,bridge,e}
export const junctions = [];  // Knoten mit ≥ 1 Kante (Enden/Verzweigungen), mit .edges
const SC = 32, segCells = new Map();
const sck = (i, j) => (i + 100) * 1000 + (j + 100);
const segD = (x, z, s) => { const vx = s.bx - s.ax, vz = s.bz - s.az, L2 = vx * vx + vz * vz || 1e-9; const t = Math.max(0, Math.min(1, ((x - s.ax) * vx + (z - s.az) * vz) / L2)); return Math.hypot(x - s.ax - vx * t, z - s.az - vz * t); };
function nearSegs(x, z, r, fn) {
  for (let i = Math.floor((x - r) / SC); i <= Math.floor((x + r) / SC); i++) for (let j = Math.floor((z - r) / SC); j <= Math.floor((z + r) / SC); j++) { const l = segCells.get(sck(i, j)); if (l) for (const s of l) fn(s); }
}
export function roadDist(x, z, includeBridges = true) {   // Abstand zur Fahrbahnkante (negativ = auf der Fahrbahn)
  let best = 1e9; nearSegs(x, z, 24, (s) => { if (!includeBridges && s.bridge) return; const d = segD(x, z, s) - s.half; if (d < best) best = d; }); return best;
}
export const onRoad = (x, z, pad = 0) => roadDist(x, z) < pad;
export const onDiag = onRoad;   // Abwärtskompatibilität
function roadHitsRect(r, pad) {
  let hit = false;
  nearSegs((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, Math.hypot(r.x1 - r.x0, r.z1 - r.z0) / 2 + 12, (s) => {
    if (hit) return; const m = s.half + pad, n = Math.max(1, Math.ceil(Math.hypot(s.bx - s.ax, s.bz - s.az) / 1.5));
    for (let k = 0; k <= n; k++) { const x = s.ax + (s.bx - s.ax) * k / n, z = s.az + (s.bz - s.az) * k / n; if (x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m) { hit = true; return; } }
  });
  return hit;
}
export function pointAlong(pts, s) {   // Punkt und Richtung im Abstand s vom Anfang
  let acc = 0;
  for (let k = 0; k < pts.length - 1; k++) {
    const [ax, az] = pts[k], [bx, bz] = pts[k + 1], L = Math.hypot(bx - ax, bz - az);
    if (acc + L >= s || k === pts.length - 2) { const t = L ? Math.max(0, Math.min(1, (s - acc) / L)) : 0; return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, dx: (bx - ax) / (L || 1), dz: (bz - az) / (L || 1) }; }
    acc += L;
  }
  return { x: pts[0][0], z: pts[0][1], dx: 1, dz: 0 };
}
const plen = (pts) => { let L = 0; for (let k = 0; k < pts.length - 1; k++) L += Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]); return L; };

function makeLines() {
  const L = [];
  const shape = (a, b) => {   // verdichten, verbiegen, gerade Stücke wieder ausdünnen
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)), raw = [];
    for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n, [dx, dz] = bendAt(x, z); raw.push([x + dx, z + dz]); }
    const out = [raw[0]];
    for (let k = 1; k < raw.length - 1; k++) {
      const p = out[out.length - 1], q = raw[k + 1], m = raw[k], vx = q[0] - p[0], vz = q[1] - p[1], Lq = Math.hypot(vx, vz) || 1;
      if (Math.abs((m[0] - p[0]) * vz - (m[1] - p[1]) * vx) / Lq > 0.04) out.push(m);
    }
    out.push(raw[raw.length - 1]); return out;
  };
  for (const r of roads) {
    const a = r.axis === 'v' ? [r.c, r.a0] : [r.a0, r.c], b = r.axis === 'v' ? [r.c, r.a1] : [r.a1, r.c];
    L.push({ pts: shape(a, b), half: ROAD_HALF, name: r.name, bridge: !!r.bridge });
  }
  for (const d of DIAG) L.push({ pts: shape([d.ax, d.az], [d.bx, d.bz]), half: d.half, name: d.name });
  // Kreisverkehr: Linien im Kreis kappen, Ring hinzufügen
  const C = RBT, out = [];
  for (const l of L) {
    let cur = [];
    const inside = (p) => Math.hypot(p[0] - C.x, p[1] - C.z) < C.R;
    for (let k = 0; k < l.pts.length; k++) {
      const p = l.pts[k];
      if (k > 0) {
        const q = l.pts[k - 1], vx = p[0] - q[0], vz = p[1] - q[1], fx = q[0] - C.x, fz = q[1] - C.z;
        const A = vx * vx + vz * vz, Bq = 2 * (fx * vx + fz * vz), Cq = fx * fx + fz * fz - C.R * C.R, D = Bq * Bq - 4 * A * Cq;
        if (D > 0) { for (const t of [(-Bq - Math.sqrt(D)) / (2 * A), (-Bq + Math.sqrt(D)) / (2 * A)].sort((u, v) => u - v)) if (t > 0 && t < 1) {
          const ip = [q[0] + vx * t, q[1] + vz * t];
          if (inside(q)) cur = [ip]; else { cur.push(ip); if (cur.length > 1) out.push({ ...l, pts: cur }); cur = []; }
        } }
      }
      if (!inside(p)) cur.push(p);
    }
    if (cur.length > 1) out.push({ ...l, pts: cur });
  }
  const ring = []; for (let k = 0; k <= 36; k++) { const a = k / 36 * Math.PI * 2; ring.push([C.x + Math.cos(a) * C.R, C.z + Math.sin(a) * C.R]); }
  out.push({ pts: ring, half: C.half, name: 'Fountain Circle', ring: true });
  return out;
}

export const nodes = new Map();
function buildNetwork() {
  const lines = makeLines();
  // Segmente aller Linien, grob gehasht
  const S = [], hash = new Map();
  lines.forEach((l, li) => { for (let k = 0; k < l.pts.length - 1; k++) { const s = { id: S.length, li, k, ax: l.pts[k][0], az: l.pts[k][1], bx: l.pts[k + 1][0], bz: l.pts[k + 1][1] }; S.push(s);
    for (let i = Math.floor(Math.min(s.ax, s.bx) / 40); i <= Math.floor(Math.max(s.ax, s.bx) / 40); i++) for (let j = Math.floor(Math.min(s.az, s.bz) / 40); j <= Math.floor(Math.max(s.az, s.bz) / 40); j++) { const key = i * 10000 + j; let a = hash.get(key); if (!a) hash.set(key, a = []); a.push(s); } } });
  const cuts = lines.map(() => []);
  const seen = new Set();
  for (const list of hash.values()) for (let x = 0; x < list.length; x++) for (let y = x + 1; y < list.length; y++) {
    const p = list[x], q = list[y]; if (p.li === q.li) continue;
    const key = p.id * 100000 + q.id; if (seen.has(key)) continue; seen.add(key);
    const rx = p.bx - p.ax, rz = p.bz - p.az, sx = q.bx - q.ax, sz = q.bz - q.az, den = rx * sz - rz * sx; if (Math.abs(den) < 1e-9) continue;
    const t = ((q.ax - p.ax) * sz - (q.az - p.az) * sx) / den, u = ((q.ax - p.ax) * rz - (q.az - p.az) * rx) / den, e = 1e-6;
    if (t >= -e && t <= 1 + e && u >= -e && u <= 1 + e) { cuts[p.li].push(p.k + Math.max(0, Math.min(1, t))); cuts[q.li].push(q.k + Math.max(0, Math.min(1, u))); }
  }
  // Linienenden, die knapp neben einer anderen Linie liegen (Kreisverkehr-Zufahrten), anschließen
  lines.forEach((l, li) => { for (const end of [0, l.pts.length - 1]) {
    const [x, z] = l.pts[end]; let best = null, bd = 1.2;
    for (const s of S) { if (s.li === li) continue; const d = segD(x, z, s); if (d < bd) { bd = d; best = s; } }
    if (best && bd > 1e-4) { const vx = best.bx - best.ax, vz = best.bz - best.az, t = Math.max(0, Math.min(1, ((x - best.ax) * vx + (z - best.az) * vz) / (vx * vx + vz * vz))); cuts[best.li].push(best.k + t); l.pts[end] = [best.ax + vx * t, best.az + vz * t]; cuts[li].push(end === 0 ? 0 : l.pts.length - 1); }
  } });
  // Knoten zusammenführen
  const J = [];
  const jAt = (x, z) => { for (const j of J) if (Math.abs(j.x - x) < 0.6 && Math.abs(j.z - z) < 0.6) return j; const j = { x, z, edges: [] }; J.push(j); return j; };
  const at = (l, par) => { const k = Math.min(l.pts.length - 2, Math.floor(par)), t = par - k; return [l.pts[k][0] + (l.pts[k + 1][0] - l.pts[k][0]) * t, l.pts[k][1] + (l.pts[k + 1][1] - l.pts[k][1]) * t]; };
  lines.forEach((l, li) => {
    const ps = [0, l.pts.length - 1, ...cuts[li]].sort((a, b) => a - b), uniq = [];
    for (const v of ps) if (!uniq.length || Math.hypot(...[0, 1].map((i) => at(l, v)[i] - at(l, uniq[uniq.length - 1])[i])) > 0.5) uniq.push(v);
    for (let k = 0; k < uniq.length - 1; k++) {
      const p0 = uniq[k], p1 = uniq[k + 1], pts = [at(l, p0)];
      for (let m = Math.floor(p0) + 1; m <= Math.ceil(p1) - 1; m++) if (m > p0 + 1e-6 && m < p1 - 1e-6) pts.push(l.pts[m]);
      pts.push(at(l, p1));
      const ja = jAt(...pts[0]), jb = jAt(...pts[pts.length - 1]);
      pts[0] = [ja.x, ja.z]; pts[pts.length - 1] = [jb.x, jb.z];
      if (ja === jb && pts.length < 3) continue;
      const e = { pts, half: l.half, name: l.name, bridge: l.bridge, ring: l.ring, a: ja, b: jb, len: plen(pts) };
      edges.push(e); ja.edges.push({ e, end: 0 }); jb.edges.push({ e, end: 1 });
    }
  });
  for (const j of J) if (j.edges.length) junctions.push(j);
  // Segmente für Abstandsabfragen
  for (const e of edges) for (let k = 0; k < e.pts.length - 1; k++) {
    const s = { ax: e.pts[k][0], az: e.pts[k][1], bx: e.pts[k + 1][0], bz: e.pts[k + 1][1], half: e.half, bridge: e.bridge, e };
    segs.push(s);
    const r = s.half + 4;
    for (let i = Math.floor((Math.min(s.ax, s.bx) - r) / SC); i <= Math.floor((Math.max(s.ax, s.bx) + r) / SC); i++) for (let j = Math.floor((Math.min(s.az, s.bz) - r) / SC); j <= Math.floor((Math.max(s.az, s.bz) + r) / SC); j++) { const key = sck(i, j); let a = segCells.get(key); if (!a) segCells.set(key, a = []); a.push(s); }
  }
  // Verkehrsgraph: Kreuzungen + Stützpunkte entlang der Kurven (alle ≥ 6 m)
  const nodeAt = (x, z) => { const k = Math.round(x * 2) / 2 + ',' + Math.round(z * 2) / 2; let n = nodes.get(k); if (!n) nodes.set(k, n = { x, z, nb: [] }); return n; };
  const link = (a, b) => { if (a !== b && !a.nb.includes(b)) { a.nb.push(b); b.nb.push(a); } };
  for (const e of edges) {
    let prev = nodeAt(e.a.x, e.a.z), acc = 0, lastX = e.a.x, lastZ = e.a.z;
    for (let k = 1; k < e.pts.length - 1; k++) { acc += Math.hypot(e.pts[k][0] - lastX, e.pts[k][1] - lastZ); lastX = e.pts[k][0]; lastZ = e.pts[k][1]; if (acc >= 6) { const n = nodeAt(lastX, lastZ); link(prev, n); prev = n; acc = 0; } }
    link(prev, nodeAt(e.b.x, e.b.z));
  }
}
function rasterRoads() {
  for (const s of segs) {
    const m = s.half + 3, x0 = Math.floor(Math.min(s.ax, s.bx) - m), x1 = Math.ceil(Math.max(s.ax, s.bx) + m), z0 = Math.floor(Math.min(s.az, s.bz) - m), z1 = Math.ceil(Math.max(s.az, s.bz) + m);
    for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) {
      const i = x - WX0, j = z - WZ0; if (i < 0 || j < 0 || i >= WW || j >= WH) continue;
      const k = i + j * WW, d = segD(x + 0.5, z + 0.5, s);
      if (d < s.half) grid[k] = T.ROAD;
      else if (d < s.half + 3 && grid[k] !== T.ROAD && !isWater(baseGrid[k]) && !s.bridge) grid[k] = T.URBAN;
    }
  }
  // Brunneninsel im Kreisverkehr
  for (let z = Math.floor(RBT.z - 8); z < RBT.z + 8; z++) for (let x = Math.floor(RBT.x - 8); x < RBT.x + 8; x++) if (Math.hypot(x + 0.5 - RBT.x, z + 0.5 - RBT.z) < 7.5) grid[(x - WX0) + (z - WZ0) * WW] = T.GRASS;
}

// ---------- Besondere Orte ----------
export const RANGER = { x: -560, z: -24 };
export const STAR = { x: 196, z: 40, r: 26 };
export const LIGHTHOUSE = { x: 392, z: 372 };
export const docks = [
  { x0: -563, x1: -557, z0: -72, z1: -50 },           // Everglades Airboat-Steg
  { x0: 139, x1: 168, z0: -42, z1: -39 },             // Bayside Marina Steg 1
  { x0: 139, x1: 168, z0: -22, z1: -19 },             // Bayside Marina Steg 2
  { x0: 232, x1: 257, z0: 58, z1: 61 },               // Steg Miami Beach (Westufer)
  { x0: 216, x1: 236, z0: 38, z1: 41 },               // Steg Star Island
];

function baseTerrain(x, z) {
  // Ranger-Station: trockene Insel mit Wasserring
  const rd = Math.hypot(x - RANGER.x, z - RANGER.z);
  if (rd < 30) return T.HAMMOCK;
  if (rd < 52 && z < RANGER.z + 10) return T.SHALLOW;

  const n1 = fbm(x * 0.018 + 31.7, z * 0.018 - 12.3);
  const coast = 434 + (n1 - 0.5) * 16;
  if (x > coast) return T.DEEP;
  if (x > 397 + (n1 - 0.5) * 6) return T.SAND;
  const islW = 254 + (fbm(x * 0.03 + 5, z * 0.03 + 9) - 0.5) * 12;
  if (x > islW) return T.GRASS;
  const mainE = 142 + (fbm(x * 0.04 + 3, z * 0.04) - 0.5) * 8;
  if (x > mainE) {
    if (Math.hypot(x - STAR.x, z - STAR.z) < STAR.r + (n1 - 0.5) * 4) return T.GRASS;
    return T.DEEP;
  }
  const edge = -452 + (fbm(z * 0.012 + 70, 7.7) - 0.5) * 36;   // Sumpf verkleinert: Westchester und Hialeah liegen jetzt auf trockenem Land
  if (x < edge) {
    const m = fbm(x * 0.022 + 100, z * 0.022 - 40);
    const blend = Math.min(1, (edge - x) / 45);
    const mm = m - (1 - blend) * 0.15;
    if (mm > 0.53) return T.SHALLOW;
    if (mm > 0.38) return T.MARSH;
    return T.HAMMOCK;
  }
  return T.GRASS;
}

// ---------- Terrain-Raster (1 Zelle = 1 m) ----------
export const grid = new Uint8Array(WW * WH);
export const baseGrid = new Uint8Array(WW * WH);
export function terrainAt(x, z) {
  if (z < -1500) return T.URBAN;            // Innenräume liegen weit außerhalb der Stadt
  const i = Math.floor(x - WX0), j = Math.floor(z - WZ0);
  if (i < 0 || j < 0 || i >= WW || j >= WH) return T.DEEP;
  return grid[i + j * WW];
}
function fillGrid(r, type, onlyLand = false) {
  const i0 = Math.max(0, Math.floor(r.x0 - WX0)), i1 = Math.min(WW, Math.ceil(r.x1 - WX0));
  const j0 = Math.max(0, Math.floor(r.z0 - WZ0)), j1 = Math.min(WH, Math.ceil(r.z1 - WZ0));
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
    const k = i + j * WW;
    if (onlyLand && (isWater(baseGrid[k]))) continue;
    grid[k] = type;
  }
}

// ---------- Kollision (räumliches Hash-Gitter) ----------
const CS = 16;
const cells = new Map();
const ck = (ci, cj) => (ci + 200) * 1000 + (cj + 200);
export const obstacles = [];
function addToCells(o, x0, x1, z0, z1) {
  for (let ci = Math.floor(x0 / CS); ci <= Math.floor(x1 / CS); ci++)
    for (let cj = Math.floor(z0 / CS); cj <= Math.floor(z1 / CS); cj++) {
      const k = ck(ci, cj);
      let l = cells.get(k); if (!l) cells.set(k, l = []);
      l.push(o);
    }
}
let collector = null;
export function setCollector(arr) { collector = arr; }   // sammelt Hindernisse (für Innenräume, die wieder abgebaut werden)
export function addBox(x0, x1, z0, z1, h = 100, tag) {
  const o = { b: 1, x0, x1, z0, z1, h, tag }; obstacles.push(o); if (collector) collector.push(o);
  addToCells(o, x0, x1, z0, z1); return o;
}
export function addCirc(x, z, r, h = 100) {
  const o = { b: 0, x, z, r, h }; obstacles.push(o); if (collector) collector.push(o);
  addToCells(o, x - r, x + r, z - r, z + r); return o;
}
let stamp = 1;
export function nearObstacles(x, z, r, fn) {
  stamp++;
  for (let ci = Math.floor((x - r) / CS); ci <= Math.floor((x + r) / CS); ci++)
    for (let cj = Math.floor((z - r) / CS); cj <= Math.floor((z + r) / CS); cj++) {
      const l = cells.get(ck(ci, cj)); if (!l) continue;
      for (const o of l) { if (o._s === stamp || o.dead) continue; o._s = stamp; fn(o); }
    }
}
// Schiebt einen Kreis aus allen Hindernissen heraus. Gibt Normale der letzten Kollision zurück.
const res = { x: 0, z: 0, hit: false, nx: 0, nz: 0 };
export function resolveCircle(x, z, r, y = 0) {
  res.x = x; res.z = z; res.hit = false; res.nx = 0; res.nz = 0;
  nearObstacles(x, z, r + 1, (o) => {
    if (y > o.h) return;
    if (o.b) {
      const cx = Math.max(o.x0, Math.min(res.x, o.x1)), cz = Math.max(o.z0, Math.min(res.z, o.z1));
      let dx = res.x - cx, dz = res.z - cz; const d2 = dx * dx + dz * dz;
      if (d2 >= r * r) return;
      if (d2 > 1e-6) {
        const d = Math.sqrt(d2); dx /= d; dz /= d;
        res.x = cx + dx * r; res.z = cz + dz * r; res.nx = dx; res.nz = dz;
      } else { // Mittelpunkt im Kasten: kürzester Weg raus
        const pl = res.x - o.x0, pr = o.x1 - res.x, pt = res.z - o.z0, pb = o.z1 - res.z;
        const m = Math.min(pl, pr, pt, pb);
        if (m === pl) { res.x = o.x0 - r; res.nx = -1; res.nz = 0; }
        else if (m === pr) { res.x = o.x1 + r; res.nx = 1; res.nz = 0; }
        else if (m === pt) { res.z = o.z0 - r; res.nx = 0; res.nz = -1; }
        else { res.z = o.z1 + r; res.nx = 0; res.nz = 1; }
      }
      res.hit = true;
    } else {
      let dx = res.x - o.x, dz = res.z - o.z; const d = Math.hypot(dx, dz), rr = r + o.r;
      if (d >= rr) return;
      if (d < 1e-6) { dx = 1; dz = 0; } else { dx /= d; dz /= d; }
      res.x = o.x + dx * rr; res.z = o.z + dz * rr; res.nx = dx; res.nz = dz; res.hit = true;
    }
  });
  return res;
}
export function pointInBuilding(x, y, z) {
  let inside = false;
  nearObstacles(x, z, 0.5, (o) => {
    if (inside || !o.b || o.tag !== 'bld' || y > o.h) return;
    if (x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1) inside = true;
  });
  return inside;
}

// ---------- Gebäude ----------
export const buildings = [];   // {x0,x1,z0,z1,h,color,kind,roof?}
export const pools = [];
export const parks = [];
export const plazas = [];
export const parking = [];
const PAL = {
  tower: ['#9fb8c8', '#c9d3da', '#7f9db3', '#e2e6ea', '#6c8aa3', '#b8c9c0', '#d8cfc0', '#8fa7a0'],
  house: ['#fff3d6', '#ffe0c2', '#fdf6e9', '#f6e7a8', '#e9f4f0', '#ffd9d0', '#e7e1f7'],
  roof: ['#c8643c', '#b5562f', '#d07a4a', '#a9503a'],
  hotel: ['#f7f4ee', '#eef6f6', '#fbefe3', '#e5f1f7', '#f2e9da'],
  deco: ['#ffb3c7', '#9fe3d8', '#ffe29a', '#c7b3ff', '#a8d8ff', '#ffcf9e', '#b9f0b4', '#ffffff'],
  neon: ['#ff2fa0', '#00e5ff', '#b6ff3b', '#ff8a00', '#ff3b3b', '#c04bff'],
};
export { PAL };

// ---------- Besondere Orte für Missionen & Wirtschaft ----------
export const SPOTS = {
  party: { x0: -212, x1: -200, z0: -62, z1: -50 },           // Haus von Jenny & Ricky (Little Havana)
  lopez: { x0: -212, x1: -200, z0: -40, z1: -28 },           // Haus der Nachbarin
  yard: { x0: -200, x1: -189, z0: -68, z1: -46 },
  office: { x0: -32, x1: -12, z0: 13, z1: 31 },              // Kinder- & Familienhilfe (Downtown)
  dealerLot: { x0: -150, x1: -106, z0: -94, z1: -55 },       // Ricos Autohandel
  dealerShop: { x0: -134, x1: -112, z0: -93, z1: -83 },
  sell: { x: -126, z: -68 },
  // Autohaus „Nice City Motors“ (Brickell)
  motors: { x0: 36, x1: 74, z0: 108, z1: 120 }, motorsLot: { x0: 26, x1: 74, z0: 120, z1: 160 }, motorsBuy: { x: 55, z: 127 },
  // Kleidungsläden
  police: { b: { x0: -92, x1: -64, z0: 62, z1: 78 }, respawn: { x: -78, z: 86 } },   // Polizeiwache (Downtown)
  apartment: { b: { x0: 332, x1: 364, z0: -92, z1: -72 }, door: { x: 366.4, z: -82 } },  // eigene Wohnung (Palm Apartments)
  furniture: { b: { x0: -168, x1: -146, z0: -24, z1: -9.5 }, door: { x: -157, z: -7.5 } },
  weapons: { b: { x0: -150, x1: -126, z0: 109.5, z1: 124 }, door: { x: -138, z: 107.5 } },
  akw: { dome: { x: 0, z: 376, r: 11 }, tower: { x: 44, z: 374, r: 13 }, hall: { x0: -44, x1: -18, z0: 362, z1: 386 } },   // Kernkraftwerk Turkey Bay (fiktiv)
  craft: { b: { x0: 342, x1: 362, z0: -54, z1: -40 }, door: { x: 364.6, z: -47 }, van: { x: 354, z: -33 } },   // Handwerker Hammer & Söhne
  hideout: { b: { x0: -32, x1: -4, z0: 211, z1: 232 }, boss: { x: -18, z: 208.6 } },      // Versteck von Mastermind
  villa: { door: { x: 206.5, z: 40 } },
  jennyDoor: { x: -197.4, z: -58.8 },
  // Mendel-Reihe: Gärtnerei Verde (Coral Gables, am Rand der Everglades)
  farm: { lot: { x0: -316, x1: -254, z0: 204, z1: 326 }, house: { x0: -300, x1: -280, z0: 211, z1: 226 }, shed: { x0: -268, x1: -261, z0: 212, z1: 219 },
    verde: { x: -290, z: 208.2 }, book: { x: -277.5, z: 208.4 }, can: { x: -264.5, z: 210.6 }, fuse: { x: -290, z: 236 },
    fields: [{ x: -305, z: 250 }, { x: -290, z: 250 }, { x: -275, z: 250 }, { x: -305, z: 274 }, { x: -290, z: 274 }] },
  // Genetik-Reihe
  uni: { b: { x0: 36, x1: 72, z0: -296, z1: -272 }, door: { x: 54, z: -270 } },          // Nice City University, Biologie
  depot: { b: { x0: 90, x1: 118, z0: 236, z1: 262 }, door: { x: 104, z: 264 } },          // Lagerhalle am Hafen
  biolab: { b: { x0: -496, x1: -460, z0: -214, z1: -188 }, door: { x: -478, z: -186 } },  // getarntes Labor in den Everglades
  bayProbe: { x: 196, z: -140 },
  shops: [
    { id: 'beach', name: 'Ocean Threads', x: 383.6, z: -35, b: { x0: 386, x1: 392, z0: -40, z1: -30 }, face: [-1, 0], color: '#ff9ec7' },
    { id: 'havana', name: 'Havana Style', x: -217, z: 7.5, b: { x0: -228, x1: -206, z0: 9.5, z1: 21 }, face: [0, -1], color: '#f2c14e' },
    { id: 'downtown', name: 'Downtown Fashion', x: -78, z: -107.5, b: { x0: -90, x1: -66, z0: -122, z1: -109.5 }, face: [0, 1], color: '#cfd8dc' },
  ],
};
const RESERVED = [{ x0: -246, x1: -186, z0: -78, z1: -20 }, { x0: -36, x1: -6, z0: 6, z1: 36 }, { x0: -152, x1: -104, z0: -96, z1: -53 },
  { x0: 24, x1: 76, z0: 104, z1: 162 }, { x0: -232, x1: -202, z0: 6, z1: 26 }, { x0: -94, x1: -62, z0: -126, z1: -106 }, { x0: -96, x1: -58, z0: 58, z1: 96 },
  { x0: 32, x1: 76, z0: -300, z1: -268 }, { x0: -318, x1: -252, z0: 204, z1: 328 }, { x0: 87, x1: 122, z0: 232, z1: 266 }, { x0: 328, x1: 368, z0: -94, z1: -68 }, { x0: 328, x1: 368, z0: -60, z1: -26 }, { x0: -172, x1: -142, z0: -28, z1: -6 }, { x0: -154, x1: -122, z0: 106, z1: 128 }, { x0: -36, x1: 0, z0: 206, z1: 236 },
  // Treffpunkte (Café, Bar, Spielhalle, Diner) und Bibliothek – eigene Gebäude, dort keine Zufallsbauten
  { x0: -243, x1: -227, z0: -135, z1: -117 }, { x0: 26, x1: 44, z0: -61, z1: -39 }, { x0: 279, x1: 297, z0: -123, z1: -107 }, { x0: -121, x1: -105, z0: 133, z1: 151 }, { x0: -87, x1: -48, z0: -43, z1: -17 }];
const overlaps = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;
// Feste Missions-Startpunkte und Schauplätze bleiben frei (keine Gebäude darauf)
// Genetik-Kurs: Auftraggeber (g) und Schauplätze (s) – feste Startpunkte
export const KURS = {
  dna: { g: [28.5, -140], s: [[12.2, -59], [-47.8, -169.2]] },
  rep: { g: [-133.1, -191.6], s: [[72.1, 40.6], [-172.5, 157.4]] },
  zell: { g: [314.2, 50.8], s: [[366.1, 120.7], [40, 192]] },
  epi: { g: [-108, -260], s: [[72.1, 250.6], [71.7, -264.6]] },
  rnai: { g: [-241.6, 303.1], s: [[-188, 250], [12.2, -278.9]] },
  klon: { g: [115.6, 7.8], s: [[120, -110], [314.1, -249.4]] },
  // Neurobiologie
  nreiz: { g: [330, 150], s: [[280, 250], [366.2, -191.5]] },
  nzelle: { g: [-48.4, -253.1], s: [[-108.4, 243.1], [100.7, -192.1]] },
  nsyn: { g: [299.2, -107.8], s: [[330, -308], [-91.9, 131.5]] },
  nsucht: { g: [366.2, 241.1], s: [[314.2, 330.8], [12.2, 60.8]] },
  nhirn: { g: [120.1, -179.3], s: [[-258, 60], [50.7, 7.9]] },
  // Immunbiologie
  ierreger: { g: [-196.9, -108.4], s: [[-150, 322], [120, 300]] },
  iabwehr: { g: [59.3, -107.9], s: [[72.2, -159], [88, -140]] },
  iimpf: { g: [120.2, 61.1], s: [[120.1, 120.7], [-312.6, -36.6]] },
  iallerg: { g: [-47.8, 300.8], s: [[-32, -20], [300.7, 7.9]] },
  // Gentechnik & Forensik
  fpcr: { g: [-19, 107.8], s: [[-171.6, -271.6], [71.6, 303.1]] },
  fgel: { g: [280, -50], s: [[350.7, 307.9], [-242, 240]] },
  ffinger: { g: [-62.2, -207.8], s: [[303, 192.2], [-108, 60]] },
  fcrispr: { g: [100.7, 207.9], s: [[-258, -260], [366.2, 61.1]] },
  fethik: { g: [28, -230], s: [[279.8, -149], [-187.3, -267.3]] },
  // Physik · Radioaktivität & Kernenergie
  rkern: { g: [99.5, 322], s: [[-32, -300], [120.1, -149.3]] },
  rschutz: { g: [-32, -60], s: [[-257.7, -148.8], [-312.6, 123.4]] },
  rhwz: { g: [-108.1, 208.5], s: [[19.9, 322.2], [280, -330]] },
  rakw: { g: [6, 343], s: [[-30, 355], [0, 360]] },
  rbombe: { g: [88.6, 7.8], s: [[-92, 320], [329.9, -358.5]] },
  rfus: { g: [-33, -130], s: [[-91.8, 159.2], [350, -292]] },
  rend: { g: [-120.3, -208], s: [[-440, -60], [280, 330]] },
  // Biologie · Stoffwechsel
  swenz: { g: [-203.1, 115.9], s: [[-60.6, 192.1], [120.1, 250.7]] },
  sfoto: { g: [-218.4, 321.6], s: [[-171.7, -305.8], [-107.3, -237.3]] },
  satmung: { g: [-8.3, -108.3], s: [[111.8, -322.2], [-293.1, -108.4]] },
  smuskel: { g: [280, 10], s: [[314.1, 272.4], [366, -250]] },
  // Physik · Energieversorgung
  eind: { g: [-189, 69], s: [[-258, -48], [-90, 36]] },
  egen: { g: [138, 21], s: [[-444, 145], [-147, 90]] },
  etrafo: { g: [72, -186], s: [[-171, -246], [264, -261]] },
  enetz: { g: [264, 78], s: [[-66, 321], [138, -330]] },
  ekraft: { g: [-108, -297], s: [[339, 210], [-288, 192]] },
  // Physik · Informationsübertragung
  dwelle: { g: [-167.7, 45.8], s: [[-259.3, -322.1], [120.1, 90.7]] },
  dfunk: { g: [314.2, 121], s: [[311.8, -292.2], [280, -200]] },
  ddigital: { g: [-32, 60], s: [[-30.7, 322.1], [27.9, -164.5]] },
  dglas: { g: [-173, 230], s: [[-235.1, -107.8], [-107.8, 92.1]] },
  dnetz: { g: [347.1, -192.2], s: [[88.2, -246.2], [280.2, -70]] },
  // Biologie · Ökologie
  onetz: { g: [-258, 40], s: [[-440, 20], [-441, 180]] },
  omangrove: { g: [366, 180], s: [[330, 308.9], [279.8, 277]] },
  oklima: { g: [-80.8, -207.9], s: [[30.7, -322.1], [119.7, -207.8]] },
  ostoff: { g: [280.3, -90.4], s: [[-443, -250], [-188.3, -170.4]] },
  // Biologie · Evolution
  evsel: { g: [-31.8, -84.8], s: [[-312.8, 97.9], [-229, 191.7]] },
  evart: { g: [330, 28.9], s: [[-108.4, 301.7], [118.9, 191]] },
  evbeleg: { g: [72.1, 127.3], s: [[-257.9, -299.3], [280.2, -350]] },
  evmensch: { g: [-171.7, -119], s: [[-89.3, -322.1], [314.2, -209]] },
  // Biologie · Hormone
  hstress: { g: [280, 150], s: [[-199.3, 7.9], [72, -300]] },
  hzucker: { g: [-259.6, 102.5], s: [[314.2, 250.8], [28.2, 25.7]] },
  hdiab: { g: [120.1, -299.3], s: [[-312, -200], [-47.8, 251.1]] },
  hdoping: { g: [330.1, -119.2], s: [[366.1, 330.7], [-171.6, -47.5]] },
};
const SIGHT_PTS = [[388, 70], [-132, 7.6], [-172.4, -150], [135.6, -12], [404, 170], [86.4, 150]];
// frühere Lage der Punkte (auf der Fahrbahn) – bleibt reserviert, damit die Stadtgenerierung gleich bleibt
const LEGACY_PTS = [[26.5,  -140.0],  [14.5,  -60.0],  [-46.0,  -170.0],  [73.5,  40.0],  [316.0,  50.0],  [369.5,  120.0],  [40.0,  194.5],  [73.5,  250.0],  [15.0,  -280.0],  [114.3,  4.6],  [123.5,  -106.5],  [315.5,  -250.0],  [327.0,  150.0],  [277.5,  250.0],  [367.7,  -195.2],  [100.0,  -195.5],  [300.0,  -106.0],  [330.0,  -304.5],  [369.0,  240.0],  [316.0,  330.0],  [14.0,  60.0],  [123.5,  -180.0],  [50.0,  4.5],  [60.0,  -104.5],  [74.5,  -160.0],  [86.5,  -140.0],  [123.0,  60.0],  [123.5,  120.0],  [-46.0,  300.0],  [-35.5,  -20.0],  [300.0,  4.5],  [-20.0,  105.5],  [278.0,  -50.0],  [350.0,  304.5],  [-245.5,  240.0],  [-60.0,  -204.5],  [303.8,  194.0],  [100.0,  204.5],  [369.0,  60.0],  [24.5,  -230.0],  [278.3,  -149.0],  [100.9,  323.4],  [-34.0,  -300.0],  [123.5,  -150.0],  [-35.5,  -60.0],  [21.0,  323.9],  [276.5,  -330.0],  [88.0,  4.9],  [-95.5,  320.0],  [327.4,  -358.5],  [-94.3,  159.2],  [-119.2,  -206.3],  [276.5,  330.0],  [-60.0,  193.5],  [123.5,  250.0],  [111.8,  -325.2],  [276.5,  10.0],  [317.5,  271.7],  [369.5,  -250.0],  [-260.0,  -325.5],  [123.5,  90.0],  [316.5,  120.0],  [311.8,  -295.2],  [276.5,  -200.0],  [-35.5,  60.0],  [-30.0,  325.5],  [24.9,  -164.5],  [-234.0,  -105.0],  [-106.7,  94.9],  [346.0,  -195.0],  [86.2,  -246.2],  [277.2,  -70.0],  [-315.5,  20.0],  [-313.5,  180.0],  [369.5,  180.0],  [327.0,  308.9],  [276.8,  277.0],  [-80.3,  -205.4],  [30.0,  -325.5],  [121.6,  -204.9],  [276.6,  -92.9],  [-315.5,  -250.0],  [-35.3,  -84.8],  [327.0,  28.9],  [121.7,  195.2],  [73.8,  126.2],  [-254.5,  -300.0],  [277.2,  -350.0],  [-90.0,  -325.5],  [316.5,  -210.0],  [276.5,  150.0],  [-200.0,  4.5],  [-256.5,  100.0],  [316.0,  250.0],  [24.7,  25.7],  [123.5,  -300.0],  [-45.0,  250.0],  [327.1,  -119.2],  [369.5,  330.0]];
export const KEEP = [...Object.values(KURS).flatMap((k) => [k.g, ...k.s]), ...SIGHT_PTS];
export const KEEP_GEN = [...KEEP, ...LEGACY_PTS];
// Neue Akten (Mechanik, Elektrizität, Körper): Punkte liegen auf freien Gehwegen der bestehenden Stadt.
// Sie fließen bewusst NICHT in KEEP_GEN ein – sonst würde sich die Bebauung verschieben.
const KURS_NEW = {
  mgesch: { g: [-320, -337], s: [[-68, 8], [-323, 338]] },
  mbrems: { g: [-116, 338], s: [[-377, -16], [46, 338]] },
  mkraft: { g: [136, -82], s: [[-152, -337], [-377, -79]] },
  mdruck: { g: [382, 368], s: [[355, 92], [-47, 221]] },
  ekreis: { g: [-242, 8], s: [[88, 68], [-362, 53]] },
  eohm: { g: [-107, -175], s: [[-377, -247], [13, -193]] },
  eschalt: { g: [382, -370], s: [[367, -139], [265, -19]] },
  eleist: { g: [-410, 323], s: [[-410, -337], [-35, -337]] },
  kverd: { g: [85, -337], s: [[-242, -211], [28, 152]] },
  katem: { g: [-410, 107], s: [[382, 215], [-257, 266]] },
  kherz: { g: [136, 218], s: [[-362, 215], [-173, -82]] },
  kblut: { g: [-377, -142], s: [[-200, 170], [136, -235]] },
  // Runde 2: Optik, Schall & Wärme, Sinne
  olicht: { g: [7, -7], s: [[-173, -16], [-362, 245]] },
  ospiegel: { g: [361, -7], s: [[265, 110], [-92, 275]] },
  obrech: { g: [-107, 8], s: [[-32, -208], [-377, -277]] },
  olinse: { g: [13, 107], s: [[73, -217], [-182, 194]] },
  aschall: { g: [-329, -7], s: [[-377, -109], [-350, 323]] },
  afreq: { g: [-107, -109], s: [[265, -118], [136, -265]] },
  atemp: { g: [73, 158], s: [[-344, -193], [-242, -175]] },
  adaemm: { g: [265, 38], s: [[382, 149], [-251, 137]] },
  sauge: { g: [-164, 119], s: [[-164, -193], [136, -52]] },
  sseh: { g: [-344, 92], s: [[-242, -76], [136, 326]] },
  sohr: { g: [367, -79], s: [[382, -220], [265, 182]] },
  shaut: { g: [73, -31], s: [[-362, 161], [-350, -337]] },
  // Runde 3: Zellbiologie
  zmikro: { g: [-92, -136], s: [[-242, -22], [73, 188]] },
  zorgan: { g: [-293, 338], s: [[-410, -193], [4, -337]] },
  zmembran: { g: [382, 305], s: [[265, -304], [-269, 161]] },
  zosmose: { g: [-410, 8], s: [[-290, -337], [382, -31]] },
  // Runde 4: Stationen des Lebens
  lniere: { g: [88, -91], s: [[-92, -52], [121, 152]] },
  lhandel: { g: [-377, 134], s: [[-377, -46], [-275, -175]] },
  ltod: { g: [382, -340], s: [[-233, -337], [331, -7]] },
  lspende: { g: [-272, 8], s: [[-263, 338], [382, 275]] },
  // Mechanik: Kraftwandler
  kwfeder: { g: [-188, -337], s: [[-311, -76], [-32, 38]] },
  kwhebel: { g: [88, -280], s: [[-386, -337], [-410, 191]] },
  kwrolle: { g: [367, 17], s: [[382, -286], [136, 176]] },
  kwenergie: { g: [-50, 338], s: [[331, 350], [-212, 218]] },
  // Haus- und Nutztiere
  thund: { g: [-392, 209], s: [[-311, -313], [10, 209]] },
  trind: { g: [265, -370], s: [[-59, -337], [331, -31]] },
  thuhn: { g: [265, 311], s: [[-47, -40], [-200, 338]] },
  // Humangenetik
  hgstamm: { g: [-389, 92], s: [[382, -172], [73, -55]] },
  hgkaryo: { g: [79, 338], s: [[-209, -322], [-128, 107]] },
  hgerb: { g: [-236, 338], s: [[334, 107], [-149, -109]] },
  hgmuko: { g: [61, -337], s: [[-377, -166], [100, 107]] },
  // Bewegungsapparat
  bskel: { g: [-386, -193], s: [[28, -298], [136, 281]] },
  bgelenk: { g: [382, 101], s: [[-128, -7], [-329, 143]] },
  bmuskel: { g: [331, -268], s: [[136, -28], [-170, 308]] },
  // Biomoleküle
  bmkh: { g: [-386, 8], s: [[-47, -229], [-311, 317]] },
  bmfett: { g: [382, -118], s: [[-377, -313], [-86, 107]] },
  bmprot: { g: [289, -307], s: [[136, -130], [88, 284]] },
  bmglyk: { g: [-215, -91], s: [[-212, -271], [-239, 77]] },
  // Druck & Fliegen
  dluft: { g: [-377, -223], s: [[28, -259], [88, 230]] },
  dhydro: { g: [382, -55], s: [[-329, 53], [-173, -145]] },
  dfall: { g: [-167, 284], s: [[265, -235], [-377, 314]] },
  dflug: { g: [-47, 80], s: [[-209, -298], [-197, 140]] },
  // Wetter, Erde & Weltall
  wjahr: { g: [-377, 32], s: [[58, 209], [-149, 8]] },
  wwetter: { g: [331, -157], s: [[-329, -289], [-107, 182]] },
  wsturm: { g: [-257, -124], s: [[-173, -220], [-62, -91]] },
  wvulkan: { g: [-8, -208], s: [[-236, 113], [-362, 185]] },
  wmond: { g: [-329, 299], s: [[331, -55], [-53, 107]] },
  // Elektronik & Codes
  ediode: { g: [28, 128], s: [[-35, 191], [13, -121]] },
  etrans: { g: [-182, 98], s: [[-311, 170], [-353, -7]] },
  emorse: { g: [313, -178], s: [[331, -94], [256, -91]] },
  espeaker: { g: [-221, -7], s: [[-263, -91], [-311, 71]] },
  // Erwachsenwerden
  epub: { g: [-5, 323], s: [[13, 170], [-47, 278]] },
  ezyklus: { g: [-185, 32], s: [[-311, 29], [-251, 176]] },
  everhuet: { g: [382, 77], s: [[265, -181], [136, 44]] },
  // Ergänzungskapitel
  iresist: { g: [-47, -112], s: [[-14, -322], [-50, -7]] },
  evsynth: { g: [-332, -109], s: [[-329, -172], [-362, 14]] },
  owald: { g: [-362, 296], s: [[-329, 209], [-311, 266]] },
  scalvin: { g: [-188, -193], s: [[-257, -193], [-236, -235]] },
  ateilchen: { g: [136, -4], s: [[115, 338], [-377, 71]] },
  emagnet: { g: [-311, -232], s: [[-242, -283], [-134, -322]] },
  // Runde 5: Pflanzen & Blüten
  pbau: { g: [-302, 8], s: [[-176, 338], [28, -31]] },
  pbluete: { g: [382, 35], s: [[265, 212], [382, -310]] },
  pbestaeub: { g: [-383, 338], s: [[-420, -262], [-218, -193]] },
  psamen: { g: [-116, -337], s: [[-92, -19], [265, 368]] },
};
const NEW_PTS = Object.values(KURS_NEW).flatMap((k) => [k.g, ...k.s]);
Object.assign(KURS, KURS_NEW); KEEP.push(...NEW_PTS);
// Standorte fester Story-Figuren: hier keine Bäume, Laternen oder Straßenmöbel
export const NPC_PTS = [[-194, -42.6], [-198.4, -56], [-192.3, -57.4], [-18.5, 10.4], [-116.5, -72], [RANGER.x + 3, RANGER.z + 6], [-18, 208.6], [-290, 208.2], [-72, 85], [-258, 210], [56.2, -268.8], [54, -270]];
const DOOR_PTS = [[-240.6, -126], [28.4, -50], [288, -109.4], [-107.4, 142], [-50.2, -30]];
function spotPts() { const out = []; const walk = (o) => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(walk); if (typeof o.x === 'number' && typeof o.z === 'number' && o.x0 === undefined) out.push([o.x, o.z]); for (const v of Object.values(o)) if (typeof v === 'object') walk(v); }; walk(SPOTS); return out; }
let _sp = null;
export const keepNear = (x, z, r) => { if (!_sp) _sp = [...NPC_PTS, ...DOOR_PTS, ...spotPts(), ...NEW_PTS]; return KEEP_GEN.some(([kx, kz]) => Math.hypot(x - kx, z - kz) < r) || _sp.some(([kx, kz]) => Math.hypot(x - kx, z - kz) < r + 0.5); };
const near = (r, [x, z], m) => x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m;
const reserved = (r) => RESERVED.some((q) => overlaps(q, r)) || KEEP_GEN.some((p) => near(r, p, 3));

function lotOk(x0, x1, z0, z1) {
  if (reserved({ x0, x1, z0, z1 }) || roadHitsRect({ x0: x0 + 3, x1: x1 - 3, z0: z0 + 3, z1: z1 - 3 }, 0.3)) return false;   // Bürgersteig (3 m) gehört zum Grundstück
  const pts = [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [(x0 + x1) / 2, (z0 + z1) / 2]];
  return pts.every(([x, z]) => { const t = baseTerrain(x, z); return t === T.GRASS; });
}

function fillBlock(b, style) {
  const w = b.x1 - b.x0, d = b.z1 - b.z0;
  const lot = style === 'tower' ? 21 : style === 'house' ? 20 : style === 'hotel' ? 16 : 15;
  const nx = Math.max(1, Math.round(w / lot)), nz = Math.max(1, Math.round(d / lot));
  const lw = w / nx, ld = d / nz;
  // Grundstücke unterschiedlich breit (Häuser bleiben gleichmäßig wie in echten Siedlungen)
  const cuts = (n, a0, len) => {
    if (style === 'house' || n === 1) return Array.from({ length: n + 1 }, (_, k) => a0 + k * len / n);
    const ws = Array.from({ length: n }, () => rand(0.6, 1.45)), sum = ws.reduce((a, c) => a + c, 0);
    let acc = a0; return [a0, ...ws.map((v) => (acc += v / sum * len))];
  };
  const cx = cuts(nx, b.x0, w), cz = cuts(nz, b.z0, d);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const lx0 = cx[i], lz0 = cz[j], lx1 = cx[i + 1], lz1 = cz[j + 1];
    if (!lotOk(lx0, lx1, lz0, lz1)) continue;
    // Parkplätze und kleine Plätze zwischen den Hochhäusern
    if (style !== 'house' && rng() < (style === 'tower' ? 0.11 : 0.07)) { (rng() < 0.65 ? parking : plazas).push({ x0: lx0 + 0.5, x1: lx1 - 0.5, z0: lz0 + 0.5, z1: lz1 - 0.5 }); continue; }
    if (style === 'house') {
      if (rng() < 0.08) continue;
      const modern = rng() < 0.18, two = rng() < 0.45;
      const hw = rand(8, 11.5), hd = rand(8, 11);
      const left = rng() < 0.5;
      const hx0 = left ? lx0 + 3 : lx1 - 3 - hw, hz0 = lz0 + (ld - hd) / 2;
      const hb = { x0: hx0, x1: hx0 + hw, z0: hz0, z1: hz0 + hd, h: two ? rand(6.4, 7.4) : rand(3.8, 4.6), kind: 'house', modern,
        color: modern ? pick(['#ffffff', '#f4f4f4', '#eef2f5']) : pick(PAL.house), style: modern ? 4 : pick([0, 3, 5]),
        roof: modern ? null : pick(PAL.roof), roofType: modern ? 'flat' : pick(['hip', 'hip', 'gable']) };
      // Vorderseite = Richtung des nächsten Blockrands (Straße)
      const dd = [[hx0 - b.x0, -1, 0], [b.x1 - hb.x1, 1, 0], [hz0 - b.z0, 0, -1], [b.z1 - hb.z1, 0, 1]].sort((a, c) => a[0] - c[0])[0];
      hb.front = [dd[1], dd[2]]; hb.lot = { x0: lx0, x1: lx1, z0: lz0, z1: lz1 };
      hb.edge = dd[2] ? (dd[2] < 0 ? b.z0 : b.z1) : (dd[1] < 0 ? b.x0 : b.x1);
      buildings.push(hb);
      const free = lw - hw - 6;
      if (hb.front[1] && free > 5.2 && rng() < 0.5) {
        const gx0 = left ? hb.x1 : hb.x0 - 4.6, gd = 6.5;
        const gz0 = hb.front[1] < 0 ? hb.z0 : hb.z1 - gd;
        const g = { x0: gx0, x1: gx0 + 4.6, z0: gz0, z1: gz0 + gd, h: 3.2, color: hb.color, kind: 'garage', style: 6, front: hb.front, edge: hb.edge };
        buildings.push(g); hb.garage = g;
        continue;
      }
      if (free > 5.5 && rng() < 0.7) {
        const px0 = left ? hx0 + hw + 1.5 : lx0 + 2.5;
        pools.push({ x0: px0, x1: px0 + Math.min(free - 1, 6), z0: hz0 + 1.5, z1: hz0 + 1.5 + rand(4, 6) });
      }
      continue;
    }
    const m = style === 'tower' ? rand(1.5, 3) : style === 'hotel' ? rand(1, 2) : rand(0.5, 1);
    // nie auf den Bürgersteig (3 m am Blockrand)
    const x0 = Math.max(lx0 + m, b.x0 + 3.3), x1 = Math.min(lx1 - m, b.x1 - 3.3), z0 = Math.max(lz0 + m, b.z0 + 3.3), z1 = Math.min(lz1 - m, b.z1 - 3.3);
    if (x1 - x0 < 5 || z1 - z0 < 5) continue;
    let h, color, kind = style;
    let st = 0;
    if (style === 'tower') { h = (b.x0 > 40 ? rand(40, 118) : rand(16, 62)); color = pick(PAL.tower); st = pick([0, 1, 2, 4, 4, 1]); }
    else if (style === 'hotel') { h = rand(14, 36); color = pick(PAL.hotel); st = pick([0, 1, 3]); }
    else if (style === 'mid') { h = rand(6, 17); color = pick(['#d9cbb2', '#c9b79c', '#b8c0c8', '#e9c46a', '#8ab17d', '#f4a261', '#9db4c0', '#c97c5d', '#e3d5c0']); st = pick([0, 0, 3, 4]); kind = 'deco'; }
    else { h = rand(8, 15); color = pick(PAL.deco); st = pick([0, 3, 3]); }
    buildings.push({ x0, x1, z0, z1, h, color, kind, style: st, neon: style === 'deco' ? pick(PAL.neon) : null });
    // Sockelgeschoss (Läden) bei manchen Hochhäusern
    if (style === 'tower' && rng() < 0.4 && m > 1.2) buildings.push({ x0: x0 - 1, x1: x1 + 1, z0: z0 - 1, z1: z1 + 1, h: rand(5, 8), color: pick(['#d8d2c4', '#bfc5c9', '#e6e1d6', '#9aa3a8']), kind: 'podium', style: 4 });
  }
}

export const blocks = [];
const gapH = (z, x0, x1) => GAPS.some(([a, c, g0, g1]) => a === 'h' && c === z && g0 <= x0 && g1 >= x1);
const gapV = (x, z0, z1) => GAPS.some(([a, c, g0, g1]) => a === 'v' && c === x && g0 <= z0 && g1 >= z1);
function gridBlocks(xs, zs, district) {
  const cells = [];
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) cells.push({ i, j, x0: xs[i] + ROAD_HALF, x1: xs[i + 1] - ROAD_HALF, z0: zs[j] + ROAD_HALF, z1: zs[j + 1] - ROAD_HALF, district: district(i, j) });
  const at = (i, j) => cells.find((c) => c.i === i && c.j === j);
  for (const c of cells) {
    if (c.dead) continue;
    // nach Süden bzw. Osten zusammenlegen, wo ein Straßenstück fehlt
    let n = at(c.i, c.j + 1);
    if (n && !n.dead && gapH(zs[c.j + 1], xs[c.i], xs[c.i + 1])) { c.z1 = n.z1; n.dead = true; }
    n = at(c.i + 1, c.j);
    if (n && !n.dead && gapV(xs[c.i + 1], zs[c.j], zs[c.j + 1])) { c.x1 = n.x1; n.dead = true; }
    blocks.push({ x0: c.x0, x1: c.x1, z0: c.z0, z1: c.z1, district: c.district });
  }
}
function makeBlocks() {
  gridBlocks(MV, MH, (i, j) => MV[i] >= -100 ? 'downtown' : MV[i] < -320 && MH[j] < 0 ? 'mid' : 'suburb');
  gridBlocks(IV, [-ISL_Z - 6, ...IH, ISL_Z + 6], (i) => i === 0 ? 'hotel' : 'deco');
}

// ---------- Stadtteile (HUD-Anzeige) ----------
export function districtAt(x, z) {
  if (x < -432) return 'Everglades';
  if (x < -320) return z < 0 ? 'Hialeah' : 'Westchester';
  if (Math.hypot(x - STAR.x, z - STAR.z) < STAR.r + 4) return 'Star Island';
  if (x > 434) return 'Atlantik';
  if (x > 396) return 'South Beach';
  if (x > 360) return 'Ocean Drive';
  if (x > 254) return 'Nice Beach';
  if (x > 141) return 'Biscayne Bay';
  if (x > -100) return z > 100 ? 'Brickell' : 'Downtown Nice City';
  return z < 0 ? 'Little Havana' : 'Coral Gables';
}

// ---------- Missions-/Infopunkte (Platzhalter für spätere Wissensmissionen) ----------
export const POIS = [
  { id: 'ranger', name: 'Everglades Ranger-Station', x: -548, z: -30,
    text: 'Die Everglades werden auch „River of Grass“ genannt: ein extrem flacher, sehr langsam fließender Fluss aus Süßwasser und Sägegras. Es ist der einzige Ort der Welt, an dem Alligatoren und Krokodile gemeinsam vorkommen.' },
  { id: 'oceandrive', name: 'Ocean Drive', x: 388, z: -20,
    text: 'Vorbild für Nice City ist Miami. Der echte Art-Deco-Bezirk von Miami Beach entstand vor allem in den 1930er-Jahren. Typisch: Pastellfarben, Neonschriften, abgerundete Ecken und waagerechte „Augenbrauen“ über den Fenstern als Sonnenschutz.' },
  { id: 'lighthouse', name: 'Leuchtturm', x: 384, z: 360,
    text: 'Leuchttürme warnten Schiffe vor den Riffen vor Floridas Küste. Das Florida-Riff ist das einzige lebende Korallen-Barriereriff auf dem Festland-Schelf der USA.' },
  { id: 'marina', name: 'Bayside Marina', x: 134, z: -30,
    text: 'In der Biscayne Bay leben Seekühe (Manatis). Sie sind Pflanzenfresser, langsam und werden oft von Bootsschrauben verletzt – deshalb gibt es hier Tempolimits für Boote.' },
  { id: 'star', name: 'Star Island', x: 211, z: 52,
    text: 'Star Island ist eine künstlich aufgeschüttete Insel aus den 1920er-Jahren. Viele Inseln in der Biscayne Bay wurden aus ausgebaggertem Meeresboden gebaut.' },
  { id: 'downtown', name: 'Bayfront Park', x: 104, z: -50,
    text: 'Das echte Miami, Vorbild für Nice City, ist eine der wenigen US-Großstädte, die zwischen zwei Nationalparks liegen: den Everglades im Westen und dem Biscayne-Nationalpark im Süden.' },
];

// ---------- Alles erzeugen ----------
export function generateWorld() {
  buildNetwork();
  for (let j = 0; j < WH; j++) for (let i = 0; i < WW; i++) {
    const t = baseTerrain(WX0 + i + 0.5, WZ0 + j + 0.5);
    baseGrid[i + j * WW] = t; grid[i + j * WW] = t;
  }
  makeBlocks();
  // Beton in Downtown & Miami Beach
  for (const b of blocks) if (b.district !== 'suburb') fillGrid(b, T.URBAN, true);
  rasterRoads();
  for (const d of docks) fillGrid(d, T.DOCK);

  // Parks auswählen
  const parkSet = new Set();
  blocks.forEach((b, k) => {
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    if (b.district === 'downtown' && b.x0 > 80 && cz < 0 && cz > -100) parkSet.add(k);     // Bayfront Park
    else if (reserved(b)) return;
    else if (b.district === 'downtown' && hash2(k, 7) < 0.1) parkSet.add(k);
    else if (b.district === 'suburb' && b.x0 > -320 && hash2(k, 3) < 0.12) parkSet.add(k);   // Westchester: dicht bebaut, keine Parks
    else if (b.district === 'hotel' && hash2(k, 5) < 0.12) parkSet.add(k);
  });
  blocks.forEach((b, k) => {
    if (parkSet.has(k)) { parks.push(b); fillGrid(b, T.GRASS, true); return; }
    fillBlock(b, { downtown: 'tower', suburb: 'house' }[b.district] || b.district);
  });
  // Missionsorte & Autohändler
  const S = SPOTS;
  buildings.push({ ...S.party, h: 5.5, color: '#cdbb9c', kind: 'house', roof: '#6e5444' });
  buildings.push({ ...S.lopez, h: 5.5, color: '#fff3d6', kind: 'house', roof: '#c8643c' });
  pools.push({ x0: -198, x1: -192, z0: -38, z1: -31 });
  buildings.push({ ...S.office, h: 13, color: '#e9eef2', kind: 'tower' });
  fillGrid(S.dealerLot, T.URBAN, true);
  fillGrid(S.motorsLot, T.URBAN, true);
  buildings.push({ ...S.motors, h: 8, color: '#dfe9f0', kind: 'showroom', style: 4 });
  buildings.push({ ...S.police.b, h: 10, color: '#e3e8ee', kind: 'shop', style: 3 });
  buildings.push({ ...S.apartment.b, h: 16, color: '#ffcfe0', kind: 'shop', style: 0 });
  buildings.push({ ...S.furniture.b, h: 6, color: '#f7e1c6', kind: 'shop', style: 4 });
  buildings.push({ ...S.weapons.b, h: 5, color: '#5a5f66', kind: 'shop', style: 6 });
  buildings.push({ ...S.craft.b, h: 6, color: '#e9c46a', kind: 'shop', style: 4 });
  buildings.push({ ...S.akw.hall, h: 13, color: '#d6dbe0', kind: 'shop', style: 6 });
  addCirc(S.akw.dome.x, S.akw.dome.z, S.akw.dome.r, 30); addCirc(S.akw.tower.x, S.akw.tower.z, S.akw.tower.r, 60);
  buildings.push({ ...S.hideout.b, h: 8, color: '#6d6a73', kind: 'shop', style: 2 });
  buildings.push({ ...S.uni.b, h: 14, color: '#e8ddc8', kind: 'shop', style: 3 });
  buildings.push({ ...S.depot.b, h: 9, color: '#9aa6ad', kind: 'shop', style: 6 });
  // Labor in den Everglades steht auf Stelzen über dem Sumpf
  fillGrid({ x0: -312, x1: -258, z0: 208, z1: 322 }, T.GRASS, false);
  buildings.push({ ...S.farm.house, h: 4.5, color: '#d7efe6', kind: 'shop', style: 4 });
  buildings.push({ ...S.farm.shed, h: 3, color: '#8b5a2b', kind: 'shop', style: 6 });
  fillGrid({ x0: S.biolab.b.x0 - 6, x1: S.biolab.b.x1 + 6, z0: S.biolab.b.z0 - 6, z1: S.biolab.b.z1 + 8 }, T.HAMMOCK);
  buildings.push({ ...S.biolab.b, h: 7, color: '#b9c2c8', kind: 'shop', style: 6 });
  for (const sh of S.shops) buildings.push({ ...sh.b, h: sh.id === 'beach' ? 3.6 : sh.id === 'havana' ? 5 : 6.5, color: sh.color, kind: 'shop', style: sh.id === 'beach' ? 6 : sh.id === 'havana' ? 5 : 4 });
  buildings.push({ ...S.dealerShop, h: 6, color: '#f4f4f4', kind: 'hotel' });

  // Star Island Villa & Ranger-Hütte
  buildings.push({ x0: 188, x1: 204, z0: 34, z1: 46, h: 8, color: '#fffaf0', kind: 'house', roof: '#c8643c' });
  pools.push({ x0: 190, x1: 200, z0: 49, z1: 54 });
  buildings.push({ x0: RANGER.x - 6, x1: RANGER.x + 6, z0: RANGER.z - 4, z1: RANGER.z + 4, h: 4.5, color: '#8a6a48', kind: 'house', roof: '#4e6b3a' });

  for (const b of buildings) addBox(b.x0, b.x1, b.z0, b.z1, b.h, 'bld');
  addCirc(LIGHTHOUSE.x, LIGHTHOUSE.z, 3.2, 40);
  addCirc(RBT.x, RBT.z, 7.2, 1.2);
  rasterRoads();   // nach Parks/Sonderflächen nochmal, damit nichts die Fahrbahn überdeckt
}

// ---------- Spawn-Hilfen ----------
export function randomRoadSpot(filter) {
  for (let tries = 0; tries < 200; tries++) {
    const e = pick(edges); if (filter && !filter(e)) continue; if (e.len < 30) continue;
    const s = rand(12, e.len - 12), p = pointAlong(e.pts, s); return { e, s, ...p };
  }
  return null;
}
export function walkable(t) { return t === T.GRASS || t === T.SAND || t === T.URBAN || t === T.HAMMOCK || t === T.DOCK; }
