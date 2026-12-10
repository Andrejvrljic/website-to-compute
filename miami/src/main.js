// NICE CITY – Open-World-Prototyp. Einstieg, Licht, Kamera, Spielschleife.
import * as THREE from 'three';
import * as W from './world.js';
import { buildWorld, shared } from './build.js';
import * as FX from './fx.js';
import * as LB from './lib.js';
import * as TC from './teacher.js';
import * as E from './entities.js';
import * as UI from './ui.js';
import * as M from './mission.js';
import * as SH from './shop.js';
import * as WN from './wanted.js';
import * as VN from './venues.js';
import * as ST from './stores.js';
import * as MG from './minigames.js';
import * as I from './interior.js';
import * as GN from './genetik.js';
import * as MD from './mendel.js';
import * as SG from './sights.js';
import * as GK from './gkurs.js';
import * as K from './kurs.js';
import * as GA from './garage.js';
import * as PZ from './puzzle.js';
import * as CB from './carbreak.js';
import * as HM from './homes.js';
import * as FA from './fauna.js';
import * as MP from './mp.js';
import { rand, pick } from './noise.js';

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
const lerp = (a, b, t) => a + (b - a) * t;

// ---------- Einstellungen ----------
const QUALITY = {
  hoch: { shadows: true, map: 2048, maxPR: 2, fog: [180, 700] },
  mittel: { shadows: true, map: 1024, maxPR: 1.4, fog: [150, 560] },
  niedrig: { shadows: false, map: 512, maxPR: 1, fog: [110, 420] },
};
const settings = { quality: 'mittel', timeMode: 'zyklus', sound: true, steer: 'sanft' };
const STEER = { sehrsanft: 0.5, sanft: 0.7, mittel: 1 };
try { Object.assign(settings, JSON.parse(localStorage.getItem('niceCity.settings') || '{}')); } catch (_) {}
const saveSettings = () => { try { localStorage.setItem('niceCity.settings', JSON.stringify(settings)); } catch (_) {} };

let renderer, scene, camera, sun, hemi, sky, build;
let gameTime = 10.5;               // Uhrzeit in Stunden
let paused = true, started = false;
let camYaw = -Math.PI / 2, camPitch = 0.3, camDistCur = 8, lastManual = -10, camDebugDist = 0;
let pr = 1, frameAcc = 0, frameN = 0;
let lastT = performance.now();
let elapsed = 0;

// ---------- Himmel ----------
function makeSky() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    uniforms: { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3() }, uSunCol: { value: new THREE.Color() }, uNight: { value: 0 }, uTime: shared.uTime, uClouds: { value: 1 } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 uTop, uHor, uSunDir, uSunCol; uniform float uNight, uTime, uClouds; varying vec3 vDir;
      float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hh(i), hh(i + vec2(1.0, 0.0)), f.x), mix(hh(i + vec2(0.0, 1.0)), hh(i + vec2(1.0, 1.0)), f.x), f.y); }
      float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
      void main(){
        vec3 d = normalize(vDir); float h = d.y;
        vec3 col = mix(uHor, uTop, pow(clamp(h, 0.0, 1.0), 0.5));
        if (h < 0.0) col = uHor * 0.85;
        float sd = max(dot(d, uSunDir), 0.0);
        col += uSunCol * (smoothstep(0.9985, 0.9992, sd) * 3.0 + pow(sd, 10.0) * 0.35) * (1.0 - uNight * 0.9);
        float md = max(dot(d, -uSunDir), 0.0);
        col += vec3(0.85, 0.9, 1.0) * smoothstep(0.9993, 0.9996, md) * uNight;
        vec3 p = floor(d * 220.0);
        float s = fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        col += vec3(step(0.9975, s)) * uNight * smoothstep(0.02, 0.25, h);
        // Wolken: auf eine Ebene projiziert, ziehen langsam übers Meer
        if (h > 0.0 && uClouds > 0.5) {
          vec2 cuv = d.xz / (h + 0.12) * 1.6 + vec2(uTime * 0.012, uTime * 0.004);
          float n = fbm(cuv);
          float cov = smoothstep(0.52, 0.78, n) * smoothstep(0.0, 0.22, h);
          float lit = clamp(0.55 + 0.6 * (n - 0.5) + 0.35 * pow(sd, 4.0), 0.0, 1.2);
          vec3 cday = mix(uHor, vec3(1.0), 0.75) * lit;
          vec3 cset = mix(uSunCol, vec3(1.0, 0.85, 0.8), 0.4) * (0.6 + 0.6 * pow(sd, 2.0));
          float warmth = clamp(length(uSunCol - vec3(1.0, 0.96, 0.9)) * 2.2, 0.0, 1.0);
          vec3 cc = mix(cday, cset, warmth * (1.0 - uNight));
          cc = mix(cc, uTop * 2.2 + vec3(0.03), uNight);
          col = mix(col, cc, cov * 0.9);
        }
        // Dunst am Horizont
        col = mix(col, uHor, (1.0 - smoothstep(0.0, 0.08, abs(h))) * 0.35);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 12), mat);
  m.renderOrder = -1; m.frustumCulled = false;
  return m;
}

