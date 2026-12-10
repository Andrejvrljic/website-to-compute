// Treffpunkte: Café, Bar, Spielhalle, Diner, Bäckerei. Essen (heilt), Minispiele (Darts, Billard, Flipper, Schach)
// und Leute zum Kennenlernen – mit Herzen kann daraus eine feste Beziehung werden (FSK 12: Flirten, Dates, Händchenhalten).
import * as THREE from 'three';
import * as W from './world.js';
import * as M from './mission.js';
import * as E from './entities.js';
import * as UI from './ui.js';
import { makeSign } from './build.js';
import * as MG from './minigames.js';
import * as ST from './stores.js';
import { pick } from './noise.js';

export const VEN = [
  { id: 'cafe', name: 'Café Cubano', icon: '☕', R: { x0: -239, x1: -229, z0: -133, z1: -119 }, door: [-240.6, -126], face: [-1, 0], wall: '#f6bd60', trim: '#84a59d', neon: '#ff8a00',
    sign: ['CAFÉ CUBANO', 'Café · Sandwiches · Schach'], mood: 'Kubanische Musik, Kaffeeduft. An den Tischen hinten wird Schach gespielt – Don Ernesto wartet auf Gegner.', bg: 'linear-gradient(135deg,#7f5539,#e09f3e)',
    menu: [{ n: 'Café con leche', p: 5, hp: 15 }, { n: 'Pastelitos de guayaba', p: 8, hp: 25 }, { n: 'Cubano-Sandwich', p: 14, hp: 50 }],
    games: [{ g: 'chess', label: '♟️ Schach gegen Don Ernesto' }], people: ['ernesto'] },
  { id: 'lounge', name: 'Eight Ball Lounge', icon: '🎱', R: { x0: 30, x1: 42, z0: -59, z1: -41 }, door: [28.4, -50], face: [-1, 0], wall: '#3d405b', trim: '#e07a5f', neon: '#ff2fa0',
    sign: ['EIGHT BALL', 'Lounge · Billard · Darts'], mood: 'Gedimmtes Licht, Neonröhren, das Klacken der Billardkugeln. Ausgeschenkt werden nur Mocktails und Limo.', bg: 'linear-gradient(135deg,#240046,#ff2fa0)',
    menu: [{ n: 'Virgin Mojito', p: 6, hp: 10 }, { n: 'Nachos mit Käse', p: 9, hp: 30 }, { n: 'Club-Sandwich', p: 13, hp: 45 }],
    games: [{ g: 'pool', label: '🎱 Billard-Challenge' }, { g: 'darts', label: '🎯 Darts gegen Big Mike', foe: { name: 'Big Mike', skill: 0.45 } }], people: ['vale', 'mike'] },
  { id: 'arcade', name: 'Neon Arcade', icon: '🕹️', R: { x0: 281, x1: 295, z0: -121, z1: -111 }, door: [288, -109.4], face: [0, 1], wall: '#1b1b3a', trim: '#00e5ff', neon: '#00e5ff',
    sign: ['NEON ARCADE', 'Flipper · Spielhalle'], mood: 'Piepen, Blinken, Bässe. Am Flipper „Nice City Nights“ steht eine Highscore-Liste.', bg: 'linear-gradient(135deg,#03045e,#00e5ff)',
    menu: [{ n: 'Slushie', p: 4, hp: 8 }, { n: 'Popcorn', p: 5, hp: 15 }, { n: 'Hot Dog', p: 8, hp: 30 }],
    games: [{ g: 'pinball', label: '🕹️ Flipper „Nice City Nights“' }, { g: 'darts', label: '🎯 Elektro-Darts gegen Kiki', foe: { name: 'Kiki', skill: 0.3 } }], people: ['leo'] },
  { id: 'diner', name: 'Big Gator Diner', icon: '🍔', R: { x0: -119, x1: -109, z0: 135, z1: 149 }, door: [-107.4, 142], face: [1, 0], wall: '#e9f5db', trim: '#d62828', neon: '#d62828',
    sign: ['BIG GATOR DINER', 'Burger · Shakes · 24/7'], mood: 'Chrom, rote Sitzbänke, Jukebox. Trucker Hank sitzt an der Theke und hält sich für den besten Dartspieler Floridas.', bg: 'linear-gradient(135deg,#9d0208,#ffba08)',
    menu: [{ n: 'Milkshake', p: 6, hp: 15 }, { n: 'Gator-Burger mit Pommes', p: 15, hp: 60 }, { n: 'Pancakes mit Sirup', p: 10, hp: 40 }, { n: 'Familien-Platte', p: 30, hp: 100 }],
    games: [{ g: 'darts', label: '🎯 Darts gegen Trucker Hank', foe: { name: 'Trucker Hank', skill: 0.65 } }], people: ['hank'] },
  // Bäckerei von Bäckermeister Pepe (Auftraggeber der Mission „Die Bäckerei-Sabotage“) – Pepe steht rechts neben seinem Laden.
  // Nach der Mission gibt es bei Pepe alles zum halben Preis.
  { id: 'bakery', name: 'Bäckerei Pepe', icon: '🥐', R: { x0: -22, x1: -10, z0: -124, z1: -112 }, door: [-16, -110.4], face: [0, 1], wall: '#fff1d6', trim: '#c8843c', neon: '#ffb703',
    sign: ['BÄCKEREI PEPE', 'Brot · Brötchen · Kuchen'], mood: 'Es duftet nach frischem Brot. Hinter der Theke stapeln sich Brötchen, Croissants und Pan Cubano – Pepes Tochter Lucía bedient.', bg: 'linear-gradient(135deg,#9c6644,#ffd6a5)',
    discount: () => (M.save.finished || []).includes('k_satmung'), discountText: 'Pepe-Rabatt für Freunde: alles zum halben Preis!',
    menu: [{ n: 'Brötchen', p: 2, hp: 10 }, { n: 'Laugenbrezel', p: 3, hp: 12 }, { n: 'Schoko-Croissant', p: 4, hp: 15 }, { n: 'Käsebrötchen', p: 5, hp: 22 }, { n: 'Pan Cubano (ganzes Brot)', p: 6, hp: 30 }, { n: 'Erdbeerkuchen (Stück)', p: 6, hp: 28 }, { n: 'Donut mit Streuseln', p: 3, hp: 12 }, { n: 'Großes Frühstückspaket', p: 14, hp: 65 }],
    games: [], people: [] },
];

