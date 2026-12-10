// Geparkte Autos aufbrechen: Die statischen Parkplatz-Autos (instanziert) lassen sich klauen.
// Minispiel „Schloss knacken“: Ein Zeiger pendelt über das Schloss – tippe, wenn er im grünen Bereich ist, um einen Stift zu setzen.
// Drei Fehlversuche lösen die Alarmanlage aus (Fahndung). Danach wird das Auto ein echtes, fahrbares Fahrzeug.
import * as THREE from 'three';
import * as E from './entities.js';

let scene = null, parked = [], hooks = { pause: () => {}, toast: () => {}, crime: () => {}, beep: () => {} };
const CFG = { compact: { pins: 3, zone: 0.2, speed: 1.1 }, pickup: { pins: 3, zone: 0.18, speed: 1.25 }, sedan: { pins: 4, zone: 0.17, speed: 1.3 }, suv: { pins: 4, zone: 0.14, speed: 1.45 } };
export const NAMES = { compact: 'Kleinwagen', pickup: 'Pick-up', sedan: 'Limousine', suv: 'SUV' };
export function init(sc, list, h) { scene = sc; parked = list || []; hooks = { ...hooks, ...h }; }

export function nearest(p, maxD = 3.4) {
  let best = null, bd = maxD;
  for (const c of parked) { if (c.taken) continue; const d = Math.hypot(c.x - p.x, c.z - p.z) - 1.2; if (d < bd) { bd = d; best = c; } }
  return best;
}
export function context(p) {
  if (p.inVeh || active) return null;
  const c = nearest(p); if (!c) return null;
  return { label: '🔓 Aufbrechen', run: () => start(c) };
}

let active = null;
const zero = new THREE.Matrix4().makeScale(0, 0, 0);
function take(c) {
  c.taken = true;
  if (c.box) c.box.dead = true;
  for (const m of [c.bm, c.lm]) if (m) { m.setMatrixAt(c.i, zero); m.instanceMatrix.needsUpdate = true; }
  const v = E.spawnVehicle(scene, c.type, c.x, c.z, c.ry, c.col);
  E.enterVehicleDirect(v);
  return v;
}

export function start(c) {
  const cfg = CFG[c.type] || CFG.sedan;
  hooks.pause(true);
  const ov = document.createElement('div'); ov.className = 'panel on'; ov.id = 'carbreak';
  ov.innerHTML = `<div class="cbBox"><div class="cbHead"><b>🔓 ${NAMES[c.type] || 'Auto'} aufbrechen</b><button class="pb cbQuit">✕ Abbrechen</button></div>
    <p class="cbMsg">Tippe auf „Jetzt!“, wenn der Zeiger im grünen Bereich ist. ${cfg.pins} Stifte – bei 3 Fehlern geht die Alarmanlage los.</p>
    <canvas width="520" height="190"></canvas><div class="cbRow"><button class="pb main cbGo">Jetzt!</button></div></div>`;
  document.body.appendChild(ov);
  const cv = ov.querySelector('canvas'), g = cv.getContext('2d'), msg = ov.querySelector('.cbMsg');
  let pin = 0, miss = 0, t = 0, pos = 0, dir = 1, zoneC = 0.3 + Math.random() * 0.4, last = performance.now(), raf = 0, flash = 0, done = false;
  const st = { c, get: () => ({ pos, zoneC, zone: cfg.zone, pin, miss, pins: cfg.pins }) };
  active = st;
  const close = (ok) => {
    if (done) return; done = true; cancelAnimationFrame(raf); ov.remove(); active = null; hooks.pause(false);
    if (ok) { take(c); hooks.crime('carbreak'); hooks.toast(`🔓 Geknackt! Der ${NAMES[c.type] || 'Wagen'} gehört jetzt dir … vorerst.`, 2.5); }
  };
  const tap = () => {
    if (done) return;
    if (Math.abs(pos - zoneC) <= cfg.zone / 2) {
      pin++; flash = 0.25; hooks.beep(700 + pin * 120, 900 + pin * 120, 0.08, 0.08);
      if (pin >= cfg.pins) { msg.textContent = '✔ Das Schloss springt auf!'; setTimeout(() => close(true), 450); return; }
      zoneC = 0.15 + Math.random() * 0.7; msg.textContent = `✔ Stift ${pin} von ${cfg.pins} sitzt.`;
    } else {
      miss++; hooks.beep(180, 120, 0.15, 0.12); flash = -0.3;
      if (miss >= 3) {
        msg.textContent = '🚨 Die Alarmanlage heult los!'; hooks.crime('caralarm'); hooks.beep(900, 600, 0.6, 0.12);
        hooks.toast('🚨 Autoalarm! Die Nachbarn rufen die Polizei.', 3); setTimeout(() => close(false), 900); done = true; setTimeout(() => { done = false; close(false); }, 950); return;
      }
      msg.textContent = `✘ Daneben – noch ${3 - miss} Versuch${3 - miss === 1 ? '' : 'e'}, dann geht der Alarm los.`;
    }
  };
  ov.querySelector('.cbGo').onclick = tap; cv.onpointerdown = tap;
  ov.querySelector('.cbQuit').onclick = () => close(false);
  const frame = () => {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    pos += dir * dt * cfg.speed * (0.5 + pin * 0.12); if (pos > 1) { pos = 1; dir = -1; } if (pos < 0) { pos = 0; dir = 1; }
    flash = flash > 0 ? Math.max(0, flash - dt) : Math.min(0, flash + dt);
    g.fillStyle = flash > 0 ? '#12341f' : flash < 0 ? '#3a1219' : '#14102b'; g.fillRect(0, 0, 520, 190);
    // Schloss mit Stiften
    g.fillStyle = '#adb5bd'; g.fillRect(40, 30, 440, 50); g.fillStyle = '#495057';
    for (let k = 0; k < cfg.pins; k++) { const x = 70 + k * (380 / Math.max(1, cfg.pins - 1)); g.fillStyle = k < pin ? '#7CFF4F' : '#495057'; g.fillRect(x - 8, k < pin ? 22 : 36, 16, 34); }
    // Leiste mit grünem Bereich und Zeiger
    const X = (u) => 40 + u * 440; g.fillStyle = '#2b2d42'; g.fillRect(40, 110, 440, 30); g.fillStyle = '#2dc653'; g.fillRect(X(zoneC - cfg.zone / 2), 110, cfg.zone * 440, 30);
    g.fillStyle = '#ffd23f'; g.fillRect(X(pos) - 3, 100, 6, 50);
    g.fillStyle = '#fff'; g.font = 'bold 13px system-ui'; g.fillText(`Stifte: ${pin}/${cfg.pins}`, 40, 172); g.fillStyle = miss ? '#ff6b6b' : '#9ab'; g.fillText(`Fehler: ${miss}/3`, 400, 172);
    raf = requestAnimationFrame(frame);
  };
  frame();
  return st;
}
export const debug = { list: () => parked, nearest, start, take, get active() { return active; } };