// Farbverläufe für den Tagesablauf
const C = (h) => new THREE.Color(h);
const SKY = {
  dayTop: C('#3d8fe0'), dayHor: C('#bfe3ff'), setTop: C('#3b4f8f'), setHor: C('#ff9a6b'), nightTop: C('#050a1c'), nightHor: C('#16203d'),
  sunDay: C('#fff6e5'), sunSet: C('#ffb070'), moon: C('#8fa8ff'),
};
const _t1 = new THREE.Color(), _t2 = new THREE.Color(), _sd = new THREE.Vector3();
function updateDaylight(dt, focus) {
  if (settings.timeMode === 'zyklus') gameTime = (gameTime + dt / 30) % 24;         // 1 Spieltag = 12 Minuten
  else gameTime = { mittag: 12.5, abend: 18.6, nacht: 23 }[settings.timeMode];
  const a = (gameTime - 6) / 12 * Math.PI, se = Math.sin(a);
  _sd.set(Math.cos(a), Math.max(se, -0.4), 0.38).normalize();
  const day = THREE.MathUtils.smoothstep(se, -0.12, 0.25);
  const warm = se > -0.15 ? 1 - THREE.MathUtils.smoothstep(Math.abs(se), 0.0, 0.4) : 0;
  const night = 1 - day;
  _t1.copy(SKY.nightTop).lerp(SKY.dayTop, day).lerp(SKY.setTop, warm * 0.6);
  _t2.copy(SKY.nightHor).lerp(SKY.dayHor, day).lerp(SKY.setHor, warm * 0.75);
  const u = sky.material.uniforms;
  u.uTop.value.copy(_t1); u.uHor.value.copy(_t2); u.uSunDir.value.copy(_sd); u.uNight.value = night;
  u.uSunCol.value.copy(SKY.sunDay).lerp(SKY.sunSet, warm);
  shared.uSkyTop.value.copy(_t1); shared.uSkyHor.value.copy(_t2); shared.uSunDir.value.copy(_sd);
  const wu = build.water.uniforms; wu.uSkyTop.value.copy(_t1); wu.uSkyHor.value.copy(_t2); wu.uSunDir.value.copy(_sd); wu.uSunCol.value.copy(u.uSunCol.value);
  scene.fog.color.copy(_t2);
  // Sonne bzw. Mond
  const moonUp = se < -0.05;
  const ld = moonUp ? _sd.clone().negate().setY(Math.max(0.35, -_sd.y)).normalize() : _sd.clone().setY(Math.max(0.12, _sd.y)).normalize();
  sun.color.copy(moonUp ? SKY.moon : _t1.copy(SKY.sunDay).lerp(SKY.sunSet, warm));
  sun.intensity = moonUp ? 0.32 : 2.6 * clamp(se * 2.5 + 0.15, 0.15, 1);
  hemi.intensity = 0.3 + 0.92 * day;
  hemi.color.copy(_t2).lerp(C('#ffffff'), 0.4);
  sun.position.set(focus.x + ld.x * 160, focus.y + ld.y * 160, focus.z + ld.z * 160);
  sun.target.position.copy(focus);
  shared.uNight.value = clamp(night * 1.2 + warm * 0.25, 0, 1);
  // Wasserlicht passend zur Lambert-Beleuchtung
  const lightAmt = (hemi.intensity + sun.intensity * Math.max(0.2, ld.y)) / Math.PI;
  build.water.uniforms.uLight.value.copy(sun.color).lerp(C('#ffffff'), 0.5).multiplyScalar(Math.min(1.15, lightAmt * 1.05));
  build.water.uniforms.uDay.value = day;
  build.beam.material.opacity = 0.22 * night;
  build.beam.rotation.y += dt * 0.8;
  return night;
}

// ---------- Kamera ----------
function updateCamera(dt, input) {
  const p = E.state.player, v = p.inVeh;
  if (input.camDX || input.camDY) lastManual = elapsed;
  camYaw -= input.camDX * 0.0065;
  camPitch = clamp(camPitch + input.camDY * 0.0045, 0.04, 1.25);
  let dist = 7.5, tgtY = 1.55;
  if (camDebugDist) { dist = camDebugDist; }
  if (v) {
    dist = 7.5 + v.def.len * 1.0; tgtY = 1.9;
    if (elapsed - lastManual > 1.6 && Math.abs(v.speed) > 1.5) {
      camYaw += wrap(v.h - camYaw) * Math.min(1, dt * 2.6);
      camPitch += (0.26 - camPitch) * Math.min(1, dt * 1.5);
    }
  }
  const tx = p.x, ty = p.y + tgtY, tz = p.z;
  const cp = Math.cos(camPitch), sp = Math.sin(camPitch);
  const dx = -Math.sin(camYaw) * cp, dy = sp, dz = -Math.cos(camYaw) * cp;
  // Kamera nicht in Gebäude stecken lassen
  let free = dist;
  for (let s = 1.2; s <= dist; s += 0.8) {
    if (W.pointInBuilding(tx + dx * s, ty + dy * s, tz + dz * s)) { free = Math.max(1.2, s - 0.8); break; }
  }
  camDistCur = free < camDistCur ? free : lerp(camDistCur, free, Math.min(1, dt * 3));
  let cx = tx + dx * camDistCur, cy = ty + dy * camDistCur, cz = tz + dz * camDistCur;
  const gt = W.terrainAt(cx, cz);
  cy = Math.max(cy, (W.isWater(gt) ? -0.1 : 0.35));
  camera.position.set(cx, cy, cz);
  camera.lookAt(tx, ty, tz);
}

// ---------- Sound (WebAudio, ohne Dateien) ----------
let actx = null, engOsc = null, engGain = null, engFilter = null, sirOsc = null, sirGain = null;
function initAudio() {
  try {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    engOsc = actx.createOscillator(); engOsc.type = 'sawtooth';
    engFilter = actx.createBiquadFilter(); engFilter.type = 'lowpass'; engFilter.frequency.value = 400;
    engGain = actx.createGain(); engGain.gain.value = 0;
    engOsc.connect(engFilter).connect(engGain).connect(actx.destination); engOsc.start();
    sirOsc = actx.createOscillator(); sirOsc.type = 'triangle'; sirGain = actx.createGain(); sirGain.gain.value = 0;
    sirOsc.connect(sirGain).connect(actx.destination); sirOsc.start();
  } catch (_) { actx = null; }
}
function beep(f1, f2, dur, vol) {
  if (!actx || !settings.sound) return;
  const t = actx.currentTime, g = actx.createGain();
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  for (const f of [f1, f2]) { const o = actx.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + dur); }
  g.connect(actx.destination);
}
function updateAudio() {
  if (!actx) return;
  const v = E.state.player.inVeh;
  const target = settings.sound && v && !paused ? 0.035 + Math.min(0.03, Math.abs(v.speed) * 0.001) : 0;
  engGain.gain.setTargetAtTime(target, actx.currentTime, 0.1);
  const pn = WN.nearestPolice();
  sirGain.gain.setTargetAtTime(settings.sound && !paused && pn < 150 ? 0.03 * (1 - pn / 150) : 0, actx.currentTime, 0.2);
  sirOsc.frequency.setTargetAtTime(700 + 260 * Math.sin(performance.now() / 1000 * 5), actx.currentTime, 0.02);
  if (v) {
    const base = v.def.water ? 55 : 42;
    engOsc.frequency.setTargetAtTime(base + Math.abs(v.speed) * (v.def.water ? 4 : 3.2) % 90 + Math.abs(v.speed) * 1.2, actx.currentTime, 0.05);
  }
}