// ---------- Leute ----------
const PEOPLE = {
  ernesto: { name: 'Don Ernesto', emo: '👴🏼', role: 'Schachmeister, 78', talk: ['„In meiner Jugend in Havanna habe ich gegen Großmeister gespielt. Na ja – gegen einen. Und verloren.“', '„Schach ist wie das Leben: Wer nur angreift, vergisst seinen König.“', '„Die Dame ist stark. Aber ohne Bauern ist sie einsam.“'] },
  mike: { name: 'Big Mike', emo: '🧔🏾', role: 'Stammgast', talk: ['„Ich treffe immer Triple 20. Na gut – meistens daneben.“', '„Ruhig atmen, dann loslassen. So geht Darts.“'] },
  hank: { name: 'Trucker Hank', emo: '🧔🏻', role: 'Trucker', talk: ['„1.200 Meilen am Stück. Und dann ein Gator-Burger. Das ist Leben.“', '„Du willst mich im Darts schlagen? Viel Glück, Kleines.“'] },
  vale: { name: 'Valentina', emo: '👩🏽‍🦱', role: 'Medizinstudentin, Billard-Queen', date: true, game: 'pool',
    meet: { text: '(Eine junge Frau versenkt drei Kugeln mit einem Stoß und grinst dich an.) „Starrst du immer so, oder willst du auch mal spielen?“',
      o: [['„So einen Stoß hab ich noch nie gesehen. Bringst du mir das bei?“', 15, '„Ha! Charmant. Ich bin Valentina. Und ja – vielleicht.“'],
        ['„Ich wollte eigentlich nur eine Limo.“', 5, '„Ehrlich. Gefällt mir. Ich bin Valentina.“'],
        ['„Ich bin übrigens der gefährlichste Gangster der Stadt.“', -5, '„Aha. Und ich bin die Königin von England. Ich heiße Valentina, Mister Gefährlich.“']] },
    topics: [
      { q: '„Ich lerne gerade für meine Anatomie-Prüfung. 206 Knochen. Weißt du, wie viele davon in der Hand sind?“', o: [['„Ziemlich viele – über 25, oder?“', 8, '„27! Nicht schlecht.“'], ['„Keine Ahnung, aber ich frag dich ab.“', 6, '„Deal. Du bist süß.“'], ['„Lernen ist was für Streber.“', -4, '„Dann viel Spaß beim Arzt, der nicht gelernt hat.“']] },
      { q: '„Was machst du eigentlich so, wenn du nicht in Bars rumhängst?“', o: [['„Ich hab gerade einer Bäckerei geholfen, Saboteure zu überführen.“', 8, '„Du bist also so eine Art Detektiv? Spannend!“'], ['„Autos. Schnelle Autos.“', 4, '„Typisch.“'], ['„Geht dich nichts an.“', -5, '„Okaaay. Geheimnisvoll ist das jetzt nicht.“']] },
      { q: '„Strand oder Everglades?“', o: [['„Everglades – bei Sonnenuntergang, mit dir.“', 9, '(Sie wird ein bisschen rot.) „Hm. Klingt nicht schlecht.“'], ['„Strand, ganz klar.“', 5, '„Langweilig, aber okay.“'], ['„Hauptsache keine Alligatoren.“', 6, '„Haha, da hast du recht.“']] },
    ],
    dates: [
      { where: 'Abendessen im Café Cubano', cost: 40, text: '(Ihr esst Cubano-Sandwiches und Valentina erzählt von ihrer Familie in Havanna.)', o: [['Zuhören und nachfragen', 18, '„Du hörst wirklich zu. Das machen nicht viele.“'], ['Die ganze Zeit von dir erzählen', 6, '„… und dann? Ach so, immer noch du.“']] },
      { where: 'Sonnenuntergang am Strand', cost: 0, text: '(Ihr lauft barfuß am Wasser entlang. Am Horizont geht die Sonne unter.)', o: [['Ihre Hand nehmen', 20, '(Sie lächelt und hält deine Hand fest.)'], ['Ein Wettrennen vorschlagen', 12, '„Du hast verloren! Revanche nächstes Mal.“']] },
      { where: 'Flipper-Abend in der Neon Arcade', cost: 15, text: '(Ihr spielt abwechselnd. Valentina ist erschreckend gut.)', o: [['Sie anfeuern', 15, '„Mit dir macht sogar Verlieren Spaß. Also – für dich.“'], ['Schummeln, damit du gewinnst', -6, '„Ernsthaft? Ich hab’s gesehen.“']] },
    ],
    ask: '„Valentina … ich mag dich echt gern. Willst du mit mir zusammen sein?“', yes: '(Valentina lacht, dann küsst sie dich auf die Wange.) „Ich dachte schon, du fragst nie. Ja!“ 💕' },
  leo: { name: 'Leo', emo: '👨🏻‍🦰', role: 'baut Drohnen, Flipper-Champion', date: true, game: 'pinball',
    meet: { text: '(Ein Typ mit Kopfhörern steht am Flipper und knackt gerade seinen eigenen Rekord.) „Hey – willst du gleich ran? Ich bin eh gleich fertig. Ich bin Leo.“',
      o: [['„Wahnsinn, dein Highscore! Wie machst du das?“', 15, '„Timing. Und viel zu viel Freizeit. Haha.“'], ['„Klar, danke.“', 5, '„Gern. Viel Glück!“'], ['„Flipper ist doch was für Kinder.“', -5, '„Und trotzdem stehst du in einer Spielhalle …“']] },
    topics: [
      { q: '„Ich bau gerade eine Drohne, die Funksignale messen kann. Weißt du, auf welcher Frequenz WLAN funkt?“', o: [['„2,4 oder 5 Gigahertz!“', 9, '„Genau! Endlich mal jemand, der Ahnung hat.“'], ['„Erklär’s mir.“', 6, '„Gern – Mikrowellen, gleicher Bereich wie die Küchen-Mikrowelle!“'], ['„Nerd-Kram.“', -4, '„Nerd-Kram, der deine Handy-Videos überträgt.“']] },
      { q: '„Lieblingsort in Nice City?“', o: [['„Das Dach vom Hafen – bei Nacht.“', 8, '„Oh, das muss ich sehen. Mit dir.“'], ['„Die Neon Arcade natürlich.“', 6, '„Gute Antwort!“'], ['„Weit weg von hier.“', -3, '„Autsch.“']] },
      { q: '„Ehrlich: Bist du eher Profi oder Kleinkrimineller?“', o: [['„Ich arbeite mich hoch.“', 8, '„Ehrgeizig. Mag ich.“'], ['„Profi. Natürlich.“', 5, '„Na dann.“'], ['„Kriminell? Ich? Nie.“', 6, '„Haha, klar.“']] },
    ],
    dates: [
      { where: 'Drohnenflug über der Bay', cost: 0, text: '(Leo lässt seine Drohne aufsteigen. Auf dem Bildschirm seht ihr Nice City von oben leuchten.)', o: [['Fragen, wie die Drohne funktioniert', 18, '„Du willst das echt wissen? Okay – also …“ (Er strahlt.)'], ['Die Drohne selbst steuern wollen', 10, '„Vorsicht, die Palme! … Puh. Knapp.“']] },
      { where: 'Burger im Big Gator Diner', cost: 30, text: '(Ihr teilt euch eine Familien-Platte und lacht über Trucker Hank.)', o: [['Ihm die letzte Pommes überlassen', 16, '„Das ist wahre Zuneigung.“'], ['Die letzte Pommes klauen', 8, '„Hey! … Okay, die gönn ich dir.“']] },
      { where: 'Mondschein am Lummus Park', cost: 0, text: '(Ihr sitzt im Sand. Die Wellen rauschen.)', o: [['Seine Hand nehmen', 20, '(Leo wird rot und lächelt.)'], ['Über die Sterne reden', 14, '„Du weißt, dass das Licht da oben Jahre unterwegs war?“']] },
    ],
    ask: '„Leo … ich mag dich echt gern. Willst du mit mir zusammen sein?“', yes: '(Leo grinst über das ganze Gesicht und umarmt dich.) „Ja! Endlich hast du gefragt!“ 💙' },
};

