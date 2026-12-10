// Lehreransicht: Schnellüberblick, ob der Stoff der Stunde wirklich gespielt wurde.
// Zeichnet je Tag die Spielzeit auf (Lernen / mit Auftrag unterwegs / freies Spiel) und je Mission
// Start, Dauer, Fragen beim ersten Versuch, Rätsel-Versuche und das Abschlussquiz.
import * as M from './mission.js';
import * as K from './kurs.js';

const $ = (id) => document.getElementById(id);
const day = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const hm = (t) => new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
const dm = (t) => new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
const mins = (s) => Math.round((s || 0) / 60);
function T() { const s = M.save; if (!s.tl || typeof s.tl !== 'object') s.tl = {}; s.tl.days = s.tl.days || {}; s.tl.ms = s.tl.ms || {}; return s.tl; }
const D = () => { const d = T().days, k = day(); return d[k] || (d[k] = { lern: 0, auftrag: 0, frei: 0, first: Date.now(), last: Date.now() }); };
const MS = (key) => { const m = T().ms; return m[key] || (m[key] = { t0: Date.now(), sec: 0, aq: [0, 0], q: [0, 0], pz: [], skip: 0 }); };
const act = () => (M.save.active && /^k_/.test(M.save.active) ? M.save.active : null);

// ---------- Aufzeichnung ----------
let ticks = 0;
function tick() {
  if (document.hidden || !M.save || !$('start').classList.contains('gone')) return;
  const menu = [...document.querySelectorAll('.panel.on')].some((p) => !['dlg', 'puzzle', 'lib', 'done'].includes(p.id));
  if (menu || $('teach').classList.contains('on')) return;
  const learning = !!document.querySelector('.actOv') || ['dlg', 'puzzle', 'lib', 'done'].some((id) => $(id) && $(id).classList.contains('on'));
  const d = D(), a = act();
  d[learning ? 'lern' : a ? 'auftrag' : 'frei']++; d.last = Date.now();
  if (a) MS(a).sec++;
  if (++ticks % 15 === 0) M.persist();
}
addEventListener('ncAnswer', (e) => { const a = act(); if (!a || !e.detail.first) return; const o = MS(a); o.aq[1]++; if (e.detail.ok) o.aq[0]++; });
addEventListener('ncQuiz', (e) => { const a = act(); if (!a) return; const o = MS(a); o.q[1]++; if (e.detail.ok) o.q[0]++; });
addEventListener('ncPuzzle', (e) => { const a = act(); if (!a) return; const o = MS(a); if (e.detail.ok) o.pz.push(e.detail.tries); else o.skip++; });
addEventListener('ncStart', (e) => { const o = MS(e.detail.key); if (!o.started) { o.started = true; o.t0 = Date.now(); } });

