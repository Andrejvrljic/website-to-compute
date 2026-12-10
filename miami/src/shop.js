// Läden: drei Kleidungsgeschäfte und das Autohaus „Nice City Motors“.
import * as GA from './garage.js';
import * as THREE from 'three';
import * as W from './world.js';
import * as E from './entities.js';
import * as G from './geo.js';
import * as UI from './ui.js';
import { save, addMoney, persist, missionsDone, TEACHER } from './mission.js';
import * as I from './interior.js';
import * as ST from './stores.js';
import { makeSign } from './build.js';
import { rand } from './noise.js';

let scene = null, hooks = { pause: () => {}, shopCam: () => {} };
const $ = (id) => document.getElementById(id);

// ======================= Sortiment =======================
// shops: in welchen Läden es das Teil gibt ('*' = überall)
export const CLOTHES = [
  // Oberteile
  { id: 's_pink', slot: 'shirt', name: 'Pinkes Shirt', color: '#ff5fa2', price: 0, shops: [] },
  { id: 's_tank', slot: 'shirt', name: 'Tanktop Neon', color: '#b6ff3b', price: 120, shops: ['beach'], tank: true },
  { id: 's_stripes', slot: 'shirt', name: 'Ringelshirt', color: '#ffffff', c2: '#1d3557', pattern: 'stripes', price: 150, shops: ['beach', 'havana'] },
  { id: 's_hawaii_b', slot: 'shirt', name: 'Hawaiihemd Blau', color: '#2a7fd4', pattern: 'hawaii', price: 300, shops: ['beach'] },
  { id: 's_hawaii_r', slot: 'shirt', name: 'Hawaiihemd Rot', color: '#d93a3a', pattern: 'hawaii', price: 300, shops: ['beach', 'havana'] },
  { id: 's_palms', slot: 'shirt', name: 'Palmenhemd Türkis', color: '#1fb5a5', pattern: 'palm', price: 350, shops: ['havana', 'beach'] },
  { id: 's_guaya', slot: 'shirt', name: 'Guayabera Weiß', color: '#f4efe2', pattern: 'pleats', price: 400, shops: ['havana'] },
  { id: 's_black', slot: 'shirt', name: 'Schwarzes Hemd', color: '#232323', pattern: 'pleats', price: 250, shops: ['downtown', 'havana'] },
  { id: 's_suit_m', slot: 'shirt', name: 'Sakko Mint', color: '#9fe3d8', pattern: 'suit', price: 900, shops: ['downtown'] },
  { id: 's_suit_w', slot: 'shirt', name: 'Sakko Weiß', color: '#f4f4f4', pattern: 'suit', price: 1200, shops: ['downtown'] },
  { id: 's_jersey', slot: 'shirt', name: 'Trikot Nice City FC', color: '#ff70a6', c2: '#ffffff', pattern: 'jersey', price: 220, shops: ['beach', 'downtown'] },
  { id: 's_track', slot: 'shirt', name: 'Trainingsjacke Retro', color: '#1d3557', c2: '#e63946', pattern: 'track', price: 280, shops: ['havana', 'downtown'] },
  { id: 's_leather', slot: 'shirt', name: 'Lederjacke', color: '#2b1d14', pattern: 'suit', price: 750, shops: ['downtown', 'havana'] },
  { id: 's_nc', slot: 'shirt', name: 'Hoodie „NC“', color: '#2b2d42', c2: '#ffd23f', pattern: 'logo', price: 320, shops: ['beach', 'downtown', 'havana'] },
  { id: 's_flame', slot: 'shirt', name: 'Flammenhemd', color: '#111111', c2: '#ff7b00', pattern: 'flames', price: 500, shops: ['havana', 'beach'] },
  { id: 's_gold', slot: 'shirt', name: 'Goldenes Sakko', color: '#d4a017', pattern: 'suit', price: 2500, shops: ['downtown'] },
  // Hosen
  { id: 'p_white', slot: 'pants', name: 'Weiße Hose', color: '#f2f2f2', price: 0, shops: [] },
  { id: 'p_shorts_o', slot: 'pants', name: 'Badeshorts Orange', color: '#ff8a3d', shorts: true, price: 120, shops: ['beach'] },
  { id: 'p_shorts_b', slot: 'pants', name: 'Badeshorts Blau', color: '#3a86ff', shorts: true, price: 120, shops: ['beach'] },
  { id: 'p_jeans', slot: 'pants', name: 'Jeans', color: '#3d5a80', price: 200, shops: ['downtown', 'havana'] },
  { id: 'p_khaki', slot: 'pants', name: 'Leinenhose Beige', color: '#d8c8a0', price: 250, shops: ['havana'] },
  { id: 'p_suit_m', slot: 'pants', name: 'Anzughose Mint', color: '#9fe3d8', price: 500, shops: ['downtown'] },
  { id: 'p_black', slot: 'pants', name: 'Schwarze Hose', color: '#202020', price: 300, shops: ['downtown'] },
  { id: 'p_track', slot: 'pants', name: 'Trainingshose Rot', color: '#c1121f', price: 180, shops: ['havana', 'downtown'] },
  { id: 'p_cargo', slot: 'pants', name: 'Cargohose Oliv', color: '#606c38', price: 220, shops: ['beach', 'havana'] },
  { id: 'p_pink', slot: 'pants', name: 'Pinke Hose', color: '#ff70a6', price: 260, shops: ['beach'] },
  { id: 'p_gold', slot: 'pants', name: 'Goldene Hose', color: '#d4a017', price: 1500, shops: ['downtown'] },
  // Hüte
  { id: 'h_none', slot: 'hat', name: 'Kein Hut', price: 0, shops: ['*'] },
  { id: 'h_cap', slot: 'hat', name: 'Basecap Rot', hat: 'cap', color: '#e63946', price: 100, shops: ['downtown', 'beach'] },
  { id: 'h_cap_b', slot: 'hat', name: 'Basecap Schwarz', hat: 'cap', color: '#1d1d1d', price: 100, shops: ['downtown'] },
  { id: 'h_bucket', slot: 'hat', name: 'Fischerhut', hat: 'bucket', color: '#1fb5a5', price: 120, shops: ['beach'] },
  { id: 'h_straw', slot: 'hat', name: 'Strohhut', hat: 'straw', color: '#e8d29a', price: 180, shops: ['beach', 'havana'] },
  { id: 'h_bigfoot', slot: 'hat', name: 'Bigfoot-Fellmütze', hat: 'fur', color: '#5b3a22', price: 0, shops: [], special: true },
  { id: 'h_panama', slot: 'hat', name: 'Panamahut', hat: 'panama', color: '#f4efe2', price: 450, shops: ['havana'] },
  { id: 'h_bandana', slot: 'hat', name: 'Bandana Rot', hat: 'bandana', color: '#c1121f', price: 90, shops: ['havana', 'beach'] },
  { id: 'h_bandana_b', slot: 'hat', name: 'Bandana Schwarz', hat: 'bandana', color: '#1d1d1d', price: 90, shops: ['downtown', 'havana'] },
  { id: 'h_phones', slot: 'hat', name: 'Kopfhörer Neon', hat: 'phones', color: '#06d6a0', price: 350, shops: ['downtown', 'beach'] },
  { id: 'h_crown', slot: 'hat', name: 'Gangster-Krone', hat: 'crown', color: '#ffd23f', price: 5000, shops: ['downtown'] },
  // Brillen
  { id: 'g_on', slot: 'glasses', name: 'Sonnenbrille', color: '#111111', price: 0, shops: ['*'] },
  { id: 'g_off', slot: 'glasses', name: 'Keine Brille', price: 0, shops: ['*'], none: true },
  { id: 'g_gold', slot: 'glasses', name: 'Goldene Pilotenbrille', color: '#d4a017', price: 600, shops: ['downtown'] },
  { id: 'g_pink', slot: 'glasses', name: 'Pinke Partybrille', color: '#ff4fa8', price: 150, shops: ['beach'] },
  // Haare
  { id: 'hr_dark', slot: 'hair', name: 'Dunkelbraun', color: '#2b1d14', price: 0, shops: ['*'] },
  { id: 'hr_blond', slot: 'hair', name: 'Blond', color: '#e0c068', price: 80, shops: ['*'] },
  { id: 'hr_pink', slot: 'hair', name: 'Pink', color: '#ff4fa8', price: 150, shops: ['beach', 'downtown'] },
  { id: 'hr_blue', slot: 'hair', name: 'Blau', color: '#3a86ff', price: 150, shops: ['beach', 'downtown'] },
  { id: 'hr_silver', slot: 'hair', name: 'Silber', color: '#d0d4d8', price: 200, shops: ['havana', 'downtown'] },
];
const SLOTS = [['shirt', 'Oberteile'], ['pants', 'Hosen'], ['hat', 'Hüte'], ['glasses', 'Brillen'], ['hair', 'Haare']];
const DEFAULT_OUTFIT = { shirt: 's_pink', pants: 'p_white', hat: 'h_none', glasses: 'g_on', hair: 'hr_dark' };
const FREE = CLOTHES.filter((c) => c.price === 0 && !c.special).map((c) => c.id);
const byId = (id) => CLOTHES.find((c) => c.id === id);