// ---------- Zustand ----------
const $ = (id) => document.getElementById(id);
const today = () => new Date().toDateString();
const R = () => { if (!M.save.rel || typeof M.save.rel !== 'object') M.save.rel = {}; return M.save.rel; };
const rel = (id) => R()[id] || (R()[id] = { h: 0, met: false, partner: false, lastTalk: 0, lastDate: 0, gift: '' });
const partner = () => Object.keys(R()).find((k) => R()[k].partner) || null;
const wins = () => { const s = M.save; if (!s.mgw || s.mgw.d !== today()) s.mgw = { d: today() }; return s.mgw; };
let hooks = { pause: () => {}, hide: () => {}, wanted: () => 0 }, cur = null, ring = [];

// ---------- Gebäude ----------
function buildVenue(scene, v) {
  const { R: b, face: [fx, fz] } = v, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, w = b.x1 - b.x0, d = b.z1 - b.z0, h = 6.5;
  const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
  const add = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = true; o.receiveShadow = true; scene.add(o); return o; };
  add(new THREE.BoxGeometry(w, h, d), mat(v.wall), cx, h / 2, cz);
  add(new THREE.BoxGeometry(w + 0.6, 0.7, d + 0.6), mat(v.trim), cx, h + 0.35, cz);
  const ry = Math.atan2(fx, fz), hw = w / 2, hd = d / 2, fw = fx ? d : w;          // Fassadenbreite
  const F = (off, y, along = 0) => [cx + fx * (fx ? hw + off : 0) + (fx ? 0 : along), y, cz + fz * (fz ? hd + off : 0) + (fx ? along : 0)];
  const glass = new THREE.MeshLambertMaterial({ color: '#1d2d44', emissive: new THREE.Color(v.neon), emissiveIntensity: 0.25 });
  for (const s of [-1, 1]) { const p = F(0.05, 2.4, s * fw * 0.28); add(new THREE.BoxGeometry(fx ? 0.1 : fw * 0.32, 2.6, fx ? fw * 0.32 : 0.1), glass, ...p); }
  const pd = F(0.06, 1.6); add(new THREE.BoxGeometry(fx ? 0.12 : 1.8, 3.2, fx ? 1.8 : 0.12), mat('#2b2118'), ...pd);
  // Markise in Streifen
  for (let k = 0; k < 6; k++) { const a = -fw / 2 + 0.5 + k * (fw - 1) / 5; const p = F(1.0, 3.9, a); const o = add(new THREE.BoxGeometry(fx ? 2 : (fw - 1) / 6, 0.12, fx ? (fw - 1) / 6 : 2), mat(k % 2 ? '#ffffff' : v.trim), ...p); if (fx) o.rotation.z = -fx * 0.25; else o.rotation.x = fz * 0.25; }
  const sg = makeSign(v.sign, Math.min(fw - 1, 10), 1.9, '#120a1f', v.neon, v.neon);
  const sp = F(0.12, 5.3); sg.position.set(...sp); sg.rotation.y = ry; scene.add(sg);
  W.addBox(b.x0, b.x1, b.z0, b.z1, h + 1, 'bld');
  const r = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.12, 6, 24).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: v.neon }));
  r.position.set(v.door[0], 0.2, v.door[1]); scene.add(r); ring.push(r);
}

