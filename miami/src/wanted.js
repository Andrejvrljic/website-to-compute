// Fahndungslevel: Nur Straftaten erhöhen die Fahndung. Die Polizei weiß NICHT automatisch, wo du bist:
// Streifenwagen patrouillieren (mehr bei mehr Sternen) und jagen dich erst, wenn sie dich sehen.
// Bei Straftaten ohne Zeugen fährt eine Streife zum Tatort. Wer außer Sicht bleibt, hängt die Polizei ab.
// Ab 5 Sternen rücken Spezialeinheiten (SWAT) an. Bei Festnahme ist das Bargeld weg.
// Seit v31: Wer lange genug nicht gesehen wird, ist die Fahndung los – 1★ nach 25 s, 2★ nach 40 s, 3★ nach 150 s.
// Bei 4 und 5 Sternen hilft nur noch Mastermind. Die Polizei wird je Stern schneller:
// 1★ langsamer als du, 2★ gleich schnell, ab 3★ schneller. Gesetze einhalten lohnt sich!
import * as THREE from 'three';
import * as W from './world.js';
import * as E from './entities.js';
import * as UI from './ui.js';
import { save, persist } from './mission.js';
import { makeSign } from './build.js';
import { rand, pick } from './noise.js';

const { T } = W;
let scene = null, hooks = { pause: () => {}, sound: () => {} };
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

// Wie stark eine Tat die Fahndung erhöht (1,0 = ein Stern)
const HEAT = { carbreak: 0.35, caralarm: 0.9, copassault: 0.8, copko: 1.0, vandal: 0.7, arson: 1.1, copsmash: 1.6, punch: 0.35, bat: 0.45, runover: 0.6, carjack: 0.4, copcar: 1.5, rampolice: 0.5, shot: 0.3, kill: 1.2, squirt: 0.08, stun: 0.5 };
let wanted = 0, evadeT = 0, spawnT = 0, bustT = 0, rampCool = 0, busting = false, lastStars = 0;
let spotted = false, lostT = 0, patrolT = 0, seeT = 0;
const lastKnown = { x: 0, z: 0 };
const pursuers = [], officers = [], patrols = [];
export const stars = () => Math.min(5, Math.floor(wanted));
// Untertauchen: Sekunden ohne Sichtkontakt, bis die Fahndung von allein endet (Infinity = nur Mastermind)
export const HIDE = [0, 25, 40, 150, Infinity, Infinity];
// Tempo der Polizei relativ zu deinem Sprint (zu Fuß) bzw. Zuschlag beim Autofahren
const FOOT = [0, 0.8, 1.0, 1.12, 1.2, 1.3];
const CAR = [0, 0.8, 1.0, 1.12, 1.2, 1.3];
const CAR_PLUS = [0, -3, 0, 3, 5, 7];   // km/h-artiger Zuschlag (m/s) gegenüber deinem Wagen bei enger Verfolgung
export const level = stars;

export function crime(type, v) {
  if (busting) return;
  if (type === 'rampolice') { if (rampCool > 0) return; rampCool = 2; }
  const before = stars();
  // K.o. geschlagen: sofort mindestens 2 Sterne (Polizei so schnell wie der Spieler)
  wanted = type === 'ko' ? Math.max(wanted, 2.05) : (type === 'trespass' || type === 'safe') ? Math.max(wanted, 1.05) : Math.min(5.99, wanted + (HEAT[type] || 0.3));
  if (type === 'copcar' && v) { dropPursuer(v); dropPatrol(v); }
  evadeT = 0;
  const p = E.state.player; lastKnown.x = p.x; lastKnown.z = p.z;
  // Hat ein Polizist die Tat gesehen? Dann sofort Verfolgung – sonst rufen Zeugen eine Streife zum Tatort
  const witness = [...pursuers, ...patrols].find((c) => canSee(c, 55)) || officers.find((o) => canSee(o, 40));
  if (witness) { if (witness.car === undefined) spot(witness); else spot(null); }
  else if (!spotted && stars() > 0 && !pursuers.some((c) => c.pursuit.mode === 'search')) setTimeout(() => { if (!spotted && stars() > 0) dispatchSearch(); }, 6000);
  if (stars() > before) {
    const n = stars();
    UI.toast(before === 0 ? '🚨 Die Polizei sucht dich! Tauch unter – oder lass deine Akte bei Mastermind (lila M) sofort löschen.'
      : n >= 4 ? `🚨 Fahndungslevel ${n}! Untertauchen klappt jetzt nicht mehr – nur Mastermind (lila M) kann deine Akte noch löschen.`
      : n === 3 ? '🚨 Fahndungslevel 3! Die Polizei ist jetzt schneller als du – und Untertauchen dauert lange.'
      : `🚨 Fahndungslevel ${n}! Die Polizei ist jetzt genauso schnell wie du.`, before === 0 || n >= 3 ? 5 : 3);
    hooks.sound('alarm');
  }
}

