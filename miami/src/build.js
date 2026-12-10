// Baut alle statischen 3D-Objekte der Welt. Fast alles als InstancedMesh = sehr wenige Draw-Calls.
import * as THREE from 'three';
import { rng, rand, randi, pick, vnoise, hash2 } from './noise.js';
import * as W from './world.js';
import * as G from './geo.js';
import { buildRoads, paintRoads } from './roads3d.js';

const { T, WX0, WZ0, WW, WH } = W;
export const shared = { uNight: { value: 0 }, uTime: { value: 0 }, uSkyTop: { value: new THREE.Color('#3d8fe0') }, uSkyHor: { value: new THREE.Color('#bfe3ff') }, uSunDir: { value: new THREE.Vector3(0.5, 0.7, 0.3) } };

// ---------------- Boden-Textur (2 Pixel pro Meter) ----------------
function paintGround() {
  const S = 2, cv = document.createElement('canvas');
  cv.width = WW * S; cv.height = WH * S;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(cv.width, cv.height), d = img.data, rowW = cv.width * 4;
  const COL = {
    [T.GRASS]: [104, 158, 70], [T.HAMMOCK]: [52, 92, 44], [T.MARSH]: [158, 160, 86],
    [T.SAND]: [240, 224, 178], [T.URBAN]: [188, 184, 176], [T.ROAD]: [58, 61, 66],
  };
  for (let j = 0; j < WH; j++) for (let i = 0; i < WW; i++) {
    const k = i + j * WW, t = W.grid[k];
    const c = COL[t]; if (!c) continue;
    let f = 0.9 + vnoise(i * 0.07, j * 0.07) * 0.2;
    let r = c[0], g = c[1], b = c[2];
    if (t === T.SAND && i + 3 < WW && W.isWater(W.grid[k + 3])) { r = 214; g = 196; b = 150; }
    if (t === T.GRASS && W.baseGrid[k] === T.GRASS && i < 330) { f *= 0.97; }
    for (let a = 0; a < S; a++) for (let bb = 0; bb < S; bb++) {
      const h = hash2(i * S + a, j * S + bb);
      const ff = f * (t === T.MARSH ? 0.85 + h * 0.3 : t === T.ROAD ? 0.97 + h * 0.06 : 0.95 + h * 0.1);
      const p = (j * S + bb) * rowW + (i * S + a) * 4;
      d[p] = Math.min(255, r * ff); d[p + 1] = Math.min(255, g * ff); d[p + 2] = Math.min(255, b * ff); d[p + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const R = (x0, z0, w, h, col) => { ctx.fillStyle = col; ctx.fillRect((x0 - WX0) * S, (z0 - WZ0) * S, w * S, h * S); };
  // Wege in Parks
  for (const p of W.parks) {
    const cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2;
    R(p.x0, cz - 1.5, p.x1 - p.x0, 3, '#d8cba8'); R(cx - 1.5, p.z0, 3, p.z1 - p.z0, '#d8cba8');
    ctx.fillStyle = '#cfc6b0'; ctx.beginPath(); ctx.arc((cx - WX0) * S, (cz - WZ0) * S, 7 * S, 0, 7); ctx.fill();
  }
  // Parkplätze (Asphalt + Markierungen) und Plätze (Pflaster)
  for (const p of W.parking) {
    R(p.x0, p.z0, p.x1 - p.x0, p.z1 - p.z0, '#4b4e54');
    const alongX = p.x1 - p.x0 >= p.z1 - p.z0;
    if (alongX) for (let x = p.x0 + 1; x < p.x1 - 1; x += 2.8) { R(x, p.z0 + 0.6, 0.15, 5, '#e8e8e8'); R(x, p.z1 - 5.6, 0.15, 5, '#e8e8e8'); }
    else for (let z = p.z0 + 1; z < p.z1 - 1; z += 2.8) { R(p.x0 + 0.6, z, 5, 0.15, '#e8e8e8'); R(p.x1 - 5.6, z, 5, 0.15, '#e8e8e8'); }
  }
  for (const p of W.plazas) {
    R(p.x0, p.z0, p.x1 - p.x0, p.z1 - p.z0, '#d6ccb8');
    for (let x = p.x0; x < p.x1; x += 2) for (let z = p.z0; z < p.z1; z += 2) if (((x - p.x0) / 2 + (z - p.z0) / 2) % 2 < 1) R(x, z, 2, 2, '#cbbfa8');
  }
  // Pools
  for (const p of W.pools) { R(p.x0 - 0.6, p.z0 - 0.6, p.x1 - p.x0 + 1.2, p.z1 - p.z0 + 1.2, '#f2efe6'); R(p.x0, p.z0, p.x1 - p.x0, p.z1 - p.z0, '#35c3e6'); }
  // Einfahrten vor Garagen
  for (const g of W.buildings) if (g.kind === 'garage') {
    const [, nz] = g.front; const za = nz < 0 ? g.edge : g.z1, zb = nz < 0 ? g.z0 : g.edge;
    R(g.x0 + 0.4, Math.min(za, zb), g.x1 - g.x0 - 0.8, Math.abs(zb - za), '#c9c4b8');
  }
  paintRoads(ctx, S);
  // Lummus-Park-Weg, Handtücher, Ranger-Parkplatz
  R(386, -390, 3, 780, '#e0d2ae');
  const towel = ['#ff4f7b', '#2fc4e8', '#ffd23f', '#7ae36b', '#ffffff', '#ff8a3d'];
  for (let k = 0; k < 140; k++) {
    const z = rand(-385, 385), x = rand(400, 425);
    if (W.terrainAt(x, z) !== T.SAND || W.terrainAt(x + 3, z) !== T.SAND) continue;
    R(x, z, 1.1, 2, pick(towel));
  }
  ctx.fillStyle = '#a08f6c'; ctx.beginPath(); ctx.arc((W.RANGER.x - 18 - WX0) * S, (W.RANGER.z + 14 - WZ0) * S, 10 * S, 0, 7); ctx.fill();
  // Felder der Gärtnerei Verde
  for (const f of W.SPOTS.farm.fields) { R(f.x - 6, f.z - 9, 12, 18, '#6b4f33'); for (let k = -8; k < 9; k += 2) R(f.x - 5.5, f.z + k, 11, 0.5, '#57402a'); }
  R(-312, 228, 52, 3, '#c9b48a');
  // Verwahrloster Garten (Missionshaus)
  const Y = W.SPOTS.yard;
  for (let k = 0; k < 70; k++) R(rand(Y.x0, Y.x1 - 2), rand(Y.z0, Y.z1 - 2), rand(0.8, 3), rand(0.8, 3), pick(['#8f7d55', '#7a6a46', '#9a8a5c', '#6f6a3e']));
  // Autohändler: Parkplatzlinien und Verkaufsfeld
  const L = W.SPOTS.dealerLot;
  for (let x = L.x0 + 2; x < L.x1 - 4; x += 5.5) R(x, L.z0 + 13, 0.25, 6, '#f2f2f2');
  const sp = W.SPOTS.sell;
  R(sp.x - 5, sp.z - 5, 10, 10, '#1f9d55'); R(sp.x - 4.4, sp.z - 4.4, 8.8, 8.8, '#2fbf6b');
  ctx.save(); ctx.fillStyle = '#ffffff'; ctx.font = `900 ${7 * S}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('$', (sp.x - WX0) * S, (sp.z - WZ0) * S + 0.4 * S); ctx.restore();
  return cv;
}

// Wasserfarben (2 m pro Pixel) + Schaum im Alphakanal
function paintWaterTint() {
  const S = 0.5, w = WW * S, h = WH * S;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(w, h), d = img.data;
  const isW = (x, z) => W.isWater(W.baseGrid[Math.max(0, Math.min(WW - 1, Math.floor(x - WX0))) + Math.max(0, Math.min(WH - 1, Math.floor(z - WZ0))) * WW]);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = WX0 + (i + 0.5) / S, z = WZ0 + (j + 0.5) / S;
    let c;
    if (x < -400) c = [70, 86, 48];
    else if (x < 262) c = [34, 140, 150];
    else { const t = Math.max(0, Math.min(1, (x - 428) / 150)); c = [64 + (18 - 64) * t, 208 + (96 - 208) * t, 204 + (146 - 204) * t]; }
    let foam = 0;
    if (x > -400 && isW(x, z)) {
      for (const [ox, oz] of [[3, 0], [-3, 0], [0, 3], [0, -3], [2, 2], [-2, 2], [2, -2], [-2, -2]]) if (!isW(x + ox, z + oz)) { foam = 1; break; }
    }
    const p = (j * w + i) * 4;
    d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = 255 - foam * 170;
  }
  ctx.putImageData(img, 0, 0);
  return cv;
}

function paintMinimap(ground, tint) {
  const cv = document.createElement('canvas'); cv.width = WW; cv.height = WH;
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(tint, 0, 0, WW, WH);
  ctx.drawImage(ground, 0, 0, WW, WH);
  ctx.fillStyle = 'rgba(60,60,70,0.85)';
  for (const b of W.buildings) ctx.fillRect(b.x0 - WX0, b.z0 - WZ0, b.x1 - b.x0, b.z1 - b.z0);
  return cv;
}

// ---------------- Materialien ----------------
function buildingMaterial() {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNight = shared.uNight; sh.uniforms.uSkyTop = shared.uSkyTop; sh.uniforms.uSkyHor = shared.uSkyHor;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vNW; attribute float aStyle; varying float vStyle;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
        #else
          vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;
        #endif
        vNW = normal; vStyle = aStyle;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWP; varying vec3 vNW; varying float vStyle; uniform float uNight; uniform vec3 uSkyTop, uSkyHor;
        float h21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float wall = 1.0 - step(0.5, abs(vNW.y));
        float uu = abs(vNW.x) > 0.5 ? vWP.z : vWP.x;
        float st = floor(vStyle + 0.5);
        vec2 csz = st == 3.0 ? vec2(3.4, 3.2) : st == 2.0 ? vec2(1.8, 3.2) : st == 5.0 ? vec2(2.4, 3.0) : vec2(2.6, 3.2);
        vec4 wr = st == 1.0 ? vec4(-0.1, 1.1, 0.32, 0.8) : st == 2.0 ? vec4(0.3, 0.7, 0.04, 0.97) : st == 3.0 ? vec4(0.3, 0.7, 0.36, 0.78)
                : st == 4.0 ? vec4(0.04, 0.96, 0.06, 0.97) : st == 5.0 ? vec4(0.22, 0.78, 0.28, 0.82) : st == 6.0 ? vec4(2.0, 2.0, 2.0, 2.0) : vec4(0.18, 0.82, 0.3, 0.86);
        vec2 cell = vec2(uu / csz.x, (vWP.y - 0.6) / csz.y);
        vec2 fc = fract(cell);
        float win = step(wr.x, fc.x) * step(fc.x, wr.y) * step(wr.z, fc.y) * step(fc.y, wr.w) * step(1.2, vWP.y) * wall;
        float rnd = h21(floor(cell) + vec2(floor(vNW.x + 0.5) * 57.0 + floor(vNW.z + 0.5) * 131.0, 0.0));
        vec3 glass = mix(vec3(0.14, 0.22, 0.30), vec3(0.42, 0.58, 0.68), rnd * 0.7);
        // Spiegelung des Himmels: oben mehr Himmelsblau, unten Stadt
        vec3 refl = mix(uSkyHor, uSkyTop, clamp(vWP.y / 90.0, 0.0, 1.0));
        glass = mix(glass, refl, (0.35 + 0.25 * rnd) * (1.0 - uNight) * smoothstep(6.0, 30.0, vWP.y));
        glass *= 1.0 - uNight * 0.6;
        float litW = win * step(0.58, rnd);
        diffuseColor.rgb = mix(diffuseColor.rgb, glass, win * 0.85);
        // weicher Kontaktschatten am Boden und leichte Geschoss-Gesimse
        diffuseColor.rgb *= mix(0.72, 1.0, smoothstep(0.0, 4.5, vWP.y) * wall + (1.0 - wall));
        float band = wall * (1.0 - step(0.06, fract((vWP.y - 0.6) / csz.y))) * step(4.5, vWP.y) * step(st, 5.5);
        diffuseColor.rgb *= 1.0 - band * 0.18;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += litW * uNight * mix(vec3(1.0, 0.72, 0.38), vec3(0.75, 0.85, 1.0), step(0.85, rnd)) * 0.6;`);
  };
  return m;
}
const lambertVC = (opts = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, ...opts });