// ---------- Panel ----------
const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const money = () => M.save.money;
function pay(n) { if (money() < n) { UI.toast(`Dafür reicht dein Geld nicht ($${n}).`, 2.5); return false; } if (n) M.addMoney(-n); return true; }
const hearts = (n) => '♥'.repeat(Math.round(Math.min(100, Math.max(0, n)) / 20)) + '♡'.repeat(5 - Math.round(Math.min(100, Math.max(0, n)) / 20));
let mode = 'full';   // full = alles; menu = nur Bestellen; talk/game = vom Innenraum aus gestartet
function greet(v) { const P = partner(); if (P && v.people.includes(P)) { const r = rel(P); if (r.gift !== today()) { r.gift = today(); M.addMoney(250); UI.toast(`${PEOPLE[P].name} steckt dir $250 zu: „Für Benzin, Schatz.“`, 3.5); } } }
function open(v, md = 'full') {
  cur = v; mode = md; hooks.pause(true);
  render();
  if (cur) $('venue').classList.add('on');
}
function close() { $('venue').classList.remove('on'); cur = null; hooks.pause(false); M.persist(); }
function render(chat) {
  const v = cur, box = $('venueBody'); box.innerHTML = '';
  $('venueTitle').textContent = `${v.icon} ${v.name}`;
  const scene = h('div', 'vScene'); scene.style.background = v.bg; scene.append(h('span', 'vBig', v.icon), h('p', null, v.mood)); box.appendChild(scene);
  if (chat) { box.appendChild(chat); return; }
  if (mode === 'talk' || mode === 'game') { close(); return; }
  const sec = (title) => { box.appendChild(h('div', 'vSec', title)); const g = h('div', 'vGrid'); box.appendChild(g); return g; };
  const hp = E.state.player.hp;
  const g1 = sec(`🍽️ Bestellen · Gesundheit ${Math.round(hp)} % · $${money()}`);
  const disc = v.discount && v.discount();
  if (disc) g1.before(h('div', 'vSec', `🎉 ${v.discountText}`));
  for (const m of v.menu) {
    const pr = disc ? Math.max(1, Math.ceil(m.p / 2)) : m.p;
    const b = h('button', 'vBtn'); b.append(h('b', null, m.n), h('small', null, `${disc ? `$${pr} statt $${m.p}` : `$${pr}`} · +${m.hp} Gesundheit`));
    b.onclick = () => { if (!pay(pr)) return; E.healPlayer(m.hp); UI.toast(`Lecker! ${m.n}. Gesundheit ${Math.round(E.state.player.hp)} %.`, 2.5); render(); };
    g1.appendChild(b);
  }
  if (mode === 'menu') return;
  if (!v.games.length && !v.people.length) return;
  const g2 = sec('🎮 Spielen');
  for (const gm of v.games) { const b = h('button', 'vBtn'); b.append(h('b', null, gm.label), h('small', null, rewardText(gm))); b.onclick = () => play(gm); g2.appendChild(b); }
  const g3 = sec('👥 Leute hier');
  for (const id of v.people) {
    const p = PEOPLE[id], r = rel(id), b = h('button', 'vBtn person');
    b.append(h('b', null, `${p.emo} ${p.name}`), h('small', null, p.date ? (r.partner ? `💕 ${p.name === 'Leo' ? 'Dein Freund' : 'Deine Freundin'}` : r.met ? `${hearts(r.h)} · ${p.role}` : 'Noch nicht kennengelernt') : p.role));
    b.onclick = () => talk(id); g3.appendChild(b);
  }
}
function rewardText(gm) {
  if (gm.g === 'chess') return 'Sieg: $100 (leicht) · $300 (mittel) · $800 (schwer)';
  if (gm.g === 'pool') return 'Alle 7 Kugeln in max. 14 Stößen: $200';
  if (gm.g === 'pinball') return '3.000 Punkte: $150, Bonus je Punkte';
  return 'Einsatz $20 · Sieg: $120';
}
function reward(gm, key, n, msg) {
  const w = wins(); w[key] = (w[key] || 0) + 1;
  if (w[key] > 3) { UI.toast(`${msg} (Heute gibt’s dafür kein Preisgeld mehr – morgen wieder.)`, 3.5); return; }
  M.addMoney(n); UI.toast(`${msg} +$${n}`, 3);
}
function play(gm, withP) {
  const back = (res) => { if (!cur) return; afterGame(gm, res, withP); };
  $('venue').classList.remove('on');
  const done = (res) => { $('venue').classList.add('on'); back(res || {}); };
  if (gm.g === 'chess') { chooseLevel((lvl) => MG.chess({ level: lvl, foe: 'Don Ernesto' }, (r) => { if (r.win) reward(gm, 'chess_' + lvl, { leicht: 100, mittel: 300, schwer: 800 }[lvl], `Schachmatt! Don Ernesto gratuliert.`); else if (r.draw) UI.toast('Remis – Don Ernesto nickt anerkennend.', 3); done(r); }), () => { if (mode === 'full') $('venue').classList.add('on'); else close(); }); return; }
  if (gm.g === 'pool') return MG.pool({ shots: 14 }, (r) => { if (r.win) reward(gm, 'pool', 200, 'Tisch abgeräumt!'); done(r); });
  if (gm.g === 'pinball') return MG.pinball({ goal: withP ? 2500 : 3000 }, (r) => { if (r.score >= 3000 || (withP && r.score >= 2500)) reward(gm, 'pin', Math.min(400, 150 + Math.floor((r.score - 3000) / 50)), `${r.score} Punkte!`); done(r); });
  if (gm.g === 'darts') { if (!withP && !pay(20)) { if (mode === 'full') $('venue').classList.add('on'); else close(); return; } return MG.darts({ foe: gm.foe }, (r) => { if (r.win && !withP) reward(gm, 'darts_' + gm.foe.name, 120, `Du schlägst ${gm.foe.name}!`); done(r); }); }
}
function chooseLevel(go, cancel) {
  const o = h('div', 'mgOv'); const c = h('div', 'mgPick');
  c.append(h('h3', null, '♟️ Gegen Don Ernesto'), h('p', null, 'Welche Stärke?'));
  for (const [k, l] of [['leicht', 'Leicht – Ernesto ist müde'], ['mittel', 'Mittel'], ['schwer', 'Schwer – Ernesto in Bestform']]) { const b = h('button', 'pb', l); b.onclick = () => { o.remove(); go(k); }; c.appendChild(b); }
  const x = h('button', 'pb main', 'Doch nicht'); x.onclick = () => { o.remove(); cancel(); }; c.appendChild(x);
  o.appendChild(c); document.body.appendChild(o);
}
function afterGame(gm, res, withP) {
  if (withP && !res.quit) { const r = rel(withP), add = res.win ? 14 : 10; r.h += add; r.lastDate = Date.now(); M.persist(); chat(withP, `${PEOPLE[withP].emo} ${res.win ? '„Okay, du warst gut. Richtig gut.“' : '„Ha! Nächstes Mal vielleicht. Hat trotzdem Spaß gemacht.“'} (+${add} ♥)`, [['Zurück', () => render()]]); return; }
  render();
}

