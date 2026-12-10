// Garage an der eigenen Wohnung (Palm Apartments, Südseite): zwei Stellplätze.
// Ein Auto, das in einer Box steht, wird automatisch gespeichert und steht beim nächsten Laden wieder dort.
// Fährt man es heraus, ist der Platz wieder frei. Beim Weiterspielen startet man vor der Garage.
// Die Garage wird NACH der Weltgenerierung ergänzt – die übrige Bebauung bleibt unverändert.
import * as THREE from 'three';
import * as W from './world.js';
import * as E from './entities.js';
import * as UI from './ui.js';
import * as M from './mission.js';
import { makeSign } from './build.js';

// Innenmaße: x 356,3 … 364,5 (Einfahrt im Osten zum Ocean Drive), z −71,7 … −62,9
export const GARAGE = { x0: 356, x1: 364.5, z0: -72, z1: -62.6, h: 3.1 };
export const BAYS = [{ n: 1, x: 360.4, z: -69.5 }, { n: 2, x: 360.4, z: -65.1 }];
const HALF = { x: 3.0, z: 2.0 };          // Toleranz: Fahrzeugmitte muss in diesem Rechteck liegen
export const START = { x: 366.9, z: -67.3, rot: -Math.PI / 2 };   // vor der Einfahrt, Blick zur Garage
const PARK_H = -Math.PI / 2;              // vorwärts eingeparkt (Front nach Westen)

let scene = null, ready = false, tick = 0;
const spawned = [];                        // von der Garage erzeugte (nicht gekaufte) Fahrzeuge
const inBay = [null, null];                // aktuell erkanntes Fahrzeug je Box
const glow = [];

const slots = () => { const s = M.save; if (!Array.isArray(s.garage)) s.garage = [null, null]; while (s.garage.length < 2) s.garage.push(null); return s.garage; };
// Für shop.js: Steht das gekaufte Auto Nr. i in der Garage? → Stellplatz
export function bayForOwned(i) { const k = slots().findIndex((c) => c && c.own === i); return k >= 0 ? { x: BAYS[k].x, z: BAYS[k].z, h: PARK_H } : null; }

export function init(sc) {
  scene = sc;
  const G = GARAGE, T = 0.3, H = G.h;
  const wall = new THREE.MeshLambertMaterial({ color: '#ffcfe0' }), roofM = new THREE.MeshLambertMaterial({ color: '#f4f1ea' }), door = new THREE.MeshLambertMaterial({ color: '#b8c0c8' });
  const grp = new THREE.Group();
  const box = (x0, x1, y0, y1, z0, z1, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); b.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); b.castShadow = true; b.receiveShadow = true; grp.add(b); return b; };
  // Wände (Rückwand, zwei Seitenwände), Dach mit Überstand, hochgerolltes Tor als Blende
  box(G.x0, G.x0 + T, 0, H, G.z0, G.z1, wall);
  box(G.x0, G.x1, 0, H, G.z0, G.z0 + T, wall);
  box(G.x0, G.x1, 0, H, G.z1 - T, G.z1, wall);
  box(G.x0 - 0.2, G.x1 + 0.4, H, H + 0.25, G.z0 - 0.2, G.z1 + 0.2, roofM);
  box(G.x1 - 0.35, G.x1 - 0.05, H - 0.65, H, G.z0 + T, G.z1 - T, door);
  // Boden mit Stellplatz-Markierung und Nummern
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#7d8086'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#ffffff'; c.lineWidth = 6;
  c.strokeRect(14, 10, 228, 112); c.strokeRect(14, 134, 228, 112);
  c.fillStyle = '#ffd23f'; c.font = 'bold 72px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.save(); c.translate(200, 66); c.rotate(-Math.PI / 2); c.fillText('1', 0, 0); c.restore();
  c.save(); c.translate(200, 190); c.rotate(-Math.PI / 2); c.fillText('2', 0, 0); c.restore();
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(G.x1 - G.x0 - T, G.z1 - G.z0 - 2 * T).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: tex }));
  floor.position.set((G.x0 + T + G.x1) / 2, 0.035, (G.z0 + G.z1) / 2); floor.receiveShadow = true; grp.add(floor);
  // Leuchtrahmen: zeigt im Auto, welche Box frei ist
  for (const b of BAYS) {
    const m = new THREE.Mesh(new THREE.RingGeometry(1.75, 2.0, 4, 1).rotateX(-Math.PI / 2).rotateY(Math.PI / 4), new THREE.MeshBasicMaterial({ color: '#2dc653', transparent: true, opacity: 0.7 }));
    m.scale.set(1.45, 1, 1.0); m.position.set(b.x, 0.06, b.z); m.visible = false; grp.add(m); glow.push(m);
  }
  scene.add(grp);
  const sign = makeSign(['GARAGE', 'Palm Apartments · 2 Plätze'], 3.6, 1.0, '#14102b', '#ffffff', '#2ec4b6');
  sign.position.set(G.x1 + 0.45, H + 0.75, (G.z0 + G.z1) / 2); sign.rotation.y = Math.PI / 2;
  const s2 = sign.clone(); s2.rotation.y = -Math.PI / 2; s2.position.x -= 0.02; scene.add(sign, s2);
  // Kollision (Höhe wie die Wände, damit man nicht „hindurchspringt“)
  W.addBox(G.x0, G.x0 + T, G.z0, G.z1, H, 'garage');
  W.addBox(G.x0, G.x1, G.z0, G.z0 + T, H, 'garage');
  W.addBox(G.x0, G.x1, G.z1 - T, G.z1, H, 'garage');
}

