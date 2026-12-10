// Sehenswürdigkeiten mit Länder-Infotafeln (Querverweis Geografie).
// Miami ist eng mit der Karibik und Lateinamerika verbunden – jede Tafel stellt ein Land vor.
import * as THREE from 'three';
import * as E from './entities.js';
import * as UI from './ui.js';
import * as M from './mission.js';
import { makeSign } from './build.js';

export const SIGHTS = [
  { id: 'florida', name: 'Willkommen in Florida', place: 'Lummus Park (Ocean Drive)', x: 388, z: 70, flag: '🇺🇸', country: 'USA · Bundesstaat Florida',
    facts: [['Hauptstadt', 'Tallahassee (nicht Miami!)'], ['Einwohner', 'rund 23 Millionen'], ['Sprache', 'Englisch – in Miami spricht man auch sehr viel Spanisch'], ['Währung', 'US-Dollar'], ['Lage', 'Halbinsel im Südosten der USA zwischen Atlantik und Golf von Mexiko']],
    know: 'Florida heißt „Sunshine State“. Im Süden liegt der Everglades-Nationalpark – das größte subtropische Wildnisgebiet der USA.' },
  { id: 'kuba', name: 'Domino-Park', place: 'Little Havana', x: -132, z: 7.6, flag: '🇨🇺', country: 'Kuba',
    facts: [['Hauptstadt', 'Havanna'], ['Einwohner', 'rund 11 Millionen (seit Jahren sinkend)'], ['Sprache', 'Spanisch'], ['Währung', 'Kubanischer Peso'], ['Lage', 'Größte Insel der Karibik, nur rund 150 km südlich der Florida Keys']],
    know: 'In den USA leben fast 3 Millionen Menschen kubanischer Herkunft, rund 1,8 Millionen davon in Florida. Deshalb heißt dieses Viertel „Little Havana“ – hier spielen ältere Herren im Park Domino.' },
  { id: 'haiti', name: 'Little-Haiti-Kulturzentrum', place: 'Coral Gables (Nord)', x: -172.4, z: -150, flag: '🇭🇹', country: 'Haiti',
    facts: [['Hauptstadt', 'Port-au-Prince'], ['Einwohner', 'rund 12 Millionen'], ['Sprachen', 'Haitianisch (Kreyòl) und Französisch'], ['Währung', 'Gourde'], ['Lage', 'Westteil der Karibikinsel Hispaniola – den Ostteil bildet die Dominikanische Republik']],
    know: 'Haiti wurde 1804 unabhängig – als erstes Land Lateinamerikas und nach einem erfolgreichen Aufstand versklavter Menschen.' },
  { id: 'bahamas', name: 'Fähranleger „Nassau Express“', place: 'Bayside Marina', x: 135.6, z: -12, flag: '🇧🇸', country: 'Bahamas',
    facts: [['Hauptstadt', 'Nassau (auf der Insel New Providence)'], ['Einwohner', 'rund 400.000'], ['Sprache', 'Englisch'], ['Währung', 'Bahama-Dollar (1 : 1 an den US-Dollar gekoppelt)'], ['Lage', 'Fast 700 Inseln im Atlantik südöstlich von Florida – nur etwa 30 davon sind bewohnt']],
    know: 'Auf den Bahamas betrat Christoph Kolumbus 1492 zum ersten Mal Land in der „Neuen Welt“. Damals lebten dort die Lucayan.' },
  { id: 'jamaika', name: 'Reggae-Strandbar', place: 'South Beach', x: 404, z: 170, flag: '🇯🇲', country: 'Jamaika',
    facts: [['Hauptstadt', 'Kingston'], ['Einwohner', 'rund 2,8 Millionen'], ['Sprache', 'Englisch, im Alltag oft Jamaikanisch (Patois)'], ['Währung', 'Jamaika-Dollar'], ['Lage', 'Karibikinsel südlich von Kuba']],
    know: 'Jamaika ist die Heimat des Reggae – Bob Marley machte die Musik weltweit bekannt.' },
  { id: 'kolumbien', name: 'Café Colombia', place: 'Brickell', x: 86.4, z: 150, flag: '🇨🇴', country: 'Kolumbien',
    facts: [['Hauptstadt', 'Bogotá'], ['Einwohner', 'rund 53 Millionen'], ['Sprache', 'Spanisch'], ['Währung', 'Kolumbianischer Peso'], ['Lage', 'Nordwesten Südamerikas – einziges Land Südamerikas mit Küsten an Karibik und Pazifik']],
    know: 'Kolumbien gehört zu den größten Kaffeeproduzenten der Welt. Viele Menschen in Miami haben kolumbianische Wurzeln.' },
];