// ---------- Gespräche ----------
function chat(id, text, opts) {
  const p = PEOPLE[id], c = h('div', 'vChat');
  c.append(h('div', 'vWho', `${p.emo} ${p.name}`), h('p', 'vSay', text));
  const g = h('div', 'vOpts'); for (const [t, fn] of opts) { const b = h('button', 'pb', t); b.onclick = fn; g.appendChild(b); } c.appendChild(g);
  render(c);
}
function choice(id, text, o, after) {
  chat(id, text, shuffle(o).map(([t, v, ans]) => [t, () => { const r = rel(id); r.h = Math.max(0, r.h + v); M.persist(); chat(id, `${ans}${v ? `  (${v > 0 ? '+' : ''}${v} ♥)` : ''}`, [['Weiter', () => (after ? after() : talk(id))]]); }]));
}
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
function talk(id) {
  const p = PEOPLE[id], r = rel(id);
  if (!p.date) {
    const opts = [['Plaudern', () => chat(id, p.talk[Math.floor(Math.random() * p.talk.length)], [['Zurück', () => render()]])]];
    for (const gm of cur.games) if ((gm.foe && gm.foe.name === p.name) || (gm.g === 'chess' && id === 'ernesto')) opts.unshift([`Herausfordern: ${gm.label}`, () => play(gm)]);
    opts.push(['Zurück', () => render()]);
    return chat(id, `${p.role}. ${p.talk[0]}`, opts);
  }
  if (!r.met) { r.met = true; return choice(id, p.meet.text, p.meet.o); }
  const P = partner(), opts = [];
  const cool = (t, ms) => Date.now() - t > ms;
  opts.push(['💬 Quatschen', () => { if (!cool(r.lastTalk, 60e3)) return chat(id, '„Wir haben doch gerade erst geredet. Erzähl mir lieber gleich mehr – nach einer Runde Spielen?“', [['Okay', () => talk(id)]]); r.lastTalk = Date.now(); const t = p.topics[Math.floor(Math.random() * p.topics.length)]; choice(id, t.q, t.o); }]);
  const gm = cur.games.find((g) => g.g === p.game) || cur.games[0];
  opts.push([`🎮 Zusammen spielen (${gm.label.replace(/^\S+ /, '')})`, () => play(gm, id)]);
  opts.push(['🥤 Etwas ausgeben ($15, +6 ♥)', () => { if (!pay(15)) return; r.h += 6; M.persist(); chat(id, `${p.emo} „Danke! Das ist lieb.“ (+6 ♥)`, [['Weiter', () => talk(id)]]); }]);
  if (r.h >= 40 || r.partner) opts.push(['🌅 Date vorschlagen', () => {
    if (!cool(r.lastDate, 180e3)) return chat(id, '„Wir hatten doch gerade erst ein Date! Lass uns das nächste in ein paar Minuten machen.“', [['Okay', () => talk(id)]]);
    chat(id, '„Gern! Was schlägst du vor?“', [...p.dates.map((d) => [`${d.where}${d.cost ? ` ($${d.cost})` : ''}`, () => { if (!pay(d.cost)) return; r.lastDate = Date.now(); choice(id, d.text, d.o, () => talk(id)); }]), ['Doch nicht', () => talk(id)]]);
  }]);
  if (!r.partner && r.h >= 100 && !P) opts.push(['💕 Fragen, ob ihr zusammen sein wollt', () => chat(id, p.ask, [['…', () => { r.partner = true; M.persist(); chat(id, p.yes + '\n\nAb jetzt: Besuch sie/ihn täglich für ein kleines Geschenk – und wenn die Polizei dich sucht, versteckt ' + (id === 'leo' ? 'er' : 'sie') + ' dich hier.', [['💕', () => talk(id)]]); }]])]);
  if (r.partner && hooks.wanted() > 0) opts.unshift(['🚨 „Die Polizei ist hinter mir her!“', () => {
    if (!cool(r.hide || 0, 600e3)) return chat(id, '„Schon wieder?! Ich hab dich doch gerade erst versteckt. Diesmal musst du allein klarkommen.“', [['Okay …', () => talk(id)]]);
    r.hide = Date.now(); hooks.hide(); chat(id, `${p.emo} „Schnell, hier hinter die Theke!“ (Die Polizei fährt vorbei und verliert deine Spur.)`, [['Danke!', () => talk(id)]]);
  }]);
  if (P && P !== id && r.h >= 60) opts.push(['(Du bist schon vergeben.)', () => talk(id)]);
  opts.push(['Zurück', () => render()]);
  const st = r.partner ? `💕 Ihr seid zusammen.` : `${hearts(r.h)} (${Math.min(100, r.h)}/100)`;
  chat(id, `${p.role}. ${st}${!r.partner && r.h < 40 ? '\nTipp: Quatschen, spielen und ausgeben lässt die Herzen steigen. Ab 40 ♥ sind Dates möglich, ab 100 ♥ kannst du fragen.' : ''}`, opts);
}

