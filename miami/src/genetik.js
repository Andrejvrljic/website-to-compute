// Kulisse der Mission G5 „Bittere Medizin“ (seit v29 läuft die Mission in der Missionsmaschine, Daten in kgen45.js):
// Schilder an Uni, Lagerhalle und Aqua-Farm, die Messboje in der Bucht und die Container am Hafen (mit Kollision).
import * as THREE from 'three';
import * as W from './world.js';
import { makeSign } from './build.js';

let scene = null;
// ======================= Orte & Räume =======================
const SP = W.SPOTS;
let probe = null;
function buildOutside() {
  const sign = (b, face, lines, h, bg, fg, br) => {
    const [fx, fz] = face, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    const s = makeSign(lines, Math.min(16, (fz ? b.x1 - b.x0 : b.z1 - b.z0) * 0.8), 2, bg, fg, br);
    s.position.set(fx ? (fx < 0 ? b.x0 : b.x1) + fx * 0.07 : cx, h, fz ? (fz < 0 ? b.z0 : b.z1) + fz * 0.07 : cz); s.rotation.y = Math.atan2(fx, fz); scene.add(s);
  };
  sign(SP.uni.b, [0, 1], ['NICE CITY UNIVERSITY', 'Institut für Genetik'], 11, '#1d3557', '#ffffff', '#e9c46a');
  sign(SP.depot.b, [0, 1], ['LAGERHALLE 7', 'Import · Export'], 7, '#333333', '#ffd23f', '#ff8a00');
  sign(SP.biolab.b, [0, 1], ['GLADES AQUA-FARM', 'Betreten verboten'], 5.5, '#2f5d3a', '#ffffff', '#c0392b');
  // Messboje in der Bucht
  probe = new THREE.Group();
  const m = (c) => new THREE.MeshLambertMaterial({ color: c });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 1.6, 12), m('#e63946')); body.position.y = 0.2;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.4, 12), m('#ffffff')); band.position.y = 0.5;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 6), m('#333')); mast.position.y = 2;
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd23f' })); lamp.position.y = 3.2;
  probe.add(body, band, mast, lamp); probe.position.set(SP.bayProbe.x, -0.3, SP.bayProbe.z); scene.add(probe);
  // Container am Hafen
  const cont = [], o = new THREE.Object3D(), cols = ['#c0392b', '#2a9d8f', '#e9c46a', '#457b9d', '#e76f51', '#6a4c93'];
  for (let k = 0; k < 22; k++) {
    const x = 92 + (k % 6) * 3.2, z = 274 + Math.floor(k / 6) * 6.6, y = (k % 5 === 0) ? 2.6 : 0;
    if (z > 322) continue;
    cont.push({ x, y, z, c: cols[k % cols.length] }); W.addBox(x - 1.25, x + 1.25, z - 3, z + 3, y + 2.6);
  }
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(2.5, 2.6, 6).translate(0, 1.3, 0), new THREE.MeshLambertMaterial(), cont.length);
  cont.forEach((q, i) => { o.position.set(q.x, q.y, q.z); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, new THREE.Color(q.c)); });
  im.castShadow = true; scene.add(im);
}

export function init(sc) { scene = sc; buildOutside(); }
export function update() {}
export const context = () => null;
export const mapMarkers = () => [];
export function onProfileLoaded() {}
export const debug = {};