const T = 'Geo · Länder';
M.addQuestions({
  geo1: { topic: T, q: 'Wie heißt die Hauptstadt des US-Bundesstaates Florida?', a: ['Miami', 'Tallahassee', 'Orlando'], c: 1, ex: 'Hauptstadt ist Tallahassee. Miami ist zwar bekannter, aber nicht die Hauptstadt.' },
  geo2: { topic: T, q: 'Welche Insel ist die größte der Karibik?', a: ['Jamaika', 'Kuba', 'Hispaniola'], c: 1, ex: 'Kuba ist die größte Insel der Karibik. Sie liegt nur rund 150 km südlich der Florida Keys.' },
  geo3: { topic: T, q: 'Welche Sprachen sind in Haiti Amtssprachen?', a: ['Spanisch und Englisch', 'Haitianisch (Kreyòl) und Französisch', 'Portugiesisch'], c: 1, ex: 'Haiti hat zwei Amtssprachen: Haitianisch und Französisch.' },
  geo4: { topic: T, q: 'Mit welchem Land teilt sich Haiti die Insel Hispaniola?', a: ['Mit Kuba', 'Mit der Dominikanischen Republik', 'Mit Jamaika'], c: 1, ex: 'Haiti liegt im Westen, die Dominikanische Republik im Osten von Hispaniola.' },
  geo5: { topic: T, q: 'Aus wie vielen Inseln bestehen die Bahamas ungefähr?', a: ['Aus etwa 7', 'Aus etwa 70', 'Aus fast 700'], c: 2, ex: 'Die Bahamas bestehen aus fast 700 Inseln und Cays – bewohnt sind nur etwa 30.' },
  geo6: { topic: T, q: 'Welches Land Südamerikas hat Küsten an der Karibik UND am Pazifik?', a: ['Kolumbien', 'Brasilien', 'Argentinien'], c: 0, ex: 'Kolumbien grenzt als einziges Land Südamerikas an beide Meere.' },
  geo7: { topic: T, q: 'Welche Musikrichtung stammt aus Jamaika?', a: ['Tango', 'Reggae', 'Flamenco'], c: 1, ex: 'Reggae entstand in Jamaika und wurde durch Bob Marley weltweit bekannt.' },
});

let scene = null;
export function init(sc) {
  scene = sc;
  for (const s of SIGHTS) {
    const g = new THREE.Group();
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.2, 0.15), new THREE.MeshLambertMaterial({ color: '#5c636b' })); post.position.y = 1.1;
    const sign = makeSign([`${s.flag} ${s.country}`, s.name], 2.6, 1.3, '#ffffff', '#1d3557', '#3a86ff'); sign.position.y = 2.3;
    const back = sign.clone(); back.rotation.y = Math.PI;
    g.add(post, sign, back); g.position.set(s.x, 0, s.z); scene.add(g);
  }
}
const seen = () => { if (!Array.isArray(M.save.sights)) M.save.sights = []; return M.save.sights; };
function show(s) {
  const $ = (id) => document.getElementById(id);
  M.setBusy(true);
  $('infoTitle').textContent = `${s.flag} ${s.country}`;
  const t = $('infoText'); t.innerHTML = '';
  const sub = document.createElement('div'); sub.className = 'sightSub'; sub.textContent = `${s.name} · ${s.place}`; t.appendChild(sub);
  const tbl = document.createElement('table'); tbl.className = 'facts';
  for (const [k, v] of s.facts) { const tr = document.createElement('tr'); const a = document.createElement('th'); a.textContent = k; const b = document.createElement('td'); b.textContent = v; tr.append(a, b); tbl.appendChild(tr); }
  t.appendChild(tbl);
  const k = document.createElement('p'); k.className = 'know'; k.textContent = '💡 Wusstest du? ' + s.know; t.appendChild(k);
  const list = seen();
  if (!list.includes(s.id)) { list.push(s.id); M.addMoney(100); }
  const n = document.createElement('p'); n.className = 'know'; n.textContent = `Gelesene Länder-Tafeln: ${list.length} von ${SIGHTS.length}`; t.appendChild(n);
  document.querySelector('#info .tag').textContent = 'SEHENSWÜRDIGKEIT · GEOGRAFIE';
  $('info').classList.add('on');
  $('infoClose').onclick = () => { $('info').classList.remove('on'); M.setBusy(false); document.querySelector('#info .tag').textContent = 'MISSIONSPUNKT · Mission folgt'; };
}
export function context(p) {
  if (p.inVeh) return null;
  for (const s of SIGHTS) if (Math.hypot(p.x - s.x, p.z - s.z) < 2.6) return { label: 'Infotafel lesen', run: () => show(s) };
  return null;
}
export function mapMarkers() { return SIGHTS.map((s) => ({ x: s.x, z: s.z, color: '#3a86ff', label: 'i' })); }