// ---------- Qualität / Auflösung ----------
function applyQuality() {
  const q = QUALITY[settings.quality];
  renderer.shadowMap.enabled = q.shadows;
  if (sky) sky.material.uniforms.uClouds.value = settings.quality === 'niedrig' ? 0 : 1;
  sun.castShadow = q.shadows;
  if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
  sun.shadow.mapSize.set(q.map, q.map);
  scene.fog.near = q.fog[0]; scene.fog.far = q.fog[1];
  camera.far = q.fog[1] + 300; camera.updateProjectionMatrix();
  pr = Math.min(window.devicePixelRatio || 1, q.maxPR);
  renderer.setPixelRatio(pr);
  scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
  document.querySelectorAll('[data-q]').forEach((b) => b.classList.toggle('sel', b.dataset.q === settings.quality));
  document.querySelectorAll('[data-t]').forEach((b) => b.classList.toggle('sel', b.dataset.t === settings.timeMode));
  $('soundBtn').textContent = settings.sound ? 'Ton: an' : 'Ton: aus';
  if (!STEER[settings.steer]) settings.steer = settings.steer === 'direkt' ? 'mittel' : 'sanft';   // alte Einstellung „Direkt“ gibt es nicht mehr
  E.setSteerFactor(STEER[settings.steer]);
  document.querySelectorAll('[data-s]').forEach((b) => b.classList.toggle('sel', b.dataset.s === settings.steer));
}
function adaptResolution(dt) {
  frameAcc += dt; frameN++;
  if (frameAcc < 2) return;
  const fps = frameN / frameAcc; frameAcc = 0; frameN = 0;
  const maxPR = Math.min(window.devicePixelRatio || 1, QUALITY[settings.quality].maxPR);
  let n = pr;
  if (fps < 40 && pr > 0.7) n = Math.max(0.7, pr - 0.15);
  else if (fps > 57 && pr < maxPR) n = Math.min(maxPR, pr + 0.1);
  if (n !== pr) { pr = n; renderer.setPixelRatio(pr); }
  $('fps').textContent = Math.round(fps) + ' fps';
}

// ---------- Fahrzeuge platzieren ----------
function spawnParked() {
  const S = (type, x, z, h, col) => E.spawnVehicle(scene, type, x, z, h, col);
  // Ocean Drive (Ostseite, Richtung Norden geparkt)
  S('sports', 379.2, 4, Math.PI, '#ff70a6');
  for (const z of [-70, -130, 60, 130, 210, -230, 290]) S(pick(['sports', 'cabrio', 'luxury', 'muscle', 'sedan', 'compact']), 379.2, z, Math.PI);
  // Collins & Alton
  for (const z of [-260, -40, 160, 330]) S(pick(['sedan', 'pickup', 'suv', 'van', 'compact']), 322 - 5.2, z, 0);
  for (const z of [-170, 70, 240]) S(pick(['sedan', 'cabrio', 'suv']), 272 + 5.2, z, Math.PI);
  // Festland
  const P = [['police', 128 - 5.2, -150, 0], ['sedan', 80 + 5.2, 60, Math.PI], ['sports', 20 - 5.2, -60, 0], ['taxi', -40 + 5.2, 150, Math.PI],
    ['pickup', -180 - 5.2, -50, 0], ['sedan', -250 + 5.2, 160, Math.PI], ['sports', -100 - 5.2, 260, 0], ['police', -40 - 5.2, -270, 0]];
  for (const [t, x, z, h] of P) S(t, x, z, h);
  // Everglades & Wasser
  S('pickup', W.RANGER.x - 18, W.RANGER.z + 14, Math.PI / 2, '#2f5d3a');
  S('airboat', -553.6, -63, Math.PI); S('airboat', -566.4, -63, Math.PI);
  S('speedboat', 155, -30.5, Math.PI / 2); S('speedboat', 158, -50, Math.PI / 2);
  S('speedboat', 244, 66, -Math.PI / 2); S('speedboat', 232, 46, Math.PI / 2); S('speedboat', 446, 60, Math.PI / 2);
}