// ---------- Sichtprüfung ----------
// Sieht ein Polizist/Streifenwagen den Spieler? Entfernung + keine Hauswand dazwischen.
function canSee(c, maxD) {
  if (c.down > 0) return false;   // umgehauene Polizisten sehen nichts
  const p = E.state.player, o = p.inVeh || p;
  const d = Math.hypot(o.x - c.x, o.z - c.z);
  if (d > (maxD || 34 + stars() * 5)) return false;
  for (let k = 1; k < 6; k++) { const t = k / 6; if (W.pointInBuilding(c.x + (o.x - c.x) * t, 1.6, c.z + (o.z - c.z) * t)) return false; }
  return true;
}
function spot(car) {
  const p = E.state.player;
  lastKnown.x = p.x; lastKnown.z = p.z; lostT = 0;
  if (car && !car.pursuit) { dropPatrol(car); makePursuer(car, null); }
  else if (car && car.pursuit) car.pursuit.mode = 'chase';
  if (!spotted) { spotted = true; spawnT = 3; UI.toast(car ? '🚔 Eine Streife hat dich entdeckt – Verfolgung!' : '🚔 Die Polizei hat dich gesehen – Verfolgung!', 3); hooks.sound('alarm'); }
}
function nearestNode(x, z) { let b = null, bd = 1e9; for (const n of W.nodes.values()) { const d = Math.hypot(n.x - x, n.z - z); if (d < bd) { bd = d; b = n; } } return b; }
function makePursuer(v, mode) {
  v.ai = null;
  const n = nearestNode(v.x, v.z);
  v.pursuit = { next: n, prev: null, stuckT: 0, backT: 0, lx: v.x, lz: v.z, officer: null, mode: mode || 'chase' };
  if (!pursuers.includes(v)) pursuers.push(v);
}
// Wagen außer Sichtweite des Spielers erzeugen (Polizei soll nicht aus dem Nichts auftauchen)
function spawnCar(minD, maxD, swat, nearX, nearZ) {
  const p = E.state.player, cx = nearX ?? p.x, cz = nearZ ?? p.z;
  const cands = [...W.nodes.values()].filter((n) => { const d = Math.hypot(n.x - cx, n.z - cz), dp = Math.hypot(n.x - p.x, n.z - p.z); return d > minD && d < maxD && dp > 70; });
  if (!cands.length) return null;
  const n = pick(cands);
  const v = swat ? E.spawnVehicle(scene, 'van', n.x, n.z, Math.atan2(p.x - n.x, p.z - n.z), '#15181c') : E.spawnVehicle(scene, 'police', n.x, n.z, Math.atan2(p.x - n.x, p.z - n.z));
  if (swat) v.swat = true;
  return v;
}
function spawnPursuer() {
  const swat = stars() >= 5 && pursuers.filter((c) => c.swat).length < 2 && pursuers.some((c) => !c.swat);
  // Verstärkung kommt dorthin, wo du zuletzt gesehen wurdest – nicht automatisch zu dir
  const v = spawnCar(85, 170, swat, lastKnown.x, lastKnown.z); if (!v) return;
  makePursuer(v, 'chase');
  if (swat) UI.toast('⚠ Spezialeinheit im Anmarsch!', 2.5);
}
// Streife fährt zum Tatort (letzte bekannte Position)
function dispatchSearch() {
  const v = spawnCar(100, 190, false, lastKnown.x, lastKnown.z); if (!v) return;
  makePursuer(v, 'search');
  UI.toast('📻 Zeugen haben die Polizei gerufen – eine Streife fährt zum Tatort.', 3);
}
function spawnPatrol() {
  const v = spawnCar(90, 220, false); if (!v) return;
  E.giveAI(v); v.patrol = true; patrols.push(v);
}
function dropPatrol(v) { const i = patrols.indexOf(v); if (i >= 0) patrols.splice(i, 1); v.patrol = false; }
function dropPursuer(v) {
  const i = pursuers.indexOf(v); if (i >= 0) pursuers.splice(i, 1);
  if (v.pursuit && v.pursuit.officer) removeOfficer(v.pursuit.officer);
  v.pursuit = null;
}
function nextNode(from, prev, p) {
  let best = null, bd = 1e9;
  for (const n of from.nb) {
    if (n === prev && from.nb.length > 1) continue;
    const d = Math.hypot(n.x - p.x, n.z - p.z);
    if (d < bd) { bd = d; best = n; }
  }
  return best || from.nb[0];
}
function updatePursuer(v, dt) {
  const p0 = E.state.player, s = v.pursuit, pv = p0.inVeh;
  // Bei Verfolgung fährt die Polizei zum Spieler, bei der Suche nur zur letzten bekannten Position
  // Ohne Sichtkontakt kennt auch die Verfolgung nur die letzte gemeldete Position
  const p = s.mode === 'chase' && lostT < 2 ? p0 : lastKnown;
  const dp = Math.hypot(p.x - v.x, p.z - v.z);
  if (s.mode !== 'chase' && dp < 14) { dropPursuer(v); E.giveAI(v); v.patrol = true; patrols.push(v); return; }
  let tx = p.x, tz = p.z;
  if (dp > 40 || s.mode !== 'chase') {
    if (Math.hypot(s.next.x - v.x, s.next.z - v.z) < 7) { const n = nextNode(s.next, s.prev, p); s.prev = s.next; s.next = n; }
    tx = s.next.x; tz = s.next.z;
  }
  const want = Math.atan2(tx - v.x, tz - v.z), diff = wrap(want - v.h);
  const st0 = Math.max(1, stars()), cf = CAR[st0];
  let target = s.mode !== 'chase' ? 15 : dp > 40 ? (v.swat ? 21 : 23) * cf : pv ? clamp(Math.abs(pv.speed) + CAR_PLUS[st0], 8, 26 + st0 * 2) : clamp((dp - 8) * 1.2, 0, 12);
  if (Math.abs(diff) > 1.0 && dp > 12) target = Math.min(target, 11);
  // Festgefahren? Kurz zurücksetzen
  s.stuckT += dt;
  if (s.stuckT > 1.5) {
    if (Math.hypot(v.x - s.lx, v.z - s.lz) < 1.2 && target > 3) s.backT = 1.1;
    s.lx = v.x; s.lz = v.z; s.stuckT = 0;
  }
  if (s.backT > 0) { s.backT -= dt; v.speed += clamp(-8 - v.speed, -30 * dt, 30 * dt); v.h -= clamp(diff, -2 * dt, 2 * dt); }
  else {
    v.speed += clamp(target - v.speed, -28 * dt, 16 * dt);
    v.h += clamp(diff, -2.3 * dt, 2.3 * dt) * Math.min(1, Math.abs(v.speed) / 6 + 0.25);
  }
  const ox = v.x, oz = v.z;
  v.x += Math.sin(v.h) * v.speed * dt; v.z += Math.cos(v.h) * v.speed * dt;
  if (W.terrainAt(v.x, v.z) === T.DEEP) { v.x = ox; v.z = oz; v.speed = 0; s.backT = 1; }
  for (const o of [1.2, -1.2]) {
    const fx = v.x + Math.sin(v.h) * o, fz = v.z + Math.cos(v.h) * o;
    const r = W.resolveCircle(fx, fz, 1.0, 0.5);
    if (r.hit) { v.x += r.x - fx; v.z += r.z - fz; v.speed *= 0.6; }
  }
  // Rammen des Spielerfahrzeugs
  if (s.mode === 'chase' && pv && dp < 3.6) {
    const nx = (p.x - v.x) / (dp || 1), nz = (p.z - v.z) / (dp || 1);
    pv.x += nx * (3.6 - dp) * 0.25; pv.z += nz * (3.6 - dp) * 0.25;
    pv.speed *= 0.97; v.speed *= 0.3;
  }
  v.vx = Math.sin(v.h) * v.speed; v.vz = Math.cos(v.h) * v.speed;
  v.y = W.terrainAt(v.x, v.z) === T.SHALLOW ? -0.2 : 0;
  v.g.position.set(v.x, v.y, v.z); v.g.rotation.y = v.h;
  // Polizist steigt aus, wenn der Spieler zu Fuß ist
  if (s.mode === 'chase' && !pv && !s.officer && dp < 12 && Math.abs(v.speed) < 3) { s.officer = spawnOfficer(v); if (v.swat) spawnOfficer(v, true); }
}

