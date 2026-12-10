// Straßen als eigene Geometrie (statt in die Bodentextur gemalt): scharfe Markierungen, abgerundete Bordsteinecken,
// Gehwegplatten, Zebrastreifen, Haltelinien, Kanaldeckel, Ampeln. Alles in wenigen zusammengefassten Meshes.
import * as THREE from 'three';
import * as W from './world.js';
import { rng, rand, pick } from './noise.js';

const Y_ROAD = 0.03, Y_MARK = 0.045, Y_WALK = 0.09, Y_CURB = 0.13, WALK = 3, CURB = 0.28;

// ---------- Texturen ----------
function tex(cv, rep = true) {
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
function noiseFill(c, w, h, base, amp, seed = 1) {
  const img = c.createImageData(w, h), d = img.data; let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < w * h; i++) { const f = 1 + (rnd() - 0.5) * amp; d[i * 4] = base[0] * f; d[i * 4 + 1] = base[1] * f; d[i * 4 + 2] = base[2] * f; d[i * 4 + 3] = 255; }
  c.putImageData(img, 0, 0);
}
function asphaltCanvas(kind) {   // 12 m breit × 24 m lang, 21 px/m
  const Wd = 256, Hd = 512, cv = document.createElement('canvas'); cv.width = Wd; cv.height = Hd; const c = cv.getContext('2d');
  noiseFill(c, Wd, Hd, [62, 65, 70], 0.16, kind.length);
  const m = (u) => u / 12 * Wd;   // Meter quer → Pixel
  // Ausbesserungen, Risse, Reifenspuren
  for (let k = 0; k < 5; k++) { c.fillStyle = `rgba(${rng() < 0.5 ? '40,42,46' : '86,88,92'},0.35)`; c.fillRect(rand(10, Wd - 70), rand(0, Hd - 60), rand(30, 70), rand(20, 70)); }
  c.strokeStyle = 'rgba(25,25,28,0.55)'; c.lineWidth = 1.2;
  for (let k = 0; k < 7; k++) { let x = rand(20, Wd - 20), y = rand(0, Hd); c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 6; j++) { x += rand(-12, 12); y += rand(4, 18); c.lineTo(x, y); } c.stroke(); }
  for (const lane of [-3, 3]) for (const off of [-0.8, 0.8]) { const g = c.createLinearGradient(m(6 + lane + off) - 10, 0, m(6 + lane + off) + 10, 0); g.addColorStop(0, 'rgba(20,20,22,0)'); g.addColorStop(0.5, 'rgba(20,20,22,0.28)'); g.addColorStop(1, 'rgba(20,20,22,0)'); c.fillStyle = g; c.fillRect(m(6 + lane + off) - 10, 0, 20, Hd); }
  for (let k = 0; k < 3; k++) { c.fillStyle = 'rgba(15,15,18,0.25)'; c.beginPath(); c.ellipse(m(6 + pick([-3, 3])), rand(20, Hd - 20), rand(6, 12), rand(10, 20), 0, 0, 7); c.fill(); }
  // Markierungen
  const line = (u, w, col, dash) => { c.fillStyle = col; if (!dash) c.fillRect(m(u) - m(w) / 2, 0, m(w), Hd); else for (let y = 0; y < Hd; y += dash[0] + dash[1]) c.fillRect(m(u) - m(w) / 2, y, m(w), dash[0]); };
  line(0.55, 0.15, '#e8e8e8'); line(11.45, 0.15, '#e8e8e8');
  if (kind === 'ring') line(6, 0.15, '#e8e8e8', [64, 64]);
  else { line(5.86, 0.12, '#e3b72e'); line(6.14, 0.12, '#e3b72e'); }
  // abgefahrene Farbe
  c.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 220; k++) { c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(rand(0, Wd), rand(0, Hd), rand(1, 3), rand(1, 3)); }
  c.globalCompositeOperation = 'destination-over'; c.fillStyle = '#3e4146'; c.fillRect(0, 0, Wd, Hd); c.globalCompositeOperation = 'source-over';
  return cv;
}
function plainAsphaltCanvas() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  noiseFill(c, 256, 256, [60, 63, 68], 0.16, 7);
  c.strokeStyle = 'rgba(25,25,28,0.5)'; for (let k = 0; k < 4; k++) { let x = rand(0, 256), y = rand(0, 256); c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 5; j++) { x += rand(-14, 14); y += rand(-14, 14); c.lineTo(x, y); } c.stroke(); }
  return cv;
}
function pavingCanvas() {   // 3 m × 3 m Gehwegplatten
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  noiseFill(c, 256, 256, [196, 192, 184], 0.08, 3);
  for (let k = 0; k < 4; k++) { c.fillStyle = `rgba(${rng() < 0.5 ? '170,166,158' : '210,206,198'},0.5)`; c.fillRect((k % 2) * 128 + 2, Math.floor(k / 2) * 128 + 2, 124, 124); }
  c.strokeStyle = 'rgba(120,116,110,0.9)'; c.lineWidth = 2; for (let k = 0; k <= 2; k++) { c.beginPath(); c.moveTo(k * 128, 0); c.lineTo(k * 128, 256); c.moveTo(0, k * 128); c.lineTo(256, k * 128); c.stroke(); }
  for (let k = 0; k < 30; k++) { c.fillStyle = 'rgba(90,86,80,0.25)'; c.fillRect(rand(0, 256), rand(0, 256), rand(1, 4), rand(1, 4)); }
  return cv;
}