// ---------- Initialisierung ----------
function init() {
  const t0 = performance.now();
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.type = THREE.PCFShadowMap;
  $('game').appendChild(renderer.domElement);
  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xbfe3ff, 150, 560);
  camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.3, 900);
  hemi = new THREE.HemisphereLight(0xdfefff, 0x6a7a55, 1.0); scene.add(hemi);
  sun = new THREE.DirectionalLight(0xffffff, 2.5);
  const sc = sun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.near = 10; sc.far = 360;
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);
  sky = makeSky(); scene.add(sky);

  W.generateWorld();
  build = buildWorld(scene);
  FX.initFX(scene, build);
  E.setHooks({
    toast: UI.toast,
    honk: (v) => { const d = Math.hypot(v.x - E.state.player.x, v.z - E.state.player.z); beep(330, 415, 0.35, 0.12 * Math.max(0, 1 - d / 40)); },
    pedHit: () => WN.crime('runover'),
    crime: (t, v) => WN.crime(t, v),
    punchHit: () => beep(95, 120, 0.12, 0.25),
    crash: (s) => beep(70, 90, 0.18, Math.min(0.2, s * 0.01)),
    shot: () => noiseBurst(0.35, 0.5),
    hurt: (hp) => { const el = $('hp'); el.classList.toggle('low', hp < 30); el.querySelector('i').style.width = hp + '%'; el.querySelector('b').textContent = Math.ceil(hp); },
    busy: () => GK.actRunning() || !!I.current(),
    knockout: () => {
      paused = true;
      const lost = Math.min(M.save.money || 0, 200);
      const swamp = E.state.player.x < -432;   // im Sumpf retten die Ranger, in der Stadt die Sanitäter (zurück zur Garage am Haus)
      $('koSub').textContent = `${swamp ? 'Die Ranger haben dich aus dem Sumpf gezogen und versorgt.' : 'Sanitäter haben dich aufgesammelt und nach Hause gebracht.'}${lost ? ` Behandlung: $${lost}.` : ''}`;
      $('ko').classList.add('on'); beep(220, 110, 0.6, 0.12);
      setTimeout(() => {
        if (I.current()) I.exit();
        const p = E.state.player; if (p.inVeh) E.exitVehicle();
        if (swamp) { p.x = W.RANGER.x + 8; p.z = W.RANGER.z + 6; } else { p.x = GA.START.x; p.z = GA.START.z; p.rot = GA.START.rot; } p.y = 0;
        M.save.money = (M.save.money || 0) - lost; M.persist(); UI.setMoney(M.save.money, -lost);
        E.healPlayer(); $('ko').classList.remove('on'); paused = false;
        UI.toast(swamp ? 'Ranger: „Alligatoren nie unterschätzen! Abstand halten – oder wenigstens eine Waffe dabeihaben.“' : 'Sanitäter: „Prügeleien verliert man auch mal. Weglaufen ist keine Schande!“', 4.5);
      }, 2800);
    },
    scene,
  });
  spawnParked();
  CB.init(scene, build.parked, { pause: (b) => { paused = b; }, toast: (t, d) => UI.toast(t, d), crime: (t) => WN.crime(t), beep });
  HM.init(scene, [...mapPlaces().map((q) => [q.x, q.z]), ...W.KEEP], { crime: (t) => WN.crime(t), pause: (b) => { paused = b; }, lab: (n, f) => GK.debug.lab(n, f) });
  GA.init(scene);
  E.spawnTraffic(scene, 28);
  E.spawnPeds(scene);
  E.spawnAnimals(scene);
  FA.init(scene);
  E.initPlayer(scene, 382.6, 6.5);
  M.init(scene, { pause: (b) => { paused = b; }, sound: (k) => { if (k === 'cash') beep(988, 1319, 0.2, 0.08); }, onReset: () => { SH.afterReset(); GA.onProfileLoaded(); WN.reset(); refreshWeapons(); },
    wantedLevel: () => WN.level(), clearWanted: () => WN.clearByMastermind(), entered: () => I.jumpCamera(camera), onBigfoot: () => SH.refreshFurniture() });
  addEventListener('nc-crime', (e) => WN.crime(e.detail.type));   // Delikte aus Missionsaktionen (Zerlegen, Brand, Wachen)
  addEventListener('nc-loot', (e) => M.addMoney(e.detail.n));      // Beute aus Missionsaktionen
  I.setScene(scene);   // Innenräume (früher in genetik.js gesetzt)
  GN.init(scene);
  MD.init(scene);
  SG.init(scene);
  GK.init(scene);
  LB.init(scene, { pause: (b) => { paused = b; } }, GK.debug.MIS);
  TC.init(GK.debug.MIS);
  ST.init({ entered: () => I.jumpCamera(camera) }, { SH, VN, LB, subjects: K.SUBJECTS });
  VN.init(scene, { pause: (b) => { paused = b; }, hide: () => WN.hideByPartner(), wanted: () => WN.debug.wanted });
  $('logBtn').onclick = () => { $('menu').classList.remove('on'); K.openLog(); };
  $('logClose').onclick = () => { $('log').classList.remove('on'); $('logRaw').classList.remove('on'); paused = false; };
  $('minimap').addEventListener('pointerdown', (e) => { e.stopPropagation(); if (started && !paused) openBigMap(); });
  SH.init(scene, { pause: (b) => { paused = b; }, shopCam: (on) => { shopView = on; }, entered: () => I.jumpCamera(camera), weaponsChanged: (id) => { if (id) equip(id); else refreshWeapons(); } });
  WN.init(scene, { pause: (b) => { paused = b; }, sound: (k) => { if (k === 'alarm') beep(880, 660, 0.35, 0.1); if (k === 'busted') beep(220, 165, 0.9, 0.18); } });
  MP.init(scene, { pause: (b) => { paused = b; }, wanted: () => WN.level(), indoor: () => !!I.current(), profileLoaded, canOpen: () => started && !paused });
  $('mpBtn').onclick = () => { $('menu').classList.remove('on'); paused = false; MP.openPanel(); };
  UI.initInput();
  UI.initMinimap(build.minimap);
  applyQuality();
  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
  });
  // Menü
  document.querySelectorAll('[data-q]').forEach((b) => b.onclick = () => { settings.quality = b.dataset.q; saveSettings(); applyQuality(); });
  document.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => { settings.timeMode = b.dataset.t; if (b.dataset.t === 'zyklus') gameTime = 10.5; saveSettings(); applyQuality(); });
  document.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => { settings.steer = b.dataset.s; saveSettings(); applyQuality(); });
  $('resetBtn').onclick = () => M.resetSave();
  if (M.TEACHER) {
    document.body.classList.add('teacher');
    $('teacherBtn').onclick = () => { M.addMoney(10000); };
  }
  $('soundBtn').onclick = () => { settings.sound = !settings.sound; saveSettings(); applyQuality(); };
  $('resume').onclick = () => { $('menu').classList.remove('on'); paused = false; };
  // erstes Bild schon hinter dem Startbildschirm rendern (Shader kompilieren)
  updateDaylight(0, new THREE.Vector3(382.6, 0, 6.5));
  E.updateEntities(0.016, UI.input, camYaw, 0, 0);
  updateCamera(0.016, UI.input);
  sky.position.copy(camera.position);
  renderer.render(scene, camera);
  console.log('Welt gebaut in', Math.round(performance.now() - t0), 'ms');
  $('loading').textContent = 'Bereit!';
  $('start').classList.add('ready');
  showProfiles();
  $('startBtn').onclick = () => startAs($('pname').value);
  $('pname').addEventListener('keydown', (e) => { if (e.key === 'Enter') startAs($('pname').value); });
  $('pname').addEventListener('input', nameTyped);
  $('switchBtn').onclick = () => { $('menu').classList.remove('on'); $('codeBox').classList.remove('on'); showProfiles(); $('start').classList.remove('gone'); };
  $('codeBtn').onclick = () => { $('codeOut').value = M.exportCode(); $('codeIn').value = ''; $('codeBox').classList.toggle('on'); };
  $('copyBtn').onclick = async () => {
    try { await navigator.clipboard.writeText($('codeOut').value); UI.toast('Code kopiert!'); }
    catch (_) { $('codeOut').select(); UI.toast('Bitte den markierten Code selbst kopieren.'); }
  };
  $('importBtn').onclick = () => {
    try { M.importCode($('codeIn').value); SH.onProfileLoaded(); GA.onProfileLoaded(); UI.toast('Spielstand geladen!'); $('codeBox').classList.remove('on'); }
    catch (_) { UI.toast('Dieser Code ist ungültig.'); }
  };
  renderer.setAnimationLoop(loop);
  // Debug-/Erweiterungsschnittstelle (z. B. für spätere Missionen)
  window.NICECITY = {
    homes: HM.debug, fauna: FA.debug, mp: MP.debug,
    get paused() { return paused; }, get elapsed() { return elapsed; },
    state: E.state, ent: E, carbreak: CB.debug, arsenal: { open: openArsenal, equip, cycle: cycleWeapon }, venues: VN.debug, MG, stores: ST, built: () => build, world: W, settings, input: UI.input, interior: I, gen: GN.debug, mendel: MD.debug, gk: GK.debug, K, mission: M.debug, shop: SH, wanted: WN.debug, scene, camera, renderer,
    setTime: (h) => { settings.timeMode = 'zyklus'; gameTime = h; },
    garage: GA.debug, pzOrder: (c) => PZ._displayOrder(c),
    setCam: (yaw, pitch, d) => { camYaw = yaw; camPitch = pitch; lastManual = 1e9; if (d) camDebugDist = d; },
    teleport: (x, z) => { const p = E.state.player; if (p.inVeh) { p.inVeh.x = x; p.inVeh.z = z; } else { p.x = x; p.z = z; } },
    info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, pr }),
  };
}

