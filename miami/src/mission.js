// Spielsysteme: Geld, feste Figuren (NPCs), Dialoge, Autohändler und die Mission „Ein guter Start“.
// Neue Missionen: weitere Figuren mit spawnNPC anlegen und Dialogknoten im Objekt DLG ergänzen.
import * as THREE from 'three';
import * as W from './world.js';
import * as E from './entities.js';
import * as UI from './ui.js';
import { WISSEN } from './kwissen.js';
import { rand, pick } from './noise.js';
import * as I from './interior.js';
import { box as GB } from './geo.js';

let scene = null, hooks = { pause: () => {}, sound: () => {} };

// ======================= Spielstand & Geld =======================
// Jeder Spieler (Name) hat einen eigenen Spielstand im Browser dieses Geräts – kein Konto, kein Server.
const PKEY = 'niceCity.profiles';
let KEY = null;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch (_) { return false; } },
};
const keyFor = (n) => 'niceCity.save.' + n.trim().toLowerCase();
export function profiles() { try { return JSON.parse(store.get(PKEY) || '[]'); } catch (_) { return []; } }
function touchProfile() {
  if (!save.name) return;
  const list = profiles().filter((p) => p.name.toLowerCase() !== save.name.toLowerCase());
  list.unshift({ name: save.name, money: save.money + (save.bank || 0), done: save.done ? 1 : 0, m: (save.finished || []).length, t: Date.now() });
  store.set(PKEY, JSON.stringify(list.slice(0, 60)));
}
export function loadProfile(name) {
  name = name.trim().slice(0, 20);
  KEY = keyFor(name);
  let raw = store.get(KEY);
  if (!raw && profiles().length === 0) raw = store.get('niceCity.save');   // Spielstand der Vorversion übernehmen
  for (const k of Object.keys(save)) delete save[k];
  Object.assign(save, fresh());
  if (raw) { try { Object.assign(save, JSON.parse(raw)); } catch (_) {} }
  migrate();
  save.name = name;
  persist(); refresh(); UI.setMoney(save.money, 0); UI.setBank(save.bank || 0);
  return !!raw;
}
export function exportCode() { return btoa(unescape(encodeURIComponent(JSON.stringify(save)))); }
export function importCode(code) {
  const data = JSON.parse(decodeURIComponent(escape(atob(code.replace(/\s+/g, '')))));
  if (typeof data !== 'object' || typeof data.money !== 'number') throw new Error('kein gültiger Code');
  const name = save.name;
  for (const k of Object.keys(save)) delete save[k];
  Object.assign(save, fresh(), data, { name });
  migrate();
  persist(); refresh(); UI.setMoney(save.money, 0); UI.setBank(save.bank || 0);
}
// Spielstand aus der Cloud übernehmen (Multiplayer); der lokale Name bleibt
export function importData(data) {
  if (!data || typeof data !== 'object' || typeof data.money !== 'number') throw new Error('kein gültiger Spielstand');
  const name = save.name;
  for (const k of Object.keys(save)) delete save[k];
  Object.assign(save, fresh(), JSON.parse(JSON.stringify(data)), { name });
  migrate();
  persist(); refresh(); UI.setMoney(save.money, 0); UI.setBank(save.bank || 0);
}
const fresh = () => ({ v: 2, finished: [], gen: {}, money: 0, stage: 0, found: [], score: 0, total: 0, done: false, missions: 0, sold: 0, kind: 0, lastSale: 0, outfit: null, owned: [], cars: [], furniture: [], weapons: [], house: false, bigfoot: false });
// Lehrkraft-Modus: Link mit #lehrer öffnen – Freischaltungen ohne Missionsanzahl
export const TEACHER = /lehrer/i.test(location.hash);
export const missionsDone = () => (TEACHER ? 999 : save.missions || 0);
export const save = fresh();
function migrate() {
  if ((save.v || 1) < 2) {   // alte Mission (Garten-Version) → neue Haus-Version
    if (save.done) save.missions = Math.max(1, save.missions || 0);
    else { save.stage = 0; save.found = []; }
    save.v = 2;
  }
  for (const k of ['furniture', 'weapons', 'owned', 'cars', 'found', 'finished']) if (!Array.isArray(save[k])) save[k] = [];
  if (!save.gen || typeof save.gen !== 'object') save.gen = {};
  if (!Array.isArray(save.log)) save.log = [];
  if (!save.kurs || typeof save.kurs !== 'object') save.kurs = {};
  if (!save.track || typeof save.track !== 'object') save.track = {};
}
export const currentName = () => save.name || '';
let trkOf = () => (save.track || {}).genetik || null;
export function setTrackResolver(f) { trkOf = f; }
function logEntry(id, title, facts) { if (!Array.isArray(save.log)) save.log = []; if (!save.log.some((e) => e.id === id)) save.log.push({ id, title, t: Date.now(), trk: trkOf(id), facts: facts || [] }); }
const persistHooks = [];
export function onPersist(f) { persistHooks.push(f); }   // z. B. Cloud-Sicherung im Multiplayer (mp.js)
export function persist() { if (!KEY) return; store.set(KEY, JSON.stringify(save)); touchProfile(); for (const f of persistHooks) { try { f(save); } catch (_) {} } }
export function addMoney(n) { save.money += n; persist(); UI.setMoney(save.money, n); if (n > 0) hooks.sound('cash'); }
export function resetSave() {
  const name = save.name;
  Object.assign(save, fresh(), { name }); persist(); UI.setMoney(0, 0); UI.setBank(0); refresh(); hooks.onReset && hooks.onReset();
  UI.toast('Spielstand zurückgesetzt – die Mission kann neu gespielt werden.');
}

// ======================= Feste Figuren =======================
const npcs = [];
function spawnNPC(id, name, x, z, rot, cols, opts = {}) {
  const { g, parts } = E.makePersonGroup(cols, !!opts.shades);
  const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
  if (opts.belly) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.4, 0.26), mat(cols.shirt)); b.position.set(0, 0.26, 0.2); b.castShadow = true; parts.torso.add(b); }
  if (opts.longHair) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.42, 0.12), mat(cols.hair)); h.position.set(0, 0.24, -0.2); parts.head.add(h); }
  if (opts.cigarette) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.14), mat('#f2f2f2')); c.position.set(0, -0.68, 0.08); parts.armR.add(c);
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.03), new THREE.MeshBasicMaterial({ color: 0xff5a1f })); e.position.set(0, -0.68, 0.16); parts.armR.add(e);
  }
  if (opts.clipboard) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.03), mat('#8b5a2b')); c.position.set(0, -0.6, 0.15); c.rotation.x = 0.4; parts.armL.add(c); }
  const y = opts.y || 0;
  g.position.set(x, y, z); g.rotation.y = rot; scene.add(g);
  W.addCirc(x, z, 0.45 * (opts.scale || 1), 2.5 + y);
  if (opts.scale) g.scale.setScalar(opts.scale);
  const n = { id, name, x, z, y, rot, baseRot: rot, g, parts, phase: rand(0, 6), opts };
  npcs.push(n); return n;
}
function updateNPCs(dt, p) {
  for (const n of npcs) {
    const d = Math.hypot(p.x - n.x, p.z - n.z);
    // Entfernte Figuren werden gar nicht gezeichnet (wichtig bei vielen Missionen)
    const vis = (!n.opts.show || n.opts.show()) && d < 170;
    n.g.visible = vis;
    if (d > 90 || !vis) continue;
    n.phase += dt;
    const want = d < 7 && !p.inVeh ? Math.atan2(p.x - n.x, p.z - n.z) : n.baseRot;
    let diff = want - n.rot; while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
    n.rot += diff * Math.min(1, dt * 4);
    n.g.rotation.y = n.rot;
    const s = Math.sin(n.phase * 1.6) * 0.05;
    n.parts.armL.rotation.x = s; n.parts.armR.rotation.x = -s;
    if (n.opts.cigarette) n.parts.armR.rotation.x = (n.phase % 7) < 1.4 ? -2.2 : -0.1;
    if (n.opts.clipboard) n.parts.armL.rotation.x = -0.9;
    n.parts.head.rotation.x = Math.sin(n.phase * 0.7) * 0.04;
  }
}