export const CARS = [
  { type: 'compact', name: 'Bee Kleinwagen', price: 1000, colors: ['#ffd166', '#06d6a0', '#ef476f', '#118ab2'] },
  { type: 'sedan', name: 'Cruiser Limousine', price: 1500, colors: ['#1d3557', '#c0c0c0', '#8b0000', '#f1faee'] },
  { type: 'pickup', name: 'Glades Pickup', price: 2500, colors: ['#2f5d3a', '#e63946', '#222222', '#f4a261'] },
  { type: 'suv', name: 'Keys SUV', price: 4000, colors: ['#222222', '#f1faee', '#457b9d', '#9b2226'] },
  { type: 'sports', name: 'Vice GT', price: 6000, colors: ['#ff70a6', '#00b4d8', '#ffd166', '#f1faee'] },
  { type: 'cabrio', name: 'Ocean Cabrio', price: 7000, colors: ['#90e0ef', '#ffffff', '#ff70a6', '#e9c46a'] },
  { type: 'muscle', name: 'Thunderbolt Muscle-Car', price: 9000, colors: ['#e63946', '#ffb703', '#1d3557', '#111111'] },
  { type: 'luxury', name: 'Royal Luxuslimousine', price: 12000, colors: ['#111111', '#c0c0c0', '#3d0e0e', '#f1faee'] },
  { type: 'super', name: 'Nice Thunder', price: 15000, colors: ['#8338ec', '#ff006e', '#06d6a0', '#111111'] },
];

// ======================= Kleidung am Spieler =======================
const texCache = new Map();
function patternTex(it) {
  if (!it.pattern) return null;
  if (texCache.has(it.id)) return texCache.get(it.id);
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = it.color; g.fillRect(0, 0, 64, 64);
  if (it.pattern === 'stripes') { g.fillStyle = it.c2; for (let y = 0; y < 64; y += 10) g.fillRect(0, y, 64, 5); }
  if (it.pattern === 'hawaii') {
    for (let k = 0; k < 9; k++) {
      const x = (k * 23) % 64, y = (k * 37) % 64;
      g.fillStyle = '#2f8f3a'; g.beginPath(); g.ellipse(x + 6, y + 4, 7, 3, 0.6, 0, 7); g.fill();
      g.fillStyle = k % 2 ? '#fff3b0' : '#ffffff';
      for (let a = 0; a < 5; a++) { g.beginPath(); g.arc(x + Math.cos(a * 1.26) * 4, y + Math.sin(a * 1.26) * 4, 3, 0, 7); g.fill(); }
      g.fillStyle = '#ffb703'; g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill();
    }
  }
  if (it.pattern === 'palm') {
    g.strokeStyle = '#0b5d52'; g.lineWidth = 3;
    for (let k = 0; k < 6; k++) { const x = (k * 29) % 64, y = (k * 19) % 64; for (let a = 0; a < 6; a++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 10, y + Math.sin(a) * 6 - 2); g.stroke(); } }
  }
  if (it.pattern === 'pleats') {
    g.fillStyle = 'rgba(0,0,0,0.12)'; for (const x of [14, 20, 44, 50]) g.fillRect(x, 0, 2, 64);
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(31, 0, 2, 64);
    g.fillStyle = 'rgba(255,255,255,0.7)'; for (let y = 8; y < 64; y += 12) g.fillRect(36, y, 3, 3);
  }
  if (it.pattern === 'jersey') { g.fillStyle = it.c2; g.fillRect(0, 0, 64, 6); g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('10', 32, 46); }
  if (it.pattern === 'track') { g.fillStyle = it.c2; g.fillRect(8, 0, 6, 64); g.fillRect(50, 0, 6, 64); g.fillStyle = '#ffffff'; g.fillRect(31, 0, 2, 64); }
  if (it.pattern === 'logo') { g.fillStyle = it.c2; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.fillText('NC', 32, 42); g.fillRect(16, 52, 32, 3); }
  if (it.pattern === 'flames') { g.fillStyle = it.c2; for (let x = 0; x < 64; x += 12) { g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x + 2, 30, x + 7, 20); g.quadraticCurveTo(x + 6, 40, x + 12, 64); g.fill(); } g.fillStyle = '#ffd23f'; for (let x = 4; x < 64; x += 12) { g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x + 2, 46, x + 4, 40); g.quadraticCurveTo(x + 5, 52, x + 7, 64); g.fill(); } }
  if (it.pattern === 'suit') {
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(22, 0); g.lineTo(42, 0); g.lineTo(32, 30); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.moveTo(18, 0); g.lineTo(26, 0); g.lineTo(32, 34); g.lineTo(28, 36); g.fill();
    g.beginPath(); g.moveTo(46, 0); g.lineTo(38, 0); g.lineTo(32, 34); g.lineTo(36, 36); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.35)'; for (const y of [40, 50]) { g.beginPath(); g.arc(32, y, 2, 0, 7); g.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter;
  texCache.set(it.id, t); return t;
}
function makeHat(it) {
  const m = (c) => new THREE.MeshLambertMaterial({ color: c });
  const grp = new THREE.Group();
  const add = (geo, c, x, y, z) => { const me = new THREE.Mesh(geo, m(c)); me.position.set(x, y, z); me.castShadow = true; grp.add(me); };
  if (it.hat === 'cap') { add(new THREE.BoxGeometry(0.5, 0.16, 0.5), it.color, 0, 0.5, 0); add(new THREE.BoxGeometry(0.42, 0.04, 0.26), it.color, 0, 0.44, 0.34); }
  if (it.hat === 'bucket') { add(new THREE.CylinderGeometry(0.27, 0.3, 0.2, 10), it.color, 0, 0.53, 0); add(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 12), it.color, 0, 0.44, 0); }
  if (it.hat === 'straw') { add(new THREE.CylinderGeometry(0.26, 0.28, 0.2, 10), it.color, 0, 0.55, 0); add(new THREE.CylinderGeometry(0.55, 0.55, 0.03, 14), it.color, 0, 0.45, 0); }
  if (it.hat === 'fur') { add(new THREE.BoxGeometry(0.56, 0.3, 0.56), it.color, 0, 0.52, 0); add(new THREE.BoxGeometry(0.2, 0.18, 0.2), '#4a2e1a', 0.2, 0.72, 0); add(new THREE.BoxGeometry(0.2, 0.18, 0.2), '#4a2e1a', -0.2, 0.72, 0); }
  if (it.hat === 'bandana') { add(new THREE.BoxGeometry(0.5, 0.14, 0.5), it.color, 0, 0.47, 0); add(new THREE.BoxGeometry(0.12, 0.08, 0.2), it.color, 0, 0.42, -0.3); }
  if (it.hat === 'phones') { add(new THREE.BoxGeometry(0.52, 0.06, 0.1), '#222222', 0, 0.56, 0); add(new THREE.BoxGeometry(0.08, 0.16, 0.16), it.color, 0.27, 0.36, 0); add(new THREE.BoxGeometry(0.08, 0.16, 0.16), it.color, -0.27, 0.36, 0); }
  if (it.hat === 'crown') { add(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 8), it.color, 0, 0.52, 0); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; add(new THREE.ConeGeometry(0.05, 0.14, 4), it.color, Math.cos(a) * 0.2, 0.66, Math.sin(a) * 0.2); } add(new THREE.BoxGeometry(0.06, 0.06, 0.06), '#e63946', 0, 0.53, 0.24); }
  if (it.hat === 'panama') { add(new THREE.CylinderGeometry(0.25, 0.28, 0.24, 10), it.color, 0, 0.57, 0); add(new THREE.CylinderGeometry(0.29, 0.29, 0.07, 10), '#222222', 0, 0.49, 0); add(new THREE.CylinderGeometry(0.44, 0.44, 0.03, 14), it.color, 0, 0.45, 0); }
  return grp;
}
export function applyOutfit(o, P = E.state.player.parts) {   // P: Körperteile einer Figur (Standard: Spieler; Mitspieler im Multiplayer)
  o = o || {};
  const sh = byId(o.shirt) || byId('s_pink'), pa = byId(o.pants) || byId('p_white'), ha = byId(o.hat), gl = byId(o.glasses), hr = byId(o.hair);
  const skin = P.head.children[0].material.color;
  const torso = P.torso.children[0].material, tex = patternTex(sh);
  torso.map = tex; torso.color.set(tex ? '#ffffff' : sh.color); torso.needsUpdate = true;
  for (const arm of [P.armL, P.armR]) { const s = arm.children[1]; s.visible = !sh.tank; s.material.color.set(sh.color); }
  for (const leg of [P.legL, P.legR]) {
    const lm = leg.children[0].material;
    if (!leg.userData.shorts) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.42, 0.29), new THREE.MeshLambertMaterial()); s.position.y = -0.2; leg.add(s); leg.userData.shorts = s; }
    leg.userData.shorts.visible = !!pa.shorts; leg.userData.shorts.material.color.set(pa.color);
    if (pa.shorts) lm.color.copy(skin); else lm.color.set(pa.color);
  }
  P.hair.children[0].material.color.set(hr ? hr.color : '#2b1d14');
  const shades = P.head.children[1];
  if (shades) { shades.visible = !(gl && gl.none); if (gl && gl.color) shades.material.color.set(gl.color); }
  if (P.head.userData.hat) { P.head.remove(P.head.userData.hat); P.head.userData.hat = null; }
  if (ha && ha.hat) { const h = makeHat(ha); P.head.add(h); P.head.userData.hat = h; }
  P.hair.visible = !(ha && (ha.hat === 'bucket' || ha.hat === 'panama' || ha.hat === 'straw' || ha.hat === 'fur'));
}

