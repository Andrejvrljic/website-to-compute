// Stadtbibliothek Nice City: Hier liegt das Wissen aller Akten – Merkwissen, Lernkarten,
// Rätsel zum Wiederholen und Probetests. Gedacht zum Lernen vor Tests und Klassenarbeiten.
import * as THREE from 'three';
import * as ST from './stores.js';
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import * as UI from './ui.js';
import { makeSign } from './build.js';
import { showPuzzle } from './puzzle.js';

export const LIB = { x0: -85, x1: -55, z0: -41, z1: -19, door: { x: -50.2, z: -30 } };
let hooks = { pause: () => {} }, MIS = [];
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- Gebäude: klassischer Bau mit Säulenportal und Kuppel ----------
function buildLibrary(scene) {
  const L = LIB, cx = (L.x0 + L.x1) / 2, cz = (L.z0 + L.z1) / 2, w = L.x1 - L.x0, d = L.z1 - L.z0;
  const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
  const stone = mat('#efe4c8'), dark = mat('#cdbf9c'), copper = mat('#5fa58f'), glass = mat('#2b4a63');
  const add = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = true; o.receiveShadow = true; scene.add(o); return o; };
  add(new THREE.BoxGeometry(w + 2, 1.2, d + 2), dark, cx, 0.6, cz);                     // Sockel
  add(new THREE.BoxGeometry(w, 11, d), stone, cx, 6.2, cz);                               // Halle
  add(new THREE.BoxGeometry(w + 1.2, 0.8, d + 1.2), dark, cx, 12.1, cz);                  // Gesims
  // Hohe Fenster auf allen Seiten
  for (let k = 0; k < 6; k++) { const x = L.x0 + 3 + k * (w - 6) / 5; for (const z of [L.z0 - 0.06, L.z1 + 0.06]) add(new THREE.BoxGeometry(2.2, 6, 0.1), glass, x, 6, z); }
  for (const z of [cz - 6, cz + 6]) add(new THREE.BoxGeometry(0.1, 6, 2.2), glass, L.x0 - 0.06, 6, z);
  // Kuppel mit Laterne
  add(new THREE.CylinderGeometry(6.5, 6.5, 2.2, 24), stone, cx, 13.6, cz);
  add(new THREE.SphereGeometry(6.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), copper, cx, 14.7, cz);
  add(new THREE.CylinderGeometry(0.9, 1.1, 2, 10), stone, cx, 21.6, cz);
  add(new THREE.ConeGeometry(1.2, 1.6, 10), copper, cx, 23.4, cz);
  // Portal nach Osten: Treppe, Säulen, Giebel
  const px = L.x1;
  for (let s = 0; s < 4; s++) add(new THREE.BoxGeometry(2.2 - s * 0.5, 0.3, 14), dark, px + 2.4 - s * 0.5, 0.15 + s * 0.3, cz);
  for (let k = 0; k < 6; k++) add(new THREE.CylinderGeometry(0.45, 0.55, 9.6, 12), stone, px + 2.2, 6, cz - 6.25 + k * 2.5);
  add(new THREE.BoxGeometry(3.4, 0.8, 15.6), dark, px + 1.9, 11.2, cz);
  const ped = new THREE.BufferGeometry();
  ped.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -7.8, 0, 3, 0, 0, 0, 7.8, 3.4, 0, -7.8, 3.4, 3, 0, 3.4, 0, 7.8], 3));
  ped.setIndex([0, 1, 2, 3, 5, 4, 0, 3, 4, 0, 4, 1, 2, 1, 4, 2, 4, 5, 0, 2, 5, 0, 5, 3]); ped.computeVertexNormals();
  add(ped, stone, px + 0.2, 11.6, cz);
  add(new THREE.BoxGeometry(0.15, 4.2, 3), mat('#5a3a1e'), px + 0.05, 2.9, cz);          // Tür
  const sg = makeSign(['STADTBIBLIOTHEK', 'Wissen aller Akten · Lernen für Tests'], 12, 1.8, '#1d3557', '#ffd23f', '#ffd23f');
  sg.position.set(px + 3.65, 9.7, cz); sg.rotation.y = Math.PI / 2; scene.add(sg);
  const sg2 = makeSign(['📚 BIBLIOTHEK'], 6, 1.2, '#1d3557', '#ffffff', '#ffd23f');
  sg2.position.set(px + 7, 3.2, cz + 9); sg2.rotation.y = Math.PI / 2; scene.add(sg2);
  add(new THREE.BoxGeometry(0.2, 2.6, 0.2), mat('#444'), px + 6.95, 1.3, cz + 9);
  // Kollision
  W.addBox(L.x0 - 1, L.x1 + 0.2, L.z0 - 1, L.z1 + 1, 24, 'bld');
  for (let k = 0; k < 6; k++) W.addCirc(px + 2.2, cz - 6.25 + k * 2.5, 0.55, 10);
  // Leuchtring am Eingang
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.13, 6, 24).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd23f' }));
  ring.position.set(L.door.x, 0.2, L.door.z); scene.add(ring); LIB.ring = ring;
}