// ---------- Schnittstelle ----------
export function init(scene, h2) {
  hooks = { ...hooks, ...h2 };
  for (const v of VEN) buildVenue(scene, v);
  $('venueClose').onclick = close;
}
export function context(p) {
  if (p.inVeh || cur) return null;
  for (const v of VEN) if (Math.hypot(p.x - v.door[0], p.z - v.door[1]) < 2.6) return { label: `${v.name} betreten`, run: () => { ST.enter('v_' + v.id, { x: v.door[0], z: v.door[1], rot: 0 }); greet(v); } };
  return null;
}
export function update(t) { const s = 1 + Math.sin(t * 3) * 0.08; for (const r of ring) r.scale.set(s, 1, s); }
export function mapMarkers() { return VEN.map((v) => ({ x: v.door[0], z: v.door[1], color: '#ff6fb5', label: v.icon })); }
export const places = () => VEN.map((v) => ({ x: v.door[0], z: v.door[1], label: v.icon, name: v.games.length ? `${v.name} (${v.games.map((g) => g.label.split(' ')[1]).join(', ')})` : v.name }));
const vById = (id) => VEN.find((v) => v.id === id);
export function orderAt(id) { open(vById(id), 'menu'); }
export function gameAt(id, gi) { cur = vById(id); mode = 'game'; hooks.pause(true); play(cur.games[gi]); }
export function talkAt(id, pid) { cur = vById(id); mode = 'talk'; hooks.pause(true); $('venue').classList.add('on'); talk(pid); }
export function jukebox() { UI.toast(pick(['🎵 Die Jukebox spielt Surf-Rock aus den 60ern.', '🎵 Ein alter Mambo dröhnt aus der Jukebox.', '🎵 Disco! Trucker Hank wippt mit dem Fuß.']), 3); }
export const debug = { VEN, PEOPLE, open, rel, talk, play: (i) => play(cur.games[i]) };
