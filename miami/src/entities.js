// Spielfigur, Fahrzeuge, KI-Verkehr, Passanten, Tiere.
import * as THREE from 'three';
import { rng, rand, randi, pick } from './noise.js';
import * as W from './world.js';
import * as G from './geo.js';

const { T } = W;
const TAU = Math.PI * 2;
const wrap = (a) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let hooks = { toast: () => {} };
let steerFactor = 1;
export const RUN_SPEED = 8.5;   // Sprinttempo des Spielers – Bezugsgröße für das Lauftempo der Polizei (wanted.js)
export function setSteerFactor(f) { steerFactor = f; }
export const state = { player: null, vehicles: [], peds: [], gators: [], time: 0, extra: [] };   // extra: zusätzliche Schlagziele {x,z,hit(w)}

// ======================= Spielfigur =======================
export function makePersonGroup(cols, shadesOn = true) {
  const g = new THREE.Group(), parts = {};
  const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
  for (const [name, geoKey, col] of [['torso', 'torso', cols.shirt], ['head', 'head', cols.skin], ['hair', 'hair', cols.hair],
    ['armL', 'arm', cols.skin], ['armR', 'arm', cols.skin], ['legL', 'leg', cols.pants], ['legR', 'leg', cols.pants]]) {
    const pivot = new THREE.Group(); pivot.position.set(...G.PIV[name]);
    const m = new THREE.Mesh(G.PERSON[geoKey](), mat(col)); m.castShadow = true;
    pivot.add(m); g.add(pivot); parts[name] = pivot;
  }
  // Ärmel & Sonnenbrille
  const sleeve = (p) => { const s = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.22), mat(cols.shirt)); s.position.y = -0.1; p.add(s); };
  sleeve(parts.armL); sleeve(parts.armR);
  if (shadesOn) { const shades = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.05), mat('#111111')); shades.position.set(0, 0.26, 0.23); parts.head.add(shades); }
  else { for (const sx of [-0.1, 0.1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.03), mat('#1a1a1a')); e.position.set(sx, 0.25, 0.225); parts.head.add(e); } }
  return { g, parts };
}

export function initPlayer(scene, x, z) {
  const { g, parts } = makePersonGroup({ shirt: '#ff5fa2', skin: '#d9a77c', hair: '#2b1d14', pants: '#f2f2f2' });
  scene.add(g);
  state.player = { x, z, y: 0, vy: 0, rot: -Math.PI / 2, speed: 0, grounded: true, inVeh: null, swim: false, phase: 0, g, parts, cooldown: 0, punchT: 0, punchArm: 0, hp: 100, hurtT: 99 };
  return state.player;
}

export function animatePerson(parts, phase, amt, mode) {
  const s = Math.sin(phase);
  if (mode === 'swim') {
    parts.armL.rotation.x = -Math.PI * 0.5 + Math.sin(phase) * 1.4;
    parts.armR.rotation.x = -Math.PI * 0.5 - Math.sin(phase) * 1.4;
    parts.legL.rotation.x = s * 0.4; parts.legR.rotation.x = -s * 0.4;
    return;
  }
  if (mode === 'air') { parts.armL.rotation.x = -2.6; parts.armR.rotation.x = -2.6; parts.legL.rotation.x = 0.5; parts.legR.rotation.x = -0.3; return; }
  parts.armL.rotation.x = s * 0.9 * amt; parts.armR.rotation.x = -s * 0.9 * amt;
  parts.legL.rotation.x = -s * 0.8 * amt; parts.legR.rotation.x = s * 0.8 * amt;
}

function groundY(t) {
  if (t === T.DOCK) return 0.3;
  if (t === T.DEEP) return -1.15;
  if (t === T.SHALLOW) return -0.3;
  return 0;
}

export function updatePlayer(dt, input, camYaw) {
  const p = state.player;
  p.cooldown -= dt;
  if (p.inVeh) {
    const v = p.inVeh;
    p.x = v.x; p.z = v.z; p.y = v.y;
    driveVehicle(v, dt, input);
    if (input.action && p.cooldown <= 0) exitVehicle();
    return;
  }
  // Bewegung relativ zur Kamera
  const fx = Math.sin(camYaw), fz = Math.cos(camYaw), rx = -Math.cos(camYaw), rz = Math.sin(camYaw);
  let mx = input.mx, my = input.my;
  const mag = Math.min(1, Math.hypot(mx, my));
  const t = W.terrainAt(p.x, p.z);
  p.swim = t === T.DEEP && p.y < -0.6;
  let maxS = (input.sprint || mag > 0.92) ? RUN_SPEED : 4.6;
  if (p.swim) maxS = 2.8; else if (t === T.SHALLOW) maxS *= 0.55; else if (t === T.MARSH) maxS *= 0.75;
  let vx = 0, vz = 0;
  if (mag > 0.08) {
    const dx = fx * my + rx * mx, dz = fz * my + rz * mx, l = Math.hypot(dx, dz);
    vx = dx / l * maxS * mag; vz = dz / l * maxS * mag;
    p.rot += wrap(Math.atan2(dx, dz) - p.rot) * Math.min(1, dt * 12);
  }
  p.speed = Math.hypot(vx, vz);
  const indoor = p.z < -1500;   // Innenräume liegen außerhalb der Weltgrenzen
  let nx = indoor ? p.x + vx * dt : clamp(p.x + vx * dt, W.WX0 + 2, W.WX1 - 2), nz = indoor ? p.z + vz * dt : clamp(p.z + vz * dt, W.WZ0 + 2, W.WZ1 - 2);
  const r = W.resolveCircle(nx, nz, 0.45, p.y);
  nx = r.x; nz = r.z;
  // Fahrzeuge als Hindernis
  for (const v of state.vehicles) {
    if (Math.abs(v.x - nx) > 6 || Math.abs(v.z - nz) > 6) continue;
    for (const [cx, cz] of vehCircles(v)) {
      const dx = nx - cx, dz = nz - cz, d = Math.hypot(dx, dz), rr = v.def.wid / 2 + 0.5;
      if (d < rr && d > 1e-4 && p.y < v.y + 1.4) { nx = cx + dx / d * rr; nz = cz + dz / d * rr; }
    }
  }
  p.x = nx; p.z = nz;
  // Höhe, Springen, Schwerkraft
  const gy = groundY(W.terrainAt(p.x, p.z));
  if (input.jump && p.grounded && !p.swim) { p.vy = 7; p.grounded = false; }
  p.vy -= 22 * dt; p.y += p.vy * dt;
  if (p.y <= gy) { p.y = gy; p.vy = 0; p.grounded = true; } else if (p.y > gy + 0.05) p.grounded = false;
  p.g.position.set(p.x, p.y, p.z);
  p.g.rotation.y = p.rot;
  p.phase += dt * (p.swim ? 4 : 2.1 * p.speed + 0.01);
  animatePerson(p.parts, p.phase, Math.min(1, p.speed / 4), p.swim ? 'swim' : (!p.grounded && p.y > gy + 0.3 ? 'air' : 'walk'));
  if (p.punchT > 0) {
    p.punchT -= dt;
    const arm = p.punchArm ? p.parts.armL : p.parts.armR, k = p.punchT > 0.2 ? 1 : p.punchT / 0.2;
    if (p.weapon === 'bat' || p.weapon === 'golf') { p.parts.armR.rotation.x = -2.6 + (1 - k) * 2.2; p.parts.torso.rotation.y = -0.5 * k; }
    else if (p.weapon === 'water' || p.weapon === 'taser' || p.weapon === 'pepper' || p.weapon === 'pistol') { p.parts.armR.rotation.x = -1.5; }
    else if (p.weapon === 'shotgun' || p.weapon === 'harpoon') { p.parts.armR.rotation.x = -1.5; p.parts.armL.rotation.x = -1.3; }
    else { arm.rotation.x = -1.6 * k; p.parts.torso.rotation.y = (p.punchArm ? 0.25 : -0.25) * k; }
  } else p.parts.torso.rotation.y = 0;
  p.g.rotation.x = p.swim ? 1.2 : 0;
  if (p.swim) p.g.position.y = -0.75;
  if (input.action && p.cooldown <= 0) tryEnter();
}