// ---------- Katalog aus allen Akten ----------
function catalog() {
  const all = M.allQuestions();
  const qsBy = (fn) => Object.entries(all).filter(([id, q]) => fn(id, q) && !q.story).map(([id, q]) => ({ id, ...q }));
  const fin = M.save.finished || [];
  const secs = [];
  // Sexualkunde (erste Mission)
  secs.push({ id: 'sex', name: 'Sexualkunde', icon: '🤰', chapters: [{ id: 'start', label: 'S1', title: 'Schwangerschaft & Drogen', mission: 'Ein guter Start', done: !!M.save.done,
    merk: { profi: M.MERK_START, klein: M.MERK_START }, qs: qsBy((id, q) => q.topic === 'Bio · Schwangerschaft'), cards: [] }] });
  for (const S of K.SUBJECTS) {
    const sec = { id: S.id, name: S.name, icon: S.icon, chapters: [] };
    for (const c of S.chapters) {
      const ch = { id: c.id, label: `${S.short}${c.n}`, title: c.title, mission: c.mission, done: c.ids.every((f) => fin.includes(f)), merk: { profi: [], klein: [] }, qs: [], cards: [], puzzles: [] };
      const m = MIS.find((x) => x.id === c.id);
      if (m) {
        ch.merk = m.merk.all ? { profi: m.merk.all, klein: m.merk.all } : m.merk;
        const ids = [...new Set([...(m.libQ || []), ...(m.quiz.profi || []), ...(m.quiz.klein || []), ...(m.quiz.all || []), ...(Array.isArray(m.quiz) ? m.quiz : [])])];
        ch.qs = ids.map((id) => ({ id, ...(all[id] || {}) })).filter((q) => q.q);
        for (const st of m.steps) for (const cd of ((st.act || {}).cards || [])) if (cd.o) ch.cards.push({ q: (cd.t ? cd.t + ' – ' : '') + cd.q, a: cd.o.map((x) => x.replace(/^\*/, '')), c: cd.o.findIndex((x) => x.startsWith('*')), ex: cd.x });
        ch.puzzles = m.steps.map((st, k) => ({ name: `Rätsel ${k + 1}`, make: st.pz }));
      }
      sec.chapters.push(ch);
    }
    secs.push(sec);
  }
  return secs;
}