let lastDistrict = '', distT = 0;
const focus = new THREE.Vector3();
function loop() {
  const now = performance.now(), dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  const input = UI.input;
  if (input.menu && started && !paused) { paused = true; $('menu').classList.add('on'); }
  if (!paused) {
    elapsed += dt;
    shared.uTime.value = elapsed;
    build.water.uniforms.uTime.value = elapsed;
    const p = E.state.player;
    const hornEdge = input.horn && !hornCool;
    if (hornEdge && p.inVeh) beep(392, 494, 0.4, 0.15);
    if ((hornEdge && !p.inVeh) || input.punch) E.attack();
    if (input.weapon && !weaponCool && !p.inVeh) openArsenal();
    weaponCool = input.weapon;
    hornCool = input.horn;
    let ictx = VN.context(p) || LB.context(p) || M.context(p) || GN.context(p) || MD.context(p) || GK.context(p) || SG.context(p) || I.context(p) || SH.context(p) || HM.context(p) || (!E.nearestVehicle() && !I.current() ? CB.context(p) : null);
    if (ictx && ictx.noWanted && WN.level() > 0) ictx = { label: ictx.label, run: () => UI.toast('Mit der Polizei auf den Fersen bedient dich hier niemand!', 3) };
    if (ictx && input.action) { input.action = false; ictx.run(); }
    // In Häusern schaut die Kamera fest nach Norden (−z) – die Steuerung muss dazu passen, nicht zur letzten Kamera draußen
    E.updateEntities(dt, input, I.current() ? Math.PI : camYaw, elapsed, shared.uNight.value);
    M.update(dt, elapsed, p);
    SH.update(dt, elapsed);
    GN.update(dt, elapsed);
    MD.update(dt, elapsed);
    GK.update(dt, elapsed);
    GA.update(dt);
    HM.update(dt, elapsed);
    if (!I.current()) FA.update(dt, elapsed);
    WN.update(dt);
    if (!I.updateCamera(camera, dt)) updateCamera(dt, input);
    focus.set(p.x, p.y, p.z);
    const nightNow = updateDaylight(dt, focus);
    FX.updateFX(dt, elapsed, nightNow, camera.position);
    LB.update(elapsed); VN.update(elapsed); ST.update(elapsed);
    for (const m of build.markers) { const s = 1 + Math.sin(elapsed * 3) * 0.08; m.ring.scale.set(s, 1, s); m.beam.material.opacity = 0.12 + Math.sin(elapsed * 2) * 0.05; }
    // HUD
    distT -= dt;
    if (distT <= 0) {
      distT = 0.5;
      const d = I.current() ? I.current().def.title : W.districtAt(p.x, p.z);
      if (d !== lastDistrict) { if (lastDistrict) UI.bigLabel(d); lastDistrict = d; }
    }
    const v = p.inVeh;
    const near = !v && E.nearestVehicle();
    const poi = W.POIS.find((q) => Math.hypot(q.x - p.x, q.z - p.z) < 5.5);
    const hh = Math.floor(gameTime), mm = Math.floor((gameTime - hh) * 60);
    UI.setHud({
      clock: String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'),
      district: lastDistrict,
      speed: v ? Math.round(Math.abs(v.speed) * 3.6) : null,
      action: ictx ? ictx.label : v ? 'Aussteigen' : near ? (near.def.water ? 'Boot fahren' : 'Einsteigen') : null,
      jumpLabel: v ? 'Bremse' : 'Springen',
      hornLabel: v ? 'Hupe' : { fist: 'Hauen', water: 'Spritzen', golf: 'Schlagen', pepper: 'Sprühen', bat: 'Schlagen', pistol: 'Schießen', taser: 'Schocken', harpoon: 'Abfeuern', shotgun: 'Schießen' }[p.weapon || 'fist'],
      info: poi,
    });
    if (input.info && poi) { paused = true; UI.showInfo(poi, () => { paused = false; }); }
    updateNav(p); updateFollowMark(p);
    UI.drawMinimap(p.x, p.z, v ? v.h : p.rot, W.POIS, E.state.vehicles, [...M.mapMarkers(), ...SH.mapMarkers(), ...WN.mapMarkers(), ...GN.mapMarkers(), ...MD.mapMarkers(), ...GK.mapMarkers(), ...SG.mapMarkers(), ...LB.mapMarkers(), ...VN.mapMarkers(), ...MP.mapMarkers()]);
    UI.hudTick(dt);
    adaptResolution(dt);
  }
  if (shopView) {   // Anprobe: Kamera vor die Figur
    const p = E.state.player; if (I.current()) { p.rot = 0; if (p.g) p.g.rotation.y = 0; }   // im Laden: Blick zur Rückwand, nicht in den Himmel über der Stadt
    const fx = Math.sin(p.rot), fz = Math.cos(p.rot);
    if (I.current()) { camera.position.set(p.x + 1.15, p.y + 1.7, p.z + 3.6); camera.lookAt(p.x + 1.15, p.y + 1.2, p.z); }   // Figur links neben dem Ladenfenster
    else { camera.position.set(p.x + fx * 3.6 + fz * 0.8, p.y + 1.5, p.z + fz * 3.6 - fx * 0.8); camera.lookAt(p.x, p.y + 1.05, p.z); }
  }
  if (started) MP.update(dt, camera.position);   // Mitspieler auch in Pausen weiter bewegen
  updateAudio();
  UI.endFrameInput();
  sky.position.copy(camera.position);
  renderer.render(scene, camera);
}
let hornCool = false, shopView = false, weaponCool = false;