// ---------- Hauen / Schubsen ----------
const OUCH = ['„Au! Spinnst du?“', '„Hey, was soll das?!“', '„Aua!“', '„Ich ruf die Polizei!“', '„Lass mich in Ruhe!“'];
// Waffen: Reichweite, Breite des Trefferkegels, Abklingzeit, Art der Wirkung
// melee = umhauen · spray = nass spritzen (Leute laufen weg) · stun = betäuben · kill = schwer getroffen
export const WP = {
  fist: { range: 2.3, width: 1.2, cd: 0.4, kind: 'melee', push: 1.3, down: 3.5, crime: 'punch' },
  water: { range: 9, width: 1.1, cd: 0.35, kind: 'spray', beam: '#7fd3ff', crime: 'squirt' },
  golf: { range: 2.7, width: 1.5, cd: 0.45, kind: 'melee', push: 2.4, down: 4, crime: 'bat' },
  pepper: { range: 4.2, width: 1.4, cd: 0.6, kind: 'stun', down: 5, beam: '#ff7b3d', crime: 'stun' },
  bat: { range: 2.9, width: 1.6, cd: 0.5, kind: 'melee', push: 3, down: 3.5, crime: 'bat' },
  taser: { range: 7, width: 1.0, cd: 0.9, kind: 'stun', down: 7, beam: '#fff36b', crime: 'stun' },
  harpoon: { range: 18, width: 0.9, cd: 1.0, kind: 'kill', down: 12, beam: '#c9d1d9', crime: 'kill' },
  shotgun: { range: 24, width: 1.2, cd: 0.7, kind: 'kill', down: 12, crime: 'kill' },
  pistol: { range: 20, width: 0.9, cd: 0.6, kind: 'sleep', down: 20, push: 0.2, beam: '#ffe8a3', crime: 'shot' },   // macht bewusstlos, kein Blut
};
const beams = [];
function beam(x, z, rot, len, col) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, col === '#ff7b3d' ? 0.6 : 0.12, len, 6, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.75, depthWrite: false }));
  m.rotation.set(Math.PI / 2, 0, 0); const g = new THREE.Group(); g.add(m); m.position.z = len / 2 + 0.4;
  g.position.set(x, 1.25 + state.player.y, z); g.rotation.y = rot; hooks.scene.add(g); beams.push({ g, m, life: 0.25 });
}
let weaponModel = null;
export function setWeapon(id) {
  const p = state.player; p.weapon = id;
  if (weaponModel) { weaponModel.parent.remove(weaponModel); weaponModel = null; }
  if (id === 'bat') {
    weaponModel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.95, 8), new THREE.MeshLambertMaterial({ color: '#b07a3c' }));
    weaponModel.position.set(0, -0.68, 0.38); weaponModel.rotation.x = Math.PI / 2 - 0.2;
  } else if (id === 'golf') {
    weaponModel = new THREE.Group();
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 6), new THREE.MeshLambertMaterial({ color: '#cfd4da' }));
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.2), new THREE.MeshLambertMaterial({ color: '#2b2b2b' })); hd.position.set(0, -0.5, 0.06);
    weaponModel.add(sh, hd); weaponModel.position.set(0, -0.7, 0.38); weaponModel.rotation.x = Math.PI / 2 - 0.2;
  } else if (id === 'water' || id === 'taser' || id === 'pepper') {
    const col = { water: '#2a9df4', taser: '#ffd23f', pepper: '#e63946' }[id];
    weaponModel = new THREE.Mesh(id === 'pepper' ? new THREE.CylinderGeometry(0.06, 0.06, 0.22, 8) : new THREE.BoxGeometry(0.08, 0.12, 0.32), new THREE.MeshLambertMaterial({ color: col }));
    weaponModel.position.set(0, -0.66, 0.12);
  } else if (id === 'pistol') {
    weaponModel = new THREE.Group();
    const m = (c) => new THREE.MeshLambertMaterial({ color: c });
    const sl = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 0.26), m('#2b2b2b')); sl.position.z = 0.08;
    const gr = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.07), m('#4a3b2a')); gr.position.set(0, -0.08, -0.02); gr.rotation.x = 0.25;
    weaponModel.add(sl, gr); weaponModel.position.set(0, -0.66, 0.12);
  } else if (id === 'harpoon') {
    weaponModel = new THREE.Group();
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 1.2), new THREE.MeshLambertMaterial({ color: '#30475e' })); sh.position.z = 0.35;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 6), new THREE.MeshLambertMaterial({ color: '#c9d1d9' })); tip.rotation.x = Math.PI / 2; tip.position.z = 1.0;
    weaponModel.add(sh, tip); weaponModel.position.set(0, -0.66, 0.1);
  } else if (id === 'shotgun') {
    weaponModel = new THREE.Group();
    const m = (c) => new THREE.MeshLambertMaterial({ color: c });
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.9), m('#2b2b2b')); barrel.position.z = 0.35;
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.4), m('#6b4423')); stock.position.z = -0.25;
    weaponModel.add(barrel, stock); weaponModel.position.set(0, -0.66, 0.1);
  }
  if (weaponModel) { weaponModel.traverse((o) => { o.castShadow = true; }); p.parts.armR.add(weaponModel); }
}
const flying = [];
function popHead(q, dirx, dirz) {
  // Würfelkopf fliegt davon (comicartig, ohne Blut)
  const skin = new THREE.Color(); pedMeshes.head.getColorAt(state.peds.indexOf(q), skin);
  const hair = new THREE.Color(); pedMeshes.hair.getColorAt(state.peds.indexOf(q), hair);
  const g = new THREE.Group();
  const h = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.44), new THREE.MeshLambertMaterial({ color: skin }));
  const hr = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.14, 0.47), new THREE.MeshLambertMaterial({ color: hair })); hr.position.y = 0.2;
  const e1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.03), new THREE.MeshLambertMaterial({ color: '#111' })); e1.position.set(0.1, 0.03, 0.225);
  const e2 = e1.clone(); e2.position.x = -0.1;
  g.add(h, hr, e1, e2); g.traverse((o) => { o.castShadow = true; });
  g.position.set(q.x, 1.7, q.z); hooks.scene.add(g);
  flying.push({ g, vx: dirx * 7 + rand(-1, 1), vy: rand(6, 8), vz: dirz * 7 + rand(-1, 1), sx: rand(-8, 8), sz: rand(-8, 8), life: 7 });
}
function updateFlying(dt) {
  for (let i = beams.length - 1; i >= 0; i--) { const b = beams[i]; b.life -= dt; b.m.material.opacity = Math.max(0, b.life * 3); if (b.life <= 0) { hooks.scene.remove(b.g); b.m.geometry.dispose(); b.m.material.dispose(); beams.splice(i, 1); } }
  for (let i = flying.length - 1; i >= 0; i--) {
    const f = flying[i]; f.life -= dt; f.vy -= 20 * dt;
    f.g.position.x += f.vx * dt; f.g.position.y += f.vy * dt; f.g.position.z += f.vz * dt;
    f.g.rotation.x += f.sx * dt; f.g.rotation.z += f.sz * dt;
    if (f.g.position.y < 0.22) { f.g.position.y = 0.22; f.vy = Math.abs(f.vy) * 0.45; f.vx *= 0.7; f.vz *= 0.7; f.sx *= 0.6; f.sz *= 0.6; }
    if (f.life <= 0) { hooks.scene.remove(f.g); flying.splice(i, 1); }
  }
}
export function punch() { return attack(); }
export function attack() {
  const p = state.player, w = p.weapon || 'fist', P = WP[w] || WP.fist;
  if (p.inVeh || p.punchT > 0 || p.swim) return false;
  p.punchT = P.cd; p.punchArm = w === 'fist' ? p.punchArm ^ 1 : 0;
  const fx = Math.sin(p.rot), fz = Math.cos(p.rot);
  const range = P.range;
  if (P.beam) beam(p.x, p.z, p.rot, range * (w === 'harpoon' ? 0.6 : 0.9), P.beam);
  let hit = null, bd = range;
  for (const q of state.peds) {
    if (q.st === 'down' || q.st === 'lie' || q.st === 'off' || q.headless) continue;
    const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
    if (d > bd) continue;
    const along = dx * fx + dz * fz, lat = Math.abs(dx * fz - dz * fx);
    const width = w === 'shotgun' ? Math.max(1.2, along * 0.22) : P.width;
    if (along > 0.1 && lat < width) { hit = q; bd = d; }
  }
  // Zusatzziele (z. B. Laborgeräte, Gegner in Missionen) – lösen keine Fahndung aus
  let ex = null, exd = range;
  for (const t of state.extra) {
    if (t.dead) continue;
    const dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz) - (t.r || 0);
    if (d > exd) continue;
    const along = dx * fx + dz * fz, lat = Math.abs(dx * fz - dz * fx);
    if (along > -0.2 && lat < (t.r || 0) + (w === 'shotgun' ? 1.5 : P.width + 0.1)) { ex = t; exd = d; }
  }
  if (ex && (!hit || exd < bd)) { if (w === 'shotgun' || w === 'pistol') hooks.shot && hooks.shot(); else hooks.punchHit && hooks.punchHit(); ex.hit(w, fx, fz); return true; }
  if (w === 'shotgun' || w === 'pistol') { hooks.shot && hooks.shot(); hooks.crime && hooks.crime('shot'); }
  // Umstehende laufen weg (bei Schüssen auch ohne Treffer)
  if (w === 'harpoon' && !hit) hooks.crime && hooks.crime('shot');
  // Wasserpistole: nass gespritzte Leute rennen schimpfend weg – niemand fällt um
  if (P.kind === 'spray') {
    if (hit) { hit.st = 'flee'; hit.t = rand(2.5, 4); hit.fdx = fx; hit.fdz = fz; hit.rot = Math.atan2(fx, fz); hit.dirty = true; hooks.toast(pick(['„Iiih, ich bin klitschnass!“', '„Ey! Mein neues Hemd!“', '„Na warte!“', '„Haha, sehr witzig …“']), 1.8); hooks.crime && hooks.crime('squirt'); }
    return !!hit;
  }
  if (hit || w === 'shotgun' || w === 'pistol') for (const q of state.peds) {
    if (q === hit || q.st === 'down' || q.st === 'lie' || q.st === 'off') continue;
    const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
    if (d > (w === 'shotgun' ? 40 : 16) || d < 1e-3) continue;
    q.st = 'flee'; q.t = rand(2, 4); q.fdx = dx / d; q.fdz = dz / d; q.rot = Math.atan2(q.fdx, q.fdz); q.dirty = true;
  }
  if (!hit) return false;
  hit.st = 'down'; hit.t = P.down || 3.5; hit.fall = 0; hit.dirty = true; knock(hit);
  hit.rot = Math.atan2(-fx, -fz);                       // schaut zum Spieler, fällt nach hinten
  const push = P.push || (P.kind === 'stun' ? 0.3 : 1.6);
  const r = W.resolveCircle(hit.x + fx * push, hit.z + fz * push, 0.4, 0);
  if (W.walkable(W.terrainAt(r.x, r.z)) || W.terrainAt(r.x, r.z) === T.ROAD) { hit.x = r.x; hit.z = r.z; }
  if (w === 'shotgun') { hit.headless = true; popHead(hit, fx, fz); hooks.crime && hooks.crime('kill'); }
  else if (P.kind === 'sleep') { hit.ko = Math.max(hit.ko || 0, KO_LIMIT); if (!hit.out) knock(hit); }
  else if (P.kind !== 'melee') {
    hooks.toast(w === 'harpoon' ? '„Aaah! Mein Bein!“' : w === 'taser' ? '„Bzzzt …“' : pick(['„Meine Augen! Es brennt!“', '„*hust* *hust*“']), 2);
    hooks.punchHit && hooks.punchHit(); hooks.crime && hooks.crime(P.crime);
  } else {
    if (rng() < 0.6) hooks.toast(pick(OUCH), 2);
    hooks.punchHit && hooks.punchHit();
    hooks.crime && hooks.crime(P.crime);
  }
  return true;
}