// ======================= Kleidungsladen-Fenster =======================
let cur = null;   // { kind: 'clothes'|'cars', shop, tab, preview, sel, color }
function openClothes(shop, slot) {
  cur = { kind: 'clothes', shop, tab: slot || 'shirt', lock: !!slot, preview: { ...save.outfit } };
  hooks.pause(true); hooks.shopCam(true); I.setCloseup(true);
  renderShop();
  $('shop').classList.add('on');
}
function closeShop() {
  if (cur && cur.kind === 'clothes') applyOutfit(save.outfit);
  cur = null; $('shop').classList.remove('on');
  hooks.shopCam(false); hooks.pause(false); I.setCloseup(false);
}
function renderShop() {
  const box = $('shopList'), tabs = $('shopTabs');
  $('shopMoney').textContent = '$' + save.money.toLocaleString('de-DE');
  $('shopClose').textContent = cur.kind === 'safe' ? 'Tresor schließen' : cur.kind === 'house' ? 'Schließen' : 'Laden verlassen';
  box.innerHTML = ''; tabs.innerHTML = '';
  if (cur.kind === 'clothes') {
    $('shopTitle').textContent = cur.shop.name;
    $('shopSub').textContent = 'Tippe ein Teil an, um es anzuprobieren.';
    for (const [slot, label] of SLOTS) {
      if (cur.lock && slot !== cur.tab) continue;
      const t = document.createElement('button'); t.className = 'pb' + (cur.tab === slot ? ' sel' : ''); t.textContent = label;
      t.onclick = () => { cur.tab = slot; renderShop(); }; tabs.appendChild(t);
    }
    const items = CLOTHES.filter((c) => c.slot === cur.tab && (c.shops.includes('*') || c.shops.includes(cur.shop.id) || save.owned.includes(c.id) || FREE.includes(c.id)));
    for (const it of items) {
      const owned = save.owned.includes(it.id) || FREE.includes(it.id);
      const wearing = save.outfit[it.slot] === it.id, trying = cur.preview[it.slot] === it.id;
      const row = document.createElement('div'); row.className = 'srow' + (trying ? ' sel' : '');
      const sw = document.createElement('span'); sw.className = 'swatch'; sw.style.background = it.color || 'transparent'; if (!it.color) sw.textContent = '–';
      const nm = document.createElement('span'); nm.className = 'sname'; nm.textContent = it.name;
      const act = document.createElement('button'); act.className = 'pb small' + (owned ? '' : ' main');
      if (wearing) { act.textContent = 'Trägst du'; act.disabled = true; }
      else if (owned) { act.textContent = 'Anziehen'; act.onclick = (e) => { e.stopPropagation(); save.outfit[it.slot] = it.id; cur.preview[it.slot] = it.id; persist(); applyOutfit(save.outfit); renderShop(); }; }
      else { act.textContent = `Kaufen $${it.price}`; act.onclick = (e) => { e.stopPropagation(); buyClothes(it); }; }
      row.append(sw, nm, act);
      row.onclick = () => { cur.preview[it.slot] = it.id; applyOutfit(cur.preview); renderShop(); };
      box.appendChild(row);
    }
  } else if (cur.kind === 'furniture') {
    $('shopTitle').textContent = 'Casa Bonita Möbel';
    $('shopSub').textContent = 'Gekaufte Möbel stehen sofort in deiner Wohnung (Palm Apartments, Ocean Drive).';
    for (const f of FURNITURE.filter((q) => q.price > 0 && (!cur.only || q.id === cur.only))) {
      const owned = save.furniture.includes(f.id);
      const row = document.createElement('div'); row.className = 'srow';
      const sw = document.createElement('span'); sw.className = 'swatch'; sw.textContent = f.icon; sw.style.fontSize = '18px';
      const nm = document.createElement('span'); nm.className = 'sname'; nm.textContent = f.name;
      const act = document.createElement('button'); act.className = 'pb small' + (owned ? '' : ' main');
      act.textContent = owned ? 'In deiner Wohnung' : `Kaufen $${f.price.toLocaleString('de-DE')}`; act.disabled = owned;
      act.onclick = (e) => { e.stopPropagation(); buyFurniture(f); };
      row.append(sw, nm, act); box.appendChild(row);
    }
  } else if (cur.kind === 'reno') {
    renderReno(box);
  } else if (cur.kind === 'paint') {
    renderPaint(box);
  } else if (cur.kind === 'weapons') {
    $('shopTitle').textContent = 'Bullseye Waffen';
    $('shopSub').textContent = `Wer bezahlen kann, bekommt seine Waffe. Bargeld dabei: $${save.money.toLocaleString('de-DE')}`;
    for (const w of WEAPONS.filter((q) => !cur.only || q.id === cur.only)) {
      const owned = save.weapons.includes(w.id), ok = true;   // freigeschaltet nur über das Geld, nicht über Missionen
      const row = document.createElement('div'); row.className = 'srow';
      const sw = document.createElement('span'); sw.className = 'swatch'; sw.textContent = w.icon; sw.style.fontSize = '18px';
      const info = document.createElement('div'); info.className = 'sname'; info.innerHTML = '<b></b><small></small>';
      info.querySelector('b').textContent = w.name; info.querySelector('small').textContent = ok ? w.desc : `🔒 Ab ${w.missions} abgeschlossenen Missionen`;
      const act = document.createElement('button'); act.className = 'pb small' + (owned || !ok ? '' : ' main');
      act.textContent = owned ? 'Gekauft' : `$${w.price.toLocaleString('de-DE')}`; act.disabled = owned || !ok;
      act.onclick = (e) => { e.stopPropagation(); buyWeapon(w); };
      row.append(sw, info, act); box.appendChild(row);
    }
  } else if (cur.kind === 'safe') {
    $('shopTitle').textContent = 'Dein Tresor';
    $('shopSub').textContent = 'Geld im Tresor ist sicher – bei einer Festnahme verlierst du nur dein Bargeld. Zum Einkaufen brauchst du Bargeld.';
    const info = document.createElement('div'); info.className = 'srow';
    info.innerHTML = '<div class="sname"><b></b><small></small></div>';
    info.querySelector('b').textContent = `Im Tresor: $${(save.bank || 0).toLocaleString('de-DE')}`;
    info.querySelector('small').textContent = `Bargeld dabei: $${save.money.toLocaleString('de-DE')}`;
    box.appendChild(info);
    const row = document.createElement('div'); row.className = 'srow car';
    const b = (t, fn) => { const x = document.createElement('button'); x.className = 'pb small main'; x.textContent = t; x.onclick = (e) => { e.stopPropagation(); fn(); renderShop(); }; row.appendChild(x); };
    b('Alles einzahlen', () => bank(save.money)); b('+$1.000', () => bank(Math.min(1000, save.money)));
    b('-$1.000', () => bank(-Math.min(1000, save.bank || 0))); b('Alles abheben', () => bank(-(save.bank || 0)));
    box.appendChild(row);
  } else if (cur.kind === 'house') {
    const ok = missionsDone() >= 100;
    $('shopTitle').textContent = 'Villa auf Star Island';
    $('shopSub').textContent = 'Pool, Meerblick, eigener Bootssteg. Der Makler verkauft nur an Leute mit Ruf in Nice City.';
    const row = document.createElement('div'); row.className = 'srow';
    const info = document.createElement('div'); info.className = 'sname'; info.innerHTML = '<b></b><small></small>';
    info.querySelector('b').textContent = `Preis: $${HOUSE_PRICE.toLocaleString('de-DE')}`;
    info.querySelector('small').textContent = ok ? 'Du erfüllst die Voraussetzung.' : `🔒 Ab 100 abgeschlossenen Missionen (du: ${missionsDone()})`;
    const act = document.createElement('button'); act.className = 'pb small' + (ok ? ' main' : '');
    act.textContent = save.house ? 'Gehört dir' : 'Kaufen'; act.disabled = save.house || !ok;
    act.onclick = (e) => { e.stopPropagation(); buyHouse(); };
    row.append(info, act); box.appendChild(row);
  } else {
    $('shopTitle').textContent = 'Nice City Motors';
    $('shopSub').textContent = 'Gekaufte Autos stehen hinter dem Autohaus bereit – auch nach jedem Neustart.';
    for (const car of CARS) {
      const owned = save.cars.filter((c) => c.type === car.type).length;
      const def = G.VEH[car.type];
      const row = document.createElement('div'); row.className = 'srow car' + (cur.sel === car ? ' sel' : '');
      const info = document.createElement('div'); info.className = 'sname';
      info.innerHTML = `<b></b><small></small>`;
      info.querySelector('b').textContent = car.name;
      info.querySelector('small').textContent = `bis ${Math.round(def.max * 3.6)} km/h${owned ? ` · ${owned}× in deiner Garage` : ''}`;
      const cols = document.createElement('div'); cols.className = 'cols';
      for (const col of car.colors) {
        const s = document.createElement('span'); s.className = 'swatch' + (cur.sel === car && cur.color === col ? ' on' : ''); s.style.background = col;
        s.onclick = (e) => { e.stopPropagation(); cur.sel = car; cur.color = col; renderShop(); };
        cols.appendChild(s);
      }
      const act = document.createElement('button'); act.className = 'pb small main'; act.textContent = `Kaufen $${car.price.toLocaleString('de-DE')}`;
      act.onclick = (e) => { e.stopPropagation(); buyCar(car, cur.sel === car ? cur.color : car.colors[0]); };
      row.append(info, cols, act);
      row.onclick = () => { cur.sel = car; cur.color = cur.color && car.colors.includes(cur.color) ? cur.color : car.colors[0]; renderShop(); };
      box.appendChild(row);
    }
  }
}
function buyClothes(it) {
  if (save.money < it.price) { UI.toast(`Dir fehlen noch $${it.price - save.money}. Missionen bringen das meiste Geld!`); return; }
  addMoney(-it.price);
  save.owned.push(it.id); save.outfit[it.slot] = it.id; cur.preview[it.slot] = it.id; persist();
  applyOutfit(save.outfit); renderShop();
  UI.toast(`Gekauft: ${it.name}`);
}

