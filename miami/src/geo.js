// Geometrie-Helfer: Block-Modelle mit Vertex-Farben, zusammengeführt zu je einem Mesh (= 1 Draw-Call).
import * as THREE from 'three';

const _c = new THREE.Color();
export function colorize(g, color) {
  if (g.index) g = g.toNonIndexed();
  _c.set(color);
  const n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  if (g.attributes.uv) g.deleteAttribute('uv');
  return g;
}
export function box(w, h, d, x, y, z, color, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry);
  g.translate(x, y, z);
  return colorize(g, color);
}
export function cyl(rt, rb, h, seg, x, y, z, color, rx = 0, rz = 0) {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg);
  if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  return colorize(g, color);
}
export function blob(r, x, y, z, color, sx = 1, sy = 1, sz = 1, detail = 0) {
  const g = new THREE.IcosahedronGeometry(r, detail);
  g.scale(sx, sy, sz); g.translate(x, y, z);
  return colorize(g, color);
}
export function merge(geos) {
  let n = 0; for (const g of geos) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
  let o = 0;
  for (const g of geos) {
    pos.set(g.attributes.position.array, o * 3);
    nor.set(g.attributes.normal.array, o * 3);
    col.set(g.attributes.color.array, o * 3);
    o += g.attributes.position.count; g.dispose();
  }
  const m = new THREE.BufferGeometry();
  m.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  m.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  m.setAttribute('color', new THREE.BufferAttribute(col, 3));
  m.computeBoundingSphere();
  return m;
}
export function transformAll(geos, fn) { for (const g of geos) fn(g); return geos; }

// ---------- Figur (Minecraft-artig) ----------
// Teile als einzelne Geometrien mit Drehpunkt im Ursprung (für Animation und Instancing)
export const PERSON = {
  head: () => { const g = new THREE.BoxGeometry(0.44, 0.44, 0.44); g.translate(0, 0.22, 0); return g; },
  hair: () => { const g = new THREE.BoxGeometry(0.47, 0.14, 0.47); g.translate(0, 0.42, -0.02); return g; },
  torso: () => { const g = new THREE.BoxGeometry(0.56, 0.7, 0.3); g.translate(0, 0.35, 0); return g; },
  arm: () => { const g = new THREE.BoxGeometry(0.18, 0.7, 0.2); g.translate(0, -0.33, 0); return g; },
  leg: () => { const g = new THREE.BoxGeometry(0.24, 0.8, 0.26); g.translate(0, -0.4, 0); return g; },
};
export const PIV = { torso: [0, 0.8, 0], head: [0, 1.5, 0], hair: [0, 1.5, 0], armL: [0.37, 1.46, 0], armR: [-0.37, 1.46, 0], legL: [0.13, 0.8, 0], legR: [-0.13, 0.8, 0] };