// ======================= Jennys Haus (Innenraum) =======================
const HOUSE = 'jenny';
const EVID = ['alk', 'rauch', 'opioid', 'pass', 'handy'];          // nötige Beweise
const evCount = () => EVID.filter((e) => save.found.includes(e)).length;
function buildJennyHouse() {
  I.build(scene, {
    id: HOUSE, title: 'Jennys Haus', ox: 300, oz: -2000, w: 20, d: 12, floor: '#a67c52', wall: '#efe6d2',
    entry: { x: -6, z: 4.6 }, exit: { x: -6 },
    zones: [[0, -6, 10, 0, '#d9d4c7'], [0, 0, 4, 6, '#bfe6ff'], [4, 0, 10, 6, '#c9a98a']],
    walls: [[-0.12, -6, 0.12, -3, 1.2], [-0.12, -1.5, 0.12, 0, 1.2], [-0.12, 0, 0.12, 2, 1.2], [-0.12, 3.4, 0.12, 6, 1.2],
      [0, -0.12, 6.4, 0.12, 1.2], [8, -0.12, 10, 0.12, 1.2], [3.88, 0, 4.12, 6, 1.2]],
  });
  const F = I.FURN, P = (k, geo, x, z, ry = 0, y = 0) => I.placeItem(HOUSE, k, geo, x, z, ry, y);
  P('sofa', F.sofa(), -6, -4.6); P('rug', F.rug(), -6, -2.6); P('table', F.table(), -6, -2.6); P('mess1', F.mess(), -6, -2.6, 0, 0.46);
  P('tv', F.tv(), -6, -0.4, Math.PI); P('shelf', F.shelf(), -9.6, 2.5, Math.PI / 2); P('mess2', F.mess(), -3, -4.2); P('plant', F.plant(), -9.2, -5.2);
  P('counter', F.counter(), 4.6, -5.55); P('fridge', F.fridge(), 8.9, -5.5); P('dining', F.dining(), 3, -2.6); P('trash', F.trash(), 1, -5.3);
  P('sink', F.sink(), 1.5, 0.45); P('cab', F.cabinet(), 1.5, 0.25); P('toilet', F.toilet(), 3.3, 0.6);
  P('bed', F.bed(), 8.6, 3.2, Math.PI); P('night', F.nightstand(), 9.5, 1.0); P('box', F.box(), 5.6, 4.9);
  // kleine Dinge: Mutterpass, Handy, Pillendose
  P('pass', G_small('#ff70a6'), 3.2, -2.5, 0.3, 0.8); P('phone', G_small('#111111'), -4.9, -4.5, 0.6, 0.47);
  for (const [x, z] of [[-6, -2.6], [8.9, -5.5], [1.5, 0.25], [3, -2.6], [-4.9, -4.5], [9.5, 1.0], [5.6, 4.9], [1, -5.3]]) W.addCirc(300 + x, -2000 + z, 0.45, 2);
  const spot = (x, z, label, id, show) => I.addSpot(HOUSE, { x, z, label, run: () => runDialog('D_' + id), show: show || (() => save.stage >= 2) });
  spot(8.6, -4.3, 'Kühlschrank öffnen', 'alk');
  spot(-6, -1.4, 'Couchtisch ansehen', 'rauch');
  spot(1.5, 1.3, 'Badschrank öffnen', 'opioid');
  spot(3.2, -1.4, 'Heft ansehen', 'pass');
  spot(-4.6, -3.4, 'Handy ansehen', 'handy');
  spot(9.2, 2.0, 'Nachttisch ansehen', 'fol');
  spot(5.6, 3.8, 'Karton ansehen', 'baby');
  spot(1.0, -4.2, 'Mülleimer ansehen', 'muell');
}

function G_small(c) { const g = GB(0.3, 0.04, 0.42, 0, 0.02, 0, c); return g; }