// ---------- Verfolgungsziel markieren: großer leuchtender Pfeil + pulsierender Ring über Person/Auto, auch durch Häuser sichtbar ----------
let followMark = null;
function updateFollowMark(p) {
  const t = GK.followTarget();
  if (!followMark) {
    const mk = (geo, col, op) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthTest: false, depthWrite: false })); m.renderOrder = 999; return m; };
    const g = new THREE.Group(), arrow = new THREE.Group();
    const cone = mk(new THREE.ConeGeometry(0.75, 1.3, 4), '#ff2d6f', 0.95); cone.rotation.x = Math.PI; cone.position.y = 0.65;
    const stem = mk(new THREE.BoxGeometry(0.42, 0.9, 0.42), '#ff2d6f', 0.95); stem.position.y = 1.7;
    const glow = mk(new THREE.ConeGeometry(1.05, 1.8, 4), '#ffd23f', 0.35); glow.rotation.x = Math.PI; glow.position.y = 0.75;
    arrow.add(glow, cone, stem);
    const ring = mk(new THREE.TorusGeometry(1.6, 0.14, 8, 32), '#ff2d6f', 0.9); ring.rotation.x = Math.PI / 2;
    g.add(arrow, ring); scene.add(g); followMark = { g, arrow, ring };
  }
  const m = followMark;
  if (!t || I.current()) { m.g.visible = false; return; }
  const o = p.inVeh || p, d = Math.hypot(t.x - o.x, t.z - o.z), s = Math.max(2, d / 22);
  m.g.visible = true; m.g.position.set(t.x, t.y, t.z);
  const top = t.kind === 'car' ? 3.8 : 3.1;
  m.arrow.position.y = top + 0.35 * Math.sin(elapsed * 4) * s; m.arrow.scale.setScalar(s); m.arrow.rotation.y = elapsed * 2;
  const rs = (t.kind === 'car' ? 1.9 : 1) * (1 + 0.12 * Math.sin(elapsed * 5)); m.ring.scale.set(rs, rs, rs); m.ring.position.y = 0.15;
}
// ---------- Navigationspfeil: zeigt (aus Kamerasicht) zum nächsten Missionsziel ----------
const _nv = new THREE.Vector3();
let waypoint = null;   // selbst gewähltes Ziel auf der großen Karte
let navRot = 0, guide = null;
const TURN = (a) => { const d = Math.abs(a) * 180 / Math.PI; return d < 25 ? 'geradeaus' : d > 140 ? 'umdrehen' : (a > 0 ? (d < 70 ? 'halb rechts' : 'rechts') : (d < 70 ? 'halb links' : 'links')); };
// 3D-Leitpfeil: flacher, leuchtender Doppelpfeil am Boden neben der Figur bzw. vor dem Auto, zeigt in Weltrichtung zum Ziel
function makeGuide() {
  const sh = new THREE.Shape(); sh.moveTo(0, 1.25); sh.lineTo(0.95, 0.05); sh.lineTo(0.42, 0.05); sh.lineTo(0.42, -0.9); sh.lineTo(-0.42, -0.9); sh.lineTo(-0.42, 0.05); sh.lineTo(-0.95, 0.05); sh.closePath();
  const geo = new THREE.ShapeGeometry(sh); geo.rotateX(-Math.PI / 2);
  const mk = (col, op) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthTest: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.renderOrder = 998; return m; };   // Figur verdeckt den Pfeil korrekt
  const g = new THREE.Group(), glow = mk('#ffd23f', 0.35), core = mk('#ff2d6f', 0.95); glow.scale.setScalar(1.3); core.position.y = 0.01;
  g.add(glow, core); scene.add(g);
  // zu Fuß: Pfeil-Schild über dem Kopf, das immer zur Kamera zeigt und wie der Kompass gedreht wird (oben = geradeaus, unten = umdrehen)
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 128; const x = cvs.getContext('2d');
  x.lineJoin = 'round'; x.beginPath(); x.moveTo(64, 8); x.lineTo(116, 70); x.lineTo(82, 70); x.lineTo(82, 120); x.lineTo(46, 120); x.lineTo(46, 70); x.lineTo(12, 70); x.closePath();
  x.lineWidth = 12; x.strokeStyle = '#14102b'; x.stroke(); x.lineWidth = 6; x.strokeStyle = '#ffd23f'; x.stroke(); x.fillStyle = '#ff2d6f'; x.fill();
  const tex = new THREE.CanvasTexture(cvs);
  const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); f.renderOrder = 999; scene.add(f);
  return { g, core, glow, f };
}
function updateNav(p) {
  const el = $('nav'); if (!el) return;
  if (!guide) guide = makeGuide();
  const o0 = p.inVeh || p;
  if (waypoint && Math.hypot(waypoint.x - o0.x, waypoint.z - o0.z) < 10) { UI.toast(`Angekommen: ${waypoint.name}`, 2.5); waypoint = null; }
  const t = waypoint || M.currentTarget();
  if (!t || I.current() || !Number.isFinite(t.x)) { el.classList.remove('on'); guide.g.visible = guide.f.visible = false; return; }
  const o = p.inVeh || p, dx = t.x - o.x, dz = t.z - o.z, d = Math.hypot(dx, dz);
  if (d < 4) { el.classList.remove('on'); guide.g.visible = guide.f.visible = false; return; }
  _nv.set(dx, 0, dz).transformDirection(camera.matrixWorldInverse);
  const a = Math.atan2(_nv.x, -_nv.z);
  // ohne Sprung beim Übergang von +180° auf −180° (sonst dreht der Pfeil einmal komplett herum)
  navRot += Math.atan2(Math.sin(a - navRot), Math.cos(a - navRot));
  $('navArrow').style.transform = `rotate(${navRot}rad)`;
  $('navDist').textContent = d > 950 ? `${(d / 1000).toFixed(1).replace('.', ',')} km` : `${Math.round(d / 5) * 5} m`;
  $('navTurn').textContent = TURN(a);
  el.classList.toggle('back', Math.abs(a) > 2.44);
  el.classList.add('on');
  // Leitpfeil in der Welt
  const car = !!p.inVeh, ux = dx / d, uz = dz / d, pulse = 1 + 0.08 * Math.sin(elapsed * 6), yaw = Math.atan2(ux, uz);
  guide.g.visible = car && d > 12; guide.f.visible = !car && d > 12;
  if (car) {   // im Auto: flacher Pfeil auf der Straße vor/neben dem Wagen
    guide.g.position.set(o.x + ux * 4.2, (p.y || 0) + 0.12, o.z + uz * 4.2);
    guide.g.rotation.y = yaw + Math.PI;   // Pfeilspitze der Form zeigt nach −z
    guide.g.scale.setScalar(1.7 * pulse);
    guide.glow.material.opacity = 0.25 + 0.2 * (0.5 + 0.5 * Math.sin(elapsed * 6));
  } else {     // zu Fuß: Schild über dem Kopf, gedreht wie der Kompasspfeil
    guide.f.position.set(o.x, (p.y || 0) + 2.55 + 0.08 * Math.sin(elapsed * 3), o.z);
    guide.f.material.rotation = -navRot;
    guide.f.scale.setScalar(0.95 * pulse);
  }
}