// ---------- Polizisten zu Fuß ----------
function spawnOfficer(v, second) {
  const sw = !!v.swat;
  const { g, parts } = E.makePersonGroup({ shirt: sw ? '#1b1d21' : '#1d3b6b', skin: pick(['#f1c9a5', '#d9a77c', '#8d5a3b', '#5c3a26']), hair: '#111111', pants: sw ? '#1b1d21' : '#1a2638' }, false);
  const cap = new THREE.Mesh(sw ? new THREE.BoxGeometry(0.6, 0.3, 0.6) : new THREE.BoxGeometry(0.5, 0.14, 0.5), new THREE.MeshLambertMaterial({ color: sw ? '#2b2f36' : '#13284a' })); cap.position.y = sw ? 0.55 : 0.5; parts.head.add(cap);
  if (sw) { const vest = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.6, 0.46), new THREE.MeshLambertMaterial({ color: '#3a3f46' })); vest.position.y = 0.35; parts.torso.add(vest); }
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.2), new THREE.MeshLambertMaterial({ color: '#0b0b0b' })); visor.position.set(0, 0.44, 0.3); parts.head.add(visor);
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.02), new THREE.MeshBasicMaterial({ color: '#ffd23f' })); badge.position.set(0.14, 0.5, 0.16); parts.torso.add(badge);
  const lx = Math.cos(v.h), lz = -Math.sin(v.h);
  const o = { g, parts, x: v.x + lx * (second ? -1.8 : 1.8), z: v.z + lz * (second ? -1.8 : 1.8), rot: v.h, phase: 0, car: second ? null : v, swat: sw };
  g.rotation.order = 'YXZ'; g.position.set(o.x, 0, o.z); scene.add(g); officers.push(o);
  // Man kann sich wehren: Polizisten sind Ziele für Fäuste und Waffen (siehe hitOfficer)
  o.hp = sw ? 4 : 2; o.down = 0; o.fall = 0; o.ko = 0; o.out = false; o.grab = 0;
  o.tgt = { x: o.x, z: o.z, r: 0.45, dead: false, hit: (w, fx, fz) => hitOfficer(o, w, fx, fz) };
  E.state.extra.push(o.tgt);
  if (rng01() < 0.5 && !second) UI.toast(sw ? 'SWAT: „Zugriff! Auf den Boden!“' : pick(['Polizei: „Stehen bleiben!“', 'Polizei: „Hände hoch!“', 'Polizei: „Keine Bewegung!“']), 2.2);
  return o;
}
const rng01 = () => Math.random();
// ---------- Gegen Polizisten kämpfen ----------
// Treffer schwächen den Polizisten; ist seine „Ausdauer“ (hp) aufgebraucht, geht er für ein paar Sekunden zu Boden –
// Zeit zum Flüchten. Wer einen Polizisten mehr als dreimal umhaut, schlägt ihn K.o. (bleibt liegen, kein Blut).
// Jeder Angriff erhöht die Fahndung deutlich – Flucht durch Gewalt hat ihren Preis.
const DOWN_T = { pistol: 8, fist: 3.5, bat: 5, golf: 5, taser: 6, pepper: 5, harpoon: 6, shotgun: 7, water: 0 };
const DMG = { pistol: 9, fist: 1, bat: 2, golf: 2, taser: 4, pepper: 3, harpoon: 3, shotgun: 4, water: 0 };
let assaultCool = 0;
function hitOfficer(o, w, fx, fz) {
  if (o.out) return;
  if (assaultCool <= 0) { crime('copassault'); assaultCool = 1.5; }
  if (w === 'pistol') { o.out = true; o.down = 1e9; o.ko = 4; o.tgt.dead = true; o.rot = Math.atan2(-fx, -fz); o.fall = 0; crime('copko'); crime('ko'); UI.toast('💤 Polizist bewusstlos! Jetzt wird es richtig ernst …', 2.5); return; }
  if (w === 'water') { o.down = 0; o.grab = 0; o.slow = 2; UI.toast(pick(['Polizei: „Hey! Meine Uniform!“', 'Polizei: „Lass das sofort!“']), 1.6); return; }
  o.grab = 0;
  if (o.down > 0) return;
  o.hp -= DMG[w] || 1;
  const push = 0.25; const r = W.resolveCircle(o.x + fx * push, o.z + fz * push, 0.4, 0); o.x = r.x; o.z = r.z;
  if (o.hp > 0) { UI.toast(pick(['Polizei: „Widerstand gegen die Staatsgewalt!“', 'Polizei: „Das wird teuer!“', 'Polizei: „Lass das!“']), 1.4); hooks.sound('punch'); return; }
  o.ko++; o.hp = o.swat ? 4 : 2; o.rot = Math.atan2(-fx, -fz); o.fall = 0;
  if (o.ko > 3) { o.out = true; o.down = 1e9; o.tgt.dead = true; crime('copko'); crime('ko'); UI.toast('💫 Polizist K.o.! Jetzt wird es richtig ernst …', 2.5); }
  else { o.down = (DOWN_T[w] || 3.5) * (o.swat ? 0.7 : 1); UI.toast(pick(['Polizist geht zu Boden – lauf!', 'Der Polizist liegt – jetzt nichts wie weg!', 'Umgehauen! Nutze die Sekunden zur Flucht!']), 1.8); }
  hooks.sound('punch');
}
function removeOfficer(o) { if (o.tgt) { o.tgt.dead = true; const k = E.state.extra.indexOf(o.tgt); if (k >= 0) E.state.extra.splice(k, 1); } scene.remove(o.g); const i = officers.indexOf(o); if (i >= 0) officers.splice(i, 1); if (o.car && o.car.pursuit) o.car.pursuit.officer = null; }
function updateOfficer(o, dt) {
  const p = E.state.player;
  const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz);
  let speed = 0;
  o.tgt.x = o.x; o.tgt.z = o.z;
  // Am Boden: hinfallen, liegen bleiben, wieder aufstehen
  if (o.down > 0) {
    o.down -= dt; o.fall = Math.min(1, o.fall + dt * 5);
    if (!o.out && o.down < 0.8) o.fall = Math.max(0, o.down / 0.8);
    if (o.down <= 0) { o.down = 0; o.fall = 0; if (rng01() < 0.6) UI.toast(pick(['Polizei: „Jetzt reicht’s!“', 'Polizei: „Bleib stehen!“']), 1.4); }
    o.g.rotation.x = -Math.PI / 2 * o.fall; o.g.rotation.y = o.rot; o.g.position.set(o.x, 0.15 * o.fall, o.z);
    for (const k of ['armL', 'armR', 'legL', 'legR']) o.parts[k].rotation.x = 0;
    if (o.out && d > 70) removeOfficer(o);
    return;
  }
  o.g.rotation.x = 0; if (o.slow > 0) o.slow -= dt;
  if (d > 1.0) {
    speed = d > 40 ? 0 : E.RUN_SPEED * (o.swat ? FOOT[5] : FOOT[Math.max(1, stars())]) * (o.slow > 0 ? 0.5 : 1);
    o.rot += wrap(Math.atan2(dx, dz) - o.rot) * Math.min(1, dt * 8);
    const r = W.resolveCircle(o.x + Math.sin(o.rot) * speed * dt, o.z + Math.cos(o.rot) * speed * dt, 0.4, 0);
    o.x = r.x; o.z = r.z;
  }
  o.phase += dt * speed * 2.2;
  const s = Math.sin(o.phase), a = speed > 0 ? 1 : 0;
  o.parts.armL.rotation.x = s * 0.9 * a; o.parts.armR.rotation.x = -s * 0.9 * a;
  o.parts.legL.rotation.x = -s * 0.8 * a; o.parts.legR.rotation.x = s * 0.8 * a;
  const t = W.terrainAt(o.x, o.z);
  o.g.position.set(o.x, t === T.DOCK ? 0.3 : t === T.DEEP ? -0.9 : t === T.SHALLOW ? -0.3 : 0, o.z); o.g.rotation.y = o.rot;
  // Festnahme: Er packt dich – kurz Zeit, dich loszureißen (zuschlagen) oder wegzurennen
  if (!p.inVeh && d < 1.25 && !p.swim) { if (o.grab === 0) UI.toast('Er packt dich! Hau zu oder reiß dich los!', 1.4); o.grab += dt; if (o.grab > 1.1) bust(); } else o.grab = Math.max(0, o.grab - dt * 2);
  if (p.inVeh && d < 2.6 && Math.abs(p.inVeh.speed) < 2) bust();
  if (d > 90) removeOfficer(o);
}

