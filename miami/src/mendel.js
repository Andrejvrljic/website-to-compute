// Kulisse der Mission G4 „Grüner Daumen“ (seit v29 läuft die Mission in der Missionsmaschine, Daten in kgen45.js):
// Gärtnerei-Schild, Zaun, Arbeitstisch, die Hanfplantage und das Feuer (Schritt 5 der Mission). Danach bleibt Asche.
import * as THREE from 'three';
import * as W from './world.js';
import * as I from './interior.js';
import * as M from './mission.js';
import { makeSign } from './build.js';
import * as G from './geo.js';

let scene = null, plants = null, ash = [], fires = [], fireT = 0, lit = false;
const F = W.SPOTS.farm;
const finished = () => (M.save.finished || []).includes('k_mendel');
const kst = () => ((M.save.kurs || {}).mendel) || {};
// Plantage abgebrannt: Brand-Aktion (Schritt 5) geschafft, Mission weiter oder fertig – oder gerade angezündet
const burned = () => lit || finished() || (kst().ad || []).includes(4) || (kst().s || 0) > 5;
// Wuchsform: hoher Stängel, gegenständige, fingerförmig geteilte Blätter mit schmalen Fiederblättchen
function leaflet(L, w, color) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, w / 2, 0, 0.3 * L, 0, 0, L, 0, 0, 0, 0, 0, L, -w / 2, 0, 0.3 * L], 3));
  g.computeVertexNormals();
  return G.colorize(g, color);
}
function palmLeaf(size, n, color, out) {
  const parts = [], lens = n === 7 ? [0.5, 0.78, 0.94, 1, 0.94, 0.78, 0.5] : [0.6, 0.88, 1, 0.88, 0.6];
  lens.forEach((f, k) => {
    const lf = leaflet(size * f, size * f * 0.2, k % 2 ? color : '#3d7a2a');
    lf.rotateY(((k - (lens.length - 1) / 2) / ((lens.length - 1) / 2)) * 1.35);
    parts.push(lf);
  });
  const g = G.merge(parts); g.rotateX(0.28); g.translate(0, 0, out); return g;
}
function plantGeo() {
  const parts = [G.box(0.05, 1.9, 0.05, 0, 0.95, 0, '#5f8a34')];
  const tiers = [[0.3, 0.95], [0.55, 0.9], [0.8, 0.82], [1.05, 0.72], [1.3, 0.6], [1.52, 0.48], [1.72, 0.36]];
  tiers.forEach(([y, sz], t) => {
    for (let k = 0; k < 3; k++) {
      const g = palmLeaf(sz, t < 5 ? 7 : 5, (t + k) % 2 ? '#4f9a36' : '#5aa83c', 0.05);
      g.rotateY(k * 2.094 + t * 1.05); g.translate(0, y, 0); parts.push(g);
    }
  });
  const top = palmLeaf(0.18, 5, '#66b544', 0); top.rotateX(-0.9); top.translate(0, 2.0, 0); parts.push(top);
  return G.merge(parts);
}
function buildPlantation() {
  if (plants) return;
  const list = [];
  for (const f of F.fields) for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) list.push({ x: f.x - 4.2 + i * 2.8, z: f.z - 7 + j * 2.8, s: 0.85 + ((i * 7 + j * 3) % 5) * 0.08 });
  plants = new THREE.InstancedMesh(plantGeo(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), list.length);
  const o = new THREE.Object3D();
  list.forEach((p, k) => { o.position.set(p.x, 0, p.z); o.rotation.set(0, k * 1.3, 0); o.scale.setScalar(p.s * 1.05); o.updateMatrix(); plants.setMatrixAt(k, o.matrix); });
  plants.castShadow = true; scene.add(plants);
}
function clearPlants() { if (plants) { scene.remove(plants); plants = null; } }
function setBurned() {
  clearPlants();
  if (ash.length) return;
  for (const f of F.fields) { const a = new THREE.Mesh(new THREE.PlaneGeometry(12, 18).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#2a2622' })); a.position.set(f.x, 0.03, f.z); scene.add(a); ash.push(a); }
}
function clearAsh() { for (const a of ash) scene.remove(a); ash = []; }
function startFire() {
  const mat1 = new THREE.MeshBasicMaterial({ color: '#ff6a00', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
  const mat2 = new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
  const smoke = new THREE.MeshLambertMaterial({ color: '#555555', transparent: true, opacity: 0.45, depthWrite: false });
  for (const f of F.fields) for (let k = 0; k < 10; k++) {
    const g = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.6, 6), k % 2 ? mat1 : mat2);
    g.position.set(f.x + (Math.random() - 0.5) * 10, 1.2, f.z + (Math.random() - 0.5) * 16);
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4, 0), smoke); s.position.copy(g.position); s.position.y = 5;
    scene.add(g, s); fires.push({ g, s, ph: Math.random() * 6, y0: g.position.y });
  }
  setTimeout(setBurned, 1500);
}
// Die Brand-Aktion (kact.js, Typ 'arson') meldet das Anzünden per Ereignis
window.addEventListener('nc-ignite', (e) => { if (!scene || lit || (e.detail && e.detail.scene !== 'plantation')) return; lit = true; startFire(); fireT = 60; });
function updateFire(dt) {
  for (const f of fires) {
    f.ph += dt * 8; const k = 0.75 + Math.sin(f.ph) * 0.25;
    f.g.scale.set(k, 0.8 + Math.sin(f.ph * 1.3) * 0.3, k);
    f.s.position.y += dt * 2.2; f.s.scale.setScalar(1 + (f.s.position.y - 5) * 0.12);
    if (f.s.position.y > 22) f.s.position.y = 5;
  }
  if (fires.length && fireT > 0) { fireT -= dt; if (fireT <= 0) { for (const f of fires) scene.remove(f.g, f.s); fires = []; } }
}
export function init(sc) {
  scene = sc;
  const sg = makeSign(['GÄRTNEREI VERDE', 'Zierpflanzen · Kräuter · Samen'], 14, 1.8, '#f1faee', '#2f5d3a', '#e9c46a');
  sg.position.set((F.house.x0 + F.house.x1) / 2, 3.6, F.house.z0 - 0.07); sg.rotation.y = Math.PI; scene.add(sg);
  const fence = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshLambertMaterial({ color: '#8b6446' }), 4);
  const o = new THREE.Object3D();
  [[-290, 236.5, 46, 0.15], [-290, 287.5, 46, 0.15], [-313, 262, 0.15, 51], [-267, 262, 0.15, 51]].forEach(([x, z, sx, sz], i) => { o.position.set(x, 0, z); o.scale.set(sx, 1.1, sz); o.updateMatrix(); fence.setMatrixAt(i, o.matrix); });
  scene.add(fence);
  const table = new THREE.Mesh(I.FURN.table(), new THREE.MeshLambertMaterial({ vertexColors: true })); table.position.set(F.book.x, 0, F.book.z + 0.9); scene.add(table);
}
export function update(dt) {
  if (!scene) return;
  if (burned()) { if (!fires.length || ash.length) setBurned(); }
  else { if (!plants) buildPlantation(); if (ash.length) clearAsh(); }
  updateFire(dt || 0.016);
}
export const context = () => null;
export const mapMarkers = () => [];
export function onProfileLoaded() { lit = false; for (const f of fires) scene.remove(f.g, f.s); fires = []; fireT = 0; clearPlants(); clearAsh(); }
export const debug = { finished, burned: () => burned(), fires: () => fires.length };