export function nearestVehicle(maxD = 4) {
  const p = state.player; let best = null, bd = 1e9;
  for (const v of state.vehicles) {
    const d = Math.hypot(v.x - p.x, v.z - p.z) - v.def.len * 0.4;
    if (d < bd) { bd = d; best = v; }
  }
  return bd < maxD ? best : null;
}
function tryEnter() {
  const v = nearestVehicle(); if (!v) return;
  const p = state.player;
  if (v.ai) { v.ai = null; hooks.toast(pick(['„Hey! Das ist mein Auto!“', '„Ey, komm zurück!“', '„Nicht schon wieder…“'])); hooks.crime && hooks.crime('carjack'); if (v.type !== 'police' && !v.def.water) ejectDriver(v); }
  if (v.type === 'police' && !v.owned) hooks.crime && hooks.crime('copcar', v);
  p.inVeh = v; v.driven = true; v.speed = 0; v.vx = 0; v.vz = 0;
  p.g.visible = false; p.cooldown = 0.4;
}
// Beim Autoklau fällt der Fahrer auf der Fahrerseite auf die Straße, rappelt sich auf und läuft als Fußgänger weiter.
// Dafür gibt es Reserve-Plätze im Fußgänger-Pool; sind alle belegt, wird der älteste wiederverwendet.
// Wer mehr als dreimal umgehauen wird, bleibt ohnmächtig liegen (Sternchen über dem Kopf, kein Blut).
// Erst wenn der Spieler weit weg ist, steht die Figur unbemerkt wieder auf.
const KO_LIMIT = 3, FIGHT_SPEED = 5.4, FIGHT_DMG = 7;
let FIGHT_CHANCE = 0.3;
export const pedDebug = { setFightChance: (v) => { FIGHT_CHANCE = v; }, knock: (q) => knock(q) };
function knock(q) {
  q.ko = (q.ko || 0) + 1;
  if (q.ko > KO_LIMIT && !q.headless) { q.out = true; q.t = 20; q.fighter = false; hooks.toast(pick(['💫 K.o. – der steht so schnell nicht wieder auf.', '💫 Ohnmächtig! Das war einmal zu viel.']), 2.2); hooks.crime && hooks.crime('ko'); }
}
function ejectDriver(v) {
  const spares = state.peds.filter((q) => q.spare); if (!spares.length) return;
  const q = spares.find((x) => x.st === 'off') || spares.reduce((a, b) => (a.used < b.used ? a : b));
  const lx = Math.cos(v.h), lz = -Math.sin(v.h), off = v.def.wid / 2 + 0.8;
  let x = v.x - lx * off, z = v.z - lz * off;
  if (W.pointInBuilding(x, 1, z) || !W.walkable(W.terrainAt(x, z)) && W.terrainAt(x, z) !== T.ROAD) { x = v.x + lx * off; z = v.z + lz * off; }
  // Manche lassen sich das nicht gefallen: aufstehen, den Spieler wieder rausziehen und zuschlagen (nicht während Missionen)
  const fighter = !(hooks.busy && hooks.busy()) && rng() < FIGHT_CHANCE;
  Object.assign(q, { x, z, tx: x, tz: z, rot: v.h - Math.PI / 2, st: 'down', t: 1.7, fall: 1, kind: 'jacked', angry: true, headless: false, home: { x, z }, used: performance.now(), dirty: true,
    fighter, car: v, pulled: false, ft: 22, ko: 0, out: false, hitCd: 0, punch: 0 });
}
// Direkt einsteigen (z. B. nach dem Aufbrechen eines geparkten Autos)
export function enterVehicleDirect(v) {
  const p = state.player; p.inVeh = v; v.driven = true; v.speed = 0; v.vx = 0; v.vz = 0; p.g.visible = false; p.cooldown = 0.6;
}
export function exitVehicle() {
  const p = state.player, v = p.inVeh;
  const fx = Math.sin(v.h), fz = Math.cos(v.h), lx = Math.cos(v.h), lz = -Math.sin(v.h);
  const off = v.def.wid / 2 + 0.9;
  const tries = [[lx * off, lz * off], [-lx * off, -lz * off], [-fx * (v.def.len / 2 + 1), -fz * (v.def.len / 2 + 1)], [fx * (v.def.len / 2 + 1), fz * (v.def.len / 2 + 1)]];
  let pos = null;
  for (const [ox, oz] of tries) {
    const x = v.x + ox, z = v.z + oz;
    const r = W.resolveCircle(x, z, 0.45, 0);
    if (!r.hit) { pos = [x, z]; break; }
  }
  if (!pos) pos = [v.x + tries[0][0], v.z + tries[0][1]];
  p.x = pos[0]; p.z = pos[1]; p.y = Math.max(groundY(W.terrainAt(p.x, p.z)), v.y);
  p.rot = v.h; p.inVeh = null; v.driven = false; p.g.visible = true; p.cooldown = 0.4;
  v.speed = 0; v.vx = 0; v.vz = 0;
}

// ======================= Fahrzeuge =======================
const bodyMat = G.carMat();

// ======================= Fahrzeugschäden =======================
// 0–100 %: ab 30 fliegen Teile ab, ab 55 qualmt der Motor, ab 85 schwarzer Rauch, bei 100 fährt nichts mehr.
const smoke = { mesh: null, parts: [] };
function initSmoke() {
  if (smoke.mesh || !hooks.scene) return;
  smoke.mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 0), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.55, depthWrite: false }), 90);
  smoke.mesh.frustumCulled = false; smoke.mesh.count = 0; hooks.scene.add(smoke.mesh);
}
const _sm = new THREE.Matrix4(), _sq = new THREE.Quaternion(), _sp = new THREE.Vector3(), _ss = new THREE.Vector3(), _sc = new THREE.Color();
function emitSmoke(v, dark) {
  if (smoke.parts.length >= 90) return;
  const fx = Math.sin(v.h), fz = Math.cos(v.h), o = v.def.len * 0.38;
  smoke.parts.push({ x: v.x + fx * o + rand(-0.3, 0.3), y: v.y + 1.1, z: v.z + fz * o + rand(-0.3, 0.3), vy: rand(1.2, 2.2), life: 0, max: rand(1.4, 2.4), dark });
}
function updateSmoke(dt) {
  if (!smoke.mesh) return;
  let n = 0;
  for (let i = smoke.parts.length - 1; i >= 0; i--) {
    const q = smoke.parts[i]; q.life += dt; if (q.life > q.max) { smoke.parts.splice(i, 1); continue; }
    q.y += q.vy * dt; q.x += dt * 0.6; const k = q.life / q.max, sc = 0.5 + k * 2.2;
    _sm.compose(_sp.set(q.x, q.y, q.z), _sq, _ss.set(sc, sc, sc)); smoke.mesh.setMatrixAt(n, _sm);
    smoke.mesh.setColorAt(n, _sc.setScalar(q.dark ? 0.12 + k * 0.2 : 0.55 + k * 0.3)); n++;
  }
  smoke.mesh.count = n; smoke.mesh.instanceMatrix.needsUpdate = true; if (smoke.mesh.instanceColor) smoke.mesh.instanceColor.needsUpdate = true;
}
function tintBody(v) {
  const k = 1 - Math.min(1, (v.damage || 0) / 100) * 0.45;
  if (k > 0.99) { if (v.body.material !== bodyMat) { v.body.material.dispose(); v.body.material = bodyMat; } return; }
  if (v.body.material === bodyMat) v.body.material = bodyMat.clone();
  v.body.material.color.setScalar(k);
}
function debris(v, n) {
  const col = v.color || '#888888';
  for (let i = 0; i < n; i++) {
    const g = new THREE.Mesh(new THREE.BoxGeometry(rand(0.25, 0.7), 0.08, rand(0.2, 0.5)), new THREE.MeshLambertMaterial({ color: i % 2 ? col : '#2b2b2b' }));
    g.position.set(v.x + rand(-1, 1), v.y + 0.9, v.z + rand(-1, 1)); hooks.scene.add(g);
    flying.push({ g, vx: rand(-4, 4), vy: rand(3, 6), vz: rand(-4, 4), sx: rand(-8, 8), sz: rand(-8, 8), life: 6 });
  }
}
// Ein Aufprall = ein Schadensereignis. Ein Auto hält 1–2 heftige Crashs aus und mehrere leichte Rempler.
function crashDamage(v, speed) {
  const now = performance.now(); if (now - (v.lastHit || 0) < 600) return;
  v.lastHit = now;
  damageVehicle(v, Math.min(34, (speed - 6) * 0.75));
}
export function damageVehicle(v, amount) {
  if (!v || v.def.water || amount <= 0) return;
  const before = v.damage || 0;
  v.damage = Math.min(100, before + amount);
  const mine = v === state.player.inVeh;
  const crossed = (t) => before < t && v.damage >= t;
  if (crossed(30)) { debris(v, 3); if (mine) hooks.toast('💥 Da ist was abgefallen – die Stoßstange!', 2); }
  if (crossed(55)) { debris(v, 2); if (mine) hooks.toast('💨 Der Motor qualmt! Lass das Auto reparieren (Lackiererei).', 3); }
  if (crossed(85) && mine) hooks.toast('🔥 Schwarzer Rauch – gleich ist der Motor hinüber!', 3);
  if (crossed(100)) { debris(v, 4); if (mine) hooks.toast('💀 Motorschaden! Das Auto fährt nicht mehr – steig aus.', 4); if (v.ai) { v.ai = null; v.speed = 0; } }
  tintBody(v);
}
export function repairVehicle(v) { v.damage = 0; tintBody(v); }
export function setDamage(v, d) { v.damage = Math.max(0, Math.min(100, d || 0)); tintBody(v); }   // Laden aus dem Spielstand (ohne Trümmer)
export function recolorVehicle(v, color) {
  const key = v.type + color; let geos = geoCache.get(key);
  if (!geos) geoCache.set(key, geos = G.vehicleGeo(v.type, color));
  v.body.geometry = geos.body; v.color = color;
}
export function setUnderglow(v, color) {
  if (v.glow) { v.g.remove(v.glow); v.glow.geometry.dispose(); v.glow.material.dispose(); v.glow = null; }
  if (!color) return;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(v.def.wid + 1.6, v.def.len + 1.6), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.06; v.g.add(m); v.glow = m; v.glowColor = color;
}
const lightMat = new THREE.MeshBasicMaterial({ vertexColors: true });
const geoCache = new Map();
const CAR_COLORS = ['#e63946', '#f1faee', '#1d3557', '#2a9d8f', '#ff70a6', '#ffd166', '#06d6a0', '#118ab2', '#222222', '#c0c0c0', '#8338ec', '#fb8500'];