// ---------- Oberfläche ----------
let cur = null;   // { secs, sec, ch, tab, lvl, cardI, flip, test }
export function open() {
  hooks.pause(true);
  cur = { secs: catalog(), sec: null, ch: null, tab: 'merk', lvl: null, cardI: 0, flip: false };
  $('libSearch').value = '';
  $('lib').classList.add('on'); render();
}
function close() { $('lib').classList.remove('on'); cur = null; hooks.pause(false); }
function render() {
  const body = $('libBody'), crumbs = $('libCrumbs');
  body.innerHTML = '';
  if (!cur.sec) {   // Übersicht aller Akten
    crumbs.textContent = 'Alle Akten';
    const q = $('libSearch').value.trim().toLowerCase();
    if (q.length >= 3) return renderSearch(q, body);
    for (const s of cur.secs) {
      const d = s.chapters.filter((c) => c.done).length;
      const b = document.createElement('button'); b.className = 'libSec';
      b.innerHTML = `<span class="ic">${s.icon}</span><b>${esc(s.name)}</b><small>${d}/${s.chapters.length} gelöst · ${s.chapters.reduce((n, c) => n + c.qs.length + c.cards.length, 0)} Lernkarten</small>`;
      b.onclick = () => { cur.sec = s; render(); };
      body.appendChild(b);
    }
    return;
  }
  if (!cur.ch) {    // Kapitel einer Akte
    crumbs.innerHTML = ''; crumbs.append(link('Alle Akten', () => { cur.sec = null; render(); }), ` › ${cur.sec.name}`);
    for (const c of cur.sec.chapters) {
      const b = document.createElement('button'); b.className = 'libCh' + (c.done ? ' done' : '');
      b.innerHTML = `<span class="lbl">${esc(c.label)}</span><span><b>${esc(c.title)}</b><small>Mission: ${esc(c.mission)}</small></span><span class="st">${c.done ? '✔ gelöst' : 'offen'}</span>`;
      b.onclick = () => { cur.ch = c; cur.tab = 'merk'; cur.cardI = 0; cur.flip = false; cur.lvl = K.track(cur.sec.id === 'sex' ? 'genetik' : cur.sec.id) || 'klein'; render(); };
      body.appendChild(b);
    }
    const t = document.createElement('button'); t.className = 'pb main libTestBtn'; t.textContent = `📝 Probetest: ganze Akte ${cur.sec.name}`;
    t.onclick = () => startTest(cur.sec.chapters.flatMap((c) => [...c.qs, ...c.cards]), `Probetest ${cur.sec.name}`);
    body.appendChild(t);
    return;
  }
  const c = cur.ch;
  crumbs.innerHTML = ''; crumbs.append(link('Alle Akten', () => { cur.sec = null; cur.ch = null; render(); }), ' › ', link(cur.sec.name, () => { cur.ch = null; render(); }), ` › ${c.label} ${c.title}`);
  const tabs = document.createElement('div'); tabs.className = 'libTabs';
  for (const [id, name] of [['merk', '📒 Merkwissen'], ['cards', '🃏 Lernkarten'], ['puz', '🧩 Rätsel'], ['test', '📝 Test']]) {
    if (id === 'puz' && !(c.puzzles && c.puzzles.length)) continue;
    const b = document.createElement('button'); b.className = 'chip' + (cur.tab === id ? ' on' : ''); b.textContent = name; b.onclick = () => { cur.tab = id; cur.cardI = 0; cur.flip = false; if (id === 'test') startTest([...c.qs, ...c.cards], `Test ${c.label}: ${c.title}`); else render(); };
    tabs.appendChild(b);
  }
  body.appendChild(tabs);
  if (!c.done) { const n = document.createElement('p'); n.className = 'libNote'; n.textContent = '🔓 Diese Mission hast du noch nicht gelöst – lernen kannst du trotzdem schon.'; body.appendChild(n); }
  if (cur.tab === 'merk') {
    const lv = document.createElement('div'); lv.className = 'libTabs';
    for (const [id, name] of [['klein', 'Grundwissen (Sek I)'], ['profi', 'Profiwissen (Oberstufe)']]) { const b = document.createElement('button'); b.className = 'chip' + (cur.lvl === id ? ' on' : ''); b.textContent = name; b.onclick = () => { cur.lvl = id; render(); }; lv.appendChild(b); }
    body.appendChild(lv);
    const ul = document.createElement('ul'); ul.className = 'libMerk';
    for (const f of (c.merk[cur.lvl] || c.merk.profi || [])) { const li = document.createElement('li'); li.textContent = f; ul.appendChild(li); }
    body.appendChild(ul);
  } else if (cur.tab === 'cards') {
    const list = [...c.qs, ...c.cards];
    if (!list.length) { body.append('Für dieses Kapitel gibt es noch keine Lernkarten.'); return; }
    const q = list[cur.cardI % list.length];
    const card = document.createElement('div'); card.className = 'libCard' + (cur.flip ? ' flip' : '');
    card.innerHTML = cur.flip ? `<small>Antwort</small><b>${esc(q.a[q.c])}</b><p>${esc(q.ex || '')}</p>` : `<small>Karte ${cur.cardI % list.length + 1} von ${list.length} · antippen zum Umdrehen</small><b>${esc(q.q)}</b>`;
    card.onclick = () => { cur.flip = !cur.flip; render(); };
    body.appendChild(card);
    const nav = document.createElement('div'); nav.className = 'libTabs';
    const prev = document.createElement('button'); prev.className = 'pb'; prev.textContent = '‹ Zurück'; prev.onclick = () => { cur.cardI = (cur.cardI - 1 + list.length) % list.length; cur.flip = false; render(); };
    const next = document.createElement('button'); next.className = 'pb main'; next.textContent = 'Nächste ›'; next.onclick = () => { cur.cardI = (cur.cardI + 1) % list.length; cur.flip = false; render(); };
    nav.append(prev, next); body.appendChild(nav);
  } else if (cur.tab === 'puz') {
    const p = document.createElement('p'); p.className = 'libNote'; p.textContent = 'Die Rätsel aus der Mission – zum Üben, ohne Belohnung. Grund- oder Profiwissen richtet sich nach deinem Modus in dieser Akte.';
    body.appendChild(p);
    for (const z of c.puzzles) {
      let cfg = null; try { cfg = z.make(); } catch (_) { continue; }
      const b = document.createElement('button'); b.className = 'libCh'; b.innerHTML = `<span class="lbl">🧩</span><span><b>${esc(cfg.title)}</b><small>${esc(cfg.tag || '')}</small></span><span class="st">Spielen</span>`;
      b.onclick = () => { $('lib').classList.remove('on'); showPuzzle(cfg, (ok) => { UI.toast(ok ? 'Gelöst – sehr gut!' : 'Übersprungen.', 2); $('lib').classList.add('on'); render(); }, () => { $('lib').classList.add('on'); render(); }); };
      body.appendChild(b);
    }
  }
}
function link(t, fn) { const a = document.createElement('button'); a.className = 'libLink'; a.textContent = t; a.onclick = fn; return a; }
function renderSearch(q, body) {
  $('libCrumbs').textContent = `Suche: „${q}“`;
  let n = 0;
  for (const s of cur.secs) for (const c of s.chapters) {
    const hits = [...(c.merk.profi || []), ...(c.merk.klein || [])].filter((f) => f.toLowerCase().includes(q));
    const qh = [...c.qs, ...c.cards].filter((x) => (x.q + ' ' + x.a[x.c] + ' ' + (x.ex || '')).toLowerCase().includes(q));
    if (!hits.length && !qh.length) continue;
    n++;
    const b = document.createElement('button'); b.className = 'libCh';
    b.innerHTML = `<span class="lbl">${esc(c.label)}</span><span><b>${esc(s.name)}: ${esc(c.title)}</b><small>${esc([...new Set(hits)][0] || qh[0].q)}</small></span><span class="st">${hits.length + qh.length} Treffer</span>`;
    b.onclick = () => { $('libSearch').value = ''; cur.sec = s; cur.ch = c; cur.tab = hits.length ? 'merk' : 'cards'; cur.lvl = K.track(s.id === 'sex' ? 'genetik' : s.id) || 'klein'; render(); };
    body.appendChild(b);
  }
  if (!n) body.append('Nichts gefunden. Versuch ein anderes Stichwort (z. B. „Mitose“, „Dopamin“, „Halbwertszeit“).');
}
// ---------- Probetest: 8 zufällige Fragen, Auswertung am Ende ----------
function startTest(pool, title) {
  const qs = pool.filter((x) => x && x.a && x.c >= 0).sort(() => Math.random() - 0.5).slice(0, 8);
  if (!qs.length) { UI.toast('Für diesen Bereich gibt es noch keine Testfragen.', 2.5); return; }
  cur.test = { qs, i: 0, right: 0, wrong: [], title };
  renderTest();
}
function renderTest() {
  const T = cur.test, body = $('libBody');
  body.innerHTML = '';
  $('libCrumbs').innerHTML = ''; $('libCrumbs').append(link('Test abbrechen', () => { cur.test = null; cur.tab = 'merk'; render(); }), ` › ${T.title}`);
  if (T.i >= T.qs.length) {
    const pct = Math.round(T.right / T.qs.length * 100);
    const grade = pct >= 92 ? 'sehr gut' : pct >= 81 ? 'gut' : pct >= 67 ? 'befriedigend' : pct >= 50 ? 'ausreichend' : 'noch nicht sicher';
    const r = document.createElement('div'); r.className = 'libCard flip';
    r.innerHTML = `<small>Ergebnis</small><b>${T.right} von ${T.qs.length} richtig (${pct} %) – ${grade}</b><p>${T.wrong.length ? 'Schau dir diese Themen nochmal an:' : 'Alles richtig – stark!'}</p>`;
    body.appendChild(r);
    const ul = document.createElement('ul'); ul.className = 'libMerk';
    for (const q of T.wrong) { const li = document.createElement('li'); li.innerHTML = `<b>${esc(q.q)}</b><br>✔ ${esc(q.a[q.c])}${q.ex ? `<br><small>${esc(q.ex)}</small>` : ''}`; ul.appendChild(li); }
    body.appendChild(ul);
    const again = document.createElement('button'); again.className = 'pb main'; again.textContent = 'Neuer Test'; again.onclick = () => startTest(T.qs.concat(), T.title);
    body.appendChild(again);
    return;
  }
  const q = T.qs[T.i];
  const card = document.createElement('div'); card.className = 'libCard';
  card.innerHTML = `<small>Frage ${T.i + 1} von ${T.qs.length}</small><b>${esc(q.q)}</b>`;
  body.appendChild(card);
  const order = q.a.map((_, k) => k).sort(() => Math.random() - 0.5);
  for (const k of order) {
    const b = document.createElement('button'); b.className = 'opt libOpt'; b.textContent = q.a[k];
    b.onclick = () => {
      const ok = k === q.c; if (ok) T.right++; else T.wrong.push(q);
      for (const x of body.querySelectorAll('.libOpt')) x.disabled = true;
      b.classList.add(ok ? 'right' : 'wrong');
      const ex = document.createElement('p'); ex.className = 'ex ' + (ok ? 'good' : 'bad'); ex.textContent = (ok ? '✔ ' : `✘ Richtig wäre: ${q.a[q.c]}. `) + (q.ex || ''); body.appendChild(ex);
      const nx = document.createElement('button'); nx.className = 'pb main'; nx.textContent = T.i + 1 < T.qs.length ? 'Weiter' : 'Auswertung'; nx.onclick = () => { T.i++; renderTest(); }; body.appendChild(nx);
    };
    body.appendChild(b);
  }
}