// ---------- Geometrie-Sammler ----------
class GB {
  constructor() { this.p = []; this.u = []; this.n = []; this.i = []; }
  v(x, y, z, u, v, nx = 0, ny = 1, nz = 0) { this.p.push(x, y, z); this.u.push(u, v); this.n.push(nx, ny, nz); return this.p.length / 3 - 1; }
  quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  tri(a, b, c) { this.i.push(a, b, c); }
  quadUp(a, b, c, d) { triUp(this, a, b, c); triUp(this, a, c, d); }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setIndex(this.i); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; return m;
  }
}
// Upwards-Dreiecke sicherstellen (Normale +y): Reihenfolge prüfen
function triUp(gb, a, b, c) {
  const P = gb.p, ax = P[a * 3], az = P[a * 3 + 2], bx = P[b * 3], bz = P[b * 3 + 2], cx = P[c * 3], cz = P[c * 3 + 2];
  const cr = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
  if (cr < 0) gb.tri(a, b, c); else gb.tri(a, c, b);
}
const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// Polylinie zwischen Abständen s0..s1 mit Normalen (links = +n bezogen auf Laufrichtung)
function slice(pts, s0, s1, maxStep = 24) {
  const out = []; let acc = 0;
  const push = (x, z, dx, dz, s) => out.push({ x, z, dx, dz, s });
  for (let k = 0; k < pts.length - 1; k++) {
    const [ax, az] = pts[k], [bx, bz] = pts[k + 1], L = Math.hypot(bx - ax, bz - az); if (L < 1e-6) continue;
    const dx = (bx - ax) / L, dz = (bz - az) / L, a0 = acc, a1 = acc + L;
    const from = Math.max(s0, a0), to = Math.min(s1, a1);
    if (to > from - 1e-9 && from <= s1 && to >= s0) {
      const n = Math.max(1, Math.ceil((to - from) / maxStep));
      for (let j = 0; j <= n; j++) { const s = from + (to - from) * j / n; if (out.length && Math.abs(out[out.length - 1].s - s) < 1e-4) { const o = out[out.length - 1]; o.dx = (o.dx + dx) / 2; o.dz = (o.dz + dz) / 2; continue; } const t = (s - a0) / L; push(ax + (bx - ax) * t, az + (bz - az) * t, dx, dz, s); }
    }
    acc = a1;
  }
  for (const o of out) { const l = Math.hypot(o.dx, o.dz) || 1; o.dx /= l; o.dz /= l; o.nx = -o.dz; o.nz = o.dx; }
  return out;
}