// Fahrzeugmodell ohne Physik/Verkehr – auch für Mitspieler im Multiplayer (mp.js)
export function makeVehicleVisual(type, color) {
  if (!G.VEH[type]) type = 'sedan';
  color = color || (type === 'taxi' ? '#ffcc1a' : type === 'speedboat' ? pick(['#e63946', '#118ab2', '#06d6a0']) : pick(CAR_COLORS));
  const key = type + color;
  let geos = geoCache.get(key);
  if (!geos) geoCache.set(key, geos = G.vehicleGeo(type, color));
  const g = new THREE.Group();
  const body = new THREE.Mesh(geos.body, bodyMat); body.castShadow = true;
  const lights = new THREE.Mesh(geos.lights, lightMat);
  g.add(body, lights);
  const vis = { type, color, def: G.VEH[type], g, body, prop: null, beacon: null };
  if (type === 'airboat') {
    const prop = new THREE.Mesh(G.propellerGeo(), bodyMat); prop.position.set(0, 1.75, -2.15); g.add(prop); vis.prop = prop;
  }
  if (type === 'police') {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.18, 0.35), new THREE.MeshBasicMaterial({ color: 0xff2020 }));
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.18, 0.35), new THREE.MeshBasicMaterial({ color: 0x2060ff }));
    r.position.set(0.35, 1.72, -0.4); b.position.set(-0.35, 1.72, -0.4); g.add(r, b); vis.beacon = [r, b];
  }
  return vis;
}
export function spawnVehicle(scene, type, x, z, h, color) {
  const vis = makeVehicleVisual(type, color);
  const { g, body, def } = vis; color = vis.color;
  const v = { type, def, x, z, y: 0, h, speed: 0, vx: 0, vz: 0, steer: 0, g, body, ai: null, driven: false, bob: rand(0, 6), color, damage: 0 };
  initSmoke();
  if (vis.prop) v.prop = vis.prop;
  if (vis.beacon) v.beacon = vis.beacon;
  scene.add(g);
  placeVehicleMesh(v, 0);
  state.vehicles.push(v);
  return v;
}

function vehCircles(v) {
  const fx = Math.sin(v.h), fz = Math.cos(v.h), o = v.def.len * 0.27;
  return [[v.x + fx * o, v.z + fz * o], [v.x - fx * o, v.z - fz * o]];
}
function allowed(v, t) {
  const d = v.def;
  if (d.water) return t === T.DEEP || t === T.SHALLOW || (d.marsh && t === T.MARSH);
  return t !== T.DEEP;
}
function terrainFactor(v, t) {
  const d = v.def;
  if (d.water) return t === T.MARSH ? 0.7 : 1;
  if (t === T.SHALLOW) return d.shallow;
  if (t === T.ROAD || t === T.URBAN || t === T.DOCK) return 1;
  if (t === T.MARSH) return d.shallow + 0.1;
  return 0.65;
}

function placeVehicleMesh(v, dt) {
  const t = W.terrainAt(v.x, v.z);
  if (v.def.water) { v.bob += dt * 2; v.y = -0.35 + Math.sin(v.bob) * 0.06 - (t === T.MARSH ? -0.2 : 0); }
  else v.y = t === T.SHALLOW ? -0.2 : 0;
  v.g.position.set(v.x, v.y, v.z);
  v.g.rotation.y = v.h;
  const lean = clamp(-v.steer * v.speed * 0.006, -0.08, 0.08);
  v.body.rotation.z = lean;
  if (v.def.water) { v.body.rotation.x = -clamp(v.speed * 0.006, 0, 0.12) + Math.sin(v.bob * 1.3) * 0.02; }
}

function driveVehicle(v, dt, input) {
  const d = v.def;
  const t = W.terrainAt(v.x, v.z);
  const dmg = v.damage || 0;
  const maxS = d.max * terrainFactor(v, t) * (dmg > 50 ? 1 - 0.5 * (dmg - 50) / 50 : 1);
  let thr = input.my; const st = input.mx;
  if (dmg >= 100) thr = 0;                                   // Motorschaden
  else if (dmg > 85 && Math.random() < dt * 1.5) thr *= 0.2;  // Motor stottert
  const fx = Math.sin(v.h), fz = Math.cos(v.h);
  // Gas/Bremse
  // Beschleunigung: etwas zahmer als früher und nach oben hin abflachend – dafür deutlich höhere Endgeschwindigkeiten
  if (thr > 0.05) v.speed += (v.speed < 0 ? d.acc * 2.2 : d.acc * 0.9 * (d.water ? 1 : 1 - 0.55 * Math.pow(Math.max(0, v.speed) / d.max, 2))) * thr * dt;
  else if (thr < -0.05) v.speed += (v.speed > 0.5 ? -d.acc * 2.2 : -d.acc * 0.7) * -thr * dt;
  else v.speed -= v.speed * Math.min(1, dt * (d.water ? 0.6 : 0.9));
  if (input.jump) v.speed -= Math.sign(v.speed) * Math.min(Math.abs(v.speed), d.acc * 1.5 * dt);
  if (v.speed > maxS) v.speed -= Math.min(v.speed - maxS, d.acc * 2 * dt);
  v.speed = clamp(v.speed, -d.max * 0.35, d.max * 1.05);
  // Lenkung (Fahrradmodell)
  // Eingabekurve: kleine Ausschläge = sanftes Lenken, Totzone gegen Zittern
  const DZ = 0.1, a = Math.abs(st);
  const want = a < DZ ? 0 : Math.sign(st) * Math.pow((a - DZ) / (1 - DZ), 1.7);
  // Lenkrad dreht mit begrenzter Geschwindigkeit ein (Puffer), zurück geht es schneller
  const back = Math.abs(want) < Math.abs(v.steer) || Math.sign(want) !== Math.sign(v.steer);
  const rate = (back ? 3.5 : 1.6) * steerFactor;
  v.steer += clamp(want - v.steer, -rate * dt, rate * dt);
  const spd = Math.min(1, Math.abs(v.speed) / d.max);
  const steerAng = v.steer * 0.5 * (1 - 0.65 * spd);
  const maxYaw = (d.water ? 1.1 : 1.5) * steerFactor * Math.min(1, Math.sqrt(35 / Math.max(1, Math.abs(v.speed))));   // bei Tempo 300 ruhiger
  const yaw = clamp(v.speed * Math.tan(steerAng) / (d.len * 0.62), -maxYaw, maxYaw);
  v.h -= yaw * dt * (d.water ? 0.8 : 1);
  // Grip: Geschwindigkeit folgt der Fahrtrichtung (Handbremse = Drift)
  const grip = input.jump && !d.water ? 1.4 : d.grip;
  const nfx = Math.sin(v.h), nfz = Math.cos(v.h);
  v.vx += (nfx * v.speed - v.vx) * Math.min(1, grip * dt);
  v.vz += (nfz * v.speed - v.vz) * Math.min(1, grip * dt);
  const px = v.x, pz = v.z;
  v.x = clamp(v.x + v.vx * dt, W.WX0 + 3, W.WX1 - 3);
  v.z = clamp(v.z + v.vz * dt, W.WZ0 + 3, W.WZ1 - 3);
  // Terrain-Grenzen (Autos nicht ins tiefe Wasser, Boote nicht an Land)
  const dir = v.speed >= 0 ? 1 : -1;
  const fpx = v.x + nfx * d.len * 0.45 * dir, fpz = v.z + nfz * d.len * 0.45 * dir;
  if (!allowed(v, W.terrainAt(fpx, fpz)) || !allowed(v, W.terrainAt(v.x, v.z))) {
    v.x = px; v.z = pz; v.speed *= -0.25; v.vx = nfx * v.speed; v.vz = nfz * v.speed;
  }
  // Gebäude & Hindernisse – pro Aufprall nur einmal Schaden (nicht pro Kollisionskreis), mit kurzer Sperrzeit
  let hitMax = 0;
  for (const [cx, cz] of vehCircles(v)) {
    const r = W.resolveCircle(cx, cz, d.wid / 2, 0.5);
    if (r.hit) {
      v.x += r.x - cx; v.z += r.z - cz;
      const vn = v.vx * r.nx + v.vz * r.nz;
      if (vn < 0) { v.vx -= vn * r.nx * 1.4; v.vz -= vn * r.nz * 1.4; }
      v.speed = v.vx * nfx + v.vz * nfz;
      hitMax = Math.max(hitMax, Math.abs(vn));
    }
  }
  if (hitMax > 6) { crashDamage(v, hitMax); if (hitMax > 12) hooks.crash && hooks.crash(hitMax); }
  // Andere Fahrzeuge
  for (const o of state.vehicles) {
    if (o === v || Math.abs(o.x - v.x) > 9 || Math.abs(o.z - v.z) > 9) continue;
    for (const [ax, az] of vehCircles(v)) for (const [bx, bz] of vehCircles(o)) {
      const dx = ax - bx, dz = az - bz, dd = Math.hypot(dx, dz), rr = (d.wid + o.def.wid) / 2;
      if (dd < rr && dd > 1e-4) {
        const push = (rr - dd), nx = dx / dd, nz = dz / dd;
        v.x += nx * push * 0.6; v.z += nz * push * 0.6;
        const ox = o.x - nx * push * 0.4, oz = o.z - nz * push * 0.4;
        if (allowed(o, W.terrainAt(ox, oz)) && !W.resolveCircle(ox, oz, o.def.wid / 2, 0.5).hit) { o.x = ox; o.z = oz; }
        const vn = v.vx * nx + v.vz * nz;
        if (vn < 0) { v.vx -= vn * nx * 1.2; v.vz -= vn * nz * 1.2; v.speed = v.vx * nfx + v.vz * nfz; }
        if (o.ai) { o.ai.hitT = 3; o.speed = 0; }
        if (Math.abs(vn) > 6) { crashDamage(v, Math.abs(vn)); crashDamage(o, Math.abs(vn)); }
        // Nur absichtliches Rammen eines (nicht verfolgenden) Streifenwagens ist eine neue Straftat –
        // Zusammenstöße während einer Verfolgung erhöhen die Fahndung nicht.
        if (o.type === 'police' && !o.pursuit && v === state.player.inVeh && Math.abs(vn) > 6) hooks.crime && hooks.crime('rampolice');
        placeVehicleMesh(o, 0);
      }
    }
  }
  if (v.prop) v.prop.rotation.z += dt * (8 + Math.abs(v.speed) * 2);
  placeVehicleMesh(v, dt);
}