// ---------- Schnittstelle ----------
export function init(scene, h, missions) {
  hooks = { ...hooks, ...h }; MIS = missions || [];
  buildLibrary(scene);
  $('libClose').onclick = close;
  $('libSearch').oninput = () => { if (cur) { cur.test = null; cur.sec = null; cur.ch = null; render(); } };
}
export function openAt(secId, tab) {
  open();
  if (secId) { const s = cur.secs.find((q) => q.id === secId); if (s) { cur.sec = s; render(); } }
  if (tab === 'test') { const b = [...document.querySelectorAll('#lib button')].find((x) => /Test/.test(x.textContent)); if (b) b.click(); }
}
export function context(p) {
  if (p.inVeh || cur) return null;
  if (Math.hypot(p.x - LIB.door.x, p.z - LIB.door.z) < 2.8) return { label: 'Bibliothek betreten', run: () => ST.enter('library', { x: LIB.door.x, z: LIB.door.z, rot: -Math.PI / 2 }) };
  return null;
}
export function update(t) { if (LIB.ring) { const s = 1 + Math.sin(t * 3) * 0.08; LIB.ring.scale.set(s, 1, s); } }
export function mapMarkers() { return [{ x: LIB.door.x, z: LIB.door.z, color: '#1d3557', label: '📚' }]; }