// Hilfsfunktion: InstancedMesh aus Liste {x,y,z,sx,sy,sz,rx,ry,rz,color}
const _o = new THREE.Object3D(), _col = new THREE.Color();
function instanced(geo, mat, list, { cast = true, receive = false } = {}) {
  const im = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length));
  list.forEach((p, i) => {
    _o.position.set(p.x, p.y || 0, p.z);
    _o.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0);
    _o.scale.set(p.sx ?? p.s ?? 1, p.sy ?? p.s ?? 1, p.sz ?? p.s ?? 1);
    _o.updateMatrix(); im.setMatrixAt(i, _o.matrix);
    im.setColorAt(i, _col.set(p.color || '#ffffff'));
  });
  im.count = list.length;
  im.castShadow = cast; im.receiveShadow = receive;
  im.computeBoundingSphere();
  return im;
}

// ---------------- Welt bauen ----------------
export function buildWorld(scene) {
  const out = {};
  // Boden
  const gcv = paintGround();
  const gtex = new THREE.CanvasTexture(gcv);
  gtex.colorSpace = THREE.SRGBColorSpace; gtex.anisotropy = 8;
  gtex.minFilter = THREE.LinearMipmapLinearFilter;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(WW, WH), new THREE.MeshLambertMaterial({ map: gtex, alphaTest: 0.5 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);

  // Wasser
  const tcv = paintWaterTint();
  const ttex = new THREE.CanvasTexture(tcv);
  ttex.colorSpace = THREE.SRGBColorSpace; ttex.flipY = false; ttex.wrapS = ttex.wrapT = THREE.ClampToEdgeWrapping;
  const wmat = new THREE.ShaderMaterial({
    fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTint: { value: null }, uTime: { value: 0 }, uDay: { value: 1 }, uLight: { value: new THREE.Color(1, 1, 1) }, uSkyTop: { value: new THREE.Color() }, uSkyHor: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color(1, 1, 1) } }]),
    vertexShader: `varying vec3 vWP;
      #include <fog_pars_vertex>
      void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vWP = wp.xyz; vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform sampler2D uTint; uniform float uTime; uniform float uDay; uniform vec3 uLight; uniform vec3 uSkyTop, uSkyHor, uSunDir, uSunCol; varying vec3 vWP;
      #include <common>
      #include <fog_pars_fragment>
      void main(){
        vec2 uv = clamp(vec2((vWP.x + 600.0) / 1200.0, (vWP.z + 400.0) / 800.0), 0.001, 0.999);
        vec4 tint = texture2D(uTint, uv);
        float w = sin(vWP.x * 0.31 + uTime * 1.2) * sin(vWP.z * 0.27 - uTime * 0.9) + 0.5 * sin((vWP.x - vWP.z) * 0.63 + uTime * 1.9) + 0.25 * sin(vWP.x * 1.7 + vWP.z * 1.3 + uTime * 3.1);
        vec3 col = tint.rgb * (0.9 + 0.08 * w);
        float foam = (1.0 - tint.a) * (0.55 + 0.45 * sin(uTime * 1.6 + (vWP.x + vWP.z) * 0.25 + w));
        col = mix(col, vec3(0.92), clamp(foam, 0.0, 1.0));
        col += vec3(1.0, 0.95, 0.8) * pow(max(0.0, w - 1.2), 2.0) * 0.4 * uDay;
        col *= uLight;
        // Wellen-Normale (analytische Ableitung der Wellenfunktion)
        float t = uTime;
        float dx = 0.31 * cos(vWP.x * 0.31 + t * 1.2) * sin(vWP.z * 0.27 - t * 0.9) + 0.315 * cos((vWP.x - vWP.z) * 0.63 + t * 1.9) + 0.425 * cos(vWP.x * 1.7 + vWP.z * 1.3 + t * 3.1);
        float dz = 0.27 * sin(vWP.x * 0.31 + t * 1.2) * cos(vWP.z * 0.27 - t * 0.9) - 0.315 * cos((vWP.x - vWP.z) * 0.63 + t * 1.9) + 0.325 * cos(vWP.x * 1.7 + vWP.z * 1.3 + t * 3.1);
        vec3 n = normalize(vec3(-dx * 0.06, 1.0, -dz * 0.06));
        vec3 v = normalize(cameraPosition - vWP);
        vec3 r = reflect(-v, n);
        float fres = 0.05 + 0.95 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
        vec3 skyc = mix(uSkyHor, uSkyTop, pow(clamp(r.y, 0.0, 1.0), 0.6));
        float deep = tint.a;
        col = mix(col, skyc * mix(vec3(1.0), tint.rgb * 1.6, 0.35), clamp(fres, 0.0, 0.38) * deep);
        vec3 ld = uDay > 0.3 ? uSunDir : -uSunDir;
        float sp = pow(max(dot(r, normalize(ld)), 0.0), 220.0);
        col += uSunCol * sp * (uDay > 0.3 ? 2.2 : 0.6) * deep;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  wmat.uniforms.uTint.value = ttex;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(3200, 3200), wmat);
  water.rotation.x = -Math.PI / 2; water.position.y = -0.35;
  scene.add(water);
  out.water = wmat;
  out.minimap = paintMinimap(gcv, tcv);

  // Gebäude
  const bmat = buildingMaterial();
  const unitBox = new THREE.BoxGeometry(1, 1, 1); unitBox.translate(0, 0.5, 0);
  const bl = [], roofs = [], gables = [], props = [], neon = [], lampHeads = [];
  const HOTEL_NAMES = ['Hotel Flamingo', 'The Palms', 'Sunset Inn', 'Coral Hotel', 'Blue Wave', 'Ocean Breeze', 'Hotel Paradiso', 'Casa Marina'];
  let hotelSigns = 0;
  const DOOR = ['#6b4a2b', '#2b4a6b', '#8b2b2b', '#ffffff', '#2f6b4a', '#1d3557'];
  const AWN = ['#e63946', '#2a9d8f', '#ffb703', '#457b9d', '#ff70a6'];
  for (const b of W.buildings) {
    const w = b.x1 - b.x0, d = b.z1 - b.z0, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    bl.push({ x: cx, z: cz, sx: w, sy: b.h, sz: d, color: b.color, st: b.style || 0 });
    if (b.roof) {
      const rh = Math.min(w, d) * (b.roofType === 'gable' ? 0.38 : 0.32);
      if (b.roofType === 'gable') gables.push({ x: cx, y: b.h, z: cz, sx: (w >= d ? w : d) + 0.8, sy: rh, sz: (w >= d ? d : w) + 0.9, ry: w >= d ? 0 : Math.PI / 2, color: b.roof });
      else roofs.push({ x: cx, y: b.h, z: cz, sx: w + 0.8, sy: rh, sz: d + 0.8, color: b.roof });
      if (b.kind === 'house' && rng() < 0.35) props.push({ x: cx + w * rand(-0.25, 0.25), y: b.h, z: cz + d * rand(-0.2, 0.2), sx: 0.7, sy: rh + 0.9, sz: 0.7, color: '#8a4b3a' });  // Schornstein
    }
    if (b.kind === 'house' || b.kind === 'garage') {
      const [nx, nz] = b.front || [0, 1];
      const fx = nx ? (nx > 0 ? b.x1 : b.x0) : cx, fz = nz ? (nz > 0 ? b.z1 : b.z0) : cz;
      const along = (o) => nz ? { x: fx + o, z: fz } : { x: fx, z: fz + o };
      if (b.kind === 'garage') {
        props.push({ x: fx + nx * 0.06, y: 0, z: fz + nz * 0.06, sx: nz ? 3.4 : 0.12, sy: 2.5, sz: nz ? 0.12 : 3.4, color: '#f2f2f2' });
        props.push({ x: cx, y: b.h, z: cz, sx: w + 0.3, sy: 0.3, sz: d + 0.3, color: '#ffffff' });
        continue;
      }
      const doorOff = (nz ? w : d) * rand(-0.18, 0.18);
      const dp = along(doorOff);
      props.push({ x: dp.x + nx * 0.06, y: 0, z: dp.z + nz * 0.06, sx: nz ? 1.1 : 0.12, sy: 2.1, sz: nz ? 0.12 : 1.1, color: pick(DOOR) });
      const r = rng();
      if (b.modern) {
        props.push({ x: cx, y: b.h, z: cz, sx: w + 1.8, sy: 0.25, sz: d + 1.8, color: '#ffffff' });
        if (rng() < 0.6) bl.push({ x: cx + nx * -1, y: b.h + 0.25, z: cz + nz * -1, sx: w * 0.6, sy: 3.0, sz: d * 0.6, color: b.color, st: 4 });
        props.push({ x: dp.x + nx * 1.2, y: 2.5, z: dp.z + nz * 1.2, sx: nz ? 3 : 2.2, sy: 0.15, sz: nz ? 2.2 : 3, color: '#2b2b2b' });
      } else if (r < 0.55) {   // Veranda mit Säulen
        const px = dp.x + nx * 0.9, pz = dp.z + nz * 0.9;
        props.push({ x: px, y: 2.55, z: pz, sx: nz ? 3.4 : 1.9, sy: 0.14, sz: nz ? 1.9 : 3.4, color: '#ffffff' });
        for (const o of [-1.5, 1.5]) props.push({ x: dp.x + nx * 1.7 + (nz ? o : 0), y: 0, z: dp.z + nz * 1.7 + (nx ? o : 0), sx: 0.16, sy: 2.55, sz: 0.16, color: '#ffffff' });
        props.push({ x: px, y: 0, z: pz, sx: nz ? 3.4 : 1.9, sy: 0.18, sz: nz ? 1.9 : 3.4, color: '#cfc6b0' });
      } else {                 // Markise
        props.push({ x: dp.x + nx * 0.6, y: 2.45, z: dp.z + nz * 0.6, sx: nz ? 2.2 : 1.2, sy: 0.08, sz: nz ? 1.2 : 2.2, rx: nz * 0.35, rz: -nx * 0.35, color: pick(AWN) });
      }
      // Fensterläden an der Vorderseite (nur ältere Häuser)
      if (!b.modern && rng() < 0.5) {
        const sc = pick(['#2a9d8f', '#457b9d', '#ffffff', '#6b4a2b', '#e9c46a']);
        for (const o of [-(nz ? w : d) * 0.32, (nz ? w : d) * 0.32]) for (const y of b.h > 5.5 ? [1.6, 4.8] : [1.6]) {
          const q = along(o);
          for (const e of [-0.85, 0.85]) props.push({ x: q.x + nx * 0.07 + (nz ? e : 0), y, z: q.z + nz * 0.07 + (nx ? e : 0), sx: nz ? 0.45 : 0.08, sy: 1.5, sz: nz ? 0.08 : 0.45, color: sc });
        }
      }
      if (rng() < 0.4) props.push({ x: cx - nx * (w / 2 + 0.45), y: 0, z: cz - nz * (d / 2 + 0.45), sx: nz ? 0.9 : 0.7, sy: 0.75, sz: nz ? 0.7 : 0.9, color: '#c9ced4' });  // Klimagerät hinten
      if (b.lot && rng() < 0.55) {   // Briefkasten an der Straße
        const ex = nx ? b.edge - nx * 1.2 : dp.x + 1.6, ez = nz ? b.edge - nz * 1.2 : dp.z + 1.6;
        if (!W.onRoad(ex, ez, 0.4)) props.push({ x: ex, y: 0, z: ez, sx: 0.1, sy: 1.0, sz: 0.1, color: '#5a4026' }, { x: ex, y: 1.0, z: ez, sx: 0.35, sy: 0.3, sz: 0.5, color: pick(['#2b2b2b', '#e63946', '#ffffff', '#1d3557']) });
      }
      if (b.lot && rng() < 0.35 && !b.garage) {   // Hecke entlang der Straße (mit Lücke für den Weg)
        const L = b.lot;
        if (nz) for (const [a0, a1] of [[L.x0 + 0.5, dp.x - 1.2], [dp.x + 1.2, L.x1 - 0.5]]) { if (a1 - a0 > 1 && !W.onRoad(a0, b.edge - nz * 0.8, 0.6) && !W.onRoad(a1, b.edge - nz * 0.8, 0.6) && !W.onRoad((a0 + a1) / 2, b.edge - nz * 0.8, 0.6)) props.push({ x: (a0 + a1) / 2, y: 0, z: b.edge - nz * 0.8, sx: a1 - a0, sy: 0.9, sz: 0.7, color: '#3f7f39' }); }
        else for (const [a0, a1] of [[L.z0 + 0.5, dp.z - 1.2], [dp.z + 1.2, L.z1 - 0.5]]) { if (a1 - a0 > 1 && !W.onRoad(b.edge - nx * 0.8, a0, 0.6) && !W.onRoad(b.edge - nx * 0.8, a1, 0.6) && !W.onRoad(b.edge - nx * 0.8, (a0 + a1) / 2, 0.6)) props.push({ x: b.edge - nx * 0.8, y: 0, z: (a0 + a1) / 2, sx: 0.7, sy: 0.9, sz: a1 - a0, color: '#3f7f39' }); }
      }
      b.door = dp;
    }
    if (b.kind === 'tower') {
      // Stufen nach oben, farbige Krone, Ecklisenen
      let tw = w, td = d, ty = b.h;
      const tiers = b.h > 70 ? randi(1, 2) : b.h > 45 && rng() < 0.7 ? 1 : 0;
      for (let k = 0; k < tiers; k++) { tw *= rand(0.62, 0.8); td *= rand(0.62, 0.8); const th = rand(5, 14); bl.push({ x: cx, y: ty, z: cz, sx: tw, sy: th, sz: td, color: b.color, st: b.style || 0 }); props.push({ x: cx, y: ty, z: cz, sx: tw + 1.2, sy: 0.4, sz: td + 1.2, color: '#e9ecef' }); ty += th; }
      if (rng() < 0.35) props.push({ x: cx, y: ty - 2.2, z: cz, sx: tw + 0.25, sy: 2.0, sz: td + 0.25, color: pick(['#2ec4b6', '#3a86ff', '#ff70a6', '#ffd166', '#90e0ef']) });
      if (rng() < 0.3) for (const [ox, oz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) props.push({ x: cx + ox * (w / 2 - 0.3), y: 0, z: cz + oz * (d / 2 - 0.3), sx: 0.9, sy: b.h + 0.6, sz: 0.9, color: '#eef1f3' });
      for (let k = 0; k < randi(1, 3); k++) props.push({ x: cx + rand(-tw / 4, tw / 4), y: ty, z: cz + rand(-td / 4, td / 4), sx: 2, sy: 1.4, sz: 2.4, color: '#9aa0a6' });
      if (ty > 85) props.push({ x: cx, y: ty, z: cz, sx: 0.3, sy: 18, sz: 0.3, color: '#d0d0d0' });
      else if (rng() < 0.3) { props.push({ x: cx, y: ty, z: cz, sx: Math.min(tw, td) * 0.6, sy: 0.25, sz: Math.min(tw, td) * 0.6, color: '#3a3f44' }); props.push({ x: cx, y: ty + 0.25, z: cz, sx: 1.6, sy: 0.04, sz: 0.4, color: '#ffd23f' }); }
      props.push({ x: cx, y: b.h, z: cz, sx: w + 0.3, sy: 0.6, sz: d + 0.3, color: '#e9ecef' });
      b.topY = tiers ? ty : b.h + 0.6; b.topW = tw; b.topD = td;
    }
    if (b.kind === 'tower' || b.kind === 'hotel') {
      // Erdgeschoss mit Schaufenstern und Markise zur Straße
      props.push({ x: cx, y: 0, z: cz, sx: w + 0.12, sy: 4.2, sz: d + 0.12, color: pick(['#24323f', '#2b2f36', '#33424f']) });
      props.push({ x: cx, y: 4.2, z: cz, sx: w + 0.3, sy: 0.35, sz: d + 0.3, color: pick(['#e9ecef', '#d6c7a8', '#c0c6cc']) });
      const side = randi(0, 3), aw = pick(AWN);
      if (side < 2) props.push({ x: cx, y: 3.3, z: side ? b.z1 + 0.7 : b.z0 - 0.7, sx: w * 0.8, sy: 0.1, sz: 1.4, rx: (side ? 1 : -1) * 0.3, color: aw });
      else props.push({ x: side === 3 ? b.x1 + 0.7 : b.x0 - 0.7, y: 3.3, z: cz, sx: 1.4, sy: 0.1, sz: d * 0.8, rz: (side === 3 ? -1 : 1) * 0.3, color: aw });
      // Balkonbänder an manchen Wohntürmen
      if (b.kind === 'tower' && b.h < 70 && rng() < 0.35) for (let y = 7.5; y < b.h - 2; y += 3.5) props.push({ x: cx, y, z: cz, sx: w + 1.4, sy: 0.18, sz: d + 1.4, color: '#f1f3f5' });
    }
    if (b.kind === 'hotel' && rng() < 0.4) props.push({ x: cx, y: b.h + 1.2, z: cz, sx: Math.min(w, d) * 0.55, sy: 0.12, sz: Math.min(w, d) * 0.4, color: '#35c3e6' });   // Pool auf dem Dach
    if (b.kind === 'podium') props.push({ x: cx, y: b.h, z: cz, sx: w + 0.4, sy: 0.5, sz: d + 0.4, color: '#5c6670' });
    if (b.kind === 'shop' || b.kind === 'showroom') props.push({ x: cx, y: b.h, z: cz, sx: w + 0.4, sy: 0.8, sz: d + 0.4, color: '#ffffff' });
    if (b.kind === 'hotel') {
      props.push({ x: cx, y: b.h, z: cz, sx: w + 0.4, sy: 1.2, sz: d + 0.4, color: '#ffffff' });
      const east = b.x0 > 290;   // Seite zur Collins Avenue
      const fx = east ? b.x1 : b.x0, s = east ? 1 : -1;
      if (rng() < 0.6) for (let y = 3.2; y < b.h - 1.5; y += 3.2) {
        props.push({ x: fx + s * 0.6, y, z: cz, sx: 1.2, sy: 0.14, sz: d * 0.86, color: '#ffffff' });
        props.push({ x: fx + s * 1.15, y: y + 0.14, z: cz, sx: 0.05, sy: 0.9, sz: d * 0.86, color: '#bfe6ff' });
      }
      if (hotelSigns < HOTEL_NAMES.length && b.h > 18 && rng() < 0.6) {
        const sg = makeSign([HOTEL_NAMES[hotelSigns++]], Math.min(d * 0.9, 12), 1.8, '#0b1a3a', pick(['#ff4fa8', '#00e5ff', '#ffd23f']));
        sg.position.set(fx + s * 0.32, b.h - 1.6, cz); sg.rotation.y = s * Math.PI / 2; scene.add(sg);
      }
    }
    if (b.kind === 'deco') {
      // Ausrichtung zur nächsten Straße (Ocean Drive oder Collins)
      const east = Math.abs(b.x1 - (374 - 9)) < Math.abs(b.x0 - (322 + 9));
      const fx = east ? b.x1 : b.x0, s = east ? 1 : -1;
      for (let y = 3.2; y < b.h - 1; y += 3.2) props.push({ x: fx + s * 0.4, y, z: cz, sx: 0.8, sy: 0.14, sz: d * 0.9, color: '#ffffff' });
      props.push({ x: cx, y: b.h, z: cz, sx: w + 0.3, sy: 0.9, sz: d + 0.3, color: '#ffffff' });
      props.push({ x: cx, y: b.h + 0.9, z: cz, sx: Math.min(4, w * 0.4), sy: 2.4, sz: Math.min(5, d * 0.4), color: b.color });  // Turmaufsatz
      if (rng() < 0.5) props.push({ x: fx + s * 0.12, y: 0, z: cz, sx: 0.3, sy: b.h + 2.5, sz: 1.2, color: '#ffffff' });   // senkrechte Finne
      props.push({ x: fx + s * 0.55, y: 2.6, z: cz, sx: 1.1, sy: 0.1, sz: d * 0.55, rz: -s * 0.3, color: pick(AWN) });          // Markise
      neon.push({ x: fx + s * 0.25, y: b.h - 0.7, z: cz, sx: 0.15, sy: 0.3, sz: d * 0.85, color: b.neon });
      if (rng() < 0.6) neon.push({ x: fx + s * 0.9, y: b.h * 0.55, z: cz + rand(-d / 4, d / 4), sx: 0.25, sy: b.h * 0.45, sz: 0.9, color: pick(W.PAL.neon) });
      neon.push({ x: fx + s * 0.2, y: 0.3, z: cz, sx: 0.1, sy: 0.12, sz: d * 0.8, color: b.neon });
    }
  }
  // ---------------- Detailstufe der Gebäude ----------------
  // Eigener, fester Zufall pro Gebäude (verändert nichts an Platzierung oder übrigem Zufall der Welt)
  const cyls = [];
  const hr = (b, k) => { const v = Math.sin(b.x0 * 12.9898 + b.z0 * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
  const hpick = (b, k, arr) => arr[Math.floor(hr(b, k) * arr.length) % arr.length];
  const frontOf = (b) => {   // Seite zur nächsten Straße
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    return [[-1, 0, b.x0 - 3, cz], [1, 0, b.x1 + 3, cz], [0, -1, cx, b.z0 - 3], [0, 1, cx, b.z1 + 3]].map(([nx, nz, x, z]) => [W.roadDist(x, z), nx, nz]).sort((a, c) => a[0] - c[0])[0].slice(1);
  };
  const freeGround = (x, z) => !W.onRoad(x, z, 0.5) && !W.keepNear(x, z, 2.5) && !W.pointInBuilding(x, 1, z) && !W.pools.some((q) => x > q.x0 - 0.5 && x < q.x1 + 0.5 && z > q.z0 - 0.5 && z < q.z1 + 0.5);
  const acUnit = (x, y, z, b, k) => { props.push({ x, y, z, sx: 1.4, sy: 0.9, sz: 1.1, color: '#c9ced4' }); cyls.push({ x, y: y + 0.9, z, sx: 0.9, sy: 0.06, sz: 0.9, color: '#5c636b' }); };
  const roofFlat = (b, w, d, cx, cz, top) => {
    const n = 1 + Math.floor(hr(b, 1) * 3);
    const sp = (r, L) => (r < 0.5 ? -1 : 1) * (0.18 + Math.abs(r - 0.5) * 0.36) * L;   // Mitte frei lassen (Dachaufbauten)
    for (let k = 0; k < n; k++) acUnit(cx + sp(hr(b, 10 + k), w), top, cz + sp(hr(b, 20 + k), d), b, k);
    for (let k = 0; k < 3; k++) cyls.push({ x: cx + sp(hr(b, 30 + k), w), y: top, z: cz + sp(hr(b, 40 + k), d), sx: 0.18, sy: 0.9 + hr(b, 50 + k), sz: 0.18, color: '#9aa1a8' });   // Lüftungsrohre
    if (w > 8 && d > 8 && hr(b, 2) < 0.7) { const ex = cx + (hr(b, 3) < 0.5 ? -0.3 : 0.3) * w, ez = cz - 0.28 * d; props.push({ x: ex, y: top, z: ez, sx: 2.4, sy: 2.4, sz: 2.2, color: '#d8d4cc' }); props.push({ x: ex, y: top, z: ez + 1.12, sx: 0.9, sy: 1.9, sz: 0.04, color: '#5a4636' }); }   // Treppenhaus-Ausstieg
    if (hr(b, 5) < 0.3 && w > 10) for (let k = 0; k < 3; k++) props.push({ x: cx - w * 0.25 + k * 1.6, y: top + 0.3, z: cz + d * 0.22, sx: 1.4, sy: 0.06, sz: 2.2, rx: -0.45, color: '#1d3557' }), props.push({ x: cx - w * 0.25 + k * 1.6, y: top, z: cz + d * 0.22 + 0.6, sx: 0.08, sy: 0.6, sz: 0.08, color: '#9aa1a8' });   // Solarmodule
  };
  for (const b of W.buildings) {
    if (b.kind === 'podium') continue;
    const w = b.x1 - b.x0, d = b.z1 - b.z0, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    if (b.kind === 'garage') {   // Tor mit Lamellen, Einfahrt zur Straße
      const [nx, nz] = b.front || [0, 1], fx = nx ? (nx > 0 ? b.x1 : b.x0) : cx, fz = nz ? (nz > 0 ? b.z1 : b.z0) : cz;
      for (const y of [0.6, 1.2, 1.8]) props.push({ x: fx + nx * 0.13, y, z: fz + nz * 0.13, sx: nz ? 3.3 : 0.04, sy: 0.05, sz: nz ? 0.04 : 3.3, color: '#cfcfcf' });
      if (b.edge != null) { const L = Math.abs(nx ? b.edge - fx : b.edge - fz); if (L > 0.5 && L < 12) props.push({ x: fx + nx * L / 2, y: 0, z: fz + nz * L / 2, sx: nz ? 3.4 : L, sy: 0.03, sz: nz ? L : 3.4, color: '#b9b4aa' }); }
      continue;
    }
    if (b.kind === 'house') {
      const [nx, nz] = b.front || [0, 1], fx = nx ? (nx > 0 ? b.x1 : b.x0) : cx, fz = nz ? (nz > 0 ? b.z1 : b.z0) : cz;
      const L1 = nz ? w : d, dp = b.door || { x: cx, z: cz };
      // Dachrinne + Fallrohre
      if (b.roof) { props.push({ x: cx, y: b.h - 0.12, z: cz, sx: w + 0.9, sy: 0.12, sz: d + 0.9, color: '#e9ecef' }); for (const [ox, oz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) props.push({ x: cx + ox * (w / 2 + 0.08), y: 0, z: cz + oz * (d / 2 + 0.08), sx: 0.12, sy: b.h - 0.1, sz: 0.12, color: '#e9ecef' }); }
      // Fensterrahmen, Fensterbänke und Blumenkästen an der Vorderseite
      for (const o of [-L1 * 0.32, L1 * 0.32]) for (const y of b.h > 5.5 ? [0.8, 4.0] : [0.8]) {
        const x = (nz ? fx + o : fx) + nx * 0.08, z = (nz ? fz : fz + o) + nz * 0.08;
        props.push({ x, y, z, sx: nz ? 1.6 : 0.12, sy: 0.1, sz: nz ? 0.12 : 1.6, color: '#ffffff' });   // Fensterbank
        props.push({ x, y: y + 1.55, z, sx: nz ? 1.6 : 0.1, sy: 0.1, sz: nz ? 0.1 : 1.6, color: '#ffffff' });   // Sturz
        if (hr(b, 60 + y) < 0.45) { props.push({ x: x + nx * 0.18, y: y + 0.1, z: z + nz * 0.18, sx: nz ? 1.3 : 0.3, sy: 0.25, sz: nz ? 0.3 : 1.3, color: '#7a4b2a' }); props.push({ x: x + nx * 0.18, y: y + 0.35, z: z + nz * 0.18, sx: nz ? 1.2 : 0.25, sy: 0.2, sz: nz ? 0.25 : 1.2, color: hpick(b, 61, ['#e63946', '#ffb703', '#ff70a6', '#ffffff', '#c77dff']) }); }
      }
      // Hausnummer, Türleuchte, Stufe, Gartenweg
      props.push({ x: dp.x + nx * 0.1 + (nz ? 0.9 : 0), y: 2.0, z: dp.z + nz * 0.1 + (nx ? 0.9 : 0), sx: nz ? 0.35 : 0.04, sy: 0.25, sz: nz ? 0.04 : 0.35, color: '#1d3557' });
      lampHeads.push({ x: dp.x + nx * 0.15 + (nz ? -0.85 : 0), y: 1.9, z: dp.z + nz * 0.15 + (nx ? -0.85 : 0), sx: 0.18, sy: 0.28, sz: 0.18, color: '#ffe7a8' });
      props.push({ x: dp.x + nx * 0.45, y: 0, z: dp.z + nz * 0.45, sx: nz ? 1.6 : 0.8, sy: 0.15, sz: nz ? 0.8 : 1.6, color: '#cfc6b0' });
      if (b.edge != null) { const L = Math.abs(nx ? b.edge - (dp.x + nx * 0.85) : b.edge - (dp.z + nz * 0.85)); if (L > 0.6 && L < 14) props.push({ x: dp.x + nx * (0.85 + L / 2), y: 0, z: dp.z + nz * (0.85 + L / 2), sx: nz ? 1.1 : L, sy: 0.03, sz: nz ? L : 1.1, color: '#d6cfc0' }); }
      // Satellitenschüssel an der Seitenwand
      if (hr(b, 70) < 0.3) { const sx = nz ? (hr(b, 71) < 0.5 ? b.x0 - 0.3 : b.x1 + 0.3) : cx, sz2 = nx ? (hr(b, 71) < 0.5 ? b.z0 - 0.3 : b.z1 + 0.3) : cz; cyls.push({ x: sx, y: b.h - 1.2, z: sz2, sx: 0.8, sy: 0.08, sz: 0.8, rx: nx ? 0 : 1.2, rz: nx ? 1.2 : 0, color: '#e9ecef' }); }
      // Solardach
      if (b.roof && hr(b, 72) < 0.22) { const rh = Math.min(w, d) * 0.3; for (let k = -1; k <= 1; k++) props.push({ x: cx + (nz ? k * 1.4 : -nx * d * 0.12), y: b.h + rh * 0.42, z: cz + (nx ? k * 1.4 : -nz * d * 0.12), sx: nz ? 1.25 : 1.9, sy: 0.06, sz: nz ? 1.9 : 1.25, rx: nz ? -nz * 0.5 : 0, rz: nx ? nx * 0.5 : 0, color: '#1d2f5a' }); }
      if (b.modern) roofFlat(b, w, d, cx, cz, b.h + 0.25);
      // Gartenzaun hinten und an den Seiten
      if (b.lot && hr(b, 73) < 0.4) {
        const L = b.lot, back = nx ? (nx > 0 ? L.x0 + 0.4 : L.x1 - 0.4) : (nz > 0 ? L.z0 + 0.4 : L.z1 - 0.4), col = hpick(b, 74, ['#ffffff', '#c8a97e', '#8d99ae']);
        const rail = (x0, z0, x1, z1) => { const len = Math.hypot(x1 - x0, z1 - z0); if (len < 1) return; const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
          if (!freeGround(mx, mz)) return;
          for (const y of [0.35, 0.85]) props.push({ x: mx, y, z: mz, sx: alongX ? len : 0.06, sy: 0.08, sz: alongX ? 0.06 : len, color: col });
          for (let t = 0; t <= len; t += 1.6) props.push({ x: x0 + (x1 - x0) * t / len, y: 0, z: z0 + (z1 - z0) * t / len, sx: 0.1, sy: 1.05, sz: 0.1, color: col }); };
        if (nx) rail(back, L.z0 + 0.4, back, L.z1 - 0.4); else rail(L.x0 + 0.4, back, L.x1 - 0.4, back);
      }
      // Gartenmöbel am Pool / im Garten: Liegen, Sonnenschirm, Grill
      const pool = W.pools.find((q) => q.x0 < b.x1 + 8 && q.x1 > b.x0 - 8 && q.z0 < b.z1 + 8 && q.z1 > b.z0 - 8);
      if (pool) {
        const px = pool.x1 + 1.2, pz = (pool.z0 + pool.z1) / 2;
        for (const o of [-1.1, 1.1]) if (freeGround(px, pz + o)) { props.push({ x: px, y: 0.25, z: pz + o, sx: 0.8, sy: 0.12, sz: 0.7, color: '#ffffff' }); props.push({ x: px + 0.55, y: 0.25, z: pz + o, sx: 0.4, sy: 0.4, sz: 0.7, rz: 0.6, color: '#ffffff' }); }
        if (freeGround(px + 1.2, pz)) { cyls.push({ x: px + 1.2, y: 0, z: pz, sx: 0.06, sy: 2.3, sz: 0.06, color: '#ffffff' }); cyls.push({ x: px + 1.2, y: 2.2, z: pz, sx: 2.4, sy: 0.15, sz: 2.4, color: hpick(b, 75, ['#e63946', '#2a9d8f', '#ffb703', '#ffffff']) }); }
      } else if (b.lot && hr(b, 76) < 0.4) {
        const gx = cx - nx * (w / 2 + 2.2), gz = cz - nz * (d / 2 + 2.2);
        if (freeGround(gx, gz)) { props.push({ x: gx, y: 0, z: gz, sx: 0.8, sy: 0.9, sz: 0.5, color: '#2b2b2b' }); cyls.push({ x: gx + 1.6, y: 0.7, z: gz, sx: 1.6, sy: 0.05, sz: 1.6, color: '#8b5a2b' }); cyls.push({ x: gx + 1.6, y: 0, z: gz, sx: 0.1, sy: 0.7, sz: 0.1, color: '#5a3a1e' }); }
      }
      continue;
    }
    // ---- Stadtgebäude ----
    const [nx, nz] = b.kind === 'hotel' ? [b.x0 > 290 ? 1 : -1, 0] : b.kind === 'deco' && b.x0 > 250 ? [Math.abs(b.x1 - 365) < Math.abs(b.x0 - 331) ? 1 : -1, 0] : frontOf(b);
    const fx = nx ? (nx > 0 ? b.x1 : b.x0) : cx, fz = nz ? (nz > 0 ? b.z1 : b.z0) : cz, FL = nz ? w : d;
    b.entry = { x: nz ? cx : fx, z: nz ? fz : cz, nx, nz };   // Eingang für begehbare Gebäude (homes.js)
    const top = b.kind === 'tower' ? b.h + 0.6 : b.kind === 'hotel' ? b.h + 1.2 : b.kind === 'deco' ? b.h + 0.9 : b.h + 0.8;
    if (b.kind !== 'tower') roofFlat(b, w, d, cx, cz, top);
    const doorNear = W.keepNear(nz ? cx : fx + nx * 2, nz ? fz + nz * 2 : cz, 7);
    b.entry.drawn = !doorNear;
    const P = (o, y, out, sxA, sy, sOut, color, extra = {}) => props.push({ x: (nz ? fx + o : fx) + nx * out, y, z: (nz ? fz : fz + o) + nz * out, sx: nz ? sxA : sOut, sy, sz: nz ? sOut : sxA, color, ...extra });
    // Eingang: Vordach, Glastür, Hausnummer
    if (!doorNear) {
    P(0, 0, 0.1, 2.2, 2.6, 0.1, '#1e2a36'); if ([-1.4, 1.4].every((o) => freeGround((nz ? fx + o : fx) + nx * 1.7, (nz ? fz : fz + o) + nz * 1.7))) { P(0, 2.65, 0.9, 3.2, 0.14, 1.8, hpick(b, 80, ['#e9ecef', '#2b2d42', '#c0c6cc', b.color]));
    for (const o of [-1.4, 1.4]) P(o, 0, 1.7, 0.1, 2.65, 0.1, '#9aa1a8'); }
    P(1.7, 2.3, 0.12, 0.5, 0.3, 0.04, '#ffffff');
    }
    // Pflanzkübel links und rechts vom Eingang
    for (const o of [-2.3, 2.3]) { const x = (nz ? fx + o : fx) + nx * 0.7, z = (nz ? fz : fz + o) + nz * 0.7; if (freeGround(x, z)) { props.push({ x, y: 0, z, sx: 0.8, sy: 0.6, sz: 0.8, color: '#6c757d' }); cyls.push({ x, y: 0.6, z, sx: 0.75, sy: 0.6, sz: 0.75, color: '#3e7f39' }); } }
    // Geschossgesimse (horizontale Bänder) bei Türmen und Hotels
    if ((b.kind === 'tower' || b.kind === 'hotel') && hr(b, 81) < 0.5) for (let y = 4.6; y < b.h - 3; y += hr(b, 82) < 0.5 ? 7 : 10.5) props.push({ x: cx, y, z: cz, sx: w + 0.18, sy: 0.22, sz: d + 0.18, color: hpick(b, 83, ['#e9ecef', '#d6c7a8', '#9aa3a8']) });
    // Wasserturm / Antennen / Hubschrauberlandeplatz auf Türmen
    if (b.kind === 'tower') {
      const T = b.topY || top, tw = b.topW || w, td = b.topD || d;
      if (tw > 6 && td > 6 && hr(b, 84) < 0.35 && b.h < 80) { const tx = cx + tw * 0.28, tz = cz - td * 0.28; for (const [ox, oz] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) props.push({ x: tx + ox, y: T, z: tz + oz, sx: 0.12, sy: 2.2, sz: 0.12, color: '#5a3a1e' }); cyls.push({ x: tx, y: T + 2.2, z: tz, sx: 2.2, sy: 2.6, sz: 2.2, color: '#8b5a2b' }); cyls.push({ x: tx, y: T + 4.8, z: tz, sx: 2.3, sy: 0.5, sz: 2.3, color: '#5a3a1e' }); }
      for (let k = 0; k < 2; k++) if (hr(b, 86 + k) < 0.5) { const ax = cx - tw * 0.32 + k * tw * 0.64, az = cz + td * 0.32; cyls.push({ x: ax, y: T, z: az, sx: 0.12, sy: 4 + hr(b, 88) * 5, sz: 0.12, color: '#c0c4c8' }); lampHeads.push({ x: ax, y: T + 4 + hr(b, 88) * 5, z: az, sx: 0.25, sy: 0.25, sz: 0.25, color: '#ff3b30' }); }
    }
    // Hotels: Fahnen und Liegen auf dem Dach
    if (b.kind === 'hotel') {
      for (let k = 0; k < 3; k++) { const o = -2.5 + k * 2.5, x = (nz ? fx + o : fx) + nx * 2.4, z = (nz ? fz : fz + o) + nz * 2.4; if (!freeGround(x, z)) continue; cyls.push({ x, y: 0, z, sx: 0.08, sy: 7, sz: 0.08, color: '#e9ecef' }); props.push({ x: x + (nz ? 0.6 : 0), y: 6.0, z: z + (nx ? 0.6 : 0), sx: nz ? 1.2 : 0.04, sy: 0.8, sz: nz ? 0.04 : 1.2, color: ['#e63946', '#1d3557', '#2a9d8f'][k] }); }
      if (hr(b, 90) < 0.5) { for (let k = 0; k < 4; k++) props.push({ x: cx - w * 0.2 + k * w * 0.13, y: top, z: cz + d * 0.3, sx: 0.7, sy: 0.15, sz: 1.6, color: '#ffffff' }); }
    }
    // Art déco: runde Ecken, Bullaugen, Straßencafé
    if (b.kind === 'deco') {
      if (b.x0 > 250 && hr(b, 91) < 0.5) for (const o of [-FL / 2, FL / 2]) { const x = nz ? fx + o : fx, z = nz ? fz : fz + o; cyls.push({ x, y: 0, z, sx: 1.4, sy: b.h + 0.6, sz: 1.4, color: b.color }); }
      if (b.x0 > 250 && hr(b, 92) < 0.5) for (let k = 0; k < 3; k++) { const o = (k - 1) * FL * 0.22, y = b.h * 0.62, x = (nz ? fx + o : fx) + nx * 0.05, z = (nz ? fz : fz + o) + nz * 0.05; cyls.push({ x, y, z, sx: 0.9, sy: 0.1, sz: 0.9, rx: nz ? Math.PI / 2 : 0, rz: nx ? Math.PI / 2 : 0, color: '#1e2a36' }); cyls.push({ x: x + nx * 0.02, y: y - 0.06, z: z + nz * 0.02, sx: 1.1, sy: 0.08, sz: 1.1, rx: nz ? Math.PI / 2 : 0, rz: nx ? Math.PI / 2 : 0, color: '#ffffff' }); }
      if (b.x0 > 250 && hr(b, 93) < 0.6) for (let k = 0; k < 2; k++) {
        const o = (k ? 1 : -1) * FL * 0.25, x = (nz ? fx + o : fx) + nx * 2.0, z = (nz ? fz : fz + o) + nz * 2.0;
        if (!freeGround(x, z)) continue;
        cyls.push({ x, y: 0, z, sx: 0.05, sy: 0.75, sz: 0.05, color: '#333' }); cyls.push({ x, y: 0.75, z, sx: 0.8, sy: 0.04, sz: 0.8, color: '#f1faee' });
        for (const s2 of [-0.65, 0.65]) props.push({ x: x + (nz ? s2 : 0), y: 0, z: z + (nx ? s2 : 0), sx: 0.4, sy: 0.85, sz: 0.4, color: hpick(b, 94, ['#e63946', '#2a9d8f', '#ffb703']) });
        cyls.push({ x, y: 0.75, z, sx: 0.05, sy: 1.6, sz: 0.05, color: '#ddd' }); cyls.push({ x, y: 2.3, z, sx: 2.2, sy: 0.12, sz: 2.2, color: hpick(b, 95, ['#ff70a6', '#ffffff', '#2a9d8f', '#ffd166']) });
      }
      // Gewerbe (Hialeah): Rolltore, Laderampe, Feuerleiter, Firmenschild
      if (b.x0 < -320) {
        for (let k = 0; k < 2; k++) { const o = (k ? 1 : -1) * FL * 0.28; P(o, 0, 0.05, 3.0, 3.2, 0.08, '#b8bec4'); for (let y = 0.4; y < 3.2; y += 0.4) P(o, y, 0.1, 3.0, 0.04, 0.04, '#8d949b'); }
        P(0, 3.5, 0.08, Math.min(FL * 0.6, 8), 0.9, 0.1, hpick(b, 96, ['#e63946', '#1d3557', '#2a9d8f', '#ff8a00', '#6a4c93']));
        const sx2 = nz ? b.x1 + 0.4 : cx, sz2 = nx ? b.z1 + 0.4 : cz;
        for (let y = 2.5; y < b.h; y += 3) { props.push({ x: sx2, y, z: sz2, sx: nz ? 0.8 : 1.8, sy: 0.08, sz: nz ? 1.8 : 0.8, color: '#3d4247' }); props.push({ x: sx2, y: y + 0.9, z: sz2, sx: nz ? 0.06 : 1.8, sy: 0.06, sz: nz ? 1.8 : 0.06, color: '#3d4247' }); }
      }
    }
  }
  // Geparkte Autos (statisch) und Plätze mit Brunnen
  const parked = [];
  const CARC = ['#e63946', '#f1faee', '#1d3557', '#c0c0c0', '#222222', '#ffd166', '#2a9d8f', '#8338ec', '#f4a261'];
  for (const p of W.parking) {
    const alongX = p.x1 - p.x0 >= p.z1 - p.z0;
    const L = alongX ? p.x1 - p.x0 : p.z1 - p.z0;
    for (const row of [0, 1]) for (let s = 1 + 1.4; s < L - 1; s += 2.8) {
      if (rng() < 0.45) continue;
      const col = pick(CARC);
      const x = alongX ? p.x0 + s : (row ? p.x1 - 3.1 : p.x0 + 3.1), z = alongX ? (row ? p.z1 - 3.1 : p.z0 + 3.1) : p.z0 + s;
      const lx = alongX ? 1.8 : 4.2, lz = alongX ? 4.2 : 1.8;
      { const hh = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;
        parked.push({ x, z, ry: alongX ? (row ? Math.PI : 0) : (row ? -Math.PI / 2 : Math.PI / 2), type: hh < 0.45 ? 'sedan' : hh < 0.7 ? 'compact' : hh < 0.88 ? 'suv' : 'pickup', col }); }
      parked[parked.length - 1].box = W.addBox(x - lx / 2, x + lx / 2, z - lz / 2, z + lz / 2, 1.6);
    }
  }
  { // Geparkte Autos als echte Modelle (instanziert, Farbe pro Instanz)
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(0.9, 0.9, 0.9), up = new THREE.Vector3(0, 1, 0), cc = new THREE.Color();
    const bmat = G.carMat(), lmat = new THREE.MeshBasicMaterial({ vertexColors: true });
    for (const type of ['sedan', 'compact', 'suv', 'pickup']) {
      const list = parked.filter((c) => c.type === type); if (!list.length) continue;
      const geos = G.vehicleGeo(type, '#ffffff');
      const bm = new THREE.InstancedMesh(geos.body, bmat, list.length), lm = new THREE.InstancedMesh(geos.lights, lmat, list.length);
      list.forEach((c, i) => { c.bm = bm; c.lm = lm; c.i = i; q.setFromAxisAngle(up, c.ry); m4.compose(new THREE.Vector3(c.x, 0, c.z), q, sc); bm.setMatrixAt(i, m4); lm.setMatrixAt(i, m4); bm.setColorAt(i, cc.set(c.col)); });
      bm.castShadow = true; bm.receiveShadow = true; scene.add(bm, lm);
    }
  }
  for (const p of W.plazas) {
    const cx = (p.x0 + p.x1) / 2, cz = (p.z0 + p.z1) / 2;
    props.push({ x: cx, y: 0, z: cz, sx: 5, sy: 0.6, sz: 5, color: '#e6e1d6' }, { x: cx, y: 0.3, z: cz, sx: 4.3, sy: 0.32, sz: 4.3, color: '#4fc3e8' }, { x: cx, y: 0, z: cz, sx: 0.6, sy: 2.2, sz: 0.6, color: '#e6e1d6' }, { x: cx, y: 2.2, z: cz, sx: 1.6, sy: 0.25, sz: 1.6, color: '#e6e1d6' });
    W.addBox(cx - 2.5, cx + 2.5, cz - 2.5, cz + 2.5, 1);
    for (const [ox, oz] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) {
      const bx = cx + ox, bz = cz + oz, vx = ox !== 0;
      props.push({ x: bx, y: 0.42, z: bz, sx: vx ? 0.6 : 2.2, sy: 0.1, sz: vx ? 2.2 : 0.6, color: '#8b5a2b' }, { x: bx, y: 0, z: bz, sx: vx ? 0.5 : 2, sy: 0.42, sz: vx ? 2 : 0.5, color: '#555b61' });
    }
  }
  const bgeo = unitBox.clone();
  bgeo.setAttribute('aStyle', new THREE.InstancedBufferAttribute(Float32Array.from(bl.map((q) => q.st || 0)), 1));
  const bmesh = instanced(bgeo, bmat, bl, { cast: true, receive: true });
  scene.add(bmesh);
  const roofGeo = new THREE.ConeGeometry(0.7071, 1, 4); roofGeo.rotateY(Math.PI / 4); roofGeo.translate(0, 0.5, 0);
  scene.add(instanced(roofGeo, new THREE.MeshLambertMaterial({ flatShading: true }), roofs));
  scene.add(instanced(gableGeo(), new THREE.MeshLambertMaterial({ flatShading: true, side: THREE.DoubleSide }), gables));

  // Brücken: Fahrbahnplatte, Geländer, Pfeiler
  for (const r of W.bridges) {
    const len = r.a1 - r.a0, c = (r.a0 + r.a1) / 2;
    props.push({ x: c, y: -0.7, z: r.c, sx: len, sy: 0.68, sz: 12.4, color: '#8d8f93' });
    let wa = null, wb = null;
    for (let s = r.a0; s <= r.a1; s += 1) if (W.isWater(W.baseGrid[Math.floor(s - WX0) + Math.floor(r.c - WZ0) * WW])) { if (wa === null) wa = s; wb = s; }
    if (wa === null || r.name === 'Tamiami Trail') continue;
    wa -= 3; wb += 3;
    for (const side of [-1, 1]) {
      props.push({ x: (wa + wb) / 2, y: 0, z: r.c + side * 6.3, sx: wb - wa, sy: 1.0, sz: 0.35, color: '#e4e2dc' });
      W.addBox(wa, wb, r.c + side * 6.3 - 0.2, r.c + side * 6.3 + 0.2, 1.4);
    }
    for (let s = wa + 6; s < wb; s += 14) props.push({ x: s, y: -4, z: r.c, sx: 1.5, sy: 3.4, sz: 10, color: '#a7a9ad' });
  }
  // Stege
  for (const d of W.docks) {
    props.push({ x: (d.x0 + d.x1) / 2, y: 0.05, z: (d.z0 + d.z1) / 2, sx: d.x1 - d.x0, sy: 0.25, sz: d.z1 - d.z0, color: '#9b7650' });
    const long = d.x1 - d.x0 > d.z1 - d.z0;
    for (let s = 0; s <= 1.001; s += 0.25) {
      const px = long ? d.x0 + s * (d.x1 - d.x0) : d.x0, pz = long ? d.z0 : d.z0 + s * (d.z1 - d.z0);
      const qx = long ? px : d.x1, qz = long ? d.z1 : pz;
      props.push({ x: px, y: -1, z: pz, sx: 0.3, sy: 1.6, sz: 0.3, color: '#6b4f33' }, { x: qx, y: -1, z: qz, sx: 0.3, sy: 1.6, sz: 0.3, color: '#6b4f33' });
    }
  }
  // Rettungsschwimmer-Türme
  const towerCols = ['#ff6fa5', '#ffd23f', '#38c9e0', '#ff8a3d', '#8be36b', '#c78bff'];
  for (let z = -330, k = 0; z <= 330; z += 110, k++) {
    let x = 404; while (W.terrainAt(x, z) !== T.SAND && x < 425) x++;
    x += 6;
    if (W.terrainAt(x, z) !== T.SAND) continue;
    for (const [ox, oz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) props.push({ x: x + ox * 1.2, y: 0, z: z + oz * 1.2, sx: 0.18, sy: 2.4, sz: 0.18, color: '#f0f0f0' });
    props.push({ x, y: 2.3, z, sx: 3.2, sy: 0.2, sz: 3.2, color: '#f0f0f0' });
    props.push({ x, y: 2.5, z, sx: 2.4, sy: 1.8, sz: 2.2, color: towerCols[k % towerCols.length] });
    props.push({ x: x + 0.2, y: 3.0, z, sx: 0.1, sy: 0.7, sz: 1.6, color: '#1e2f3c' });
    props.push({ x, y: 4.3, z, sx: 3.0, sy: 0.25, sz: 2.8, color: '#ffffff' });
    props.push({ x: x - 3, y: 1.0, z, sx: 3.6, sy: 0.12, sz: 1.0, color: '#d8d8d8', rz: 0.6 });
    W.addBox(x - 1.6, x + 1.6, z - 1.6, z + 1.6, 4.5);
  }
  // Straßenlaternen entlang aller Kanten (auch in Kurven), Ausleger zur Fahrbahn
  for (const e of W.edges) {
    if (e.ring) continue;
    let side = 1;
    for (let s0 = 12; s0 < e.len - 8; s0 += 32) {
      side = -side;
      const p = W.pointAlong(e.pts, s0), nx = -p.dz * side, nz = p.dx * side, o = e.half + 1.6;
      const x = p.x + nx * o, z = p.z + nz * o;
      const t = W.terrainAt(x, z); if (t !== T.URBAN && t !== T.GRASS) continue;
      if (W.keepNear(x, z, 2.5)) continue;
      if (W.onRoad(x, z, 0.6)) continue;
      if (W.pointInBuilding(x, 1, z) || W.buildings.some((q) => x > q.x0 - 0.8 && x < q.x1 + 0.8 && z > q.z0 - 0.8 && z < q.z1 + 0.8)) continue;
      const ry = Math.atan2(nz, -nx);
      props.push({ x, y: 0, z, sx: 0.18, sy: 6.5, sz: 0.18, color: '#5c636b' });
      props.push({ x: x - nx * 0.8, y: 6.4, z: z - nz * 0.8, sx: 1.6, sy: 0.12, sz: 0.12, ry, color: '#5c636b' });
      lampHeads.push({ x: x - nx * 1.5, y: 6.15, z: z - nz * 1.5, sx: 0.7, sy: 0.22, sz: 0.5, ry, color: '#ffe7a8' });
      W.addCirc(x, z, 0.25, 7);
    }
  }
  out.roads = buildRoads(scene, props, lampHeads);
  // Aufräumen: kleine Bodenobjekte nicht in Pools oder mitten auf der Fahrbahn
  { const inPool = (x, z) => W.pools.some((q) => x > q.x0 - 0.2 && x < q.x1 + 0.2 && z > q.z0 - 0.2 && z < q.z1 + 0.2);
    for (let k = props.length - 1; k >= 0; k--) { const q = props[k]; if (q.y < 0 || q.y > 0.2 || Math.max(q.sx, q.sz) > 3.5) continue; if (inPool(q.x, q.z) || W.onRoad(q.x, q.z, -0.4)) props.splice(k, 1); } }
  // Ranger-Station Details
  props.push({ x: W.RANGER.x, y: 0, z: W.RANGER.z + 5.5, sx: 12, sy: 0.3, sz: 3, color: '#7a5a3a' });
  props.push({ x: W.RANGER.x + 10, y: 0, z: W.RANGER.z + 8, sx: 0.2, sy: 2.4, sz: 0.2, color: '#5a4026' });
  props.push({ x: W.RANGER.x + 10, y: 2.0, z: W.RANGER.z + 8, sx: 0.2, sy: 1.0, sz: 2.6, color: '#3d6b35' });

  // Strandschirme & Liegen
  const umb = [], umbCols = ['#ff4f6d', '#ffd23f', '#2fb4e8', '#ffffff', '#ff8a3d', '#9b6bff'];
  for (let k = 0; k < 70; k++) {
    const z = rand(-380, 380), x = rand(402, 426);
    if (W.terrainAt(x, z) !== T.SAND || W.terrainAt(x + 4, z) !== T.SAND) continue;
    props.push({ x, y: 0, z, sx: 0.08, sy: 2.4, sz: 0.08, color: '#eeeeee' });
    umb.push({ x, y: 2.1, z, s: 1, color: pick(umbCols) });
    props.push({ x: x + 1.6, y: 0.25, z: z + 0.4, sx: 0.7, sy: 0.12, sz: 1.9, color: '#ffffff' });
  }
  const umbGeo = new THREE.ConeGeometry(1.5, 0.6, 8); umbGeo.translate(0, 0.3, 0);
  scene.add(instanced(umbGeo, new THREE.MeshLambertMaterial({ flatShading: true }), umb));

  // Leuchtturm
  const lh = new THREE.Group();
  lh.add(new THREE.Mesh(G.merge([
    G.cyl(1.7, 2.6, 26, 12, 0, 13, 0, '#f4f4f0'), G.cyl(1.75, 1.95, 3, 12, 0, 20, 0, '#c8362e'),
    G.cyl(2.4, 2.4, 0.4, 12, 0, 26.2, 0, '#2b2b2b'), G.cyl(1.2, 1.2, 2.2, 10, 0, 27.5, 0, '#cfe8ff'),
    G.cyl(0.2, 1.5, 1.4, 10, 0, 29.3, 0, '#c8362e'),
  ]), lambertVC()));
  lh.children[0].castShadow = true;
  const beamGeo = new THREE.ConeGeometry(6, 70, 16, 1, true); beamGeo.rotateZ(Math.PI / 2); beamGeo.translate(35, 0, 0);
  const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0xfff3c0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  beam.position.y = 27.5; lh.add(beam);
  lh.position.set(W.LIGHTHOUSE.x, 0, W.LIGHTHOUSE.z);
  scene.add(lh); out.beam = beam;

  // ---------------- Vegetation ----------------
  const palmsT = [], palmsC = [], trees = [], trunks = [], cypress = [], grass = [], lilies = [], shrubs = [];
  const inR = (list, x, z, m) => list.some((q) => x > q.x0 - m && x < q.x1 + m && z > q.z0 - m && z < q.z1 + m);
  let allowPlaza = false;
  const okLand = (x, z, r = 1.2) => {
    if (W.keepNear(x, z, 3)) return false;   // Missionspunkte frei halten
    if (inR(W.pools, x, z, r + 0.4) || inR(W.parking, x, z, r) || inR(W.docks, x, z, r) || (!allowPlaza && inR(W.plazas, x, z, r))) return false;   // nicht in Pools, Parkplätze, Stege
    const t = W.terrainAt(x, z);
    if (!(t === T.GRASS || t === T.SAND || t === T.URBAN || t === T.HAMMOCK)) return false;
    if (W.onRoad(x, z, r + 0.3)) return false;
    let free = true;
    W.nearObstacles(x, z, r, (o) => { if (!free) return; if (o.b) { if (x > o.x0 - r && x < o.x1 + r && z > o.z0 - r && z < o.z1 + r) free = false; } else if (Math.hypot(x - o.x, z - o.z) < o.r + r) free = false; });
    return free;
  };
  const addPalm = (x, z, h = rand(7, 12)) => {
    if (!okLand(x, z, 1.0)) return;
    const lean = rand(-0.12, 0.12), lz = rand(-0.12, 0.12);
    palmsT.push({ x, y: 0, z, sx: 1, sy: h, sz: 1, rx: lz, rz: lean, color: '#9c8563' });
    palmsC.push({ x: x - Math.sin(lean) * h, y: h * Math.cos(lean) * Math.cos(lz), z: z + Math.sin(lz) * h, s: rand(0.85, 1.15), ry: rand(0, 6.28), color: '#ffffff' });
    W.addCirc(x, z, 0.35, h);
  };
  const addTree = (x, z, s = rand(1.8, 3.2), col = pick(['#3f7d34', '#4b8a3a', '#356b2e', '#5a9440'])) => {
    if (!okLand(x, z, 1.0)) return;
    trunks.push({ x, y: 0, z, sx: 0.4, sy: s * 1.1, sz: 0.4, color: '#5b4632' });
    trees.push({ x, y: s * 1.4, z, sx: s, sy: s * 0.8, sz: s, ry: rand(0, 6), color: col });
    W.addCirc(x, z, 0.45, 6);
  };
  // Ocean Drive / Lummus Park
  for (let z = -385; z < 385; z += rand(7, 12)) addPalm(rand(384, 395), z);
  for (let z = -385; z < 385; z += rand(14, 22)) addPalm(rand(397, 402), z, rand(6, 9));
  // Alleen und Straßenbäume entlang der Kanten
  const along = (e, step, fn) => { for (let s0 = 10; s0 < e.len - 10; s0 += step()) { const p = W.pointAlong(e.pts, s0), side = rng() < 0.5 ? 1 : -1, o = e.half + 1.8; fn(p.x - p.dz * side * o, p.z + p.dx * side * o); } };
  for (const e of W.edges) {
    if (e.bridge) continue;
    const mx = (e.a.x + e.b.x) / 2, mz = (e.a.z + e.b.z) / 2;
    const isl = mx > 250, blvd = e.name === 'Biscayne Blvd', dixie = e.name === 'Dixie Highway';
    if (e.ring) continue;
    if (isl || blvd || dixie) { along(e, () => rand(13, 19), (x, z) => addPalm(x, z)); continue; }
    along(e, () => rand(18, 30), (x, z) => { if (W.districtAt(x, z) === 'Downtown Nice City' && rng() < 0.5) return; rng() < 0.55 ? addPalm(x, z, rand(6, 9)) : addTree(x, z, rand(1.5, 2.2)); });
  }
  for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; addPalm(W.RBT.x + Math.cos(a) * 4.2, W.RBT.z + Math.sin(a) * 4.2, rand(6, 8)); }
  allowPlaza = true; for (const p of W.plazas) for (const [fx, fz] of [[0.15, 0.15], [0.85, 0.15], [0.15, 0.85], [0.85, 0.85]]) addPalm(p.x0 + (p.x1 - p.x0) * fx, p.z0 + (p.z1 - p.z0) * fz); allowPlaza = false;
  // Parks, Vororte, Inseln
  for (const p of W.parks) for (let k = 0; k < 14; k++) {
    const x = rand(p.x0 + 2, p.x1 - 2), z = rand(p.z0 + 2, p.z1 - 2);
    rng() < 0.6 ? addPalm(x, z) : addTree(x, z);
  }
  for (const b of W.blocks) if (b.district === 'suburb') for (let k = 0; k < 16; k++) {
    const x = rand(b.x0 + 1.5, b.x1 - 1.5), z = rand(b.z0 + 1.5, b.z1 - 1.5);
    const r = rng();
    if (r < 0.45) addPalm(x, z, rand(6, 10)); else if (r < 0.75) addTree(x, z, rand(1.6, 2.6));
    else if (okLand(x, z, 0.8)) shrubs.push({ x, y: 0.5, z, s: rand(0.7, 1.2), color: pick(['#3e7f39', '#4f9a45', '#d94a7a', '#e85b9a']) });
  }
  for (let k = 0; k < 18; k++) { const a = rand(0, 6.28), r = rand(10, 22); addPalm(W.STAR.x + Math.cos(a) * r, W.STAR.z + Math.sin(a) * r); }
  for (let k = 0; k < 10; k++) { const a = rand(0, 6.28), r = rand(12, 26); addPalm(W.RANGER.x + Math.cos(a) * r, W.RANGER.z + Math.sin(a) * r, rand(5, 8)); }
  // Inselufer & südliche Bucht: Mangroven
  for (let k = 0; k < 2600; k++) {
    const x = rand(140, 262), z = rand(-395, 395);
    const t = W.terrainAt(x, z); if (t !== T.DEEP) continue;
    let near = false; for (const [ox, oz] of [[2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]]) if (W.walkable(W.terrainAt(x + ox, z + oz))) near = true;
    if (!near || (x < 180 && z < 220) || W.terrainAt(x, z + 9) === T.ROAD || W.terrainAt(x, z - 9) === T.ROAD) continue;
    shrubs.push({ x, y: 0.3, z, sx: rand(1.6, 2.6), sy: rand(1.0, 1.6), sz: rand(1.6, 2.6), color: pick(['#2f5f2a', '#36682e', '#2a5426']) });
  }
  // Everglades
  for (let k = 0; k < 26000; k++) {
    const x = rand(-598, -300), z = rand(-398, 398);
    const t = W.terrainAt(x, z);
    if (t === T.ROAD || Math.abs(z) < 9) continue;
    if (t === T.HAMMOCK) { if (rng() < 0.12) addTree(x, z, rand(2, 3.6), pick(['#2f6428', '#3c7631', '#466f2c'])); else if (rng() < 0.05) addPalm(x, z, rand(5, 9)); }
    else if (t === T.MARSH) { if (grass.length < 9000) grass.push({ x, y: -0.1, z, sx: rand(0.7, 1.3), sy: rand(0.8, 1.6), sz: rand(0.7, 1.3), ry: rand(0, 6), color: pick(['#a7a85a', '#b9b464', '#8e9a4c', '#c2b46a']) }); }
    else if (t === T.SHALLOW) {
      const r = rng();
      if (r < 0.03) { const h = rand(9, 16); cypress.push({ x, y: -0.3, z, sx: h * 0.18, sy: h, sz: h * 0.18, color: pick(['#5f8a3a', '#6e9a45', '#557d33']) }); trunks.push({ x, y: -0.3, z, sx: 0.5, sy: h * 0.45, sz: 0.5, color: '#7a6350' }); }
      else if (r < 0.09 && lilies.length < 1800) lilies.push({ x, y: -0.32, z, sx: rand(0.6, 1.1), sy: 1, sz: rand(0.6, 1.1), ry: rand(0, 6), color: pick(['#4f8f3a', '#5ea245', '#3f7a33']) });
      else if (r < 0.12 && grass.length < 9000) grass.push({ x, y: -0.4, z, sx: 0.8, sy: rand(0.8, 1.3), sz: 0.8, ry: rand(0, 6), color: '#9fa35a' });
    }
  }
  const trunkGeo = new THREE.CylinderGeometry(0.13, 0.24, 1, 6); trunkGeo.translate(0, 0.5, 0);
  scene.add(instanced(trunkGeo, new THREE.MeshLambertMaterial(), palmsT));
  const crownMat = lambertVC({ side: THREE.DoubleSide });
  crownMat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = shared.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float ph = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.23;
          float sw = length(position.xz);
          transformed.y += sin(uTime * 2.1 + ph + sw * 0.8) * 0.07 * sw;
          transformed.xz += vec2(sin(uTime * 0.9 + ph), cos(uTime * 0.7 + ph)) * 0.05 * sw;
        #endif`);
  };
  scene.add(instanced(G.palmCrownGeo(), crownMat, palmsC));
  const tGeo = new THREE.CylinderGeometry(0.5, 0.7, 1, 5); tGeo.translate(0, 0.5, 0);
  scene.add(instanced(tGeo, new THREE.MeshLambertMaterial(), trunks));
  scene.add(instanced(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ flatShading: true }), trees));
  scene.add(instanced(new THREE.IcosahedronGeometry(0.9, 0), new THREE.MeshLambertMaterial({ flatShading: true }), shrubs));
  const cyGeo = new THREE.ConeGeometry(1, 1, 6); cyGeo.translate(0, 0.55, 0);
  scene.add(instanced(cyGeo, new THREE.MeshLambertMaterial({ flatShading: true }), cypress));
  const grGeo = G.grassTuftGeo();
  scene.add(instanced(grGeo, lambertVC({ side: THREE.DoubleSide }), grass, { cast: false }));
  const lilyGeo = new THREE.CircleGeometry(0.5, 6); lilyGeo.rotateX(-Math.PI / 2);
  scene.add(instanced(lilyGeo, new THREE.MeshLambertMaterial(), lilies, { cast: false }));

  // ---------- Missionsorte ----------
  addMissionProps(scene, props);

  // Props, Neon, Lampen
  scene.add(instanced(unitBox, new THREE.MeshLambertMaterial(), props, { cast: true, receive: true }));
  { const cg = new THREE.CylinderGeometry(0.5, 0.5, 1, 12); cg.translate(0, 0.5, 0); scene.add(instanced(cg, new THREE.MeshLambertMaterial(), cyls, { cast: true, receive: true })); }
  out.neon = instanced(unitBox, new THREE.MeshBasicMaterial({ color: 0xffffff }), neon, { cast: false });
  scene.add(out.neon);
  out.lamps = instanced(unitBox, new THREE.MeshBasicMaterial({ color: 0xffffff }), lampHeads, { cast: false });
  out.lampList = lampHeads;
  scene.add(out.lamps);

  // Flamingos & Reiher (statisch, ein Mesh)
  const birds = [];
  let fl = 0;
  for (let k = 0; k < 4000 && fl < 16; k++) {
    const x = rand(-440, -350), z = rand(100, 220);
    if (W.terrainAt(x, z) === T.SHALLOW) { birds.push(...G.flamingoGeo(x, z, rand(0, 6.28))); fl++; }
  }
  for (let k = 0, n = 0; k < 4000 && n < 30; k++) {
    const x = rand(-595, -320), z = rand(-395, 395);
    if (W.terrainAt(x, z) === T.SHALLOW && Math.abs(z) > 12) { birds.push(...G.egretGeo(x, z, rand(0, 6.28))); n++; }
  }
  for (const b of birds) b.translate(0, -0.3, 0);
  const bm = new THREE.Mesh(G.merge(birds), lambertVC()); bm.castShadow = true; scene.add(bm);

  // Missionsmarker
  out.markers = [];
  const ringGeo = new THREE.TorusGeometry(3.2, 0.25, 6, 28); ringGeo.rotateX(Math.PI / 2);
  const beamG = new THREE.CylinderGeometry(3.0, 3.0, 40, 20, 1, true); beamG.translate(0, 20, 0);
  for (const p of W.POIS) {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffd23f }));
    const bmM = new THREE.Mesh(beamG, new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    ring.position.y = 0.25; g.add(ring, bmM);
    const t = W.terrainAt(p.x, p.z); g.position.set(p.x, W.isWater(t) ? -0.3 : 0, p.z);
    scene.add(g); out.markers.push({ poi: p, group: g, ring, beam: bmM });
  }
  out.parked = parked;
  out.deco = { palms: palmsT, trees: trunks, shrubs, props, lampHeads };
  return out;
}