// Ein Fahrzeug wieder in den normalen Verkehr eingliedern (z. B. Streifenwagen nach der Verfolgung)
export function giveAI(v) {
  let best = null, bd = 1e9;
  for (const n of W.nodes.values()) { const d = Math.hypot(n.x - v.x, n.z - v.z); if (d < bd) { bd = d; best = n; } }
  const b = pick(best.nb);
  v.ai = { from: best, to: b, tgt: laneOffset(best, b), cruise: rand(10, 14), stopT: 0, ghost: 0, hitT: 0, honked: 0 };
}
export function removeVehicle(scene, v) {
  scene.remove(v.g);
  const i = state.vehicles.indexOf(v); if (i >= 0) state.vehicles.splice(i, 1);
}

// ======================= KI-Verkehr =======================
function laneOffset(a, b) {
  const l = Math.hypot(b.x - a.x, b.z - a.z) || 1, dx = (b.x - a.x) / l, dz = (b.z - a.z) / l;
  return { x: b.x - dz * 3, z: b.z + dx * 3 };   // rechte Spur (rechts = (-dz, dx))
}
export function spawnTraffic(scene, n, avoid) {
  const nodes = [...W.nodes.values()].filter((n) => n.nb.length !== 2);   // Kreuzungen, nicht die Kurven-Stützpunkte
  const types = ['sedan', 'compact', 'taxi', 'sports', 'pickup', 'suv', 'police', 'van', 'muscle', 'cabrio', 'luxury', 'compact', 'sedan', 'suv'];
  for (let k = 0; k < n; k++) {
    let a = pick(nodes);
    if (a.x < -435 && rng() < 0.7) a = pick(nodes);
    for (let t = 0; t < 30 && avoid && Math.hypot(a.x - avoid.x, a.z - avoid.z) < avoid.r; t++) a = pick(nodes);
    const b = pick(a.nb);
    const t = rand(0.2, 0.8);
    const ll = Math.hypot(b.x - a.x, b.z - a.z) || 1, dx = (b.x - a.x) / ll, dz = (b.z - a.z) / ll;
    const x = a.x + (b.x - a.x) * t - dz * 3, z = a.z + (b.z - a.z) * t + dx * 3;
    const v = spawnVehicle(scene, types[k % types.length], x, z, Math.atan2(dx, dz));
    v.ai = { from: a, to: b, tgt: laneOffset(a, b), cruise: rand(10, 15), stopT: 0, ghost: 0, hitT: 0, honked: 0 };
  }
}
function updateAI(v, dt) {
  const ai = v.ai, p = state.player;
  ai.hitT -= dt; ai.ghost -= dt; ai.honked -= dt;
  let dx = ai.tgt.x - v.x, dz = ai.tgt.z - v.z;
  if (dx * dx + dz * dz < 25) {
    let opts = ai.to.nb.filter(n => n !== ai.from);
    if (!opts.length) opts = [ai.from];
    // leicht bevorzugt geradeaus
    const sl = Math.hypot(ai.to.x - ai.from.x, ai.to.z - ai.from.z) || 1, sdx = (ai.to.x - ai.from.x) / sl, sdz = (ai.to.z - ai.from.z) / sl;
    let straight = null, bestDot = 0.85;
    for (const n of opts) { const l2 = Math.hypot(n.x - ai.to.x, n.z - ai.to.z) || 1, dd = ((n.x - ai.to.x) * sdx + (n.z - ai.to.z) * sdz) / l2; if (dd > bestDot) { bestDot = dd; straight = n; } }
    if (opts.length === 1) straight = opts[0];
    const next = straight && rng() < 0.45 ? straight : pick(opts);
    ai.from = ai.to; ai.to = next; ai.tgt = laneOffset(ai.from, ai.to);
    dx = ai.tgt.x - v.x; dz = ai.tgt.z - v.z;
  }
  const want = Math.atan2(dx, dz), diff = wrap(want - v.h);
  let desired = ai.cruise * (Math.abs(diff) > 0.35 ? 0.45 : 1);
  // Hindernisse voraus
  const fx = Math.sin(v.h), fz = Math.cos(v.h);
  if (ai.ghost <= 0) {
    const check = (ox, oz, isPlayer) => {
      const rx = ox - v.x, rz = oz - v.z, along = rx * fx + rz * fz;
      if (along <= 0 || along > 13) return;
      const lat = Math.abs(rx * fz - rz * fx);
      if (lat < 1.7) { desired = Math.min(desired, along < 7 ? 0 : ai.cruise * 0.4); if (isPlayer && along < 9 && ai.honked <= 0 && hooks.honk) { hooks.honk(v); ai.honked = 6; } }
    };
    for (const o of state.vehicles) if (o !== v && Math.abs(o.x - v.x) < 14 && Math.abs(o.z - v.z) < 14) check(o.x, o.z, o.driven);
    if (!p.inVeh) check(p.x, p.z, true);
  }
  if (ai.hitT > 0) desired = 0;
  if (v.speed < 0.5 && desired === 0) { ai.stopT += dt; if (ai.stopT > 5) { ai.ghost = 2; ai.stopT = 0; } } else ai.stopT = 0;
  v.speed += clamp(desired - v.speed, -22 * dt, 7 * dt);
  v.h += clamp(diff, -1.7 * dt * Math.min(1, v.speed / 4 + 0.2), 1.7 * dt * Math.min(1, v.speed / 4 + 0.2));
  v.steer = clamp(-diff, -1, 1) * 0.5;
  v.x += Math.sin(v.h) * v.speed * dt; v.z += Math.cos(v.h) * v.speed * dt;
  v.vx = Math.sin(v.h) * v.speed; v.vz = Math.cos(v.h) * v.speed;
  placeVehicleMesh(v, dt);
}

// ======================= Passanten (instanziert) =======================
const PED_PARTS = ['torso', 'head', 'hair', 'armL', 'armR', 'legL', 'legR'];
const pedMeshes = {};
const SKIN = ['#f1c9a5', '#d9a77c', '#b07a50', '#8d5a3b', '#5c3a26', '#e8b894'];
const SHIRT = ['#ff5fa2', '#2ec4b6', '#ffbf69', '#ffffff', '#3a86ff', '#ff006e', '#8ac926', '#ffca3a', '#6a4c93', '#f15bb5', '#00bbf9', '#222222'];
const PANTS = ['#2b2d42', '#f2f2f2', '#3d5a80', '#c9ada7', '#264653', '#e9c46a', '#1d3557'];
const HAIR = ['#2b1d14', '#5a3825', '#e0c068', '#111111', '#a0522d', '#d0d0d0'];