// ---------- Große Karte ----------
function mapPlaces() {
  const S = W.SPOTS, P = [];
  const add = (x, z, color, label, name, cat = 'ort') => P.push({ x, z, color, label, name, cat });
  add(S.apartment.door.x, S.apartment.door.z, '#2ec4b6', '⌂', 'Deine Wohnung');
  add(GA.START.x - 2, GA.START.z, '#2ec4b6', 'G', 'Deine Garage (2 Stellplätze)');
  for (const s of S.shops) add(s.x, s.z, '#00b4d8', 'K', s.name);
  add(S.motorsBuy.x, S.motorsBuy.z, '#00b4d8', 'A', 'Autohaus');
  add(S.furniture.door.x, S.furniture.door.z, '#00b4d8', 'Mö', 'Möbelhaus');
  add(S.weapons.door.x, S.weapons.door.z, '#00b4d8', 'W', 'Waffenladen');
  add(LB.LIB.door.x, LB.LIB.door.z, '#1d3557', '📚', 'Stadtbibliothek (Lernen für Tests)');
  for (const q of VN.places()) add(q.x, q.z, '#ff6fb5', q.label, q.name);
  add(S.craft.door.x, S.craft.door.z, '#00b4d8', 'H', 'Handwerker (Umbau)');
  add(S.sell.x, S.sell.z, '#2fbf6b', '$', 'Ricos Autohandel');
  add(S.police.respawn.x, S.police.respawn.z, '#13284a', 'P', 'Polizei');
  add(S.hideout.boss.x, S.hideout.boss.z, '#7b2cbf', 'M', 'Mastermind');
  add(S.villa.door.x, S.villa.door.z, '#2ec4b6', '★', 'Villa (zu verkaufen)');
  add(W.RANGER.x, W.RANGER.z, '#5b7f3a', 'R', 'Ranger-Station');
  for (const s of SG.SIGHTS) add(s.x, s.z, '#3a86ff', 'i', s.country.split(' ·')[0], 'info');
  for (const q of W.POIS) add(q.x, q.z, '#f4a261', '★', q.name, 'info');
  for (const m of [...M.mapMarkers(), ...GN.mapMarkers(), ...MD.mapMarkers(), ...GK.mapMarkers()]) if (m.color === '#ff4fa8') add(m.x, m.z, m.color, '!', 'Aktuelles Missionsziel', 'ziel');
    else if (m.label === '★' || m.start) add(m.x, m.z, '#ffd23f', m.start ? m.label : '★', m.name || 'Neue Mission', 'mission');
  for (const r of MP.mapMarkers()) add(r.x, r.z, r.color, r.label, `Mitspieler: ${r.name}`, 'ort');
  if (waypoint) add(waypoint.x, waypoint.z, '#ff4fa8', '➤', `Dein Ziel: ${waypoint.name}`, 'ziel');
  return P;
}
function openBigMap() {
  const p = E.state.player;
  paused = true;
  UI.showBigMap(build.minimap, mapPlaces(), p.x, p.z, p.inVeh ? p.inVeh.h : p.rot, () => { paused = false; }, (q) => { waypoint = q.name.startsWith('Dein Ziel') ? null : { x: q.x, z: q.z, name: q.name }; if (waypoint) UI.toast(`Der Pfeil zeigt jetzt zu: ${q.name}`, 3); });
}

// ---------- Waffen ----------
const WEAP = ['water', 'golf', 'pepper', 'bat', 'pistol', 'taser', 'harpoon', 'shotgun'];
const WICON = { pistol: '🔫', fist: '👊', water: '💦', golf: '⛳', pepper: '🌶️', bat: '🏏', taser: '⚡', harpoon: '🔱', shotgun: '💥' };
const WNAME = { pistol: 'Pistole', fist: 'Fäuste', water: 'Wasserpistole', golf: 'Golfschläger', pepper: 'Pfefferspray', bat: 'Baseballschläger', taser: 'Elektroschocker', harpoon: 'Harpune', shotgun: 'Schrotflinte' };
function availableWeapons() { return ['fist', ...WEAP.filter((w) => M.save.weapons && M.save.weapons.includes(w))]; }
// Ausgerüstete Waffe merken: Gekaufte Waffen liegen dauerhaft im Spielstand (M.save.weapons) und gehen nie verloren –
// weder bei Festnahme noch bei K.o. Zusätzlich wird die zuletzt ausgerüstete Waffe gespeichert und beim Laden wieder angelegt.
function equip(id) { E.setWeapon(id); M.save.eqWeapon = id; M.persist(); refreshWeapons(); }
function refreshWeapons() {
  const list = availableWeapons();
  $('bWeapon').classList.add('on');
  const want = E.state.player.weapon || M.save.eqWeapon || 'fist';
  if (!list.includes(want)) E.setWeapon('fist'); else if (E.state.player.weapon !== want) E.setWeapon(want);
  $('bWeaponI').textContent = WICON[E.state.player.weapon || 'fist'];
}
function cycleWeapon() {
  const list = availableWeapons(); if (list.length < 2) return;
  const i = list.indexOf(E.state.player.weapon || 'fist');
  equip(list[(i + 1) % list.length]);
  UI.toast(WNAME[E.state.player.weapon], 1.2);
}
// Waffenkoffer: alle Waffen auf einen Blick – gekaufte zum Ausrüsten, fehlende mit Hinweis auf den Waffenladen
function openArsenal() {
  if ($('arsenal')) return;
  paused = true;
  const owned = availableWeapons(), cur = E.state.player.weapon || 'fist', done = M.missionsDone();
  const ov = document.createElement('div'); ov.className = 'panel on'; ov.id = 'arsenal';
  const all = [{ id: 'fist', name: 'Fäuste', icon: '👊', desc: 'Immer dabei.' }, ...SH.WEAPONS];
  ov.innerHTML = `<div class="arBox"><div class="arHead"><b>🧳 Dein Waffenkoffer</b><button class="pb arQuit">✕ Schließen</button></div>
    <p class="arNote">Gekaufte Waffen gehören dir für immer – auch nach einer Festnahme oder einem K.o. Tippe eine Waffe an, um sie auszurüsten.</p><div class="arGrid"></div></div>`;
  const grid = ov.querySelector('.arGrid');
  for (const w of all) {
    const has = owned.includes(w.id), b = document.createElement('button');
    b.className = 'arItem' + (has ? '' : ' locked') + (w.id === cur ? ' on' : '');
    b.innerHTML = `<span class="arIc">${w.icon}</span><span class="arTx"><b>${w.name}${w.id === cur ? ' · ausgerüstet' : ''}</b><small>${has ? w.desc : `🔒 Im Waffenladen „Bullseye“ – $${w.price.toLocaleString('de-DE')}`}</small></span>`;
    if (has) b.onclick = () => { equip(w.id); close(); UI.toast(`${w.icon} ${WNAME[w.id]} ausgerüstet`, 1.4); };
    grid.appendChild(b);
  }
  const close = () => { ov.remove(); paused = false; };
  ov.querySelector('.arQuit').onclick = close;
  ov.onclick = (e) => { if (e.target === ov) close(); };
  document.body.appendChild(ov);
}
let noiseBuf = null;
function noiseBurst(dur, vol) {
  if (!actx || !settings.sound) return;
  if (!noiseBuf) { noiseBuf = actx.createBuffer(1, actx.sampleRate * 0.5, actx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); }
  const s = actx.createBufferSource(), g = actx.createGain(), f = actx.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = 1800; s.buffer = noiseBuf; g.gain.value = vol;
  s.connect(f).connect(g).connect(actx.destination); s.start(); s.stop(actx.currentTime + dur);
}