// ---------- Ansicht ----------
const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const doneAt = (c) => { const log = M.save.log || []; const ts = c.ids.map((id) => (log.find((e) => e.id === id) || {}).t || 0); return ts.every((t) => t) ? Math.max(...ts) : (K.done(c.id) ? -1 : 0); };
let MIS = [];
function stepInfo(c) {
  const m = MIS.find((x) => c.ids.includes(x.key)); if (!m) return '';
  const s = ((M.save.kurs || {})[m.id] || {}).s || 0;
  if (!s) return '';
  return s <= m.steps.length ? `Schritt ${s} von ${m.steps.length}` : 'Rückmeldung beim Auftraggeber + Abschlussquiz offen';
}
const pct = (r, n) => (n ? `${r}/${n}` : '–');
function render() {
  const box = $('teachBody'); box.innerHTML = '';
  const today = day(), dd = T().days[today] || { lern: 0, auftrag: 0, frei: 0 };
  const tot = dd.lern + dd.auftrag + dd.frei;
  $('teachSub').textContent = `${M.currentName ? M.currentName() : ''} · ${new Date().toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}, ${hm(Date.now())} Uhr`;
  // Zeitbalken heute
  const tb = h('div', 'tBox');
  tb.appendChild(h('div', 'tHead', `Heute gespielt: ${mins(tot)} min${dd.first ? ` (seit ${hm(dd.first)} Uhr)` : ''}`));
  const bar = h('div', 'tBar');
  for (const [k, cls, lab] of [['lern', 'l', 'Lernen (Aufgaben, Rätsel, Versuche, Bibliothek)'], ['auftrag', 'a', 'Mit Auftrag unterwegs'], ['frei', 'f', 'Freies Spiel']]) {
    const seg = h('span', cls); seg.style.flex = String(Math.max(dd[k], tot ? 0 : 1)); bar.appendChild(seg);
  }
  tb.appendChild(bar);
  const leg = h('div', 'tLeg');
  for (const [k, cls, lab] of [['lern', 'l', 'Lernen'], ['auftrag', 'a', 'mit Auftrag unterwegs'], ['frei', 'f', 'freies Spiel']]) leg.appendChild(h('span', cls, `${lab} ${mins(dd[k])} min`));
  tb.appendChild(leg);
  box.appendChild(tb);
  // Sonderakte Erwachsenwerden (Sexualerziehung) – Freischaltung je Gerät
  const ew = h('div', 'tBox');
  ew.appendChild(h('div', 'tHead', `🌱 Sonderakte „Erwachsenwerden“ (Pubertät, Zyklus, Verhütung): ${K.ERW_ON ? 'FREIGESCHALTET' : 'ausgeblendet'}`));
  ew.appendChild(h('small', null, K.ERW_ON ? 'Auf diesem Gerät sichtbar.' : 'Erst nach Information der Eltern freischalten. Gilt für dieses Gerät (alle Spielstände). Alternativ den Spiel-Link mit „#erwachsen“ verteilen.'));
  const eb = h('button', 'chip', K.ERW_ON ? 'Wieder ausblenden' : 'Auf diesem Gerät freischalten');
  eb.onclick = () => { const on = !K.ERW_ON; if (on && !confirm('Akte „Erwachsenwerden“ freischalten?\n\nBitte nur nach vorheriger Information der Eltern (Sexualerziehung). Das Spiel wird dafür neu geladen.')) return;
    K.setErw(on); M.persist(); if (!on && /erwachsen/i.test(location.hash)) location.hash = ''; location.reload(); };
  ew.appendChild(eb); box.appendChild(ew);
  // Thema der Stunde
  let sel = null; try { sel = localStorage.getItem('nc_teach_subj'); } catch (e) { /* egal */ }
  if (!K.SUBJECTS.some((s) => s.id === sel)) sel = (K.SUBJECTS.find((s) => s.chapters.some((c) => K.started(c.id) && !K.done(c.id))) || K.SUBJECTS[0]).id;
  box.appendChild(h('div', 'tLab', 'Thema der Stunde:'));
  const chips = h('div', 'tChips');
  for (const s of K.SUBJECTS) {
    const b = h('button', 'chip' + (s.id === sel ? ' on' : ''), `${s.icon} ${s.name}`);
    b.onclick = () => { try { localStorage.setItem('nc_teach_subj', s.id); } catch (e) { /* egal */ } render(); };
    chips.appendChild(b);
  }
  box.appendChild(chips);
  const S = K.SUBJECTS.find((s) => s.id === sel);
  const todayDone = S.chapters.filter((c) => { const t = doneAt(c); return t > 0 && day(t) === today; });
  const running = S.chapters.filter((c) => K.started(c.id) && !K.done(c.id));
  const v = h('div', 'tVerdict ' + (todayDone.length ? 'ok' : running.length ? 'mid' : 'no'));
  v.appendChild(h('b', null, todayDone.length ? `✅ Heute in „${S.name}“ abgeschlossen: ${todayDone.map((c) => K.label(c.id)).join(', ')}`
    : running.length ? `▶️ Heute noch nichts abgeschlossen – läuft gerade: ${running.map((c) => K.label(c.id)).join(', ')}` : `⚠️ Heute in „${S.name}“ nichts abgeschlossen`));
  const sub = S.chapters.filter((c) => K.done(c.id)).length;
  v.appendChild(h('small', null, `Insgesamt ${sub} von ${S.chapters.length} Kapiteln erledigt · Modus: ${K.track(S.id) ? K.trackName(S.id, K.track(S.id)) : 'noch nicht gewählt'}`));
  box.appendChild(v);
  // Tabelle
  const tab = h('table', 'tTab');
  const hr = h('tr'); for (const t of ['', 'Kapitel', 'Status', 'Zeit', 'Fragen in der Mission¹', 'Rätsel²', 'Abschlussquiz']) hr.appendChild(h('th', null, t)); tab.appendChild(hr);
  for (const c of S.chapters) {
    const t = doneAt(c), key = c.ids[c.ids.length - 1], o = (T().ms || {})[key];
    const st = t ? 'done' : K.started(c.id) ? 'run' : 'no';
    const tr = h('tr', st + (t > 0 && day(t) === today ? ' today' : ''));
    tr.appendChild(h('td', null, { done: '✅', run: '▶️', no: '⬜' }[st]));
    const td = h('td'); td.append(h('b', null, `${K.label(c.id)} ${c.title}`), h('br'), h('small', null, `„${c.mission}“`)); tr.appendChild(td);
    tr.appendChild(h('td', null, t > 0 ? (day(t) === today ? `HEUTE ${hm(t)}` : `${dm(t)}, ${hm(t)}`) : t < 0 ? 'erledigt' : st === 'run' ? stepInfo(c) || 'begonnen' : 'offen'));
    tr.appendChild(h('td', null, o && o.sec ? `${Math.max(1, mins(o.sec))} min` : '–'));
    tr.appendChild(h('td', null, o ? pct(o.aq[0], o.aq[1]) : '–'));
    tr.appendChild(h('td', null, o ? (o.pz.length || o.skip ? `${o.pz.length ? o.pz.map((n) => n <= 1 ? '✔' : `✔(${n})`).join(' ') : ''}${o.skip ? ` ${o.skip}× übersprungen` : ''}` : '–') : '–'));
    tr.appendChild(h('td', null, o && o.q[1] ? pct(o.q[0], o.q[1]) : '–'));
    tab.appendChild(tr);
  }
  const wrap = h('div', 'tScroll'); wrap.appendChild(tab); box.appendChild(wrap);
  box.appendChild(h('p', 'tNote', '¹ richtig beim ersten Versuch (Fachkarten und Versuchsfragen in der Mission). ² ✔ = gelöst, Zahl = Anzahl Versuche. Zeit = Spielzeit mit dieser Mission als aktivem Auftrag. Werte werden ab Version 17 erfasst.'));
  // Alles von heute
  box.appendChild(h('div', 'tLab', 'Heute insgesamt abgeschlossen:'));
  const all = K.CHAPTERS.filter((c) => { const t = doneAt(c); return t > 0 && day(t) === today; });
  if (!all.length) box.appendChild(h('p', 'tNote', 'Heute noch keine Mission abgeschlossen.'));
  else { const ul = h('ul', 'tList'); for (const c of all) ul.appendChild(h('li', null, `${hm(doneAt(c))} · ${K.label(c.id)} ${K.fullName(c.id)}`)); box.appendChild(ul); }
  // Verlauf
  const days = Object.entries(T().days).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 7);
  if (days.length > 1) {
    box.appendChild(h('div', 'tLab', 'Letzte Spieltage:'));
    const ul = h('ul', 'tList');
    for (const [k, d] of days) { const n = K.CHAPTERS.filter((c) => { const t = doneAt(c); return t > 0 && day(t) === k; }).length; ul.appendChild(h('li', null, `${k.split('-').reverse().join('.')} · ${mins(d.lern + d.auftrag + d.frei)} min (Lernen ${mins(d.lern)}) · ${n} Mission(en) abgeschlossen`)); }
    box.appendChild(ul);
  }
}
export function open() { render(); $('teach').classList.add('on'); }
export function init(missions) {
  MIS = missions || [];
  setInterval(tick, 1000);
  $('teachClose').onclick = () => $('teach').classList.remove('on');
  $('teachBtn').onclick = open;
}