const STREET_PEDS = 155, SPARE_PEDS = 8;
export const PED_DENSITY = { 'Downtown Nice City': 1, Brickell: 0.9, 'Ocean Drive': 0.85, 'Little Havana': 0.75, 'South Beach': 0.6, 'Nice Beach': 0.5, 'Coral Gables': 0.45, 'Biscayne Bay': 0.4, Hialeah: 0.35, Westchester: 0.3, 'Star Island': 0.25, Everglades: 0.05 };
export function spawnPeds(scene) {
  const peds = state.peds;
  const add = (x, z, kind, st = 'walk') => {
    const t = W.terrainAt(x, z);
    if (!W.walkable(t)) return;
    if (W.pointInBuilding(x, 1, z)) return;
    peds.push({ x, z, rot: rand(0, TAU), speed: rand(1.1, 1.7), tx: x, tz: z, phase: rand(0, 6), st, t: rand(0, 3), kind, fall: 0, home: { x, z } });
  };
  for (let k = 0; k < 400 && peds.length < 34; k++) add(rand(384, 428), rand(-380, 380), 'beach');
  for (let k = 0; k < 200 && peds.length < 46; k++) { const x = rand(402, 426), z = rand(-370, 370); if (W.terrainAt(x, z) === T.SAND && W.terrainAt(x + 4, z) === T.SAND) add(x, z, 'beach', 'lie'); }
  // Straßen-Fußgänger je nach Viertel: viel los in Downtown, kaum jemand im Sumpf (Wahrscheinlichkeit je Ort)
  const street0 = peds.length;
  for (let k = 0; k < 12000 && peds.length - street0 < STREET_PEDS; k++) {
    const e = pick(W.edges); if (e.bridge || e.len < 20) continue;
    const p = W.pointAlong(e.pts, rand(8, e.len - 8)), side = rng() < 0.5 ? 1 : -1, o = e.half + 1.5;
    const x = p.x - p.dz * side * o, z = p.z + p.dx * side * o;
    if (rng() > (PED_DENSITY[W.districtAt(x, z)] ?? 0.4)) continue;
    if (W.terrainAt(x, z) === T.URBAN) add(x, z, 'street');
  }
  for (let k = 0; k < 4; k++) add(W.RANGER.x + rand(-12, 12), W.RANGER.z + rand(4, 14), 'park');
  for (const p of W.parks) for (let k = 0; k < 2; k++) add(rand(p.x0 + 3, p.x1 - 3), rand(p.z0 + 3, p.z1 - 3), 'park');
  // Reserve für Fahrer, die beim Autoklau aus dem Wagen fallen (unsichtbar, bis sie gebraucht werden)
  for (let k = 0; k < SPARE_PEDS; k++) peds.push({ x: 0, z: 0, rot: 0, speed: rand(1.2, 1.7), tx: 0, tz: 0, phase: 0, st: 'off', t: 0, kind: 'jacked', fall: 0, home: { x: 0, z: 0 }, spare: true, used: 0 });

  const n = peds.length;
  const mat = new THREE.MeshLambertMaterial();
  for (const part of PED_PARTS) {
    const key = part.startsWith('arm') ? 'arm' : part.startsWith('leg') ? 'leg' : part;
    const im = new THREE.InstancedMesh(G.PERSON[key](), mat, n);
    im.castShadow = true; im.frustumCulled = false;
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    pedMeshes[part] = im; scene.add(im);
  }
  const c = new THREE.Color();
  peds.forEach((p, i) => {
    const skin = pick(SKIN), shirt = p.kind === 'beach' && rng() < 0.5 ? skin : pick(SHIRT), pants = pick(PANTS), hair = pick(HAIR);
    pedMeshes.torso.setColorAt(i, c.set(shirt)); pedMeshes.head.setColorAt(i, c.set(skin)); pedMeshes.hair.setColorAt(i, c.set(hair));
    pedMeshes.armL.setColorAt(i, c.set(skin)); pedMeshes.armR.setColorAt(i, c.set(skin));
    pedMeshes.legL.setColorAt(i, c.set(p.kind === 'beach' ? skin : pants)); pedMeshes.legR.setColorAt(i, c.set(p.kind === 'beach' ? skin : pants));
    p.dirty = true;
  });
}

const _m = new THREE.Matrix4(), _p = new THREE.Matrix4(), _r = new THREE.Matrix4(), _out = new THREE.Matrix4();
function newPedTarget(p) {
  for (let k = 0; k < 6; k++) {
    const a = rand(0, TAU), d = rand(6, 26);
    const x = p.home.x + Math.cos(a) * d * (p.kind === 'street' ? 1.6 : 1), z = p.home.z + Math.sin(a) * d * (p.kind === 'street' ? 1.6 : 1);
    if (pedOk(p, x, z)) { p.tx = x; p.tz = z; return true; }
  }
  return false;
}
function pedOk(p, x, z) {
  const t = W.terrainAt(x, z);
  if (p.kind === 'beach') return t === T.SAND || t === T.GRASS;
  if (p.kind === 'street') return t === T.URBAN;
  if (p.kind === 'jacked') return t === T.URBAN || t === T.ROAD || t === T.GRASS;   // rausgeworfener Fahrer: erst von der Straße runter
  return t === T.GRASS || t === T.URBAN || t === T.HAMMOCK;
}
function updatePeds(dt) {
  const pl = state.player, pv = pl.inVeh;
  const peds = state.peds;
  for (let i = 0; i < peds.length; i++) {
    const p = peds[i];
    const far = Math.abs(p.x - pl.x) > 220 || Math.abs(p.z - pl.z) > 220;
    if (far && !p.dirty) continue;
    p.dirty = false;
    if (p.st === 'off') { for (const part of PED_PARTS) pedMeshes[part].setMatrixAt(i, _out.makeScale(0, 0, 0)); continue; }
    // Gefahr durch Fahrzeug des Spielers
    if (pv && !pv.def.water && p.st !== 'down' && !far) {
      const dx = p.x - pv.x, dz = p.z - pv.z, d = Math.hypot(dx, dz);
      const sp = Math.abs(pv.speed);
      if (d < 2.4 && sp > 5) {
        p.st = 'down'; p.t = 4; p.fall = 0; p.rot = pv.h + Math.PI; knock(p);
        const push = 2.2; p.x += Math.sin(pv.h) * push; p.z += Math.cos(pv.h) * push;
        hooks.pedHit && hooks.pedHit();
      } else if (d < 14 && sp > 6 && p.st !== 'lie' && p.st !== 'flee') {
        const fx = Math.sin(pv.h), fz = Math.cos(pv.h), along = dx * fx + dz * fz, lat = dx * fz - dz * fx;
        if (along > 0 && Math.abs(lat) < 4) {
          p.st = 'flee'; p.t = 1.4;
          const s = lat >= 0 ? 1 : -1;
          p.fdx = fz * s; p.fdz = -fx * s; p.rot = Math.atan2(p.fdx, p.fdz);
        }
      }
    }
    let moving = false, speed = 0;
    if (p.st === 'walk') {
      const dx = p.tx - p.x, dz = p.tz - p.z, d = Math.hypot(dx, dz);
      if (d < 0.6) { p.st = 'idle'; p.t = rand(1, 5); if (p.kind === 'jacked' && W.terrainAt(p.x, p.z) === T.URBAN) { p.kind = 'street'; p.home = { x: p.x, z: p.z }; } }
      else {
        p.rot += wrap(Math.atan2(dx, dz) - p.rot) * Math.min(1, dt * 6);
        speed = p.speed; moving = true;
      }
    } else if (p.st === 'idle') { p.t -= dt; if (p.t <= 0) { if (newPedTarget(p)) p.st = 'walk'; else p.t = 2; } }
    else if (p.st === 'flee') { p.t -= dt; speed = 6; moving = true; if (p.t <= 0) { p.st = 'idle'; p.t = 1; } }
    else if (p.st === 'fight') {
      p.ft -= dt; p.hitCd = Math.max(0, p.hitCd - dt); p.punch = Math.max(0, p.punch - dt);
      const tv = pv, gx = tv ? tv.x : pl.x, gz = tv ? tv.z : pl.z, dx = gx - p.x, dz = gz - p.z, d = Math.hypot(dx, dz);
      if (p.ft <= 0 || d > 45 || pl.hp <= 0 || (tv && tv.def.water) || (hooks.busy && hooks.busy())) {
        p.st = 'idle'; p.t = 1; p.fighter = false;
        if (d < 30 && pl.hp > 0) hooks.toast(pick(['„Pah! Beim nächsten Mal …“', '„Ich hab dein Gesicht gesehen!“']), 2);
      } else {
        p.rot += wrap(Math.atan2(dx, dz) - p.rot) * Math.min(1, dt * 10);
        if (tv) {
          const reach = tv.def.wid / 2 + 1.1;
          if (d < reach + 0.7 && tv === p.car && Math.abs(tv.speed) < 3.5 && p.hitCd <= 0) {
            exitVehicle(); pl.cooldown = 1.6; p.pulled = true; p.hitCd = 0.9; p.punch = 0.3;
            hooks.toast(pick(['„Raus aus meinem Auto!“', '„Komm da raus!“', '„Her mit meinem Wagen!“']), 2);
            hooks.punchHit && hooks.punchHit(); hurtPlayer(FIGHT_DMG);
          } else if (d > reach) { speed = FIGHT_SPEED; moving = true; }
        } else if (d > 1.15) { speed = FIGHT_SPEED; moving = true; }
        else if (p.hitCd <= 0) {
          p.hitCd = 1.1; p.punch = 0.3;
          hooks.punchHit && hooks.punchHit(); hurtPlayer(FIGHT_DMG);
          const l = d || 1; pl.x += dx / l * 0.5; pl.z += dz / l * 0.5;
          if (rng() < 0.35) hooks.toast(pick(['„Zack!“', '„Das hast du davon!“', '„Autodieb!“']), 1.4);
        }
      }
    }
    else if (p.st === 'down') {
      p.t -= dt; p.fall = Math.min(1, p.fall + dt * 5);
      if (p.headless) {   // erst wieder auftauchen, wenn der Spieler weg ist – an anderer Stelle, mit Kopf
        if (p.t <= 0 && Math.hypot(p.x - pl.x, p.z - pl.z) > 45) { p.headless = false; p.x = p.home.x; p.z = p.home.z; p.st = 'idle'; p.t = 1; p.fall = 0; }
      } else if (p.out) {   // ohnmächtig: liegen bleiben, bis der Spieler weg ist
        p.fall = 1;
        if (p.t <= 0 && Math.hypot(p.x - pl.x, p.z - pl.z) > 70) {
          p.out = false; p.ko = 0; p.fall = 0; p.fighter = false;
          if (p.spare) p.st = 'off'; else { p.x = p.home.x; p.z = p.home.z; p.st = 'idle'; p.t = 1; }
        }
      } else {
        if (p.t < 0.8) p.fall = Math.max(0, p.t / 0.8);
        if (p.t <= 0) {
          p.fall = 0;
          if (p.fighter && p.ft > 0 && !(hooks.busy && hooks.busy())) {
            p.angry = false; p.st = 'fight';
            hooks.toast(pick(p.pulled ? ['„Das war noch nicht alles!“', '„Na warte!“', '„Jetzt reicht’s!“'] : ['„Das ist MEIN Auto! Na warte!“', '„Raus da, du Dieb!“', '„Nicht mit mir!“']), 2);
          } else if (p.angry) {   // rausgeworfener Fahrer: aufrappeln und schimpfend vom Spieler weglaufen
            p.angry = false; p.st = 'flee'; p.t = 1.8;
            let ax = p.x - pl.x, az = p.z - pl.z; const l = Math.hypot(ax, az) || 1; p.fdx = ax / l; p.fdz = az / l; p.rot = Math.atan2(p.fdx, p.fdz);
            if (rng() < 0.6) hooks.toast(pick(['„Das wirst du bereuen!“', '„Ich ruf die Polizei!“', '„Mein schönes Auto …“', '„Hilfe! Autodieb!“']));
          } else { p.st = 'idle'; p.t = 1; }
        }
      }
    }
    if (moving) {
      const vx = p.st === 'flee' ? p.fdx : Math.sin(p.rot), vz = p.st === 'flee' ? p.fdz : Math.cos(p.rot), rough = p.st === 'flee' || p.st === 'fight';
      const nx = p.x + vx * speed * dt, nz = p.z + vz * speed * dt;
      const r = W.resolveCircle(nx, nz, 0.4, 0);
      if ((rough ? W.walkable(W.terrainAt(r.x, r.z)) || W.terrainAt(r.x, r.z) === T.ROAD : pedOk(p, r.x, r.z)) && !(r.hit && p.st === 'walk')) { p.x = r.x; p.z = r.z; }
      else if (p.st === 'walk') { p.st = 'idle'; p.t = 0.5; }
      p.phase += dt * speed * 2.4;
    }
    // Spieler zu Fuß wegschieben
    if (!pv) {
      const dx = pl.x - p.x, dz = pl.z - p.z, d = Math.hypot(dx, dz);
      if (d < 0.8 && d > 1e-3) { pl.x = p.x + dx / d * 0.8; pl.z = p.z + dz / d * 0.8; }
    }
    // Matrizen
    const y = W.terrainAt(p.x, p.z) === T.DOCK ? 0.3 : 0;
    _m.makeRotationY(p.rot); _m.setPosition(p.x, y + (p.st === 'lie' ? 0.15 : 0), p.z);
    if (p.st === 'lie') _m.multiply(_r.makeRotationX(-Math.PI / 2));
    else if (p.fall > 0) _m.multiply(_r.makeRotationX(-Math.PI / 2 * p.fall));
    const s = Math.sin(p.phase), amt = moving ? Math.min(1, speed / 2) : 0;
    const swing = { torso: 0, head: 0, hair: 0, armL: s * 0.8 * amt, armR: -s * 0.8 * amt, legL: -s * 0.7 * amt, legR: s * 0.7 * amt };
    if (p.st === 'flee') { swing.armL = -2.5; swing.armR = -2.5; }
    if (p.st === 'fight') { swing.armL = -1.3; swing.armR = p.punch > 0 ? -1.75 : -1.1; }   // Fäuste hoch, Schlag nach vorn
    for (const part of PED_PARTS) {
      _p.makeRotationX(swing[part]); const pv3 = G.PIV[part]; _p.setPosition(pv3[0], pv3[1], pv3[2]);
      _out.multiplyMatrices(_m, _p);
      if (p.headless && (part === 'head' || part === 'hair')) _out.makeScale(0, 0, 0);
      pedMeshes[part].setMatrixAt(i, _out);
    }
  }
  for (const part of PED_PARTS) pedMeshes[part].instanceMatrix.needsUpdate = true;
  updateKoStars(peds, pl);
}
// Kleine kreisende Sternchen über ohnmächtigen Figuren (höchstens 6 gleichzeitig, nur in der Nähe)
const koStars = [];
function updateKoStars(peds, pl) {
  if (!koStars.length && hooks.scene) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d');
    c.font = '48px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('💫', 32, 34);
    const mat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthWrite: false });
    for (let k = 0; k < 6; k++) { const sp = new THREE.Sprite(mat); sp.scale.set(0.9, 0.9, 1); sp.visible = false; hooks.scene.add(sp); koStars.push(sp); }
  }
  let n = 0; const tt = performance.now() / 1000;
  for (const p of peds) {
    if (n >= koStars.length) break;
    if (!p.out || p.st !== 'down' || Math.abs(p.x - pl.x) > 60 || Math.abs(p.z - pl.z) > 60) continue;
    const sp = koStars[n++], hx = p.x - Math.sin(p.rot) * 1.4, hz = p.z - Math.cos(p.rot) * 1.4;
    sp.visible = true; sp.position.set(hx + Math.cos(tt * 3) * 0.35, 0.75 + Math.sin(tt * 5) * 0.08, hz + Math.sin(tt * 3) * 0.35);
  }
  for (let k = n; k < koStars.length; k++) koStars[k].visible = false;
}

