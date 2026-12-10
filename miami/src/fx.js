// Atmosphäre: Lichtkegel der Straßenlaternen, Möwen, Segelboote. Alles mit wenigen Draw-Calls
// (InstancedMesh / Points) und ohne Echtzeit-Lichter, damit es auf iPads flüssig bleibt.
import * as THREE from 'three';
import * as W from './world.js';

let pools = null, halos = null, gulls = null, boats = [];
const gullData = [], _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();

function radialTex(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, inner); gr.addColorStop(0.45, outer); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function initFX(scene, build) {
  // ---------- Laternen: warme Lichtflecken am Boden + Leuchthof um den Kopf ----------
  const L = build.lampList || [];
  if (L.length) {
    const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ map: radialTex('rgba(255,214,150,0.9)', 'rgba(255,190,110,0.35)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
    pools = new THREE.InstancedMesh(geo, mat, L.length);
    L.forEach((l, i) => { _m.compose(_p.set(l.x, 0.14, l.z), _q.identity(), _s.set(10, 1, 10)); pools.setMatrixAt(i, _m); });
    pools.frustumCulled = false; pools.renderOrder = 2; scene.add(pools);
    const pos = new Float32Array(L.length * 3); L.forEach((l, i) => { pos[i * 3] = l.x; pos[i * 3 + 1] = l.y + 0.1; pos[i * 3 + 2] = l.z; });
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    halos = new THREE.Points(pg, new THREE.PointsMaterial({ map: radialTex('rgba(255,240,200,1)', 'rgba(255,200,120,0.35)'), size: 3.2, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    halos.frustumCulled = false; scene.add(halos);
  }

  // ---------- Möwen über der Küste ----------
  const gg = new THREE.BufferGeometry();
  gg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.25, -0.9, 0.25, -0.1, 0, 0, -0.2, 0, 0, 0.25, 0.9, 0.25, -0.1, 0, 0, -0.2], 3));
  gg.computeVertexNormals();
  gulls = new THREE.InstancedMesh(gg, new THREE.MeshBasicMaterial({ color: 0xf4f4f4, side: THREE.DoubleSide, fog: true }), 28);
  for (let i = 0; i < 28; i++) {
    const cx = i < 18 ? 300 + Math.random() * 150 : -60 + Math.random() * 260, cz = -340 + Math.random() * 680;
    gullData.push({ cx, cz, r: 14 + Math.random() * 28, y: 16 + Math.random() * 20, ph: Math.random() * 6.28, sp: (0.18 + Math.random() * 0.15) * (Math.random() < 0.5 ? 1 : -1), fl: Math.random() * 6 });
  }
  gulls.frustumCulled = false; scene.add(gulls);

  // ---------- Segelboote auf festen Runden im tiefen Wasser ----------
  const hull = new THREE.BoxGeometry(2.0, 0.7, 6.0); hull.translate(0, 0.2, 0);
  const sail = new THREE.BufferGeometry(); sail.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.6, -1.6, 0, 7.5, -0.2, 0, 0.6, 1.8], 3)); sail.computeVertexNormals();
  const mast = new THREE.CylinderGeometry(0.06, 0.08, 7.5, 5); mast.translate(0, 4.1, -0.2);
  const hm = new THREE.MeshLambertMaterial({ color: 0xffffff }), sm = new THREE.MeshLambertMaterial({ color: 0xfff6e8, side: THREE.DoubleSide }), mm = new THREE.MeshLambertMaterial({ color: 0x8a6b4a });
  const deepAll = (cx, cz, rx, rz) => { for (let a = 0; a < 6.28; a += 0.2) { const x = cx + Math.cos(a) * rx, z = cz + Math.sin(a) * rz; if (W.terrainAt(x, z) !== W.T.DEEP) return false; for (const [ox, oz] of [[6, 0], [-6, 0], [0, 6], [0, -6]]) if (W.terrainAt(x + ox, z + oz) !== W.T.DEEP) return false; } return true; };
  const stripes = ['#e63946', '#1d3557', '#2a9d8f', '#ffb703', '#ff70a6'];
  for (let tries = 0; tries < 400 && boats.length < 6; tries++) {
    const cx = -560 + Math.random() * 1120, cz = -380 + Math.random() * 760, rx = 25 + Math.random() * 45, rz = 25 + Math.random() * 60;
    if (!deepAll(cx, cz, rx, rz) || boats.some((b) => Math.hypot(b.cx - cx, b.cz - cz) < 120)) continue;
    const g = new THREE.Group();
    const h = new THREE.Mesh(hull, hm), sl = new THREE.Mesh(sail, sm), ms = new THREE.Mesh(mast, mm);
    const st = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.18, 6.05), new THREE.MeshLambertMaterial({ color: stripes[boats.length % stripes.length] })); st.position.y = 0.45;
    g.add(h, sl, ms, st); g.castShadow = false; scene.add(g);
    boats.push({ g, cx, cz, rx, rz, ph: Math.random() * 6.28, sp: (0.025 + Math.random() * 0.02) * (Math.random() < 0.5 ? 1 : -1) });
  }
}

export function updateFX(dt, t, night, camPos) {
  if (pools) { pools.material.opacity = Math.min(1, night * 1.15) * 0.85; halos.material.opacity = Math.min(1, night * 1.2); pools.visible = halos.visible = night > 0.05; }
  // Möwen nur bei Tag und nur, wenn sie in der Nähe sein könnten
  const day = 1 - night;
  gulls.visible = day > 0.3;
  if (gulls.visible) {
    for (let i = 0; i < gullData.length; i++) {
      const g = gullData[i], a = g.ph + t * g.sp;
      const x = g.cx + Math.cos(a) * g.r, z = g.cz + Math.sin(a) * g.r, y = g.y + Math.sin(t * 0.7 + g.ph) * 1.5;
      const head = Math.atan2(-Math.sin(a) * g.sp, Math.cos(a) * g.sp);
      const flap = 0.55 + 0.45 * Math.sin(t * 9 + g.fl);
      _e.set(0, head, Math.sign(g.sp) * 0.25); _q.setFromEuler(_e);
      _m.compose(_p.set(x, y, z), _q, _s.set(1.1, flap * 1.6 + 0.2, 1.1)); gulls.setMatrixAt(i, _m);
    }
    gulls.instanceMatrix.needsUpdate = true;
  }
  for (const b of boats) {
    const a = b.ph + t * b.sp, x = b.cx + Math.cos(a) * b.rx, z = b.cz + Math.sin(a) * b.rz;
    const dx = -Math.sin(a) * b.rx * b.sp, dz = Math.cos(a) * b.rz * b.sp;
    b.g.position.set(x, -0.25 + Math.sin(t * 1.3 + b.ph) * 0.08, z);
    b.g.rotation.set(Math.sin(t * 1.1 + b.ph) * 0.04, Math.atan2(dx, dz), Math.sin(t * 0.9 + b.ph) * 0.06 + 0.08 * Math.sign(b.sp));
    b.g.visible = !camPos || Math.hypot(camPos.x - x, camPos.z - z) < 700;
  }
}