// ---------- Schilder & Requisiten für Missionen ----------
export function makeSign(lines, w, h, bg, fg, border) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w);
  const c = cv.getContext('2d');
  c.fillStyle = bg; c.fillRect(0, 0, cv.width, cv.height);
  if (border) { c.strokeStyle = border; c.lineWidth = 12; c.strokeRect(6, 6, cv.width - 12, cv.height - 12); }
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  const n = lines.length;
  lines.forEach((t, i) => {
    const size = i === 0 ? cv.height * (n > 1 ? 0.42 : 0.6) : cv.height * 0.24;
    c.font = `900 ${size}px system-ui, -apple-system, sans-serif`;
    let s = size; while (c.measureText(t).width > cv.width * 0.92 && s > 8) { s -= 2; c.font = `900 ${s}px system-ui, sans-serif`; }
    c.fillText(t, cv.width / 2, cv.height * (n > 1 ? (i === 0 ? 0.36 : 0.76) : 0.52));
  });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
}

function addMissionProps(scene, props) {
  const P = (x, y, z, sx, sy, sz, color, extra) => props.push({ x, y, z, sx, sy, sz, color, ...extra });
  // Jennys Garten: Veranda, Sofa, Tisch, Flaschen, Kisten, Müll
  P(-198.6, 0, -56, 2.8, 0.35, 9, '#8a7358'); P(-196.9, 0, -56, 0.7, 0.18, 2.6, '#7a6650');
  for (const z of [-60.2, -51.8]) P(-197.4, 0.35, z, 0.15, 2.4, 0.15, '#6e5a44');
  P(-198.6, 2.7, -56, 3.0, 0.15, 9.2, '#6e5444');
  P(-194, 0, -50, 1.0, 0.5, 2.6, '#6b4f3a'); P(-193.4, 0, -50, 0.3, 1.05, 2.6, '#5e4433');
  P(-194, 0, -51.4, 1.0, 0.75, 0.25, '#5e4433'); P(-194, 0, -48.6, 1.0, 0.75, 0.25, '#5e4433');
  W.addBox(-194.6, -193.2, -51.5, -48.5, 1.1);
  P(-192.6, 0, -52.6, 0.5, 0.5, 0.5, '#4a3a2a'); P(-192.6, 0.5, -52.6, 0.32, 0.06, 0.32, '#8a8a8a');
  P(-194.5, 0.72, -59, 1.6, 0.08, 1.2, '#9c8b6e');
  for (const [dx, dz] of [[0.7, 0.5], [-0.7, 0.5], [0.7, -0.5], [-0.7, -0.5]]) P(-194.5 + dx, 0, -59 + dz, 0.08, 0.72, 0.08, '#6e5a44');
  W.addBox(-195.3, -193.7, -59.6, -58.4, 0.9);
  const bot = ['#2f6b2a', '#6b3a17', '#2f6b2a', '#c9c9c9', '#c33', '#6b3a17'];
  bot.forEach((c, i) => P(-195.1 + (i % 3) * 0.45, 0.8, -59.3 + Math.floor(i / 3) * 0.5, 0.12, c === '#c9c9c9' || c === '#c33' ? 0.22 : 0.42, 0.12, c));
  for (let k = 0; k < 7; k++) P(-196 + rand(-1, 3), 0, -63 + rand(-1, 2), 0.1, 0.12, 0.25, pick(['#c33', '#c9c9c9', '#2f6b2a']), { ry: rand(0, 3), rz: 1.57 });
  P(-191.5, 0, -62, 0.6, 0.35, 0.42, '#d9b02a'); P(-191.5, 0.35, -62, 0.6, 0.35, 0.42, '#c0392b'); P(-190.8, 0, -61.2, 0.6, 0.35, 0.42, '#d9b02a', { ry: 0.4 });
  W.addBox(-192, -190.4, -62.4, -60.8, 0.8);
  P(-203, 0, -65.5, 0.9, 0.7, 0.8, '#1d1d1d', { ry: 0.3 }); P(-204.2, 0, -65.2, 0.8, 0.6, 0.7, '#262626', { ry: -0.2 }); P(-202, 0, -66.2, 0.7, 0.5, 0.6, '#1a1a1a');
  P(-205.5, 0, -65.6, 1.2, 1.2, 0.8, '#3d6b3d');  // Mülltonne
  W.addBox(-206.2, -201.5, -66.6, -64.8, 1.2);
  P(-190.5, 0, -48, 0.9, 0.3, 0.9, '#222222');    // alter Reifen
  // Nachbarin: Zaun und Blumen
  P(-194.5, 0, -45, 11, 0.9, 0.1, '#f6f6f6'); W.addBox(-200, -189, -45.15, -44.85, 1);
  for (let x = -199.3; x < -190; x += 0.9) P(x, 0, -44.4, 0.6, 0.5, 0.5, pick(['#e84a7a', '#ffd23f', '#ff6f3d', '#c86bff', '#4f9a45']));
  // Kinder- & Familienhilfe
  const O = W.SPOTS.office, ox = (O.x0 + O.x1) / 2;
  P(ox, 0, O.z0 - 0.08, 3.2, 3.0, 0.2, '#2b4a6b'); P(ox, 3.1, O.z0 - 1.0, 5, 0.18, 2.2, '#ff8a3d');
  const s1 = makeSign(['KINDER- & FAMILIENHILFE', 'Beratung · Frühe Hilfen · kostenlos & vertraulich'], 15, 2.2, '#ffffff', '#1d3557', '#ff8a3d');
  s1.position.set(ox, 9.5, O.z0 - 0.06); s1.rotation.y = Math.PI; scene.add(s1);
  // Ricos Autohandel
  const L = W.SPOTS.dealerLot;
  P(L.x1 - 1.2, 0, -78, 0.3, 6, 0.3, '#888'); P(L.x1 - 1.2, 0, -70, 0.3, 6, 0.3, '#888');
  W.addCirc(L.x1 - 1.2, -78, 0.3, 7); W.addCirc(L.x1 - 1.2, -70, 0.3, 7);
  const s2 = makeSign(['RICOS AUTOHANDEL', 'Wir kaufen JEDES Auto · keine Fragen'], 9, 2.6, '#14102b', '#ff4fa8', '#00e5ff');
  s2.position.set(L.x1 - 1.0, 5.2, -74); s2.rotation.y = Math.PI / 2; scene.add(s2);
  const s3 = makeSign(['RICOS'], 10, 1.6, '#14102b', '#00e5ff', '#ff4fa8');
  const D = W.SPOTS.dealerShop;
  s3.position.set((D.x0 + D.x1) / 2, 4.4, D.z1 + 0.06); scene.add(s3);
  const flagCols = ['#ff4fa8', '#00e5ff', '#ffd23f', '#7ae36b'];
  for (let z = L.z0 + 1; z < L.z1; z += 1.6) P(L.x1 - 0.6, 3.6 + Math.sin(z) * 0.1, z, 0.05, 0.5, 0.6, flagCols[Math.floor(z) & 3]);
  P(L.x1 - 0.6, 4.1, (L.z0 + L.z1) / 2, 0.03, 0.03, L.z1 - L.z0, '#444');
}

// Satteldach: Prisma mit First entlang x (Grundfläche 1x1, Höhe 1)
function gableGeo() {
  const v = [
    -0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 1, 0, -0.5, 0, -0.5, 0.5, 1, 0, -0.5, 1, 0,      // Dachfläche Nord
    -0.5, 0, 0.5, -0.5, 1, 0, 0.5, 1, 0, -0.5, 0, 0.5, 0.5, 1, 0, 0.5, 0, 0.5,        // Dachfläche Süd
    -0.5, 0, -0.5, -0.5, 1, 0, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 1, 0,    // Giebel
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  return g;
}