// ======================= Tiere =======================
const animals = { gators: [], manatees: [], dolphins: [], birds: null, birdData: [] };
// Missionsorte im Sumpf sind alligatorfrei: dort spawnt keiner, keiner läuft hinein, keiner greift an
let SAFE = null;
const inSafe = (x, z, r) => { if (!SAFE) SAFE = (W.KEEP || []).filter(([px]) => px < -250); for (const [px, pz] of SAFE) if (Math.hypot(px - x, pz - z) < r) return true; return false; };
export function spawnAnimals(scene) {
  const gGeo = G.gatorGeo(), gMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  for (let k = 0, n = 0; k < 5000 && n < 14; k++) {
    const x = rand(-590, -460), z = rand(-390, 390);
    const t = W.terrainAt(x, z);
    if ((t === T.SHALLOW || t === T.MARSH) && Math.abs(z) > 15 && !inSafe(x, z, 60)) {
      const m = new THREE.Mesh(gGeo, gMat); m.castShadow = true; scene.add(m);
      animals.gators.push({ m, x, z, h: rand(0, TAU), tx: x, tz: z, hx: x, hz: z, t: rand(0, 5), warned: 0 }); n++;
    }
  }
  // ein Alligator direkt an der Ranger-Station (zum Entdecken)
  const m0 = new THREE.Mesh(gGeo, gMat); m0.castShadow = true; scene.add(m0);
  animals.gators.push({ m: m0, x: W.RANGER.x + 12, z: W.RANGER.z - 40, h: 0, tx: W.RANGER.x + 12, tz: W.RANGER.z - 40, hx: W.RANGER.x + 12, hz: W.RANGER.z - 40, t: 3, warned: 0 });
  for (const g of animals.gators) {
    g.mode = 'idle'; g.hp = 3; g.bite = 0; g.stun = 0;
    g.tgt = { x: g.x, z: g.z, r: 0.9, dead: false, hit: (w, fx, fz) => hitGator(g, w, fx, fz) };
    state.extra.push(g.tgt);
  }
  const manGeo = G.manateeGeo();
  for (let k = 0; k < 5; k++) {
    const m = new THREE.Mesh(manGeo, gMat); scene.add(m);
    animals.manatees.push({ m, cx: rand(160, 240), cz: rand(-300, 300), r: rand(10, 25), a: rand(0, TAU), sp: rand(0.02, 0.05) });
  }
  const dGeo = G.dolphinGeo();
  for (let k = 0; k < 4; k++) {
    const m = new THREE.Mesh(dGeo, gMat); scene.add(m);
    animals.dolphins.push({ m, cx: rand(470, 560), cz: rand(-300, 300), r: rand(15, 30), a: rand(0, TAU), sp: rand(0.15, 0.25), ph: rand(0, 6) });
  }
  const nb = 18;
  animals.birds = new THREE.InstancedMesh(G.birdGeo(), gMat, nb); animals.birds.frustumCulled = false; scene.add(animals.birds);
  for (let k = 0; k < nb; k++) {
    const flock = k % 3;
    const c = [[415, -150], [200, 120], [-450, -120]][flock];
    animals.birdData.push({ cx: c[0] + rand(-15, 15), cz: c[1] + rand(-15, 15), r: rand(25, 45), a: rand(0, TAU), sp: rand(0.25, 0.4) * (flock === 1 ? -1 : 1), y: rand(16, 30), ph: rand(0, 6) });
  }
}
let fistWarn = 0;
function hitGator(g, w, fx, fz) {
  if (g.mode === 'dead') return;
  if (w === 'water') { hooks.toast('🐊 Der Alligator findet das eher erfrischend …', 2); return; }
  if (w === 'pepper' || w === 'taser' || w === 'pistol') { g.mode = 'retreat'; g.stun = w === 'pepper' ? 4 : 5; hooks.toast(w === 'taser' ? '🐊 Bzzzt – der Alligator zieht sich zurück!' : '🐊 Das Pfefferspray vertreibt ihn!', 2); return; }
  if (w === 'shotgun' || w === 'harpoon' || ((w === 'bat' || w === 'golf') && --g.hp <= 0)) {
    g.mode = 'dead'; g.tgt.dead = true; g.deadT = 45;
    hooks.toast('🐊 Der Alligator ist erledigt. (Notwehr – die Ranger kümmern sich darum.)', 3);
    return;
  }
  // Schlag: kurz zurückgedrängt
  g.mode = 'retreat'; g.stun = w === 'bat' || w === 'golf' ? 2.5 : 1.6;
  g.x += fx * (w === 'bat' ? 1.6 : 0.6); g.z += fz * (w === 'bat' ? 1.6 : 0.6);
  if (w === 'fist' && fistWarn <= 0) { hooks.toast('Mit bloßen Fäusten hast du gegen einen Alligator keine Chance – lauf weg oder nimm eine Waffe!', 3.5); fistWarn = 25; }
}
const gatorOk = (x, z) => gatorLandT(W.terrainAt(x, z)) && !inSafe(x, z, 50);
const gatorLandT = (t) => t === T.SHALLOW || t === T.MARSH || t === T.GRASS || t === T.HAMMOCK || t === T.SAND;
function updateAnimals(dt, time) {
  const pl = state.player;
  fistWarn -= dt;
  if (pl.hurtT !== undefined) { pl.hurtT += dt; if (pl.hurtT > 6 && pl.hp < 100) { pl.hp = Math.min(100, pl.hp + 5 * dt); hooks.hurt && hooks.hurt(pl.hp); } }
  for (const g of animals.gators) {
    const dpl = Math.hypot(pl.x - g.x, pl.z - g.z);
    if (dpl > 260) continue;
    g.t -= dt; g.bite -= dt;
    if (g.mode === 'dead') {
      g.deadT -= dt;
      g.m.position.set(g.x, W.terrainAt(g.x, g.z) === T.SHALLOW ? -0.3 : 0.25, g.z); g.m.rotation.set(0, g.h, Math.PI);
      if (g.deadT <= 0 && dpl > 80) { g.mode = 'idle'; g.hp = 3; g.tgt.dead = false; g.x = g.hx; g.z = g.hz; g.m.rotation.set(0, g.h, 0); }
      continue;
    }
    const exposed = !pl.inVeh && pl.hp > 0 && !inSafe(pl.x, pl.z, 40);
    if (g.mode === 'retreat') {
      g.stun -= dt;
      const ax = g.x - pl.x, az = g.z - pl.z, ad = Math.hypot(ax, az) || 1;
      g.h += wrap(Math.atan2(ax, az) - g.h) * Math.min(1, dt * 4);
      const nx = g.x + ax / ad * 2.5 * dt, nz = g.z + az / ad * 2.5 * dt;
      if (gatorOk(nx, nz)) { g.x = nx; g.z = nz; }
      if (g.stun <= 0) g.mode = 'idle';
    } else if (g.mode === 'charge') {
      // Angriff: kurzer, schneller Sprint – Alligatoren geben nach kurzer Strecke auf
      const home = Math.hypot(g.x - g.hx, g.z - g.hz);
      if (!exposed || dpl > 15 || home > 28) { g.mode = 'idle'; g.tx = g.hx; g.tz = g.hz; g.t = 6; }
      else {
        g.h += wrap(Math.atan2(pl.x - g.x, pl.z - g.z) - g.h) * Math.min(1, dt * 5);
        if (dpl > 1.3) {
          const nx = g.x + Math.sin(g.h) * 5.0 * dt, nz = g.z + Math.cos(g.h) * 5.0 * dt;
          if (gatorOk(nx, nz)) { g.x = nx; g.z = nz; }
        }
        if (dpl < 1.7 && g.bite <= 0) {
          g.bite = 1.4;
          hooks.toast(pick(['🐊 Autsch! Der Alligator hat zugebissen!', '🐊 Er hat dich erwischt!', '🐊 Zack – Biss ins Bein!']), 1.6);
          const kx = (pl.x - g.x) / (dpl || 1), kz = (pl.z - g.z) / (dpl || 1);
          const rr = W.resolveCircle(pl.x + kx * 1.8, pl.z + kz * 1.8, 0.4, 0); pl.x = rr.x; pl.z = rr.z;
          hurtPlayer(25);
        }
      }
    } else if (exposed && dpl < 8) {
      g.mode = 'charge';
      if (g.warned <= 0) { hooks.toast('🐊 Der Alligator greift an! Renn weg – oder wehr dich mit einer Waffe!', 3); g.warned = 15; }
    } else if (exposed && dpl < 14) {
      g.h += wrap(Math.atan2(pl.x - g.x, pl.z - g.z) - g.h) * Math.min(1, dt * 3);
      if (g.warned <= 0) { hooks.toast('🐊 Vorsicht, Alligator! Halt Abstand.', 2.5); g.warned = 15; }
    } else if (g.t <= 0) {
      const a = rand(0, TAU), d = rand(5, 20), x = g.x + Math.cos(a) * d, z = g.z + Math.sin(a) * d;
      const t = W.terrainAt(x, z);
      if ((t === T.SHALLOW || t === T.MARSH) && !inSafe(x, z, 55)) { g.tx = x; g.tz = z; }
      g.t = rand(4, 12);
    } else {
      const dx = g.tx - g.x, dz = g.tz - g.z, d = Math.hypot(dx, dz);
      if (d > 0.5) { g.h += wrap(Math.atan2(dx, dz) - g.h) * Math.min(1, dt * 1.5); g.x += Math.sin(g.h) * 0.9 * dt; g.z += Math.cos(g.h) * 0.9 * dt; }
    }
    g.warned -= dt;
    g.tgt.x = g.x; g.tgt.z = g.z;
    const t = W.terrainAt(g.x, g.z);
    g.m.position.set(g.x, t === T.SHALLOW ? -0.48 : -0.02, g.z);
    g.m.rotation.y = g.h + Math.sin(time * 2 + g.x) * 0.04;
  }
  for (const m of animals.manatees) {
    m.a += m.sp * dt;
    const x = m.cx + Math.cos(m.a) * m.r, z = m.cz + Math.sin(m.a) * m.r;
    m.m.position.set(x, -0.75 + Math.max(0, Math.sin(time * 0.3 + m.cx)) * 0.35, z);
    m.m.rotation.y = Math.atan2(-Math.sin(m.a), Math.cos(m.a)) + (m.sp > 0 ? 0 : Math.PI);
  }
  for (const d of animals.dolphins) {
    d.a += d.sp * dt; d.ph += dt * 1.6;
    const x = d.cx + Math.cos(d.a) * d.r, z = d.cz + Math.sin(d.a) * d.r;
    const s = Math.sin(d.ph), jump = Math.max(0, s - 0.55) / 0.45;
    d.m.position.set(x, -1.6 + jump * 3.2, z);
    d.m.rotation.y = Math.atan2(-Math.sin(d.a), Math.cos(d.a));
    d.m.rotation.x = -Math.cos(d.ph) * 0.7 * (jump > 0 ? 1 : 0.2);
  }
  const o = new THREE.Object3D();
  animals.birdData.forEach((b, i) => {
    b.a += b.sp * dt * 0.4;
    o.position.set(b.cx + Math.cos(b.a) * b.r, b.y + Math.sin(time + b.ph) * 1.5, b.cz + Math.sin(b.a) * b.r);
    const sg = Math.sign(b.sp); o.rotation.set(0, Math.atan2(-Math.sin(b.a) * sg, Math.cos(b.a) * sg), Math.sin(time * 7 + b.ph) * 0.35);
    o.updateMatrix(); animals.birds.setMatrixAt(i, o.matrix);
  });
  animals.birds.instanceMatrix.needsUpdate = true;
}

