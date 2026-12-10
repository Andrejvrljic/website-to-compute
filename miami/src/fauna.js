// Mehr Tiere aus Miami/Florida – schlank: je Art EIN InstancedMesh, einfache Bewegung, beim ersten Begegnen ein Steckbrief-Toast.
// Weißer Ibis (Parks), Braunpelikan (Stege + Küste), Grüner Leguan (eingeschleppt), Meeresschildkröte (Küste), Florida-Panther (Sumpf, sehr scheu).
import * as THREE from 'three';
import * as W from './world.js';
import * as E from './entities.js';
import * as G from './geo.js';
import * as UI from './ui.js';
import * as M from './mission.js';

const B = G.box, TAU = Math.PI * 2;
let R = (() => { let s = 4242; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; })();
const rr = (a, b) => a + R() * (b - a);
const SPECIES = {};
const FACT = {
  ibis: '🪶 Weißer Ibis: Mit seinem gebogenen Schnabel stochert er im Rasen nach Insekten und Krebstierchen – in Miami gehört er in jeden Park.',
  pelican: '🐦 Braunpelikan: Er stürzt sich kopfüber ins Wasser und fängt Fische mit seinem Kehlsack. Auf den Stegen ruht er sich aus.',
  iguana: '🦎 Grüner Leguan: Eigentlich aus Mittel- und Südamerika – in Florida eingeschleppt und eine invasive Art. In kalten Nächten fallen sie manchmal starr von den Bäumen!',
  turtle: '🐢 Unechte Karettschildkröte: Sie legt ihre Eier an Floridas Stränden. Nachts sollen Strandlichter aus bleiben, damit die Jungen zum Meer finden.',
  panther: '🐆 Florida-Panther! Stark bedroht – in Freiheit leben nur noch etwa 120 bis 230 erwachsene Tiere. Er geht Menschen aus dem Weg.',
};
const GEO = {
  ibis: () => G.merge([G.blob(0.28, 0, 0.75, 0, '#f8f9fa', 1, 0.8, 1.5), B(0.04, 0.55, 0.04, 0.07, 0.3, 0, '#ff8fab'), B(0.04, 0.55, 0.04, -0.07, 0.3, 0, '#ff8fab'), B(0.07, 0.35, 0.07, 0, 1.0, 0.3, '#f8f9fa', -0.4), G.blob(0.1, 0, 1.18, 0.38, '#f8f9fa'), B(0.04, 0.04, 0.32, 0, 1.1, 0.6, '#ff6b8b', 0.5), B(0.2, 0.06, 0.25, 0, 0.82, -0.38, '#222')]),
  pelican: () => G.merge([G.blob(0.42, 0, 0.6, 0, '#8d8b85', 1, 0.85, 1.6), G.blob(0.3, 0, 0.62, -0.1, '#6c6a65', 1.4, 0.4, 1.2), B(0.12, 0.42, 0.12, 0, 0.95, 0.45, '#f1e9da', -0.2), G.blob(0.15, 0, 1.2, 0.55, '#f1e9da'), B(0.1, 0.06, 0.6, 0, 1.15, 0.92, '#d9a441'), B(0.08, 0.12, 0.45, 0, 1.05, 0.85, '#c88d2f'), B(0.06, 0.25, 0.06, 0.12, 0.15, 0, '#3d3d3d'), B(0.06, 0.25, 0.06, -0.12, 0.15, 0, '#3d3d3d')]),
  iguana: () => G.merge([G.blob(0.2, 0, 0.18, 0, '#5a9e3a', 1, 0.6, 2.2), G.blob(0.12, 0, 0.22, 0.48, '#6bb04a', 1, 0.8, 1.3), B(0.06, 0.06, 1.0, 0, 0.12, -0.9, '#4f8a33'), B(0.03, 0.08, 0.6, 0, 0.32, 0.05, '#3f6e29'), ...[[-0.18, 0.25], [0.18, 0.25], [-0.18, -0.25], [0.18, -0.25]].map(([x, z]) => B(0.18, 0.05, 0.06, x, 0.05, z, '#4f8a33'))]),
  turtle: () => G.merge([G.blob(0.55, 0, 0.1, 0, '#7a5230', 1, 0.35, 1.25), G.blob(0.18, 0, 0.08, 0.7, '#a7885c', 1, 0.8, 1.1), ...[[-0.55, 0.3, 0.4], [0.55, 0.3, -0.4], [-0.4, -0.45, 0], [0.4, -0.45, 0]].map(([x, z, r]) => B(0.45, 0.05, 0.18, x, 0.03, z, '#a7885c', 0, r))]),
  panther: () => G.merge([G.blob(0.32, 0, 0.75, 0, '#c19a6b', 1, 0.9, 2.2), G.blob(0.22, 0, 0.95, 0.78, '#c19a6b'), B(0.1, 0.08, 0.12, 0, 0.9, 0.98, '#2b2b2b'), B(0.08, 0.12, 0.05, 0.12, 1.15, 0.72, '#8a6a45'), B(0.08, 0.12, 0.05, -0.12, 1.15, 0.72, '#8a6a45'), B(0.07, 0.07, 0.9, 0, 0.8, -1.05, '#a5845c', 0.4), ...[[-0.15, 0.4], [0.15, 0.4], [-0.15, -0.4], [0.15, -0.4]].map(([x, z]) => B(0.1, 0.55, 0.1, x, 0.27, z, '#b08b5e'))]),
};
const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
const o = new THREE.Object3D(); o.rotation.order = 'YXZ';
function sample(pred, tries = 400) { for (let k = 0; k < tries; k++) { const x = rr(W.WX0 + 20, W.WX1 - 20), z = rr(W.WZ0 + 20, W.WZ1 - 20); if (pred(x, z)) return [x, z]; } return null; }
const land = (x, z) => !W.pointInBuilding(x, 1, z) && !W.onRoad(x, z, 1);
function add(kind, list, scene) {
  const im = new THREE.InstancedMesh(GEO[kind](), mat, list.length); im.castShadow = kind !== 'turtle'; im.frustumCulled = false; scene.add(im);
  list.forEach((a, i) => { o.position.set(a.x, a.fly ? 5 : a.sit ? 0.35 : kind === 'turtle' ? -0.35 : 0, a.z); o.rotation.set(0, a.h, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.instanceMatrix.needsUpdate = true; SPECIES[kind] = { im, list };
}
export function init(scene) {
  const T = W.T;
  // Ibisse in kleinen Gruppen auf Parkwiesen
  const ib = []; for (let g = 0; g < 9; g++) { const s0 = sample((x, z) => x > -400 && W.terrainAt(x, z) === T.GRASS && land(x, z)); if (!s0) continue; for (let k = 0; k < 5; k++) { const x = s0[0] + rr(-4, 4), z = s0[1] + rr(-4, 4); if (land(x, z)) ib.push({ ax: x, az: z }); } }
  // Pelikane auf den Stegen + einige im Gleitflug an der Küste
  const pe = []; for (const d of W.docks) for (let k = 0; k < 3; k++) pe.push({ ax: rr(d.x0 + 1, d.x1 - 1), az: k % 2 ? d.z0 : d.z1, sit: true });
  for (let k = 0; k < 5; k++) pe.push({ ax: 430 + rr(-10, 25), az: rr(-300, 300), fly: true, r: rr(20, 40), a: rr(0, TAU), sp: rr(0.15, 0.25) });
  // Leguane auf Wiesen und am Strand nahe Wasser
  const ig = []; for (let k = 0; k < 22; k++) { const s = sample((x, z) => { const t = W.terrainAt(x, z); return (t === T.GRASS || t === T.SAND) && land(x, z) && x > -430; }); if (s) ig.push({ ax: s[0], az: s[1] }); }
  // Meeresschildkröten im flachen Wasser vor dem Strand
  const tu = []; for (let k = 0; k < 7; k++) { const s = sample((x, z) => x > 250 && W.terrainAt(x, z) === T.DEEP && W.terrainAt(x - 18, z) === T.SAND, 4000); if (s) tu.push({ ax: s[0], az: s[1], r: rr(6, 14), a: rr(0, TAU), sp: rr(0.04, 0.08) }); }
  // Florida-Panther im Sumpfwald
  const pa = []; for (let k = 0; k < 2; k++) { const s = sample((x, z) => x < -470 && (W.terrainAt(x, z) === T.HAMMOCK || W.terrainAt(x, z) === T.MARSH)); if (s) pa.push({ ax: s[0], az: s[1] }); }
  for (const l of [ib, pe, ig, tu, pa]) for (const a of l) { a.x = a.ax; a.z = a.az; a.h = rr(0, TAU); a.t = rr(0, 5); a.flee = 0; a.ph = rr(0, 6); }
  add('ibis', ib, scene); add('pelican', pe, scene); add('iguana', ig, scene); add('turtle', tu, scene); add('panther', pa, scene);
}
const SPEED = { ibis: [0.5, 4.5, 5], iguana: [0.3, 5, 4], panther: [1.2, 9, 25] };   // wandern, fliehen, Fluchtabstand
export function update(dt, time) {
  const p = E.state.player, seen = (M.save.fauna = M.save.fauna || {});
  for (const [kind, S] of Object.entries(SPECIES)) {
    S.list.forEach((a, i) => {
      const dx = a.x - p.x, dz = a.z - p.z, dist = Math.hypot(dx, dz);
      if (!seen[kind] && dist < (kind === 'panther' ? 28 : kind === 'turtle' ? 14 : 7) && !p.inVeh) { seen[kind] = true; M.persist(); UI.toast(FACT[kind], 7); }
      if (dist > 160 && kind !== 'pelican') return;   // weit weg: nicht rechnen
      let y = 0, pitch = 0;
      if (kind === 'turtle') { a.a += a.sp * dt; a.x = a.ax + Math.cos(a.a) * a.r; a.z = a.az + Math.sin(a.a) * a.r; a.h = Math.atan2(-Math.sin(a.a), Math.cos(a.a)); y = -0.35 + Math.sin(time * 0.7 + a.ph) * 0.12; }
      else if (a.fly) { a.a += a.sp * dt; a.x = a.ax + Math.cos(a.a) * a.r; a.z = a.az + Math.sin(a.a) * a.r * 1.6; a.h = Math.atan2(-Math.sin(a.a), Math.cos(a.a) * 1.6); y = 5 + Math.sin(time + a.ph) * 0.6; }
      else if (a.sit) { a.h += Math.sin(time * 0.4 + a.ph) * 0.002; y = 0.35; }
      else {
        const [wsp, fsp, fd] = SPEED[kind];
        if (dist < fd && !(kind === 'panther' && p.inVeh && dist > 12)) a.flee = 2.5;
        if (a.flee > 0) { a.flee -= dt; const n = dist || 1; let nx = a.x + dx / n * fsp * dt, nz = a.z + dz / n * fsp * dt; if (land(nx, nz) || kind === 'panther') { a.x = nx; a.z = nz; } a.h = Math.atan2(dx, dz); a.ph += dt * 14; }
        else {
          a.t -= dt; if (a.t <= 0) { a.t = rr(2, 6); a.tx = a.ax + rr(-5, 5); a.tz = a.az + rr(-5, 5); }
          if (a.tx !== undefined) { const ex = a.tx - a.x, ez = a.tz - a.z, e = Math.hypot(ex, ez); if (e > 0.3) { a.x += ex / e * wsp * dt; a.z += ez / e * wsp * dt; a.h = Math.atan2(ex, ez); a.ph += dt * 6; } else if (kind === 'ibis') pitch = Math.max(0, Math.sin(time * 3 + i)) * 0.6; }
          // nicht zu weit vom Revier
          if (Math.hypot(a.x - a.ax, a.z - a.az) > 25) { a.ax = a.x; a.az = a.z; }
        }
        y = kind === 'ibis' ? Math.abs(Math.sin(a.ph)) * 0.04 : 0;
      }
      o.position.set(a.x, y, a.z); o.rotation.set(pitch, a.h, 0); o.updateMatrix(); S.im.setMatrixAt(i, o.matrix);
    });
    S.im.instanceMatrix.needsUpdate = true;
  }
}
export const debug = { SPECIES, FACT };