// Nach dem Laden eines Spielstands: Autos aus der Garage aufstellen (gekaufte übernimmt shop.js)
export function onProfileLoaded() {
  ready = false;
  for (const v of spawned) { if (E.state.player.inVeh === v) E.exitVehicle(); E.removeVehicle(scene, v); }
  spawned.length = 0; inBay[0] = inBay[1] = null;
  const S = slots(), cars = M.save.cars || [];
  S.forEach((c, k) => {
    if (!c) return;
    if (c.own >= 0) { if (!cars[c.own]) S[k] = null; return; }   // gekauft: stellt shop.js hier ab
    const b = BAYS[k];
    const v = E.spawnVehicle(scene, c.type, b.x, b.z, PARK_H, c.color);
    if (c.neon) E.setUnderglow(v, c.neon);
    if (c.damage) E.setDamage(v, c.damage);
    v.garage = true; spawned.push(v);
  });
  M.persist();
  setTimeout(() => { ready = true; }, 300);
}
export function placePlayer() {
  const p = E.state.player; if (p.inVeh) E.exitVehicle();
  p.x = START.x; p.z = START.z; p.y = 0; p.rot = START.rot;
}

const rec = (v) => ({ type: v.type, color: v.color, neon: v.glowColor || null, damage: Math.round(v.damage || 0), own: v.owned && v.ownIdx >= 0 ? v.ownIdx : -1 });
const same = (a, b) => !!a && !!b && a.type === b.type && a.color === b.color && a.neon === b.neon && a.damage === b.damage && a.own === b.own;
function find(b) {
  let best = null, bd = 1e9;
  for (const v of E.state.vehicles) {
    if (v.def.water || v.ai || v.type === 'airboat') continue;
    const dx = Math.abs(v.x - b.x), dz = Math.abs(v.z - b.z);
    if (dx > HALF.x || dz > HALF.z) continue;
    const d = dx + dz; if (d < bd) { bd = d; best = v; }
  }
  return best;
}
export function update(dt) {
  if (!ready || !scene) return;
  const p = E.state.player, me = p.inVeh;
  const near = me && Math.hypot(me.x - BAYS[0].x, me.z - (BAYS[0].z + BAYS[1].z) / 2) < 30;
  if ((tick -= dt) > 0) { return; } tick = 0.4;
  const S = slots(); let changed = false;
  BAYS.forEach((b, k) => {
    const v = find(b);
    const moving = v && Math.abs(v.speed || 0) > 1.2;
    glow[k].visible = !!near && !v;
    if (moving) return;                                // erst speichern, wenn das Auto steht
    if (v) {
      const r = rec(v);
      if (!same(S[k], r)) { const isNew = inBay[k] !== v; S[k] = r; changed = true; if (isNew && v === me) UI.toast(`🅿️ Auto in der Garage gespeichert (Platz ${b.n}). Es steht beim nächsten Spielen wieder hier.`, 4.5); }
      inBay[k] = v;
    } else if (S[k]) {
      if (inBay[k] && inBay[k] === me) UI.toast(`Garagenplatz ${b.n} ist jetzt frei.`, 2.5);
      S[k] = null; inBay[k] = null; changed = true;
    }
  });
  if (changed) M.persist();
}
export const debug = { slots, BAYS, START, GARAGE, ready: () => ready, find };