// ---------- Spieler (Name statt Konto) ----------
const ago = (t) => { if (!t) return ''; const d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? 'heute' : d === 1 ? 'gestern' : `vor ${d} Tagen`; };
function showProfiles() {
  const box = $('plist'); box.innerHTML = '';
  const list = M.profiles().slice(0, 30);
  $('pold').style.display = list.length ? 'block' : 'none';
  $('pnewHead').textContent = list.length ? '🆕 Neu hier? Dann gib deinen Vornamen ein:' : '🆕 Gib deinen Vornamen ein:';
  for (const p of list) {
    const b = document.createElement('button');
    const n = document.createElement('span'); n.className = 'pn'; n.textContent = p.name;
    const s = document.createElement('small'); s.textContent = `$${(p.money || 0).toLocaleString('de-DE')} · ${p.m || 0} Missionen${p.t ? ' · ' + ago(p.t) : ''}`;
    const g = document.createElement('span'); g.className = 'go'; g.textContent = '▶ Weiterspielen';
    b.append(n, s, g); b.dataset.name = p.name.toLowerCase();
    b.onclick = () => startAs(p.name);
    box.appendChild(b);
  }
  $('pname').value = ''; nameTyped();
}
// Tippt jemand einen schon vorhandenen Namen ein, wird der alte Spielstand geladen – das zeigen wir deutlich an
function nameTyped() {
  const v = $('pname').value.trim().toLowerCase(), hit = v && M.profiles().find((p) => p.name.toLowerCase() === v);
  document.querySelectorAll('#plist button').forEach((b) => b.classList.toggle('match', !!hit && b.dataset.name === v));
  $('startBtn').textContent = hit ? `Weiterspielen als ${hit.name}` : 'Neues Spiel';
  const w = $('pwarn'), close = !hit && v.length >= 2 && M.profiles().find((p) => p.name.toLowerCase().startsWith(v.slice(0, 3)));
  w.textContent = close ? `Bist du vielleicht „${close.name}“? Dann tippe oben auf deinen Namen – sonst startest du ganz von vorn.` : '';
  w.classList.toggle('on', !!close);
}
// Startpunkt ein paar Meter streuen: Im Multiplayer starten sonst alle exakt auf demselben Fleck und stecken ineinander
function spreadStart() {
  const p = E.state.player; if (p.inVeh || I.current()) return;
  for (let k = 0; k < 8; k++) {
    const a = Math.random() * Math.PI * 2, d = 1.5 + Math.random() * 3, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d;
    const r = W.resolveCircle(x, z, 0.45, 0), t = W.terrainAt(r.x, r.z);
    if (Math.hypot(r.x - x, r.z - z) < 0.05 && t !== W.T.DEEP && t !== W.T.ROAD) { p.x = r.x; p.z = r.z; p.g.position.set(p.x, p.y, p.z); return; }
  }
}
// nach dem Laden eines Spielstands (Profilwechsel oder Cloud-Spielstand) alle Systeme auffrischen
function profileLoaded() {
  GN.onProfileLoaded();
  MD.onProfileLoaded();
  GK.onProfileLoaded();
  SH.onProfileLoaded();
  GA.onProfileLoaded();
  if (E.state.player) refreshWeapons();
}
function startAs(name) {
  name = (name || '').trim();
  if (!name) { const i = $('pname'); i.classList.remove('err'); void i.offsetWidth; i.classList.add('err'); i.focus(); return; }
  WN.reset();
  if (I.current()) I.exit();
  const known = M.loadProfile(name);
  profileLoaded();
  if (known) { GA.placePlayer(); camYaw = GA.START.rot; }   // Weiterspielen beginnt vor der eigenen Garage
  spreadStart();
  refreshWeapons();
  $('pname').blur();
  MP.onProfile(name);
  $('pnameHud').textContent = '👤 ' + name; $('menuName').textContent = name;
  $('start').classList.add('gone'); $('menu').classList.remove('on'); paused = false;
  if (!actx) initAudio(); else actx.resume();
  UI.toast(known ? `Willkommen zurück, ${name}!` : `Hallo ${name}! Dein Spielstand wird auf diesem Gerät gespeichert.`, 4);
  if (!started) { started = true; UI.bigLabel('Ocean Drive'); setTimeout(() => M.intro(), 4200); }
}

window.addEventListener('load', () => setTimeout(() => {
  try { init(); } catch (e) { console.error(e); $('loading').textContent = 'Fehler: ' + e.message; }
}, 60));