export function buildRoads(scene, props, lampHeads) {
  const asph = new GB(), ring = new GB(), patch = new GB(), mark = new GB(), walk = new GB(), wfan = new GB(), curb = new GB(), dark = new GB();
  // ---- Kreuzungen auswerten ----
  for (const e of W.edges) { e.trim = [0, 0]; e.side = [[0, 0], [0, 0]]; e.cross = [false, false]; }   // side[end][0]=links(+n der Laufrichtung a→b), [1]=rechts
  const corners = [];
  for (const J of W.junctions) {
    const k = J.edges.length; if (k < 3) continue;
    const recs = J.edges.map(({ e, end }) => {
      const L = e.len, probe = Math.min(6, L * 0.4), p = end === 0 ? W.pointAlong(e.pts, probe) : W.pointAlong(e.pts, L - probe);
      let dx = p.x - J.x, dz = p.z - J.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      return { e, end, dx, dz, nx: -dz, nz: dx, h: e.half, ang: Math.atan2(dz, dx), tP: 0, tM: 0 };
    }).sort((a, b) => a.ang - b.ang);
    for (let i = 0; i < k; i++) {
      const A = recs[i], B = recs[(i + 1) % k]; let d = B.ang - A.ang; if (d <= 0) d += Math.PI * 2;
      if (d > Math.PI * 0.94) continue;   // gerade weiter oder überstumpf: kein Bogen
      let r = A.e.ring || B.e.ring ? 3 : 5, sol = null;
      for (let tries = 0; tries < 5 && !sol; tries++, r *= 0.6) {
        const wx = -B.nx * (B.h + r) - A.nx * (A.h + r), wz = -B.nz * (B.h + r) - A.nz * (A.h + r);
        const det = A.dx * (-B.dz) - (-B.dx) * A.dz; if (Math.abs(det) < 1e-6) break;
        const t = (wx * (-B.dz) - (-B.dx) * wz) / det, s = (A.dx * wz - A.dz * wx) / det;
        if (t > 0 && s > 0 && t < Math.min(26, A.e.len * 0.42) && s < Math.min(26, B.e.len * 0.42)) sol = { t, s, r };
      }
      if (!sol) continue;
      const { t, s } = sol; r = sol.r;
      const cx = J.x + A.nx * (A.h + r) + A.dx * t, cz = J.z + A.nz * (A.h + r) + A.dz * t;
      const TA = [J.x + A.nx * A.h + A.dx * t, J.z + A.nz * A.h + A.dz * t], TB = [J.x - B.nx * B.h + B.dx * s, J.z - B.nz * B.h + B.dz * s];
      let a0 = Math.atan2(TA[1] - cz, TA[0] - cx), a1 = Math.atan2(TB[1] - cz, TB[0] - cx), sw = a1 - a0; while (sw > Math.PI) sw -= 2 * Math.PI; while (sw < -Math.PI) sw += 2 * Math.PI;
      const arc = []; for (let q = 0; q <= 8; q++) { const a = a0 + sw * q / 8; arc.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); }
      // äußere Gehwegecke
      const wo = WALK; const wx2 = -B.nx * (B.h + wo) - A.nx * (A.h + wo), wz2 = -B.nz * (B.h + wo) - A.nz * (A.h + wo), det2 = A.dx * (-B.dz) - (-B.dx) * A.dz;
      const t2 = (wx2 * (-B.dz) - (-B.dx) * wz2) / det2; const Q = [J.x + A.nx * (A.h + wo) + A.dx * t2, J.z + A.nz * (A.h + wo) + A.dz * t2];
      A.tP = t; B.tM = s;
      corners.push({ J, A, B, arc, cx, cz, r, Q, TA, TB });
    }
    for (const R of recs) {
      const sMax = Math.min(R.e.len * 0.45, Math.max(R.tP, R.tM, R.h * 0.5));
      R.s = sMax; R.e.trim[R.end] = sMax; R.e.cross[R.end] = !R.e.bridge && k >= 3;
      // Seiten in Kantenrichtung umrechnen: +n am Knoten = links bei end 0, rechts bei end 1
      if (R.end === 0) { R.e.side[0][0] = R.tP; R.e.side[0][1] = R.tM; } else { R.e.side[1][1] = R.tP; R.e.side[1][0] = R.tM; }
    }
    // Kreuzungsfläche (Fächer vom Mittelpunkt)
    const poly = [];
    for (let i = 0; i < k; i++) {
      const R = recs[i], p = R.end === 0 ? W.pointAlong(R.e.pts, R.s) : W.pointAlong(R.e.pts, R.e.len - R.s);
      let dx = p.dx, dz = p.dz; if (R.end === 1) { dx = -dx; dz = -dz; }   // vom Knoten weg
      const nx = -dz, nz = dx;
      poly.push([p.x - nx * R.h, p.z - nz * R.h], [p.x + nx * R.h, p.z + nz * R.h]);
      const cn = corners.find((c) => c.J === J && c.A === R);
      if (cn) poly.push(...cn.arc); else { const B = recs[(i + 1) % k]; poly.push([J.x + R.nx * R.h, J.z + R.nz * R.h], [J.x - B.nx * B.h, J.z - B.nz * B.h]); }
    }
    const c0 = patch.v(J.x, Y_ROAD, J.z, J.x / 8, J.z / 8);
    const ids = poly.map(([x, z]) => patch.v(x, Y_ROAD, z, x / 8, z / 8));
    for (let i = 0; i < ids.length; i++) triUp(patch, c0, ids[i], ids[(i + 1) % ids.length]);
  }
  // ---- Fahrbahnen ----
  for (const e of W.edges) {
    const s0 = e.trim[0], s1 = e.len - e.trim[1]; if (s1 - s0 < 0.2) continue;
    const gb = e.ring ? ring : asph, sl = slice(e.pts, s0, s1);
    let prev = null;
    for (const p of sl) {
      const l = gb.v(p.x + p.nx * e.half, Y_ROAD, p.z + p.nz * e.half, 0, p.s / 24), r = gb.v(p.x - p.nx * e.half, Y_ROAD, p.z - p.nz * e.half, 1, p.s / 24);
      if (prev) gb.quadUp(prev[0], prev[1], r, l);
      prev = [l, r];
    }
    // Zebrastreifen + Haltelinie an Kreuzungszufahrten
    for (const end of [0, 1]) {
      if (!e.cross[end] || e.len - e.trim[0] - e.trim[1] < 16) continue;
      const base = end === 0 ? e.trim[0] : e.len - e.trim[1], dir = end === 0 ? 1 : -1;
      const p = W.pointAlong(e.pts, base + dir * 0.6); let dx = p.dx * dir, dz = p.dz * dir; const nx = -dz, nz = dx;   // weg vom Knoten
      const hw = e.half - 0.6;
      for (let o = -hw + 0.3; o < hw - 0.3; o += 1.1) {
        const ax = p.x + nx * o, az = p.z + nz * o;
        const v0 = mark.v(ax, Y_MARK, az, 0, 0), v1 = mark.v(ax + nx * 0.55, Y_MARK, az + nz * 0.55, 0, 0), v2 = mark.v(ax + nx * 0.55 + dx * 3, Y_MARK, az + nz * 0.55 + dz * 3, 0, 0), v3 = mark.v(ax + dx * 3, Y_MARK, az + dz * 3, 0, 0);
        triUp(mark, v0, v1, v2); triUp(mark, v0, v2, v3);
      }
      // Haltelinie auf der Spur, die zum Knoten fährt (rechts in Fahrtrichtung = −n bezogen auf „weg vom Knoten“)
      const sx = p.x + dx * 3.6, sz = p.z + dz * 3.6;
      const q0 = mark.v(sx - nx * 0.2, Y_MARK, sz - nz * 0.2, 0, 0), q1 = mark.v(sx - nx * (e.half - 0.6), Y_MARK, sz - nz * (e.half - 0.6), 0, 0), q2 = mark.v(sx - nx * (e.half - 0.6) + dx * 0.45, Y_MARK, sz - nz * (e.half - 0.6) + dz * 0.45, 0, 0), q3 = mark.v(sx - nx * 0.2 + dx * 0.45, Y_MARK, sz - nz * 0.2 + dz * 0.45, 0, 0);
      triUp(mark, q0, q1, q2); triUp(mark, q0, q2, q3);
    }
    // Kanaldeckel
    if (!e.bridge) for (let s = s0 + 15; s < s1 - 10; s += rand(35, 60)) { const p = W.pointAlong(e.pts, s), o = pick([-3, 3]); const x = p.x - p.dz * o, z = p.z + p.dx * o; const c = dark.v(x, Y_MARK - 0.004, z, 0, 0); const vs = []; for (let a = 0; a < 10; a++) vs.push(dark.v(x + Math.cos(a / 10 * 6.283) * 0.42, Y_MARK - 0.004, z + Math.sin(a / 10 * 6.283) * 0.42, 0, 0)); for (let a = 0; a < 10; a++) triUp(dark, c, vs[a], vs[(a + 1) % 10]); }
    // Gehwege + Bordsteine (nicht auf Brücken)
    if (e.bridge) continue;
    for (const sd of [0, 1]) {
      const sg = sd === 0 ? 1 : -1, a = e.side[0][sd], b = e.len - e.side[1][sd]; if (b - a < 0.3) continue;
      const pts = slice(e.pts, a, b, 6); let pw = null, pc = null;
      for (const p of pts) {
        const ix = p.x + p.nx * sg * e.half, iz = p.z + p.nz * sg * e.half, ox = p.x + p.nx * sg * (e.half + WALK), oz = p.z + p.nz * sg * (e.half + WALK);
        const wet = W.isWater(W.terrainAt(ox, oz)) || W.isWater(W.terrainAt(ix, iz));
        const w0 = walk.v(ix, Y_WALK, iz, 0, p.s / 3), w1 = walk.v(ox, Y_WALK, oz, 1, p.s / 3);
        if (pw && !wet && !pw.wet) walk.quadUp(pw[0], pw[1], w1, w0);
        pw = [w0, w1]; pw.wet = wet;
        // Bordstein: Oberseite + Vorderkante
        const cx2 = p.x + p.nx * sg * (e.half + CURB), cz2 = p.z + p.nz * sg * (e.half + CURB);
        const t0 = curb.v(ix, Y_CURB, iz, 0, 0), t1 = curb.v(cx2, Y_CURB, cz2, 0, 0), f0 = curb.v(ix, Y_ROAD, iz, 0, 0, -p.nx * sg, 0, -p.nz * sg), f1 = curb.v(ix, Y_CURB, iz, 0, 0, -p.nx * sg, 0, -p.nz * sg);
        if (pc && !wet && !pc.wet) { curb.quadUp(pc[0], pc[1], t1, t0); curb.quad(pc[2], f0, f1, pc[3]); }
        pc = [t0, t1, f0, f1]; pc.wet = wet;
      }
    }
  }
  // ---- Ecken: Bordsteinbogen + Gehweg-Fächer ----
  for (const C of corners) {
    let pc = null; const Q = C.Q;
    const q = wfan.v(Q[0], Y_WALK, Q[1], Q[0] / 3, Q[1] / 3);
    const A = C.A, B = C.B;
    const aOut = [C.TA[0] + A.nx * WALK, C.TA[1] + A.nz * WALK], bOut = [C.TB[0] - B.nx * WALK, C.TB[1] - B.nz * WALK];
    const ring2 = [aOut, ...C.arc, bOut].map(([x, z]) => wfan.v(x, Y_WALK, z, x / 3, z / 3));
    for (let i = 0; i < ring2.length - 1; i++) triUp(wfan, q, ring2[i], ring2[i + 1]);
    for (const [x, z] of C.arc) {
      const dx = C.cx - x, dz = C.cz - z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;   // vom Bordstein zum Gehweg
      const t0 = curb.v(x, Y_CURB, z, 0, 0), t1 = curb.v(x + ux * CURB, Y_CURB, z + uz * CURB, 0, 0), f0 = curb.v(x, Y_ROAD, z, 0, 0, -ux, 0, -uz), f1 = curb.v(x, Y_CURB, z, 0, 0, -ux, 0, -uz);
      if (pc) { curb.quadUp(pc[0], pc[1], t1, t0); curb.quad(pc[2], f0, f1, pc[3]); }
      pc = [t0, t1, f0, f1];
    }
    // Ampeln an großen Kreuzungen (Downtown, Brickell, Nice Beach)
    if (C.J.edges.length >= 4 && !A.e.ring && W.districtAt(C.J.x, C.J.z) !== 'Coral Gables' && W.districtAt(C.J.x, C.J.z) !== 'Little Havana' && rng() < 0.55) {
      const mx = C.arc[4][0], mz = C.arc[4][1], ox = mx - C.J.x, oz = mz - C.J.z, ol = Math.hypot(ox, oz) || 1, px = mx + ox / ol * 1.9, pz = mz + oz / ol * 1.9;
      if (!W.keepNear(px, pz, 3)) {
        props.push({ x: px, y: 0, z: pz, sx: 0.2, sy: 4.4, sz: 0.2, color: '#3d4247' });
        const fx2 = -B.dx, fz2 = -B.dz, ry = Math.atan2(B.dx, B.dz);   // Signal schaut zum ankommenden Verkehr auf B
        props.push({ x: px, y: 3.7, z: pz, sx: 0.42, sy: 1.25, sz: 0.38, ry, color: '#1d1f22' });
        const lit = rng() < 0.5; for (const [yy, col] of [[4.12, lit ? '#ff3b30' : '#4a1512'], [3.72, '#4a3a10'], [3.32, lit ? '#1f3a22' : '#34c759']]) lampHeads.push({ x: px + B.dx * 0.2, y: yy, z: pz + B.dz * 0.2, sx: 0.24, sy: 0.24, sz: 0.06, ry, color: col });
        void fx2; void fz2;
        W.addCirc(px, pz, 0.25, 7);
      }
    }
  }
  // ---- Fahrbahnpfeile vor großen Kreuzungen ----
  for (const e of W.edges) {
    if (e.bridge || e.ring || e.len - e.trim[0] - e.trim[1] < 45) continue;
    for (const end of [0, 1]) {
      if (!e.cross[end]) continue;
      const J = end === 0 ? e.a : e.b; if (J.edges.length < 4) continue;
      const base = end === 0 ? e.trim[0] : e.len - e.trim[1], dir = end === 0 ? 1 : -1;
      const p = W.pointAlong(e.pts, base + dir * 12); let fx = -p.dx * dir, fz = -p.dz * dir;   // Fahrtrichtung zum Knoten
      const rx = -fz, rz = fx, cx = p.x + rx * 3, cz = p.z + rz * 3;   // rechte Spur
      const P = (a, b) => mark.v(cx + fx * a + rx * b, Y_MARK, cz + fz * a + rz * b, 0, 0);
      const s0 = P(-2.5, -0.12), s1 = P(-2.5, 0.12), s2 = P(0.6, 0.12), s3 = P(0.6, -0.12); triUp(mark, s0, s1, s2); triUp(mark, s0, s2, s3);
      const h0 = P(0.6, -0.5), h1 = P(0.6, 0.5), h2 = P(2.0, 0); triUp(mark, h0, h1, h2);
    }
  }
  // ---- Straßenmöbel: Hydranten, Mülleimer, Bänke, Bushaltestellen, Gullys ----
  const freeSpot = (x, z) => !W.onRoad(x, z, 0.4) && !W.keepNear(x, z, 3) && !W.pointInBuilding(x, 1, z) && W.terrainAt(x, z) === 5;
  for (const e of W.edges) {
    if (e.bridge || e.ring) continue;
    const main = ['Biscayne Blvd', 'Collins Avenue', 'Ocean Drive', 'Alton Road', 'Dixie Highway'].includes(e.name);
    let busDone = false;
    for (let s0 = e.trim[0] + 8; s0 < e.len - e.trim[1] - 8; s0 += rand(14, 26)) {
      const p = W.pointAlong(e.pts, s0), side = rng() < 0.5 ? 1 : -1, nx = -p.dz * side, nz = p.dx * side, ry = Math.atan2(p.dx, p.dz);
      const at = (o) => [p.x + nx * (e.half + o), p.z + nz * (e.half + o)];
      // Gully an der Bordsteinkante
      { const [x, z] = at(-0.35); const a = dark.v(x - p.dx * 0.5 - nx * 0.2, Y_MARK - 0.003, z - p.dz * 0.5 - nz * 0.2, 0, 0), b = dark.v(x + p.dx * 0.5 - nx * 0.2, Y_MARK - 0.003, z + p.dz * 0.5 - nz * 0.2, 0, 0), c = dark.v(x + p.dx * 0.5 + nx * 0.2, Y_MARK - 0.003, z + p.dz * 0.5 + nz * 0.2, 0, 0), d = dark.v(x - p.dx * 0.5 + nx * 0.2, Y_MARK - 0.003, z - p.dz * 0.5 + nz * 0.2, 0, 0); triUp(dark, a, b, c); triUp(dark, a, c, d); }
      const [x, z] = at(0.9); if (!freeSpot(x, z)) continue;
      const r = rng();
      if (main && !busDone && r < 0.3) {   // Bushaltestelle mit Häuschen
        const [bx, bz] = at(2.1); if (!freeSpot(bx, bz)) continue; busDone = true;
        props.push({ x: bx, y: 2.3, z: bz, sx: 3.6, sy: 0.1, sz: 1.5, ry, color: '#2f3b44' });
        for (const k of [-1.7, 1.7]) props.push({ x: bx + p.dx * k + nx * 0.6, y: 0, z: bz + p.dz * k + nz * 0.6, sx: 0.1, sy: 2.3, sz: 0.1, ry, color: '#2f3b44' });
        props.push({ x: bx + nx * 0.68, y: 0.6, z: bz + nz * 0.68, sx: 3.4, sy: 1.6, sz: 0.05, ry, color: '#9fd3e8' });
        props.push({ x: bx + nx * 0.3, y: 0.45, z: bz + nz * 0.3, sx: 2.6, sy: 0.1, sz: 0.45, ry, color: '#8b5a2b' });
        const [sx, sz] = at(0.5); props.push({ x: sx, y: 0, z: sz, sx: 0.08, sy: 2.6, sz: 0.08, color: '#9aa1a8' }); props.push({ x: sx, y: 2.4, z: sz, sx: 0.5, sy: 0.5, sz: 0.05, ry, color: '#1f6feb' });
        W.addBox(Math.min(bx - 1.9, bx + 1.9), Math.max(bx - 1.9, bx + 1.9), Math.min(bz - 1.9, bz + 1.9), Math.max(bz - 1.9, bz + 1.9), 2.4);
        continue;
      }
      if (r < 0.35) { props.push({ x, y: 0, z, sx: 0.32, sy: 0.6, sz: 0.32, color: '#d62828' }); props.push({ x, y: 0.6, z, sx: 0.22, sy: 0.18, sz: 0.22, color: '#f2c14e' }); props.push({ x, y: 0.35, z, sx: 0.5, sy: 0.12, sz: 0.14, ry, color: '#b21e1e' }); W.addCirc(x, z, 0.25, 0.8); }
      else if (r < 0.6) { props.push({ x, y: 0, z, sx: 0.55, sy: 0.95, sz: 0.55, color: pick(['#2d6a4f', '#3d4247', '#1d3557']) }); props.push({ x, y: 0.95, z, sx: 0.62, sy: 0.08, sz: 0.62, color: '#22262a' }); W.addCirc(x, z, 0.32, 1); }
      else if (r < 0.75) { const [cx2, cz2] = at(2.2); if (!freeSpot(cx2, cz2)) continue; props.push({ x: cx2, y: 0.42, z: cz2, sx: 1.8, sy: 0.08, sz: 0.5, ry, color: '#8b5a2b' }); props.push({ x: cx2 + nx * 0.25, y: 0.62, z: cz2 + nz * 0.25, sx: 1.8, sy: 0.4, sz: 0.06, ry, color: '#8b5a2b' }); for (const k of [-0.75, 0.75]) props.push({ x: cx2 + p.dx * k, y: 0, z: cz2 + p.dz * k, sx: 0.08, sy: 0.42, sz: 0.4, ry, color: '#3d4247' }); W.addCirc(cx2, cz2, 0.6, 0.7); }
      else if (r < 0.85 && W.districtAt(x, z) !== 'Coral Gables') { props.push({ x, y: 0, z, sx: 0.08, sy: 1.15, sz: 0.08, color: '#7a8087' }); props.push({ x, y: 1.15, z, sx: 0.22, sy: 0.32, sz: 0.16, ry, color: '#c9d1d9' }); }
    }
  }
  // ---- Materialien ----
  const lam = (o) => new THREE.MeshLambertMaterial(o);
  const tA = tex(asphaltCanvas('main')), tR = tex(asphaltCanvas('ring')), tP = tex(plainAsphaltCanvas()), tW = tex(pavingCanvas());
  const off = (m, f) => { m.polygonOffset = true; m.polygonOffsetFactor = f; m.polygonOffsetUnits = f; return m; };
  scene.add(asph.mesh(off(lam({ map: tA }), -1)));
  scene.add(ring.mesh(off(lam({ map: tR }), -1)));
  scene.add(patch.mesh(off(lam({ map: tP }), -1)));
  scene.add(mark.mesh(off(lam({ color: '#ececec' }), -3)));
  scene.add(dark.mesh(off(lam({ color: '#2a2c30' }), -3)));
  scene.add(walk.mesh(off(lam({ map: tW }), -2)));
  scene.add(wfan.mesh(off(lam({ map: tW }), -2)));
  const cm = curb.mesh(lam({ color: '#d9d5cc', side: THREE.DoubleSide })); cm.castShadow = false; scene.add(cm);
  // Brunnen im Kreisverkehr
  const R = W.RBT, g = new THREE.Group();
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.8, 0.7, 32), lam({ color: '#e8e1d3' })); basin.position.y = 0.35; g.add(basin);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(6.0, 6.0, 0.1, 32), lam({ color: '#4fc3e8', emissive: '#0a3a4a' })); water.position.y = 0.72; g.add(water);
  const col2 = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 2.6, 12), lam({ color: '#e8e1d3' })); col2.position.y = 1.6; g.add(col2);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 0.6, 0.5, 20), lam({ color: '#e8e1d3' })); bowl.position.y = 2.9; g.add(bowl);
  const jet = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.2, 10, 1, true), new THREE.MeshLambertMaterial({ color: '#cfefff', transparent: true, opacity: 0.6 })); jet.position.y = 4.2; g.add(jet);
  g.position.set(R.x, 0, R.z); scene.add(g);
  return { jet };
}

// Straßen in die Bodentextur malen (für Minikarte und als Untergrund)
export function paintRoads(ctx, S) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const e of W.edges) {
    ctx.strokeStyle = '#3e4146'; ctx.lineWidth = e.half * 2 * S; ctx.beginPath();
    e.pts.forEach(([x, z], i) => (i ? ctx.lineTo((x - W.WX0) * S, (z - W.WZ0) * S) : ctx.moveTo((x - W.WX0) * S, (z - W.WZ0) * S))); ctx.stroke();
  }
}