// ---------- Palme ----------
function leaf(w, len, color) {
  const g = new THREE.PlaneGeometry(w, len); g.rotateX(-Math.PI / 2); g.translate(0, 0, len / 2);
  return colorize(g, color);
}
export function palmCrownGeo() {
  const parts = [];
  const n = 8;
  for (let k = 0; k < n; k++) {
    const s1 = leaf(0.6, 1.8, k % 2 ? '#3f8f3a' : '#57a843'); s1.rotateX(-0.28);
    const s2 = leaf(0.46, 1.9, k % 2 ? '#357a31' : '#4c9a3b'); s2.rotateX(0.75);
    s2.translate(0, Math.sin(0.28) * 1.8, Math.cos(0.28) * 1.8);
    const a = (k / n) * Math.PI * 2 + (k % 2) * 0.2;
    s1.rotateY(a); s2.rotateY(a);
    parts.push(s1, s2);
  }
  parts.push(blob(0.28, 0.15, -0.2, 0.1, '#6b4a24'), blob(0.25, -0.15, -0.25, -0.05, '#7a5629'));
  return merge(parts);
}
// Sägegras-Büschel: 3 schmale Halm-Dreiecke
export function grassTuftGeo() {
  const pos = [], nor = [], col = [];
  for (let k = 0; k < 3; k++) {
    const a = k * 2.1, ca = Math.cos(a), sa = Math.sin(a), lean = 0.25;
    const w = 0.16, h = 1.3;
    const p0 = [-w * ca, 0, w * sa], p1 = [w * ca, 0, -w * sa], p2 = [sa * lean, h, ca * lean];
    pos.push(...p0, ...p1, ...p2);
    for (let i = 0; i < 3; i++) { nor.push(sa * 0.3, 0.9, ca * 0.3); col.push(1, 1, 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

// ---------- Fahrzeuge ----------
const DARK = '#15181c', GLASS = '#1e2f3c', CHROME = '#c9ced4';
function wheels(xw, zf, zb, r = 0.38, y = 0.38) {
  return [[xw, zf], [-xw, zf], [xw, zb], [-xw, zb]].map(([x, z]) => cyl(r, r, 0.3, 10, x, y, z, DARK, 0, Math.PI / 2));
}
export const VEH = {
  sports: { len: 4.4, wid: 1.9, max: 75, acc: 20, grip: 7, shallow: 0.3, land: true },
  compact: { len: 3.6, wid: 1.7, max: 45.8, acc: 14, grip: 6.5, shallow: 0.3, land: true },
  suv: { len: 4.8, wid: 2.1, max: 51.4, acc: 15, grip: 5.5, shallow: 0.65, land: true },
  van: { len: 5.4, wid: 2.1, max: 41.7, acc: 11, grip: 5, shallow: 0.45, land: true },
  muscle: { len: 4.9, wid: 2.0, max: 77.8, acc: 22, grip: 5.2, shallow: 0.3, land: true },
  cabrio: { len: 4.4, wid: 1.9, max: 69.4, acc: 19, grip: 7, shallow: 0.3, land: true },
  luxury: { len: 5.4, wid: 2.0, max: 66.7, acc: 16, grip: 7, shallow: 0.35, land: true },
  super: { len: 4.6, wid: 2.05, max: 94.4, acc: 28, grip: 8.5, shallow: 0.25, land: true },
  taxi: { len: 4.8, wid: 2.0, max: 52.8, acc: 14, grip: 6, shallow: 0.35, land: true },
  sedan: { len: 4.7, wid: 2.0, max: 52.8, acc: 14, grip: 6, shallow: 0.35, land: true },
  police: { len: 4.8, wid: 2.0, max: 63.9, acc: 18, grip: 6.5, shallow: 0.35, land: true },
  pickup: { len: 5.2, wid: 2.1, max: 48.6, acc: 14, grip: 5, shallow: 0.7, land: true },
  airboat: { len: 5.0, wid: 2.4, max: 26, acc: 12, grip: 1.6, water: true, marsh: true },
  speedboat: { len: 6.2, wid: 2.3, max: 38, acc: 14, grip: 1.3, water: true },
};

// ---------- Autos v2: Seitenprofil als gerundete Extrusion, Radläufe, Felgen, Scheiben mit Säulen, Anbauteile ----------
// Profil (z = Längsachse, vorne +z; y = Höhe) wird über die Breite extrudiert.
function extrudeProfile(pts, width, color, bevel = 0.06) {
  const s = new THREE.Shape(); pts.forEach(([z, y], i) => (i ? s.lineTo(-z, y) : s.moveTo(-z, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.05, width - 2 * bevel), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 4 });
  g.rotateY(Math.PI / 2); g.translate(-width / 2 + bevel, 0, 0);
  return colorize(g, color);
}
const seg2 = (z0, y0, z1, y1, x, w, t, color) => {   // schräger Balken zwischen zwei Profilpunkten (Säulen)
  const L = Math.hypot(z1 - z0, y1 - y0), g = new THREE.BoxGeometry(w, t, L);
  g.rotateX(-Math.atan2(y1 - y0, z1 - z0)); g.translate(x, (y0 + y1) / 2, (z0 + z1) / 2); return colorize(g, color);
};
function wheelSet(xw, zf, zb, r, wid = 0.3, rim = CHROME) {
  const out = [];
  for (const [x, z] of [[xw, zf], [-xw, zf], [xw, zb], [-xw, zb]]) {
    const sx = Math.sign(x);
    out.push(cyl(r, r, wid, 16, x, r, z, DARK, 0, Math.PI / 2));                                   // Reifen
    out.push(cyl(r * 0.64, r * 0.64, 0.04, 14, x + sx * (wid / 2), r, z, rim, 0, Math.PI / 2));    // Felge
    out.push(cyl(r * 0.2, r * 0.2, 0.05, 8, x + sx * (wid / 2 + 0.02), r, z, '#5c636b', 0, Math.PI / 2));   // Nabe
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; out.push(box(0.03, r * 0.5, 0.08, x + sx * (wid / 2 + 0.01), r + Math.cos(a) * r * 0.36, z + Math.sin(a) * r * 0.36, '#8d949b', a)); }   // Speichen
  }
  return out;
}
function arches(W, zf, zb, r) {   // dunkle Radläufe als Halbscheiben an der Karosserieseite
  const out = [];
  for (const z of [zf, zb]) { const g = new THREE.CylinderGeometry(r + 0.1, r + 0.1, W + 0.03, 14, 1, false, -Math.PI / 2, Math.PI); g.rotateZ(Math.PI / 2); g.translate(0, r, z); out.push(colorize(g, '#0b0d10')); }
  return out;
}
const CARS = {
  sedan:   { L: 4.7, W: 2.0, yb: 0.32, bump: 0.72, hoodF: 0.86, belt: 1.0, roof: 1.55, zW: 0.95, zRf: 0.2, zRb: -1.0, zC: -1.55, trunk: 0.98, r: 0.38, zf: 1.5, zb: -1.5 },
  compact: { L: 3.6, W: 1.7, yb: 0.3, bump: 0.7, hoodF: 0.84, belt: 0.98, roof: 1.58, zW: 0.85, zRf: 0.2, zRb: -1.3, zC: -1.72, trunk: 1.0, r: 0.34, zf: 1.15, zb: -1.15, hatch: true },
  sports:  { L: 4.4, W: 1.9, yb: 0.24, bump: 0.55, hoodF: 0.64, belt: 0.84, roof: 1.24, zW: 0.6, zRf: -0.15, zRb: -0.75, zC: -1.5, trunk: 0.86, r: 0.36, zf: 1.4, zb: -1.35, spoiler: true },
  super:   { L: 4.6, W: 2.05, yb: 0.2, bump: 0.42, hoodF: 0.5, belt: 0.76, roof: 1.12, zW: 0.75, zRf: 0.05, zRb: -0.55, zC: -1.55, trunk: 0.86, r: 0.36, zf: 1.45, zb: -1.45, wing: true },
  muscle:  { L: 4.9, W: 2.0, yb: 0.3, bump: 0.7, hoodF: 0.86, belt: 0.96, roof: 1.38, zW: 0.65, zRf: 0.05, zRb: -0.8, zC: -1.3, trunk: 0.96, r: 0.42, zf: 1.6, zb: -1.55, scoop: true, stripes: true },
  cabrio:  { L: 4.4, W: 1.9, yb: 0.26, bump: 0.58, hoodF: 0.68, belt: 0.86, roof: 1.22, zW: 0.65, zRf: 0.3, zRb: 0.3, zC: 0.3, trunk: 0.88, r: 0.36, zf: 1.4, zb: -1.35, open: true },
  luxury:  { L: 5.4, W: 2.0, yb: 0.32, bump: 0.8, hoodF: 0.92, belt: 1.06, roof: 1.6, zW: 1.15, zRf: 0.35, zRb: -1.25, zC: -1.8, trunk: 1.04, r: 0.42, zf: 1.75, zb: -1.7, chrome: true },
  suv:     { L: 4.8, W: 2.1, yb: 0.48, bump: 1.0, hoodF: 1.16, belt: 1.32, roof: 2.06, zW: 1.15, zRf: 0.65, zRb: -2.1, zC: -2.3, trunk: 1.32, r: 0.5, zf: 1.6, zb: -1.6, rails: true, hatch: true },
  van:     { L: 5.4, W: 2.1, yb: 0.42, bump: 0.95, hoodF: 1.2, belt: 1.38, roof: 2.55, zW: 2.0, zRf: 1.45, zRb: -2.62, zC: -2.68, trunk: 1.38, r: 0.45, zf: 1.8, zb: -1.9, cargo: true },
  pickup:  { L: 5.2, W: 2.1, yb: 0.48, bump: 1.0, hoodF: 1.16, belt: 1.32, roof: 1.98, zW: 1.4, zRf: 0.95, zRb: -0.15, zC: -0.3, trunk: 1.32, r: 0.5, zf: 1.7, zb: -1.6, bed: true },
};
CARS.taxi = { ...CARS.sedan, taxi: true }; CARS.police = { ...CARS.sedan, police: true };
function carGeo(type, color) {
  const S = CARS[type], { L, W, yb, bump, hoodF, belt, roof, zW, zRf, zRb, zC, trunk, r, zf, zb } = S, F = L / 2, B = -L / 2;
  const body = S.police ? '#f4f6f8' : color, dark = '#1a1d21', trim = S.chrome || S.police || type === 'sedan' || type === 'taxi' ? CHROME : dark;
  const p = [], l = [];
  // Unterbau / Karosserie
  const top = S.bed ? [[zC, belt], [zC - 0.05, 1.0], [B + 0.1, 1.0], [B, 0.95]] : S.hatch ? [[zC, belt], [B + 0.08, trunk], [B, trunk - 0.25]] : [[zC, belt], [B + 0.35, trunk], [B + 0.05, trunk - 0.06], [B, trunk - 0.3]];
  p.push(extrudeProfile([[F, yb + 0.05], [F, bump], [F - 0.12, hoodF - 0.04], [F - 0.4, hoodF], [zW, belt], ...top, [B, yb + 0.05], [zb - r - 0.15, yb], [zf + r + 0.15, yb]], W, body, 0.08));
  p.push(...arches(W, zf, zb, r));
  // Glashaus
  if (!S.open) {
    const gw = W * 0.86, glassCol = S.cargo ? body : GLASS;
    p.push(extrudeProfile([[zW, belt - 0.02], [zRf, roof], [zRb, roof], [zC, belt - 0.02]], gw, glassCol, 0.04));
    p.push(box(gw + 0.04, 0.07, zRf - zRb + 0.05, 0, roof + 0.02, (zRf + zRb) / 2, body));           // Dach
    for (const sx of [-1, 1]) {
      const x = sx * (gw / 2 + 0.01);
      p.push(seg2(zW, belt, zRf, roof, x, 0.07, 0.09, body));                                            // A-Säule
      p.push(seg2(zRb, roof, zC, belt, x, 0.07, 0.12, body));                                            // C-Säule
      if (zRf - zRb > 1.0 && !S.cargo) p.push(box(0.07, roof - belt, 0.12, x, (roof + belt) / 2, (zRf + zRb) / 2 - 0.1, body));   // B-Säule
    }
    if (S.cargo) {   // Transporter: nur vorne Fenster
      for (const sx of [-1, 1]) p.push(box(0.04, (roof - belt) * 0.6, 0.8, sx * (gw / 2 + 0.03), belt + (roof - belt) * 0.42, zW - 0.55, GLASS));
      p.push(seg2(zW + 0.02, belt + 0.05, zRf + 0.02, roof - 0.1, 0, gw * 0.92, 0.04, GLASS));
    }
  } else {   // Cabrio: Windschutzscheibe, Sitze, Überrollbügel
    p.push(seg2(zW, belt, zW - 0.35, belt + 0.42, 0, W * 0.84, 0.05, '#9fd3ff'));
    for (const sx of [-0.42, 0.42]) { p.push(box(0.5, 0.12, 0.55, sx, belt - 0.05, -0.35, '#7a4b2a'), box(0.5, 0.55, 0.14, sx, belt + 0.2, -0.65, '#7a4b2a'), box(0.3, 0.16, 0.12, sx, belt + 0.55, -0.68, '#7a4b2a')); }
    p.push(box(W * 0.86, 0.05, 1.6, 0, belt - 0.12, -0.3, '#2b2b2b'));
    p.push(box(0.45, 0.06, 0.06, 0.42, belt + 0.15, 0.2, '#2b2b2b'), cyl(0.17, 0.17, 0.04, 12, 0.42, belt + 0.25, 0.12, '#2b2b2b', 1.2));   // Lenkrad
  }
  // Stoßfänger, Grill, Kennzeichen, Seitenschweller
  p.push(box(W + 0.04, 0.2, 0.22, 0, yb + 0.14, F - 0.02, trim), box(W + 0.04, 0.2, 0.22, 0, yb + 0.14, B + 0.02, trim));
  p.push(box(W * 0.5, (bump - yb) * 0.32, 0.05, 0, yb + (bump - yb) * 0.6, F + 0.02, '#0b0d10'));
  for (let k = 1; k <= 3; k++) p.push(box(W * 0.48, 0.02, 0.06, 0, yb + (bump - yb) * (0.48 + k * 0.06), F + 0.03, trim));
  p.push(box(0.52, 0.12, 0.03, 0, yb + 0.3, F + 0.12, '#f8f9fa'), box(0.52, 0.12, 0.03, 0, yb + 0.42, B - 0.12, '#ffd23f'));
  p.push(box(W + 0.03, 0.08, zf - zb - 2 * r - 0.3, 0, yb + 0.06, (zf + zb) / 2, '#0b0d10'));
  // Spiegel, Türgriffe, Türfugen
  for (const sx of [-1, 1]) {
    p.push(box(0.2, 0.12, 0.08, sx * (W / 2 + 0.1), belt + 0.1, zW - 0.12, body), box(0.06, 0.1, 0.1, sx * (W / 2 + 0.03), belt + 0.06, zW - 0.12, dark));
    const zd = S.open ? [0.0] : zRf - zRb > 1.0 ? [(zW + zRf) / 2 - 0.3, (zRb + zC) / 2] : [(zW + zC) / 2];
    for (const z of zd) p.push(box(0.03, 0.05, 0.2, sx * (W / 2 + 0.01), belt - 0.12, z, trim));
    for (const z of (zRf - zRb > 1.0 && !S.open ? [zW - 0.05, (zRf + zRb) / 2 - 0.1, zC + 0.1] : [zW - 0.05, zC + 0.1])) p.push(box(0.02, belt - yb - 0.2, 0.025, sx * (W / 2 + 0.005), (belt + yb) / 2 + 0.02, z, '#0b0d10'));
  }
  // Auspuff
  p.push(cyl(0.06, 0.06, 0.25, 8, W * 0.3, yb + 0.05, B - 0.05, CHROME, Math.PI / 2));
  if (type === 'muscle' || type === 'super' || type === 'sports') p.push(cyl(0.06, 0.06, 0.25, 8, -W * 0.3, yb + 0.05, B - 0.05, CHROME, Math.PI / 2));
  // Typ-Besonderheiten
  if (S.spoiler) p.push(box(W * 0.85, 0.05, 0.3, 0, trunk + 0.18, B + 0.25, dark), box(0.06, 0.18, 0.06, W * 0.35, trunk + 0.08, B + 0.25, dark), box(0.06, 0.18, 0.06, -W * 0.35, trunk + 0.08, B + 0.25, dark));
  if (S.wing) { p.push(box(W * 0.95, 0.06, 0.45, 0, trunk + 0.42, B + 0.3, dark), box(0.08, 0.42, 0.1, W * 0.32, trunk + 0.2, B + 0.3, dark), box(0.08, 0.42, 0.1, -W * 0.32, trunk + 0.2, B + 0.3, dark)); for (const sx of [-1, 1]) p.push(box(0.06, 0.26, 1.1, sx * (W / 2 + 0.02), belt - 0.25, zb + 0.9, dark)); }
  if (S.scoop) p.push(box(0.6, 0.16, 0.9, 0, hoodF + 0.12, (F + zW) / 2 + 0.1, dark));
  if (S.stripes) for (const sx of [-0.25, 0.25]) { p.push(box(0.22, 0.02, F - zW + 0.2, sx, hoodF + 0.08, (F + zW) / 2, '#ffffff')); p.push(box(0.22, 0.02, zRf - zRb, sx, roof + 0.06, (zRf + zRb) / 2, '#ffffff')); }
  if (S.rails) for (const sx of [-1, 1]) p.push(box(0.06, 0.08, zRf - zRb - 0.2, sx * W * 0.38, roof + 0.1, (zRf + zRb) / 2, '#6c757d'));
  if (S.chrome) p.push(box(0.04, 0.03, zW - zC, W / 2 + 0.03, belt - 0.02, (zW + zC) / 2, CHROME), box(0.04, 0.03, zW - zC, -W / 2 - 0.03, belt - 0.02, (zW + zC) / 2, CHROME), cyl(0.06, 0.06, 0.12, 8, 0, hoodF + 0.06, F - 0.25, CHROME));
  if (S.bed) { for (const sx of [-1, 1]) p.push(box(0.1, 0.38, zC - B, sx * (W / 2 - 0.05), 1.15, (zC + B) / 2, body)); p.push(box(W, 0.38, 0.1, 0, 1.15, B + 0.05, body), box(W - 0.2, 0.04, zC - B - 0.1, 0, 1.0, (zC + B) / 2, '#3a3026')); }
  if (S.cargo) { p.push(box(0.03, 0.04, 1.6, W / 2 + 0.01, (belt + roof) / 2, -0.6, '#0b0d10'), box(0.03, 0.04, 1.6, W / 2 + 0.01, (belt + roof) / 2 + 0.2, -0.6, '#0b0d10')); p.push(box(0.03, roof - yb - 0.3, 0.03, 0, (roof + yb) / 2, B - 0.01, '#0b0d10')); }
  if (S.taxi) { p.push(box(0.75, 0.24, 0.32, 0, roof + 0.16, (zRf + zRb) / 2, '#fff9c0')); for (let k = 0; k < 10; k++) for (const sx of [-1, 1]) p.push(box(0.02, 0.1, 0.2, sx * (W / 2 + 0.02), belt - 0.2 + (k % 2) * 0.1, zW - 0.1 - k * 0.24, '#111111')); }
  if (S.police) { for (const sx of [-1, 1]) p.push(box(0.02, belt - yb - 0.25, 2.0, sx * (W / 2 + 0.01), (belt + yb) / 2 + 0.05, -0.1, '#1d5b3a')); p.push(box(W * 0.95, 0.03, F - zW, 0, hoodF + 0.05, (F + zW) / 2, '#1d5b3a')); p.push(box(1.4, 0.1, 0.4, 0, roof + 0.08, (zRf + zRb) / 2, '#2b2b2b')); }
  p.push(...wheelSet(W / 2 - 0.12, zf, zb, r, 0.3, S.chrome || type === 'super' || type === 'sports' ? CHROME : type === 'muscle' ? '#ffd23f' : '#b8bec4'));
  // Lichter (unbeleuchtet als eigenes Mesh)
  const hy = (bump + hoodF) / 2;
  l.push(box(0.42, 0.13, 0.05, W * 0.33, hy, F + 0.01, '#fff6c8'), box(0.42, 0.13, 0.05, -W * 0.33, hy, F + 0.01, '#fff6c8'));
  l.push(box(0.12, 0.05, 0.04, W * 0.42, yb + 0.25, F + 0.02, '#ffb703'), box(0.12, 0.05, 0.04, -W * 0.42, yb + 0.25, F + 0.02, '#ffb703'));
  const ty = S.bed ? 0.95 : trunk - 0.18;
  if (S.wing || S.stripes) l.push(box(W * 0.8, 0.08, 0.05, 0, ty, B - 0.01, '#ff2020')); else l.push(box(0.4, 0.15, 0.05, W * 0.35, ty, B - 0.01, '#ff2020'), box(0.4, 0.15, 0.05, -W * 0.35, ty, B - 0.01, '#ff2020'));
  if (type === 'super') l.push(box(W * 0.85, 0.04, L * 0.8, 0, 0.12, 0, '#ff2fd0'));
  return { body: merge(p), lights: merge(l) };
}
export function vehicleGeo(type, color) {
  if (CARS[type]) return carGeo(type, color);
  const p = [], l = [];
  if (type === 'sports') {
    p.push(box(1.9, 0.45, 4.4, 0, 0.55, 0, color));
    p.push(box(1.8, 0.12, 1.5, 0, 0.83, 1.2, color));                // Motorhaube
    p.push(box(1.6, 0.42, 1.6, 0, 1.0, -0.35, GLASS));
    p.push(box(1.62, 0.06, 1.2, 0, 1.23, -0.45, color));             // Dach
    p.push(box(1.92, 0.12, 0.2, 0, 0.42, 2.2, DARK), box(1.92, 0.12, 0.2, 0, 0.42, -2.2, DARK));
    p.push(box(1.7, 0.08, 0.35, 0, 0.92, -2.05, DARK));               // Spoiler
    p.push(...wheels(0.88, 1.4, -1.35));
    l.push(box(0.45, 0.14, 0.05, 0.6, 0.62, 2.21, '#fff6c8'), box(0.45, 0.14, 0.05, -0.6, 0.62, 2.21, '#fff6c8'));
    l.push(box(0.5, 0.12, 0.05, 0.6, 0.62, -2.21, '#ff2020'), box(0.5, 0.12, 0.05, -0.6, 0.62, -2.21, '#ff2020'));
  } else if (type === 'super') {
    p.push(box(2.05, 0.4, 4.6, 0, 0.48, 0, color));
    p.push(box(1.9, 0.16, 1.7, 0, 0.72, 1.35, color, -0.12));                // flache Front
    p.push(box(1.5, 0.36, 1.5, 0, 0.86, -0.2, GLASS, 0.18));
    p.push(box(1.52, 0.06, 0.9, 0, 1.03, -0.35, color));
    p.push(box(1.9, 0.3, 1.2, 0, 0.78, -1.55, color));                       // Heck
    p.push(box(0.12, 0.32, 1.4, 1.0, 0.62, -0.6, DARK), box(0.12, 0.32, 1.4, -1.0, 0.62, -0.6, DARK));   // Lufteinlässe
    p.push(box(2.0, 0.06, 0.45, 0, 1.28, -2.05, DARK), box(0.1, 0.36, 0.1, 0.7, 1.08, -2.05, DARK), box(0.1, 0.36, 0.1, -0.7, 1.08, -2.05, DARK));  // Heckflügel
    p.push(box(2.06, 0.1, 0.25, 0, 0.32, 2.25, DARK), box(2.06, 0.14, 0.25, 0, 0.36, -2.25, DARK));
    p.push(...wheels(0.92, 1.45, -1.45, 0.36, 0.36));
    l.push(box(0.55, 0.08, 0.05, 0.62, 0.62, 2.31, '#e8f6ff'), box(0.55, 0.08, 0.05, -0.62, 0.62, 2.31, '#e8f6ff'));
    l.push(box(1.7, 0.08, 0.05, 0, 0.78, -2.31, '#ff2020'));
    l.push(box(1.8, 0.04, 3.8, 0, 0.12, 0, '#ff2fd0'));                       // Neon-Unterbodenlicht
  } else if (type === 'taxi' || type === 'sedan' || type === 'police') {
    const body = type === 'police' ? '#f4f6f8' : color;
    p.push(box(2.0, 0.6, 4.8, 0, 0.65, 0, body));
    p.push(box(1.8, 0.55, 2.3, 0, 1.22, -0.25, GLASS));
    p.push(box(1.82, 0.07, 2.0, 0, 1.52, -0.3, body));
    p.push(box(2.02, 0.14, 0.2, 0, 0.45, 2.4, CHROME), box(2.02, 0.14, 0.2, 0, 0.45, -2.4, CHROME));
    if (type === 'taxi') { p.push(box(0.7, 0.22, 0.3, 0, 1.66, -0.3, '#fff9c0')); p.push(box(2.03, 0.12, 4.0, 0, 0.75, 0, '#1a1a1a')); }
    if (type === 'police') { p.push(box(2.03, 0.3, 2.6, 0, 0.7, -0.1, '#1d5b3a')); }
    p.push(...wheels(0.92, 1.5, -1.5, 0.4, 0.4));
    l.push(box(0.45, 0.16, 0.05, 0.65, 0.75, 2.41, '#fff6c8'), box(0.45, 0.16, 0.05, -0.65, 0.75, 2.41, '#fff6c8'));
    l.push(box(0.45, 0.16, 0.05, 0.65, 0.75, -2.41, '#ff2020'), box(0.45, 0.16, 0.05, -0.65, 0.75, -2.41, '#ff2020'));
  } else if (type === 'compact') {
    p.push(box(1.7, 0.6, 3.6, 0, 0.6, 0, color), box(1.5, 0.62, 1.9, 0, 1.2, -0.2, GLASS), box(1.52, 0.07, 1.7, 0, 1.54, -0.25, color));
    p.push(box(1.72, 0.14, 0.18, 0, 0.42, 1.8, DARK), box(1.72, 0.14, 0.18, 0, 0.42, -1.8, DARK));
    p.push(...wheels(0.8, 1.15, -1.15, 0.34, 0.34));
    l.push(box(0.35, 0.18, 0.05, 0.55, 0.72, 1.81, '#fff6c8'), box(0.35, 0.18, 0.05, -0.55, 0.72, 1.81, '#fff6c8'), box(0.3, 0.16, 0.05, 0.6, 0.72, -1.81, '#ff2020'), box(0.3, 0.16, 0.05, -0.6, 0.72, -1.81, '#ff2020'));
  } else if (type === 'suv') {
    p.push(box(2.1, 0.9, 4.8, 0, 0.85, 0, color), box(1.95, 0.75, 3.0, 0, 1.65, -0.4, GLASS), box(1.97, 0.08, 2.9, 0, 2.06, -0.4, color));
    p.push(box(1.6, 0.08, 0.1, 0, 2.16, 0.4, '#444'), box(1.6, 0.08, 0.1, 0, 2.16, -1.2, '#444'), box(2.12, 0.25, 0.25, 0, 0.5, 2.4, DARK), box(2.12, 0.25, 0.25, 0, 0.5, -2.4, DARK));
    p.push(...wheels(0.98, 1.6, -1.6, 0.5, 0.5));
    l.push(box(0.5, 0.2, 0.05, 0.7, 1.05, 2.41, '#fff6c8'), box(0.5, 0.2, 0.05, -0.7, 1.05, 2.41, '#fff6c8'), box(0.3, 0.35, 0.05, 0.85, 1.1, -2.41, '#ff2020'), box(0.3, 0.35, 0.05, -0.85, 1.1, -2.41, '#ff2020'));
  } else if (type === 'van') {
    p.push(box(2.1, 2.1, 4.0, 0, 1.45, -0.7, color), box(2.1, 1.1, 1.4, 0, 0.95, 2.0, color), box(1.9, 0.7, 0.1, 0, 1.75, 1.32, GLASS, -0.25));
    p.push(box(2.12, 0.5, 2.6, 0, 1.6, -0.9, '#ffffff'), box(2.12, 0.2, 0.2, 0, 0.45, 2.7, DARK));
    p.push(...wheels(0.98, 1.8, -1.9, 0.45, 0.45));
    l.push(box(0.4, 0.2, 0.05, 0.7, 1.0, 2.71, '#fff6c8'), box(0.4, 0.2, 0.05, -0.7, 1.0, 2.71, '#fff6c8'), box(0.25, 0.4, 0.05, 0.9, 1.0, -2.71, '#ff2020'), box(0.25, 0.4, 0.05, -0.9, 1.0, -2.71, '#ff2020'));
  } else if (type === 'muscle') {
    p.push(box(2.0, 0.55, 4.9, 0, 0.6, 0, color), box(1.9, 0.12, 2.1, 0, 0.93, 1.3, color), box(0.6, 0.18, 1.0, 0, 1.05, 1.3, DARK));
    p.push(box(1.6, 0.45, 1.6, 0, 1.12, -0.5, GLASS), box(1.62, 0.07, 1.4, 0, 1.38, -0.6, color));
    p.push(box(0.25, 0.02, 4.92, 0.3, 0.89, 0, '#ffffff'), box(0.25, 0.02, 4.92, -0.3, 0.89, 0, '#ffffff'));
    p.push(box(2.02, 0.15, 0.2, 0, 0.45, 2.45, CHROME), box(2.02, 0.15, 0.2, 0, 0.45, -2.45, CHROME));
    p.push(...wheels(0.92, 1.6, -1.55, 0.42, 0.42));
    l.push(box(0.35, 0.18, 0.05, 0.7, 0.68, 2.46, '#fff6c8'), box(0.35, 0.18, 0.05, -0.7, 0.68, 2.46, '#fff6c8'), box(0.6, 0.12, 0.05, 0.55, 0.7, -2.46, '#ff2020'), box(0.6, 0.12, 0.05, -0.55, 0.7, -2.46, '#ff2020'));
  } else if (type === 'cabrio') {
    p.push(box(1.9, 0.5, 4.4, 0, 0.55, 0, color), box(1.8, 0.1, 1.4, 0, 0.82, 1.3, color));
    p.push(box(1.7, 0.4, 0.06, 0, 1.0, 0.45, '#9fd3ff', -0.4), box(0.5, 0.45, 0.5, 0.4, 0.95, -0.4, '#f1e4c3'), box(0.5, 0.45, 0.5, -0.4, 0.95, -0.4, '#f1e4c3'));
    p.push(box(1.92, 0.12, 0.2, 0, 0.42, 2.2, DARK), box(1.92, 0.12, 0.2, 0, 0.42, -2.2, DARK));
    p.push(...wheels(0.88, 1.4, -1.35));
    l.push(box(0.45, 0.14, 0.05, 0.6, 0.62, 2.21, '#fff6c8'), box(0.45, 0.14, 0.05, -0.6, 0.62, 2.21, '#fff6c8'), box(0.5, 0.12, 0.05, 0.6, 0.62, -2.21, '#ff2020'), box(0.5, 0.12, 0.05, -0.6, 0.62, -2.21, '#ff2020'));
  } else if (type === 'luxury') {
    p.push(box(2.0, 0.65, 5.4, 0, 0.68, 0, color), box(1.85, 0.55, 2.8, 0, 1.28, -0.4, GLASS), box(1.87, 0.07, 2.6, 0, 1.58, -0.45, color));
    p.push(box(1.0, 0.45, 0.06, 0, 0.75, 2.71, CHROME), box(2.02, 0.06, 5.0, 0, 0.98, 0, CHROME), box(0.08, 0.2, 0.08, 0, 1.12, 2.55, CHROME));
    p.push(...wheels(0.92, 1.75, -1.7, 0.42, 0.42));
    l.push(box(0.45, 0.14, 0.05, 0.72, 0.82, 2.71, '#e8f6ff'), box(0.45, 0.14, 0.05, -0.72, 0.82, 2.71, '#e8f6ff'), box(0.55, 0.12, 0.05, 0.62, 0.85, -2.71, '#ff2020'), box(0.55, 0.12, 0.05, -0.62, 0.85, -2.71, '#ff2020'));
  } else if (type === 'pickup') {
    p.push(box(2.1, 0.7, 5.2, 0, 0.85, 0, color));
    p.push(box(1.95, 0.65, 1.7, 0, 1.5, 0.55, GLASS));
    p.push(box(1.97, 0.08, 1.5, 0, 1.84, 0.5, color));
    p.push(box(1.9, 0.08, 2.2, 0, 1.22, -1.4, '#3a3026'));              // Ladefläche
    p.push(box(0.1, 0.4, 2.3, 0.98, 1.4, -1.4, color), box(0.1, 0.4, 2.3, -0.98, 1.4, -1.4, color), box(2.0, 0.4, 0.1, 0, 1.4, -2.55, color));
    p.push(...wheels(0.98, 1.7, -1.6, 0.5, 0.5));
    l.push(box(0.45, 0.18, 0.05, 0.7, 1.0, 2.61, '#fff6c8'), box(0.45, 0.18, 0.05, -0.7, 1.0, 2.61, '#fff6c8'));
    l.push(box(0.3, 0.25, 0.05, 0.85, 1.0, -2.61, '#ff2020'), box(0.3, 0.25, 0.05, -0.85, 1.0, -2.61, '#ff2020'));
  } else if (type === 'airboat') {
    p.push(box(2.4, 0.35, 5.0, 0, 0.2, 0, '#5f6f4a'));
    p.push(box(2.4, 0.3, 0.8, 0, 0.35, 2.6, '#5f6f4a', -0.5));
    p.push(box(0.6, 0.12, 0.6, 0, 1.4, -0.3, '#2b2b2b'), box(0.1, 1.0, 0.1, 0.25, 0.9, -0.3, CHROME), box(0.1, 1.0, 0.1, -0.25, 0.9, -0.3, CHROME));
    p.push(box(0.6, 0.6, 0.12, 0, 1.75, -0.6, '#2b2b2b'));
    p.push(box(0.9, 0.7, 0.9, 0, 0.75, -1.5, '#3a3a3a'));               // Motor
    const ring = new THREE.TorusGeometry(1.3, 0.06, 6, 20); ring.translate(0, 1.75, -2.05);
    p.push(colorize(ring, CHROME));
    p.push(box(0.08, 1.5, 0.08, 0.9, 1.0, -2.05, CHROME), box(0.08, 1.5, 0.08, -0.9, 1.0, -2.05, CHROME));
    p.push(box(0.05, 1.2, 0.6, 0, 1.6, -2.4, '#c0392b'));               // Ruder
    l.push(box(0.3, 0.15, 0.05, 0, 0.55, 2.95, '#fff6c8'));
  } else if (type === 'speedboat') {
    p.push(box(2.3, 0.8, 5.0, 0, 0.3, -0.6, '#f7f7f7'));
    const bow = box(1.63, 0.8, 1.63, 0, 0.3, 1.9, '#f7f7f7', 0, Math.PI / 4); p.push(bow);
    p.push(box(2.32, 0.18, 5.0, 0, 0.15, -0.6, color));
    p.push(box(1.7, 0.08, 3.6, 0, 0.71, -0.8, '#d9c8a5'));             // Deck
    p.push(box(1.8, 0.5, 0.08, 0, 1.0, 0.7, '#9fd3ff', -0.5));          // Windschutz
    p.push(box(0.6, 0.5, 0.6, 0.45, 0.95, -0.3, '#eeeeee'), box(0.6, 0.5, 0.6, -0.45, 0.95, -0.3, '#eeeeee'));
    p.push(box(0.6, 0.9, 0.5, 0, 0.4, -3.3, '#2b2b2b'));                // Außenborder
    l.push(box(0.2, 0.12, 0.05, 0.3, 0.75, 2.6, '#40ff60'), box(0.2, 0.12, 0.05, -0.3, 0.75, 2.6, '#ff3030'));
  }
  return { body: merge(p), lights: merge(l) };
}
export function propellerGeo() {
  return merge([box(0.18, 2.3, 0.06, 0, 0, 0, '#4a3a2a'), box(2.3, 0.18, 0.06, 0, 0, 0, '#4a3a2a', 0, 0, 0)]);
}

// ---------- Tiere ----------
export function gatorGeo() {
  const c = '#3f4a2a', b = '#59603a';
  return merge([
    box(0.75, 0.32, 1.6, 0, 0.18, 0, c),
    box(0.6, 0.26, 0.6, 0, 0.17, 1.05, c), box(0.42, 0.16, 0.8, 0, 0.12, 1.65, b),
    box(0.12, 0.1, 0.12, 0.18, 0.33, 1.25, '#c8c24a'), box(0.12, 0.1, 0.12, -0.18, 0.33, 1.25, '#c8c24a'),
    box(0.5, 0.24, 0.9, 0, 0.14, -1.2, c), box(0.32, 0.18, 0.9, 0, 0.12, -2.0, c), box(0.16, 0.12, 0.8, 0, 0.1, -2.75, c),
    box(0.22, 0.16, 0.38, 0.48, 0.08, 0.5, c), box(0.22, 0.16, 0.38, -0.48, 0.08, 0.5, c),
    box(0.22, 0.16, 0.38, 0.45, 0.08, -0.55, c), box(0.22, 0.16, 0.38, -0.45, 0.08, -0.55, c),
    box(0.5, 0.06, 1.4, 0, 0.36, 0, '#2f3820'),
  ]);
}
export function flamingoGeo(x, z, ry) {
  const pk = '#ff7fa6', dk = '#ff5c8e';
  const parts = [
    blob(0.38, 0, 1.25, 0, pk, 0.9, 0.7, 1.4),
    box(0.06, 1.0, 0.06, 0.08, 0.5, 0, '#e5527e'), box(0.06, 1.0, 0.06, -0.08, 0.5, 0.05, '#e5527e'),
    box(0.09, 0.55, 0.09, 0, 1.6, 0.4, pk, -0.3), box(0.09, 0.45, 0.09, 0, 1.95, 0.48, pk, 0.4),
    box(0.16, 0.16, 0.22, 0, 2.18, 0.42, pk), box(0.07, 0.08, 0.18, 0, 2.12, 0.58, '#222'),
    box(0.3, 0.12, 0.5, 0, 1.3, -0.45, dk),
  ];
  for (const p of parts) { p.rotateY(ry); p.translate(x, 0, z); }
  return parts;
}
export function egretGeo(x, z, ry) {
  const w = '#f6f6f2';
  const parts = [
    blob(0.3, 0, 1.0, 0, w, 0.8, 0.7, 1.4),
    box(0.05, 0.75, 0.05, 0.07, 0.38, 0, '#333'), box(0.05, 0.75, 0.05, -0.07, 0.38, 0, '#333'),
    box(0.08, 0.6, 0.08, 0, 1.4, 0.32, w, -0.25), box(0.14, 0.14, 0.2, 0, 1.72, 0.38, w),
    box(0.05, 0.05, 0.3, 0, 1.7, 0.6, '#e8b923'),
  ];
  for (const p of parts) { p.rotateY(ry); p.translate(x, 0, z); }
  return parts;
}
export function manateeGeo() {
  const c = '#7d8790';
  return merge([blob(0.8, 0, 0, 0, c, 1, 0.7, 2.0), blob(0.5, 0, 0.05, 1.55, c, 1, 0.8, 1.1),
    box(1.6, 0.12, 0.9, 0, 0, -2.0, c), box(0.5, 0.1, 0.3, 0.75, -0.2, 0.7, c, 0, 0, -0.5), box(0.5, 0.1, 0.3, -0.75, -0.2, 0.7, c, 0, 0, 0.5)]);
}
export function dolphinGeo() {
  const c = '#6f8fa8';
  return merge([blob(0.45, 0, 0, 0, c, 0.9, 0.9, 2.6), box(0.15, 0.12, 0.6, 0, -0.05, 1.45, c),
    box(0.08, 0.5, 0.4, 0, 0.45, -0.1, c, -0.5), box(1.0, 0.06, 0.35, 0, 0, -1.3, c), box(0.9, 0.06, 0.25, 0, -0.15, 0.3, c, 0, 0, 0)]);
}
export function birdGeo() {
  const w = '#f0f0ea';
  const l = box(1.1, 0.04, 0.35, 0.55, 0, 0, w); l.rotateZ(0.25);
  const r = box(1.1, 0.04, 0.35, -0.55, 0, 0, w); r.rotateZ(-0.25);
  return merge([l, r, box(0.18, 0.16, 0.8, 0, -0.05, 0.05, '#e9e4d8'), box(0.08, 0.06, 0.4, 0, -0.05, 0.6, '#e1a83a')]);
}

export const carMat = () => new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x3a3a3a });