// ---------- Festnahme ----------
function bust() {
  if (busting) return;
  busting = true;
  const lost = save.money;
  hooks.pause(true);
  $('bustedSub').textContent = lost > 0 ? `Die Polizei hat dir dein ganzes Bargeld abgenommen: $${lost.toLocaleString('de-DE')}` : 'Zum Glück hattest du kein Geld dabei.';
  if ((save.bank || 0) > 0) $('bustedSub').textContent += ` – Dein Tresor ($${save.bank.toLocaleString('de-DE')}) ist sicher.`;
  if ((save.weapons || []).length) $('bustedSub').textContent += ' Deine Waffen behältst du – sie liegen sicher in deinem Waffenkoffer.';
  $('busted').classList.add('on');
  hooks.sound('busted');
  setTimeout(() => {
    const p = E.state.player;
    if (p.inVeh) E.exitVehicle();
    const R = W.SPOTS.police.respawn;
    p.x = R.x; p.z = R.z; p.y = 0; p.rot = 0;
    save.money = 0; persist(); UI.setMoney(0, 0);
    clearAll();
    $('busted').classList.remove('on');
    busting = false; hooks.pause(false);
    UI.toast('Du wurdest vor der Polizeiwache entlassen. Lass es ruhiger angehen …', 4);
  }, 3200);
}
function clearAll() {
  wanted = 0; evadeT = 0; bustT = 0;
  for (const o of [...officers]) removeOfficer(o);
  for (const v of [...pursuers]) { dropPursuer(v); E.removeVehicle(scene, v); }
  for (const v of [...patrols]) { dropPatrol(v); E.removeVehicle(scene, v); }
  spotted = false; lostT = 0;
}
function endPursuit() {
  for (const o of [...officers]) removeOfficer(o);
  const p = E.state.player;
  for (const v of [...pursuers]) {
    dropPursuer(v);
    if (Math.hypot(v.x - p.x, v.z - p.z) > 60) E.removeVehicle(scene, v); else E.giveAI(v);
  }
  for (const v of [...patrols]) { dropPatrol(v); if (Math.hypot(v.x - p.x, v.z - p.z) > 60) E.removeVehicle(scene, v); }
  spotted = false; lostT = 0;
}