// ======================= Wohnung, Möbel, Villa, Waffen =======================
const APT = 'apt', VILLA = 'villa', HOUSE_PRICE = 250000;
export const FURNITURE = [
  { id: 'matress', name: 'Matratze', price: 0, at: [-4.6, -3.7, 0] },
  { id: 'lamp', name: 'Stehlampe', price: 0, at: [-6.3, -4.4, 0] },
  { id: 'bed', name: 'Doppelbett', icon: '🛏️', price: 600, at: [-4.6, -3.5, 0] },
  { id: 'sofa', name: 'Sofa Türkis', icon: '🛋️', price: 450, at: [0, 1.3, Math.PI] },
  { id: 'tv', name: 'Großer Fernseher', icon: '📺', price: 800, at: [0, -4.5, 0] },
  { id: 'table', name: 'Couchtisch', icon: '🪵', price: 150, at: [0, -1.4, 0] },
  { id: 'rug', name: 'Teppich Sunset', icon: '🟧', price: 120, at: [0, -1.4, 0] },
  { id: 'plant', name: 'Zimmerpalme', icon: '🪴', price: 80, at: [-6.3, 4.2, 0] },
  { id: 'shelf', name: 'Bücherregal', icon: '📚', price: 300, at: [-6.6, 0.6, Math.PI / 2] },
  { id: 'dining', name: 'Esstisch', icon: '🍽️', price: 350, at: [3.6, 1.4, 0] },
  { id: 'fridge', name: 'Kühlschrank', icon: '🧊', price: 500, at: [6.4, -4.3, -Math.PI / 2] },
  { id: 'poster', name: 'Nice-City-Poster', icon: '🖼️', price: 60, at: [-2.6, -4.85, 0] },
  { id: 'flamingo', name: 'Flamingo-Statue', icon: '🦩', price: 500, at: [-3.4, 3.9, 0.6] },
  { id: 'pc', name: 'Gaming-PC', icon: '🖥️', price: 1800, at: [3.4, -4.4, 0] },
  { id: 'aquarium', name: 'Aquarium', icon: '🐠', price: 1200, at: [6.4, 0.6, -Math.PI / 2] },
  { id: 'arcade', name: 'Spielautomat', icon: '🕹️', price: 2500, at: [6.3, -2.2, -Math.PI / 2] },
  { id: 'bigfoto', name: 'Bigfoot-Foto (Belohnung)', icon: '🦶', price: -1, at: [-6.95, -2.4, Math.PI / 2] },
];
// ======================= Umbau (Handwerker Hammer & Söhne) =======================
// Anbauten werden als eigene Räume hinter einer neuen Tür in der Wohnung gebaut.
export const RENO = [
  { id: 'bath', group: 'Anbauten', name: 'Badezimmer-Anbau', icon: '🚿', price: 3000, desc: 'Neuer Raum mit Dusche, WC und Waschtisch – Tür in der rechten Wand.' },
  { id: 'kitchen', group: 'Anbauten', name: 'Küchen-Anbau', icon: '🍳', price: 4000, desc: 'Einbauküche mit Herd, Spüle, Oberschränken und Kühlschrank – Tür in der hinteren Wand.' },
  { id: 'tub', group: 'Bad', name: 'Whirlpool-Badewanne', icon: '🛁', price: 4500, needs: 'bath', desc: 'Riesige Wanne mit Sprudel.' },
  { id: 'sauna', group: 'Bad', name: 'Sauna-Kabine', icon: '🧖', price: 3500, needs: 'bath', desc: 'Holzsauna mit Bänken und Glastür.' },
  { id: 'island', group: 'Küche', name: 'Kochinsel mit Barhockern', icon: '🪑', price: 2000, needs: 'kitchen', desc: 'Freistehende Insel für Gäste.' },
  { id: 'bar', group: 'Küche', name: 'Hausbar', icon: '🍹', price: 2500, needs: 'kitchen', desc: 'Theke mit beleuchtetem Regal.' },
  { id: 'f_marble', group: 'Boden (Wohnzimmer)', name: 'Marmorfliesen', icon: '⬜', price: 1500, floor: true, desc: 'Schwarz-weißes Schachbrett.' },
  { id: 'f_oak', group: 'Boden (Wohnzimmer)', name: 'Dunkles Eichenparkett', icon: '🟫', price: 1000, floor: true, desc: 'Edles dunkles Holz.' },
  { id: 'w_mint', group: 'Wandfarbe (Wohnzimmer)', name: 'Mint', icon: '🟩', price: 300, wall: '#bde8d4' },
  { id: 'w_blue', group: 'Wandfarbe (Wohnzimmer)', name: 'Himmelblau', icon: '🟦', price: 300, wall: '#bcdcf5' },
  { id: 'w_yellow', group: 'Wandfarbe (Wohnzimmer)', name: 'Sonnengelb', icon: '🟨', price: 300, wall: '#ffe8a3' },
  { id: 'w_dark', group: 'Wandfarbe (Wohnzimmer)', name: 'Anthrazit (Loft-Look)', icon: '⬛', price: 500, wall: '#4a4e57' },
];
const BATH = 'aptBath', KITCHEN = 'aptKitchen';
const BATH_DOOR = { x: 6.6, z: -1.05 }, KITCHEN_DOOR = { x: 1.95, z: -4.4 };
const reno = () => { if (!Array.isArray(save.reno)) save.reno = []; return save.reno; };
const hasR = (id) => reno().includes(id);
const RB = G.box;
const RM = {
  doorE: () => G.merge([RB(0.12, 2.3, 1.3, 0, 1.15, 0, '#ffffff'), RB(0.14, 2.1, 1.0, 0, 1.05, 0, '#8b5a2b'), RB(0.16, 0.08, 0.08, 0, 1.05, 0.35, '#ffd23f')]),
  doorN: () => G.merge([RB(1.3, 2.3, 0.12, 0, 1.15, 0, '#ffffff'), RB(1.0, 2.1, 0.14, 0, 1.05, 0, '#8b5a2b'), RB(0.08, 0.08, 0.16, 0.35, 1.05, 0, '#ffd23f')]),
  shower: () => G.merge([RB(1.4, 0.1, 1.4, 0, 0.05, 0, '#ffffff'), RB(0.05, 2.1, 1.4, -0.7, 1.05, 0, '#bfe6ff'), RB(1.4, 2.1, 0.05, 0, 1.05, 0.7, '#bfe6ff'), RB(0.08, 0.5, 0.08, 0.6, 1.85, -0.6, '#c0c0c0'), G.cyl(0.16, 0.16, 0.05, 10, 0.5, 2.05, -0.5, '#c0c0c0')]),
  tub: () => G.merge([RB(2.6, 0.65, 1.7, 0, 0.32, 0, '#ffffff'), RB(2.3, 0.05, 1.4, 0, 0.6, 0, '#5ec8e8'), ...[[-0.7, 0.3], [0.2, -0.2], [0.8, 0.35], [-0.2, 0.4]].map(([x, z]) => G.cyl(0.07, 0.07, 0.05, 6, x, 0.64, z, '#e8fbff')), RB(0.3, 0.12, 0.3, 1.1, 0.7, -0.55, '#c0c0c0')]),
  sauna: () => G.merge([RB(2.0, 2.3, 1.8, 0, 1.15, 0, '#c8935a'), RB(1.9, 2.2, 0.06, 0, 1.12, 0.9, '#a7703c'), RB(0.7, 1.9, 0.08, 0.4, 1.0, 0.93, '#ffcf8a'), RB(0.9, 0.25, 0.06, -0.3, 2.0, 0.94, '#5a3a1f')]),
  kitchenRun: () => G.merge([RB(6.0, 0.9, 0.7, 0, 0.45, 0, '#f1faee'), RB(6.1, 0.06, 0.74, 0, 0.92, 0, '#3d3d3d'), RB(0.7, 0.04, 0.5, -1.6, 0.96, 0, '#222222'),
    ...[-1.75, -1.45].flatMap((x) => [G.cyl(0.11, 0.11, 0.02, 10, x, 0.97, -0.1, '#ff4b2b'), G.cyl(0.11, 0.11, 0.02, 10, x, 0.97, 0.12, '#555555')]),
    RB(0.7, 0.05, 0.45, 0.9, 0.95, 0, '#cfe8ff'), RB(0.06, 0.35, 0.06, 0.9, 1.15, -0.25, '#c0c0c0'), RB(6.0, 0.7, 0.35, 0, 1.85, -0.17, '#e63946'),
    ...[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((x) => RB(0.9, 0.62, 0.02, x, 1.85, 0.02, '#f1faee')), RB(0.8, 1.9, 0.7, 3.45, 0.95, 0, '#d9dde1'), RB(0.05, 0.6, 0.05, 3.15, 1.3, 0.36, '#888888')]),
  island: () => G.merge([RB(2.2, 0.9, 1.0, 0, 0.45, 0, '#2a9d8f'), RB(2.4, 0.06, 1.2, 0, 0.92, 0, '#f1faee'), ...[-0.7, 0, 0.7].flatMap((x) => [G.cyl(0.2, 0.2, 0.06, 10, x, 0.7, 0.95, '#ffd166'), RB(0.06, 0.7, 0.06, x, 0.35, 0.95, '#333333')])]),
  bar: () => G.merge([RB(2.4, 1.05, 0.6, 0, 0.52, 0, '#5a3a1f'), RB(2.5, 0.06, 0.7, 0, 1.06, 0, '#c0c0c0'), RB(2.4, 1.2, 0.3, 0, 1.9, -0.75, '#3a2a1a'), RB(2.2, 0.04, 0.28, 0, 1.65, -0.72, '#ff70a6'), RB(2.2, 0.04, 0.28, 0, 2.1, -0.72, '#00e5ff'),
    ...[-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].map((x, k) => G.cyl(0.05, 0.06, 0.32, 6, x, 1.83 + (k % 2) * 0.45, -0.72, ['#2a9d8f', '#e9c46a', '#e76f51', '#8ecae6'][k % 4])), RB(0.2, 0.3, 0.2, 0.8, 1.24, 0, '#ff006e')]),
  floor: (kind) => {
    const P = [], oak = kind === 'f_oak';
    for (let x = -7; x < 7; x++) {
      if (oak) { P.push(RB(1, 0.02, 10, x + 0.5, 0.01, 0, (x & 1) ? '#5b3a22' : '#4c301c')); continue; }
      for (let z = -5; z < 5; z++) P.push(RB(1, 0.02, 1, x + 0.5, 0.01, z + 0.5, ((x + z) & 1) ? '#f4f4f4' : '#2b2b2b'));
    }
    return G.merge(P);
  },
  paint: (c) => G.merge([RB(14, 2.8, 0.02, 0, 1.4, -4.99, c), RB(0.02, 2.8, 10, -6.99, 1.4, 0, c), RB(0.02, 2.8, 10, 6.99, 1.4, 0, c)]),
};
function renoApply() {
  const P = (room, k, geo, x, z, ry = 0, y = 0) => I.placeItem(room, k, geo, x, z, ry, y);
  const R = (room, k) => I.removeItem(room, k);
  if (hasR('bath')) P(APT, 'r_doorBath', RM.doorE(), 6.93, BATH_DOOR.z); else R(APT, 'r_doorBath');
  if (hasR('kitchen')) P(APT, 'r_doorKitchen', RM.doorN(), KITCHEN_DOOR.x, -4.93); else R(APT, 'r_doorKitchen');
  const fl = save.renoFloor && hasR(save.renoFloor) ? save.renoFloor : null;
  if (fl) P(APT, 'r_floor', RM.floor(fl), 0, 0); else R(APT, 'r_floor');
  const wc = RENO.find((q) => q.id === save.renoWall && hasR(q.id));
  if (wc) P(APT, 'r_paint', RM.paint(wc.wall), 0, 0); else R(APT, 'r_paint');
  // Bad
  P(BATH, 'shower', RM.shower(), 2.7, -2.2); P(BATH, 'toilet', I.FURN.toilet(), 0.2, -2.6); P(BATH, 'sink', I.FURN.sink(), 1.2, -2.7);
  if (hasR('tub')) P(BATH, 'tub', RM.tub(), -2.1, -2.0); else R(BATH, 'tub');
  if (hasR('sauna')) P(BATH, 'sauna', RM.sauna(), -2.5, 1.4, Math.PI / 2); else R(BATH, 'sauna');
  // Küche
  P(KITCHEN, 'run', RM.kitchenRun(), -0.4, -2.6);
  if (hasR('island')) P(KITCHEN, 'island', RM.island(), -0.6, -0.2); else R(KITCHEN, 'island');
  if (hasR('bar')) P(KITCHEN, 'bar', RM.bar(), 3.0, 0.9, -Math.PI / 2); else R(KITCHEN, 'bar');
}
function buyReno(q) {
  const owned = hasR(q.id);
  if (owned && (q.floor || q.wall)) {           // schon bezahlt: nur umstellen
    if (q.floor) save.renoFloor = save.renoFloor === q.id ? null : q.id; else save.renoWall = save.renoWall === q.id ? null : q.id;
    persist(); renoApply(); renderShop(); return;
  }
  if (owned) return;
  if (q.needs && !hasR(q.needs)) { UI.toast(`Dafür brauchst du zuerst: ${RENO.find((x) => x.id === q.needs).name}.`, 3); return; }
  if (save.money < q.price) { UI.toast(`Dir fehlen noch $${(q.price - save.money).toLocaleString('de-DE')}.`); return; }
  addMoney(-q.price); reno().push(q.id);
  if (q.floor) save.renoFloor = q.id; if (q.wall) save.renoWall = q.id;
  persist(); renoApply(); renderShop();
  UI.toast(`🔨 Erledigt! „${q.name}“ ist in deiner Wohnung eingebaut.`, 4);
}
function renderReno(box) {
  $('shopTitle').textContent = 'Hammer & Söhne · Umbau';
  $('shopSub').textContent = 'Meister Hammer baut alles direkt in deine Wohnung (Palm Apartments). Gekaufte Böden und Wandfarben kannst du jederzeit kostenlos wechseln.';
  let grp = '';
  for (const q of RENO) {
    if (q.group !== grp) { grp = q.group; const h = document.createElement('div'); h.className = 'sgroup'; h.textContent = grp; box.appendChild(h); }
    const owned = hasR(q.id), locked = q.needs && !hasR(q.needs), style = q.floor || q.wall;
    const active = (q.floor && save.renoFloor === q.id) || (q.wall && save.renoWall === q.id);
    const row = document.createElement('div'); row.className = 'srow';
    const sw = document.createElement('span'); sw.className = 'swatch'; sw.textContent = q.icon; sw.style.fontSize = '18px';
    const nm = document.createElement('span'); nm.className = 'sname'; nm.textContent = q.name;
    if (q.desc) { const sm = document.createElement('small'); sm.textContent = q.desc; nm.appendChild(sm); }
    const act = document.createElement('button'); act.className = 'pb small' + (owned && !style ? '' : ' main');
    act.textContent = owned ? (style ? (active ? 'Aktiv · abwählen' : 'Verwenden') : 'Eingebaut')
      : locked ? `Erst ${RENO.find((x) => x.id === q.needs).name}` : `Einbauen $${q.price.toLocaleString('de-DE')}`;
    act.disabled = (owned && !style) || locked;
    act.onclick = (e) => { e.stopPropagation(); buyReno(q); };
    row.append(sw, nm, act); box.appendChild(row);
  }
}
export const WEAPONS = [
  { id: 'water', name: 'Wasserpistole XXL', icon: '💦', price: 300, missions: 0, desc: 'Reichweite 9 m. Macht Leute klitschnass – die rennen schimpfend weg.' },
  { id: 'golf', name: 'Golfschläger', icon: '⛳', price: 1500, missions: 3, desc: 'Etwas mehr Reichweite als die Faust. Haut Leute um.' },
  { id: 'pepper', name: 'Pfefferspray', icon: '🌶️', price: 2500, missions: 5, desc: 'Reichweite 4 m. Betäubt kurz – vertreibt auch Alligatoren.' },
  { id: 'bat', name: 'Baseballschläger', icon: '🏏', price: 5000, missions: 10, desc: 'Mehr Reichweite als die Faust. Haut Leute weiter um.' },
  { id: 'pistol', name: 'Pistole', icon: '🔫', price: 8000, missions: 11, desc: 'Reichweite 20 m. Wer getroffen wird, wird bewusstlos – kein Blut. Laut: Die Polizei sucht dich sofort mit mindestens 2 Sternen.' },
  { id: 'taser', name: 'Elektroschocker', icon: '⚡', price: 9000, missions: 13, desc: 'Reichweite 7 m. Betäubt lange. Alligatoren ziehen sich zurück.' },
  { id: 'harpoon', name: 'Harpune', icon: '🔱', price: 14000, missions: 16, desc: 'Reichweite 18 m, leise. Schwere Waffe – schwere Straftat.' },
  { id: 'shotgun', name: 'Schrotflinte', icon: '💥', price: 20000, missions: 20, desc: 'Die Königsklasse: große Reichweite. Sehr laut – die Polizei kommt schnell.' },
];
function furnish() {
  for (const f of FURNITURE) {
    const has = f.price === 0 ? !(f.id === 'matress' && save.furniture.includes('bed')) : save.furniture.includes(f.id);
    if (has) I.placeItem(APT, f.id, I.FURN[f.id](), f.at[0], f.at[1], f.at[2]); else I.removeItem(APT, f.id);
  }
}
function buyFurniture(f) {
  if (save.money < f.price) { UI.toast(`Dir fehlen noch $${(f.price - save.money).toLocaleString('de-DE')}.`); return; }
  addMoney(-f.price); save.furniture.push(f.id); persist(); furnish(); renderShop();
  UI.toast(`${f.name} steht jetzt in deiner Wohnung.`);
}
function buyWeapon(w) {
  if (save.money < w.price) { UI.toast(`Dir fehlen noch $${(w.price - save.money).toLocaleString('de-DE')}.`); return; }
  if (save.weapons.includes(w.id)) return;
  addMoney(-w.price); save.weapons.push(w.id); persist(); renderShop();
  hooks.weaponsChanged && hooks.weaponsChanged(w.id);
  UI.toast(`${w.icon} ${w.name} gekauft und ausgerüstet. Wechseln kannst du jederzeit im „Koffer“.`, 4);
}
function buyHouse() {
  if (missionsDone() < 100 || save.house) return;
  if (save.money < HOUSE_PRICE) { UI.toast(`Dir fehlen noch $${(HOUSE_PRICE - save.money).toLocaleString('de-DE')}.`); return; }
  addMoney(-HOUSE_PRICE); save.house = true; persist(); renderShop();
  UI.toast('Glückwunsch! Die Villa auf Star Island gehört dir.', 5);
}
function bank(n) {
  if (!n) return;
  save.bank = (save.bank || 0) + n; save.money -= n; persist();
  UI.setMoney(save.money, 0); UI.setBank(save.bank);
}
function openPanel(kind) { cur = { kind }; hooks.pause(true); renderShop(); $('shop').classList.add('on'); }
function buildHomes() {
  I.build(scene, { id: APT, title: 'Deine Wohnung', ox: 0, oz: -2000, w: 14, d: 10, floor: '#c9a46a', wall: '#fde2e4', entry: { x: 4, z: 3.6 }, exit: { x: 4 }, winSkip: [1.95],
    zones: [[3, -5, 7, -1, '#d9d4c7']] });
  I.placeItem(APT, 'safe', I.FURN.safe(), -6.4, 2.4, Math.PI / 2);
  I.addSpot(APT, { x: -5.4, z: 2.4, label: 'Tresor öffnen', run: () => openPanel('safe') });
  // Anbau-Räume (erst nach dem Umbau erreichbar)
  I.build(scene, { id: BATH, title: 'Badezimmer', ox: -150, oz: -2000, w: 7, d: 6, floor: '#dfe7ea', wall: '#e8f4f8', entry: { x: 0, z: 2.2 }, exit: { x: 0 },
    parent: APT, back: { x: BATH_DOOR.x - 1.0, z: BATH_DOOR.z }, backRot: -Math.PI / 2, zones: [[-3.5, -3, 3.5, 3, '#cfe0e6']] });
  I.build(scene, { id: KITCHEN, title: 'Küche', ox: -300, oz: -2000, w: 8, d: 6, floor: '#e9e2d0', wall: '#fff3d6', entry: { x: 0, z: 2.2 }, exit: { x: 0 },
    parent: APT, back: { x: KITCHEN_DOOR.x, z: KITCHEN_DOOR.z + 1.0 }, backRot: 0 });
  I.addSpot(APT, { x: BATH_DOOR.x - 0.6, z: BATH_DOOR.z, label: 'Ins Badezimmer', show: () => hasR('bath'), run: () => I.switchRoom(BATH, { x: 0, z: 2.0 }) });
  I.addSpot(APT, { x: KITCHEN_DOOR.x, z: KITCHEN_DOOR.z + 0.4, label: 'In die Küche', show: () => hasR('kitchen'), run: () => I.switchRoom(KITCHEN, { x: 0, z: 2.0 }) });
  I.addSpot(BATH, { x: -1.6, z: -0.6, label: 'Entspannen', show: () => hasR('tub'), run: () => UI.toast('🛁 Blubb … herrlich. Ganz Nice City ist weit weg.', 3) });
  I.addSpot(BATH, { x: -1.3, z: 0.8, label: 'Saunieren', show: () => hasR('sauna'), run: () => UI.toast('🧖 85 °C – du schwitzt den ganzen Stress raus.', 3) });
  I.addSpot(KITCHEN, { x: -2.0, z: -1.7, label: 'Kochen', run: () => UI.toast('🍳 Es duftet nach Ropa Vieja – kubanisches Schmorgericht.', 3) });
  I.build(scene, { id: VILLA, title: 'Villa', ox: 600, oz: -2000, w: 24, d: 16, floor: '#f1ece2', wall: '#ffffff', entry: { x: -8, z: 6.6 }, exit: { x: -8 },
    zones: [[4, -8, 12, 0, '#3fc6e8']], walls: [[3.8, -8, 4.1, -2, 1.0]] });
  I.placeItem(VILLA, 'safe', I.FURN.safe(), 0.5, 7.2, Math.PI);
  I.addSpot(VILLA, { x: 0.5, z: 6.0, label: 'Tresor öffnen', run: () => openPanel('safe') });
  const F = I.FURN, V = (k, x, z, ry = 0) => I.placeItem(VILLA, k, F[k.replace(/\d$/, '')](), x, z, ry);
  V('sofa', -6, -2, Math.PI); V('tv', -6, -7.4); V('rug', -6, -4.5); V('table', -6, -4.5); V('bed', -10, 3.5); V('aquarium', -11.4, -3, Math.PI / 2);
  V('arcade', 1.5, -7.4); V('pc', -1.5, -7.4); V('plant1', -11, 7); V('plant2', 2.5, 7); V('flamingo1', 5, 2); V('flamingo2', 10, 2); V('dining', -1, 3.5); V('fridge', 2.5, -2, -Math.PI / 2);
  furnish();
  renoApply();
}

// ======================= Lackiererei „Pimp my Ride“ =======================
export const PAINT = { x: -142, z: -64 };   // auf Ricos Hof (Little Havana)
const PAINT_COLORS = ['#e63946', '#ff70a6', '#ffb703', '#06d6a0', '#00b4d8', '#3a86ff', '#8338ec', '#111111', '#f1faee', '#c0c0c0', '#d4a017', '#2f5d3a', '#ff7b00', '#90e0ef'];
const GLOW = [['#ff2fd6', 'Pink'], ['#00e5ff', 'Cyan'], ['#7CFF4F', 'Grün'], ['#ffd23f', 'Gold'], ['#8f5bff', 'Lila']];
function paintCar(v, upd) {
  const i = v.ownIdx >= 0 ? v.ownIdx : ownedVehicles.indexOf(v);
  if (i >= 0 && save.cars[i]) { Object.assign(save.cars[i], upd); persist(); }
}
function renderPaint(box) {
  const v = cur.v, dmg = Math.round(v.damage || 0);
  $('shopTitle').textContent = 'Pimp my Ride – Lackiererei';
  $('shopSub').textContent = `Zustand: ${dmg ? `${dmg} % beschädigt` : 'top in Schuss'}${v.owned ? ' · Dein eigenes Auto – Änderungen bleiben gespeichert.' : ' · Tipp: Bei eigenen Autos bleibt die Farbe gespeichert.'}`;
  const row = (icon, name, sub, price, ok, fn) => {
    const r = document.createElement('div'); r.className = 'srow';
    const sw = document.createElement('span'); sw.className = 'swatch'; if (icon.startsWith('#')) sw.style.background = icon; else { sw.textContent = icon; sw.style.fontSize = '18px'; }
    const info = document.createElement('div'); info.className = 'sname'; info.innerHTML = '<b></b><small></small>'; info.querySelector('b').textContent = name; info.querySelector('small').textContent = sub;
    const b = document.createElement('button'); b.className = 'pb small' + (ok ? ' main' : ''); b.textContent = price; b.disabled = !ok;
    b.onclick = (e) => { e.stopPropagation(); fn(); };
    r.append(sw, info, b); box.appendChild(r);
  };
  const pay = (n, fn) => { if (save.money < n) { UI.toast(`Dir fehlen noch $${n - save.money}.`); return; } addMoney(-n); fn(); renderShop(); };
  row('🔧', 'Reparieren', dmg ? 'Beulen raus, Motor wie neu' : 'Nichts zu tun', '$150', dmg > 0, () => pay(150, () => { E.repairVehicle(v); UI.toast('Wie neu!', 1.5); }));
  for (const c of PAINT_COLORS) row(c, c === v.color ? 'Aktuelle Farbe' : 'Neu lackieren', 'inkl. Reparatur', '$300', c !== v.color, () => pay(300, () => { E.recolorVehicle(v, c); E.repairVehicle(v); paintCar(v, { color: c }); }));
  for (const [c, n] of GLOW) row(c, `Neon-Unterboden ${n}`, 'Leuchtet nachts besonders schön', '$800', v.glowColor !== c, () => pay(800, () => { E.setUnderglow(v, c); paintCar(v, { neon: c }); }));
  if (v.glow) row('⚫', 'Neon ausbauen', '', 'Gratis', true, () => { E.setUnderglow(v, null); paintCar(v, { neon: null }); renderShop(); });
}

// ======================= Autohaus =======================
const ownedVehicles = [];
function parkSlot(i) { const L = W.SPOTS.motorsLot; return { x: L.x0 + 5 + (i % 6) * 8, z: L.z1 - 5 - Math.floor(i / 6) * 2.5 }; }
function spawnOwned(c, i) {
  const g = GA.bayForOwned(i), s = g || parkSlot(i);   // steht das Auto in der Garage, kommt es dorthin
  const v = E.spawnVehicle(scene, c.type, s.x, s.z, g ? g.h : Math.PI, c.color);
  if (c.neon) E.setUnderglow(v, c.neon);
  v.owned = true; v.ownIdx = i; ownedVehicles.push(v); return v;
}
function openCars() {
  cur = { kind: 'cars', sel: null, color: null };
  hooks.pause(true);
  renderShop(); $('shop').classList.add('on');
}
function buyCar(car, color) {
  if (save.money < car.price) { UI.toast(`Dir fehlen noch $${(car.price - save.money).toLocaleString('de-DE')}. Spiel weitere Missionen!`, 4); return; }
  addMoney(-car.price);
  save.cars.push({ type: car.type, color }); persist();
  spawnOwned(save.cars[save.cars.length - 1], save.cars.length - 1);
  renderShop();
  UI.toast(`Glückwunsch! Dein ${car.name} steht auf dem Parkplatz hinter dem Autohaus.`, 5);
}

// ======================= Aufbau in der Welt =======================
const rings = [];
function ring(x, z, color) {
  const g = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.13, 6, 24).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color }));
  g.position.set(x, 0.2, z); scene.add(g); rings.push(g); return g;
}
const turntables = [];
export function init(sc, h) {
  scene = sc; hooks = { ...hooks, ...h };
  if (!save.outfit) save.outfit = { ...DEFAULT_OUTFIT };
  if (!save.owned) save.owned = [];
  if (!save.cars) save.cars = [];
  // Lackiererei: leuchtender Ring zum Reinfahren + Schild
  { const ring = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.18, 6, 32), new THREE.MeshBasicMaterial({ color: '#ff2fd6' })); ring.rotation.x = Math.PI / 2; ring.position.set(PAINT.x, 0.12, PAINT.z); scene.add(ring); rings.push(ring);
    const sg = makeSign(['PIMP MY RIDE', 'Lackieren · Reparieren · Neon'], 7, 1.6, '#14102b', '#ff2fd6', '#00e5ff'); sg.position.set(PAINT.x, 4.2, PAINT.z - 5.5); scene.add(sg);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.4, 0.2), new THREE.MeshLambertMaterial({ color: '#444' })); post.position.set(PAINT.x, 1.7, PAINT.z - 5.6); scene.add(post); }
  // Läden: Schild, Markise, Kleiderständer, Eingangsring
  for (const s of W.SPOTS.shops) {
    const b = s.b, [fx, fz] = s.face;
    const w = fz ? b.x1 - b.x0 : b.z1 - b.z0;
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    const px = fx ? (fx < 0 ? b.x0 : b.x1) : cx, pz = fz ? (fz < 0 ? b.z0 : b.z1) : cz;
    const h = s.id === 'beach' ? 3.6 : s.id === 'havana' ? 5 : 6.5;
    const sign = makeSign([s.name.toUpperCase(), 'Mode · Hüte · Brillen'], Math.min(w * 0.9, 12), 1.5, '#ffffff', '#ff2f8f', '#00b4d8');
    sign.position.set(px + fx * 0.07, h - 0.9, pz + fz * 0.07); sign.rotation.y = Math.atan2(fx, fz); scene.add(sign);
    const awn = new THREE.Mesh(new THREE.BoxGeometry(fz ? w * 0.7 : 1.6, 0.1, fz ? 1.6 : w * 0.7), new THREE.MeshLambertMaterial({ color: '#00b4d8' }));
    awn.position.set(px + fx * 0.8, 2.6, pz + fz * 0.8); awn.rotation.set(fz * 0.25, 0, -fx * 0.25); scene.add(awn);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(fz ? w * 0.6 : 0.1, 1.8, fz ? 0.1 : w * 0.6), new THREE.MeshLambertMaterial({ color: '#bfe6ff', emissive: '#203040' }));
    glass.position.set(px + fx * 0.05, 1.5, pz + fz * 0.05); scene.add(glass);
    ring(s.x, s.z, 0x00e5ff);
  }
  // Autohaus: Schilder, Drehteller mit Ausstellungsautos, Kaufring
  const M = W.SPOTS.motors, L = W.SPOTS.motorsLot;
  for (const [z, ry] of [[M.z0 - 0.07, Math.PI], [M.z1 + 0.07, 0]]) {
    const sg = makeSign(['NICE CITY MOTORS', 'Neu- & Sportwagen · Barzahlung'], 18, 2.6, '#14102b', '#ffd23f', '#ff4fa8');
    sg.position.set((M.x0 + M.x1) / 2, 6.2, z); sg.rotation.y = ry; scene.add(sg);
  }
  CARS.forEach((car, i) => {
    const x = L.x0 + 6 + (i % 5) * 9, z = L.z0 + (i < 5 ? 13.5 : 25);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.25, 24), new THREE.MeshLambertMaterial({ color: '#d9dde1' }));
    disc.position.set(x, 0.12, z); disc.receiveShadow = true; scene.add(disc);
    const geos = G.vehicleGeo(car.type, car.colors[0]);
    const grp = new THREE.Group();
    const body = new THREE.Mesh(geos.body, G.carMat()); body.castShadow = true;
    grp.add(body, new THREE.Mesh(geos.lights, new THREE.MeshBasicMaterial({ vertexColors: true })));
    grp.position.set(x, 0.25, z); scene.add(grp); turntables.push(grp);
    const price = makeSign([`$${car.price.toLocaleString('de-DE')}`, car.name], 3.6, 1.2, '#ffffff', '#14102b', '#ffd23f');
    price.position.set(x, 3.2, z + 3.3); scene.add(price);
    W.addCirc(x, z, 3.2, 1.5);
  });
  ring(W.SPOTS.motorsBuy.x, W.SPOTS.motorsBuy.z, 0xffd23f);
  // Fenster-Knöpfe
  $('shopClose').onclick = closeShop;
  // Wohnung, Möbelhaus, Waffenladen, Villa: Schilder und Eingangsringe
  const sign = (b, face, lines, w, h, bg, fg, br) => {
    const [fx, fz] = face, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    const s = makeSign(lines, w, 1.6, bg, fg, br);
    s.position.set(fx ? (fx < 0 ? b.x0 : b.x1) + fx * 0.07 : cx, h, fz ? (fz < 0 ? b.z0 : b.z1) + fz * 0.07 : cz); s.rotation.y = Math.atan2(fx, fz); scene.add(s);
  };
  const S = W.SPOTS;
  sign(S.apartment.b, [1, 0], ['PALM APARTMENTS', 'Deine Wohnung'], 14, 12, '#ffffff', '#ff4fa8', '#2ec4b6');
  sign(S.furniture.b, [0, 1], ['CASA BONITA MÖBEL', 'Sofas · Betten · Deko'], 14, 4.6, '#fff3d6', '#c8643c', '#2a9d8f');
  sign(S.weapons.b, [0, -1], ['BULLSEYE WAFFEN', 'Bar auf die Hand'], 14, 3.8, '#1b1b1b', '#ff3b3b', '#ffd23f');
  sign(S.craft.b, [1, 0], ['HAMMER & SÖHNE', 'Handwerker · Umbau · Sanitär'], 12, 4.4, '#264653', '#ffd166', '#e76f51');
  { const vg = G.vehicleGeo('van', '#f4a261'); const van = new THREE.Group();
    van.add(new THREE.Mesh(vg.body, G.carMat()), new THREE.Mesh(vg.lights, new THREE.MeshBasicMaterial({ vertexColors: true })));
    van.position.set(S.craft.van.x, 0, S.craft.van.z); van.rotation.y = Math.PI / 2; van.children[0].castShadow = true; scene.add(van);
    W.addBox(S.craft.van.x - 2.8, S.craft.van.x + 2.8, S.craft.van.z - 1.1, S.craft.van.z + 1.1, 3); }
  const villaSign = makeSign(['ZU VERKAUFEN', 'Villa · $250.000'], 3, 1.2, '#ffffff', '#c0392b', '#c0392b');
  villaSign.position.set(S.villa.door.x + 1.5, 1.6, S.villa.door.z + 3); villaSign.rotation.y = Math.PI / 2; scene.add(villaSign);
  for (const d of [S.apartment.door, S.furniture.door, S.weapons.door, S.villa.door, S.craft.door]) ring(d.x, d.z, 0x00e5ff);
  buildHomes();
}
// Nach dem Laden eines Spielers: eigene Autos und Kleidung herstellen
export function onProfileLoaded() {
  if (!save.outfit) save.outfit = { ...DEFAULT_OUTFIT };
  if (!save.owned) save.owned = [];
  if (!save.cars) save.cars = [];
  for (const v of ownedVehicles) { if (E.state.player.inVeh === v) E.exitVehicle(); E.removeVehicle(scene, v); }
  ownedVehicles.length = 0;
  save.cars.forEach((c, i) => spawnOwned(c, i));
  applyOutfit(save.outfit);
  furnish(); renoApply();
}
export function refreshFurniture() { furnish(); }
export function afterReset() {
  save.outfit = { ...DEFAULT_OUTFIT }; save.owned = []; save.cars = []; save.reno = []; save.renoFloor = null; save.renoWall = null; persist(); furnish(); renoApply();
  for (const v of ownedVehicles) { if (E.state.player.inVeh === v) E.exitVehicle(); E.removeVehicle(scene, v); }
  ownedVehicles.length = 0;
  applyOutfit(save.outfit);
}
// Auswahl im Laden (von den Regalen, Tischen und Personen in den Innenräumen aufgerufen)
export function clothesAt(sid, slot) { const s = W.SPOTS.shops.find((q) => q.id === sid); openClothes(s, slot); }
export function furnitureAt(id) { cur = { kind: 'furniture', only: id }; hooks.pause(true); renderShop(); $('shop').classList.add('on'); }
export function weaponAt(id) { cur = { kind: 'weapons', only: id }; hooks.pause(true); renderShop(); $('shop').classList.add('on'); }
export function renoAt() { openPanel('reno'); }
export function context(p) {
  if (p.inVeh && !cur && !p.inVeh.def.water && Math.hypot(p.inVeh.x - PAINT.x, p.inVeh.z - PAINT.z) < 6 && Math.abs(p.inVeh.speed) < 3)
    return { label: 'Lackiererei', noWanted: true, run: () => { cur = { kind: 'paint', v: p.inVeh }; hooks.pause(true); renderShop(); $('shop').classList.add('on'); } };
  if (p.inVeh || cur) return null;
  for (const s of W.SPOTS.shops) if (Math.hypot(p.x - s.x, p.z - s.z) < 2.6) return { label: `${s.name} betreten`, noWanted: true, run: () => ST.enter('cl_' + s.id, { x: s.x, z: s.z, rot: 0 }) };
  const B = W.SPOTS.motorsBuy;
  if (Math.hypot(p.x - B.x, p.z - B.z) < 2.6) return { label: 'Autohaus', noWanted: true, run: () => openCars() };
  const S = W.SPOTS, near = (d) => Math.hypot(p.x - d.x, p.z - d.z) < 2.6;
  if (near(S.apartment.door)) return { label: 'Wohnung betreten', noWanted: true, run: () => { I.enter(APT, { x: S.apartment.door.x + 1.2, z: S.apartment.door.z, rot: Math.PI / 2 }); hooks.entered && hooks.entered(); } };
  if (near(S.furniture.door)) return { label: 'Möbelhaus betreten', noWanted: true, run: () => ST.enter('furn', { x: S.furniture.door.x, z: S.furniture.door.z, rot: 0 }) };
  if (near(S.weapons.door)) return { label: 'Waffenladen betreten', noWanted: true, run: () => ST.enter('weap', { x: S.weapons.door.x, z: S.weapons.door.z, rot: Math.PI }) };
  if (near(S.craft.door)) return { label: 'Handwerker betreten', noWanted: true, run: () => ST.enter('craft', { x: S.craft.door.x, z: S.craft.door.z, rot: Math.PI / 2 }) };
  if (near(S.villa.door)) return save.house
    ? { label: 'Villa betreten', noWanted: true, run: () => { I.enter(VILLA, { x: S.villa.door.x + 1.2, z: S.villa.door.z, rot: Math.PI / 2 }); hooks.entered && hooks.entered(); } }
    : { label: 'Villa ansehen', noWanted: true, run: () => openPanel('house') };
  return null;
}
export function update(dt, t) {
  for (const g of turntables) g.rotation.y += dt * 0.4;
  const s = 1 + Math.sin(t * 3) * 0.08;
  for (const r of rings) r.scale.set(s, 1, s);
}
export function mapMarkers() {
  const out = W.SPOTS.shops.map((s) => ({ x: s.x, z: s.z, color: '#00b4d8', label: 'K' }));
  out.push({ x: W.SPOTS.motorsBuy.x, z: W.SPOTS.motorsBuy.z, color: '#e0a800', label: 'A' });
  const S = W.SPOTS;
  out.push({ x: S.apartment.door.x, z: S.apartment.door.z, color: '#2ec4b6', label: '⌂', clamp: true });
  out.push({ x: S.furniture.door.x, z: S.furniture.door.z, color: '#c8643c', label: 'Mö' });
  out.push({ x: S.weapons.door.x, z: S.weapons.door.z, color: '#333333', label: 'W' });
  out.push({ x: PAINT.x, z: PAINT.z, color: '#ff2fd6', label: '🎨' });
  out.push({ x: S.craft.door.x, z: S.craft.door.z, color: '#e76f51', label: 'H' });
  for (const v of ownedVehicles) if (!v.driven) out.push({ x: v.x, z: v.z, color: '#ffd23f', label: '•', small: true });
  return out;
}
export function isOwned(v) { return !!v.owned; }