// ======================= Hauptupdate =======================
export function setHooks(h) { hooks = { ...hooks, ...h }; }
// Gesundheit: Schaden durch Tiere; bei 0 wird man ohnmächtig (Hook knockout), sonst langsame Erholung
export function hurtPlayer(n) {
  const p = state.player; if (p.hp <= 0) return;
  p.hp = Math.max(0, p.hp - n); p.hurtT = 0;
  hooks.hurt && hooks.hurt(p.hp);
  if (p.hp <= 0) hooks.knockout && hooks.knockout();
}
export function healPlayer(n = 100) { state.player.hp = Math.min(100, state.player.hp + n); state.player.hurtT = 99; hooks.hurt && hooks.hurt(state.player.hp); }
export function updateEntities(dt, input, camYaw, time, night) {
  state.time = time;
  updatePlayer(dt, input, camYaw);
  for (const v of state.vehicles) {
    if (v.ai) {
      if (Math.abs(v.x - state.player.x) < 420 && Math.abs(v.z - state.player.z) < 420) updateAI(v, dt);
    } else if (!v.driven && v.def.water) placeVehicleMesh(v, dt);
    if (v.beacon) { const on = Math.floor(time * 4) % 2 === 0; v.beacon[0].visible = on; v.beacon[1].visible = !on; }
    if (v.damage >= 55 && Math.random() < dt * (v.damage >= 85 ? 14 : 7) && Math.abs(v.x - state.player.x) < 90 && Math.abs(v.z - state.player.z) < 90) emitSmoke(v, v.damage >= 85);
    if (v.glow) v.glow.material.opacity = 0.25 + night * 0.5;
  }
  updateSmoke(dt);
  updatePeds(dt);
  updateFlying(dt);
  updateAnimals(dt, time);
}