// ======================= Missionsziel-Markierung =======================
let beacon = null;
function makeBeacon() {
  beacon = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.14, 6, 24).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff4fa8 }));
  ring.position.y = 0.2;
  const bm = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 60, 16, 1, true).translate(0, 30, 0),
    new THREE.MeshBasicMaterial({ color: 0xff4fa8, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  beacon.add(ring, bm); beacon.userData = { ring, bm }; scene.add(beacon);
}

// ======================= Ziele je Missionsschritt =======================
const npcById = (id) => npcs.find((n) => n.id === id);
function target() {
  for (const fn of EXTRA_TARGETS) { const t = fn(); if (t) return t; }
  if (save.done || (save.active && save.active !== 'm1')) return null;
  const inside = I.current() && I.current().def.id === HOUSE;
  if (save.stage === 0) return null;   // Mission 1 startet nur, wenn man selbst zu Frau Lopez geht
  if (save.stage === 1) return npcById('jenny');
  if (save.stage === 2 || save.stage === 3) return inside ? (save.stage === 3 ? npcById('jennyIn') : null) : W.SPOTS.jennyDoor;
  if (save.stage === 4) return npcById('okafor');
  return null;
}
function objective() {
  for (const fn of EXTRA_TARGETS) { const t = fn(); if (t) return t.label; }
  if (save.done || (save.active && save.active !== 'm1')) return null;
  const inside = I.current() && I.current().def.id === HOUSE;
  if (save.stage === 0) return null;
  return ['Sprich mit Frau Lopez in Little Havana',
    'Klingle bei Jenny – sie steht auf der Veranda',
    inside ? `Hilf beim Aufräumen und finde heraus, was los ist (${evCount()}/5 wichtige Hinweise)` : 'Geh in Jennys Haus (Tür an der Veranda)',
    inside ? 'Sprich mit Jenny in der Küche' : 'Geh zurück in Jennys Haus und sprich mit ihr',
    'Fahre zur Kinder- & Familienhilfe in Downtown'][save.stage];
}
export function refresh() {
  if (!beacon) return;
  const t = target();
  beacon.visible = !!t && !t.noBeacon;
  if (t) beacon.position.set(t.x, t.y || 0, t.z);
  UI.setObjective(objective() || FREE);
}
const FREE = 'Freies Spiel – Missionen findest du auf der Karte (gelbe Punkte). Tippe auf die Karte!';
export const currentTarget = () => target();
export const isFree = () => !objective();

// ======================= Wissensfragen =======================
// Quizknoten mit topic landen auch im Fragenpool von Mastermind (story: true = nur in der Mission)
const Q = {
  alc: { topic: 'Bio · Schwangerschaft', q: `Jenny sagt: „Ein Gläschen Sekt schadet doch nicht.“ Was stimmt?`,
    a: ['Stimmt – kleine Mengen sind ungefährlich.', 'Es gibt keine sichere Menge: Alkohol gelangt über die Plazenta ungefiltert zum Kind.', 'Alkohol ist nur im letzten Monat gefährlich.'], c: 1,
    ex: `Alkohol gelangt über die Plazenta ins Blut des Ungeborenen – es hat schnell den gleichen Promillewert wie die Mutter. Seine Leber ist noch unreif und baut Alkohol kaum ab. Mögliche Folge: FASD (Fetale Alkoholspektrumstörung) mit lebenslangen Schäden an Gehirn, Wachstum und Verhalten. In Deutschland sind laut Drogen- und Suchtbericht jedes Jahr schätzungsweise 10.000 bis 20.000 Neugeborene betroffen. FASD ist zu 100 % vermeidbar.` },
  smoke: { topic: 'Bio · Schwangerschaft', q: `Was passiert im Körper des Ungeborenen, wenn die Mutter raucht?`,
    a: ['Nikotin verengt die Blutgefäße – das Kind bekommt weniger Sauerstoff und Nährstoffe.', 'Nichts, solange sie draußen raucht.', 'Rauchen schadet nur der Mutter, nicht dem Kind.'], c: 0,
    ex: `Nikotin verengt die Blutgefäße, auch in der Plazenta. Kohlenmonoxid aus dem Rauch verdrängt zusätzlich Sauerstoff im Blut. Folgen: geringeres Geburtsgewicht, höheres Risiko für Frühgeburt und plötzlichen Kindstod. Auch Passivrauchen schadet.` },
  weed: { topic: 'Bio · Schwangerschaft', q: `„Cannabis ist doch natürlich.“ Ist es in der Schwangerschaft harmlos?`,
    a: ['Ja, pflanzliche Stoffe schaden dem Kind nicht.', 'Nur, wenn man es isst statt raucht.', 'Nein – THC gelangt über die Plazenta zum Kind und kann seine Entwicklung beeinträchtigen.'], c: 2,
    ex: `THC gelangt über die Plazenta zum Ungeborenen und wirkt auf sein Gehirn, das sich gerade entwickelt. Studien bringen Cannabis in der Schwangerschaft mit geringerem Geburtsgewicht und späteren Problemen bei Aufmerksamkeit und Lernen in Verbindung. „Natürlich“ heißt nicht „harmlos“.` },
  opi: { topic: 'Bio · Schwangerschaft', q: `Eine Schwangere ist von Opioiden abhängig. Was sollte sie tun?`,
    a: ['Sofort alles auf einmal absetzen – je schneller, desto besser.', 'Sich ärztlich helfen lassen: Ein begleiteter Ersatz (Substitution) ist sicherer als ein plötzlicher Entzug.', 'Einfach weitermachen – das Kind merkt davon nichts.'], c: 1,
    ex: `Opioide gelangen zum Kind – es wird im Mutterleib mit abhängig. Nach der Geburt bekommt es ein Entzugssyndrom (z. B. Zittern, schrilles Schreien, Trinkschwäche). Ein plötzlicher Entzug ohne ärztliche Begleitung kann Mutter und Kind aber gefährden. Deshalb: ärztliche Hilfe und Ersatztherapie.` },
  help: { topic: 'Bio · Schwangerschaft', q: `Welche Hilfe passt für eine Schwangere, die Drogen nimmt, am besten?`,
    a: ['Die Polizei rufen.', 'Schwangerschafts- und Suchtberatung plus ärztliche Begleitung.', 'Abwarten, bis das Baby da ist.'], c: 1,
    ex: `Schwangerschaftsberatungsstellen beraten kostenlos und vertraulich. Zusammen mit Suchtberatung und Ärztin wird die Schwangerschaft so sicher wie möglich. Nach der Geburt können „Frühe Hilfen“, z. B. eine Familienhebamme, die Familie begleiten.` },
  phase: { topic: 'Bio · Schwangerschaft', q: `Wann können Alkohol und Drogen dem Ungeborenen schaden?`,
    a: ['Nur in den ersten drei Monaten.', 'In der gesamten Schwangerschaft – in jeder Phase kann sich etwas anderes schädigen.', 'Nur in den letzten drei Monaten.'], c: 1,
    ex: `In den ersten Wochen entstehen die Organe – oft weiß eine Frau da noch nicht, dass sie schwanger ist. Das Gehirn entwickelt sich aber während der gesamten Schwangerschaft weiter. Deshalb: von Anfang bis Ende verzichten.` },
  fol: { topic: 'Bio · Schwangerschaft', q: `Wozu wird Frauen mit Kinderwunsch und in der frühen Schwangerschaft Folsäure empfohlen?`,
    a: ['Sie senkt das Risiko für Fehlbildungen des Neuralrohrs, z. B. einen „offenen Rücken“.', 'Sie verhindert Übelkeit.', 'Sie macht das Baby größer.'], c: 0,
    ex: `Folsäure ist wichtig für Zellteilung und Wachstum. Empfohlen werden zusätzlich 400 µg pro Tag – am besten schon vier Wochen vor der Schwangerschaft bis zum Ende des ersten Drittels.` },
  // Recherche-Fragen (nur in der Mission)
  r1: { story: true, q: `Laut Mutterpass: In welcher Schwangerschaftswoche ist Jenny?`, a: ['12. Woche', '24. Woche', '36. Woche'], c: 1,
    ex: `Im Mutterpass steht die 24. SSW – also das zweite Drittel. Die Organe sind angelegt, aber Gehirn und Körper entwickeln sich weiter. Alkohol und Drogen schaden also weiterhin.` },
  r2: { story: true, q: `Für wen wurden die Opioid-Tabletten im Badschrank verschrieben?`, a: ['Für Jenny', 'Für Ricky – nach seiner Knie-OP', 'Für Frau Lopez'], c: 1,
    ex: `Laut Etikett waren sie für Ricky. Jenny nimmt also starke Medikamente ohne ärztliche Begleitung – in der Schwangerschaft besonders riskant.` },
  r3: { story: true, q: `Warum hat Jenny ihren Beratungstermin nicht wahrgenommen?`, a: ['Sie hatte keine Zeit.', 'Sie hat Angst, dass man ihr das Baby wegnimmt.', 'Sie hatte kein Interesse.'], c: 1,
    ex: `Das zeigen die Nachrichten auf ihrem Handy und der durchgestrichene Termin im Müll. Angst ist einer der häufigsten Gründe, warum Hilfe nicht angenommen wird – deshalb ist ein freundlicher, nicht verurteilender Ton so wichtig.` },
  // Allgemeinwissen aus Nice City (für Mastermind)
  ev1: { topic: 'Geo · Everglades', q: `Was sind die Everglades eigentlich?`, a: ['Eine Salzwasser-Lagune', 'Ein sehr flacher, langsam fließender „Fluss aus Gras“', 'Ein erloschener Vulkan'], c: 1,
    ex: `Die Everglades heißen auch „River of Grass“: Süßwasser fließt sehr langsam durch weite Sägegras-Flächen nach Süden.` },
  ev2: { topic: 'Bio · Everglades', q: `Was ist an den Everglades weltweit einzigartig?`, a: ['Dort leben Alligatoren und Krokodile gemeinsam.', 'Dort gibt es Pinguine.', 'Dort wächst kein einziger Baum.'], c: 0,
    ex: `Die Everglades sind der einzige Ort der Welt, an dem Alligatoren und Krokodile gemeinsam vorkommen.` },
  man: { topic: 'Bio · Biscayne Bay', q: `Wovon ernähren sich Seekühe (Manatis)?`, a: ['Von Fischen', 'Von Pflanzen wie Seegras', 'Von Muscheln'], c: 1,
    ex: `Manatis sind Pflanzenfresser und grasen Seegras ab. Weil sie langsam sind und dicht unter der Oberfläche schwimmen, werden sie oft von Bootsschrauben verletzt.` },
  man2: { topic: 'Bio · Biscayne Bay', q: `Warum gilt in der Biscayne Bay vielerorts ein Tempolimit für Boote?`, a: ['Wegen der Surfer', 'Zum Schutz der Seekühe vor Bootsschrauben', 'Damit weniger Benzin verbraucht wird'], c: 1,
    ex: `Langsame Boote geben Seekühen Zeit auszuweichen. Verletzungen durch Bootsschrauben sind eine der häufigsten Todesursachen der Tiere.` },
  deco: { topic: 'Kunst · Art déco', q: `Aus welcher Zeit stammen die meisten Art-déco-Häuser von Miami Beach (Vorbild für Nice City)?`, a: ['Aus den 1830er-Jahren', 'Aus den 1930er-Jahren', 'Aus den 1990er-Jahren'], c: 1,
    ex: `Der Art-déco-Bezirk entstand vor allem in den 1930er-Jahren – mit Pastellfarben, Neon und waagerechten „Augenbrauen“ als Sonnenschutz.` },
  star: { topic: 'Geo · Biscayne Bay', q: `Wie ist Star Island entstanden?`, a: ['Durch einen Vulkanausbruch', 'Sie wurde künstlich aufgeschüttet.', 'Sie ist ein abgebrochenes Stück Festland.'], c: 1,
    ex: `Star Island wurde in den 1920er-Jahren aus ausgebaggertem Meeresboden aufgeschüttet – wie mehrere Inseln in der Biscayne Bay.` },
  light: { topic: 'Geo · Küste', q: `Wovor warnten die Leuchttürme an Floridas Küste vor allem?`, a: ['Vor Haien', 'Vor Riffen und Untiefen', 'Vor Hurrikans'], c: 1,
    ex: `Vor Floridas Küste liegt ein langes Korallenriff. Leuchttürme halfen Schiffen, nicht aufzulaufen.` },
};
// Weitere Missionsmodule tragen hier Fragen und Dialogknoten ein.
const EXTRA_Q = {}, EXTRA_TARGETS = [];
export function addQuestions(obj) { Object.assign(EXTRA_Q, obj); }
export function addNodes(obj) { Object.assign(DLG, obj); }
export function addTarget(fn) { EXTRA_TARGETS.push(fn); }   // fn() -> {x,z,label} | null
// Mastermind fragt passend zum gewählten Modus: Profi-Fragen (lvl 'p') nur im Profi-Modus, Sek-I-Fragen (lvl 'k') nur im Kleinkriminellen-Modus
export function questionBank() {
  const pro = (q) => ((save.track || {})[q.subj || 'genetik']) === 'profi';
  return Object.entries({ ...Q, ...EXTRA_Q }).filter(([, q]) => !q.story && !(q.lvl === 'p' && !pro(q)) && !(q.lvl === 'k' && pro(q))).map(([id, q]) => ({ id, ...q }));
}
export const questionById = (id) => EXTRA_Q[id] || Q[id];
export const allQuestions = () => ({ ...Q, ...EXTRA_Q });
// Eine Mission abschließen (zählt für Freischaltungen)
export function completeMission(id, title, reward, facts, after) {
  if (!save.finished) save.finished = [];
  if (!save.finished.includes(id)) { save.finished.push(id); save.missions = (save.missions || 0) + 1; }
  logEntry(id, title, facts);
  addMoney(reward); persist(); refresh();
  setTimeout(() => { hooks.pause(true); UI.showDone({ title, reward, score: save.score, total: save.total, facts }, () => { hooks.pause(false); after && setTimeout(after, 150); }); }, 50);
}
export function quizNode(who, q, reward, next, fx) { return { who, quiz: { ...q, reward }, next, fx }; }
export { spawnNPC, npcs };
export function removeNPC(n) { scene.remove(n.g); const i = npcs.indexOf(n); if (i >= 0) npcs.splice(i, 1); }
export function setBusy(b) { inDialog = b; hooks.pause(b); }

// ======================= Dialoge =======================
export const MERK_START = [
  'Alkohol: Es gibt keine sichere Menge. FASD ist zu 100 % vermeidbar.',
  'Rauchen (auch passiv): weniger Sauerstoff fürs Kind, geringeres Geburtsgewicht, mehr Frühgeburten und plötzlicher Kindstod.',
  'Cannabis: THC erreicht das Kind über die Plazenta. „Natürlich“ heißt nicht „harmlos“.',
  'Opioide: Das Kind wird mit abhängig und hat nach der Geburt einen Entzug. Nie allein absetzen, sondern ärztlich begleitet.',
  'Hilfe: Schwangerschafts- und Suchtberatung sowie Frühe Hilfen sind kostenlos und vertraulich. Unterstützung wirkt besser als Vorwürfe.',
];
const QZ = (id, reward, next, fx) => ({ who: 'Wissensfrage', quiz: { ...Q[id], reward }, next, fx });
function evidence(id) {
  if (!save.found.includes(id)) save.found.push(id);
  persist(); refresh();
  if (save.stage === 2 && evCount() >= 5) { save.stage = 3; persist(); refresh(); setTimeout(() => UI.toast('Du weißt jetzt genug. Sprich mit Jenny in der Küche.', 5), 300); }
}
const seen = (id) => save.found.includes(id);
const DOC = (who, text, next, id) => ({ who, text, doc: true, opts: [{ t: seen(id) || !next ? 'Weiter' : 'Genauer überlegen …', go: seen(id) ? null : next, fx: () => { if (!next) evidence(id); } }] });
const DLG = {
  // ---------- Frau Lopez ----------
  L1: { who: 'Frau Lopez (Nachbarin)', text: `Ach, gut, dass du vorbeikommst! Ich mache mir Sorgen um Jenny von nebenan. Sie ist schwanger – und seit ihr Freund Ricky eingezogen ist, wird da jeden Abend gefeiert.`,
    opts: [{ t: 'Was genau macht dir Sorgen?', go: 'L2' }, { t: 'Geht mich nichts an.', go: 'L1b' }] },
  L1b: { who: 'Frau Lopez (Nachbarin)', text: `Vielleicht nicht. Aber wenn keiner hinschaut, hat das Baby niemanden, der für es spricht. Hilfst du mir trotzdem?`,
    opts: [{ t: 'Na gut, erzähl.', go: 'L2' }, { t: 'Vielleicht später.', go: null }] },
  L2: { who: 'Frau Lopez (Nachbarin)', text: `Genau weiß ich es nicht – und ich will auch niemanden anschwärzen. Jenny sieht in letzter Zeit sehr blass aus. Mich lässt sie nicht mehr rein. Vielleicht redet sie mit jemandem in deinem Alter.`,
    opts: [{ t: 'Ich klingel mal bei ihr.', go: 'L3' }] },
  L3: { who: 'Frau Lopez (Nachbarin)', text: `Danke! Aber bitte: keine Vorwürfe. Wenn Jenny sich angegriffen fühlt, macht sie sofort zu.`,
    opts: [{ t: 'Versprochen.', go: null, fx: () => { save.stage = 1; save.active = 'm1'; UI.bigLabel('Mission: Ein guter Start'); } }] },
  L_wait: { who: 'Frau Lopez (Nachbarin)', text: `Und? Hast du schon mit Jenny gesprochen? Sie steht oft vorne auf der Veranda.`, opts: [{ t: 'Ich geh hin.', go: null }] },
  L_in: { who: 'Frau Lopez (Nachbarin)', text: `Sie hat dich reingelassen? Das hätte ich nicht gedacht. Schau dich in Ruhe um – aber hilf ihr auch wirklich.`, opts: [{ t: 'Mach ich.', go: null }] },
  L_go: { who: 'Frau Lopez (Nachbarin)', text: `Jenny will Hilfe? Das ist mehr, als ich zu hoffen gewagt habe! Die Kinder- und Familienhilfe ist in Downtown. Nimm am besten ein Auto.`, opts: [{ t: 'Bin unterwegs.', go: null }] },
  L_done: { who: 'Frau Lopez (Nachbarin)', text: `Jenny hat nächste Woche ihren ersten Termin. Und Ricky raucht jetzt nur noch an der Straße. Danke dir!`, opts: [{ t: 'Gern geschehen.', go: null }] },

  // ---------- Jenny an der Tür ----------
  J_early: { who: 'Jenny', text: `Hm? Sorry, ich hab grad keinen Kopf zum Reden.`, opts: [{ t: 'Okay.', go: null }] },
  J1: { who: 'Jenny', text: `Ja? … Hat dich etwa die Alte von nebenan geschickt?`,
    opts: [{ t: 'Frau Lopez macht sich Sorgen um dich. Ich wollte fragen, wie es dir geht.', go: 'J2', fx: () => { save.kind = 1; } },
      { t: 'Hier sieht es ja furchtbar aus. Du solltest dich schämen!', go: 'J1x', fx: () => { save.kind = 0; } }] },
  J1x: { who: 'Jenny', text: `(Sie knallt fast die Tür zu.) Du kennst mich doch gar nicht! Weißt du, wie oft ich mir das schon anhören musste?`,
    opts: [{ t: 'Entschuldige. Das war unfair. Ich will dir nur helfen.', go: 'J2' }] },
  J2: { who: 'Jenny', text: `… Ehrlich? Mir ist ständig schlecht, und drinnen ist das totale Chaos von der Party gestern. Ricky macht natürlich nichts. Wenn du willst … du kannst mir beim Aufräumen helfen.`,
    opts: [{ t: 'Klar, ich helfe dir.', go: null, fx: () => { save.stage = 2; UI.toast('Geh durch die Tür an der Veranda ins Haus.', 4); } }] },
  J_out: { who: 'Jenny', text: `Komm rein, die Tür ist offen.`, opts: [{ t: 'Okay.', go: null }] },
  J_done: { who: 'Jenny', text: `Frau Okafor war hier. Nächste Woche habe ich meinen ersten Termin bei der Beratung und bei einer Ärztin. Und Ricky kommt mit!`, opts: [{ t: 'Das freut mich!', go: null }] },

  // ---------- Hinweise im Haus ----------
  D_alk: () => DOC('Kühlschrank', `Fast nur Bier, Sekt und Energydrinks. Kaum etwas zu essen.\n\nAn der Tür klebt ein Flyer:\n„PRAXIS DR. MORALES – Schwanger? Dann gilt: NULL Alkohol. Es gibt keine sichere Menge. Alkohol gelangt über die Plazenta zu Ihrem Kind, und seine Leber kann ihn kaum abbauen. Mögliche Folge: FASD.“`, 'Q_alc', 'alk'),
  Q_alc: QZ('alc', 200, null, () => evidence('alk')),
  D_rauch: () => DOC('Couchtisch', `Ein überquellender Aschenbecher. Auf der Zigarettenschachtel steht groß:\n„Rauchen in der Schwangerschaft schadet Ihrem Kind.“\n\nDaneben ein Grinder mit Cannabisresten und Blättchen.`, 'Q_smoke', 'rauch'),
  Q_smoke: QZ('smoke', 200, 'Q_weed'),
  Q_weed: QZ('weed', 200, null, () => evidence('rauch')),
  D_opioid: () => DOC('Badschrank', `Eine fast leere Packung: „Oxycodon 10 mg“ – ein starkes Schmerzmittel (Opioid).\nEtikett der Apotheke: „Verschrieben für: Ricky M. – nach Knie-OP“.\n\nAuszug aus dem Beipackzettel (gekürzt):\n„Schwangerschaft: Nur auf ärztliche Anweisung anwenden. Bei längerer Anwendung kann es beim Neugeborenen zu Entzugserscheinungen kommen. Nicht plötzlich absetzen – nur nach Rücksprache mit dem Arzt.“`, 'Q_opi', 'opioid'),
  Q_opi: QZ('opi', 200, null, () => evidence('opioid')),
  D_pass: () => DOC('Mutterpass', `MUTTERPASS – Jenny S.\nSchwangerschaftswoche: 24\nErrechneter Geburtstermin: 14. März\n\nVermerk der Ärztin:\n„Raucht ca. 10 Zigaretten am Tag. Auf Beratungsangebot hingewiesen – Termin noch nicht vereinbart.“`, null, 'pass'),
  D_handy: () => DOC('Jennys Handy', `Ricky (gestern, 18:02): „Bring noch Nachschub mit, Party um 10 🍻“\n\nSchwester Lena (gestern, 19:40): „Hast du endlich den Termin bei der Beratung gemacht?“\n\nJenny (gestern, 19:52): „Nee. Ich hab Angst, dass die mir das Baby wegnehmen.“`, null, 'handy'),
  D_fol: () => ({ who: 'Nachttisch', doc: true, text: `Eine Packung Folsäure-Tabletten (400 µg), halb aufgebraucht. Daneben ein Ultraschallbild mit einem Herz drauf gemalt.\n\nJenny kümmert sich also durchaus um ihr Baby.`,
    opts: [{ t: seen('fol') ? 'Weiter' : 'Genauer überlegen …', go: seen('fol') ? null : 'Q_fol' }] }),
  Q_fol: QZ('fol', 100, null, () => { if (!save.found.includes('fol')) save.found.push('fol'); persist(); }),
  D_baby: { who: 'Karton', doc: true, text: `Ein Karton: „Babybett – Aufbauanleitung liegt bei“. Noch nicht aufgebaut. Obendrauf ein Ratgeber „Das erste Jahr“ voller Eselsohren und Notizzettel.`, opts: [{ t: 'Weiter', go: null }] },
  D_muell: { who: 'Mülleimer', doc: true, text: `Pizzakartons, leere Dosen – und ein zerknüllter Zettel:\n„Termin Schwangerschaftsberatung, Di. 10 Uhr“\n…dick durchgestrichen.`, opts: [{ t: 'Weiter', go: null }] },

  // ---------- Jenny in der Küche ----------
  JI_wait: () => ({ who: 'Jenny', text: `Danke fürs Helfen. Schau ruhig überall, wo Kram rumliegt – Kühlschrank, Couchtisch, Bad … (Wichtige Hinweise: ${evCount()}/5)`, opts: [{ t: 'Mach ich.', go: null }] }),
  JI1: { who: 'Jenny', text: `(Jenny sieht, was du in der Hand hältst.) Du hast ganz schön viel gesehen, oder? … Jetzt denkst du bestimmt, ich bin eine schlechte Mutter.`,
    opts: [{ t: 'Nein. Ich glaube, du hast es gerade echt schwer. Darf ich dir sagen, was ich gelesen habe?', go: 'JI2' }, { t: 'Ehrlich gesagt: ja.', go: 'JI1x' }] },
  JI1x: { who: 'Jenny', text: `(Sie dreht sich weg und schweigt.)`, opts: [{ t: 'Entschuldige, das war unfair. Ich will dir helfen.', go: 'JI2' }] },
  JI2: { who: 'Jenny', text: `Okay … Aber ein Gläschen Sekt am Wochenende ist doch nicht schlimm, oder?`,
    opts: [{ t: 'Ein Glas geht schon, nur nicht übertreiben.', go: 'JI2x' }, { t: 'Auf dem Flyer an deinem Kühlschrank steht es anders: Es gibt keine sichere Menge. Alkohol geht direkt zum Baby.', go: 'JI3' }] },
  JI2x: { who: 'Denk nach …', text: `Stimmt das? Lies im Kopf noch einmal den Flyer am Kühlschrank.`, opts: [{ t: 'Nochmal antworten', go: 'JI2' }] },
  JI3: { who: 'Jenny', text: `Und die Tabletten … die sind von Rickys Knie-OP. Ohne sie geht's mir richtig mies. Ich hör einfach morgen auf, von heute auf morgen.`,
    opts: [{ t: 'Bitte nicht allein! Im Beipackzettel steht: nicht plötzlich absetzen. Eine Ärztin kann dir mit einer Ersatztherapie helfen.', go: 'JI4' }, { t: 'Gute Idee, einfach sofort aufhören!', go: 'JI3x' }] },
  JI3x: { who: 'Denk nach …', text: `Was stand im Beipackzettel im Badschrank? Bei Opioiden kann ein plötzlicher Entzug Mutter und Kind gefährden.`, opts: [{ t: 'Nochmal antworten', go: 'JI3' }] },
  JI4: { who: 'Jenny', text: `Und wenn die mir dann das Baby wegnehmen? Davor hab ich am meisten Angst.`,
    opts: [{ t: 'Dann erzähl einfach niemandem davon.', go: 'JI4x' }, { t: 'Die Familienhilfe will Familien unterstützen, nicht bestrafen. Beratung ist kostenlos und vertraulich. Soll ich hingehen und sagen, dass du Hilfe willst?', go: 'JI5' }] },
  JI4x: { who: 'Denk nach …', text: `Schweigen hilft weder Jenny noch dem Baby. Was würde ihr wirklich die Angst nehmen?`, opts: [{ t: 'Nochmal antworten', go: 'JI4' }] },
  JI5: { who: 'Jenny', text: `… Ja. Bitte. Die Kinder- und Familienhilfe ist in Downtown. Sag Frau Okafor, dass ich es diesmal ernst meine.`,
    opts: [{ t: 'Mach ich. Du bist nicht allein.', go: null, fx: () => { save.stage = 4; UI.toast('Verlass das Haus und fahr nach Downtown.', 4); } }] },
  JI_go: { who: 'Jenny', text: `Danke, dass du das machst. Ich räum hier noch ein bisschen weiter auf.`, opts: [{ t: 'Bis bald!', go: null }] },

  // ---------- Ricky ----------
  R1: { who: 'Ricky', text: `Ey, was schnüffelst du hier rum? Das ist unser Garten.`,
    opts: [{ t: 'Rauchst du oft in Jennys Nähe?', go: 'R2' }, { t: 'Schon gut, ich geh ja.', go: null }] },
  R2: { who: 'Ricky', text: `Ist doch draußen. Und überhaupt – das ist meine Sache.`,
    opts: [{ t: 'Auch Passivrauch schadet dem Baby. Es ist auch dein Kind.', go: 'R3' }, { t: 'Du bist echt asozial.', go: 'R2x' }] },
  R2x: { who: 'Ricky', text: `Sag das nochmal und du fliegst über den Zaun! … Verschwinde.`, opts: [{ t: '(Vorwürfe bringen nichts. Gehen.)', go: null }] },
  R3: { who: 'Ricky', text: `… Mein Kind. Ja. Hab ich so noch nicht gesehen. Okay, ich geh zum Rauchen an die Straße. Zufrieden?`, opts: [{ t: 'Das ist ein Anfang.', go: null }] },

  // ---------- Frau Okafor ----------
  O_early: { who: 'Frau Okafor (Familienhilfe)', text: `Hallo! Wir beraten Familien in Nice City – kostenlos und vertraulich. Komm gerne vorbei, wenn jemand Hilfe braucht.`, opts: [{ t: 'Gut zu wissen.', go: null }] },
  O1: { who: 'Frau Okafor (Familienhilfe)', text: `Hallo! Ich bin Frau Okafor von der Kinder- und Familienhilfe. Was kann ich für dich tun?`,
    opts: [{ t: 'Jenny aus Little Havana braucht Hilfe. Sie ist schwanger, nimmt Drogen und hat Angst, dass man ihr das Baby wegnimmt.', go: 'O2' }] },
  O2: { who: 'Frau Okafor (Familienhilfe)', text: `Jenny S.? Ihr Fall liegt schon auf meinem Tisch – sie hat einen Termin abgesagt. Gut, dass du kommst. Damit ich richtig helfen kann, brauche ich genaue Infos. Was hast du herausgefunden?`,
    opts: [{ t: 'Ich erzähle es Ihnen.', go: 'Q_r1' }] },
  Q_r1: { who: 'Recherche', quiz: { ...Q.r1, reward: 200 }, next: 'Q_r2' },
  Q_r2: { who: 'Recherche', quiz: { ...Q.r2, reward: 200 }, next: 'Q_r3' },
  Q_r3: { who: 'Recherche', quiz: { ...Q.r3, reward: 200 }, next: 'O3' },
  O3: { who: 'Frau Okafor (Familienhilfe)', text: `Sehr gründlich, danke. Zwei Fragen noch, damit ich sicher bin, dass du verstanden hast, worum es geht.`, opts: [{ t: 'Okay.', go: 'Q_help' }] },
  Q_help: QZ('help', 200, 'Q_phase'),
  Q_phase: QZ('phase', 200, 'O4'),
  O4: { who: 'Frau Okafor (Familienhilfe)', text: `Ich melde mich noch heute bei Jenny – und bei einer Ärztin, die Ersatztherapie in der Schwangerschaft begleitet. Du hast ihr und dem Baby einen besseren Start ermöglicht.`,
    opts: [{ t: 'Mission abschließen', go: null, fx: () => finishMission() }] },
  O_done: { who: 'Frau Okafor (Familienhilfe)', text: `Danke nochmal! Jenny hat ihren ersten Termin. Wenn du wieder jemanden siehst, der Hilfe braucht: Du weißt, wo du uns findest.`, opts: [{ t: 'Bis bald!', go: null }] },

  // ---------- Rico ----------
  RICO: () => ({ who: 'Rico (Autohändler)', text: `Bring mir Autos, ich zahle bar. Einfach aufs grüne Feld mit dem Dollarzeichen fahren und anhalten. Kleinwagen bringen $200, Sportwagen $750, Supersportwagen bis $1.000, Beulen drücken den Preis. Ich nehme höchstens 3 Wagen pro Tag – heute noch ${PER_DAY - soldToday()}. Polizeiautos? Vergiss es! Bisher hast du mir ${save.sold} Wagen gebracht.`, opts: [{ t: 'Alles klar.', go: null }] }),

  // ---------- Ranger & Bigfoot ----------
  RANGER: { who: 'Ranger Joe', text: `Willkommen in den Everglades! Zu Alligatoren immer mindestens 9 Meter Abstand halten. Und … falls du irgendwo riesige Fußspuren siehst: Ich hab nichts gesagt. Die führen angeblich vom Tamiami Trail nach Norden.`,
    opts: [{ t: 'Riesige Fußspuren?!', go: 'RANGER2' }, { t: 'Danke!', go: null }] },
  RANGER2: { who: 'Ranger Joe', text: `Die Leute erzählen viel. Manche sagen, da draußen lebt was Großes, Haariges. Ich glaub ja nicht dran. … Meistens.`, opts: [{ t: 'Spannend …', go: null }] },
  BF1: { who: '???', text: `(Ein riesiges, zotteliges Wesen dreht sich langsam zu dir um. Es hält einen dicken Finger vor die Lippen.)\n„Grrrmpf … Psst!“`,
    opts: [{ t: 'Du … bist Bigfoot?!', go: 'BF2' }] },
  BF2: { who: 'Bigfoot', text: `Psst! Nicht so laut. Die Ranger suchen seit Jahren nach mir. Du hast meine Spuren gefunden – das schafft kaum jemand. Hier, für dich. Aber verrat mich nicht!`,
    opts: [{ t: 'Versprochen!', go: null, fx: () => bigfootReward() }] },
  BF3: { who: 'Bigfoot', text: `(Bigfoot winkt dir zu und legt wieder den Finger auf die Lippen.)`, opts: [{ t: '(zurückwinken)', go: null }] },

  // ---------- Mastermind ----------
  MM_clean: { who: 'Mastermind', text: `Du hast eine saubere Weste. Langweilig. Komm wieder, wenn die Polizei hinter dir her ist – dann reden wir.`, opts: [{ t: 'Bis dann …', go: null }] },
  MM_wait: () => ({ who: 'Mastermind', text: `Schon wieder da? Denk erst einmal nach. Komm in ${mmWait()} Sekunden wieder.`, opts: [{ t: 'Okay …', go: null }] }),
  MM1: { who: 'Mastermind', text: `Sieh an. Die Polizei sucht dich. Ich kann deine Akte verschwinden lassen … aber nur für kluge Köpfe. Drei Fragen aus dem Allgemeinwissen. Alle drei richtig – und du bist sauber. Ein Fehler – und du bleibst gesucht.`,
    opts: [{ t: 'Stell deine Fragen.', go: null, fx: () => setTimeout(() => masterQuiz(), 30) }, { t: 'Lieber nicht.', go: null }] },
};

let inDialog = false;
export const busy = () => inDialog;
export function runDialog(id) { inDialog = true; hooks.pause(true); step(id); }
UI.onDialogQuit(() => step(null));
function step(id) {
  if (!id) { UI.closeDialog(); inDialog = false; hooks.pause(false); persist(); refresh(); return; }
  const n = typeof DLG[id] === 'function' ? DLG[id]() : DLG[id];
  if (n.quiz) {
    const qz = n.quiz;
    // Antworten bei jedem Aufruf mischen – die richtige Antwort steht nicht immer an derselben Stelle
    const perm = qz.a.map((_, k) => k).sort(() => Math.random() - 0.5);
    lastQuiz = qz.a[qz.c];
    UI.showDialog({ who: qz.topic ? `${n.who} · ${qz.topic}` : n.who, text: qz.q, opts: perm.map((k) => qz.a[k]), quiz: true }, (j) => {
      const i = perm[j];
      const ok = i === qz.c;
      // Nach „✕ Verlassen“ kann ein Quiz neu beginnen – Geld gibt es pro Frage trotzdem nur einmal
      const paid = save.qPaid || (save.qPaid = []), hq = [...qz.q].reduce((h, ch) => (h * 33 + ch.charCodeAt(0)) >>> 0, 5381).toString(36), first = !paid.includes(hq);
      save.total++; if (ok) { save.score++; if (first) { paid.push(hq); if (paid.length > 400) paid.shift(); addMoney(qz.reward); } }
      dispatchEvent(new CustomEvent('ncQuiz', { detail: { ok } }));
      UI.showFeedback({ ok, text: qz.ex, reward: ok && first ? qz.reward : 0, right: qz.a[qz.c] }, () => { n.fx && n.fx(ok); step(n.next); });
    });
  } else {
    // mix: Gesprächsantworten mit richtig/falsch werden gemischt (sonst steht die richtige immer oben)
    const ops = n.mix ? [...n.opts].sort(() => Math.random() - 0.5) : n.opts;
    UI.showDialog({ who: n.who, text: n.text, opts: ops.map((o) => o.t), doc: n.doc }, (i) => { const o = ops[i]; o.fx && o.fx(); step(o.go); });
  }
}
function finishMission() {
  save.done = true; save.stage = 5;
  if (!save.finished) save.finished = [];
  if (!save.finished.includes('start')) { save.finished.push('start'); save.missions = (save.missions || 0) + 1; }
  logEntry('start', 'Ein guter Start (Sexualkunde · Drogen in der Schwangerschaft)', MERK_START);
  const bonus = 2500;
  addMoney(bonus);
  persist(); refresh();
  setTimeout(() => {
    hooks.pause(true);
    UI.showDone({ title: 'Ein guter Start', reward: bonus, score: save.score, total: save.total, facts: MERK_START }, () => hooks.pause(false));
  }, 50);
}

// ======================= Mastermind (Fahndung löschen) =======================
let mmCool = 0;
const mmWait = () => Math.max(0, Math.ceil((mmCool - Date.now()) / 1000));
// Mastermind fragt Allgemeinwissen (kwissen.js) plus Wissen über Nice City – nicht die Fach-Akten.
// Schwierigkeit: überwiegend Profi-Modus gewählt → schwerere Fragen, sonst leichtere. Drei Fragen aus verschiedenen Bereichen.
const LOCAL_Q = ['ev1', 'ev2', 'man', 'man2', 'deco', 'star', 'light'];
export function masterBank() {
  const tr = Object.values(save.track || {}), pro = tr.filter((t) => t === 'profi').length > tr.filter((t) => t === 'klein').length;
  const local = LOCAL_Q.map((id) => Q[id]).filter(Boolean).map((q) => ({ ...q, topic: 'Allgemeinwissen · Nice City' }));
  return [...WISSEN, ...local].filter((q) => !(q.lvl === 'p' && !pro) && !(q.lvl === 'k' && pro));
}
function pickMaster() {
  const all = masterBank().sort(() => Math.random() - 0.5), out = [];
  for (const q of all) { if (out.length >= 3) break; if (!out.some((o) => o.topic === q.topic)) out.push(q); }
  for (const q of all) { if (out.length >= 3) break; if (!out.includes(q)) out.push(q); }
  return out;
}
function masterQuiz() {
  const bank = pickMaster();
  let right = 0, k = 0;
  inDialog = true; hooks.pause(true);
  const ask = () => {
    if (k >= bank.length) {
      const ok = right === bank.length;
      UI.showDialog({ who: 'Mastermind', text: ok ? `${right} von 3. Respekt. … Klick, klick – deine Akte ist gelöscht. Und jetzt verschwinde, bevor ich es mir anders überlege.`
        : `Nur ${right} von 3. Enttäuschend. Lies mal wieder etwas und komm in einer Minute wieder.`, opts: [ok ? 'Danke, Mastermind.' : 'Mist …'] }, () => {
        UI.closeDialog(); inDialog = false; hooks.pause(false);
        if (ok) hooks.clearWanted && hooks.clearWanted(); else mmCool = Date.now() + 60000;
      });
      return;
    }
    const q = bank[k++];
    const perm = q.a.map((_, j) => j).sort(() => Math.random() - 0.5);
    UI.showDialog({ who: `Mastermind fragt (${k}/3) · ${q.topic}`, text: q.q, opts: perm.map((j) => q.a[j]), quiz: true }, (j) => {
      const i = perm[j]; const ok = i === q.c; if (ok) right++;
      UI.showFeedback({ ok, text: q.ex, reward: 0, right: q.a[q.c] }, ask);
    });
  };
  ask();
}

// ======================= Bigfoot (Easter Egg) =======================
let bigfootSpot = null;
function placeBigfoot() {
  // trockene Stelle tief im Sumpf suchen
  let best = null, bd = 1e9;
  for (let x = -590; x < -440; x += 2) for (let z = 260; z < 380; z += 2) {
    if (W.terrainAt(x, z) !== W.T.HAMMOCK) continue;
    const d = Math.hypot(x + 560, z - 330); if (d < bd) { bd = d; best = { x, z }; }
  }
  bigfootSpot = best || { x: -560, z: 330 };
  // Fußspuren vom Tamiami Trail aus
  const start = { x: -470, z: 10 }, steps = [];
  const L = Math.hypot(bigfootSpot.x - start.x, bigfootSpot.z - start.z), n = Math.floor(L / 4);
  for (let i = 0; i < n; i++) {
    const t = i / n, x = start.x + (bigfootSpot.x - start.x) * t + Math.sin(i * 0.7) * 6, z = start.z + (bigfootSpot.z - start.z) * t;
    const ty = W.terrainAt(x, z); if (ty === W.T.DEEP || ty === W.T.SHALLOW) continue;
    const h = Math.atan2(bigfootSpot.x - start.x, bigfootSpot.z - start.z), side = i % 2 ? 0.45 : -0.45;
    steps.push({ x: x + Math.cos(h) * side, z: z - Math.sin(h) * side, h });
  }
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.04, 1.1), new THREE.MeshLambertMaterial({ color: '#3b2a1a' }), steps.length);
  const o = new THREE.Object3D();
  steps.forEach((s, i) => { o.position.set(s.x, 0.03, s.z); o.rotation.set(0, s.h, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  scene.add(im);
}
function bigfootReward() {
  if (save.bigfoot) return;
  save.bigfoot = true;
  if (!save.owned.includes('h_bigfoot')) save.owned.push('h_bigfoot');
  if (!save.furniture.includes('bigfoto')) save.furniture.push('bigfoto');
  addMoney(1500); persist();
  hooks.onBigfoot && hooks.onBigfoot();
  setTimeout(() => UI.toast('🦶 Geheimnis gelüftet! +$1.500, Bigfoot-Fellmütze (Kleidung) und ein Bigfoot-Foto für deine Wohnung.', 6), 200);
}

// ======================= Autohändler =======================
// Autoverkauf bewusst niedrig – Missionen sollen sich deutlich mehr lohnen
const PRICE = { super: 1000, luxury: 850, sports: 750, cabrio: 650, muscle: 600, suv: 450, pickup: 350, sedan: 250, taxi: 250, compact: 200, van: 200 };
// Höchstens 3 Autos pro Spieltag. Ein Spieltag = 12 Minuten echte Spielzeit (zählt auch bei fester Tageszeit).
const DAY = 720, PER_DAY = 3;
const today = () => Math.floor((save.playT || 0) / DAY);
const soldToday = () => (save.saleDay === today() ? save.salesToday || 0 : 0);
const waitLeft = () => soldToday() < PER_DAY ? 0 : Math.ceil(DAY - (save.playT || 0) % DAY);
function sellPrice(v) {
  if (v.def.water || v.type === 'police' || v.owned) return 0;
  return Math.round((PRICE[v.type] || 300) * Math.max(0.3, 1 - (v.damage || 0) / 100) / 10) * 10;
}
function sell(v) {
  if (v.type === 'police') { UI.toast('Rico: „Ein Polizeiauto?! Bist du verrückt? Schaff das sofort weg!“', 4); return; }
  if (v.owned) { UI.toast('Rico: „Das ist doch dein eigener Wagen! Den behältst du mal schön.“', 4); return; }
  const wl = waitLeft();
  if (wl > 0) { UI.toast(`Rico: „Drei Wagen am Tag, mehr nicht – sonst wird die Polizei misstrauisch. Morgen wieder! (neuer Tag in ${Math.floor(wl / 60)}:${String(wl % 60).padStart(2, '0')} Min.)“`, 5); return; }
  const price = sellPrice(v), dmg = Math.round(v.damage || 0);
  E.exitVehicle(); E.removeVehicle(scene, v);
  const n = soldToday() + 1; save.saleDay = today(); save.salesToday = n;
  save.sold++; addMoney(price);
  UI.toast(`Rico: „${dmg > 30 ? 'Ganz schön verbeult … ' : 'Sauberer Wagen! '}Hier, $${price} bar auf die Hand.“ (${n}/${PER_DAY} heute)`, 4);
  const p = E.state.player;
  E.spawnTraffic(scene, 1, { x: p.x, z: p.z, r: 220 });
}

// ======================= Gespräche starten =======================
function talk(n) {
  const s = save.stage, d = save.done;
  if (n.id === 'mastermind') { runDialog(!hooks.wantedLevel || hooks.wantedLevel() === 0 ? 'MM_clean' : mmWait() > 0 ? 'MM_wait' : 'MM1'); return; }
  if (n.id === 'bigfoot') { runDialog(save.bigfoot ? 'BF3' : 'BF1'); return; }
  if (n.opts.talk) { runDialog(n.opts.talk()); return; }
  if (['lopez', 'jenny', 'jennyIn', 'okafor'].includes(n.id) && save.stage > 0 && !save.done) save.active = 'm1';
  const map = {
    lopez: d ? 'L_done' : ['L1', 'L_wait', 'L_in', 'L_in', 'L_go'][s],
    jenny: d ? 'J_done' : s === 0 ? 'J_early' : s === 1 ? 'J1' : 'J_out',
    jennyIn: d ? 'J_done' : s === 2 ? 'JI_wait' : s === 3 ? 'JI1' : 'JI_go',
    ricky: 'R1',
    okafor: d ? 'O_done' : s === 4 ? 'O1' : 'O_early',
    rico: 'RICO', ranger: 'RANGER',
  };
  runDialog(map[n.id]);
}

// ======================= Schnittstelle für die Spielschleife =======================
export function init(sc, h) {
  scene = sc; hooks = { ...hooks, ...h };
  const outside = () => save.done || save.stage <= 1;
  spawnNPC('lopez', 'Frau Lopez', -194, -42.6, Math.PI / 2, { shirt: '#7fb3d5', skin: '#c68e64', hair: '#d4d4d4', pants: '#5b4b8a' }, { longHair: true });
  spawnNPC('jenny', 'Jenny', -198.4, -56, Math.PI / 2, { shirt: '#f4a6c1', skin: '#f1c9a5', hair: '#a0522d', pants: '#3d5a80' }, { belly: true, longHair: true, y: 0.35, show: outside });
  spawnNPC('ricky', 'Ricky', -192.3, -57.4, -Math.PI / 2, { shirt: '#2b2b2b', skin: '#d9a77c', hair: '#111111', pants: '#4a5a3a' }, { shades: true, cigarette: true });
  spawnNPC('okafor', 'Frau Okafor', -18.5, 10.4, Math.PI, { shirt: '#ff8a3d', skin: '#5c3a26', hair: '#111111', pants: '#1d3557' }, { clipboard: true });
  spawnNPC('rico', 'Rico', -116.5, -72, Math.PI / 2, { shirt: '#f6f6f6', skin: '#b07a50', hair: '#2b1d14', pants: '#c9ada7' }, { shades: true });
  spawnNPC('ranger', 'Ranger Joe', W.RANGER.x + 3, W.RANGER.z + 6, 0, { shirt: '#6b7f3a', skin: '#d9a77c', hair: '#5a3825', pants: '#5c4a32' }, {});
  const B = W.SPOTS.hideout.boss;
  spawnNPC('mastermind', 'Mastermind', B.x, B.z, Math.PI, { shirt: '#5a189a', skin: '#e0b48a', hair: '#e8e8e8', pants: '#240046' }, { shades: true });
  buildJennyHouse();
  const J = I.world(HOUSE, 6.6, -1.6);
  spawnNPC('jennyIn', 'Jenny', J.x, J.z, -Math.PI / 2, { shirt: '#f4a6c1', skin: '#f1c9a5', hair: '#a0522d', pants: '#3d5a80' }, { belly: true, longHair: true });
  placeBigfoot();
  spawnNPC('bigfoot', 'Bigfoot', bigfootSpot.x, bigfootSpot.z, Math.PI, { shirt: '#5b3a22', skin: '#3e2716', hair: '#5b3a22', pants: '#4e321d' }, { scale: 2.1 });
  makeBeacon();
  UI.setMoney(save.money, 0);
  refresh();
}
export function intro() {
  UI.toast('Willkommen in Nice City! Tippe oben rechts auf die Karte – jeder gelbe Punkt ist eine Mission.', 6);
}
// Liefert die aktuelle Interaktion für den Aktionsknopf (oder null)
export function context(p) {
  if (inDialog) return null;
  if (p.inVeh) {
    const v = p.inVeh, sp = W.SPOTS.sell;
    if (!v.def.water && Math.hypot(v.x - sp.x, v.z - sp.z) < 5.5 && Math.abs(v.speed) < 3)
      return { noWanted: true, label: v.type === 'police' || v.owned ? 'Verkaufen?' : waitLeft() > 0 ? 'Rico: heute voll' : `Verkaufen $${sellPrice(v)}`, run: () => sell(v) };
    return null;
  }
  let best = null, bd = I.current() ? 1.7 : 2.8;
  for (const n of npcs) { if (!n.g.visible) continue; const d = Math.hypot(p.x - n.x, p.z - n.z) - (n.opts.scale ? 1.5 : 0); if (d < bd) { bd = d; best = n; } }
  if (best) return { label: 'Sprechen', run: () => talk(best) };
  const D = W.SPOTS.jennyDoor;
  if (!I.current() && save.stage >= 2 && Math.hypot(p.x - D.x, p.z - D.z) < 2.4)
    return { label: 'Haus betreten', noWanted: true, run: () => { I.enter(HOUSE, { x: D.x + 1.4, z: D.z, rot: Math.PI / 2 }); refresh(); hooks.entered && hooks.entered(); } };
  return null;
}
let playSave = 0;
export function update(dt, t, p) {
  save.playT = (save.playT || 0) + dt;
  if ((playSave += dt) > 20) { playSave = 0; persist(); }
  updateNPCs(dt, p);
  if (beacon.visible) { const s = 1 + Math.sin(t * 3) * 0.1; beacon.userData.ring.scale.set(s, 1, s); }
}
export function mapMarkers() {
  const out = [{ x: W.SPOTS.sell.x, z: W.SPOTS.sell.z, color: '#2fbf6b', label: '$' }];
  if (hooks.wantedLevel && hooks.wantedLevel() > 0) { const B = W.SPOTS.hideout.boss; out.push({ x: B.x, z: B.z, color: '#7b2cbf', label: 'M', clamp: true }); }
  const t = target(); if (t && !I.current()) out.push({ x: t.x, z: t.z, color: '#ff4fa8', label: '!', clamp: true });
  if (!save.done && save.stage === 0) { const l = npcById('lopez'); if (l) out.push({ x: l.x, z: l.z, color: '#ffd23f', label: 'S1', clamp: true, start: true, name: 'Sexualkunde 1: Ein guter Start' }); }
  return out;
}
let lastQuiz = null;
export const debug = { save, runDialog, npcs, refresh, bank: questionBank, master: masterBank, pickMaster: () => pickMaster(), qById: (id) => questionById(id), get quizRight() { return lastQuiz; }, get bigfoot() { return bigfootSpot; } };