// ---------- Schnittstelle ----------
export function init(sc, h) {
  scene = sc; hooks = { ...hooks, ...h };
  const B = W.SPOTS.police.b;
  const sg = makeSign(['NICE CITY POLICE', 'Polizeiwache · Notruf 911'], 20, 2.6, '#13284a', '#ffffff', '#3a86ff');
  sg.position.set((B.x0 + B.x1) / 2, 8, B.z1 + 0.07); scene.add(sg);
  E.spawnVehicle(scene, 'police', B.x0 + 4, B.z1 + 6, Math.PI / 2);
  E.spawnVehicle(scene, 'police', B.x0 + 10, B.z1 + 6, Math.PI / 2);
}
export function update(dt) {
  const p = E.state.player;
  rampCool -= dt;
  const st = stars();
  if (st > 0) {
    // Streifen: je mehr Sterne, desto mehr Wagen in der Umgebung
    patrolT -= dt;
    const wantPatrols = Math.min(7, 1 + Math.floor(st * 1.3));
    if (patrols.length < wantPatrols && patrolT <= 0) { spawnPatrol(); patrolT = 4; }
    for (const v of [...patrols]) {
      if (p.inVeh === v) { dropPatrol(v); continue; }
      if (Math.hypot(v.x - p.x, v.z - p.z) > 280) { dropPatrol(v); E.removeVehicle(scene, v); continue; }
    }
    // Sicht prüfen (alle 0,2 s reicht)
    seeT -= dt;
    if (seeT <= 0) {
      seeT = 0.2;
      let seen = false;
      for (const v of [...patrols]) if (canSee(v)) { spot(v); seen = true; break; }
      for (const v of pursuers) if (canSee(v, v.pursuit.mode === 'chase' ? 70 : 45)) { if (v.pursuit.mode !== 'chase') { v.pursuit.mode = 'chase'; spot(v); } seen = true; }
      for (const o of officers) if (canSee(o, 45)) seen = true;
      if (seen && spotted) { lastKnown.x = p.x; lastKnown.z = p.z; lostT = 0; }
      else if (spotted) lostT += 0.2;
    }
    // Aus den Augen verloren: Verfolger fahren zur letzten bekannten Position und suchen dort
    if (spotted && lostT > 12) {
      spotted = false;
      for (const v of pursuers) v.pursuit.mode = 'search';
      for (const o of [...officers]) removeOfficer(o);
      UI.toast('😎 Abgehängt! Die Polizei sucht dich noch – meide die Streifenwagen.', 3.5);
    }
    // Verstärkung nur, solange die Polizei weiß, wo du bist
    const wantCars = [0, 1, 2, 3, 4, 6][st];
    spawnT -= dt;
    if (spotted && lostT < 3 && pursuers.filter((v) => v.pursuit.mode === 'chase').length < wantCars && spawnT <= 0) { spawnPursuer(); spawnT = st >= 4 ? 5 : 8; }
  }
  for (const v of [...pursuers]) {
    if (Math.hypot(v.x - p.x, v.z - p.z) > 240) { dropPursuer(v); E.removeVehicle(scene, v); continue; }
    if (p.inVeh === v) continue;
    updatePursuer(v, dt);
  }
  assaultCool -= dt;
  for (const o of [...officers]) updateOfficer(o, dt);
  // Festnahme im stehenden Fahrzeug
  let near = 1e9;
  for (const v of pursuers) if (v.pursuit && v.pursuit.mode === 'chase') near = Math.min(near, Math.hypot(v.x - p.x, v.z - p.z));
  for (const o of officers) if (!(o.down > 0)) near = Math.min(near, Math.hypot(o.x - p.x, o.z - p.z));
  if (p.inVeh && near < 6 && Math.abs(p.inVeh.speed) < 1.5 && st > 0) bustT += dt; else bustT = Math.max(0, bustT - dt * 2);
  if (bustT > 4.5) bust();
  // Untertauchen: Solange dich keine Streife sieht, läuft die Uhr. Bis 3 Sterne endet die Fahndung dann von allein,
  // ab 4 Sternen nur noch bei Mastermind. Wirst du gesehen, beginnt die Uhr von vorn.
  if (st > 0) {
    if (!spotted) evadeT += dt; else evadeT = 0;
    if (evadeT > HIDE[st]) {
      wanted = 0; evadeT = 0; endPursuit();
      UI.toast(st === 1 ? '😎 Untergetaucht! Die Polizei hat die Suche eingestellt.' : `😎 Untergetaucht! Nach ${HIDE[st]} Sekunden ohne Spur gibt die Polizei auf.`, 3.5);
    }
  } else if (wanted > 0) wanted = Math.max(0, wanted - dt * 0.03);
  if (st === 0 && (pursuers.length || patrols.length)) endPursuit();
  // HUD: Sterne blinken, solange die Polizei dich nicht sieht
  const s2 = stars();
  if (s2 !== lastStars) { renderStars(s2); lastStars = s2; }
  $('stars').classList.toggle('blink', s2 > 0 && !spotted);
  const hi = $('hideInfo');
  if (hi) {
    hi.classList.toggle('on', s2 > 0);
    if (s2 > 0) hi.textContent = s2 >= 4 ? '🟣 nur Mastermind hilft' : spotted ? '👀 gesehen – versteck dich!' : `🕶️ untertauchen: noch ${Math.max(0, Math.ceil(HIDE[s2] - evadeT))} s`;
  }
  const bp = $('bustbar');
  if (bustT > 0.1) { bp.classList.add('on'); bp.firstElementChild.style.width = Math.min(100, bustT / 4.5 * 100) + '%'; } else bp.classList.remove('on');
  return { stars: s2, near };
}
function renderStars(s) {
  const el = $('stars'); el.innerHTML = '';
  for (let i = 0; i < 5; i++) { const sp = document.createElement('span'); sp.textContent = '★'; if (i < s) sp.className = 'on'; el.appendChild(sp); }
  el.classList.toggle('any', s > 0);
}
export function nearestPolice() {
  const p = E.state.player; let near = 1e9;
  for (const v of pursuers) near = Math.min(near, Math.hypot(v.x - p.x, v.z - p.z));
  return near;
}
export function reset() { clearAll(); renderStars(0); }
// Mastermind hat die Akte gelöscht
export function hideByPartner() { wanted = 0; endPursuit(); renderStars(0); lastStars = 0; UI.toast('✔ Versteckt! Die Polizei hat deine Spur verloren.', 4); }
export function clearByMastermind() { wanted = 0; endPursuit(); renderStars(0); lastStars = 0; UI.toast('✔ Deine Akte ist gelöscht. Die Polizei sucht dich nicht mehr.', 4); }
export function mapMarkers() {
  const pp = E.state.player;
  const out = pursuers.map((v) => ({ x: v.x, z: v.z, color: v.swat ? '#111111' : Math.floor(performance.now() / 300) % 2 ? '#ff2020' : '#2060ff', label: '', small: true }));
  for (const v of patrols) if (Math.hypot(v.x - pp.x, v.z - pp.z) < 140) out.push({ x: v.x, z: v.z, color: '#2060ff', label: '', small: true });
  for (const o of officers) out.push({ x: o.x, z: o.z, color: '#2060ff', label: '', small: true });
  out.push({ x: W.SPOTS.police.respawn.x, z: W.SPOTS.police.respawn.z, color: '#13284a', label: 'P' });
  return out;
}
export const debug = { spawnOfficerAt: (x, z) => spawnOfficer({ x, z, h: 0 }), HIDE, get evadeT() { return evadeT; }, set evadeT(v) { evadeT = v; }, footSpeed: () => E.RUN_SPEED * FOOT[Math.max(1, stars())], get wanted() { return wanted; }, set wanted(v) { wanted = v; }, get spotted() { return spotted; }, pursuers, officers, patrols, bust, crime, spot: () => spot(null), get lostT() { return lostT; } };
