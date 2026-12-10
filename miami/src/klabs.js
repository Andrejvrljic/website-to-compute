// Lern-Ansichten („Monitor“, „Mikroskop“, „Lehrbuch“) für die älteren Akten: nach der Stadtaktion wechselt
// die Ansicht in ein Schaubild bzw. ein Experiment. Fragen kommen erst, wenn die Beobachtung gemacht wurde.
import { overlay, inlineQ, shuffle, labBusy, timers } from './kact.js';
import * as K from './kurs.js';
// Timer über kact.js, damit „✕ Verlassen“ auch Animationen der Lernansichten sicher beendet
function setTimeout(f, ms) { return timers.setTimeout(f, ms); }
function setInterval(f, ms) { return timers.setInterval(f, ms); }
function requestAnimationFrame(f) { return timers.requestAnimationFrame(f); }

// ---------- Rahmen ----------
function L(title, intro, qs, setup) {
  return (a, at, from, done) => {
    labBusy(true);
    const o = overlay(title), msg = o.querySelector('.msg'), area = o.querySelector('.area');
    o.querySelector('.tag').textContent = 'LERNANSICHT';
    area.classList.add('col'); msg.textContent = intro;
    const work = document.createElement('div'); work.className = 'labW'; area.appendChild(work);
    const dQ = document.createElement('div'); dQ.className = 'dQ'; area.appendChild(dQ);
    let k = 0, stop = () => {};
    const QS = typeof qs === 'function' ? qs() : qs;   // Fragen können je nach Modus (Profi/Kleinkrimineller) verschieden sein
    const next = () => { if (k < QS.length) inlineQ(dQ, QS[k++], next); else { stop(); o.remove(); labBusy(false); done('ok'); } };
    const ready = () => { if (!dQ.childElementCount) next(); };
    stop = setup(work, ready) || (() => {});
    o.cleanup = () => stop();
    return null;
  };
}
const el = (p, tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; p.appendChild(e); return e; };
const btn = (p, text, fn, cls = 'pb') => { const b = el(p, 'button', cls, text); b.onclick = fn; return b; };
const note = (p) => el(p, 'p', 'ex');
const say = (n, text, good) => { n.className = 'ex ' + (good === true ? 'good' : good === false ? 'bad' : ''); n.textContent = text; };
function cv(p, w, h) { const c = el(p, 'canvas', 'labC'); c.width = w; c.height = h; c.style.width = '100%'; c.style.maxWidth = w + 'px'; return c.getContext('2d'); }
const clock = () => { let l = 0; return () => { const n2 = performance.now(), d = l ? Math.min(0.05, (n2 - l) / 1000) : 0.016; l = n2; return d; }; };
const rel = (c, e, w, h) => { const r = c.canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * w, (e.clientY - r.top) / r.height * h]; };
function plot(c, W, H, series, xmax, ymax, xl, yl, marks, ymin = 0) {   // series: [{pts:[[x,y]], col, name}]
  c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(40, 8); c.lineTo(40, H - 22); c.lineTo(W - 8, H - 22); c.stroke();
  c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.textAlign = 'right'; c.fillText(xl, W - 8, H - 6); c.textAlign = 'left'; c.fillText(yl, 44, 14);
  const X = (x) => 40 + x / xmax * (W - 50), Y = (y) => H - 22 - (Math.max(ymin, Math.min(y, ymax)) - ymin) / (ymax - ymin) * (H - 34);
  for (const m of marks || []) { c.strokeStyle = m.col; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(40, Y(m.y)); c.lineTo(W - 8, Y(m.y)); c.stroke(); c.setLineDash([]); c.fillStyle = m.col; c.fillText(m.t, W - 150, Y(m.y) - 4); }
  let ly = 28;
  for (const s of series) {
    c.strokeStyle = s.col; c.lineWidth = 2.5; c.beginPath(); s.pts.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)))); c.stroke(); c.lineWidth = 1;
    if (s.dots) for (const [x, y] of s.pts) { c.fillStyle = s.col; c.beginPath(); c.arc(X(x), Y(y), 3.5, 0, 7); c.fill(); }
    if (s.name) { c.fillStyle = s.col; c.fillText('■ ' + s.name, 48, ly); ly += 14; }
  }
}

// =============== GENETIK ===============
const COMP = { A: 'T', T: 'A', G: 'C', C: 'G' };
const lab_dna = L('🖥️ Docs Monitor: DNA-Baukasten', 'Doc hat die DNA aus der Kippe sequenziert – aber nur einen Strang. Ergänze den Gegenstrang Base für Base. Der Monitor zeigt die Wasserstoffbrücken.', [
  { q: 'Warum lässt sich ein DNA-Abschnitt mit vielen G-C-Paaren schwerer trennen?', o: ['*G und C sind durch drei Wasserstoffbrücken verbunden, A und T nur durch zwei.', 'G und C sind schwerer.', 'G-C-Paare sind kovalent verbunden.'], x: 'Mehr Wasserstoffbrücken = mehr Energie zum Trennen (z. B. höhere Schmelztemperatur).' },
  { q: 'Der Strang lautet 5′-ATGC-3′. Wie lautet der Gegenstrang?', o: ['*3′-TACG-5′', '5′-ATGC-3′', '3′-UACG-5′'], x: 'Komplementär und antiparallel: A–T, G–C, die Richtung läuft entgegengesetzt.' },
], (w, ready) => {
  const tpl = Array.from({ length: 10 }, () => 'ATGC'[Math.floor(Math.random() * 4)]);
  if (!tpl.includes('G') && !tpl.includes('C')) tpl[3] = 'G';
  const got = [], c = cv(w, 560, 170), n = note(w), row = el(w, 'div', 'labRow2');
  const COL = { A: '#ff6b6b', T: '#ffd23f', G: '#4cc9f0', C: '#7CFF4F' };
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 170); c.font = 'bold 18px monospace'; c.textAlign = 'center';
    c.fillStyle = '#9ab'; c.font = '12px system-ui'; c.fillText("5′", 22, 40); c.fillText("3′", 538, 40); c.fillText("3′", 22, 140); c.fillText("5′", 538, 140); c.font = 'bold 18px monospace';
    tpl.forEach((b, i) => {
      const x = 60 + i * 48; c.fillStyle = COL[b]; c.fillRect(x - 18, 28, 36, 24); c.fillStyle = '#111'; c.fillText(b, x, 46);
      const g = got[i];
      if (g) { c.fillStyle = COL[g]; c.fillRect(x - 18, 118, 36, 24); c.fillStyle = '#111'; c.fillText(g, x, 136); const nb = g === 'G' || g === 'C' ? 3 : 2;
        c.strokeStyle = '#fff'; c.setLineDash([3, 3]); for (let k = 0; k < nb; k++) { const dx = (k - (nb - 1) / 2) * 8; c.beginPath(); c.moveTo(x + dx, 54); c.lineTo(x + dx, 116); c.stroke(); } c.setLineDash([]); }
      else { c.strokeStyle = 'rgba(255,255,255,.3)'; c.strokeRect(x - 18, 118, 36, 24); if (i === got.length) { c.strokeStyle = '#fff'; c.strokeRect(x - 20, 116, 40, 28); } }
    });
    c.strokeStyle = '#cfe8ff'; c.lineWidth = 3; c.beginPath(); c.moveTo(36, 22); c.lineTo(524, 22); c.moveTo(36, 148); c.lineTo(524, 148); c.stroke(); c.lineWidth = 1;
  };
  for (const b of 'ATGC') btn(row, b, () => {
    if (got.length >= tpl.length) return;
    const need = COMP[tpl[got.length]];
    if (b !== need) return say(n, `✘ ${tpl[got.length]} paart nicht mit ${b}. Regel: A–T und G–C.`, false);
    got.push(b); draw();
    if (got.length === tpl.length) { const gc = got.filter((x) => x === 'G' || x === 'C').length; say(n, `✔ Gegenstrang fertig! ${gc} G-C-Paare (je 3 Brücken) und ${10 - gc} A-T-Paare (je 2 Brücken) = ${gc * 3 + (10 - gc) * 2} Wasserstoffbrücken.`, true); ready(); }
    else say(n, `✔ ${tpl[got.length - 1]}–${b}`, true);
  }, 'chip big');
  draw();
});

const lab_rep = L('🖥️ Animation: Die Replikationsgabel', 'In der Fälscherwerkstatt läuft ein Lernvideo über DNA-Kopien. Setz die Enzyme in der richtigen Reihenfolge ein – die Animation zeigt, was sie tun.', [
  { q: 'Warum heißt die Replikation „semikonservativ“?', o: ['*Jede neue DNA besteht aus einem alten und einem neuen Strang.', 'Die alte DNA bleibt komplett erhalten.', 'Nur die Hälfte der DNA wird kopiert.'], x: 'Meselson und Stahl haben das 1958 mit schwerem Stickstoff bewiesen.' },
  { q: 'Warum entstehen am Folgestrang Okazaki-Fragmente?', o: ['*Die DNA-Polymerase kann nur in 5′→3′-Richtung anbauen – am Folgestrang also nur stückweise.', 'Weil der Strang kaputt ist.', 'Weil die Helikase zu langsam ist.'], x: 'Die Ligase verknüpft die Stücke anschließend.' },
], (w, ready) => {
  const ORDER = ['Helikase', 'Primase', 'DNA-Polymerase', 'Ligase'];
  const INFO = ['entwindet die Doppelhelix und trennt die Stränge', 'setzt kurze RNA-Startstücke (Primer)', 'baut komplementäre Nukleotide an – nur in 5′→3′-Richtung', 'verbindet die Okazaki-Fragmente zu einem Strang'];
  let st = 0, t = 0, raf = 0; const c = cv(w, 560, 200), n = note(w), row = el(w, 'div', 'labRow2');
  const tick = clock();
  const frame = () => {
    t += tick(); c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    const open = st >= 1 ? Math.min(1, t * 0.8) : 0, fx = 300 - open * 120;
    c.lineWidth = 5; c.strokeStyle = '#4361ee'; c.beginPath(); c.moveTo(540, 92); c.lineTo(fx, 92); c.lineTo(40, 40); c.stroke(); c.strokeStyle = '#4361ee'; c.beginPath(); c.moveTo(540, 108); c.lineTo(fx, 108); c.lineTo(40, 160); c.stroke();
    for (let x = fx; x < 540; x += 14) { c.strokeStyle = '#fff3'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 94); c.lineTo(x, 106); c.stroke(); }
    const P = (top, s2, off) => top ? [fx + (40 - fx) * s2, 92 + (40 - 92) * s2 + off] : [fx + (40 - fx) * s2, 108 + (160 - 108) * s2 - off];
    const seg2 = (top, s0, s1, col, wd) => { const [ax, ay] = P(top, s0, 9), [bx, by] = P(top, s1, 9); c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); };
    const FR = [0.05, 0.37, 0.69];
    if (st >= 3) { const p = Math.min(1, t * 0.6); seg2(true, 0.02, 0.02 + 0.95 * p, '#ffd23f', 5); for (const f of FR) seg2(false, f, f + (st >= 4 ? 0.32 : 0.27 * p), '#ffd23f', 5); }
    if (st >= 2) { seg2(true, 0.02, 0.06, '#e63946', 6); if (st < 4) for (const f of FR) seg2(false, f, f + 0.04, '#e63946', 6); }
    c.lineWidth = 1;
    if (st >= 4) { c.fillStyle = '#7CFF4F'; c.font = 'bold 13px system-ui'; c.fillText('Ligase: Lücken geschlossen ✔', 60, 190); }
    c.font = '12px system-ui'; c.fillStyle = '#9ab'; c.fillText('Leitstrang (kontinuierlich)', 60, 24); c.fillText('Folgestrang (Okazaki-Fragmente)', 60, 182 - (st >= 4 ? 20 : 0));
    raf = requestAnimationFrame(frame);
  };
  for (const e of shuffle(ORDER)) btn(row, e, () => {
    if (st >= 4) return;
    if (e !== ORDER[st]) return say(n, `✘ ${e} kann jetzt noch nicht arbeiten. ${st === 0 ? 'Erst müssen die Stränge getrennt werden.' : `Nach der ${ORDER[st - 1]} ist ein anderes Enzym dran.`}`, false);
    st++; t = 0; say(n, `✔ ${e}: ${INFO[st - 1]}.`, true);
    if (st === 4) setTimeout(() => { say(n, '✔ Fertig: zwei DNA-Moleküle – jedes aus einem alten (blau) und einem neuen (gelb) Strang.', true); ready(); }, 1200);
  }, 'chip');
  frame(); return () => cancelAnimationFrame(raf);
});

const PH = ['Interphase', 'Prophase', 'Metaphase', 'Anaphase', 'Telophase'];
function drawCell(c, x, y, s, ph, mark) {
  c.fillStyle = '#f6e7f3'; c.strokeStyle = '#a05195'; c.lineWidth = 2; c.beginPath(); if (c.roundRect) c.roundRect(x + 3, y + 3, s - 6, s - 6, 10); else c.rect(x + 3, y + 3, s - 6, s - 6); c.fill(); c.stroke();
  const cx = x + s / 2, cy = y + s / 2, chr = (px, py, ang, col = '#5a189a') => { c.save(); c.translate(px, py); c.rotate(ang); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(-5, -6); c.lineTo(5, 6); c.moveTo(5, -6); c.lineTo(-5, 6); c.stroke(); c.restore(); };
  if (ph === 0) { c.fillStyle = '#d5b8e8'; c.beginPath(); c.arc(cx, cy, s * 0.22, 0, 7); c.fill(); c.fillStyle = '#7b2cbf'; for (let k = 0; k < 14; k++) { c.fillRect(cx + Math.cos(k * 2.4) * s * 0.14 * ((k % 3) / 3 + 0.3), cy + Math.sin(k * 2.4) * s * 0.14 * ((k % 3) / 3 + 0.3), 2, 2); } }
  if (ph === 1) { c.strokeStyle = '#a05195'; c.setLineDash([4, 3]); c.beginPath(); c.arc(cx, cy, s * 0.24, 0, 7); c.stroke(); c.setLineDash([]); for (let k = 0; k < 4; k++) chr(cx + Math.cos(k * 1.7) * s * 0.11, cy + Math.sin(k * 1.7) * s * 0.11, k); }
  if (ph === 2) { c.strokeStyle = '#bbb'; c.lineWidth = 1; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + 10, cy); c.lineTo(cx, cy + k * 9); c.lineTo(x + s - 10, cy); c.stroke(); } for (let k = 0; k < 4; k++) chr(cx, cy - 15 + k * 10, 0); }
  if (ph === 3) { for (const d of [-1, 1]) for (let k = 0; k < 4; k++) { const px = cx + d * s * 0.22, py = cy - 15 + k * 10; c.strokeStyle = '#5a189a'; c.lineWidth = 3; c.beginPath(); c.moveTo(px - d * 6, py - 5); c.lineTo(px, py); c.lineTo(px - d * 6, py + 5); c.stroke(); } }
  if (ph === 4) { c.strokeStyle = '#a05195'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx, y + 6); c.lineTo(cx, y + 18); c.moveTo(cx, y + s - 6); c.lineTo(cx, y + s - 18); c.stroke(); for (const d of [-1, 1]) { c.fillStyle = '#d5b8e8'; c.beginPath(); c.arc(cx + d * s * 0.22, cy, s * 0.13, 0, 7); c.fill(); } }
  if (mark) { c.fillStyle = mark === 'ok' ? 'rgba(46,196,107,.85)' : 'rgba(230,57,70,.85)'; c.fillRect(x + 3, y + s - 20, s - 6, 17); c.fillStyle = '#fff'; c.font = 'bold 11px system-ui'; c.textAlign = 'center'; c.fillText(mark === 'ok' ? PH[ph] : '?', cx, y + s - 7); c.textAlign = 'left'; }
}
const lab_mitosis = L('🔬 Mikroskop: Wurzelspitze einer Zwiebel', 'Im Labor der „Wunderpille“-Bande liegt ein Präparat unter dem Mikroskop: sich teilende Zellen. Tippe eine Zelle an und bestimme ihre Phase. Bestimme alle 12 Zellen.', [
  { q: 'Warum ist die Hälfte der Zellen in der Interphase?', o: ['*Die Interphase dauert am längsten – die Zelle wächst und verdoppelt ihre DNA.', 'In der Interphase sind die Zellen tot.', 'Das ist Zufall.'], x: 'Je länger eine Phase dauert, desto mehr Zellen trifft man in ihr an.' },
  { q: 'Was ist der wichtigste Unterschied zwischen Mitose und Meiose?', o: ['*Mitose: zwei erbgleiche Zellen mit vollem Chromosomensatz. Meiose: vier Keimzellen mit halbem Satz.', 'Es gibt keinen Unterschied.', 'Mitose macht Keimzellen.'], x: 'Die Meiose halbiert den Chromosomensatz – bei der Befruchtung wird er wieder voll.' },
], (w, ready) => {
  const ph = shuffle([0, 0, 0, 0, 0, 0, 1, 1, 2, 2, 3, 4]), mark = Array(12).fill(null);
  const c = cv(w, 480, 360), n = note(w), row = el(w, 'div', 'labRow2'); let sel = -1;
  const draw = () => { c.fillStyle = '#1b1b2f'; c.fillRect(0, 0, 480, 360); ph.forEach((p, i) => drawCell(c, (i % 4) * 120, Math.floor(i / 4) * 120, 120, p, mark[i])); if (sel >= 0) { c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.strokeRect((sel % 4) * 120 + 2, Math.floor(sel / 4) * 120 + 2, 116, 116); } };
  c.canvas.onpointerdown = (e) => { const [x, y] = rel(c, e, 480, 360); sel = Math.floor(y / 120) * 4 + Math.floor(x / 120); if (mark[sel] === 'ok') sel = -1; draw(); say(n, sel >= 0 ? 'Welche Phase ist das?' : ''); };
  const HINT = ['Zellkern intakt, Chromosomen nicht sichtbar.', 'Chromosomen verdichtet (X-Form), Kernhülle löst sich auf.', 'Chromosomen in einer Reihe in der Mitte (Äquatorialebene).', 'Chromatiden wandern zu den Polen.', 'Zwei neue Kerne, die Zelle schnürt sich ein.'];
  PH.forEach((name, k) => btn(row, name, () => {
    if (sel < 0) return say(n, 'Tippe zuerst eine Zelle an.');
    if (ph[sel] === k) { mark[sel] = 'ok'; say(n, `✔ ${name}: ${HINT[k]}`, true); sel = -1; } else { mark[sel] = 'no'; say(n, `✘ Nicht ${name}. Achte auf: ${HINT[ph[sel]]}`, false); }
    draw();
    if (mark.every((m) => m === 'ok')) { say(n, `✔ Alle bestimmt! 6 von 12 Zellen sind in der Interphase, 6 teilen sich gerade (Mitose-Index 50 %).`, true); ready(); }
  }, 'chip'));
  draw();
});

const lab_rnai = L('🖥️ Laptop: Gen stummschalten', 'Auf dem Laptop der Bande: ein RNAi-Simulator. Eine Zelle leuchtet grün, weil sie ein Leucht-Protein herstellt. Wähle die siRNA, die genau zur markierten mRNA passt – und schalte das Gen ab.', [
  { q: 'Was macht der RISC-Komplex mit der passenden mRNA?', o: ['*Er schneidet sie – sie wird abgebaut, das Protein wird nicht mehr hergestellt.', 'Er verdoppelt sie.', 'Er baut sie in die DNA ein.'], x: 'Die Genexpression wird gestoppt, ohne die DNA zu verändern.' },
  { q: 'Verändert RNA-Interferenz die DNA?', o: ['*Nein – nur die mRNA wird abgefangen.', 'Ja, das Gen wird gelöscht.', 'Ja, es entstehen Mutationen.'], x: 'Darum ist RNAi reversibel – ohne siRNA wird das Protein wieder gebildet.' },
], (w, ready) => {
  const m = 'AUGGCUUACGGAUCC', seg = m.slice(3, 12), comp = seg.split('').map((b) => ({ A: 'U', U: 'A', G: 'C', C: 'G' }[b])).join('');
  const wrong1 = seg, wrong2 = comp.slice(0, 3) + (comp[3] === 'A' ? 'G' : 'A') + comp.slice(4, 6) + (comp[6] === 'U' ? 'C' : 'U') + comp.slice(7);
  const c = cv(w, 560, 190), n = note(w), row = el(w, 'div', 'labRow2'); let lvl = 1, target = 1, raf = 0, tries = 0, cut = false;
  const tick = clock();
  const frame = () => {
    lvl += (target - lvl) * (1 - Math.exp(-tick() * 1.2));
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 190); c.font = 'bold 17px monospace'; c.textAlign = 'left';
    c.fillStyle = '#9ab'; c.fillText("mRNA 5′-", 10, 40); [...m].forEach((b, i) => { c.fillStyle = i >= 3 && i < 12 ? '#ffd23f' : '#cfe8ff'; c.fillText(b, 100 + i * 14, 40); });
    c.fillStyle = '#9ab'; c.fillText("-3′", 100 + m.length * 14, 40);
    if (cut) { c.strokeStyle = '#ff6b6b'; c.lineWidth = 3; c.beginPath(); c.moveTo(100 + 7.5 * 14, 20); c.lineTo(100 + 7.5 * 14, 50); c.stroke(); c.fillStyle = '#ff6b6b'; c.font = 'bold 13px system-ui'; c.fillText('✂ RISC schneidet', 160, 66); }
    const g = c.createRadialGradient(420, 130, 5, 420, 130, 60); g.addColorStop(0, `rgba(124,255,79,${0.15 + lvl * 0.85})`); g.addColorStop(1, 'rgba(124,255,79,0)'); c.fillStyle = g; c.beginPath(); c.arc(420, 130, 60, 0, 7); c.fill();
    c.strokeStyle = '#cfe8ff'; c.lineWidth = 2; c.beginPath(); c.arc(420, 130, 46, 0, 7); c.stroke();
    c.fillStyle = '#fff'; c.font = '13px system-ui'; c.fillText(`Leucht-Protein: ${Math.round(lvl * 100)} %`, 40, 120); c.fillStyle = '#333'; c.fillRect(40, 130, 220, 14); c.fillStyle = '#7CFF4F'; c.fillRect(40, 130, 220 * lvl, 14);
    raf = requestAnimationFrame(frame);
  };
  const opts = shuffle([[comp, true], [wrong1, 'sense'], [wrong2, 'mm']]);
  for (const [s, ok] of opts) btn(row, `3′-${s}-5′`, () => {
    tries++;
    if (ok === true) { cut = true; target = 0.08; say(n, '✔ Perfekt komplementär (A–U, G–C). Der RISC-Komplex erkennt die mRNA und schneidet sie. Das Leuchten erlischt.', true); setTimeout(ready, 1800); }
    else say(n, ok === 'sense' ? '✘ Das ist die gleiche Sequenz wie die mRNA – sie bindet nicht. Die siRNA muss komplementär sein.' : '✘ Zwei Basen passen nicht – der RISC-Komplex erkennt die mRNA nicht.', false);
  }, 'chip mono');
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_klon = L('📖 Laborhandbuch: Gen in ein Plasmid einbauen', 'Im Labor liegt das Handbuch aufgeschlagen: So bringt man Bakterien dazu, ein fremdes Gen zu tragen. Arbeite die Schritte am Simulator ab.', [
  { q: 'Warum muss das Plasmid mit demselben Restriktionsenzym geschnitten werden wie das Gen?', o: ['*Nur dann passen die klebrigen Enden (sticky ends) zusammen.', 'Damit es schneller geht.', 'Weil Plasmide nur ein Enzym kennen.'], x: 'EcoRI erzeugt z. B. überall den Überhang AATT – die Enden finden sich über Basenpaarung.' },
  { q: 'Wozu dient das Antibiotikum im Nährboden?', o: ['*Nur Bakterien mit Plasmid (und dessen Resistenzgen) überleben – so findet man sie.', 'Es lässt die Bakterien schneller wachsen.', 'Es tötet das Plasmid.'], x: 'Das Resistenzgen dient als Selektionsmarker.' },
], (w, ready) => {
  let st = 0; const c = cv(w, 560, 200), n = note(w), row = el(w, 'div', 'labRow2');
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200); c.lineWidth = 6;
    c.strokeStyle = '#4cc9f0'; c.beginPath(); c.arc(120, 100, 60, st >= 1 ? 0.25 : 0, st >= 1 && st < 2 ? Math.PI * 2 - 0.25 : Math.PI * 2); c.stroke();
    if (st >= 2) { c.strokeStyle = '#ffd23f'; c.beginPath(); c.arc(120, 100, 60, -0.25, 0.25); c.stroke(); }
    c.fillStyle = '#e63946'; c.fillRect(70, 40, 18, 10); c.fillStyle = '#fff'; c.font = '11px system-ui'; c.fillText('AmpR', 60, 34); c.fillText(st >= 1 ? 'AATT-Enden' : 'EcoRI · BamHI', 150, 100);
    c.strokeStyle = '#ffd23f'; c.lineWidth = 6; if (st < 2) { c.beginPath(); c.moveTo(220, 100); c.lineTo(300, 100); c.stroke(); c.fillStyle = '#fff'; c.fillText('Gen (EcoRI-Enden AATT)', 210, 86); }
    for (const [x, lab, good] of [[380, '+ Ampicillin', true], [480, 'ohne Antibiotikum', false]]) {
      c.fillStyle = '#f1e3b5'; c.beginPath(); c.arc(x, 110, 42, 0, 7); c.fill(); c.strokeStyle = '#aaa'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#fff'; c.font = '11px system-ui'; c.textAlign = 'center'; c.fillText(lab, x, 168); c.textAlign = 'left';
      if (st >= 3) { c.fillStyle = good ? '#e9c46a' : '#d4a373'; const N = good ? 6 : 70; for (let k = 0; k < N; k++) { const a = k * 2.39996, r = 34 * Math.sqrt((k + 0.5) / N); c.beginPath(); c.arc(x + Math.cos(a) * r, 110 + Math.sin(a) * r, good ? 4 : 2.5, 0, 7); c.fill(); } }
    }
  };
  const steps = [
    ['✂ Plasmid mit BamHI schneiden', () => say(n, '✘ BamHI macht GATC-Enden – die passen nicht zu den AATT-Enden des Gens.', false)],
    ['✂ Plasmid mit EcoRI schneiden', () => { if (st !== 0) return; st = 1; say(n, '✔ Das Plasmid ist offen – mit denselben AATT-Enden wie das Gen.', true); }],
    ['🧬 Gen + Ligase dazu', () => { if (st !== 1) return say(n, st < 1 ? '✘ Erst muss das Plasmid aufgeschnitten werden.' : 'Schon erledigt.', st < 1 ? false : undefined); st = 2; say(n, '✔ Die Ligase verknüpft Gen und Plasmid zu einem Ring: rekombinantes Plasmid!', true); }],
    ['🦠 Bakterien aufnehmen lassen & ausplattieren', () => { if (st !== 2) return say(n, '✘ Erst das rekombinante Plasmid herstellen.', false); st = 3; say(n, '✔ Ohne Antibiotikum wächst alles (Bakterienrasen). Mit Ampicillin überleben nur die wenigen Bakterien, die das Plasmid aufgenommen haben.', true); setTimeout(ready, 800); }],
  ];
  for (const [t, fn] of steps) btn(row, t, () => { fn(); draw(); }, 'chip');
  draw();
});

// =============== NEURO ===============
const lab_synapse = L('🖥️ Klinik-Monitor: Die motorische Endplatte', 'Im Behandlungsraum der Botox-Klinik zeigt ein Monitor eine Synapse zwischen Nerv und Muskel. Schick einen Impuls los – erst ohne, dann mit jedem der drei Gifte. Beobachte den Muskel.', [
  { q: 'Wie wirkt Botox?', o: ['*Es verhindert die Ausschüttung von Acetylcholin – der Muskel bleibt schlaff.', 'Es blockiert die Rezeptoren.', 'Es verhindert den Abbau von Acetylcholin.'], x: 'Darum „glättet“ Botox Falten: Die Gesichtsmuskeln entspannen sich.' },
  { q: 'Warum führt E605 zu Krämpfen?', o: ['*Die Cholinesterase wird gehemmt – Acetylcholin wird nicht abgebaut und erregt den Muskel dauerhaft.', 'Es blockiert die Vesikel.', 'Es betäubt den Nerv.'], x: 'Dauererregung = Krampf. Curare dagegen blockiert die Rezeptoren → Lähmung.' },
], (w, ready) => {
  const P = ['ohne Gift', 'Botox', 'Curare', 'E605'], seen = new Set();
  const tick = clock(); let poison = 0, t = -1, raf = 0, trace = []; const c = cv(w, 560, 230), n = note(w), row = el(w, 'div', 'labRow2'), row2 = el(w, 'div', 'labRow2');
  const res = (p, tt) => (p === 1 ? 0 : p === 2 ? 0 : p === 3 ? (tt > 0.6 ? 1 : Math.max(0, (tt - 0.5) * 10)) : (tt > 0.6 && tt < 1.4 ? Math.sin((tt - 0.6) / 0.8 * Math.PI) : 0));
  const frame = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 230);
    c.fillStyle = '#ffb3c7'; c.beginPath(); c.ellipse(110, 70, 70, 50, 0, 0, 7); c.fill(); c.fillStyle = '#f4978e'; c.fillRect(30, 140, 220, 26);
    c.fillStyle = '#fff'; c.font = '11px system-ui'; c.fillText('Nervenendigung', 70, 30); c.fillText('Muskelfaser (Rezeptoren)', 60, 182);
    for (let k = 0; k < 6; k++) { c.fillStyle = poison === 2 ? '#777' : '#4cc9f0'; c.fillRect(48 + k * 34, 134, 16, 6); }
    const rel2 = t >= 0 && poison !== 1 ? Math.min(1, t * 2) : 0;
    for (let k = 0; k < 5; k++) { const vx = 70 + k * 20, vy = 85 + (k % 2) * 12; c.strokeStyle = '#fff'; c.beginPath(); c.arc(vx, vy + rel2 * 25, 7, 0, 7); c.stroke(); if (!rel2) { c.fillStyle = '#ffd23f'; c.fillRect(vx - 2, vy - 2, 4, 4); } }
    if (rel2) { const keep = poison === 3 ? 1 : Math.max(0, 1 - Math.max(0, t - 0.8) * 1.5); for (let k = 0; k < 24; k++) { c.fillStyle = `rgba(255,210,63,${keep})`; c.fillRect(50 + (k * 37) % 180, 118 + ((k * 13) % 14) * rel2, 3, 3); } }
    const dt = tick(); if (t >= 0) { const steps = Math.max(1, Math.round(dt * 60)); for (let s2 = 0; s2 < steps; s2++) { t += 1 / 60; trace.push(res(poison, t)); } if (t > 2.4) { t = -1; } }
    c.strokeStyle = '#7CFF4F'; c.lineWidth = 2; c.beginPath(); trace.slice(-150).forEach((v, i) => (i ? c.lineTo(300 + i * 1.6, 190 - v * 120) : c.moveTo(300, 190 - v * 120))); c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#9ab'; c.fillText('Muskelspannung', 300, 30); c.strokeStyle = '#ffffff33'; c.beginPath(); c.moveTo(300, 190); c.lineTo(545, 190); c.stroke();
    raf = requestAnimationFrame(frame);
  };
  const MSG = ['Normal: Acetylcholin wird ausgeschüttet, bindet, der Muskel zuckt – dann baut die Cholinesterase es wieder ab.', 'Botox: Die Vesikel entleeren sich nicht. Kein Acetylcholin – keine Zuckung (schlaffe Lähmung).', 'Curare: Acetylcholin wird ausgeschüttet, aber die Rezeptoren sind blockiert (grau) – keine Zuckung (Lähmung).', 'E605: Acetylcholin wird nicht abgebaut – der Muskel bleibt dauerhaft angespannt (Krampf).'];
  const chipsEl = P.map((p, i) => btn(row, p, () => { poison = i; chipsEl.forEach((b, k) => b.classList.toggle('on', k === i)); }, 'chip'));
  chipsEl[0].classList.add('on');
  btn(row2, '⚡ Nervenimpuls senden', () => { if (t >= 0) return; t = 0; trace = []; seen.add(poison); say(n, MSG[poison] + (seen.size < 4 ? ` (noch ${4 - seen.size} Versuch${4 - seen.size > 1 ? 'e' : ''})` : ''), undefined); if (seen.size === 4) setTimeout(ready, 2500); }, 'pb main');
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_dopamine = L('🖥️ Präventions-Monitor: Belohnungssystem', 'Im Club hängt ein Aufklärungsbildschirm der Drogenberatung. Er zeigt das Belohnungssystem im Gehirn. Probier eine natürliche Belohnung – und dann die Wirkung von Kokain, mehrmals hintereinander.', [
  { q: 'Wie wirkt Kokain an der Synapse?', o: ['*Es blockiert die Wiederaufnahme von Dopamin – es bleibt viel zu lange im Spalt.', 'Es ist selbst Dopamin.', 'Es zerstört die Synapse sofort.'], x: 'Das erzeugt das starke Hochgefühl – und die Gegenreaktion des Gehirns.' },
  { q: 'Was bedeutet „Toleranz“?', o: ['*Das Gehirn baut Rezeptoren ab – für dieselbe Wirkung braucht man immer mehr.', 'Man verträgt die Droge besser und sie wird ungefährlich.', 'Man wird freundlicher.'], x: 'Ohne Droge fühlt man sich dann schlechter als vorher (Entzug) – ein Kern von Sucht.' },
], (w, ready) => {
  let rec = 10, hist = []; const c = cv(w, 560, 200), n = note(w), row = el(w, 'div', 'labRow2'); let doses = 0, nat = false;
  const draw = () => {
    plot(c, 560, 200, [{ pts: hist.length ? hist.map((v, i) => [i, v]) : [[0, 0]], col: '#ff6b6b', dots: true, name: 'Wohlgefühl (Dopamin-Wirkung)' }], 8, 120, 'Versuch →', '', [{ y: 30, t: 'Normalzustand', col: '#7CFF4F' }]);
    for (let k = 0; k < 10; k++) { c.fillStyle = k < rec ? '#4cc9f0' : '#333'; c.fillRect(380 + k * 16, 40, 12, 12); } c.fillStyle = '#fff'; c.fillText(`Dopamin-Rezeptoren: ${rec}/10`, 380, 70);
  };
  btn(row, '🍕 Natürliche Belohnung (Essen, Erfolg)', () => { nat = true; hist.push(30 + rec * 1.5); draw(); say(n, 'Dopamin wird kurz ausgeschüttet und gleich wieder aufgenommen. Angenehm – aber nicht übertrieben.', true); }, 'chip');
  btn(row, '❄️ Kokain (Simulation)', () => {
    if (!nat) return say(n, 'Probier zuerst die natürliche Belohnung – als Vergleich.', false);
    doses++; hist.push(Math.max(5, 12 * rec - 8)); rec = Math.max(2, rec - 2); draw();
    say(n, doses === 1 ? 'Wiederaufnahme blockiert: Dopamin flutet den Spalt – ein extremes Hoch. Das Gehirn reagiert und baut Rezeptoren ab …' : `Dosis ${doses}: Weniger Rezeptoren – schwächere Wirkung. Ohne Droge liegt das Wohlgefühl jetzt unter dem Normalzustand (Entzug).`, doses === 1 ? undefined : false);
    if (doses >= 3) { hist.push(30 - (10 - rec) * 3); draw(); ready(); }
  }, 'chip');
  draw();
});

const REG = [{ n: 'Stirnlappen', x: 150, y: 110, rx: 70, ry: 55 }, { n: 'Scheitellappen', x: 270, y: 70, rx: 60, ry: 40 }, { n: 'Hinterhauptslappen', x: 370, y: 120, rx: 45, ry: 45 }, { n: 'Schläfenlappen (Hippocampus)', x: 250, y: 160, rx: 70, ry: 28 }, { n: 'Kleinhirn', x: 350, y: 205, rx: 50, ry: 28 }, { n: 'Hirnstamm', x: 270, y: 225, rx: 18, ry: 40 }];
const lab_brain = L('📖 Akte im Tresorraum: Patienten des Dr. Mind', 'Im Tresorraum liegen Patientenakten. Jeder Patient hat eine Verletzung an einer anderen Stelle im Gehirn. Lies das Symptom und tippe auf die betroffene Hirnregion.', [
  { q: 'Was passiert im Gehirn, wenn du etwas lernst?', o: ['*Synapsen zwischen Nervenzellen werden verstärkt oder neu gebildet.', 'Es wachsen neue Gehirnlappen.', 'Gar nichts – Wissen ist im Blut.'], x: 'Wiederholung stärkt die Verbindungen – darum hilft Üben vor Tests.' },
], (w, ready) => {
  const CASES = shuffle([['Patient A sieht nichts, obwohl seine Augen gesund sind.', 2], ['Patient B torkelt und kann das Gleichgewicht nicht halten.', 4], ['Patientin C kann sich nichts Neues mehr merken – alte Erinnerungen sind da.', 3], ['Patient D plant nichts mehr und ist impulsiv geworden.', 0], ['Patientin E hat Störungen bei Atmung und Herzschlag.', 5], ['Patient F spürt Berührungen an der Hand nicht mehr richtig.', 1]]);
  let k = 0; const c = cv(w, 480, 280), n = note(w), cs = el(w, 'p', 'msg'); const ok = [];
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 480, 280);
    REG.forEach((r, i) => { c.fillStyle = ok.includes(i) ? 'rgba(46,196,107,.75)' : ['#ffadad', '#ffd6a5', '#caffbf', '#9bf6ff', '#bdb2ff', '#ffc6ff'][i]; c.beginPath(); c.ellipse(r.x, r.y, r.rx, r.ry, 0, 0, 7); c.fill(); c.strokeStyle = '#333'; c.stroke(); if (ok.includes(i)) { c.fillStyle = '#fff'; c.font = 'bold 11px system-ui'; c.textAlign = 'center'; c.fillText(r.n.split(' ')[0], r.x, r.y + 4); c.textAlign = 'left'; } });
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText('vorne (Stirn) ←', 10, 270);
  };
  const show = () => { cs.textContent = k < CASES.length ? `📁 ${CASES[k][0]}` : ''; };
  c.canvas.onpointerdown = (e) => {
    if (k >= CASES.length) return; const [x, y] = rel(c, e, 480, 280);
    let hit = -1; REG.forEach((r, i) => { if (((x - r.x) / r.rx) ** 2 + ((y - r.y) / r.ry) ** 2 < 1) hit = i; }); if (hit < 0) return;
    if (hit === CASES[k][1]) { ok.push(hit); say(n, `✔ ${REG[hit].n}.`, true); k++; show(); draw(); if (k === CASES.length) { say(n, '✔ Alle Fälle gelöst. Jede Region hat ihre Aufgabe – und arbeitet doch mit allen anderen zusammen.', true); ready(); } }
    else say(n, `✘ Die ${REG[hit].n.split(' ')[0]} ist es nicht.`, false);
  };
  show(); draw();
});

// =============== IMMUNBIOLOGIE ===============
const lab_growth = L('🔬 Laborbank: Bakterien, Viren, Antibiotikum', 'In den „Schwarzmarkt-Pillen“ steckt angeblich ein Antibiotikum „gegen alles“. Prüf es: drei Kulturen – Bakterien in Nährlösung, Viren in Nährlösung, Viren in lebenden Zellen.', [
  { q: 'Warum vermehren sich Viren in reiner Nährlösung nicht?', o: ['*Viren haben keinen eigenen Stoffwechsel – sie brauchen Wirtszellen.', 'Die Nährlösung ist zu kalt.', 'Viren vermehren sich nur nachts.'], x: 'Viren kapern die Zelle und lassen sie neue Viren bauen.' },
  { q: 'Warum hilft ein Antibiotikum nicht gegen Grippe?', o: ['*Antibiotika greifen Strukturen von Bakterien an (z. B. Zellwand) – Viren haben die nicht.', 'Weil Grippe zu stark ist.', 'Weil man zu wenig nimmt.'], x: 'Unnötige Antibiotika fördern außerdem Resistenzen.' },
], (w, ready) => {
  let tm = 0, bact = 10, vM = 10, vC = 10, ab = false; const c = cv(w, 560, 210), n = note(w), row = el(w, 'div', 'labRow2');
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 210);
    [['Bakterien in Nährlösung', bact, '#e9c46a'], ['Viren in Nährlösung', vM, '#e63946'], ['Viren in Zellkultur', vC, '#e63946']].forEach(([lab, v, col], i) => {
      const x = 95 + i * 185; c.fillStyle = '#f1e3b5'; c.beginPath(); c.arc(x, 95, 70, 0, 7); c.fill(); c.fillStyle = col;
      const N = Math.min(500, v); for (let k = 0; k < N; k++) { const a = k * 2.39996, r = 64 * Math.sqrt((k + 0.5) / 500); c.fillRect(x + Math.cos(a) * r - 1.5, 95 + Math.sin(a) * r - 1.5, 3, 3); }
      c.fillStyle = '#fff'; c.font = '12px system-ui'; c.textAlign = 'center'; c.fillText(lab, x, 182); c.fillText(`${Math.round(v)}`, x, 198); c.textAlign = 'left';
    });
    c.fillStyle = '#9ab'; c.fillText(`t = ${tm} min${ab ? ' · Antibiotikum zugegeben' : ''}`, 10, 16);
  };
  btn(row, '⏩ 20 Minuten warten', () => {
    tm += 20; bact = ab ? Math.max(0, Math.round(bact * 0.15)) : bact * 2; vC = Math.round(vC * (tm % 40 ? 1 : 8)); draw();
    if (!ab) say(n, tm < 80 ? 'Die Bakterien verdoppeln sich alle 20 Minuten. Die Viren in der Nährlösung tun … nichts.' : 'Exponentielles Wachstum! Jetzt teste das Antibiotikum.', undefined);
    else if (bact < 5) { say(n, '✔ Die Bakterien sterben ab – die Viren in der Zellkultur vermehren sich ungestört weiter.', true); ready(); }
    else say(n, 'Die Bakterien sterben ab. Und die Viren?', undefined);
  }, 'pb main');
  btn(row, '💊 Antibiotikum in alle Schalen', () => { if (tm < 60) return say(n, 'Lass die Kulturen erst mindestens eine Stunde wachsen.', false); ab = true; say(n, 'Antibiotikum zugegeben. Warte ab, was passiert.', undefined); draw(); }, 'chip');
  draw();
});

const lab_immune = L('🖥️ Laborrechner im Tresorraum: Immunantwort', 'Im Tresorraum der Bank steht ein Laborrechner der Bande, der eine Infektion simuliert. Lös eine Infektion aus, lass Zeit vergehen – und infiziere später ein zweites Mal mit demselben Erreger.', [
  { q: 'Warum ist die zweite Immunantwort viel schneller und stärker?', o: ['*Gedächtniszellen erkennen den Erreger sofort wieder.', 'Der Erreger ist beim zweiten Mal schwächer.', 'Der Körper hat mehr Blut.'], x: 'Gedächtnis-B- und T-Zellen bleiben jahrelang erhalten – das nutzt auch die Impfung.' },
  { q: 'Welche Zellen bilden die Antikörper?', o: ['*Plasmazellen (aktivierte B-Lymphozyten)', 'Rote Blutkörperchen', 'Fresszellen'], x: 'T-Helferzellen aktivieren die B-Zellen, die sich zu Plasmazellen entwickeln.' },
], (w, ready) => {
  let day = 0; const inf = []; const c = cv(w, 560, 220), n = note(w), row = el(w, 'div', 'labRow2');
  const ab = (t) => inf.reduce((s, ti, i) => { const d = t - ti; if (d < 0) return s; const [A, lag, pk] = i === 0 ? [12, 5, 12] : [100, 1, 5]; return s + (d < lag ? 0 : A * Math.exp(-((d - pk) ** 2) / (i === 0 ? 30 : 12)) + (d > pk ? A * 0.15 : 0)); }, 0);
  const pat = (t) => inf.reduce((s, ti, i) => { const d = t - ti; if (d < 0) return s; return s + (i === 0 ? 60 * Math.exp(-((d - 7) ** 2) / 14) : 10 * Math.exp(-((d - 2) ** 2) / 2)); }, 0);
  const draw = () => {
    const A = [], P2 = []; for (let t = 0; t <= day; t += 0.5) { A.push([t, ab(t)]); P2.push([t, pat(t)]); }
    plot(c, 560, 220, [{ pts: P2.length ? P2 : [[0, 0]], col: '#ff6b6b', name: 'Erreger im Körper' }, { pts: A.length ? A : [[0, 0]], col: '#4cc9f0', name: 'Antikörper' }], 70, 110, 'Tage →', '', [{ y: 30, t: 'ab hier krank', col: '#ffd23f' }]);
  };
  btn(row, '🦠 Infektion auslösen', () => { if (inf.length && day - inf[inf.length - 1] < 20) return say(n, 'Warte mindestens 20 Tage bis zur nächsten Infektion.', false); if (inf.length >= 2) return; inf.push(day); say(n, inf.length === 1 ? 'Erstinfektion! Beobachte, wie lange es dauert, bis Antikörper da sind.' : 'Zweitinfektion mit demselben Erreger …', undefined); draw(); }, 'chip');
  btn(row, '⏩ +5 Tage', () => { if (day >= 70) return; day += 5; draw();
    if (inf.length === 1 && day - inf[0] === 15) say(n, 'Primärantwort: Erst nach etwa einer Woche Antikörper – solange warst du krank. Es bleiben Gedächtniszellen.', undefined);
    if (inf.length === 2 && day - inf[1] >= 10) { say(n, '✔ Sekundärantwort: Antikörper sofort und zehnmal mehr – der Erreger wird vernichtet, bevor du krank wirst.', true); ready(); } }, 'pb main');
  draw();
});

const lab_herd = L('🖥️ Simulator: Herdenimmunität', 'Im Kühltransporter liegt ein Tablet der Gesundheitsbehörde. Es simuliert einen Masernausbruch in einer Stadt mit 200 Menschen. Stell die Impfquote ein und starte den Ausbruch – teste eine niedrige und eine hohe Quote.', [
  { q: 'Warum schützt eine hohe Impfquote auch Ungeimpfte?', o: ['*Der Erreger findet kaum Wege von Mensch zu Mensch – die Kette reißt ab.', 'Ungeimpfte werden automatisch immun.', 'Das stimmt nicht.'], x: 'So werden Babys und Kranke geschützt, die nicht geimpft werden können.' },
  { q: 'Masern sind extrem ansteckend. Welche Impfquote ist laut WHO nötig?', o: ['*Etwa 95 %', 'Etwa 30 %', 'Etwa 50 %'], x: 'Je ansteckender ein Erreger, desto höher muss die Quote sein.' },
], (w, ready) => {
  const Wd = 20, Hd = 10; let rate = 30, grid = [], raf = 0, running = false, dayN = 0; const tested = { lo: false, hi: false };
  const c = cv(w, 560, 300), n = note(w), row = el(w, 'div', 'shRow');
  el(row, 'b', null, 'Impfquote:'); const sl = el(row, 'input'); sl.type = 'range'; sl.min = 0; sl.max = 95; sl.step = 5; sl.value = rate; const sv = el(row, 'span');
  const reset = () => { grid = Array.from({ length: Wd * Hd }, () => (Math.random() * 100 < rate ? 'V' : 'S')); dayN = 0; };
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 300);
    grid.forEach((s, i) => { c.fillStyle = { S: '#cfd8dc', V: '#4cc9f0', I: '#e63946', R: '#6c757d' }[s]; c.beginPath(); c.arc(20 + (i % Wd) * 27, 20 + Math.floor(i / Wd) * 25, 9, 0, 7); c.fill(); });
    const cnt = (k) => grid.filter((s) => s === k).length;
    c.fillStyle = '#fff'; c.font = '13px system-ui'; c.fillText(`Tag ${dayN} · krank ${cnt('I')} · erkrankt gewesen ${cnt('R')} · geimpft ${cnt('V')} · ungeschützt gesund ${cnt('S')}`, 10, 285);
  };
  sl.oninput = () => { rate = +sl.value; sv.textContent = `${rate} %`; if (!running) { reset(); draw(); } }; sl.oninput();
  const go = el(w, 'button', 'pb main', '🦠 Ausbruch starten');
  go.onclick = () => {
    if (running) return; reset(); const s0 = grid.findIndex((s) => s === 'S'); if (s0 < 0) return; grid[s0] = 'I'; running = true; let acc = 0;
    const step = () => {
      acc++; if (acc % 8) { raf = requestAnimationFrame(step); return; }
      dayN++; const nx = grid.slice();
      grid.forEach((s, i) => { if (s !== 'I') return; const x = i % Wd, y = Math.floor(i / Wd);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= Wd || Y >= Hd) continue; const j = Y * Wd + X; if (grid[j] === 'S' && Math.random() < 0.55) nx[j] = 'I'; }
        if (Math.random() < 0.5) nx[i] = 'R'; });
      grid = nx; draw();
      if (grid.includes('I') && dayN < 60) raf = requestAnimationFrame(step);
      else { running = false; const sick = grid.filter((s) => s === 'R').length, unv = grid.filter((s) => s !== 'V').length;
        if (rate <= 50) tested.lo = true; if (rate >= 80) tested.hi = true;
        say(n, `Ergebnis bei ${rate} %: ${sick} von ${unv} Ungeimpften wurden krank (${Math.round(sick / Math.max(1, unv) * 100)} %).` + (tested.lo && tested.hi ? '' : tested.lo ? ' Jetzt teste eine hohe Quote (ab 80 %).' : ' Teste auch eine niedrige Quote (bis 50 %).'), undefined);
        if (tested.lo && tested.hi) { say(n, n.textContent + ' ✔ Vergleich: Bei hoher Quote bleibt der Ausbruch klein – auch Ungeimpfte sind geschützt.', true); ready(); } }
    };
    raf = requestAnimationFrame(step);
  };
  draw(); return () => cancelAnimationFrame(raf);
});

const lab_allergy = L('📖 Aufklärungsbroschüre: Was bei einer Allergie passiert', 'Im Lager liegt eine interaktive Broschüre der Allergieklinik. Spiel durch, was im Körper eines Allergikers mit dem Erdnuss-Eiweiß passiert. Die Reihenfolge entscheidest du – der Körper reagiert entsprechend.', [
  { q: 'Warum gibt es beim allerersten Kontakt keine allergische Reaktion?', o: ['*Erst wird sensibilisiert: Das Immunsystem bildet IgE-Antikörper, die sich an Mastzellen setzen.', 'Weil die Erdnuss beim ersten Mal ungiftig ist.', 'Weil man zu wenig isst.'], x: 'Erst beim zweiten Kontakt vernetzt das Allergen die IgE-Antikörper – die Mastzelle platzt.' },
  { q: 'Was bewirkt ein Antihistaminikum?', o: ['*Es blockiert die Histamin-Rezeptoren – Juckreiz und Schwellung lassen nach.', 'Es heilt die Allergie dauerhaft.', 'Es tötet die Mastzellen.'], x: 'Bei einem lebensbedrohlichen Schock (Anaphylaxie) braucht man Adrenalin – den Notfall-Pen.' },
], (w, ready) => {
  let sens = false, burst = false, blocked = false; const c = cv(w, 560, 180), n = note(w), row = el(w, 'div', 'labRow2');
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 180);
    c.fillStyle = burst ? '#ffadad' : '#bdb2ff'; c.beginPath(); c.arc(140, 90, 55, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText('Mastzelle', 112, 94);
    if (sens) for (let k = 0; k < 8; k++) { const a = k * 0.785, x = 140 + Math.cos(a) * 58, y = 90 + Math.sin(a) * 58; c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); c.moveTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); c.lineTo(x + Math.cos(a + 0.5) * 18, y + Math.sin(a + 0.5) * 18); c.moveTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); c.lineTo(x + Math.cos(a - 0.5) * 18, y + Math.sin(a - 0.5) * 18); c.stroke(); }
    if (burst) { for (let k = 0; k < 60; k++) { c.fillStyle = '#ff6b6b'; c.fillRect(220 + (k * 53) % 120, 30 + (k * 31) % 120, 4, 4); } c.fillStyle = '#fff'; c.fillText('Histamin', 250, 168); }
    c.fillStyle = '#fff'; c.font = 'bold 13px system-ui'; c.fillText('Symptome:', 380, 40); c.font = '12px system-ui';
    const sy = burst && !blocked ? ['Juckreiz, Quaddeln', 'Schwellung im Mund', 'Atemnot möglich'] : burst && blocked ? ['klingen ab ✔'] : ['keine']; sy.forEach((s, i) => c.fillText('• ' + s, 380, 62 + i * 18));
  };
  btn(row, '🥜 Kontakt mit Erdnuss-Eiweiß', () => {
    if (!sens) { sens = true; say(n, 'Erstkontakt: keine Symptome. Aber das Immunsystem hält das Eiweiß für gefährlich: B-Zellen bilden IgE-Antikörper (gelb), die sich an Mastzellen heften = Sensibilisierung.', undefined); }
    else if (!burst) { burst = true; say(n, 'Zweitkontakt: Das Allergen vernetzt die IgE-Antikörper – die Mastzelle schüttet schlagartig Histamin aus. Allergische Reaktion!', false); }
    else say(n, 'Die Reaktion läuft schon.', undefined);
    draw();
  }, 'chip');
  btn(row, '💊 Antihistaminikum', () => { if (!burst) return say(n, 'Noch gibt es keine Reaktion, die man behandeln müsste.', undefined); blocked = true; draw(); say(n, '✔ Die Histamin-Rezeptoren sind blockiert – die Symptome klingen ab. (Bei Atemnot/Kreislaufschock: Adrenalin-Pen und Notruf 112!)', true); ready(); }, 'chip');
  draw();
});

// =============== FORENSIK ===============
const lab_str = L('🖥️ Gerichtsmonitor: DNA-Profile vergleichen', 'Im Gerichtssaal läuft der Beweis auf dem großen Monitor. Oben das Profil vom Tatort (4 STR-Orte), unten die Verdächtigen. Vergleiche – und benenne den Treffer.', [
  { q: 'Das Profil kommt bei 1 von 10, 1 von 12, 1 von 8 und 1 von 20 Menschen vor (je Ort). Wie selten ist das Gesamtprofil?', o: ['*1 zu 19.200 – die Einzelwahrscheinlichkeiten werden multipliziert.', '1 zu 50 – man addiert sie.', '1 zu 20 – der seltenste Ort zählt.'], x: '10 · 12 · 8 · 20 = 19.200 (Produktregel für unabhängige Merkmale).' },
  { q: 'Warum untersuchen echte Labore 16 bis 20 STR-Orte?', o: ['*Damit eine zufällige Übereinstimmung praktisch ausgeschlossen ist.', 'Weil 4 Orte verboten sind.', 'Damit es teurer wird.'], x: 'Bei 16 Orten liegt die Zufallswahrscheinlichkeit bei weit unter 1 zu einer Milliarde.' },
], (w, ready) => {
  const LOC = ['D8', 'D21', 'TH01', 'FGA'], scene = [[12, 15], [28, 30], [6, 9], [21, 24]];
  const sus = shuffle([['Vito', scene], ['Rosa', [[12, 15], [28, 31], [6, 9], [22, 24]]], ['Tony', [[11, 15], [29, 30], [7, 9], [21, 23]]], ['Lucky', [[13, 14], [28, 30], [6, 8], [20, 24]]]]);
  let cur = 0; const c = cv(w, 560, 230), n = note(w), row = el(w, 'div', 'labRow2'), row2 = el(w, 'div', 'labRow2');
  const panel = (y, prof, col, lab) => { c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText(lab, 8, y - 4); LOC.forEach((l, i) => { const x0 = 10 + i * 137; c.strokeStyle = '#ffffff33'; c.strokeRect(x0, y, 130, 70); c.fillStyle = '#9ab'; c.fillText(l, x0 + 4, y + 66); const lo = Math.min(...scene[i]) - 4; for (const a of prof[i]) { const x = x0 + (a - lo) * 10; c.fillStyle = col; c.beginPath(); c.moveTo(x - 6, y + 56); c.lineTo(x, y + 8); c.lineTo(x + 6, y + 56); c.fill(); c.fillStyle = '#fff'; c.fillText(a, x - 6, y + 6 + 12); } }); };
  const draw = () => { c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 230); panel(20, scene, '#ffd23f', 'Tatort'); panel(130, sus[cur][1], '#4cc9f0', `Verdächtige/r: ${sus[cur][0]}`); };
  const tabs = sus.map(([nm], i) => btn(row, nm, () => { cur = i; tabs.forEach((b, k) => b.classList.toggle('on', k === i)); draw(); }, 'chip')); tabs[0].classList.add('on');
  btn(row2, '⚖️ Das ist der Treffer!', () => {
    const match = sus[cur][1].every((p, i) => p[0] === scene[i][0] && p[1] === scene[i][1]);
    if (match) { say(n, `✔ ${sus[cur][0]}: alle 8 Peaks stimmen überein.`, true); ready(); }
    else { const bad = sus[cur][1].findIndex((p, i) => p[0] !== scene[i][0] || p[1] !== scene[i][1]); say(n, `✘ Bei ${LOC[bad]} passen die Peaks nicht – ein einziger Unterschied schließt die Person aus.`, false); }
  }, 'pb main');
  draw();
});

const lab_crispr = L('🖥️ Gen-Editor im Hinterzimmer', 'Die Bande will mit CRISPR ein Resistenzgen in Bakterien ausschalten. Auf dem Bildschirm: die DNA-Sequenz. Tippe eine PAM-Stelle (NGG) an – Cas9 schneidet 3 Basen davor. Aber nur ein Schnitt im Resistenzgen (gelb) bringt etwas.', [
  { q: 'Wozu braucht Cas9 die Guide-RNA?', o: ['*Sie führt Cas9 zur passenden DNA-Stelle – komplementäre Basenpaarung über 20 Basen.', 'Sie liefert Energie.', 'Sie repariert die DNA.'], x: 'Die Guide-RNA ist die „Adresse“, Cas9 die „Schere“.' },
  { q: 'Warum ist das Gen nach dem Schnitt meist kaputt?', o: ['*Bei der Reparatur entstehen oft kleine Einfügungen/Verluste – das Leseraster verschiebt sich.', 'Weil Cas9 das Gen auffrisst.', 'Weil die Zelle stirbt.'], x: 'Ein verschobenes Leseraster ergibt ein unbrauchbares Protein (Knock-out).' },
], (w, ready) => {
  const seq = 'TACCGGATTCAGGCTAGCATGGCTTACGATCGTTAGCCAGGTA', gene = [14, 34];
  const pams = []; for (let i = 1; i < seq.length - 1; i++) if (seq[i] === 'G' && seq[i + 1] === 'G') pams.push(i - 1);
  const c = cv(w, 560, 150), n = note(w); let cut = -1;
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 150); c.fillStyle = 'rgba(255,210,63,.25)'; c.fillRect(10 + gene[0] * 12.6, 30, (gene[1] - gene[0]) * 12.6, 34); c.fillStyle = '#ffd23f'; c.font = '11px system-ui'; c.fillText('Resistenzgen', 10 + gene[0] * 12.6, 26);
    c.font = 'bold 15px monospace'; [...seq].forEach((b, i) => { const isP = pams.some((p) => i >= p && i <= p + 2); c.fillStyle = isP ? '#ff6fb5' : '#cfe8ff'; c.fillText(b, 10 + i * 12.6, 52); });
    pams.forEach((p) => { c.strokeStyle = '#ff6fb5'; c.strokeRect(8 + p * 12.6, 36, 3 * 12.6, 22); });
    if (cut >= 0) { const x = 10 + cut * 12.6 - 2; c.strokeStyle = '#e63946'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 30); c.lineTo(x, 70); c.stroke(); c.lineWidth = 1; c.fillStyle = '#e63946'; c.fillText('✂', x - 6, 88); c.fillStyle = '#4cc9f0'; c.fillRect(10 + (cut - 17) * 12.6, 64, 20 * 12.6, 5); c.fillStyle = '#4cc9f0'; c.font = '11px system-ui'; c.fillText('Guide-RNA (20 Basen)', 10 + (cut - 17) * 12.6, 82); }
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText('Pink umrandet = PAM (NGG). Antippen!', 10, 140);
  };
  c.canvas.onpointerdown = (e) => {
    const [x] = rel(c, e, 560, 150), i = Math.floor((x - 10) / 12.6), p = pams.find((q) => i >= q && i <= q + 2); if (p == null) return;
    cut = p - 3; draw();
    if (cut >= gene[0] && cut < gene[1]) { say(n, '✔ Schnitt mitten im Resistenzgen. Die Zelle repariert fehlerhaft → Leseraster verschoben → Gen ausgeschaltet.', true); ready(); }
    else say(n, '✘ Cas9 schneidet hier – aber außerhalb des Resistenzgens. Das Gen bleibt intakt.', false);
  };
  draw();
});

const lab_db = L('🖥️ Polizeicomputer: Treffer in der DNA-Datenbank', 'Im Präsidium zeigt ein Rechner, wie die Datenbank arbeitet. Ein Spurenprofil passt zufällig zu 1 von 1 Million Menschen. Stell ein, wie viele Profile in der Datenbank sind – und wie viele STR-Orte untersucht werden.', [
  { q: 'Die Datenbank hat 5 Millionen Profile, Zufallstreffer-Wahrscheinlichkeit 1 : 1 Million. Was folgt aus einem Treffer?', o: ['*Allein durch Zufall sind etwa 5 Treffer zu erwarten – ein Treffer allein ist kein Beweis.', 'Der Treffer ist zu 99,9999 % der Täter.', 'Es kann keinen Zufallstreffer geben.'], x: 'Dieser Denkfehler heißt „Prosecutor’s Fallacy“ – weitere Beweise sind nötig.' },
  { q: 'Was ist ein ethisches Problem großer DNA-Datenbanken?', o: ['*Unschuldige könnten verdächtigt werden, und DNA verrät auch viel über Verwandte und Gesundheit.', 'Sie brauchen zu viel Strom.', 'Es gibt keine Probleme.'], x: 'Darum regeln Gesetze genau, wer gespeichert werden darf und wie lange.' },
], (w, ready) => {
  const c = cv(w, 560, 150), n = note(w), r1 = el(w, 'div', 'shRow'), r2 = el(w, 'div', 'shRow'); const tried = new Set();
  el(r1, 'b', null, 'Profile in der Datenbank:'); const s1 = el(r1, 'input'); s1.type = 'range'; s1.min = 3; s1.max = 8; s1.step = 0.5; s1.value = 4; const v1 = el(r1, 'span');
  el(r2, 'b', null, 'Untersuchte STR-Orte:'); const s2 = el(r2, 'input'); s2.type = 'range'; s2.min = 4; s2.max = 16; s2.step = 2; s2.value = 8; const v2 = el(r2, 'span');
  const upd = () => {
    const N = Math.round(10 ** +s1.value), p = 10 ** (-0.75 * +s2.value), exp = N * p;
    v1.textContent = N.toLocaleString('de-DE'); v2.textContent = s2.value;
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 150); c.fillStyle = '#fff'; c.font = '14px system-ui';
    c.fillText(`Zufallstreffer-Wahrscheinlichkeit je Person: 1 : ${Math.round(1 / p).toLocaleString('de-DE')}`, 14, 34);
    c.font = 'bold 22px system-ui'; c.fillStyle = exp >= 1 ? '#ff6b6b' : exp >= 0.01 ? '#ffd23f' : '#7CFF4F';
    c.fillText(`Erwartete Zufallstreffer: ${exp >= 1 ? exp.toLocaleString('de-DE', { maximumFractionDigits: 1 }) : exp.toPrecision(2).replace('.', ',')}`, 14, 80);
    const k = Math.min(60, Math.round(exp)); for (let i = 0; i < k; i++) { c.fillStyle = '#ff6b6b'; c.fillText('👤', 14 + i * 9, 120); }
    tried.add(`${exp >= 1 ? 'hi' : 'lo'}`); tried.add(s1.value + '|' + s2.value);
    if (tried.has('hi') && tried.has('lo') && tried.size >= 5) { say(n, '✔ Je größer die Datenbank und je weniger Orte, desto mehr Zufallstreffer. Mit vielen Orten wird ein Zufall extrem unwahrscheinlich.', true); ready(); }
    else say(n, 'Probier verschiedene Einstellungen – finde eine mit mehreren Zufallstreffern und eine ohne.', undefined);
  };
  s1.oninput = upd; s2.oninput = upd; upd();
});

// =============== HORMONE ===============
const lab_stress = L('🖥️ Fitness-Tracker: Stress im Körper', 'Auf dem Smartwatch-Display des Bodyguards siehst du in Echtzeit Herzschlag, Blutzucker und die Stresshormone. Löse einen kurzen Schreck aus – und danach Dauerstress.', [
  { q: 'Welches Hormon wirkt in Sekunden, welches über Stunden?', o: ['*Adrenalin wirkt sofort und kurz, Cortisol langsamer und lange.', 'Beide wirken gleich schnell.', 'Cortisol wirkt sofort, Adrenalin nach Stunden.'], x: 'Adrenalin kommt über Nervensignal aus dem Nebennierenmark, Cortisol über die Hormonkette Hypothalamus → Hypophyse → Nebennierenrinde.' },
  { q: 'Warum ist Dauerstress ungesund?', o: ['*Cortisol bleibt hoch – das schwächt das Immunsystem, erhöht Blutdruck und Blutzucker.', 'Weil man zu fit wird.', 'Dauerstress ist gesund.'], x: 'Kurzer Stress ist nützlich (Kampf oder Flucht), Dauerstress nicht.' },
], (w, ready) => {
  const tick = clock(); let t = 0, raf = 0, ev = []; const H = []; const c = cv(w, 560, 220), n = note(w), row = el(w, 'div', 'labRow2'); let did1 = false, did2 = false;
  const adr = (tt) => ev.reduce((s, e) => s + (tt >= e ? 80 * Math.exp(-(tt - e) / 2.5) : 0), 0);
  const cor = (tt) => ev.reduce((s, e) => s + (tt >= e ? 35 * ((tt - e) / 15) * Math.exp(1 - (tt - e) / 15) : 0), 0);
  const frame = () => {
    t += tick() * 4.8; if (t > 120) t = 120;
    const a = Math.min(100, adr(t)), co = Math.min(100, 10 + cor(t)); H.push([t, a, co, 70 + a * 0.6, 90 + a * 0.3 + (co - 10) * 0.4]);
    plot(c, 560, 220, [{ pts: H.map((h) => [h[0], h[1]]), col: '#ff6b6b', name: 'Adrenalin' }, { pts: H.map((h) => [h[0], h[2]]), col: '#ffd23f', name: 'Cortisol' }, { pts: H.map((h) => [h[0], h[3]]), col: '#4cc9f0', name: 'Puls' }], 120, 140, 'Minuten →', '');
    if (t < 120) raf = requestAnimationFrame(frame);
  };
  btn(row, '🚨 Kurzer Schreck (Polizeisirene)', () => { ev.push(t); did1 = true; say(n, 'Adrenalin schießt sofort hoch: Puls rauf, Energie frei. Nach wenigen Minuten ist es abgebaut. Cortisol steigt langsam an.', undefined); }, 'chip');
  btn(row, '😫 Dauerstress (5 Schrecks hintereinander)', () => { if (!did1) return say(n, 'Starte mit einem einzelnen Schreck – zum Vergleich.', false); for (let k = 0; k < 5; k++) ev.push(t + k * 6); did2 = true; say(n, '✔ Bei Dauerstress bleibt Cortisol lange erhöht – der Körper kommt nicht zur Ruhe.', true); setTimeout(ready, 1500); }, 'chip');
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_diabetes = L('🖥️ Labor der Insulin-Mafia: Zuckerbelastungstest', 'Auf dem Laborrechner stehen drei Testpersonen. Gib jeder 75 g Zuckerlösung und miss zwei Stunden lang den Blutzucker. Vergleiche die Kurven.', [
  { q: 'Was ist bei Typ-1-Diabetes die Ursache?', o: ['*Das Immunsystem hat die Beta-Zellen zerstört – es wird kein Insulin gebildet.', 'Zu viel Insulin.', 'Die Zellen reagieren nicht mehr auf Insulin.'], x: 'Darum müssen Typ-1-Diabetiker Insulin spritzen.' },
  { q: 'Was ist bei Typ-2-Diabetes typisch?', o: ['*Insulin ist da, aber die Körperzellen reagieren schlechter darauf (Insulinresistenz).', 'Es gibt gar kein Insulin.', 'Der Blutzucker ist zu niedrig.'], x: 'Bewegung und gesunde Ernährung können die Insulinwirkung verbessern.' },
], (w, ready) => {
  const P = { g: ['Gesund', '#7CFF4F', (t) => 90 + 60 * (t / 30) * Math.exp(1 - t / 30)], t1: ['Typ 1', '#ff6b6b', (t) => 160 + 160 * (1 - Math.exp(-t / 40))], t2: ['Typ 2', '#ffd23f', (t) => 120 + 110 * (t / 50) * Math.exp(1 - t / 50) + t * 0.3] };
  const done = {}; let ins = false; const c = cv(w, 560, 230), n = note(w), row = el(w, 'div', 'labRow2');
  const draw = () => {
    const S = Object.keys(done).map((k) => ({ pts: Array.from({ length: 25 }, (_, i) => [i * 5, k === 't1' && ins ? Math.max(100, P.t1[2](i * 5) - (i * 5 > 60 ? (i * 5 - 60) * 4 : 0)) : P[k][2](i * 5)]), col: P[k][1], name: P[k][0] + (k === 't1' && ins ? ' + Insulin bei 60 min' : '') }));
    plot(c, 560, 230, S.length ? S : [{ pts: [[0, 0]], col: '#000' }], 120, 340, 'Minuten nach dem Trinken →', 'mg/dl', [{ y: 200, t: '200: Diabetes-Grenze (2 h)', col: '#ff6b6b' }, { y: 140, t: '140: normal (2 h)', col: '#7CFF4F' }]);
  };
  for (const k of ['g', 't1', 't2']) btn(row, `🥤 ${P[k][0]} testen`, () => {
    done[k] = true; draw();
    say(n, { g: 'Gesund: Der Zucker steigt kurz und wird durch Insulin schnell in die Zellen geschleust – nach 2 h wieder normal.', t1: 'Typ 1: Kein Insulin – der Zucker steigt und steigt.', t2: 'Typ 2: Insulin wirkt schlecht – der Zucker sinkt nur langsam.' }[k], undefined);
    if (done.g && done.t1 && done.t2 && !ins) { const b = btn(row, '💉 Person Typ 1: Insulin spritzen', () => { ins = true; draw(); b.remove(); say(n, '✔ Mit Insulin sinkt der Blutzucker auch bei Typ 1 – Insulin ist der Schlüssel, der die Zellen für Zucker öffnet.', true); ready(); }, 'pb main'); }
  }, 'chip');
  draw();
});

// =============== RADIOAKTIVITÄT ===============
const ELEM = ['–', 'Wasserstoff', 'Helium', 'Lithium', 'Beryllium', 'Bor', 'Kohlenstoff', 'Stickstoff', 'Sauerstoff', 'Fluor', 'Neon'], SYM = ['n', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'];
const STABLE = new Set(['1-0', '1-1', '2-1', '2-2', '3-3', '3-4', '4-5', '5-5', '5-6', '6-6', '6-7', '7-7', '7-8', '8-8', '8-9', '8-10', '9-10', '10-10', '10-11', '10-12']);
const lab_nuclide = L('📖 Lehrbuch im Schmugglerlager: Der Atomkern', 'Im Lager liegt ein Physikbuch mit einem interaktiven Kernbaukasten. Bau die Kerne aus der Aufgabenliste aus Protonen und Neutronen.', [
  { q: 'Was unterscheidet Kohlenstoff-12 und Kohlenstoff-14?', o: ['*Die Neutronenzahl (6 bzw. 8) – die Protonenzahl ist gleich: Isotope.', 'Die Protonenzahl.', 'Die Elektronen im Kern.'], x: 'Die Protonenzahl bestimmt das Element, die Neutronenzahl das Isotop.' },
  { q: 'Was passiert beim β⁻-Zerfall im Kern?', o: ['*Ein Neutron wandelt sich in ein Proton um, ein Elektron wird ausgesandt.', 'Ein Proton verschwindet.', 'Ein Heliumkern fliegt weg.'], x: 'Darum wird aus C-14 (6 p) Stickstoff-14 (7 p) – die Massenzahl bleibt gleich.' },
], (w, ready) => {
  const tick = clock(); let Z = 1, N = 0, step = 0; const TASK = [[6, 6, 'Kohlenstoff-12 (stabil)'], [6, 8, 'Kohlenstoff-14 (radioaktiv – für die Altersbestimmung)']];
  const c = cv(w, 560, 200), n = note(w), task = el(w, 'p', 'msg'), row = el(w, 'div', 'labRow2'); let decayed = false, raf = 0, t = 0;
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    const tot = Z + N, pts = []; for (let i = 0; i < tot; i++) { const a = i * 2.39996, r = 7 * Math.sqrt(i); pts.push([150 + Math.cos(a) * r, 100 + Math.sin(a) * r]); }
    const kinds = []; for (let i = 0; i < tot; i++) kinds.push(i % 2 === 0 ? (kinds.filter((k) => k === 'p').length < Z ? 'p' : 'n') : (kinds.filter((k) => k === 'n').length < N ? 'n' : 'p'));
    pts.forEach(([x, y], i) => { c.fillStyle = kinds[i] === 'p' ? '#e63946' : '#adb5bd'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); c.strokeStyle = '#0006'; c.stroke(); });
    if (decayed && t < 2) { t += tick() * 1.2; c.fillStyle = '#4cc9f0'; c.beginPath(); c.arc(150 + t * 180, 100 - t * 40, 5, 0, 7); c.fill(); c.fillText('e⁻', 160 + t * 180, 90 - t * 40); raf = requestAnimationFrame(draw); }
    const st = STABLE.has(`${Z}-${N}`);
    c.fillStyle = '#fff'; c.font = 'bold 30px system-ui'; c.fillText(`${SYM[Z] || '?'}-${Z + N}`, 300, 70);
    c.font = '14px system-ui'; c.fillText(`${ELEM[Z] || '?'} · ${Z} Protonen · ${N} Neutronen`, 300, 100); c.fillStyle = st ? '#7CFF4F' : '#ff6b6b'; c.fillText(st ? 'stabil' : 'instabil (radioaktiv)', 300, 126);
    c.fillStyle = '#e63946'; c.fillText('● Proton', 300, 160); c.fillStyle = '#adb5bd'; c.fillText('● Neutron', 380, 160);
  };
  const showTask = () => { task.textContent = step < 2 ? `Aufgabe ${step + 1}: Baue ${TASK[step][2]}` : decayed ? '' : 'Aufgabe 3: Lass den C-14-Kern zerfallen (β⁻).'; };
  const check = () => { if (step < 2 && Z === TASK[step][0] && N === TASK[step][1]) { say(n, `✔ ${TASK[step][2]}: ${Z} p + ${N} n.`, true); step++; showTask(); if (step === 2) zb.disabled = false; } };
  for (const [t2, f] of [['+ Proton', () => { Z = Math.min(10, Z + 1); }], ['− Proton', () => { Z = Math.max(1, Z - 1); }], ['+ Neutron', () => { N = Math.min(12, N + 1); }], ['− Neutron', () => { N = Math.max(0, N - 1); }]]) btn(row, t2, () => { if (decayed) return; f(); draw(); check(); }, 'chip');
  const zb = btn(row, '☢️ β⁻-Zerfall auslösen', () => { if (Z !== 6 || N !== 8) return say(n, 'Bau zuerst C-14 (6 p, 8 n).', false); N--; Z++; decayed = true; t = 0; draw(); showTask(); say(n, '✔ Ein Neutron wurde zum Proton, ein Elektron flog davon: Aus C-14 wurde N-14 – stabil.', true); ready(); }, 'pb main'); zb.disabled = true;
  showTask(); draw(); return () => cancelAnimationFrame(raf);
});

const lab_halflife = L('🎲 Schrottplatz-Experiment: Würfel-Zerfall', 'Der Schrotthändler erklärt Halbwertszeit mit Würfeln: Jeder Würfel ist ein Atomkern. Bei jeder Runde wird gewürfelt – wer eine 6 zeigt, ist „zerfallen“ und fliegt raus. Würfle mindestens 10 Runden.', [
  { q: 'Nach wie vielen Runden ist ungefähr die Hälfte der Würfel übrig?', o: ['*Nach etwa 4 Runden', 'Nach 1 Runde', 'Nach 10 Runden'], x: 'Die „Halbwertszeit“ der Würfel beträgt rund 3,8 Würfe – bei jedem Würfel ist die Chance 1/6.' },
  { q: 'Kann man vorhersagen, welcher Würfel als Nächstes „zerfällt“?', o: ['*Nein – der einzelne Zerfall ist zufällig, nur die Gesamtmenge folgt einem Gesetz.', 'Ja, immer der älteste.', 'Ja, immer der rote.'], x: 'Genauso bei Atomkernen: Statistik für viele Kerne, Zufall für einen einzelnen.' },
], (w, ready) => {
  let dice = Array.from({ length: 120 }, () => 1), hist = [[0, 120]], last = []; const c = cv(w, 560, 150), g = cv(w, 560, 170), n = note(w), row = el(w, 'div', 'labRow2');
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 150);
    dice.forEach((v, i) => { const x = 8 + (i % 24) * 23, y = 8 + Math.floor(i / 24) * 28; c.fillStyle = '#f8f9fa'; c.fillRect(x, y, 18, 18); c.fillStyle = '#111'; c.font = 'bold 12px system-ui'; c.fillText(v, x + 5, y + 14); });
    last.forEach((_, i) => { c.fillStyle = '#e63946'; c.font = 'bold 12px system-ui'; c.fillText('6', 8 + ((dice.length + i) % 24) * 23 + 5, 8 + Math.floor((dice.length + i) / 24) * 28 + 14); });
    const half = [[0, 60], [12, 60]];
    plot(g, 560, 170, [{ pts: hist, col: '#7CFF4F', dots: true, name: 'übrige Würfel' }, { pts: half, col: '#ffd23f88' }], 12, 125, 'Runde →', '');
  };
  btn(row, '🎲 Alle würfeln', () => {
    if (hist.length > 12) return; const rolled = dice.map(() => 1 + Math.floor(Math.random() * 6)); last = rolled.filter((v) => v === 6); dice = rolled.filter((v) => v !== 6);
    hist.push([hist.length, dice.length]); draw(); say(n, `Runde ${hist.length - 1}: ${last.length} Sechsen – ${dice.length} Würfel übrig.`, undefined);
    if (hist.length > 10) { say(n, `✔ Die Kurve fällt immer langsamer: In gleichen Zeitabständen zerfällt immer der gleiche Anteil (ca. 1/6). Das ist exponentieller Zerfall.`, true); ready(); }
  }, 'pb main');
  draw();
});

const lab_chain = L('🖥️ Projekt Trinity: Kettenreaktions-Simulator', 'Auf dem Rechner im Bunker läuft eine Simulation der Kernspaltung. Wähle Anreicherung, Masse und ob Steuerstäbe eingefahren sind – und schieß ein Neutron hinein. Finde: Wann stirbt die Kette aus, wann bleibt sie konstant, wann explodiert sie?', [
  { q: 'Was bedeutet „kritische Masse“?', o: ['*Ab dieser Menge spaltendes Material entweicht zu wenig Neutronen – die Kettenreaktion erhält sich selbst.', 'Die Masse, bei der Uran schmilzt.', 'Die Masse eines Neutrons.'], x: 'Ist k > 1, wächst die Zahl der Spaltungen exponentiell (Bombe); k = 1 bleibt konstant (Reaktor).' },
  { q: 'Warum kann ein Kernkraftwerk mit 4 % U-235 nicht wie eine Bombe explodieren?', o: ['*Die Anreicherung ist viel zu gering – dafür bräuchte man etwa 90 %.', 'Weil es Steuerstäbe aus Gold hat.', 'Weil Uran nicht spaltbar ist.'], x: 'Steuerstäbe fangen zusätzlich Neutronen ab und halten k genau bei 1.' },
], (w, ready) => {
  const opt = { e: 0, m: 0, rods: false }; const seen = new Set(); const c = cv(w, 560, 210), n = note(w);
  const mk = (lab, list, key) => { const r = el(w, 'div', 'shRow'); el(r, 'b', null, lab); const bs = list.map(([t, v], i) => btn(r, t, () => { opt[key] = v; bs.forEach((b, k) => b.classList.toggle('on', k === i)); }, 'chip')); bs[0].classList.add('on'); };
  mk('Anreicherung U-235:', [['0,7 % (Natururan)', 0], ['4 % (Reaktor)', 1], ['90 % (Waffe)', 2]], 'e');
  mk('Masse:', [['klein', 0], ['groß (überkritisch)', 1]], 'm');
  mk('Steuerstäbe:', [['draußen', false], ['eingefahren', true]], 'rods');
  const go = el(w, 'button', 'pb main', '⚛️ Neutron einschießen');
  go.onclick = () => {
    const k = [[0.3, 0.6], [0.8, 1.35], [1.5, 2.3]][opt.e][opt.m] * (opt.rods ? (opt.e === 2 ? 0.75 : 0.74) : 1);
    let N = 1; const gens = [1]; for (let i = 0; i < 14; i++) { N = Math.max(0, Math.round(N * k + (Math.random() - 0.5) * Math.min(3, N * 0.2))); if (opt.e === 1 && opt.m === 1 && opt.rods) N = Math.max(N, 1); gens.push(N); if (N === 0) break; }
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 210); const mx = Math.max(...gens);
    gens.forEach((v, i) => { const hgt = mx ? v / mx * 160 : 0; c.fillStyle = k > 1.05 ? '#ff6b6b' : k > 0.95 ? '#ffd23f' : '#4cc9f0'; c.fillRect(30 + i * 36, 180 - hgt, 26, hgt); c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText(String(i), 38 + i * 36, 195); });
    c.fillStyle = '#fff'; c.font = 'bold 14px system-ui'; c.fillText(`Vermehrungsfaktor k ≈ ${k.toFixed(2).replace('.', ',')}  ·  ${k > 1.05 ? 'ÜBERKRITISCH' : k > 0.95 ? 'KRITISCH (konstant)' : 'unterkritisch – stirbt aus'}`, 30, 20);
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText('Spaltungen pro Generation →', 380, 208);
    const kind = k > 1.05 ? 'super' : k > 0.95 ? 'krit' : 'sub'; seen.add(kind);
    say(n, { sub: 'Zu viele Neutronen gehen verloren oder treffen U-238 – die Kette stirbt aus.', krit: 'Jede Spaltung löst genau eine weitere aus: gleichmäßige Leistung – so läuft ein Reaktor.', super: 'Jede Spaltung löst mehrere aus: Die Zahl wächst explosionsartig – das Prinzip der Bombe.' }[kind] + (seen.size < 3 ? ` (Noch ${3 - seen.size} Fall/Fälle finden: ${['sub', 'krit', 'super'].filter((x) => !seen.has(x)).map((x) => ({ sub: 'unterkritisch', krit: 'kritisch', super: 'überkritisch' }[x])).join(', ')})` : ''), kind === 'krit' ? true : undefined);
    if (seen.size === 3) { say(n, '✔ Alle drei Fälle gefunden: unterkritisch, kritisch, überkritisch.', true); ready(); }
  };
  c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 210);
});

// =============== ENERGIEVERSORGUNG ===============
const lab_induct = L('🔧 Werkstatt-Versuch: Magnet und Spule', 'Kofi hat einen Versuchsaufbau: eine Spule mit Messgerät und ein Stabmagnet. Zieh den Magneten mit dem Finger in die Spule hinein und wieder heraus. Arbeite die Liste ab.', [
  { q: 'Du hältst den Magneten ganz ruhig in der Spule. Was zeigt das Messgerät?', o: ['*0 V – ohne Änderung des Magnetfelds keine Induktion', 'Die größte Spannung', 'Eine konstante Spannung'], x: 'Nur wenn sich das Magnetfeld in der Spule ändert, wird eine Spannung induziert.' },
  { q: 'Warum braucht ein Fahrraddynamo keine Batterie?', o: ['*Ein Magnet dreht sich vor einer Spule – die ständige Änderung des Magnetfelds induziert die Spannung.', 'Er hat doch eine eingebaute Batterie.', 'Er nutzt die Reibungswärme.'], x: 'Die Energie stammt aus deiner Muskelkraft beim Treten.' },
], (w, ready) => {
  const c = cv(w, 560, 240), n = note(w), r1 = el(w, 'div', 'labRow2'), list = el(w, 'div', 'chkList');
  let N = 400, S = 1, mx = 60, prevPhi = 0, U = 0, down = false, raf = 0, still = 0; const tr = []; const mxU = { 100: 0, 400: 0, 800: 0 }; const tick = clock();
  const CH = [['in', 'Magnet hineinschieben → Ausschlag'], ['out', 'Magnet herausziehen → Ausschlag in die andere Richtung'], ['rest', 'Magnet ruhig in der Spule lassen (2 s) → ?'], ['fast', 'Ganz schnell bewegen → große Spannung (über 5 V)'], ['wind', 'Windungszahl vergleichen: 100 und 800 Windungen']];
  const got = {}; const items = CH.map(([k, t]) => { const d = el(list, 'div', 'chk', '⬜ ' + t); return [k, d, t]; });
  const tickOff = (k) => { if (got[k]) return; got[k] = true; const it = items.find((x) => x[0] === k); it[1].textContent = '✅ ' + it[2]; it[1].classList.add('ok'); if (CH.every(([kk]) => got[kk])) { say(n, '✔ Alles beobachtet: Spannung entsteht nur bei Änderung des Magnetfelds – je schneller und je mehr Windungen, desto mehr.', true); ready(); } };
  const mk = (lab, arr, fn) => { el(r1, 'b', null, lab); const bs = arr.map(([t, v], i) => btn(r1, t, () => { fn(v); bs.forEach((b, k) => b.classList.toggle('on', k === i)); }, 'chip')); return bs; };
  mk('Windungen:', [['100', 100], ['400', 400], ['800', 800]], (v) => { N = v; })[1].classList.add('on');
  mk('Magnet:', [['stark', 1], ['schwach', 0.5]], (v) => { S = v; })[0].classList.add('on');
  c.canvas.onpointerdown = (e) => { down = true; c.canvas.setPointerCapture(e.pointerId); mx = Math.max(40, Math.min(520, rel(c, e, 560, 240)[0])); };
  c.canvas.onpointermove = (e) => { if (down) mx = Math.max(40, Math.min(520, rel(c, e, 560, 240)[0])); };
  c.canvas.onpointerup = () => { down = false; };
  const frame = () => {
    const dt = tick(), phi = S * Math.exp(-(((mx - 330) / 60) ** 2)), raw = -(N / 400) * (phi - prevPhi) / Math.max(dt, 0.001) * 1.2; prevPhi = phi;
    U += (raw - U) * Math.min(1, dt * 18); tr.push(U); if (tr.length > 240) tr.shift();
    const a = Math.abs(U); if (a > mxU[N]) mxU[N] = a;
    if (U < -0.8) tickOff('in'); if (U > 0.8) tickOff('out'); if (a > 5) tickOff('fast');
    if (Math.abs(mx - 330) < 40 && a < 0.1 && got.in) { still += dt; if (still > 2) { tickOff('rest'); } } else still = 0;
    if (mxU[100] > 0.5 && mxU[800] > 1.6 * mxU[100]) tickOff('wind');
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 240);
    c.strokeStyle = '#d4a373'; c.lineWidth = 3; const loops = N / 50; for (let k = 0; k < loops; k++) { const x = 272 + k * (116 / loops); c.beginPath(); c.ellipse(x, 110, 4, 32, 0, 0, 7); c.stroke(); }
    c.fillStyle = '#e63946'; c.fillRect(mx - 40, 100, 40, 20); c.fillStyle = '#4361ee'; c.fillRect(mx, 100, 40, 20); c.fillStyle = '#fff'; c.font = 'bold 12px system-ui'; c.fillText('S', mx - 24, 115); c.fillText('N', mx + 16, 115);
    if (S < 1) { c.fillStyle = 'rgba(13,27,42,.45)'; c.fillRect(mx - 40, 100, 80, 20); }
    const gx = 470, gy = 70; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(gx, gy, 44, Math.PI, 0); c.stroke(); const ang = -Math.PI / 2 + Math.max(-1.3, Math.min(1.3, U / 8)); c.strokeStyle = '#ffd23f'; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + Math.cos(ang) * 40, gy + Math.sin(ang) * 40); c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#fff'; c.font = 'bold 14px system-ui'; c.textAlign = 'center'; c.fillText(`${U.toFixed(1).replace('.', ',')} V`, gx, gy + 18); c.textAlign = 'left';
    c.strokeStyle = '#ffffff55'; c.beginPath(); c.moveTo(330, 142); c.lineTo(330, 160); c.lineTo(470, 160); c.lineTo(470, 114); c.stroke();
    c.strokeStyle = '#7CFF4F'; c.lineWidth = 2; c.beginPath(); tr.forEach((v, i) => { const x = 20 + i * 2.2, y = 205 - Math.max(-30, Math.min(30, v * 3.5)); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText('Spannung über die Zeit', 20, 176); c.fillText(`${N} Windungen`, 300, 64); c.fillText('← Magnet mit dem Finger ziehen →', 20, 20);
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_gen = L('🖥️ Leitwarte: Generator und Netzfrequenz', 'Du steuerst den Wasserzufluss zur Turbine (Leitapparat). Der Generator muss genau 50 Hz liefern. Halte die Frequenz 3 Sekunden lang bei 50 Hz (±0,5). Achtung: Die Stadt schaltet gleich mehr Verbraucher ein!', [
  { q: 'Warum sank die Frequenz, als die Stadt mehr Geräte einschaltete?', o: ['*Mehr Verbraucher entnehmen mehr Energie – der Generator wird gebremst, bis mehr Wasser zufließt.', 'Weil das Wasser kälter wurde.', 'Weil Lampen die Frequenz verändern.'], x: 'Erzeugung und Verbrauch müssen sich in jedem Moment die Waage halten.' },
  { q: 'Was zeigt die Sinuskurve?', o: ['*Die Wechselspannung: Sie ändert 50-mal pro Sekunde ihre Richtung hin und zurück.', 'Die Temperatur der Turbine.', 'Den Wasserstand.'], x: 'Eine Periode dauert bei 50 Hz genau 1/50 s = 20 ms.' },
], (w, ready) => {
  const c = cv(w, 560, 230), n = note(w), row = el(w, 'div', 'shRow'); el(row, 'b', null, 'Wasserzufluss:'); const sl = el(row, 'input'); sl.type = 'range'; sl.min = 0; sl.max = 100; sl.value = 20; const sv = el(row, 'span');
  let f = 0, L2 = 0.3, ok = 0, phase = 0, ang = 0, raf = 0, trip = false; const tick = clock();
  say(n, 'Phase 1: Normale Last. Stell den Zufluss so ein, dass der Generator 50 Hz liefert.');
  const frame = () => {
    const dt = tick(), inflow = +sl.value; sv.textContent = `${inflow} %`;
    const feq = inflow / (0.5 + L2) * 1.0; f += (feq - f) * Math.min(1, dt * 0.9);
    if (f > 62 && !trip) { trip = true; say(n, '⚠️ Überdrehzahl! Die Schutzautomatik schließt den Leitapparat. Weniger Wasser!', false); sl.value = 10; }
    if (f < 55) trip = false;
    if (Math.abs(f - 50) < 0.5) ok += dt; else ok = 0;
    if (ok > 3 && phase === 0) { phase = 1; ok = 0; L2 = 0.8; say(n, '✔ 50 Hz stabil! — 🚨 Phase 2: Abendspitze – alle schalten Licht, Herd und Klimaanlage ein. Die Frequenz fällt! Regle nach.', undefined); }
    if (ok > 3 && phase === 1) { phase = 2; say(n, '✔ Geschafft: Mehr Last braucht mehr Antriebsleistung – du hast nachgeregelt, das Netz hält.', true); ready(); }
    ang += 2 * Math.PI * f * dt / 25;
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 230);
    c.fillStyle = '#e63946'; c.fillRect(30, 60, 26, 100); c.fillStyle = '#4361ee'; c.fillRect(194, 60, 26, 100); c.fillStyle = '#fff'; c.font = 'bold 13px system-ui'; c.fillText('N', 37, 115); c.fillText('S', 201, 115);
    c.save(); c.translate(125, 110); c.strokeStyle = '#d4a373'; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, Math.abs(Math.cos(ang)) * 55 + 3, 45, 0, 0, 7); c.stroke(); c.restore(); c.lineWidth = 1;
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText('Spule im Magnetfeld (Zeitlupe 1:25)', 30, 190);
    const fc = Math.abs(f - 50) < 0.5 ? '#7CFF4F' : Math.abs(f - 50) < 3 ? '#ffd23f' : '#ff6b6b';
    c.fillStyle = fc; c.font = 'bold 34px system-ui'; c.fillText(`${f.toFixed(1).replace('.', ',')} Hz`, 260, 52); c.font = '13px system-ui'; c.fillStyle = '#fff'; c.fillText(`${Math.round(f * 60)} Umdrehungen/min · Last: ${L2 < 0.5 ? 'normal' : 'HOCH'}`, 260, 74);
    const up = 325 * f / 50; c.strokeStyle = '#ffffff33'; c.beginPath(); c.moveTo(260, 150); c.lineTo(550, 150); c.stroke(); c.strokeStyle = fc; c.lineWidth = 2; c.beginPath();
    for (let x = 0; x <= 290; x++) { const t = x / 290 * 0.06, y = 150 - Math.sin(2 * Math.PI * f * t) * up / 325 * 55; x ? c.lineTo(260 + x, y) : c.moveTo(260 + x, y); } c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText('Spannung über 60 ms', 260, 220); const gl = Math.max(0, 1 - Math.abs(f - 50) / 15); c.fillStyle = `rgba(255,210,63,${gl})`; c.beginPath(); c.arc(520, 40, 14, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.stroke();
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const NS = [10, 20, 50, 100, 200, 500, 1000, 2000];
const lab_trafo = L('🔧 Trafo-Werkstatt: Ersatz-Trafos einstellen', 'Auf der Werkbank: ein Trafo mit austauschbaren Spulen. Eingang: 230 V. Wähle die Windungszahlen und schalte ein. Erledige die Aufträge der Reihe nach.', [
  { q: 'Primärspule 100 Windungen, Sekundärspule 1000 Windungen. Was passiert mit Spannung und Stromstärke?', o: ['*Die Spannung wird 10-mal größer, die Stromstärke 10-mal kleiner.', 'Beide werden 10-mal größer.', 'Beide bleiben gleich.'], x: 'Beim idealen Trafo bleibt die Leistung P = U · I gleich.' },
  { q: 'Warum blieb die Lampe bei Gleichspannung dunkel?', o: ['*Ein konstanter Strom erzeugt ein konstantes Magnetfeld – in der Sekundärspule wird nichts induziert.', 'Die Batterie war leer.', 'Der Eisenkern blockiert Gleichstrom.'], x: 'Darum ist unser Stromnetz ein Wechselstromnetz – so lassen sich Spannungen leicht umwandeln.' },
], (w, ready) => {
  let n1i = 5, n2i = 5, ac = false, U2 = null, flash = 0, raf = 0; const tick = clock();
  const TASK = [['Teste zuerst mit Gleichspannung (Batterie-Netzteil).', () => !ac], ['Auftrag 1: Türklingel braucht 23 V.', () => ac && Math.abs(230 * NS[n2i] / NS[n1i] - 23) < 0.01], ['Auftrag 2: Leuchtreklame braucht 2300 V.', () => ac && Math.abs(230 * NS[n2i] / NS[n1i] - 2300) < 0.01], ['Auftrag 3: Schweißgerät – der Ausgangsstrom soll 50-mal so groß sein wie der Eingangsstrom.', () => ac && NS[n1i] / NS[n2i] === 50]];
  let tk = 0; const c = cv(w, 560, 220), task = el(w, 'p', 'msg'), n = note(w), r1 = el(w, 'div', 'labRow2'), r2 = el(w, 'div', 'labRow2');
  const showT = () => { task.textContent = tk < TASK.length ? `📋 ${TASK[tk][0]}` : ''; };
  const src = [btn(r1, '🔋 Gleichspannung 230 V', () => { ac = false; src[0].classList.add('on'); src[1].classList.remove('on'); }, 'chip'), btn(r1, '〰️ Wechselspannung 230 V', () => { ac = true; src[1].classList.add('on'); src[0].classList.remove('on'); }, 'chip')]; src[0].classList.add('on');
  btn(r2, 'N₁ −', () => { n1i = Math.max(0, n1i - 1); U2 = null; }, 'chip'); btn(r2, 'N₁ +', () => { n1i = Math.min(7, n1i + 1); U2 = null; }, 'chip'); btn(r2, 'N₂ −', () => { n2i = Math.max(0, n2i - 1); U2 = null; }, 'chip'); btn(r2, 'N₂ +', () => { n2i = Math.min(7, n2i + 1); U2 = null; }, 'chip');
  btn(r2, '⚡ Einschalten', () => {
    U2 = ac ? 230 * NS[n2i] / NS[n1i] : 0; flash = ac ? 0 : 0.5;
    if (tk < TASK.length && TASK[tk][1]()) { tk++; say(n, tk === 1 ? '✔ Nur beim Einschalten zuckt der Zeiger kurz – dann 0 V. Ohne Änderung des Magnetfelds keine Induktion!' : `✔ Auftrag erledigt: ${NS[n1i]} : ${NS[n2i]} Windungen.`, true); showT(); if (tk === TASK.length) ready(); }
    else if (tk < TASK.length) say(n, ac ? `Ausgang: ${fmtU(U2)} – passt noch nicht zum Auftrag. Tipp: U₂ = 230 V · N₂/N₁${tk === 3 ? ', I₂/I₁ = N₁/N₂' : ''}` : 'Mit Gleichspannung bleibt der Ausgang (fast) bei 0 V. Wechsle auf Wechselspannung.', false);
  }, 'pb main');
  const fmtU = (u) => (u >= 1000 ? `${(u / 1000).toLocaleString('de-DE')} kV` : `${u.toLocaleString('de-DE', { maximumFractionDigits: 2 })} V`);
  const frame = () => {
    const dt = tick(); flash = Math.max(0, flash - dt);
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 220);
    c.strokeStyle = '#8d99ae'; c.lineWidth = 18; c.strokeRect(170, 40, 220, 140); c.lineWidth = 1;
    const coil = (x, N2, col) => { const k = Math.max(2, Math.round(Math.log2(N2) * 1.4)); c.strokeStyle = col; c.lineWidth = 3; for (let i = 0; i < k; i++) { const y = 60 + i * (100 / k); c.beginPath(); c.ellipse(x, y + 4, 22, 5, 0, 0, 7); c.stroke(); } c.lineWidth = 1; };
    coil(170, NS[n1i], '#ff9f1c'); coil(390, NS[n2i], '#4cc9f0');
    c.fillStyle = '#fff'; c.font = 'bold 13px system-ui'; c.textAlign = 'center'; c.fillText(`N₁ = ${NS[n1i]}`, 170, 205); c.fillText(`N₂ = ${NS[n2i]}`, 390, 205);
    c.fillText(ac ? '230 V ~' : '230 V =', 70, 110); const out = U2 == null ? '–' : flash > 0 ? 'Zuck!' : fmtU(U2); c.fillText(out, 490, 100);
    if (U2 != null) { const ratio = NS[n1i] / NS[n2i]; c.font = '12px system-ui'; c.fillStyle = '#9ab'; c.fillText(`I₂ = ${ratio.toLocaleString('de-DE', { maximumFractionDigits: 2 })} · I₁`, 490, 124); }
    const glow = U2 ? Math.min(1, U2 / 230) : flash * 2; c.fillStyle = `rgba(255,210,63,${glow})`; c.beginPath(); c.arc(490, 60, 14, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.stroke(); c.textAlign = 'left';
    raf = requestAnimationFrame(frame);
  };
  showT(); frame(); return () => cancelAnimationFrame(raf);
});

const lab_grid = L('🖥️ Netzsimulator der Leitstelle', 'Ein Kraftwerk soll die Stadt über 100 km Leitung (Widerstand 5 Ω) mit 100 MW versorgen. Wähle die Übertragungsspannung und schick den Strom los. Teste mindestens drei Spannungen – auch die, die Dark Hour einstellen will (10 kV).', [
  { q: 'Wie hängt die Stromstärke von der Übertragungsspannung ab (gleiche Leistung)?', o: ['*I = P / U – zehnfache Spannung bedeutet ein Zehntel der Stromstärke.', 'I = P · U – mehr Spannung, mehr Strom.', 'Die Stromstärke hängt nicht von der Spannung ab.'], x: 'Darum transportiert man große Leistungen mit Höchstspannung.' },
  { q: 'Von 110 kV auf 380 kV: Um welchen Faktor sinken die Verluste ungefähr?', o: ['*Etwa um den Faktor 12 (3,45² ≈ 12)', 'Etwa um den Faktor 3,45', 'Gar nicht'], x: 'P_V = I² · R: Die Stromstärke sinkt um 3,45, die Verluste um 3,45².' },
], (w, ready) => {
  const VS = [[230, '230 V'], [10e3, '10 kV'], [110e3, '110 kV'], [380e3, '380 kV']], P = 100e6, R = 5; const seen = new Set(); let res = null, raf = 0, t = 0; const tick = clock();
  const c = cv(w, 560, 220), n = note(w), row = el(w, 'div', 'labRow2'), tab = el(w, 'div', 'gridTab'); let sel = 1;
  const chips = VS.map(([v, l], i) => btn(row, l, () => { sel = i; chips.forEach((b, k) => b.classList.toggle('on', k === i)); }, 'chip')); chips[1].classList.add('on');
  btn(row, '⚡ Strom schicken', () => {
    const U = VS[sel][0], I = P / U, PL = I * I * R; res = { U, I, PL, ok: PL < P * 0.5 }; seen.add(sel); t = 0;
    const fmtP = (x) => (x >= 1e9 ? `${(x / 1e9).toLocaleString('de-DE', { maximumFractionDigits: 0 })} GW` : x >= 1e6 ? `${(x / 1e6).toLocaleString('de-DE', { maximumFractionDigits: 2 })} MW` : `${(x / 1e3).toLocaleString('de-DE', { maximumFractionDigits: 0 })} kW`);
    const line = el(tab, 'div', null, `${VS[sel][1]}: I = ${Math.round(I).toLocaleString('de-DE')} A · Verlust I²·R = ${fmtP(PL)} ${res.ok ? `(${(PL / P * 100).toLocaleString('de-DE', { maximumFractionDigits: 2 })} %)` : '→ unmöglich'}`);
    line.className = res.ok ? 'good' : 'bad';
    say(n, res.ok ? (U >= 380e3 ? '✔ Kaum Verluste – die Leitung bleibt kühl. So macht man es.' : 'Es funktioniert, aber es geht noch einiges als Wärme verloren.') : 'BLACKOUT! Die Leitung würde mehr Leistung in Wärme umwandeln, als das Kraftwerk liefert – Seile glühen, Schutzschalter fallen. Genau das plant Dark Hour.', res.ok);
    if (seen.has(3) && seen.size >= 3 && [...seen].some((i) => i <= 1)) { setTimeout(() => { say(n, '✔ Fazit: Hohe Spannung → kleine Stromstärke → Verluste (∝ I²) winzig.', true); ready(); }, 600); }
  }, 'pb main');
  const frame = () => {
    const dt = tick(); t += dt;
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 220);
    c.fillStyle = '#6c757d'; c.fillRect(20, 110, 50, 60); c.fillRect(30, 80, 12, 30); c.fillStyle = '#fff'; c.font = '11px system-ui'; c.fillText('Kraftwerk', 18, 186);
    c.fillStyle = '#495057'; c.fillRect(85, 120, 30, 30); c.fillRect(445, 120, 30, 30); c.fillStyle = '#fff'; c.fillText('Trafo ↑', 80, 112); c.fillText('Trafo ↓', 440, 112);
    const heat = res ? Math.min(1, res.PL / P) : 0; const col = res ? `rgb(${120 + 135 * heat},${200 - 150 * heat},${255 - 230 * heat})` : '#adb5bd';
    for (let k = 0; k < 4; k++) { const x = 140 + k * 90; c.strokeStyle = '#ced4da'; c.beginPath(); c.moveTo(x, 170); c.lineTo(x, 70); c.moveTo(x - 14, 82); c.lineTo(x + 14, 82); c.stroke(); }
    c.strokeStyle = col; c.lineWidth = res && !res.ok ? 4 + Math.sin(t * 20) * 2 : 3; c.beginPath(); c.moveTo(115, 135); c.quadraticCurveTo(185, 110, 140, 82); for (let k = 0; k < 3; k++) { const x0 = 140 + k * 90; c.quadraticCurveTo(x0 + 45, 82 + 12 + heat * 30, x0 + 90, 82); } c.quadraticCurveTo(440, 110, 445, 135); c.stroke(); c.lineWidth = 1;
    const lit = res ? (res.ok ? 1 - res.PL / P : 0) : 0.0;
    for (let k = 0; k < 6; k++) { const x = 490 + (k % 3) * 22, hgt = 30 + (k * 17) % 40; c.fillStyle = '#343a40'; c.fillRect(x, 170 - hgt - (k > 2 ? 0 : 0), 18, hgt); for (let j = 0; j < hgt / 10 - 1; j++) { c.fillStyle = ((k * 37 + j * 61) % 100) / 100 < lit ? '#ffd23f' : '#222'; c.fillRect(x + 4, 175 - hgt + j * 10, 4, 4); c.fillRect(x + 10, 175 - hgt + j * 10, 4, 4); } }
    c.fillStyle = '#fff'; c.font = '11px system-ui'; c.fillText('Stadt (100 MW)', 486, 186);
    if (res) { c.font = 'bold 14px system-ui'; c.fillStyle = res.ok ? '#7CFF4F' : '#ff6b6b'; c.fillText(res.ok ? `Leitung: ${Math.round(heat * 100 * 100) / 100} % Verlust` : 'LEITUNG GLÜHT – BLACKOUT', 160, 30); }
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const PLANTS = [
  { n: 'Kohlekraftwerk', e: 0.40, ch: ['chemische Energie', 'Wärme', 'Bewegungsenergie', 'elektrische Energie'] },
  { n: 'Windkraftanlage', e: 0.45, ch: ['Bewegungsenergie', 'elektrische Energie'] },
  { n: 'Solarzelle', e: 0.20, ch: ['Strahlungsenergie (Licht)', 'elektrische Energie'] },
  { n: 'Wasserkraftwerk', e: 0.90, ch: ['Lageenergie', 'Bewegungsenergie', 'elektrische Energie'] },
  { n: 'Kernkraftwerk', e: 0.33, ch: ['Kernenergie', 'Wärme', 'Bewegungsenergie', 'elektrische Energie'] },
];
const lab_sankey = L('🖥️ Energielabor der Uni: Kraftwerke im Vergleich', 'Wähle ein Kraftwerk und tippe die Energieformen in der richtigen Reihenfolge an – von der Quelle bis zum Strom. Danach zeigt das Energieflussdiagramm, wie viel nutzbar ankommt. Untersuche mindestens drei Kraftwerke.', [
  { q: 'Welches der untersuchten Kraftwerke hat den höchsten Wirkungsgrad?', o: ['*Das Wasserkraftwerk (ca. 90 %)', 'Die Solarzelle (ca. 20 %)', 'Das Kohlekraftwerk (ca. 40 %)'], x: 'Wasserkraft braucht keinen Umweg über Wärme – Wärmekraftwerke verlieren viel Energie als Abwärme.' },
  { q: 'Warum haben Kohle- und Kernkraftwerke so viel Abwärme?', o: ['*Sie gehen den Umweg über Wärme und Dampf – ein großer Teil der Wärme kann physikalisch nicht in Bewegung umgewandelt werden.', 'Weil sie schlecht gebaut sind.', 'Weil der Generator heiß läuft.'], x: 'Darum stehen sie an Flüssen oder haben Kühltürme – oder sie nutzen die Wärme zum Heizen (Kraft-Wärme-Kopplung).' },
], (w, ready) => {
  const FORMS = ['chemische Energie', 'Wärme', 'Bewegungsenergie', 'elektrische Energie', 'Strahlungsenergie (Licht)', 'Lageenergie', 'Kernenergie'];
  let pl = 0, chain = []; const done = new Set(); const c = cv(w, 560, 220), r1 = el(w, 'div', 'labRow2'), chEl = el(w, 'p', 'msg'), r2 = el(w, 'div', 'labRow2'), n = note(w);
  const pc = PLANTS.map((p, i) => btn(r1, p.n, () => { pl = i; chain = []; pc.forEach((b, k) => b.classList.toggle('on', k === i)); upd(); draw(); }, 'chip')); pc[0].classList.add('on');
  const upd = () => { chEl.textContent = `Kette ${PLANTS[pl].n}: ${chain.length ? chain.join(' → ') : '(tippe die erste Energieform)'}`; };
  for (const f of shuffle(FORMS)) btn(r2, f, () => {
    const P2 = PLANTS[pl]; if (done.has(pl)) return say(n, 'Schon untersucht – wähle ein anderes Kraftwerk.');
    if (P2.ch[chain.length] !== f) return say(n, `✘ ${f} passt hier nicht. ${chain.length === 0 ? 'Womit fängt es im ' + P2.n + ' an?' : `Was folgt auf ${chain[chain.length - 1]}?`}`, false);
    chain.push(f); upd();
    if (chain.length === P2.ch.length) { done.add(pl); draw(); say(n, `✔ ${P2.n}: Wirkungsgrad ca. ${Math.round(P2.e * 100)} % – ${Math.round((1 - P2.e) * 100)} % werden zu Abwärme bzw. nicht nutzbarer Energie.${done.size < 3 ? ` (Noch ${3 - done.size} Kraftwerk${3 - done.size > 1 ? 'e' : ''})` : ''}`, true); if (done.size === 3) ready(); }
  }, 'chip');
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 220); const P2 = PLANTS[pl];
    if (!done.has(pl)) { c.fillStyle = '#9ab'; c.font = '14px system-ui'; c.fillText('Das Energieflussdiagramm erscheint, sobald die Kette stimmt.', 60, 110); return; }
    const H = 120, y0 = 30, e = P2.e, xs = 200;
    c.fillStyle = '#ff9f1c'; c.fillRect(20, y0, xs - 20, H);
    c.fillStyle = '#4cc9f0'; c.fillRect(xs, y0, 340, H * e);
    c.fillStyle = '#ff6b6b99'; c.beginPath(); c.moveTo(xs, y0 + H * e); c.quadraticCurveTo(xs + 60, y0 + H * e, xs + 80, y0 + H + 40); c.lineTo(xs + 80 + H * (1 - e), y0 + H + 40); c.quadraticCurveTo(xs + 60 + H * (1 - e), y0 + H, xs, y0 + H); c.fill();
    c.fillStyle = '#fff'; c.font = 'bold 13px system-ui'; c.fillText('100 % zugeführt', 30, y0 + 20); c.fillText(`${Math.round(e * 100)} % elektrisch`, xs + 200, y0 + Math.max(16, H * e / 2 + 5));
    c.fillText(`${Math.round((1 - e) * 100)} % Abwärme / Verluste`, xs + 110 + H * (1 - e), y0 + H + 34); c.font = '12px system-ui'; c.fillStyle = '#9ab'; c.fillText(P2.n, 30, 212);
  };
  upd(); draw();
});


// =============== Hilfen für die neuen Akten ===============
function checks(w, n, CH, doneMsg, ready) {
  const list = el(w, 'div', 'chkList'), got = {};
  const items = CH.map(([k, t]) => [k, el(list, 'div', 'chk', '⬜ ' + t), t]);
  return (k) => {
    if (got[k]) return; got[k] = true; const it = items.find((x) => x[0] === k); if (!it) return;
    it[1].textContent = '✅ ' + it[2]; it[1].classList.add('ok');
    if (CH.every(([kk]) => got[kk])) { say(n, doneMsg, true); ready(); }
  };
}
const de = (x, d = 1) => x.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
const chipRow = (p, label, arr, fn, sel = 0) => { const r = el(p, 'div', 'labRow2'); if (label) el(r, 'b', null, label); const bs = arr.map(([t, v], i) => btn(r, t, () => { fn(v, i); bs.forEach((b, k) => b.classList.toggle('on', k === i)); }, 'chip')); if (sel != null && bs[sel]) bs[sel].classList.add('on'); return bs; };

// =============== BEWEGUNG & KRAFT ===============
const lab_speed = L('🖥️ Verkehrszentrale: Lichtschranken-Messung', 'Zwei Lichtschranken stehen 20 m auseinander (Tempo 50). Lass die drei Rennwagen der Nacht durchfahren, lies die Zeit ab und berechne die Geschwindigkeit. Unten entsteht das s-t-Diagramm.', [
  { q: 'Welches Auto hat im s-t-Diagramm die steilste Gerade?', o: ['*Das schnellste Auto (Auto 3)', 'Das langsamste Auto', 'Alle sind gleich steil'], x: 'Die Steigung im s-t-Diagramm ist die Geschwindigkeit: viel Weg in wenig Zeit.' },
  { q: 'Ein Auto braucht für die 20 m genau 1 Sekunde. Wie schnell ist es?', o: ['*72 km/h', '20 km/h', '36 km/h'], x: '20 m/s · 3,6 = 72 km/h.' },
], (w, ready) => {
  const CARS = [{ n: 'Auto 1', t: 1.2, col: '#4cc9f0', opt: ['60 km/h', '16,7 km/h', '24 km/h'] }, { n: 'Auto 2', t: 1.6, col: '#ffd23f', opt: ['45 km/h', '12,5 km/h', '32 km/h'] }, { n: 'Auto 3', t: 0.9, col: '#ff6b6b', opt: ['80 km/h', '22,2 km/h', '18 km/h'] }];
  const c = cv(w, 560, 150), n = note(w), row = el(w, 'div', 'labRow2'), qrow = el(w, 'div', 'labRow2'), c2 = cv(w, 560, 170);
  let cur = -1, x = -60, tm = 0, run = false, raf = 0; const done = []; let lt = 0; const tick = () => { const t2 = performance.now(), d = lt ? Math.min(0.25, (t2 - lt) / 1000) : 0.016; lt = t2; return d; };
  const pick = (i) => {
    if (run) return; cur = i; x = 120; tm = 0; run = true; qrow.innerHTML = ''; say(n, `${CARS[i].n} fährt durch …`);
  };
  CARS.forEach((car, i) => btn(row, `▶ ${car.n} durchfahren lassen`, () => pick(i), 'chip'));
  const ask = (i) => {
    const car = CARS[i]; qrow.innerHTML = ''; el(qrow, 'b', null, `t = ${de(car.t, 2)} s → v = ?`);
    shuffle(car.opt.map((o, k) => [o, k])).forEach(([o, k]) => btn(qrow, o, () => {
      if (k) return say(n, `✘ Noch mal: v = s : t = 20 m : ${de(car.t, 2)} s = ${de(20 / car.t, 1)} m/s – und dann mal 3,6.`, false);
      if (!done.includes(i)) done.push(i); qrow.innerHTML = '';
      const v = 20 / car.t * 3.6;
      say(n, `✔ ${car.n}: ${de(20 / car.t, 1)} m/s = ${Math.round(v)} km/h – ${v > 50 ? 'ZU SCHNELL in der 50er-Zone!' : 'erlaubt.'}`, v <= 50);
      drawPlot();
      if (done.length === 3) setTimeout(() => { say(n, '✔ Auswertung fertig: Auto 1 (60 km/h) und Auto 3 (80 km/h) waren zu schnell. Im Diagramm sind ihre Geraden am steilsten.', true); ready(); }, 900);
    }, 'chip'));
  };
  const drawPlot = () => plot(c2, 560, 170, done.map((i) => ({ pts: [[0, 0], [CARS[i].t, 20]], col: CARS[i].col, name: `${CARS[i].n}: ${Math.round(20 / CARS[i].t * 3.6)} km/h`, dots: true })), 2, 22, 't in s', 's in m');
  drawPlot();
  const frame = () => {
    const dt = tick();
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 150); c.fillStyle = '#343a40'; c.fillRect(0, 70, 560, 50);
    c.strokeStyle = '#ffd23f'; c.setLineDash([14, 10]); c.beginPath(); c.moveTo(0, 95); c.lineTo(560, 95); c.stroke(); c.setLineDash([]);
    for (const bx of [180, 380]) { c.fillStyle = '#adb5bd'; c.fillRect(bx - 3, 50, 6, 20); c.fillRect(bx - 3, 120, 6, 20); c.strokeStyle = 'rgba(255,60,60,.7)'; c.beginPath(); c.moveTo(bx, 70); c.lineTo(bx, 120); c.stroke(); }
    c.fillStyle = '#fff'; c.font = '12px system-ui'; c.textAlign = 'center'; c.fillText('Schranke 1', 180, 44); c.fillText('Schranke 2', 380, 44); c.fillText('← 20 m →', 280, 140);
    if (run) {
      const car = CARS[cur], v = 200 / car.t; x += v * dt;
      if (x >= 180 && x - v * dt < 180) tm = 0; if (x >= 180 && x < 380) tm += dt;
      if (x > 470) { run = false; tm = car.t; ask(cur); }
      c.fillStyle = car.col; c.fillRect(x - 40, 80, 40, 18); c.fillStyle = '#111'; c.fillRect(x - 12, 82, 9, 14);
    }
    if (cur >= 0) { c.fillStyle = '#7CFF4F'; c.font = 'bold 20px ui-monospace, monospace'; c.fillText(`⏱ ${de(run && x < 180 ? 0 : Math.min(tm, CARS[cur].t), 2)} s`, 280, 28); }
    c.textAlign = 'left'; raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_brake = L('🖥️ Gutachter-Simulator: Anhalteweg', 'Ein Ball rollt 40 m vor dem Auto auf die Straße. Stell Geschwindigkeit, Fahrer und Straße ein und starte den Bremstest. Orange = Reaktionsweg (ungebremst), rot = Bremsweg. Arbeite die Liste ab.', [
  { q: 'Bei 50 km/h war der Bremsweg rund 12 m. Wie lang ist er bei 100 km/h auf derselben Straße?', o: ['*Etwa 48 m – viermal so lang', 'Etwa 24 m – doppelt so lang', 'Etwa 12 m'], x: 's_B = v² : (2a). Doppelte Geschwindigkeit → vierfacher Bremsweg.' },
  { q: 'Was hat das Handy am Steuer im Simulator verändert?', o: ['*Nur den Reaktionsweg – er hat sich verdoppelt.', 'Nur den Bremsweg.', 'Gar nichts.'], x: 'Die Bremsen sind dieselben – aber das Auto fährt doppelt so lange ungebremst.' },
], (w, ready) => {
  let V = 50, TR = 1.0, A = 8, sim = null, raf = 0; const tick = clock();
  chipRow(w, 'Tempo:', [['30 km/h', 30], ['50 km/h', 50], ['70 km/h', 70], ['100 km/h', 100]], (v) => { V = v; }, 1);
  chipRow(w, 'Fahrer:', [['konzentriert (1 s)', 1.0], ['Alkohol (1,5 s)', 1.5], ['Handy (2 s)', 2.0]], (v) => { TR = v; }, 0);
  chipRow(w, 'Straße:', [['trocken (a = 8 m/s²)', 8], ['nass (a = 5 m/s²)', 5]], (v) => { A = v; }, 0);
  const c = cv(w, 560, 150), n = note(w), b = el(w, 'div', 'labRow2'), tab = el(w, 'div', 'gridTab');
  const tickOff = checks(w, n, [['a', '50 km/h, konzentriert'], ['b', '100 km/h, konzentriert (gleiche Straße) – vergleiche den Bremsweg'], ['c', 'Mit Handy am Steuer'], ['d', 'Nasse Straße']], '✔ Alles getestet: Reaktionsweg ∝ v, Bremsweg ∝ v². Handy verlängert den Reaktionsweg, Nässe den Bremsweg.', ready);
  const res = {};
  btn(b, '🚗 Bremstest starten', () => {
    const v = V / 3.6, sR = v * TR, sB = v * v / (2 * A), tot = sR + sB, ok = tot < 40;
    sim = { v, sR, sB, s: 0, t: 0, done: false, ok };
    const line = el(tab, 'div', null, `${V} km/h · Reaktion ${de(TR, 1)} s · a = ${A}: Reaktionsweg ${de(sR)} m + Bremsweg ${de(sB)} m = ${de(tot)} m → ${ok ? 'stoppt vor dem Ball ✔' : 'erreicht den Ball ✘'}`); line.className = ok ? 'good' : 'bad';
    res[`${V}|${TR}|${A}`] = sB;
    if (V === 50 && TR === 1) tickOff('a');
    if (V === 100 && TR === 1 && res[`50|1|${A}`]) tickOff('b');
    if (TR === 2) tickOff('c'); if (A === 5) tickOff('d');
    say(n, ok ? `Gestoppt nach ${de(tot)} m.` : `Zu spät! Das Auto braucht ${de(tot)} m.`, ok);
  }, 'pb main');
  const X = (m) => 30 + m * 5.6;
  const frame = () => {
    const dt = tick();
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 150); c.fillStyle = '#343a40'; c.fillRect(0, 60, 560, 50);
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; for (let m = 0; m <= 90; m += 10) { c.fillRect(X(m), 112, 1, 6); c.fillText(`${m} m`, X(m) - 8, 130); }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(X(40), 85, 7, 0, 7); c.fill(); c.fillStyle = '#e63946'; c.fillRect(X(40) - 1, 78, 2, 14);
    if (sim) {
      if (!sim.done) { sim.t += dt; const { v, sR } = sim; const tR = sR / v; if (sim.t < tR) sim.s = v * sim.t; else { const tb = sim.t - tR, tst = v / (sim.sB > 0 ? v * v / (2 * sim.sB) : 1); sim.s = tb >= tst ? sR + sim.sB : sR + v * tb - 0.5 * (v * v / (2 * sim.sB)) * tb * tb; if (tb >= tst) sim.done = true; } }
      c.fillStyle = 'rgba(255,159,28,.8)'; c.fillRect(X(0), 64, (Math.min(sim.s, sim.sR)) * 5.6, 6);
      if (sim.s > sim.sR) { c.fillStyle = 'rgba(230,57,70,.9)'; c.fillRect(X(sim.sR), 64, (sim.s - sim.sR) * 5.6, 6); }
      c.fillStyle = '#4cc9f0'; c.fillRect(X(sim.s) - 30, 76, 30, 16); c.fillStyle = '#111'; c.fillRect(X(sim.s) - 10, 78, 7, 12);
      if (sim.done) { c.fillStyle = sim.ok ? '#7CFF4F' : '#ff6b6b'; c.font = 'bold 14px system-ui'; c.fillText(sim.ok ? 'STOPP ✔' : 'BALL ERWISCHT ✘', 200, 30); }
    } else { c.fillStyle = '#4cc9f0'; c.fillRect(X(0) - 30, 76, 30, 16); }
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_crash = L('🧪 Crashtest-Halle: Schlitten mit Dummy', 'Der Dummy wiegt 75 kg. Wähle Tempo, Gurt und Fahrzeugfront und fahr gegen die Wand. Der Rechner zeigt Verzögerung a und Kraft F = m · a auf den Dummy. Arbeite die Liste ab.', [
  { q: 'Warum ist die Kraft ohne Gurt so riesig?', o: ['*Der Körper fliegt ungebremst weiter und wird erst am Lenkrad auf wenigen Zentimetern gestoppt – a und F = m · a werden riesig.', 'Weil der Dummy ohne Gurt schwerer ist.', 'Weil das Auto ohne Gurt schneller fährt.'], x: 'Gleiche Geschwindigkeitsänderung, aber viel kürzerer Weg → viel größere Verzögerung.' },
  { q: 'Die Knautschzone verdoppelt den Verzögerungsweg. Was passiert mit der Kraft (gleiche Geschwindigkeit)?', o: ['*Sie halbiert sich.', 'Sie verdoppelt sich.', 'Sie bleibt gleich.'], x: 'a = v² : (2s): doppelter Weg → halbe Verzögerung → halbe Kraft.' },
], (w, ready) => {
  let V = 50, belt = true, front = 0.6, sim = null, raf = 0; const tick = clock();
  chipRow(w, 'Tempo:', [['30 km/h', 30], ['50 km/h', 50]], (v) => { V = v; }, 1);
  chipRow(w, 'Gurt:', [['angelegt', true], ['nicht angelegt', false]], (v) => { belt = v; }, 0);
  chipRow(w, 'Front:', [['Knautschzone (60 cm)', 0.6], ['Stahlträger (20 cm)', 0.2]], (v) => { front = v; }, 0);
  const c = cv(w, 560, 170), n = note(w), b = el(w, 'div', 'labRow2'), tab = el(w, 'div', 'gridTab');
  const tickOff = checks(w, n, [['nb', 'Ohne Gurt'], ['kz', 'Mit Gurt und Knautschzone'], ['st', 'Mit Gurt und Stahlträger (Silver-Star-Umbau)']], '✔ Fazit: Gurt und Knautschzone verlängern den Bremsweg des Körpers – die Kraft sinkt drastisch.', ready);
  btn(b, '💥 Crash!', () => {
    const v = V / 3.6, d = belt ? front + 0.3 : 0.05, a = v * v / (2 * d), F = 75 * a, g = a / 9.81;
    sim = { t: 0, v, front, belt, F, g };
    const line = el(tab, 'div', null, `${V} km/h · ${belt ? 'Gurt' : 'ohne Gurt'} · ${front > 0.3 ? 'Knautschzone' : 'Stahlträger'}: Weg ${de(d, 2)} m → a = ${Math.round(a)} m/s² (${Math.round(g)}-fache Erdbeschleunigung), F = ${de(F / 1000)} kN`);
    line.className = g > 60 ? 'bad' : g > 25 ? '' : 'good';
    if (!belt) tickOff('nb'); else if (front > 0.3) tickOff('kz'); else tickOff('st');
    say(n, g > 60 ? `Lebensgefährlich: ${Math.round(g)} g! (Crashtests werten schon rund 60 g an der Brust als kritisch.)` : `${Math.round(g)} g – ${g > 25 ? 'schwere Belastung.' : 'gut überlebbar.'}`, g <= 25);
  }, 'pb main');
  const frame = () => {
    const dt = tick();
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 170); c.fillStyle = '#6c757d'; c.fillRect(500, 30, 30, 120); c.fillStyle = '#495057'; c.fillRect(0, 130, 560, 20);
    let carX = 120, crush = 0, dx = 0;
    if (sim) {
      sim.t += dt; const run = Math.min(1, sim.t / 0.8); carX = 120 + run * 380;
      if (run >= 1) { const k = Math.min(1, (sim.t - 0.8) / 0.25); crush = k * sim.front * 60; dx = sim.belt ? k * 14 : k * 46; }
    }
    const L0 = 120; c.fillStyle = '#adb5bd'; c.fillRect(carX - L0 + crush * 0, 80, L0 - crush, 45); c.fillStyle = '#ced4da'; c.fillRect(carX - L0 + 25, 58, 60, 24);
    c.fillStyle = crush ? '#e63946' : '#adb5bd'; c.fillRect(carX - crush - 2, 82, 2, 40);
    const px = carX - 70 + dx; c.fillStyle = '#ffd23f'; c.fillRect(px, 80, 16, 28); c.beginPath(); c.arc(px + 8, 72, 8, 0, 7); c.fill();
    if (sim && sim.belt) { c.strokeStyle = '#111'; c.lineWidth = 3; c.beginPath(); c.moveTo(px - 2, 80); c.lineTo(px + 16, 104); c.stroke(); c.lineWidth = 1; }
    if (sim && sim.t > 1.05) { c.fillStyle = sim.g > 60 ? '#ff6b6b' : '#7CFF4F'; c.font = 'bold 16px system-ui'; c.fillText(`F = ${de(sim.F / 1000)} kN  (${Math.round(sim.g)} g)`, 20, 24); }
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_float = L('🧪 Hafenlabor: Schwimmen und Sinken', 'Teil 1: Wirf die Proben ins Wasserbecken und vergleiche ihre Dichte mit Wasser (1 g/cm³). Teil 2: Belade das Modellboot (Rumpf 4 m³, Boot 1100 kg) mit 320-kg-Kisten im Meerwasser (1,025 g/cm³) – bis es sinkt.', [
  { q: 'Eis (0,92 g/cm³) schwimmt. Welcher Anteil ragt ungefähr aus dem Wasser?', o: ['*Etwa 8 %', 'Etwa 50 %', 'Etwa 92 %'], x: 'Eingetaucht ist der Anteil ρ_Eis : ρ_Wasser = 92 % – nur 8 % schauen heraus. Daher „die Spitze des Eisbergs“.' },
  { q: 'Warum ließ die 10. Kiste das Boot sinken?', o: ['*Die Gewichtskraft wurde größer als die größtmögliche Auftriebskraft des ganz eingetauchten Rumpfs.', 'Weil Kisten immer sinken.', 'Weil das Wasser zu warm war.'], x: 'Maximaler Auftrieb: 1025 kg/m³ · 4 m³ · g ≈ 41 kN. Boot + 10 Kisten = 4300 kg → 43 kN.' },
], (w, ready) => {
  const OBJ = [['Holz', 0.6, '#b08968'], ['Eis', 0.92, '#caf0f8'], ['Aluminium', 2.7, '#adb5bd'], ['Styropor', 0.03, '#ffffff'], ['Blei', 11.3, '#495057'], ['Schmuggelkiste', 1.1, '#8d6e63']];
  const c = cv(w, 560, 190), n = note(w), r1 = el(w, 'div', 'labRow2'), r2 = el(w, 'div', 'labRow2'), tab = el(w, 'div', 'gridTab');
  const tickOff = checks(w, n, [['d', 'Mindestens 5 Proben ins Becken werfen'], ['s', 'Das Boot so beladen, dass es sinkt']], '✔ Ein Körper schwimmt, solange er so viel Wasser verdrängen kann, wie er selbst wiegt.', ready);
  const tried = new Set(); let drop = null, crates = 0, sunk = 0, raf = 0; const tick = clock();
  OBJ.forEach(([name, rho, col]) => btn(r1, `${name} (${de(rho, rho < 1 ? 2 : 1)})`, () => {
    drop = { name, rho, col, y: 10 }; tried.add(name);
    const line = el(tab, 'div', null, rho < 1 ? `${name}: ρ = ${de(rho, 2)} g/cm³ < 1 → schwimmt, ${Math.round(rho * 100)} % unter Wasser` : `${name}: ρ = ${de(rho, 1)} g/cm³ > 1 → sinkt`); line.className = rho < 1 ? 'good' : '';
    if (tried.size >= 5) tickOff('d');
  }, 'chip'));
  const status = () => { const m = 1100 + crates * 320, V = m / 1025; return { m, V, frac: V / 4, FG: m * 9.81, FA: Math.min(V, 4) * 1025 * 9.81 }; };
  btn(r2, '➕ Kiste laden', () => { if (sunk) return; crates++; const s = status(); if (s.V > 4) { sunk = 0.01; say(n, `✘ ${crates} Kisten: F_G = ${de(s.FG / 1000)} kN > maximaler Auftrieb ${de(4 * 1025 * 9.81 / 1000)} kN – das Boot sinkt!`, false); tickOff('s'); } else say(n, `${crates} Kisten: Das Boot taucht ein, bis F_A = F_G = ${de(s.FG / 1000)} kN. Eingetaucht: ${Math.round(s.frac * 100)} % des Rumpfs.`); }, 'chip');
  btn(r2, '➖ Kiste abladen', () => { if (sunk) return; crates = Math.max(0, crates - 1); say(n, `${crates} Kisten an Bord.`); }, 'chip');
  btn(r2, '🔄 Boot bergen', () => { crates = 0; sunk = 0; say(n, 'Boot geborgen und leer.'); }, 'chip');
  const frame = () => {
    const dt = tick();
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 190);
    // Becken
    c.fillStyle = 'rgba(72,149,239,.55)'; c.fillRect(20, 70, 170, 110); c.strokeStyle = '#fff'; c.strokeRect(20, 30, 170, 150);
    if (drop) { const S = 30, tgt = drop.rho < 1 ? 70 - S + drop.rho * S : 180 - S; drop.y += (tgt - drop.y) * Math.min(1, dt * 4); c.fillStyle = drop.col; c.fillRect(90, drop.y, S, S); c.fillStyle = '#fff'; c.font = '11px system-ui'; c.fillText(drop.name, 24, 24); }
    // Meer mit Boot
    c.fillStyle = 'rgba(0,119,182,.7)'; c.fillRect(220, 110, 330, 70);
    const s = status(); if (sunk) sunk = Math.min(1, sunk + dt * 0.5);
    const draft = sunk ? 1 + sunk * 1.5 : Math.min(1, s.frac), hy = 110 - 40 + draft * 40;
    c.fillStyle = '#e9ecef'; c.beginPath(); c.moveTo(270, hy); c.lineTo(500, hy); c.lineTo(480, hy + 40); c.lineTo(290, hy + 40); c.closePath(); c.fill();
    c.strokeStyle = '#e63946'; c.beginPath(); c.moveTo(285, hy + 6); c.lineTo(495, hy + 6); c.stroke();
    for (let k = 0; k < crates; k++) { c.fillStyle = '#8d6e63'; c.fillRect(285 + (k % 5) * 40, hy - 22 - Math.floor(k / 5) * 22, 34, 20); }
    c.fillStyle = 'rgba(0,119,182,.45)'; c.fillRect(220, 110, 330, 70);
    c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText(`F_G = ${de(s.FG / 1000)} kN   F_A,max = ${de(4 * 1025 * 9.81 / 1000)} kN`, 230, 24); c.fillText(`Kisten: ${crates}  ·  verdrängt: ${de(Math.min(s.V, 4), 2)} m³ von 4 m³`, 230, 42);
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

// =============== STROMKREISE ===============
const lab_circuit = L('🔧 Elektrowerkstatt: Leitertest und Alarmkreis', 'Teil 1: Steck die Materialien aus dem Verteilerkasten in die Lücke des Stromkreises. Leuchtet die Lampe? Teil 2: Teste den Alarmkreis mit Fensterkontakt – ohne und mit der Alufolie der Maulwürfe.', [
  { q: 'Warum blieb die Alarmanlage mit der Alufolie stumm?', o: ['*Die Folie ist ein Leiter und hielt den Stromkreis geschlossen, obwohl das Fenster offen war.', 'Alufolie schirmt die Sirene ab.', 'Die Folie hat die Batterie entladen.'], x: 'Ruhestrom-Anlagen melden nur eine Unterbrechung – eine leitende Brücke verhindert sie.' },
  { q: 'Salzwasser leitet, destilliertes Wasser kaum. Warum?', o: ['*Im Salzwasser gibt es frei bewegliche Ionen, die Ladung transportieren.', 'Salz ist ein Metall.', 'Destilliertes Wasser ist zu kalt.'], x: 'Strom braucht bewegliche Ladungsträger: Elektronen in Metallen, Ionen in Lösungen.' },
], (w, ready) => {
  const MAT = [['Kupferdraht', 1, '#e07a5f'], ['Eisennagel', 0.9, '#8d99ae'], ['Alufolie', 1, '#ced4da'], ['Bleistiftmine', 0.6, '#343a40'], ['Holzstab', 0, '#b08968'], ['Kunststofflineal', 0, '#4cc9f0'], ['Glasstab', 0, '#caf0f8'], ['Salzwasser', 0.35, '#90e0ef']];
  const c = cv(w, 560, 180), n = note(w), r1 = el(w, 'div', 'labRow2'), r2 = el(w, 'div', 'labRow2'), tab = el(w, 'div', 'gridTab');
  const tickOff = checks(w, n, [['m', 'Mindestens 6 Materialien testen'], ['a', 'Alarmkreis: Fenster öffnen (ohne Folie)'], ['f', 'Alarmkreis: Fenster öffnen mit Alufolie-Brücke']], '✔ Durchschaut: Die Folie hat den Fensterkontakt überbrückt – der Kreis blieb zu, die Anlage stumm.', ready);
  let mode = 'mat', sel = null, win = false, foil = false, raf = 0, t = 0; const tested = new Set(); const tick = clock();
  MAT.forEach(([name, g, col]) => btn(r1, name, () => {
    mode = 'mat'; sel = { name, g, col }; if (!tested.has(name)) { tested.add(name); const d = el(tab, 'div', null, `${name}: ${g ? (g > 0.5 ? 'Leiter – Lampe hell' : 'leitet – Lampe schwach') : 'Isolator – Lampe aus'}`); d.className = g ? 'good' : ''; }
    if (tested.size >= 6) tickOff('m');
  }, 'chip'));
  const bw = btn(r2, '🪟 Fenster öffnen', () => { mode = 'alarm'; win = !win; bw.textContent = win ? '🪟 Fenster schließen' : '🪟 Fenster öffnen'; check(); }, 'chip');
  const bf = btn(r2, '🧻 Alufolie-Brücke anbringen', () => { mode = 'alarm'; foil = !foil; bf.classList.toggle('on', foil); bf.textContent = foil ? '🧻 Alufolie entfernen' : '🧻 Alufolie-Brücke anbringen'; check(); }, 'chip');
  const check = () => { const closed = !win || foil; if (win && !foil) { tickOff('a'); say(n, 'ALARM! Fenster offen → Kreis unterbrochen → kein Ruhestrom → Sirene.', true); } else if (win && foil) { tickOff('f'); say(n, 'Stille … Das Fenster ist offen, aber die Folie leitet – der Kreis bleibt geschlossen.', false); } else say(n, closed ? 'Fenster zu: Ruhestrom fließt, alles ruhig.' : ''); };
  const wire = (pts, on) => { c.strokeStyle = on ? '#ffd23f' : '#adb5bd'; c.lineWidth = 3; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.lineWidth = 1; };
  const frame = () => {
    t += tick(); c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 180); c.font = '12px system-ui'; c.fillStyle = '#fff';
    if (mode === 'mat') {
      const g = sel ? sel.g : 0; wire([[240, 40], [80, 40], [80, 150], [230, 150]], g > 0); wire([[330, 150], [480, 150], [480, 40], [320, 40]], g > 0);
      c.fillStyle = '#e63946'; c.fillRect(70, 80, 20, 40); c.fillStyle = '#fff'; c.fillText('Batterie', 20, 100);
      c.fillStyle = `rgba(255,220,80,${g})`; c.beginPath(); c.arc(280, 40, 18, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.stroke(); c.fillText('Lampe', 262, 74);
      if (sel) { c.fillStyle = sel.col; c.fillRect(230, 143, 100, 14); c.fillStyle = '#fff'; c.fillText(sel.name, 240, 175); } else c.fillText('← Lücke: Material wählen →', 200, 175);
    } else {
      const closed = !win || foil; wire([[60, 50], [500, 50], [500, 140], [340, 140]], closed); wire([[260, 140], [60, 140], [60, 50]], closed);
      c.fillStyle = '#fff'; c.fillText('Ruhestromkreis', 20, 30); c.fillText('Fensterkontakt', 255, 170);
      c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(260, 140); c.lineTo(win ? 300 : 340, win ? 110 : 140); c.stroke(); c.lineWidth = 1;
      if (foil) { c.fillStyle = '#ced4da'; c.fillRect(256, 136, 88, 8); }
      const alarm = win && !foil; c.fillStyle = alarm && Math.sin(t * 12) > 0 ? '#ff3b30' : '#495057'; c.beginPath(); c.arc(440, 95, 20, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillText(alarm ? 'ALARM!' : 'Sirene', 418, 130);
    }
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_ohm = L('🔌 Prüflabor: U-I-Kennlinien', 'Stell eine Spannung ein und miss die Stromstärke. Nimm für den Konstantandraht und für eine Glühlampe je mindestens 4 Messpunkte auf. Die Tabelle rechnet R = U : I aus.', [
  { q: 'Wie veränderte sich R = U : I bei der Glühlampe mit steigender Spannung?', o: ['*Er stieg, weil der Glühdraht heißer wurde.', 'Er blieb konstant.', 'Er sank.'], x: 'Metalle leiten heiß schlechter. Darum ist die Lampen-Kennlinie gekrümmt.' },
  { q: 'Beim Draht wurden bei 6 V genau 0,3 A gemessen. Wie groß ist sein Widerstand?', o: ['*20 Ω', '1,8 Ω', '0,05 Ω'], x: 'R = U : I = 6 V : 0,3 A = 20 Ω – bei jeder Spannung gleich: ohmsches Verhalten.' },
], (w, ready) => {
  const PART = { draht: { n: 'Konstantandraht', col: '#4cc9f0', I: (U) => U / 20 }, lampe: { n: 'Glühlampe', col: '#ffd23f', I: (U) => (U ? 0.5 * Math.pow(U / 12, 0.55) : 0) } };
  let part = 'draht', U = 2; const pts = { draht: [], lampe: [] };
  const c = cv(w, 560, 190), n = note(w); chipRow(w, 'Bauteil:', [['Konstantandraht', 'draht'], ['Glühlampe', 'lampe']], (v) => { part = v; show(); }, 0);
  const r = el(w, 'div', 'labRow2'), meter = el(w, 'b', null, ''), tab = el(w, 'div', 'gridTab'); r.appendChild(meter);
  const tickOff = checks(w, n, [['d', 'Draht: 4 Messpunkte'], ['l', 'Glühlampe: 4 Messpunkte']], '✔ Draht: Gerade durch den Ursprung, R konstant 20 Ω (ohmsch). Lampe: gekrümmte Kurve, R steigt mit der Temperatur.', ready);
  btn(r, 'U −', () => { U = Math.max(0, U - 2); show(); }, 'chip'); btn(r, 'U +', () => { U = Math.min(12, U + 2); show(); }, 'chip');
  btn(r, '📏 Messen', () => {
    const I = PART[part].I(U); if (!U) return say(n, 'Bei 0 V fließt kein Strom – stell eine Spannung ein.');
    if (!pts[part].some(([u]) => u === U)) { pts[part].push([U, I]); pts[part].sort((a, b) => a[0] - b[0]); el(tab, 'div', null, `${PART[part].n}: U = ${U} V, I = ${de(I, 3)} A → R = ${de(U / I, 1)} Ω`); }
    if (pts.draht.length >= 4) tickOff('d'); if (pts.lampe.length >= 4) tickOff('l'); show();
  }, 'pb main');
  const show = () => {
    meter.textContent = `${PART[part].n}: U = ${U} V · I = ${de(PART[part].I(U), 3)} A`;
    plot(c, 560, 190, Object.keys(pts).filter((k) => pts[k].length).map((k) => ({ pts: [[0, 0], ...pts[k]], col: PART[k].col, name: PART[k].n, dots: true })), 12, 0.7, 'U in V', 'I in A');
  };
  show();
});

const lab_series = L('🔧 Großhandel: Das Schaltbrett', 'Drei gleiche 12-V-Lampen an einer 12-V-Batterie. Wechsle zwischen Reihen- und Parallelschaltung und dreh Lampen heraus (Lampe antippen). Messgeräte zeigen Gesamtstrom und Spannung an jeder Lampe.', [
  { q: 'In der Reihenschaltung lagen an jeder Lampe 4 V. Warum?', o: ['*Die 12 V der Batterie teilen sich auf drei gleiche Lampen auf.', 'Die Batterie war schwach.', 'Jede Lampe braucht nur 4 V.'], x: 'Reihe: U_ges = U₁ + U₂ + U₃.' },
  { q: 'Parallel mit drei Lampen flossen 1,5 A. Wie viel fließt mit zwei Lampen?', o: ['*1,0 A', '1,5 A', '0,75 A'], x: 'Jeder Zweig führt 0,5 A, die Teilströme addieren sich.' },
], (w, ready) => {
  let par = false; const on = [true, true, true]; let raf = 0;
  chipRow(w, 'Schaltung:', [['Reihenschaltung', false], ['Parallelschaltung', true]], (v) => { par = v; on.fill(true); }, 0);
  const c = cv(w, 560, 200), n = note(w);
  const tickOff = checks(w, n, [['r3', 'Reihe: alle 3 Lampen – Gesamtstrom ablesen'], ['r', 'Reihe: eine Lampe herausdrehen'], ['p3', 'Parallel: alle 3 Lampen – Gesamtstrom ablesen'], ['p', 'Parallel: eine Lampe herausdrehen']], '✔ Reihe: ein Weg, Spannung teilt sich, eine Lücke → alles aus. Parallel: volle Spannung an jeder Lampe, Ströme addieren sich, jede Lampe unabhängig.', ready);
  const calc = () => {
    const k = on.filter(Boolean).length, R = 24;
    if (!par) { const I = k === 3 ? 12 / (3 * R) : 0; return { I, U: on.map((o) => (I ? I * R : 0)) }; }
    return { I: k * 0.5, U: on.map((o) => (o ? 12 : 0)) };
  };
  const pos = (i) => (par ? [200 + i * 110, 110] : [170 + i * 110, 40]);
  c.canvas.onpointerdown = (e) => { const [x, y] = rel(c, e, 560, 200); for (let i = 0; i < 3; i++) { const [px, py] = pos(i); if (Math.hypot(x - px, y - py) < 26) { on[i] = !on[i]; const k = on.filter(Boolean).length; if (k < 3) tickOff(par ? 'p' : 'r'); say(n, k < 3 ? (par ? 'Die anderen Lampen leuchten weiter – eigene Stromwege!' : 'Alle dunkel! Der einzige Stromweg ist unterbrochen.') : 'Alle Lampen wieder drin.', par ? true : false); } } };
  const frame = () => {
    const { I, U } = calc(); if (on.every(Boolean) && I > 0) tickOff(par ? 'p3' : 'r3');
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200); c.strokeStyle = I ? '#ffd23f' : '#adb5bd'; c.lineWidth = 3; c.beginPath();
    if (!par) { c.moveTo(60, 160); c.lineTo(60, 40); c.lineTo(500, 40); c.lineTo(500, 160); c.lineTo(60, 160); }
    else { c.moveTo(60, 160); c.lineTo(60, 60); c.lineTo(420, 60); c.moveTo(60, 160); c.lineTo(420, 160); for (let i = 0; i < 3; i++) { const [px] = pos(i); c.moveTo(px, 60); c.lineTo(px, 160); } }
    c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#e63946'; c.fillRect(48, 90, 24, 40); c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText('12 V', 14, 115);
    for (let i = 0; i < 3; i++) {
      const [px, py] = pos(i), P = U[i] * U[i] / 24, br = Math.min(1, P / 6);
      c.fillStyle = '#0d1b2a'; c.beginPath(); c.arc(px, py, 20, 0, 7); c.fill();
      if (on[i]) { c.fillStyle = `rgba(255,220,80,${0.08 + br * 0.92})`; c.beginPath(); c.arc(px, py, 18, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.stroke(); } else { c.strokeStyle = '#ff6b6b'; c.setLineDash([4, 4]); c.beginPath(); c.arc(px, py, 18, 0, 7); c.stroke(); c.setLineDash([]); }
      c.fillStyle = '#9ab'; c.fillText(on[i] ? `${de(U[i], 0)} V` : 'raus', px - 14, py + 36);
    }
    c.fillStyle = '#7CFF4F'; c.font = 'bold 15px system-ui'; c.fillText(`Gesamtstrom: ${de(I, 2)} A`, 380, 190); c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText('Lampe antippen = rein/raus', 20, 190);
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_power = L('🔥 Feuerwache: Die Steckdosenleiste', 'Ein Haushaltsstromkreis: 230 V, Sicherung 16 A. Steck Geräte ein (auch mehrere Mining-Rechner) und beobachte Stromstärke und Kosten. Strompreis: 0,35 $ pro kWh, Laufzeit 24 h × 30 Tage.', [
  { q: 'Mit vier Mining-Rechnern flog die Sicherung. Warum?', o: ['*4800 W : 230 V ≈ 21 A – mehr als die 16 A der Sicherung.', 'Weil die Spannung auf 400 V stieg.', 'Weil Rechner Kurzschlüsse erzeugen.'], x: 'I = P : U. Die Sicherung schützt die Leitung vor Überhitzung.' },
  { q: 'Was kostet ein Rechner mit 1,2 kW, der 30 Tage durchläuft, bei 0,35 $ pro kWh?', o: ['*Etwa 302 $', 'Etwa 12 $', 'Etwa 3000 $'], x: '1,2 kW · 720 h = 864 kWh; 864 · 0,35 $ ≈ 302 $.' },
], (w, ready) => {
  const DEV = [['LED-Lampe', 10, '💡'], ['Laptop', 60, '💻'], ['Fernseher', 120, '📺'], ['Mining-Rechner', 1200, '🖥️'], ['Wasserkocher', 2000, '🫖']];
  const plug = []; let tripped = false, maxRigs = 0;
  const r1 = el(w, 'div', 'labRow2'), c = cv(w, 560, 150), n = note(w), r2 = el(w, 'div', 'labRow2'), list = el(w, 'div', 'labRow2');
  const tickOff = checks(w, n, [['r3', 'Drei Mining-Rechner gleichzeitig betreiben – Kosten ablesen'], ['trip', 'Die Sicherung auslösen'], ['led', 'Vergleich: nur eine LED-Lampe – Kosten ablesen']], '✔ P = U · I: Große Leistung → große Stromstärke → Sicherung. Und Energie kostet: E = P · t.', ready);
  const tot = () => plug.reduce((s, d) => s + d[1], 0);
  const upd = () => {
    list.innerHTML = ''; plug.forEach((d, i) => btn(list, `${d[2]} ${d[0]} ✕`, () => { plug.splice(i, 1); upd(); }, 'chip'));
    const P = tot(), I = P / 230;
    if (!tripped && I > 16) { tripped = true; tickOff('trip'); say(n, `KLACK! ${de(I)} A > 16 A – die Sicherung hat ausgelöst. Ohne sie würde die Leitung heiß – genau so entstanden die Kabelbrände.`, false); }
    const rigs = plug.filter((d) => d[0] === 'Mining-Rechner').length; if (!tripped && rigs >= 3) tickOff('r3');
    if (!tripped && plug.length === 1 && plug[0][0] === 'LED-Lampe') tickOff('led');
    maxRigs = Math.max(maxRigs, rigs);
  };
  DEV.forEach((d) => btn(r1, `${d[2]} ${d[0]} (${d[1]} W)`, () => { if (tripped) return say(n, 'Erst Geräte abziehen und die Sicherung wieder einschalten.'); plug.push(d); upd(); }, 'chip'));
  btn(r2, '🔁 Sicherung wieder einschalten', () => { if (tot() / 230 > 16) return say(n, 'Geht nicht: Es hängt immer noch zu viel dran. Zieh erst Geräte ab.', false); tripped = false; say(n, 'Sicherung ist wieder drin.'); upd(); }, 'chip');
  btn(r2, '🧹 Alles abziehen', () => { plug.length = 0; upd(); }, 'chip');
  let raf = 0;
  const frame = () => {
    const P = tripped ? 0 : tot(), I = P / 230, E = P / 1000 * 720, cost = E * 0.35;
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 150); c.fillStyle = '#fff'; c.font = 'bold 15px system-ui';
    c.fillText(`Leistung P = ${de(tot(), 0)} W`, 20, 30); c.fillText(`Stromstärke I = P : U = ${de(tot() / 230, 1)} A`, 20, 56);
    c.fillStyle = '#343a40'; c.fillRect(20, 70, 520, 20); const f = Math.min(1.4, (tot() / 230) / 16); c.fillStyle = f > 1 ? '#ff3b30' : f > 0.8 ? '#ffb703' : '#7CFF4F'; c.fillRect(20, 70, Math.min(520, f * 520 / 1.4), 20);
    c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(20 + 520 / 1.4, 64); c.lineTo(20 + 520 / 1.4, 96); c.stroke(); c.font = '11px system-ui'; c.fillText('16 A', 20 + 520 / 1.4 - 12, 108);
    c.font = 'bold 14px system-ui'; c.fillStyle = tripped ? '#ff6b6b' : '#ffd23f';
    c.fillText(tripped ? '⚡ SICHERUNG AUSGELÖST – alles aus' : `Energie pro Monat: ${de(E, 0)} kWh → ${de(cost, 2)} $`, 20, 136);
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

// =============== ERNÄHRUNG, ATMUNG & KREISLAUF ===============
const lab_nutrient = L('🧪 Lebensmittellabor: Nährstoff-Nachweise', 'Vier Proben von Mega Mike, vier Nachweise. Wähle eine Probe, dann einen Test – das Reagenzglas zeigt das Ergebnis. Prüf vor allem Mikes Werbeversprechen: Patty „0 % Fett“, Shake „0 % Zucker“.', [
  { q: 'Welche Werbeaussagen hat das Labor widerlegt?', o: ['*„0 % Fett“ beim Patty und „0 % Zucker“ beim Shake', 'Nur die Aussage zum Brötchen', 'Keine – Mike hat recht'], x: 'Fettfleck beim Patty, grüner Glukose-Streifen beim Shake.' },
  { q: 'Das Biuret-Reagenz färbt sich violett. Was ist nachgewiesen?', o: ['*Eiweiß', 'Stärke', 'Fett'], x: 'Iod-Lösung → Stärke (blau-schwarz), Biuret → Eiweiß (violett), Fettfleck → Fett, Teststreifen → Glukose.' },
], (w, ready) => {
  const S = ['Brötchen', 'Patty', 'Soße', 'Shake'], T = [['Iod-Lösung (Stärke)', '#1b1f3b', '#c99a2e'], ['Biuret (Eiweiß)', '#7b2cbf', '#4895ef'], ['Fettfleckprobe (Fett)', 'fat', 'nofat'], ['Glukose-Teststreifen', '#2a9d8f', '#ffd166']];
  const R = { Brötchen: [1, 1, 0, 0], Patty: [0, 1, 1, 0], Soße: [1, 0, 1, 1], Shake: [0, 1, 0, 1] };
  let s = 0, last = null, raf = 0; const done = {};
  chipRow(w, 'Probe:', S.map((x, i) => [x, i]), (v) => { s = v; }, 0);
  const r = el(w, 'div', 'labRow2'), c = cv(w, 560, 170), n = note(w);
  const tickOff = checks(w, n, [['n', 'Mindestens 12 Nachweise durchführen'], ['pf', 'Patty auf Fett testen'], ['sz', 'Shake auf Glukose testen']], '✔ Mike ist überführt: Das Patty enthält Fett, der Shake Zucker. Die Soße hat sogar beides.', ready);
  T.forEach((t, k) => btn(r, t[0], () => {
    const pos = R[S[s]][k]; last = { k, pos, t: 0 }; done[`${s}|${k}`] = pos;
    say(n, `${S[s]} – ${t[0]}: ${pos ? 'positiv ✔' : 'negativ'}`, pos ? true : null);
    if (Object.keys(done).length >= 12) tickOff('n'); if (s === 1 && k === 2) tickOff('pf'); if (s === 3 && k === 3) tickOff('sz');
  }, 'chip'));
  const tick = clock();
  const frame = () => {
    const dt = tick(); c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 170);
    // Tabelle
    c.font = '11px system-ui'; c.fillStyle = '#9ab'; ['Stärke', 'Eiweiß', 'Fett', 'Glukose'].forEach((h, k) => c.fillText(h, 270 + k * 70, 20));
    S.forEach((x, i) => { c.fillStyle = i === s ? '#ffd23f' : '#fff'; c.fillText(x, 200, 44 + i * 30); for (let k = 0; k < 4; k++) { const v = done[`${i}|${k}`]; c.fillStyle = v == null ? '#495057' : v ? '#7CFF4F' : '#ff6b6b'; c.fillText(v == null ? '·' : v ? '+' : '–', 285 + k * 70, 44 + i * 30); } });
    if (last) {
      last.t = Math.min(1, last.t + dt * 1.5); const t = T[last.k];
      if (t[1] === 'fat') { c.fillStyle = '#f8f9fa'; c.fillRect(40, 40, 110, 110); if (last.pos) { c.fillStyle = `rgba(200,180,120,${0.6 * last.t})`; c.beginPath(); c.arc(95, 95, 30, 0, 7); c.fill(); } c.fillStyle = '#9ab'; c.fillText('Papier gegen das Licht', 40, 164); }
      else { c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(80, 30, 30, 110); c.lineWidth = 1; const col = last.pos ? t[1] : t[2]; c.fillStyle = col; c.globalAlpha = 0.3 + 0.7 * last.t; c.fillRect(82, 80, 26, 58); c.globalAlpha = 1; c.fillStyle = '#9ab'; c.fillText(t[0], 30, 164); }
    } else { c.fillStyle = '#9ab'; c.fillText('Probe wählen, dann Test antippen', 20, 90); }
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_lung = L('🫁 Lungenklinik: Modell und Raucherlunge', 'Teil 1: Glockenmodell – zieh die Gummimembran (Zwerchfell) mit dem Regler nach unten und lass sie wieder los. Teil 2: Vergleiche gesunde Lungenbläschen und Raucherlunge. Teil 3: Die Rauchmaschine saugt Zigarettenrauch durch Watte.', [
  { q: 'Was entspricht im Glockenmodell dem Zwerchfell?', o: ['*Die Gummimembran am Boden', 'Die Luftballons', 'Das Glasrohr'], x: 'Ballons = Lungenflügel, Y-Rohr = Luftröhre und Bronchien, Glocke = Brustkorb.' },
  { q: 'Warum bekommt ein Raucher weniger Sauerstoff, obwohl er genauso tief einatmet?', o: ['*Die Austauschfläche der zerstörten Bläschen ist kleiner und CO blockiert einen Teil des Hämoglobins.', 'Rauch enthält keinen Sauerstoff.', 'Seine Lunge ist größer.'], x: 'Beides zusammen senkt die Sauerstoffaufnahme deutlich.' },
], (w, ready) => {
  const c = cv(w, 560, 190), n = note(w), r = el(w, 'div', 'labRow2');
  el(r, 'b', null, 'Zwerchfell:'); const sl = el(r, 'input'); sl.type = 'range'; sl.min = 0; sl.max = 100; sl.value = 0; sl.style.width = '220px';
  let smoker = false, cig = 0, d = 0, pd = 0, flow = 0, raf = 0; const tick = clock();
  chipRow(w, 'Lunge:', [['gesund', false], ['Raucherlunge', true]], (v) => { smoker = v; if (v) tickOff('s'); }, 0);
  const r2 = el(w, 'div', 'labRow2'); btn(r2, '🚬 Rauchmaschine: eine Zigarette', () => { cig = Math.min(10, cig + 1); if (cig >= 3) tickOff('c'); say(n, `${cig} Zigarette(n): Die Watte wird ${cig < 3 ? 'gelblich' : cig < 6 ? 'braun' : 'fast schwarz'} – das ist Teer, der sich sonst in der Lunge absetzt.`); }, 'chip');
  const tickOff = checks(w, n, [['i', 'Einatmen: Membran ganz nach unten ziehen'], ['e', 'Ausatmen: Membran wieder loslassen'], ['s', 'Raucherlunge ansehen'], ['c', 'Mindestens 3 Zigaretten durch die Rauchmaschine']], '✔ Atmung verstanden – und gesehen, was Rauch in der Lunge anrichtet.', ready);
  let inh = false;
  sl.oninput = () => { d = sl.value / 100; if (d > 0.9) { inh = true; tickOff('i'); } if (inh && d < 0.1) tickOff('e'); };
  const frame = () => {
    const dt = tick(); flow = flow * 0.9 + (d - pd) / Math.max(dt, 0.001) * 0.1; pd = d;
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 190);
    // Glocke
    c.strokeStyle = '#caf0f8'; c.lineWidth = 2; c.beginPath(); c.moveTo(40, 150); c.lineTo(40, 60); c.quadraticCurveTo(110, 10, 180, 60); c.lineTo(180, 150); c.stroke();
    c.beginPath(); c.moveTo(110, 5); c.lineTo(110, 70); c.moveTo(110, 70); c.lineTo(85, 90); c.moveTo(110, 70); c.lineTo(135, 90); c.stroke();
    const rB = 12 + d * 16; c.fillStyle = smoker ? '#c9a27e' : '#ff8fab'; c.beginPath(); c.arc(80, 100, rB, 0, 7); c.arc(140, 100, rB, 0, 7); c.fill();
    c.fillStyle = '#6c757d'; c.beginPath(); c.moveTo(40, 150); c.quadraticCurveTo(110, 150 + d * 40, 180, 150); c.lineTo(180, 152); c.quadraticCurveTo(110, 152 + d * 40, 40, 152); c.fill();
    c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText(flow > 0.05 ? '⬇ Luft strömt ein' : flow < -0.05 ? '⬆ Luft strömt aus' : '', 120, 20);
    // Alveolen
    c.fillStyle = '#9ab'; c.fillText(smoker ? 'Raucherlunge: Bläschenwände zerstört' : 'Gesunde Lungenbläschen', 220, 20);
    if (!smoker) { for (let i = 0; i < 18; i++) { c.fillStyle = '#ff8fab'; c.beginPath(); c.arc(240 + (i % 6) * 30, 45 + Math.floor(i / 6) * 30, 13, 0, 7); c.fill(); } }
    else { for (let i = 0; i < 5; i++) { c.fillStyle = '#c9a27e'; c.beginPath(); c.arc(250 + (i % 3) * 55, 55 + Math.floor(i / 3) * 45, 24, 0, 7); c.fill(); c.fillStyle = '#3d2b1f'; c.beginPath(); c.arc(245 + (i % 3) * 55, 50 + Math.floor(i / 3) * 45, 4, 0, 7); c.fill(); } }
    c.fillStyle = '#fff'; c.fillText(`Austauschfläche: ${smoker ? '≈ 40' : '100'} %   ·   Hämoglobin mit CO blockiert: ${smoker ? '≈ 8' : '< 1'} %`, 220, 145);
    // Rauchmaschine
    const g = Math.max(0, 255 - cig * 22); c.fillStyle = `rgb(${g},${Math.max(0, g - 30)},${Math.max(0, g - 80)})`; c.beginPath(); c.arc(500, 90, 26, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#9ab'; c.fillText('Watte', 485, 132);
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_heart = L('❤️ Herzzentrum: Der Weg des Blutes', 'Teil 1: Schick ein Blutkörperchen einmal durch den doppelten Kreislauf – tippe die Stationen in der richtigen Reihenfolge an. Blau = sauerstoffarm, rot = sauerstoffreich. Teil 2: Probier alle Belastungsstufen aus.', [
  { q: 'Welche Herzhälfte pumpt sauerstoffreiches Blut?', o: ['*Die linke – in die Aorta und den Körperkreislauf', 'Die rechte', 'Beide gleichermaßen'], x: 'Rechts: sauerstoffarmes Blut zur Lunge. Links: sauerstoffreiches Blut in den Körper.' },
  { q: 'Beim Joggen: 140 Schläge pro Minute, 100 ml pro Schlag. Wie groß ist das Herzminutenvolumen?', o: ['*14 Liter pro Minute', '1,4 Liter pro Minute', '240 ml pro Minute'], x: '140 · 100 ml = 14 000 ml = 14 l. In Ruhe sind es nur rund 5 l.' },
], (w, ready) => {
  const ST = [['Hohlvene (vom Körper)', 200, 140], ['Rechter Vorhof', 230, 95], ['Rechte Kammer', 235, 125], ['Lungenarterie', 250, 55], ['Lunge: O₂ rein, CO₂ raus', 280, 22], ['Lungenvene', 320, 55], ['Linker Vorhof', 330, 95], ['Linke Kammer', 325, 125], ['Aorta', 300, 60], ['Körper: O₂ an die Zellen', 280, 175]];
  const c = cv(w, 560, 195), n = note(w), r = el(w, 'div', 'labRow2');
  let k = 0, dot = { x: 200, y: 140 }, LV = 0, beat = 0, raf = 0; const tried = new Set([0]); const tick = clock();
  const tickOff = checks(w, n, [['p', 'Einmal durch den ganzen Kreislauf'], ['b', 'Alle vier Belastungsstufen ausprobieren']], '✔ Doppelter Kreislauf verstanden – und gesehen, wie das Herz seine Leistung an die Belastung anpasst.', ready);
  const bs = shuffle(ST.map((s, i) => i).slice(1)).map((i) => btn(r, ST[i][0], () => {
    if (k >= ST.length - 1) return;
    if (i !== k + 1) return say(n, `✘ Nach „${ST[k][0]}“ kommt das nicht. Tipp: ${k < 4 ? 'rechte Herzhälfte → Lunge' : 'linke Herzhälfte → Körper'}.`, false);
    k = i; bs.find((b) => b.textContent === ST[i][0]).disabled = true; say(n, `✔ ${ST[i][0]}`, true);
    if (k === ST.length - 1) { tickOff('p'); }
  }, 'chip'));
  const LVS = [['Ruhe', 70, 70], ['Gehen', 100, 80], ['Joggen', 140, 100], ['Sprint', 180, 110]];
  chipRow(w, 'Belastung:', LVS.map((l, i) => [l[0], i]), (v) => { LV = v; tried.add(v); if (tried.size === 4) tickOff('b'); }, 0);
  const frame = () => {
    const dt = tick(), [, f, sv] = LVS[LV]; beat += dt * f / 60;
    const tgt = ST[k]; dot.x += (tgt[1] - dot.x) * Math.min(1, dt * 5); dot.y += (tgt[2] - dot.y) * Math.min(1, dt * 5);
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 195);
    c.fillStyle = 'rgba(255,143,171,.25)'; c.fillRect(230, 8, 100, 28); c.fillStyle = 'rgba(255,143,171,.25)'; c.fillRect(200, 160, 160, 30);
    c.fillStyle = '#fff'; c.font = '11px system-ui'; c.fillText('Lunge', 262, 26); c.fillText('Körper', 262, 180);
    const s = 1 + 0.06 * Math.max(0, Math.sin(beat * Math.PI * 2));
    c.save(); c.translate(280, 110); c.scale(s, s); c.translate(-280, -110);
    c.fillStyle = '#4361ee'; c.fillRect(215, 80, 45, 30); c.fillRect(215, 110, 45, 35); c.fillStyle = '#e63946'; c.fillRect(300, 80, 45, 30); c.fillRect(300, 110, 45, 35);
    c.fillStyle = '#fff'; c.fillRect(276, 80, 8, 65); c.restore();
    c.fillStyle = '#fff'; c.font = '10px system-ui'; c.fillText('rechts', 222, 158); c.fillText('links', 310, 158);
    c.fillStyle = k >= 4 && k <= 8 ? '#ff3b30' : '#4cc9f0'; c.beginPath(); c.arc(dot.x, dot.y, 7, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.stroke();
    c.fillStyle = '#ffd23f'; c.font = 'bold 13px system-ui'; c.fillText(`${LVS[LV][0]}: Puls ${f}/min · Schlagvolumen ${sv} ml`, 20, 24); c.fillText(`Herzminutenvolumen: ${de(f * sv / 1000, 1)} l/min`, 20, 44);
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText(`Station: ${ST[k][0]}`, 380, 190);
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_blood = L('🩸 Blutspendezentrum: Blutgruppen bestimmen', 'Vier gestohlene Beutel. Wähle einen Beutel, tropf Blut auf die Felder der Testkarte (Anti-A, Anti-B, Anti-D) und bestimme die Blutgruppe. Danach braucht eine Patientin mit A Rh+ Blut: Gib nur passende Beutel frei.', [
  { q: 'Bei einem Beutel verklumpten Anti-A und Anti-B, aber nicht Anti-D. Welche Blutgruppe?', o: ['*AB Rh−', 'AB Rh+', '0 Rh+'], x: 'Anti-A und Anti-B verklumpen → Antigene A und B. Anti-D bleibt glatt → Rhesus-negativ.' },
  { q: 'Warum passt der 0-Rh−-Beutel auch zur Patientin mit A Rh+?', o: ['*Seine roten Blutkörperchen tragen weder A noch B noch D – nichts kann verklumpen.', 'Weil 0 die häufigste Blutgruppe ist.', 'Weil der Beutel am frischesten ist.'], x: 'Entscheidend sind die Antigene auf den Spender-Erythrozyten und die Antikörper des Empfängers.' },
], (w, ready) => {
  const BAG = [{ g: 'A', rh: true }, { g: '0', rh: false }, { g: 'B', rh: true }, { g: 'AB', rh: true }];
  const lbl = (b) => `${b.g} Rh${b.rh ? '+' : '−'}`;
  const agg = (b, f) => (f === 0 ? b.g.includes('A') : f === 1 ? b.g.includes('B') : b.rh);
  let cur = 0, raf = 0; const drops = BAG.map(() => [false, false, false]), named = BAG.map(() => false), rel2 = new Set();
  chipRow(w, 'Beutel:', BAG.map((b, i) => [`Beutel ${i + 1}`, i]), (v) => { cur = v; }, 0);
  const c = cv(w, 560, 150), n = note(w), r = el(w, 'div', 'labRow2'), r2 = el(w, 'div', 'labRow2');
  const tickOff = checks(w, n, [['g', 'Alle vier Beutel bestimmen'], ['p', 'Für die Patientin (A Rh+) genau die passenden Beutel freigeben']], '✔ Alle Beutel richtig bestimmt – und nur passendes Blut freigegeben.', ready);
  el(r, 'b', null, 'Blutgruppe:');
  ['A Rh+', 'A Rh−', 'B Rh+', 'B Rh−', 'AB Rh+', 'AB Rh−', '0 Rh+', '0 Rh−'].forEach((g) => btn(r, g, () => {
    if (!drops[cur].every(Boolean)) return say(n, 'Erst alle drei Felder der Testkarte betropfen.');
    if (g !== lbl(BAG[cur])) return say(n, `✘ Schau noch mal: Welche Felder sind verklumpt? Verklumpt Anti-A → Antigen A, Anti-B → Antigen B, Anti-D → Rh+.`, false);
    named[cur] = true; say(n, `✔ Beutel ${cur + 1}: ${g}${cur === 3 ? ' – auf dem Etikett stand „0 positiv“. Lebensgefährlich!' : ''}`, true); if (named.every(Boolean)) { tickOff('g'); showRel(); }
  }, 'chip'));
  const showRel = () => {
    r2.innerHTML = ''; el(r2, 'b', null, 'Für A Rh+ freigeben:');
    const bs = BAG.map((b, i) => btn(r2, `Beutel ${i + 1} (${lbl(b)})`, () => { rel2.has(i) ? rel2.delete(i) : rel2.add(i); bs[i].classList.toggle('on', rel2.has(i)); }, 'chip'));
    btn(r2, '✅ Freigabe prüfen', () => {
      const ok = BAG.map((b, i) => !b.g.includes('B')).map((x, i) => x === rel2.has(i)).every(Boolean);
      if (ok) { tickOff('p'); say(n, '✔ Richtig: Beutel 1 (A Rh+) und Beutel 2 (0 Rh−). B und AB würden von ihrem Anti-B verklumpt.', true); } else say(n, '✘ Nicht ganz. Die Patientin hat Antikörper gegen B. Rh+ ist für sie kein Problem.', false);
    }, 'pb main');
  };
  c.canvas.onpointerdown = (e) => { const [x] = rel(c, e, 560, 150); const f = Math.floor((x - 110) / 120); if (f >= 0 && f < 3) { drops[cur][f] = true; } };
  const frame = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 150); c.fillStyle = '#fff'; c.font = 'bold 13px system-ui'; c.fillText(`Beutel ${cur + 1}${named[cur] ? ': ' + lbl(BAG[cur]) : ''}`, 14, 24);
    ['Anti-A', 'Anti-B', 'Anti-D'].forEach((t, f) => {
      const x = 110 + f * 120 + 60; c.fillStyle = '#f8f9fa'; c.beginPath(); c.arc(x, 82, 40, 0, 7); c.fill(); c.fillStyle = '#495057'; c.font = '12px system-ui'; c.fillText(t, x - 20, 140);
      if (drops[cur][f]) {
        if (agg(BAG[cur], f)) { for (let i = 0; i < 14; i++) { const a = i * 2.4, rr = 8 + (i * 37) % 24; c.fillStyle = '#9d0208'; c.beginPath(); c.arc(x + Math.cos(a) * rr, 82 + Math.sin(a) * rr, 3 + (i % 3), 0, 7); c.fill(); } }
        else { c.fillStyle = '#e5383b'; c.beginPath(); c.arc(x, 82, 30, 0, 7); c.fill(); }
      } else { c.fillStyle = '#adb5bd'; c.fillText('antippen', x - 22, 86); }
    });
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});


// =============== LICHT & OPTIK ===============
const lab_shadow = L('🖥️ Fotolabor: Schatten an der Hauswand', 'Eine Laterne, die 1,8 m große Täterfigur und 6 m hinter der Laterne die Hauswand. Verschieb die Figur (Abstand zur Laterne) und beobachte den Schatten. Auf dem Beweisfoto ist der Schatten 5,4 m hoch.', [
  { q: 'Die Figur rückt von 2 m auf 4 m Abstand zur Laterne. Was passiert mit dem Schatten an der Wand?', o: ['*Er wird halb so hoch.', 'Er wird doppelt so hoch.', 'Er bleibt gleich.'], x: 'Schattenhöhe = 1,8 m · 6 m : Abstand. Doppelter Abstand → halbe Höhe.' },
  { q: 'Mit zwei Laternen: Was ist der Halbschatten?', o: ['*Der Bereich, den nur eine der beiden Lampen beleuchtet', 'Der Bereich ganz ohne Licht', 'Der Bereich, den beide Lampen beleuchten'], x: 'Kernschatten: kein Licht; Halbschatten: Licht von einer Lampe.' },
], (w, ready) => {
  const D = 6, H = 1.8; let d = 3, two = false; const tried = new Set([d]);
  const c = cv(w, 560, 230), n = note(w), r = el(w, 'div', 'labRow2');
  const tickOff = checks(w, n, [['v', 'Mindestens 3 verschiedene Abstände ausprobieren'], ['m', 'Den Abstand finden, der zum Beweisfoto passt (5,4 m Schatten)'], ['z', 'Zweite Laterne einschalten: Kern- und Halbschatten']], '✔ Licht breitet sich geradlinig aus – daraus folgt die Schattengröße. Der Täter stand 2 m vor der Laterne.', ready);
  const upd = () => { tried.add(d); if (tried.size >= 3) tickOff('v'); const S = H * D / d; if (Math.abs(S - 5.4) < 0.01) { tickOff('m'); say(n, `✔ Abstand ${de(d)} m → Schatten ${de(S)} m. Passt zum Foto!`, true); } else say(n, `Abstand ${de(d)} m → Schattenhöhe ${de(S)} m.`); draw(); };
  btn(r, '◀ näher zur Laterne', () => { d = Math.max(1.5, d - 0.5); upd(); }, 'chip'); btn(r, 'weiter weg ▶', () => { d = Math.min(5.5, d + 0.5); upd(); }, 'chip');
  const b2 = btn(r, '💡 Zweite Laterne', () => { two = !two; b2.classList.toggle('on', two); if (two) tickOff('z'); draw(); }, 'chip');
  const X = (m) => 40 + m * 78, Y = (m) => 125 - m * 16;
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 230); c.fillStyle = '#e9d8a6'; c.fillRect(X(D), 0, 30, 230); c.fillStyle = '#333'; c.font = '11px system-ui'; c.fillText('Hauswand', X(D) - 8, 222);
    const lamps = two ? [0, 1.2] : [0]; const iv = lamps.map((yl) => [yl + (-H / 2 - yl) * D / d, yl + (H / 2 - yl) * D / d]);
    // Lichtkegel-Randstrahlen
    lamps.forEach((yl, i) => { c.strokeStyle = i ? 'rgba(124,255,79,.45)' : 'rgba(255,210,63,.5)'; for (const yo of [-H / 2, H / 2]) { c.beginPath(); c.moveTo(X(0), Y(yl)); c.lineTo(X(D), Y(yl + (yo - yl) * D / d)); c.stroke(); } c.fillStyle = i ? '#7CFF4F' : '#ffd23f'; c.beginPath(); c.arc(X(0), Y(yl), 7, 0, 7); c.fill(); });
    // Schatten an der Wand
    if (two) { const lo = Math.max(iv[0][0], iv[1][0]), hi = Math.min(iv[0][1], iv[1][1]), LO = Math.min(iv[0][0], iv[1][0]), HI = Math.max(iv[0][1], iv[1][1]);
      c.fillStyle = 'rgba(60,60,80,.55)'; c.fillRect(X(D), Y(HI), 30, Y(LO) - Y(HI)); if (hi > lo) { c.fillStyle = '#111'; c.fillRect(X(D), Y(hi), 30, Y(lo) - Y(hi)); }
      c.fillStyle = '#fff'; c.fillText('Kernschatten (schwarz) · Halbschatten (grau)', 300, 16); }
    else { c.fillStyle = '#111'; c.fillRect(X(D), Y(iv[0][1]), 30, Y(iv[0][0]) - Y(iv[0][1])); }
    // Figur
    c.fillStyle = '#e63946'; c.fillRect(X(d) - 4, Y(H / 2), 8, H * 16); c.beginPath(); c.arc(X(d), Y(H / 2) - 5, 5, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.fillText(`Abstand ${de(d)} m`, X(d) - 30, 222); c.fillText(`Schatten: ${de(H * D / d)} m`, X(D) - 90, 40);
  };
  draw();
});

const lab_mirror = L('🔬 Optiklabor: Der Spiegeltrick', 'Draufsicht: Der Laser steht unten links. Dreh die Spiegel, bis der Strahl erst den Kartentisch (T) trifft und dann um die Mauer herum beim Späher (S) ankommt. Am Spiegel werden Einfalls- und Reflexionswinkel angezeigt.', [
  { q: 'Der Laser trifft unter 45° zum Lot auf Spiegel 1. Um wie viel Grad wird er insgesamt abgelenkt?', o: ['*90°', '45°', '180°'], x: '180° − 2 · 45° = 90°.' },
  { q: 'Du drehst einen Spiegel um 5°. Um wie viel dreht sich der reflektierte Strahl?', o: ['*Um 10°', 'Um 5°', 'Um 2,5°'], x: 'Einfalls- und Reflexionswinkel ändern sich beide um 5° – zusammen 10°.' },
], (w, ready) => {
  const c = cv(w, 560, 300), n = note(w), r = el(w, 'div', 'labRow2');
  const M = [{ x: 300, y: 250, a: 0 }, { x: 300, y: 60, a: 0 }], T = { x: 300, y: 175 }, S = { x: 60, y: 60 }, wall = [0, 140, 230, 140];
  const tickOff = checks(w, n, [['t', 'Strahl über Spiegel 1 auf den Kartentisch T lenken'], ['s', 'Mit Spiegel 2 um die Mauer zum Späher S lenken']], '✔ Zwei Spiegel unter 45° – ein Periskop. Genau so hat Silberblicks Bande die Karten gelesen.', ready);
  for (const [i, nm] of [[0, 'Spiegel 1'], [1, 'Spiegel 2']]) { el(r, 'b', null, nm + ':'); btn(r, '⟲ 5°', () => { M[i].a = (M[i].a + 175) % 180; trace(); }, 'chip'); btn(r, '⟳ 5°', () => { M[i].a = (M[i].a + 5) % 180; trace(); }, 'chip'); }
  const segHit = (px, py, dx, dy, ax, ay, bx, by) => { const ex = bx - ax, ey = by - ay, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) return null; const t = ((ax - px) * ey - (ay - py) * ex) / den, u = ((ax - px) * dy - (ay - py) * dx) / den; return t > 0.5 && u >= 0 && u <= 1 ? t : null; };
  const near = (ax, ay, bx, by, p) => { const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.y - ay) * dy) / L2)); return Math.hypot(ax + dx * t - p.x, ay + dy * t - p.y) < 12; };
  let hitT = false, hitS = false;
  const trace = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 300); c.strokeStyle = '#6c757d'; c.lineWidth = 8; c.beginPath(); c.moveTo(wall[0], wall[1]); c.lineTo(wall[2], wall[3]); c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText('Mauer', 90, 132);
    for (const [p, l, col] of [[T, 'T', '#2a9d8f'], [S, 'S', '#ff70a6']]) { c.fillStyle = col; c.beginPath(); c.arc(p.x, p.y, 12, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 12px system-ui'; c.fillText(l, p.x - 4, p.y + 4); }
    M.forEach((m) => { const ux = Math.cos(m.a * Math.PI / 180) * 30, uy = -Math.sin(m.a * Math.PI / 180) * 30; m.seg = [m.x - ux, m.y - uy, m.x + ux, m.y + uy]; c.strokeStyle = '#caf0f8'; c.lineWidth = 5; c.beginPath(); c.moveTo(m.seg[0], m.seg[1]); c.lineTo(m.seg[2], m.seg[3]); c.stroke(); c.lineWidth = 1; });
    c.fillStyle = '#e63946'; c.fillRect(14, 242, 22, 16);
    let px = 36, py = 250, dx = 1, dy = 0, last = -1; hitT = false; hitS = false; const labels = [];
    for (let k = 0; k < 4; k++) {
      let best = 2000, bi = -2;
      M.forEach((m, i) => { if (i === last) return; const t = segHit(px, py, dx, dy, ...m.seg); if (t != null && t < best) { best = t; bi = i; } });
      const tw = segHit(px, py, dx, dy, ...wall); if (tw != null && tw < best) { best = tw; bi = -1; }
      const ex = px + dx * best, ey = py + dy * best;
      if (near(px, py, ex, ey, T)) hitT = true; if (near(px, py, ex, ey, S)) hitS = true;
      c.strokeStyle = '#ff3b30'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, py); c.lineTo(ex, ey); c.stroke(); c.lineWidth = 1;
      if (bi < 0) break;
      const m = M[bi], mx = Math.cos(m.a * Math.PI / 180), my = -Math.sin(m.a * Math.PI / 180); let nx = -my, ny = mx; if (nx * dx + ny * dy > 0) { nx = -nx; ny = -ny; }
      const inc = Math.round(Math.acos(Math.min(1, Math.abs(dx * nx + dy * ny))) * 180 / Math.PI);
      const dot = dx * nx + dy * ny; dx -= 2 * dot * nx; dy -= 2 * dot * ny; px = ex; py = ey; last = bi;
      c.setLineDash([4, 4]); c.strokeStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(ex - nx * 40, ey - ny * 40); c.lineTo(ex + nx * 40, ey + ny * 40); c.stroke(); c.setLineDash([]);
      labels.push([ex, ey, `α = ${inc}° = α'`]);
    }
    c.fillStyle = '#ffd23f'; c.font = '12px system-ui'; labels.forEach(([x, y, t]) => c.fillText(t, x + 36, y + (y > 150 ? -10 : 24)));
    if (hitT) tickOff('t'); if (hitT && hitS) tickOff('s');
    say(n, hitT && hitS ? '✔ Treffer beim Späher!' : hitT ? '✔ Kartentisch getroffen – jetzt Spiegel 2.' : 'Dreh Spiegel 1, bis der Strahl nach oben zum Tisch geht.', hitT);
  };
  trace();
});

const lab_refract = L('🔬 Edelsteinlabor: Laser und Halbzylinder', 'Ein Laser trifft auf einen halbrunden Block aus verschiedenen Stoffen – genau auf die Mitte der geraden Seite. Stell die Richtung (Luft → Stoff oder Stoff → Luft) und den Einfallswinkel ein. Teste am Ende die beiden beschlagnahmten Steine X und Y bei 30°.', [
  { q: 'Bei Stein Y wurde das Licht von innen schon bei 30° total reflektiert, bei Stein X nicht. Was folgt?', o: ['*Y hat einen kleinen Grenzwinkel (hohe Brechzahl) – Y ist der Diamant, X ist Glas.', 'X ist der Diamant.', 'Beide sind gleich.'], x: 'Diamant: Grenzwinkel ≈ 24°; Glas ≈ 42°.' },
  { q: 'Licht geht von Luft in Glas. Wie wird es gebrochen?', o: ['*Zum Lot hin', 'Vom Lot weg', 'Gar nicht'], x: 'Übergang ins optisch dichtere Medium.' },
], (w, ready) => {
  const MAT = [['Wasser', 1.33], ['Glas', 1.5], ['Diamant', 2.42], ['Stein X', 1.5], ['Stein Y', 2.42]];
  let mi = 1, inward = true, a = 30; const seen = { in: new Set(), tr: false, X: false, Y: false };
  chipRow(w, 'Stoff:', MAT.map((m, i) => [m[0], i]), (v) => { mi = v; draw(); }, 1);
  chipRow(w, 'Richtung:', [['Luft → Stoff', true], ['Stoff → Luft', false]], (v) => { inward = v; draw(); }, 0);
  const r = el(w, 'div', 'labRow2'), ang = el(r, 'b', null, ''); btn(r, 'Winkel −5°', () => { a = Math.max(0, a - 5); draw(); }, 'chip'); btn(r, 'Winkel +5°', () => { a = Math.min(85, a + 5); draw(); }, 'chip');
  const c = cv(w, 560, 240), n = note(w);
  const tickOff = checks(w, n, [['i', 'Luft → Stoff bei mindestens zwei verschiedenen Stoffen'], ['t', 'Totalreflexion bei Glas finden (Stoff → Luft)'], ['s', 'Steine X und Y bei 30° (Stoff → Luft) testen']], '✔ Stein Y reflektiert schon bei 30° total – das ist der echte Diamant. Stein X ist Glas.', ready);
  const draw = () => {
    const [nm, nn] = MAT[mi], cx = 280, cy = 120, R = 100, ar = a * Math.PI / 180;
    ang.textContent = `Einfallswinkel ${a}°`;
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 240);
    c.fillStyle = mi === 2 || mi === 4 ? 'rgba(200,240,255,.35)' : 'rgba(144,224,239,.25)'; c.beginPath(); c.arc(cx, cy, R, 0, Math.PI); c.fill(); c.strokeStyle = '#caf0f8'; c.stroke();
    c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText(`${nm}${mi < 3 ? ` (n = ${de(nn, 2)})` : ''}`, cx - 30, cy + 70); c.fillText('Luft', 20, 20);
    c.setLineDash([4, 4]); c.strokeStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(cx, 5); c.lineTo(cx, 235); c.stroke(); c.setLineDash([]); c.fillText('Lot', cx + 4, 14);
    const ray = (x1, y1, x2, y2, al = 1) => { c.strokeStyle = `rgba(255,59,48,${al})`; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.lineWidth = 1; };
    let msg;
    if (inward) {
      ray(cx - Math.sin(ar) * 110, cy - Math.cos(ar) * 110, cx, cy);
      const b = Math.asin(Math.sin(ar) / nn); ray(cx, cy, cx + Math.sin(b) * R, cy + Math.cos(b) * R);
      ray(cx, cy, cx + Math.sin(ar) * 90, cy - Math.cos(ar) * 90, 0.25);
      msg = `Brechungswinkel ${Math.round(b * 180 / Math.PI)}° < ${a}°: zum Lot hin gebrochen.`; if (a > 0 && mi < 3) { seen.in.add(mi); if (seen.in.size >= 2) tickOff('i'); }
    } else {
      ray(cx - Math.sin(ar) * R, cy + Math.cos(ar) * R, cx, cy);
      const s = nn * Math.sin(ar), crit = Math.asin(1 / nn) * 180 / Math.PI;
      if (s >= 1) { ray(cx, cy, cx + Math.sin(ar) * R, cy + Math.cos(ar) * R); msg = `TOTALREFLEXION! (Grenzwinkel ${mi < 3 ? Math.round(crit) + '°' : 'unbekannt'})`; if (mi === 1) tickOff('t'); }
      else { const b = Math.asin(s); ray(cx, cy, cx + Math.sin(b) * 120, cy - Math.cos(b) * 120); ray(cx, cy, cx + Math.sin(ar) * R, cy + Math.cos(ar) * R, 0.25); msg = `Austrittswinkel ${Math.round(b * 180 / Math.PI)}° > ${a}°: vom Lot weg gebrochen.`; }
      if (a === 30 && mi === 3) seen.X = true; if (a === 30 && mi === 4) seen.Y = true; if (seen.X && seen.Y) tickOff('s');
    }
    c.fillStyle = '#ffd23f'; c.font = 'bold 13px system-ui'; c.fillText(msg, 14, 232); say(n, msg);
  };
  draw();
});

const lab_lens = L('📷 Fotostudio: Die optische Bank', 'Eine Sammellinse mit f = 10 cm. Wähle die Gegenstandsweite g der Kerze und verschiebe den Schirm, bis das Bild scharf ist. Liegt die Kerze innerhalb der Brennweite, schau durch die Linse.', [
  { q: 'Bei g = 30 cm war das Bild bei b = 15 cm scharf. Wie war es?', o: ['*Umgekehrt und halb so groß', 'Aufrecht und doppelt so groß', 'Umgekehrt und doppelt so groß'], x: 'Abbildungsmaßstab b : g = 15 : 30 = 0,5.' },
  { q: 'Bei g = 8 cm gab es kein Bild auf dem Schirm. Warum?', o: ['*Der Gegenstand liegt innerhalb der Brennweite – die Strahlen laufen hinter der Linse auseinander (Lupe).', 'Die Kerze war zu dunkel.', 'Der Schirm war zu weit weg.'], x: 'Man sieht dann durch die Linse ein vergrößertes, aufrechtes (virtuelles) Bild.' },
], (w, ready) => {
  const f = 10; let g = 30, sc = 40, look = false;
  chipRow(w, 'Kerze bei g =', [['30 cm', 30], ['20 cm', 20], ['15 cm', 15], ['8 cm', 8]], (v) => { g = v; look = false; draw(); }, 0);
  const r = el(w, 'div', 'labRow2'); el(r, 'b', null, 'Schirm:'); const sl = el(r, 'input'); sl.type = 'range'; sl.min = 5; sl.max = 60; sl.step = 1; sl.value = sc; sl.style.width = '220px'; const sv = el(r, 'b', null, '');
  sl.oninput = () => { sc = +sl.value; draw(); };
  const lb = btn(r, '👁 Durch die Linse schauen', () => { look = true; draw(); }, 'chip');
  const c = cv(w, 560, 200), n = note(w);
  const tickOff = checks(w, n, [['a', 'Scharfes Bild bei g = 30 cm'], ['b', 'Scharfes Bild bei g = 15 cm'], ['c', 'g = 8 cm: durch die Linse schauen (Lupe)']], '✔ g > 2f: verkleinert; f < g < 2f: vergrößert; g < f: Lupe. Das Teleobjektiv nutzt genau diese Gesetze.', ready);
  const X = (cm) => 280 + cm * 4, G = 22;
  const draw = () => {
    sv.textContent = `${sc} cm`; lb.style.display = g < f ? '' : 'none';
    const b = g > f ? 1 / (1 / f - 1 / g) : null, blur = b ? Math.abs(sc - b) : 99;
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200); c.strokeStyle = '#495057'; c.beginPath(); c.moveTo(0, 110); c.lineTo(560, 110); c.stroke();
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; for (const s of [-1, 1]) { c.fillRect(X(s * f) - 1, 106, 2, 8); c.fillText('F', X(s * f) - 3, 128); }
    c.strokeStyle = '#caf0f8'; c.lineWidth = 3; c.beginPath(); c.ellipse(X(0), 110, 6, 70, 0, 0, 7); c.stroke(); c.lineWidth = 1;
    // Kerze
    c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.beginPath(); c.moveTo(X(-g), 110); c.lineTo(X(-g), 110 - G); c.stroke(); c.fillStyle = '#ff9f1c'; c.beginPath(); c.arc(X(-g), 110 - G - 4, 4, 0, 7); c.fill(); c.lineWidth = 1;
    // Schirm
    c.fillStyle = '#e9ecef'; c.fillRect(X(sc) - 2, 30, 4, 160);
    if (b) {
      const Bh = G * b / g, al = Math.max(0.08, 1 - blur / 6), wdt = 3 + Math.min(14, blur * 2);
      c.strokeStyle = `rgba(255,210,63,${al})`; c.lineWidth = wdt; c.beginPath(); c.moveTo(X(sc) + 6, 110); c.lineTo(X(sc) + 6, 110 + Bh * sc / b); c.stroke(); c.lineWidth = 1;
      if (blur <= 1) {   // Hauptstrahlen
        c.strokeStyle = 'rgba(255,59,48,.7)'; c.beginPath(); c.moveTo(X(-g), 110 - G); c.lineTo(X(0), 110 - G); c.lineTo(X(b), 110 + Bh); c.moveTo(X(-g), 110 - G); c.lineTo(X(b), 110 + Bh); c.stroke();
        const msg = `✔ Scharf bei b = ${Math.round(b)} cm: umgekehrt, ${b > g ? 'vergrößert' : 'verkleinert'} (Maßstab ${de(b / g, 1)})`; say(n, msg, true);
        if (g === 30) tickOff('a'); if (g === 15) tickOff('b');
      } else say(n, `Unscharf – verschieb den Schirm. (Tipp: 1/f = 1/g + 1/b)`);
    } else if (look) { c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.beginPath(); c.moveTo(X(-18), 110); c.lineTo(X(-18), 110 - G * 2.2); c.stroke(); c.lineWidth = 1; c.fillStyle = '#fff'; c.fillText('vergrößertes, aufrechtes Bild (virtuell)', X(-30), 30); say(n, '✔ Lupe: Hinter der Linse laufen die Strahlen auseinander – das Auge sieht ein vergrößertes Bild auf der Kerzenseite.', true); tickOff('c'); }
    else say(n, 'Kein scharfes Bild auf dem Schirm – egal wo. Schau durch die Linse!');
  };
  draw();
});

// =============== SCHALL & WÄRME ===============
const lab_locate = L('🗺️ Leitstelle: Wo knallte es?', 'Drei Zeugen haben die Zeit zwischen Blitz und Knall gestoppt. Berechne für jeden die Entfernung (Schall: 340 m/s). Um jeden Zeugen wird ein Kreis gezeichnet – wo sich alle drei schneiden, wurde gezündet. Maßstab: 1 Kästchen = 100 m.', [
  { q: 'Warum braucht man drei Zeugen?', o: ['*Ein Abstand ergibt nur einen Kreis; zwei Kreise schneiden sich in zwei Punkten; der dritte entscheidet.', 'Weil zwei Zeugen lügen könnten.', 'Ein Zeuge reicht eigentlich.'], x: 'Dasselbe Prinzip nutzt GPS – mit Satelliten statt Zeugen.' },
  { q: 'Ein Zeuge hört den Knall 0,9 s nach dem Blitz. Wie weit ist er entfernt?', o: ['*Etwa 300 m', 'Etwa 30 m', 'Etwa 3 km'], x: '0,9 s · 340 m/s ≈ 306 m.' },
], (w, ready) => {
  const S = { x: 230, y: 150 }, Z = [['A', 80, 60], ['B', 480, 80], ['C', 260, 300]].map(([l, x, y]) => { const dm = Math.hypot(x - S.x, y - S.y) * 2, t = Math.round(dm / 340 * 100) / 100; return { l, x, y, t, d: Math.round(t * 340 / 10) * 10, ok: false }; });
  const c = cv(w, 560, 320), n = note(w), rows = el(w, 'div', 'gridTab');
  const tickOff = checks(w, n, [['a', 'Entfernung von Zeuge A'], ['b', 'Entfernung von Zeuge B'], ['c', 'Entfernung von Zeuge C']], '✔ Alle drei Kreise schneiden sich an Lagerhalle 7 – direkt neben dem ausgeräumten Lager!', ready);
  Z.forEach((z) => { const r = el(rows, 'div', 'labRow2'); el(r, 'b', null, `Zeuge ${z.l}: Knall nach ${de(z.t, 2)} s →`); shuffle([[z.d, 1], [Math.round(z.t * 1000 / 10) * 10, 0], [Math.round(z.t * 100), 0]]).forEach(([v, ok]) => btn(r, `${v} m`, () => { if (!ok) return say(n, `✘ Zeuge ${z.l}: Entfernung = Zeit · 340 m/s.`, false); z.ok = true; tickOff(z.l.toLowerCase()); say(n, `✔ Zeuge ${z.l}: ${de(z.t, 2)} s · 340 m/s ≈ ${z.d} m.`, true); draw(); }, 'chip')); });
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 320); c.strokeStyle = 'rgba(255,255,255,.06)'; for (let x = 0; x < 560; x += 50) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 320); c.stroke(); } for (let y = 0; y < 320; y += 50) { c.beginPath(); c.moveTo(0, y); c.lineTo(560, y); c.stroke(); }
    c.fillStyle = '#343a40'; [[200, 120, 60, 50], [330, 200, 80, 60], [60, 200, 90, 60], [380, 20, 90, 40]].forEach(([x, y, a, b]) => c.fillRect(x, y, a, b)); c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText('Lager', 214, 140);
    Z.forEach((z) => { c.fillStyle = '#4cc9f0'; c.beginPath(); c.arc(z.x, z.y, 7, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 12px system-ui'; c.fillText(z.l, z.x - 4, z.y - 10); if (z.ok) { c.strokeStyle = 'rgba(76,201,240,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(z.x, z.y, z.d / 2, 0, 7); c.stroke(); c.lineWidth = 1; } });
    if (Z.every((z) => z.ok)) { c.fillStyle = '#ff3b30'; c.beginPath(); c.arc(S.x, S.y, 9, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 12px system-ui'; c.fillText('💥 Lagerhalle 7', S.x + 12, S.y - 8); }
  };
  draw();
});

const lab_osc = L('🎛️ Tonstudio: Das Oszilloskop', 'Stell Frequenz und Amplitude des Tongenerators ein und beobachte das Oszillogramm. Rot gestrichelt: der aufgezeichnete Ton vom Skatepark. Stell ihn exakt nach (Zeitbasis 0,5 ms). Den Ton kannst du leise anhören.', [
  { q: 'Welche Periodendauer hat der 17-kHz-Ton?', o: ['*Etwa 0,06 ms', 'Etwa 17 ms', 'Etwa 1,7 s'], x: 'T = 1 : f = 1 : 17 000 Hz ≈ 0,000059 s.' },
  { q: 'Was änderte sich im Oszillogramm, als du die Amplitude erhöht hast?', o: ['*Die Kurve wurde höher, der Abstand der Wellen blieb gleich.', 'Die Wellen rückten enger zusammen.', 'Nichts.'], x: 'Amplitude = Lautstärke, Frequenz = Tonhöhe.' },
], (w, ready) => {
  const F = [100, 440, 1000, 5000, 12000, 17000, 25000]; let f = 440, A = 2, tb = 5; const fs = new Set([f]); let ac = null;
  chipRow(w, 'Frequenz:', F.map((x) => [x >= 1000 ? `${x / 1000} kHz` : `${x} Hz`, x]), (v) => { f = v; fs.add(v); if (fs.size >= 3) tickOff('f'); draw(); }, 1);
  const r = el(w, 'div', 'labRow2'); el(r, 'b', null, 'Amplitude:'); btn(r, '−', () => { A = Math.max(1, A - 1); tickOff('a'); draw(); }, 'chip'); btn(r, '+', () => { A = Math.min(5, A + 1); tickOff('a'); draw(); }, 'chip');
  chipRow(w, 'Zeitbasis:', [['5 ms', 5], ['0,5 ms', 0.5]], (v) => { tb = v; draw(); }, 0);
  const r2 = el(w, 'div', 'labRow2'); btn(r2, '🔈 Leise anhören (1 s)', () => {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), gn = ac.createGain(); o.frequency.value = Math.min(f, 20000); gn.gain.value = 0.015 * A; o.connect(gn).connect(ac.destination); o.start(); o.stop(ac.currentTime + 1); } catch (e) { /* kein Audio */ }
    say(n, f > 20000 ? 'Ultraschall – das hört kein Mensch. (Abgespielt wird höchstens 20 kHz.)' : f >= 15000 ? 'Hörst du was? Junge Ohren meist ja, ältere oft nicht mehr.' : 'Ton läuft.');
  }, 'chip');
  const c = cv(w, 560, 200), n = note(w), info = el(w, 'div', 'gridTab');
  const tickOff = checks(w, n, [['f', 'Mindestens 3 Frequenzen ausprobieren'], ['a', 'Amplitude verändern'], ['m', 'Den Skatepark-Ton exakt nachstellen']], '✔ 17 kHz bei mittlerer Amplitude – ein „Mosquito“-Gerät. Hörbar fast nur für Jugendliche.', ready);
  const draw = () => {
    c.fillStyle = '#081c15'; c.fillRect(0, 0, 560, 200); c.strokeStyle = 'rgba(124,255,79,.12)'; for (let i = 0; i <= 10; i++) { c.beginPath(); c.moveTo(i * 56, 0); c.lineTo(i * 56, 200); c.stroke(); } for (let j = 0; j <= 8; j++) { c.beginPath(); c.moveTo(0, j * 25); c.lineTo(560, j * 25); c.stroke(); }
    const wave = (ff, AA, col, dash) => { c.strokeStyle = col; c.lineWidth = 2; c.setLineDash(dash || []); c.beginPath(); for (let x = 0; x <= 560; x++) { const t = x / 560 * tb / 1000, y = 100 - Math.sin(2 * Math.PI * ff * t) * AA * 17; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.setLineDash([]); c.lineWidth = 1; };
    if (tb === 0.5) wave(17000, 3, 'rgba(255,59,48,.8)', [5, 4]);
    wave(f, A, '#7CFF4F');
    c.fillStyle = '#7CFF4F'; c.font = '12px ui-monospace, monospace'; c.fillText(`f = ${f} Hz   T = ${de(1000 / f, 3)} ms   Zeitbasis ${tb === 5 ? '5' : '0,5'} ms`, 10, 16);
    info.textContent = `Hörbar für: ${f > 20000 ? 'niemanden (Ultraschall)' : f >= 15000 ? 'meist nur Jugendliche' : 'alle'} · Lautstärke-Stufe ${A}`;
    if (f === 17000 && A === 3 && tb === 0.5) tickOff('m');
  };
  draw();
});

const lab_bimetal = L('🔧 Kältetechnik: Das Bimetall-Thermostat', 'Oben Messing, unten Stahl – fest verbunden. Ändere die Temperatur und beobachte den Streifen. Unter der Spitze sitzt der Kontakt der Kühlung, sein Abstand wird mit der Stellschraube eingestellt. Frozen King hat ihn verstellt.', [
  { q: 'Warum biegt sich der Streifen beim Erwärmen nach unten?', o: ['*Das Messing oben dehnt sich stärker aus als der Stahl unten.', 'Der Stahl wird schwerer.', 'Weil warme Luft nach unten drückt.'], x: 'Die längere Seite liegt außen in der Krümmung.' },
  { q: 'Warum sprang die Kühlung bei Frozen Kings Einstellung erst bei 15 °C an?', o: ['*Der Kontakt war zu weit weg – der Streifen musste sich viel stärker biegen.', 'Das Messing war kaputt.', 'Die Stromstärke war zu klein.'], x: 'Kleinerer Abstand → Kontakt schließt schon bei niedrigerer Temperatur.' },
], (w, ready) => {
  let T = 0, gap = 12.5; const tick0 = { on15: false }; let first = true;
  const r = el(w, 'div', 'labRow2'); el(r, 'b', null, 'Temperatur:'); const sl = el(r, 'input'); sl.type = 'range'; sl.min = -10; sl.max = 30; sl.step = 1; sl.value = T; sl.style.width = '240px'; const tv = el(r, 'b', null, '');
  const r2 = el(w, 'div', 'labRow2'); el(r2, 'b', null, 'Stellschraube:'); btn(r2, 'Kontakt näher', () => { gap = Math.max(3, gap - 0.5); first = false; draw(); }, 'chip'); btn(r2, 'Kontakt weiter weg', () => { gap = Math.min(15, gap + 0.5); first = false; draw(); }, 'chip');
  const c = cv(w, 560, 200), n = note(w);
  const tickOff = checks(w, n, [['b', 'Erwärmen und abkühlen: Biegung beobachten'], ['s', 'Herausfinden, ab wann die sabotierte Kühlung anspringt'], ['k', 'Die Schraube so einstellen, dass die Kühlung ab 4 °C läuft']], '✔ Thermostat repariert: Ab 4 °C kühlt es – der Fisch bleibt frisch.', ready);
  let lo = 0, hi = 0;
  sl.oninput = () => { T = +sl.value; lo = Math.min(lo, T); hi = Math.max(hi, T); if (hi - lo >= 15) tickOff('b'); draw(); };
  const draw = () => {
    const defl = (T + 10) * 0.5, on = defl >= gap, Ton = -10 + gap * 2;
    tv.textContent = `${T} °C`;
    if (on && gap === 12.5) { tickOff('s'); first = false; say(n, `Kühlung AN erst bei ${Ton} °C – viel zu warm für Fisch!`, false); return drawOnly(defl, on); }
    if (on && T === 4 && Ton === 4) { tickOff('k'); say(n, '✔ Bei 4 °C schließt der Kontakt – genau richtig.', true); }
    else if (!on) say(n, `Kühlung AUS · Kontakt schließt bei ${first ? '?' : Ton + ' °C'}`); else say(n, `Kühlung AN (Schaltpunkt ${Ton} °C)`);
    drawOnly(defl, on);
  };
  const drawOnly = (defl, on) => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    c.fillStyle = '#6c757d'; c.fillRect(40, 50, 40, 60);
    const L0 = 380, k = defl * 6 / L0;
    for (const [off, col] of [[-5, '#d4a373'], [5, '#adb5bd']]) { c.strokeStyle = col; c.lineWidth = 10; c.beginPath(); c.moveTo(80, 80 + off); for (let s = 0; s <= L0; s += 10) c.lineTo(80 + s, 80 + off + k * s * s / L0 * 1); c.stroke(); }
    c.lineWidth = 1; const tipY = 80 + k * L0 + 10;
    const k2 = 0; void k2; const cy = 80 + 10 + gap * 6; c.fillStyle = on ? '#7CFF4F' : '#e63946'; c.fillRect(440, Math.min(cy, 196), 40, 6); c.fillRect(456, Math.min(cy, 196), 8, 200);
    c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText('Messing', 90, 62); c.fillText('Stahl', 90, 108); c.fillText(`Kühlung: ${on ? 'AN ❄' : 'AUS'}`, 20, 190);
    void tipY;
  };
  draw();
});

const lab_insul = L('🧊 Physiklabor: Die perfekte Kühlbox', 'Paco braucht eine Box, in der das Eis (−18 °C) drei Stunden in der Mittagssonne (30 °C) unter 0 °C bleibt. Wähle Wand, Deckel und Außenseite und starte den Test. Die Kurven werden gesammelt.', [
  { q: 'Warum hielt die Styroporbox mit schwarzer Außenseite knapp nicht durch?', o: ['*Schwarz nimmt mehr Wärmestrahlung der Sonne auf.', 'Schwarz leitet Wärme besser.', 'Schwarz lässt Luft durch.'], x: 'Weiß oder Alufolie reflektieren die Strahlung.' },
  { q: 'Was bewirkt der Deckel vor allem?', o: ['*Er verhindert, dass warme Luft hinein- und kalte herausströmt (Wärmeströmung).', 'Er reflektiert die Strahlung.', 'Er leitet die Wärme ab.'], x: 'Ohne Deckel half selbst Styropor nicht.' },
], (w, ready) => {
  const WALL = [['Pappe', 3], ['Holz', 4], ['Styropor', 10], ['Aluminium', 0.6]], SKIN = [['weiß', 33], ['schwarz', 40], ['Alufolie', 31]];
  let wi = 0, lid = true, si = 0; const curves = [], cfg = new Set(); const cols = ['#ff6b6b', '#ffd23f', '#4cc9f0', '#7CFF4F', '#c77dff'];
  chipRow(w, 'Wand:', WALL.map((x, i) => [x[0], i]), (v) => { wi = v; }, 0);
  chipRow(w, 'Deckel:', [['zu', true], ['offen', false]], (v) => { lid = v; }, 0);
  chipRow(w, 'Außen:', SKIN.map((x, i) => [x[0], i]), (v) => { si = v; }, 0);
  const b = el(w, 'div', 'labRow2'), c = cv(w, 560, 200), n = note(w);
  const tickOff = checks(w, n, [['p', 'Mister Frosts Pappbox testen'], ['v', 'Mindestens 4 verschiedene Boxen testen'], ['h', 'Eine Box finden, die 3 Stunden durchhält']], '✔ Styropor, Deckel zu, helle oder spiegelnde Außenseite – so bleibt Pacos Eis kalt.', ready);
  btn(b, '☀️ 4 Stunden Sonne testen', () => {
    const R = WALL[wi][1] * (lid ? 1 : 0.4), Te = SKIN[si][1], tau = 0.8, pts = []; let hold = null;
    for (let t = 0; t <= 4.001; t += 0.1) { const T = Te + (-18 - Te) * Math.exp(-t / (R * tau)); pts.push([t, T]); if (hold == null && T >= 0) hold = t; }
    const name = `${WALL[wi][0]}, ${lid ? 'zu' : 'offen'}, ${SKIN[si][0]}`; curves.push({ pts, col: cols[curves.length % 5], name: `${name}: ${hold == null ? '> 4 h' : de(hold) + ' h'}` }); if (curves.length > 5) curves.shift();
    cfg.add(name); if (wi === 0) tickOff('p'); if (cfg.size >= 4) tickOff('v'); if (hold == null || hold >= 3) tickOff('h');
    say(n, hold == null || hold >= 3 ? `✔ ${name}: Das Eis bleibt ${hold == null ? 'über 4' : de(hold)} Stunden gefroren.` : `✘ ${name}: Schon nach ${de(hold)} h über 0 °C – das Eis schmilzt.`, hold == null || hold >= 3);
    plot(c, 560, 200, curves.map((k) => ({ pts: k.pts, col: k.col, name: k.name })), 4, 32, 't in h', 'T in °C', [{ y: 0, t: '0 °C: Eis schmilzt', col: '#ff6b6b' }], -20);
  }, 'pb main');
  plot(c, 560, 200, [], 4, 32, 't in h', 'T in °C', [{ y: 0, t: '0 °C: Eis schmilzt', col: '#ff6b6b' }], -20);
});

// =============== SINNESORGANE ===============
const lab_eye = L('👁️ Augenpraxis: Das Augenmodell', 'Teil 1: Stell die Linse so ein, dass Laterne (fern) und Handy (nah) scharf auf der Netzhaut abgebildet werden. Teil 2: Ändere die Helligkeit und beobachte die Pupille. Teil 3: Test für den blinden Fleck.', [
  { q: 'Was passierte mit der Linse, als du aufs Handy geschaut hast?', o: ['*Sie wurde runder und brach das Licht stärker.', 'Sie wurde flacher.', 'Sie blieb gleich.'], x: 'Akkommodation: Nahsicht = runde Linse.' },
  { q: 'Warum verschwand beim Test der Punkt?', o: ['*Sein Bild fiel auf den blinden Fleck – dort gibt es keine Sinneszellen.', 'Das Auge war müde.', 'Der Punkt war zu klein.'], x: 'An dieser Stelle verlässt der Sehnerv das Auge.' },
], (w, ready) => {
  let near = false, P = 0.5, light = 0.5; const need = () => (near ? 0.8 : 0.2);
  chipRow(w, 'Blick auf:', [['Laterne (12 m)', false], ['Handy (25 cm)', true]], (v) => { near = v; draw(); }, 0);
  const r = el(w, 'div', 'labRow2'); el(r, 'b', null, 'Linse: flach'); const sl = el(r, 'input'); sl.type = 'range'; sl.min = 0; sl.max = 100; sl.value = 50; sl.style.width = '200px'; el(r, 'b', null, 'rund');
  const r2 = el(w, 'div', 'labRow2'); el(r2, 'b', null, 'Helligkeit: dunkel'); const sl2 = el(r2, 'input'); sl2.type = 'range'; sl2.min = 0; sl2.max = 100; sl2.value = 50; sl2.style.width = '200px'; el(r2, 'b', null, 'hell');
  const c = cv(w, 560, 200), n = note(w), r3 = el(w, 'div', 'labRow2');
  el(r3, 'span', null, 'Blinder Fleck: Halte das Handy auf Armlänge, schließe das linke Auge, schau mit dem rechten auf das Kreuz ✚ und bewege das Handy langsam näher.');
  const bs = btn(r3, '● ist verschwunden!', () => { tickOff('f'); say(n, '✔ Genau: Der Punkt fiel auf den blinden Fleck.', true); }, 'chip');
  const tickOff = checks(w, n, [['fe', 'Laterne scharf stellen'], ['na', 'Handy scharf stellen'], ['p', 'Pupille: ganz dunkel und ganz hell ausprobieren'], ['f', 'Blinden Fleck finden']], '✔ Akkommodation, Pupillenreflex, blinder Fleck – die Zeugin konnte den Täter sehen.', ready);
  let dk = false, br = false;
  sl.oninput = () => { P = sl.value / 100; draw(); }; sl2.oninput = () => { light = sl2.value / 100; if (light < 0.1) dk = true; if (light > 0.9) br = true; if (dk && br) tickOff('p'); draw(); };
  const draw = () => {
    const err = (P - need()) * 260, sharp = Math.abs(err) < 14;
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    c.fillStyle = '#f1faee'; c.beginPath(); c.arc(330, 100, 85, 0, 7); c.fill(); c.fillStyle = '#ffccd5'; c.beginPath(); c.arc(330, 100, 80, -1.1, 1.1); c.lineTo(330, 100); c.fill(); c.fillStyle = '#f1faee'; c.beginPath(); c.arc(330, 100, 74, 0, 7); c.fill();
    c.fillStyle = '#e63946'; c.font = '10px system-ui'; c.fillText('Netzhaut', 380, 190);
    const pup = 6 + (1 - light) * 22; c.fillStyle = '#4361ee'; c.fillRect(244, 100 - 40, 6, 40 - pup); c.fillRect(244, 100 + pup, 6, 40 - pup);
    const lw = 8 + P * 22; c.fillStyle = 'rgba(202,240,248,.9)'; c.beginPath(); c.ellipse(262, 100, lw / 2, 34, 0, 0, 7); c.fill();
    const fx = 410 - err; c.strokeStyle = 'rgba(255,210,63,.8)'; for (const y0 of [-pup + 2, 0, pup - 2]) { c.beginPath(); c.moveTo(near ? 120 : 20, near ? 100 + y0 * 0.2 : 100 + y0); c.lineTo(262, 100 + y0); c.lineTo(fx, 100); c.lineTo(fx + (fx - 262) * 0.2, 100 - y0 * 0.2); c.stroke(); }
    c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText(near ? '📱' : '🏮', near ? 110 : 10, 104); c.fillText(sharp ? '✔ scharf' : err > 0 ? 'Bild vor der Netzhaut' : 'Bild hinter der Netzhaut', 20, 24); c.fillText(`Pupille ${de(2 + (1 - light) * 6, 0)} mm`, 20, 190);
    if (sharp) tickOff(near ? 'na' : 'fe');
    // Blinder-Fleck-Karte
    c.fillStyle = '#fff'; c.fillRect(470, 20, 80, 40); c.fillStyle = '#111'; c.font = 'bold 18px system-ui'; c.fillText('✚', 478, 47); c.beginPath(); c.arc(532, 40, 6, 0, 7); c.fill();
  };
  draw(); void bs;
});

const lab_glasses = L('👓 Optiker: Der Sehtest', 'Wähle ein Auge und eine Brillenlinse. Die Strahlen zeigen, wo das Bild entsteht; die Sehtafel zeigt, wie scharf die Person sieht. Probier auch Berts „Einheitsbrille“ (+4 dpt) am gesunden Auge.', [
  { q: 'Welche Linse half dem kurzsichtigen Auge?', o: ['*Eine Zerstreuungslinse (−2 dpt)', 'Eine Sammellinse (+2 dpt)', 'Gar keine'], x: 'Sie lässt die Strahlen etwas auseinanderlaufen – das Bild rückt nach hinten auf die Netzhaut.' },
  { q: 'Warum machte Berts +4-Brille das gesunde Auge unscharf?', o: ['*Sie bricht zusätzlich – das Bild entsteht vor der Netzhaut.', 'Sie lässt zu wenig Licht durch.', 'Sie ist zu schwer.'], x: 'Ein gesundes Auge braucht keine Zusatzbrechung.' },
], (w, ready) => {
  const EYE = [['gesund', 0], ['kurzsichtig', 2], ['weitsichtig', -2]]; let ei = 1, lens = 0;
  chipRow(w, 'Auge:', EYE.map((x, i) => [x[0], i]), (v) => { ei = v; draw(); }, 1);
  chipRow(w, 'Brille:', [['keine', 0], ['−4 dpt', -4], ['−2 dpt', -2], ['−1 dpt', -1], ['+1 dpt', 1], ['+2 dpt', 2], ['+4 dpt', 4]], (v) => { lens = v; draw(); }, 0);
  const c = cv(w, 560, 200), n = note(w);
  const tickOff = checks(w, n, [['k', 'Das kurzsichtige Auge korrigieren'], ['w', 'Das weitsichtige Auge korrigieren'], ['b', 'Berts +4-Brille am gesunden Auge testen']], '✔ Jede Brille muss genau zum Auge passen – Berts Einheitsbrillen sind gefährlich.', ready);
  const draw = () => {
    const off = EYE[ei][1] + lens, sharp = off === 0, fx = 420 - off * 22;
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    const len = ei === 1 ? 175 : ei === 2 ? 135 : 155; c.fillStyle = '#f1faee'; c.beginPath(); c.ellipse(265 + len / 2, 100, len / 2, 70, 0, 0, 7); c.fill(); c.strokeStyle = '#e63946'; c.lineWidth = 3; c.beginPath(); c.ellipse(265 + len / 2, 100, len / 2, 70, 0, -0.6, 0.6); c.stroke(); c.lineWidth = 1;
    const ex = 265 + len; c.fillStyle = 'rgba(202,240,248,.9)'; c.beginPath(); c.ellipse(285, 100, 9, 34, 0, 0, 7); c.fill();
    if (lens) { c.strokeStyle = lens > 0 ? '#ffd23f' : '#4cc9f0'; c.lineWidth = 3; c.beginPath(); if (lens > 0) c.ellipse(215, 100, 7, 40, 0, 0, 7); else { c.moveTo(208, 60); c.quadraticCurveTo(218, 100, 208, 140); c.moveTo(222, 60); c.quadraticCurveTo(212, 100, 222, 140); } c.stroke(); c.lineWidth = 1; }
    const fxx = ex - (ex - 285) + (fx - 420) * -1 + (ex - 285); const focus = ex - off * 22;
    c.strokeStyle = 'rgba(255,210,63,.85)'; for (const y0 of [-28, 0, 28]) { c.beginPath(); c.moveTo(20, 100 + y0); c.lineTo(285, 100 + y0); c.lineTo(focus, 100); c.lineTo(focus + (focus - 285) * 0.25, 100 - y0 * 0.25); c.stroke(); }
    c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText(sharp ? '✔ Bild genau auf der Netzhaut' : off > 0 ? 'Bild vor der Netzhaut' : 'Bild hinter der Netzhaut', 20, 24);
    c.save(); c.filter = `blur(${Math.abs(off) * 1.5}px)`; c.fillStyle = '#fff'; c.fillRect(470, 130, 80, 60); c.fillStyle = '#111'; c.font = 'bold 22px system-ui'; c.fillText('E F P', 474, 158); c.font = 'bold 12px system-ui'; c.fillText('T O Z L', 482, 180); c.restore();
    if (sharp && ei === 1) tickOff('k'); if (sharp && ei === 2) tickOff('w'); if (ei === 0 && lens === 4) tickOff('b');
    say(n, sharp ? '✔ Scharf!' : `Unscharf (${off > 0 ? 'zu starke' : 'zu schwache'} Brechung).`, sharp); void fxx;
  };
  draw();
});

const lab_ear = L('👂 HNO-Praxis: Ohrmodell und Lärmrechner', 'Teil 1: Schick die Schallwelle durchs Ohr – tippe die Stationen in der richtigen Reihenfolge an. Teil 2: Wie lange darf man bei welchem Pegel bleiben (85 dB = 8 h, pro +3 dB halbe Zeit)? Simuliere dann eine Nacht im Bass Cave.', [
  { q: 'Wie lange ist man bei 100 dB noch im Rahmen?', o: ['*Etwa 15 Minuten', 'Etwa 2 Stunden', 'Etwa 8 Stunden'], x: '8 h → 4 h (88) → 2 h (91) → 1 h (94) → 30 min (97) → 15 min (100).' },
  { q: 'Was passiert mit zerstörten Haarsinneszellen?', o: ['*Sie wachsen nicht nach – der Hörverlust bleibt.', 'Sie wachsen in einer Woche nach.', 'Andere Zellen übernehmen sofort.'], x: 'Deshalb: Ohrstöpsel und Pausen.' },
], (w, ready) => {
  const ST = [['Ohrmuschel', 40, 100], ['Gehörgang', 120, 100], ['Trommelfell', 190, 100], ['Hammer', 220, 85], ['Amboss', 245, 80], ['Steigbügel', 270, 95], ['Ovales Fenster', 292, 100], ['Schnecke', 340, 110], ['Hörnerv', 410, 90]];
  let k = 0, L2 = 85, dead = 0, raf = 0; const dot = { x: 40, y: 100 }; const tick = clock();
  const r = el(w, 'div', 'labRow2'), c = cv(w, 560, 190), n = note(w);
  const tickOff = checks(w, n, [['w', 'Schallweg vollständig'], ['z', 'Erlaubte Zeit bei 100 dB nachschlagen'], ['n', 'Eine Nacht im Bass Cave simulieren (115 dB, 4 h)']], '✔ Schall bis zur Schnecke verstanden – und gesehen, wie schnell Lärm Haarsinneszellen zerstört.', ready);
  const bs = shuffle(ST.map((s, i) => i).slice(1)).map((i) => btn(r, ST[i][0], () => {
    if (k >= ST.length - 1) return; if (i !== k + 1) return say(n, `✘ Nach „${ST[k][0]}“ kommt etwas anderes.`, false);
    k = i; bs.find((b) => b.textContent === ST[i][0]).disabled = true; say(n, `✔ ${ST[i][0]}`, true); if (k === ST.length - 1) tickOff('w');
  }, 'chip'));
  const allowed = (L) => 8 * 60 / Math.pow(2, (L - 85) / 3);
  chipRow(w, 'Pegel:', [['85 dB', 85], ['91 dB', 91], ['97 dB', 97], ['100 dB', 100], ['115 dB', 115]], (v) => { L2 = v; const m = allowed(v); if (v === 100) tickOff('z'); say(n, `${v} dB: erlaubt ca. ${m >= 60 ? de(m / 60, 1) + ' h' : m >= 1 ? Math.round(m) + ' min' : Math.round(m * 60) + ' s'}.`); }, 0);
  const r2 = el(w, 'div', 'labRow2'); btn(r2, '🎶 4 Stunden bei diesem Pegel', () => { const dose = 240 / allowed(L2); dead = Math.min(20, Math.max(0, Math.round(Math.log2(Math.max(1, dose)) * 2))); if (L2 === 115) tickOff('n'); say(n, dose <= 1 ? 'Im Rahmen – die Haarsinneszellen erholen sich.' : `Lärmdosis ${Math.round(dose)}-fach überschritten: ${dead} von 20 Haarsinneszellen geschädigt.`, dose <= 1); }, 'chip');
  btn(r2, '🔄 Neue Ohren', () => { dead = 0; }, 'chip');
  const frame = () => {
    const dt = tick(); dot.x += (ST[k][1] - dot.x) * Math.min(1, dt * 5); dot.y += (ST[k][2] - dot.y) * Math.min(1, dt * 5);
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 190);
    c.fillStyle = '#e5989b'; c.beginPath(); c.ellipse(40, 100, 20, 45, 0, 0, 7); c.fill(); c.fillStyle = '#b5838d'; c.fillRect(60, 92, 130, 16); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(190, 80); c.lineTo(190, 120); c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#ddd'; [[220, 85], [245, 80], [270, 95]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); });
    c.strokeStyle = '#ffb4a2'; c.lineWidth = 8; c.beginPath(); for (let a = 0; a < 12; a += 0.2) { const rr = 30 - a * 2.2; const x = 340 + Math.cos(a) * rr, y = 110 + Math.sin(a) * rr; a ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.lineWidth = 1;
    c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.beginPath(); c.moveTo(365, 100); c.lineTo(440, 80); c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#4cc9f0'; c.beginPath(); c.arc(dot.x, dot.y, 7, 0, 7); c.fill();
    for (let i = 0; i < 20; i++) { const x = 30 + i * 12, ok = i >= dead; c.strokeStyle = ok ? '#7CFF4F' : '#ff6b6b'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 182); c.lineTo(ok ? x : x + 6, ok ? 160 : 176); c.stroke(); }
    c.lineWidth = 1; c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText('Haarsinneszellen', 280, 178);
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_touch = L('✋ Tresorwerkstatt: Wie fein ist die Haut?', 'Teil 1: Zweipunkttest – stell den Abstand der Zirkelspitzen ein und tippe auf „Aufsetzen“. Die Testperson sagt, ob sie einen oder zwei Punkte spürt. Finde für mindestens drei Körperstellen die Schwelle (auf ±5 mm genau). Teil 2: Drei-Schalen-Versuch.', [
  { q: 'Wo war die Zweipunktschwelle am kleinsten?', o: ['*An der Fingerspitze', 'Am Rücken', 'Am Unterarm'], x: 'Dort liegen die Tastkörperchen am dichtesten.' },
  { q: 'Warum fühlte sich das lauwarme Wasser für beide Hände verschieden an?', o: ['*Der Temperatursinn meldet Veränderungen gegenüber der vorherigen Hauttemperatur.', 'Die Hände sind verschieden groß.', 'Das Wasser war ungleich warm.'], x: 'Die kalte Hand wird erwärmt (fühlt „warm“), die warme abgekühlt (fühlt „kalt“).' },
], (w, ready) => {
  const PART = [['Fingerspitze', 3], ['Lippe', 5], ['Handfläche', 10], ['Unterarm', 35], ['Rücken', 50]];
  let pi = 0, d = 20; const rec = PART.map(() => ({ one: [], two: [] })), found = new Set();
  chipRow(w, 'Körperstelle:', PART.map((p, i) => [p[0], i]), (v) => { pi = v; draw(); }, 0);
  const r = el(w, 'div', 'labRow2'); el(r, 'b', null, 'Abstand:'); const sl = el(r, 'input'); sl.type = 'range'; sl.min = 1; sl.max = 70; sl.value = d; sl.style.width = '220px'; const dv = el(r, 'b', null, '');
  sl.oninput = () => { d = +sl.value; draw(); };
  btn(r, '📍 Aufsetzen', () => {
    const two = d >= PART[pi][1]; (two ? rec[pi].two : rec[pi].one).push(d);
    const lo = Math.max(0, ...rec[pi].one), hi = Math.min(99, ...rec[pi].two);
    say(n, `${PART[pi][0]}, ${d} mm: „Ich spüre ${two ? 'ZWEI Punkte' : 'nur EINEN Punkt'}.“`, two);
    if (rec[pi].one.length && rec[pi].two.length && hi - lo <= 5 && !found.has(pi)) { found.add(pi); say(n, `✔ Schwelle ${PART[pi][0]}: zwischen ${lo} und ${hi} mm.`, true); if (found.size >= 3) tickOff('z'); }
    draw();
  }, 'pb main');
  const c = cv(w, 560, 170), n = note(w), r2 = el(w, 'div', 'labRow2');
  const tickOff = checks(w, n, [['z', 'Zweipunktschwelle für 3 Körperstellen finden'], ['s', 'Drei-Schalen-Versuch durchführen']], '✔ Fingerspitzen sind extrem fein – und der Temperatursinn vergleicht nur. Feinfinger hat das ausgenutzt.', ready);
  let st = 0; const S3 = ['Linke Hand ins Eiswasser, rechte ins heiße Wasser (je 1 Minute)', 'Jetzt beide Hände ins lauwarme Wasser'];
  const sb = btn(r2, '🥣 ' + S3[0], () => { if (st === 0) { st = 1; sb.textContent = '🥣 ' + S3[1]; say(n, 'Links: eiskalt. Rechts: heiß. Die Haut gewöhnt sich an die Temperaturen …'); } else { st = 2; sb.disabled = true; tickOff('s'); say(n, '✔ Links fühlt sich das lauwarme Wasser WARM an, rechts KALT – obwohl es dasselbe Wasser ist!', true); } draw(); }, 'chip');
  const draw = () => {
    dv.textContent = `${d} mm`;
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 170); c.fillStyle = '#e0ac69'; c.fillRect(20, 60, 240, 50);
    c.fillStyle = '#111'; c.beginPath(); c.arc(140 - d * 1.5, 85, 4, 0, 7); c.arc(140 + d * 1.5, 85, 4, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText(PART[pi][0], 20, 50);
    // Balken der gefundenen Schwellen
    c.fillText('Gefundene Schwellen (mm):', 300, 24);
    PART.forEach((p, i) => { c.fillStyle = '#9ab'; c.fillText(p[0], 300, 46 + i * 24); if (found.has(i)) { c.fillStyle = '#7CFF4F'; c.fillRect(390, 36 + i * 24, p[1] * 3, 12); c.fillStyle = '#fff'; c.fillText(`≈ ${p[1]}`, 394 + p[1] * 3, 46 + i * 24); } });
    c.fillStyle = st === 2 ? '#ffd23f' : '#9ab'; c.fillText(st === 2 ? 'Links: „warm“ · Rechts: „kalt“' : '', 20, 150);
  };
  draw();
});

// =============== GENETIK 4 & 5 (seit v29 in der Missionsmaschine) ===============
const klG = () => K.isKlein('genetik');
const lab_mendel = L('📒 Verdes Zuchtbuch: Kreuzungs-Simulator', 'Wähle die Erbanlagen von Mutter- und Vaterpflanze und säe 100 Samen aus. Probier die drei Kreuzungen aus der Liste – das Zuchtbuch hakt sie ab.', () => klG() ? [
  { q: 'Vv × Vv: Wie viele der Nachkommen sind ungefähr grün?', o: ['*Etwa ein Viertel', 'Etwa die Hälfte', 'Keine'], x: 'Nur vv ist grün – das ist eins von vier Feldern im Kreuzungsschema.' },
  { q: 'Warum sind bei VV × vv alle Nachkommen violett?', o: ['*Alle bekommen ein V und ein v – das dominante V setzt sich durch.', 'Weil die Mutterpflanze stärker ist.', 'Weil das Grün ausstirbt.'], x: 'Alle F1-Pflanzen sind Vv und sehen gleich aus (Uniformitätsregel).' },
] : [
  { q: 'Du säst Vv × Vv und zählst 71 violette und 29 grüne Pflanzen. Warum nicht genau 75 : 25?', o: ['*Jede Befruchtung ist Zufall – 3 : 1 ist eine Wahrscheinlichkeit, die sich erst bei sehr vielen Nachkommen genau zeigt.', 'Mendels Regeln gelten nur für Erbsen.', 'Bei der Aussaat ist eine Mutation passiert.'], x: 'Je mehr Nachkommen man zählt, desto näher liegt das Ergebnis am erwarteten Verhältnis. Mendel zählte deshalb Tausende Erbsen.' },
  { q: 'Eine violette Pflanze × vv ergibt 50 violette und 48 grüne Nachkommen. Welchen Genotyp hat die violette Pflanze?', o: ['*Vv', 'VV', 'vv'], x: 'Testkreuzung: Nur Vv × vv liefert etwa 1 : 1. Wäre sie VV, wären alle Nachkommen violett.' },
], (w, ready) => {
  const G = ['VV', 'Vv', 'vv']; let mo = 0, fa = 2, seeds = null;
  const c = cv(w, 560, 210), n = note(w);
  const rM = el(w, 'div', 'labRow2'), rF = el(w, 'div', 'labRow2'), rA = el(w, 'div', 'labRow2');
  const tick = checks(w, n, [['p', 'Reinerbig × reinerbig: VV × vv (die F1)'], ['f', 'F1 × F1: Vv × Vv (die F2)'], ['t', 'Testkreuzung: Vv × vv']], '✔ Alle drei Kreuzungen stehen im Zuchtbuch: Uniformität, Spaltung 3 : 1 und Testkreuzung 1 : 1.', ready);
  const comb = (a, b) => (a === 'V' ? a + b : b === 'V' ? b + a : a + b);
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 210);
    const gm = [...G[mo]], gf = [...G[fa]], X0 = 64, Y0 = 52, S = 64;
    c.textAlign = 'left'; c.font = 'bold 14px system-ui'; c.fillStyle = '#fff'; c.fillText(`♀ ${G[mo]}  ×  ♂ ${G[fa]}`, 14, 22);
    c.textAlign = 'center'; c.fillStyle = '#ffd23f';
    gf.forEach((a, j) => c.fillText(a, X0 + S * j + S / 2, Y0 - 8));
    gm.forEach((a, i) => c.fillText(a, X0 - 16, Y0 + S * i + S / 2 + 5));
    let vc = 0;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const g = comb(gm[i], gf[j]), v = g.includes('V'); if (v) vc++;
      c.fillStyle = v ? '#7b2cbf' : '#2d6a4f'; c.fillRect(X0 + S * j + 2, Y0 + S * i + 2, S - 4, S - 4);
      c.fillStyle = '#fff'; c.fillText(g, X0 + S * j + S / 2, Y0 + S * i + S / 2 + 5);
    }
    const RX = 240; c.textAlign = 'left';
    if (!seeds) { c.fillStyle = '#9ab'; c.font = '13px system-ui'; c.fillText('Tippe auf „100 Samen säen“.', RX, 100); return; }
    for (let k = 0; k < 100; k++) { c.fillStyle = seeds.list[k] ? '#c77dff' : '#52b788'; c.beginPath(); c.arc(RX + 6 + (k % 20) * 15, 42 + Math.floor(k / 20) * 15, 5.5, 0, 7); c.fill(); }
    c.font = 'bold 14px system-ui'; c.fillStyle = '#c77dff'; c.fillText(`violett: ${seeds.v}`, RX, 138); c.fillStyle = '#52b788'; c.fillText(`grün: ${seeds.g}`, RX + 130, 138);
    c.font = '13px system-ui'; c.fillStyle = '#fff';
    c.fillText(`Laut Schema erwartet: ${vc === 4 ? 'alle violett' : vc === 0 ? 'alle grün' : vc === 3 ? '3 violett : 1 grün' : '1 violett : 1 grün'}`, RX, 162);
    if (!klG()) c.fillText(`Genotypen: VV ${seeds.n.VV} · Vv ${seeds.n.Vv} · vv ${seeds.n.vv}`, RX, 184);
  };
  const chips = (row, label, get, set) => { el(row, 'b', null, label); const bs = G.map((g, i) => btn(row, g, () => { set(i); seeds = null; bs.forEach((b, k) => b.classList.toggle('on', k === i)); draw(); }, 'chip mono')); bs[get()].classList.add('on'); };
  chips(rM, '♀ Mutter:', () => mo, (i) => { mo = i; });
  chips(rF, '♂ Vater:', () => fa, (i) => { fa = i; });
  btn(rA, '🌱 100 Samen säen', () => {
    const gm = G[mo], gf = G[fa], list = [], cnt = { VV: 0, Vv: 0, vv: 0 };
    for (let k = 0; k < 100; k++) { const g = comb(gm[Math.random() < 0.5 ? 0 : 1], gf[Math.random() < 0.5 ? 0 : 1]); cnt[g]++; list.push(g.includes('V')); }
    seeds = { list, n: cnt, v: list.filter(Boolean).length, g: list.filter((x) => !x).length }; draw();
    const pair = [gm, gf].sort().join('×');
    if (pair === 'VV×vv') { say(n, `Alle ${seeds.v} Pflanzen violett – alle sind Vv. Uniformitätsregel!`, true); tick('p'); }
    else if (pair === 'Vv×Vv') { say(n, `${seeds.v} violett, ${seeds.g} grün – ungefähr 3 : 1. Das rezessive Grün taucht wieder auf (Spaltungsregel).`, true); tick('f'); }
    else if (pair === 'Vv×vv') { say(n, `${seeds.v} violett, ${seeds.g} grün – ungefähr 1 : 1. So erkennt man eine mischerbige Pflanze.`, true); tick('t'); }
    else say(n, `${seeds.v} violett, ${seeds.g} grün. Probier auch die Kreuzungen aus der Liste.`);
  }, 'pb main');
  draw();
});

const SPL = [{ l: 'AUGGCUCUG', ex: true }, { l: 'GUAAGU…CAG', ex: false }, { l: 'UGGAUG', ex: true }, { l: 'GUGAGU…UUAG', ex: false }, { l: 'CGCUAA', ex: true }];
const lab_splice = L('🔬 Labor der Hafenpolizei', 'In der Kapsel steckt Helix’ Material. Am Mikroskop-Monitor kannst du nachspielen, was mit einer Abschrift im Zellkern passiert.', () => klG() ? [
  { q: 'Warum verlässt die DNA selbst nie den Zellkern?', o: ['*Sie bleibt geschützt im Zellkern – nur die mRNA-Abschrift wandert hinaus.', 'Sie ist zu schwer.', 'Sie zerfällt sofort.'], x: 'Wie ein wertvolles Buch im Tresor: Hinaus geht nur die Kopie.' },
  { q: 'Wo wird das Insulin zusammengebaut?', o: ['*Am Ribosom im Zellplasma', 'Im Zellkern', 'In der Zellmembran'], x: 'Das Ribosom liest die mRNA und verknüpft die Aminosäuren zum Protein (Translation).' },
] : [
  { q: 'Die reife mRNA ist viel kürzer als das Insulin-Gen. Warum?', o: ['*Beim Spleißen wurden die Introns entfernt.', 'Die RNA-Polymerase hat Basen vergessen.', 'Das Ribosom hat ein Stück abgebissen.'], x: 'Nur die Exons bleiben übrig und werden verbunden. Introns können viel länger sein als die Exons.' },
  { q: 'Helix will Insulin in Bakterien herstellen. Warum reicht dafür nicht das Gen aus menschlicher DNA?', o: ['*Bakterien können nicht spleißen – sie brauchen eine Gen-Kopie ohne Introns (cDNA).', 'Bakterien haben keine Ribosomen.', 'Bakterien lesen den genetischen Code anders.'], x: 'Darum wird die reife mRNA mit reverser Transkriptase in cDNA umgeschrieben.' },
], (w, ready) => {
  const c = cv(w, 560, 190), n = note(w), row = el(w, 'div', 'labRow2'); let raf = 0, t = 0; const tick0 = clock();
  if (klG()) {
    const ORDER = ['RNA-Polymerase liest das Gen ab', 'mRNA verlässt den Zellkern', 'Ribosom liest die mRNA', 'Aminosäurekette faltet sich zum Insulin'];
    let st = 0;
    const frame = () => {
      t += tick0(); c.fillStyle = '#fdf0d5'; c.fillRect(0, 0, 560, 190);
      c.fillStyle = '#e9c46a'; c.beginPath(); c.ellipse(140, 95, 110, 78, 0, 0, 7); c.fill(); c.strokeStyle = '#b08968'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#5c4a32'; c.font = 'bold 12px system-ui'; c.textAlign = 'center'; c.fillText('Zellkern', 140, 32); c.fillText('Zellplasma', 430, 20);
      c.strokeStyle = '#3a86ff'; c.lineWidth = 4; c.beginPath(); for (let x = 70; x <= 210; x += 4) c.lineTo(x, 110 + Math.sin(x / 9) * 8); c.stroke();
      c.fillStyle = '#3a86ff'; c.fillText('DNA (Gen)', 140, 140);
      const mx = st === 2 ? Math.min(330, 90 + t * 240) : st >= 3 ? 330 : 90, my = st >= 2 ? 80 : 70;
      if (st >= 1) { const len = st === 1 ? Math.min(1, t) : 1; c.strokeStyle = '#e63946'; c.lineWidth = 4; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + 100 * len, my); c.stroke(); c.fillStyle = '#e63946'; c.fillText('mRNA', mx + 50, my - 8); }
      if (st >= 3) { const rx = 330 + Math.min(80, t * 60); c.fillStyle = '#6c757d'; c.beginPath(); c.ellipse(rx, 72, 22, 14, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(rx, 92, 26, 13, 0, 0, 7); c.fill(); c.fillStyle = '#2b2d42'; c.fillText('Ribosom', rx, 122); }
      if (st >= 3) { const k = st >= 4 ? 8 : Math.min(8, Math.floor(t * 3)); for (let i = 0; i < k; i++) { const a = st >= 4 ? i * 0.8 : 0, x = st >= 4 ? 470 + Math.cos(a) * 18 : 360 + i * 12, y = st >= 4 ? 150 + Math.sin(a) * 14 : 50 - i * 2; c.fillStyle = ['#ffd23f', '#06d6a0', '#ef476f', '#118ab2'][i % 4]; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); } }
      if (st >= 4) { c.fillStyle = '#2b2d42'; c.fillText('Insulin ✔', 470, 182); }
      raf = requestAnimationFrame(frame);
    };
    for (const s of shuffle(ORDER)) btn(row, s, () => {
      if (st >= 4) return;
      if (s !== ORDER[st]) return say(n, `✘ Das kommt noch nicht dran. ${st === 0 ? 'Zuerst muss von der DNA eine Abschrift gemacht werden.' : `Nach „${ORDER[st - 1]}“ kommt ein anderer Schritt.`}`, false);
      st++; t = 0; say(n, `✔ ${s}.`, true);
      if (st === 4) setTimeout(() => { say(n, '✔ Vom Gen zum Protein: Transkription im Zellkern, Translation am Ribosom.', true); ready(); }, 900);
    }, 'chip');
    frame(); return () => cancelAnimationFrame(raf);
  }
  // Profi: Introns herausschneiden, Kappe und Schwanz, Export
  const segs = SPL.map((s) => ({ ...s, cut: false })), CW = 10.5;
  const tickOff = checks(w, n, [['i', 'Beide Introns herausschneiden (tippe auf einen Abschnitt)'], ['c', "5'-Cap anhängen"], ['a', 'Poly-A-Schwanz anhängen'], ['e', 'Reife mRNA aus dem Zellkern exportieren']], '✔ Reife mRNA: gespleißt, geschützt und exportiert – bereit für die Translation.', ready);
  let cap = false, tail = false, exp = 0;
  const layout = () => { let x = 40 + (cap ? 26 : 0); return segs.filter((s) => !s.cut).map((s) => { const wd = s.l.length * CW + 10, r = { s, x, wd }; x += wd + 4; return r; }); };
  const frame = () => {
    const dt = tick0(); if (exp > 0) exp += dt;
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 190);
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.setLineDash([6, 5]); c.beginPath(); c.arc(-60, 95, 420, -0.5, 0.5); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#9ab'; c.font = '12px system-ui'; c.textAlign = 'left'; c.fillText('Zellkern', 12, 18); c.textAlign = 'right'; c.fillText('Zellplasma →', 552, 18);
    const off = Math.min(300, exp * 160); c.save(); c.translate(off, 0);
    const L0 = layout();
    c.textAlign = 'left'; c.fillStyle = '#9ab'; c.fillText("5'", L0[0].x - (cap ? 44 : 18), 100);
    if (cap) { c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(L0[0].x - 14, 92, 11, 0, 7); c.fill(); c.fillStyle = '#14102b'; c.font = 'bold 10px system-ui'; c.textAlign = 'center'; c.fillText('Cap', L0[0].x - 14, 96); }
    c.font = 'bold 14px ui-monospace, monospace';
    for (const r of L0) { c.fillStyle = '#457b9d'; c.fillRect(r.x, 76, r.wd, 32); c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(r.s.l, r.x + 5, 97); }
    const end = L0[L0.length - 1]; const ex = end.x + end.wd;
    if (tail) { c.fillStyle = '#06d6a0'; c.font = 'bold 13px ui-monospace, monospace'; c.textAlign = 'left'; c.fillText('AAAAAAAA', ex + 4, 97); }
    c.fillStyle = '#9ab'; c.font = '12px system-ui'; c.fillText("3'", ex + (tail ? 82 : 6), 100);
    c.restore();
    if (segs.some((s) => s.cut)) { c.fillStyle = '#adb5bd'; c.font = '12px system-ui'; c.textAlign = 'left'; c.fillText(`Herausgeschnitten: ${segs.filter((s) => s.cut).map((s) => s.l).join(', ')}`, 12, 150); }
    raf = requestAnimationFrame(frame);
  };
  c.canvas.addEventListener('pointerdown', (e) => {
    if (cap || tail || exp) return;
    const [x, y] = rel(c, e, 560, 190); if (y < 70 || y > 114) return;
    const hit = layout().find((r) => x >= r.x && x <= r.x + r.wd); if (!hit) return;
    if (hit.s.ex) return say(n, `✘ ${hit.s.l} ist ein Exon – es codiert einen Teil des Insulins und bleibt drin. Introns beginnen mit GU und enden mit AG.`, false);
    hit.s.cut = true; say(n, `✔ Intron ${hit.s.l} herausgeschnitten. Die Exons werden verbunden.`, true);
    if (segs.filter((s) => !s.ex).every((s) => s.cut)) tickOff('i');
  });
  const need = () => { if (segs.some((s) => !s.ex && !s.cut)) { say(n, 'Erst spleißen: Tippe auf die beiden Introns (GU…AG).', false); return false; } return true; };
  btn(row, "5'-Cap anhängen", () => { if (!need() || cap) return; cap = true; say(n, "✔ Die Kappe am 5'-Ende schützt die mRNA und hilft dem Ribosom beim Andocken.", true); tickOff('c'); }, 'chip');
  btn(row, 'Poly-A-Schwanz anhängen', () => { if (!need() || tail) return; tail = true; say(n, "✔ Viele A am 3'-Ende schützen die mRNA vor schnellem Abbau.", true); tickOff('a'); }, 'chip');
  btn(row, 'Promotor anhängen', () => say(n, '✘ Der Promotor ist ein Abschnitt der DNA, an dem die RNA-Polymerase ansetzt – er gehört nicht an die mRNA.', false), 'chip');
  btn(row, '➜ Exportieren', () => { if (!need()) return; if (!cap || !tail) return say(n, 'Ohne Kappe und Schwanz würde die mRNA im Zellplasma schnell abgebaut.', false); if (exp) return; exp = 0.01; say(n, '✔ Die reife mRNA wandert durch eine Kernpore ins Zellplasma.', true); setTimeout(() => tickOff('e'), 1200); }, 'pb main');
  frame(); return () => cancelAnimationFrame(raf);
});

const RIB = [['AUG', 'Met'], ['GCU', 'Ala'], ['CUG', 'Leu'], ['UGG', 'Trp'], ['AUG', 'Met'], ['CGC', 'Arg'], ['UAA', null]];
const ANTI = { A: 'U', U: 'A', G: 'C', C: 'G' }, anti = (cd) => [...cd].map((b) => ANTI[b]).join('');
const TRNA_POOL = [['AAA', 'Phe'], ['CCC', 'Gly'], ['GUA', 'His'], ['CUU', 'Glu'], ['UUU', 'Lys'], ['AGA', 'Ser'], ['GGA', 'Pro']];
const lab_ribosome = L('🖥️ Bytes Laptop: Das Ribosom', 'Byte hat dem Kurier den Laptop abgenommen. Darauf läuft eine Simulation: Wähle für jedes Codon die passende tRNA. Ihr Anticodon muss zum Codon passen (A–U, G–C).', () => klG() ? [
  { q: 'Was bringt eine tRNA zum Ribosom?', o: ['*Eine passende Aminosäure', 'Ein Stück DNA', 'Ein fertiges Protein'], x: 'Jede tRNA trägt eine bestimmte Aminosäure. Mit ihrem Anticodon erkennt sie das passende Codon.' },
  { q: 'Was passiert beim Stopp-Codon UAA?', o: ['*Das Protein ist fertig und löst sich vom Ribosom.', 'Es wird eine besonders wichtige Aminosäure eingebaut.', 'Die mRNA wird verdoppelt.'], x: 'Für Stopp-Codons gibt es keine tRNA – die Kette wird freigesetzt.' },
] : [
  { q: 'Es gibt 64 Codons, aber nur 20 Aminosäuren. Wie passt das zusammen?', o: ['*Viele Aminosäuren werden von mehreren Codons codiert (der Code ist degeneriert).', '44 Codons werden nie benutzt.', 'Jedes Codon codiert drei Aminosäuren.'], x: '61 Codons stehen für Aminosäuren, 3 sind Stopp-Codons. Leucin hat zum Beispiel sechs Codons.' },
  { q: 'Was passiert am Stopp-Codon UAA?', o: ['*Ein Freisetzungsfaktor bindet, die Aminosäurekette löst sich vom Ribosom.', 'Eine tRNA mit dem Anticodon AUU bringt Methionin.', 'Das Ribosom springt zurück zum Startcodon.'], x: 'Stopp-Codons werden nicht von tRNAs, sondern von Freisetzungsfaktoren (Release-Faktoren) erkannt.' },
], (w, ready) => {
  const c = cv(w, 560, 200), n = note(w), row = el(w, 'div', 'labRow2'); let pos = 0, chain = [], raf = 0, slide = 0, free = false; const tk = clock();
  const frame = () => {
    const dt = tk(); slide = Math.max(0, slide - dt * 3);
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    const CW = 66, x0 = 280 - (pos - slide) * CW - CW / 2;
    c.fillStyle = 'rgba(173,181,189,.45)'; c.beginPath(); c.ellipse(280, 118, 70, 30, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(280, 168, 80, 24, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.font = 'bold 12px system-ui'; c.textAlign = 'center'; c.fillText('Ribosom', 280, 108);
    c.font = 'bold 16px ui-monospace, monospace';
    RIB.forEach(([cd], i) => { const x = x0 + i * CW; c.fillStyle = i < pos ? '#33415c' : '#e63946'; c.fillRect(x + 2, 140, CW - 4, 28); c.fillStyle = '#fff'; c.fillText(cd, x + CW / 2, 160); if (i === pos && !free) { c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.strokeRect(x + 1, 139, CW - 2, 30); c.lineWidth = 1; } });
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText("mRNA 5' → 3'", 60, 188);
    c.font = 'bold 12px system-ui';
    chain.forEach((aa, i) => { const x = (free ? 330 + slide * 0 : 250) - (chain.length - 1 - i) * 36, y = free ? 40 : 70 - (chain.length - 1 - i) * 4; c.fillStyle = ['#ffd23f', '#06d6a0', '#ef476f', '#118ab2', '#c77dff', '#f4a261'][i % 6]; c.beginPath(); c.arc(x, y, 16, 0, 7); c.fill(); c.fillStyle = '#14102b'; c.fillText(aa, x, y + 4); if (i) { c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(x - 20, y); c.lineTo(x - 16, y); c.stroke(); } });
    if (free) { c.fillStyle = '#7CFF4F'; c.fillText('Fertig: Met-Ala-Leu-Trp-Met-Arg – der Anfang des Präproinsulins', 280, 18); }
    raf = requestAnimationFrame(frame);
  };
  const offer = () => {
    row.innerHTML = '';
    if (free) return;
    const [cd, aa] = RIB[pos];
    let opts;
    if (!aa) opts = [{ t: 'Freisetzungsfaktor (Stopp)', ok: true }, { t: `tRNA ${anti(cd)} · Lys`, ok: false, why: 'Für Stopp-Codons gibt es keine tRNA.' }, { t: 'tRNA UAC · Met', ok: false, why: 'UAC passt zu AUG, nicht zu UAA.' }];
    else {
      const wrong = shuffle(TRNA_POOL.filter(([a]) => a !== anti(cd))).slice(0, 2).map(([a, x]) => ({ t: `tRNA ${a} · ${x}`, ok: false, why: `${a} passt nicht zu ${cd}: Prüfe A–U und G–C Base für Base.` }));
      opts = [{ t: `tRNA ${anti(cd)} · ${aa}`, ok: true }, ...wrong, { t: `tRNA ${[...cd].map((b) => ({ A: 'T', U: 'A', G: 'C', C: 'G' })[b]).join('')} · ${aa}`, ok: false, why: 'In RNA gibt es kein T – das Anticodon enthält U statt T.' }].filter((o, i, arr) => arr.findIndex((q) => q.t === o.t) === i);
    }
    for (const o of shuffle(opts)) btn(row, o.t, () => {
      if (!o.ok) return say(n, `✘ ${o.why}`, false);
      if (!aa) { free = true; say(n, '✔ Der Freisetzungsfaktor erkennt UAA – die Aminosäurekette löst sich vom Ribosom.', true); row.innerHTML = ''; setTimeout(ready, 900); return; }
      chain.push(aa); pos++; slide = 1; say(n, `✔ Codon ${cd} – Anticodon ${anti(cd)} – ${aa} wird an die Kette geknüpft.`, true); offer();
    }, 'chip mono');
  };
  offer(); frame(); return () => cancelAnimationFrame(raf);
});

const lab_operon = L('🖥️ Helix’ Steuercomputer: Der Gen-Schalter', 'Auf dem Bildschirm läuft eine Animation von Helix’ Bakterien-DNA. Probier die Regler aus und beobachte den Repressor – dann stoppst du die Produktion.', () => klG() ? [
  { q: 'Wie hast du Helix’ Produktion gestoppt?', o: ['*Laktose abgestellt – dann blockiert der Repressor die Gene.', 'Mehr Laktose zugegeben.', 'Die DNA zerschnitten.'], x: 'Ohne Laktose sitzt der Repressor auf dem Operator wie ein Riegel. Die Gene werden nicht abgelesen.' },
  { q: 'Was macht der Repressor?', o: ['*Er sitzt wie ein Riegel vor den Genen und verhindert das Ablesen.', 'Er baut Insulin.', 'Er kopiert die DNA.'], x: 'Der Repressor ist ein Protein. Er bindet an den Operator und versperrt der RNA-Polymerase den Weg.' },
] : [
  { q: 'Warum stoppt das Abstellen der Laktose die Produktion?', o: ['*Ohne Allolaktose bleibt der Repressor aktiv, bindet am Operator und blockiert die RNA-Polymerase.', 'Laktose ist der Rohstoff, aus dem Insulin gebaut wird.', 'Ohne Laktose sterben die Bakterien sofort.'], x: 'Substratinduktion: Der Stoff, der abgebaut werden soll, schaltet die Gene für seinen Abbau an – hier hat Helix das Insulin-Gen dahintergesetzt.' },
  { q: 'Bei der Mutante mit defektem Operator lief die Produktion auch ohne Laktose. Wie nennt man das?', o: ['*Konstitutive (dauerhafte) Genaktivität', 'Substratinduktion', 'Endprodukt-Repression'], x: 'Ohne Bindestelle für den Repressor gibt es keinen Aus-Schalter mehr.' },
], (w, ready) => {
  const c = cv(w, 560, 210), n = note(w), row = el(w, 'div', 'labRow2'); let lac = true, mut = false, prod = 0, pol = 0, t = 0, raf = 0, since = performance.now(); const tk = clock();   // Beobachtungszeit in echter Zeit (unabhängig von der Bildrate)
  const pro = !klG();
  const CH = [['an', 'Laktose AN: Die Produktion läuft – wo ist der Repressor?'], ['aus', 'Laktose AUS: Was macht der Repressor jetzt?'], ...(pro ? [['mut', 'Mutante mit defektem Operator ohne Laktose testen']] : []), ['stop', 'Zum Schluss: Produktion endgültig stoppen']];
  const tickOff = checks(w, n, CH, '✔ Produktion gestoppt! Ohne Laktose blockiert der Repressor den Operator.', ready);
  const got = new Set(), mark = (k) => { got.add(k); tickOff(k); };
  const active = () => mut || lac;
  const frame = () => {
    const dt = tk(); t += dt; const hold = (performance.now() - since) / 1000;
    const on = active(); prod = Math.max(0, Math.min(100, prod + (on ? 18 : -30) * dt)); if (on) pol = (pol + dt * 0.45) % 1; else pol = 0;
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 210);
    const SEG = [['Regulatorgen', 20, 110, '#8d99ae'], ['Promotor', 134, 80, '#ffd23f'], [mut ? 'Operator ✗' : 'Operator', 218, 70, mut ? '#e63946' : '#f4a261'], ['Insulin-Gen (Strukturgen)', 292, 248, '#06d6a0']];
    c.font = 'bold 11px system-ui'; c.textAlign = 'center';
    for (const [l, x, wd, col] of SEG) { c.fillStyle = col; c.fillRect(x, 120, wd, 26); c.fillStyle = '#14102b'; c.fillText(l, x + wd / 2, 137); }
    const repOn = !lac && !mut;
    const rx = repOn ? 253 : 80 + Math.sin(t * 1.5) * 18, ry = repOn ? 104 : 70 + Math.cos(t * 1.2) * 8;
    c.fillStyle = '#7b2cbf'; c.beginPath(); c.moveTo(rx - 22, ry + 14); c.lineTo(rx - 22, ry - 6); c.quadraticCurveTo(rx, ry - 22, rx + 22, ry - 6); c.lineTo(rx + 22, ry + 14); c.closePath(); c.fill();
    c.fillStyle = '#fff'; c.fillText('Repressor', rx, ry + 4);
    if (lac) { c.fillStyle = '#ffffff'; for (let k = 0; k < 6; k++) { const a = t * 0.8 + k; const lx = k < 2 && !mut ? rx - 10 + k * 20 : 360 + Math.cos(a) * 140 * ((k % 3) / 3 + 0.4), ly = k < 2 && !mut ? ry - 22 : 40 + Math.sin(a * 1.3) * 20; c.beginPath(); for (let j = 0; j < 6; j++) c.lineTo(lx + Math.cos(j * 1.047) * 6, ly + Math.sin(j * 1.047) * 6); c.closePath(); c.fill(); } c.fillStyle = '#fff'; c.font = '11px system-ui'; c.fillText('⬡ Laktose', 500, 18); }
    if (on) { const px = 140 + pol * 380; c.fillStyle = '#3a86ff'; c.beginPath(); c.arc(px, 160, 13, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 9px system-ui'; c.fillText('RNA-Pol', px, 163); c.strokeStyle = '#e63946'; c.lineWidth = 3; c.beginPath(); for (let x = 292; x < Math.max(292, px - 14); x += 4) c.lineTo(x, 178 + Math.sin(x / 6) * 3); c.stroke(); c.lineWidth = 1; }
    else { c.fillStyle = '#3a86ff'; c.beginPath(); c.arc(170, 160, 13, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 9px system-ui'; c.fillText('RNA-Pol', 170, 163); c.fillStyle = '#e63946'; c.font = 'bold 12px system-ui'; c.fillText('blockiert!', 253, 196); }
    c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = 'bold 12px system-ui'; c.fillText('Insulin-Produktion', 360, 72); c.strokeStyle = '#fff'; c.strokeRect(360, 80, 180, 14); c.fillStyle = prod > 5 ? '#06d6a0' : '#555'; c.fillRect(361, 81, 178 * prod / 100, 12);
    if (hold > 2.5) {
      if (lac && !mut) mark('an');
      if (!lac && !mut && got.has('an')) mark('aus');
      if (pro && mut && !lac) mark('mut');
      if (!lac && !mut && CH.slice(0, -1).every(([k]) => got.has(k))) mark('stop');
    }
    raf = requestAnimationFrame(frame);
  };
  const bL = btn(row, 'Laktose-Zufuhr: AN', () => { lac = !lac; since = performance.now(); bL.textContent = `Laktose-Zufuhr: ${lac ? 'AN' : 'AUS'}`; bL.classList.toggle('on', lac);
    say(n, lac ? (mut ? 'Laktose an – bei defektem Operator ändert das nichts: Die Gene laufen sowieso.' : 'Laktose (genauer: Allolaktose) bindet an den Repressor. Er ändert seine Form und löst sich vom Operator.') : (mut ? 'Laktose aus – aber der Repressor kann am defekten Operator nicht binden. Die Produktion läuft weiter!' : 'Ohne Laktose ist der Repressor aktiv und setzt sich auf den Operator.'), undefined); }, 'chip on');
  if (pro) { const bM = btn(row, 'Mutante: Operator defekt', () => { mut = !mut; since = performance.now(); bM.classList.toggle('on', mut); say(n, mut ? 'Simulation einer Mutante: Der Operator ist so verändert, dass der Repressor nicht mehr binden kann.' : 'Wieder normaler Operator.', undefined); }, 'chip'); }
  say(n, 'Helix’ Anlage läuft: Laktose ist an, die Bakterien stellen Insulin her. Beobachte erst, dann probier die Regler.', undefined);
  frame(); return () => cancelAnimationFrame(raf);
});

// =============== ZELLBIOLOGIE ===============
const klZ = () => K.isKlein('zelle');
// Kleiner Zufallsgenerator mit festem Startwert: dieselbe Probe sieht bei jedem Neuzeichnen gleich aus
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

const lab_micro = L('🔬 Lebensmittellabor: Das Mikroskop', 'Leg eine Probe ein, wähle das Objektiv und stell mit dem Feintrieb scharf. Vergleiche den Green-Patty-Burger mit echtem Spinat und echtem Hackfleisch. Fällt dir im Burger etwas auf?', () => klZ() ? [
  { q: 'Woran hast du die Fleischzellen im Burger erkannt?', o: ['*Sie hatten keine Zellwand und keine Chloroplasten.', 'Sie waren grün.', 'Sie hatten eine besonders dicke Zellwand.'], x: 'Tierzellen haben keine Zellwand – nur eine dünne Zellmembran.' },
  { q: 'Warum beginnt man mit dem kleinsten Objektiv?', o: ['*Man sieht einen größeren Ausschnitt und findet die Probe leichter.', 'Weil das größte Objektiv kaputtgehen könnte.', 'Weil man dann mehr Farben sieht.'], x: 'Erst suchen, dann vergrößern.' },
] : [
  { q: 'Welche Merkmale beweisen tierische Zellen im Burger?', o: ['*Fehlende Zellwand und Plastiden; lange, vielkernige Muskelfasern mit Querstreifung', 'Grüne Chloroplasten', 'Stärkekörner'], x: 'Skelettmuskelfasern entstehen aus verschmolzenen Zellen – daher die vielen Kerne.' },
  { q: 'Beim Wechsel von 10× auf 40× wird das Bild dunkler und der Ausschnitt kleiner. Warum?', o: ['*Das gleiche Licht verteilt sich auf eine größere Bildfläche, und man sieht einen kleineren Teil der Probe.', 'Das Objektiv ist schmutzig.', 'Die Zellen ziehen sich zusammen.'], x: 'Deshalb dreht man bei starker Vergrößerung die Blende weiter auf.' },
], (w, ready) => {
  const OBJ = [['4×', 4], ['10×', 10], ['40×', 40]];
  const SAMPLE = [['A: Green-Patty-Burger', 0], ['B: frischer Spinat', 1], ['C: Hackfleisch (Vergleich)', 2]];
  let smp = 0, obj = 4, focus = 50; const target = { 4: 30 + Math.round(Math.random() * 40), 10: 0, 40: 0 }; target[10] = (target[4] + 23) % 100; target[40] = (target[4] + 61) % 100;
  const seen = new Set(), tickOff = { f: null };
  chipRow(w, 'Probe:', SAMPLE, (v) => { smp = v; draw(); }, 0);
  chipRow(w, 'Objektiv:', OBJ, (v) => { obj = v; mag.style.display = v === 40 ? '' : 'none'; draw(); }, 0);
  const r = el(w, 'div', 'labRow2'); el(r, 'b', null, 'Feintrieb'); const sl = el(r, 'input'); sl.type = 'range'; sl.min = 0; sl.max = 100; sl.value = 50; sl.style.width = '240px';
  const c = cv(w, 560, 240), n = note(w);
  const mag = el(w, 'div', 'labRow2'); mag.style.display = 'none'; el(mag, 'b', null, 'Okular 10× · Objektiv 40× → Gesamtvergrößerung?');
  for (const [t, ok] of [['50-fach', false], ['400-fach', true], ['4000-fach', false]]) btn(mag, t, () => { if (ok) { tick('v'); say(n, '✔ 10 × 40 = 400-fach.', true); } else say(n, '✘ Okular- und Objektivvergrößerung werden multipliziert.', false); }, 'chip');
  const ask = el(w, 'div', 'labRow2'); ask.style.display = 'none'; el(ask, 'b', null, 'Was fällt dir in Probe A auf?');
  for (const [t, ok] of [['Alle Zellen haben Zellwände und Chloroplasten.', false], ['Einige Zellen haben keine Zellwand – lange Fasern mit mehreren Kernen.', true], ['Die Zellen sind kleiner als beim Spinat.', false]])
    btn(ask, t, () => { if (ok) { tick('t'); say(n, '✔ Beweis: Im „Veggie“-Burger stecken Muskelfasern – also Fleisch!', true); } else say(n, '✘ Schau genau hin: Haben wirklich alle Zellen eine Wand?', false); }, 'chip');
  const tick = checks(w, n, [['v', 'Gesamtvergrößerung bei 40× berechnen'], ['s', 'Alle drei Proben bei 400-fach scharf ansehen'], ['t', 'Das Verdächtige in Probe A benennen']], '✔ Beweis gesichert – der Burger ist kein Veggie-Burger.', ready);
  sl.oninput = () => { focus = +sl.value; draw(); };
  const drawField = (ox, oy, alpha) => {
    const R = seeded(77 + smp * 31), sc = obj === 4 ? 0.22 : obj === 10 ? 0.55 : 1.5, cx = 280, cy = 120;
    c.save(); c.globalAlpha = alpha; c.translate(cx + ox, cy + oy); c.scale(sc, sc);
    const cw = 64, ch = 46;
    for (let gy = -12; gy <= 12; gy++) for (let gx = -14; gx <= 14; gx++) {
      const x = gx * cw + (gy & 1 ? cw / 2 : 0), y = gy * ch, meat = smp === 2 || (smp === 0 && Math.abs(gx - 1) <= 1 && gy >= -1 && gy <= 0) || (smp === 0 && gx === -4 && gy === 3);
      const rr = R(), rr2 = R();
      if (meat) {   // Muskelfaser: lang, rosa, Querstreifen, mehrere Kerne, keine Wand
        if ((gx & 1) && smp === 2) continue;
        c.fillStyle = '#f4a6b0'; c.fillRect(x - cw * 0.5, y - ch * 0.32, cw * (smp === 2 ? 2 : 1.02), ch * 0.64);
        if (obj === 40) { c.strokeStyle = 'rgba(160,40,70,.45)'; c.lineWidth = 1.2; for (let k = 0; k < 10; k++) { const sx = x - cw * 0.5 + k * 6.5; c.beginPath(); c.moveTo(sx, y - ch * 0.3); c.lineTo(sx, y + ch * 0.3); c.stroke(); } }
        c.fillStyle = '#6a2c70'; for (let k = 0; k < 2; k++) { c.beginPath(); c.ellipse(x - 16 + k * 26 + rr * 6, y - 4 + rr2 * 8, 7, 3.5, 0, 0, 7); c.fill(); }
      } else {      // Pflanzenzelle: Zellwand, Chloroplasten (Spinat) oder Stärkekörner (Kartoffel)
        const potato = smp === 0 && (gx + gy * 3) % 4 === 0;
        c.fillStyle = potato ? '#f6efd6' : '#d8f3c4'; c.fillRect(x - cw / 2 + 2, y - ch / 2 + 2, cw - 4, ch - 4);
        c.strokeStyle = '#6b8f3a'; c.lineWidth = 4; c.strokeRect(x - cw / 2 + 2, y - ch / 2 + 2, cw - 4, ch - 4);
        if (potato) { c.fillStyle = '#e9dcb0'; for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(x - 20 + R() * 40, y - 12 + R() * 24, 5, 4, 0, 0, 7); c.fill(); } }
        else { c.fillStyle = '#2d6a4f'; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; c.beginPath(); c.ellipse(x + Math.cos(a) * 24, y + Math.sin(a) * 15, 4, 2.6, a, 0, 7); c.fill(); } }
        c.fillStyle = '#7b6d8d'; c.beginPath(); c.arc(x - 12 + rr * 24, y - 8 + rr2 * 16, 5, 0, 7); c.fill();
      }
    }
    c.restore();
  };
  const draw = () => {
    const err = Math.abs(focus - target[obj]), sharp = err <= 6;
    c.fillStyle = '#05080f'; c.fillRect(0, 0, 560, 240);
    c.save(); c.beginPath(); c.arc(280, 120, 110, 0, 7); c.clip(); c.fillStyle = obj === 40 ? '#d9dfe8' : '#eef2f7'; c.fillRect(170, 10, 220, 220);
    if (sharp) drawField(0, 0, 1); else { const o = Math.min(14, err * 0.5); drawField(-o, 0, 0.5); drawField(o, o * 0.4, 0.5); c.fillStyle = 'rgba(238,242,247,.35)'; c.fillRect(170, 10, 220, 220); }
    if (obj === 40) { c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(170, 10, 220, 220); }
    c.restore(); c.strokeStyle = '#333'; c.lineWidth = 6; c.beginPath(); c.arc(280, 120, 112, 0, 7); c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText(`Probe ${SAMPLE[smp][0]}`, 10, 20); c.fillText(`Gesamt: ${10 * obj}-fach`, 10, 38); c.fillText(sharp ? '✔ scharf' : 'unscharf – Feintrieb drehen', 10, 56);
    c.fillStyle = '#9ab'; c.fillText(obj === 4 ? 'Übersicht: Probe gefunden' : obj === 10 ? 'Einzelne Zellen erkennbar' : 'Details erkennbar', 440, 230);
    if (sharp && obj === 40) { seen.add(smp); if (seen.size === 3) tick('s'); }
    ask.style.display = sharp && obj >= 10 && smp === 0 ? '' : ask.style.display;
  };
  say(n, 'Tipp: Wie im echten Labor – erst 4×, scharf stellen, dann größer.', undefined);
  draw(); void tickOff;
});

const lab_cell = L('🗂️ Zollbüro: Don Golgis Zellplan', 'Tippe einen Zellbestandteil an und wähle, welcher Abteilung von Golgi Logistics er entspricht.', () => klZ() ? [
  { q: 'Welcher Zellbestandteil fehlt der Tierzelle?', o: ['*Chloroplasten (und die Zellwand)', 'Der Zellkern', 'Die Mitochondrien'], x: 'Tiere ernähren sich von anderen Lebewesen und betreiben keine Fotosynthese.' },
  { q: 'In welchen Zellbestandteilen wird Energie aus Traubenzucker gewonnen?', o: ['*In den Mitochondrien', 'In der Vakuole', 'In der Zellwand'], x: 'Das gilt für Pflanzen- und Tierzellen.' },
] : [
  { q: 'Ein Gift blockiert den Golgi-Apparat. Was ist die Folge für eine Zelle, die Verdauungsenzyme ausschüttet?', o: ['*Die Enzyme werden nicht mehr sortiert und verpackt – die Sekretion bricht ein.', 'Die Zelle stellt mehr Enzyme her.', 'Nichts – der Golgi-Apparat ist nur ein Lager.'], x: 'Ohne Golgi keine Sekretvesikel und keine Exocytose.' },
  { q: 'Warum findet man in Zellen der Bauchspeicheldrüse besonders viel raues ER?', o: ['*Sie stellen große Mengen an Exportproteinen her (Verdauungsenzyme, Insulin).', 'Sie brauchen viel Fett.', 'Weil sie keinen Zellkern haben.'], x: 'Die Ribosomen auf dem rauen ER produzieren Proteine für den Export.' },
], (w, ready) => {
  const kl = klZ();
  const ORG = kl ? [
    ['Zellkern', 'Steuerzentrale', 250, 115], ['Mitochondrium', 'Kraftwerk', 370, 70], ['Chloroplast', 'Solaranlage', 160, 60], ['Vakuole', 'Lager', 380, 150], ['Zellmembran', 'Türsteher', 470, 115], ['Zellwand', 'Mauer ums Gelände', 515, 40]]
    : [['Zellkern', 'Chefbüro mit allen Plänen (DNA)', 230, 115], ['Ribosomen', 'Fließband', 330, 85], ['Raues ER', 'Förderband mit Fließbändern', 330, 130], ['Golgi-Apparat', 'Versandabteilung', 420, 120], ['Transportvesikel', 'Lieferwagen', 470, 85], ['Mitochondrium', 'Kraftwerk', 160, 60], ['Lysosom', 'Müllpresse', 180, 150]];
  const DEPT = shuffle(ORG.map((o) => o[1]));
  let sel = -1, plant = kl, stage = 0, dot = 0; const done = new Set();
  const c = cv(w, 560, 230), n = note(w);
  const ro = el(w, 'div', 'labRow2'); el(ro, 'b', null, 'Bestandteil:');
  const ob = ORG.map((o, i) => btn(ro, o[0], () => { sel = i; ob.forEach((b, k) => b.classList.toggle('on', k === i)); say(n, `${o[0]}: Welche Abteilung ist das?`, undefined); draw(); }, 'chip'));
  const rd = el(w, 'div', 'labRow2'); el(rd, 'b', null, 'Abteilung:');
  DEPT.forEach((d) => btn(rd, d, () => {
    if (sel < 0) return say(n, 'Tippe zuerst oben einen Zellbestandteil an.', false);
    if (ORG[sel][1] !== d) return say(n, `✘ ${ORG[sel][0]} ist nicht „${d}“.`, false);
    done.add(sel); ob[sel].disabled = true; say(n, `✔ ${ORG[sel][0]} = ${d}`, true); tick('o' + sel); sel = -1; draw();
  }, 'chip'));
  const extra = el(w, 'div', 'labRow2');
  const CH = ORG.map((o, i) => ['o' + i, o[0] + ' zuordnen']);
  if (kl) { CH.push(['u', 'Zwischen Pflanzen- und Tierzelle umschalten']); btn(extra, '🔄 Pflanzen-/Tierzelle', () => { plant = !plant; if (!plant) tick('u'); say(n, plant ? 'Pflanzenzelle: mit Zellwand, Chloroplasten und großer Vakuole.' : 'Tierzelle: keine Zellwand, keine Chloroplasten, keine große Vakuole.', true); draw(); }, 'chip'); }
  else {
    CH.push(['w', 'Den Weg eines Exportproteins verfolgen']);
    const ROUTE = [['Ribosom', 330, 85], ['raues ER', 330, 130], ['Vesikel', 380, 125], ['Golgi', 420, 120], ['Sekretvesikel', 470, 85], ['Membran (Exocytose)', 520, 90]];
    let k = -1; const rb = shuffle(ROUTE.map((_, i) => i)).map((i) => btn(extra, ROUTE[i][0], () => {
      if (i !== k + 1) return say(n, k < 0 ? '✘ Der Weg beginnt dort, wo das Protein gebaut wird.' : `✘ Nach „${ROUTE[k][0]}“ kommt etwas anderes.`, false);
      k = i; rb.find((b) => b.textContent === ROUTE[i][0]).disabled = true; dot = i; stage = 1; draw(); if (k === ROUTE.length - 1) { tick('w'); say(n, '✔ Vom Fließband bis zur Laderampe – genau Don Golgis Lieferweg.', true); } else say(n, `✔ ${ROUTE[i][0]}`, true);
    }, 'chip'));
    extra.insertBefore(el(extra, 'b', null, 'Lieferweg:'), extra.firstChild);
    void ROUTE;
  }
  const tick = checks(w, n, CH, '✔ Don Golgis System ist geknackt.', ready);
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 230);
    if (plant) { c.strokeStyle = '#6b8f3a'; c.lineWidth = 9; c.strokeRect(105, 18, 425, 194); }
    c.fillStyle = '#fdf0d5'; c.strokeStyle = '#e9c46a'; c.lineWidth = 3; c.beginPath(); if (plant) c.rect(112, 25, 411, 180); else c.ellipse(320, 115, 210, 92, 0, 0, 7); c.fill(); c.stroke(); c.lineWidth = 1;
    if (plant) { c.fillStyle = 'rgba(144,224,239,.55)'; c.beginPath(); c.ellipse(380, 150, 70, 40, 0, 0, 7); c.fill(); }
    if (plant) { c.fillStyle = '#52b788'; c.beginPath(); c.ellipse(160, 60, 26, 13, 0.2, 0, 7); c.fill(); c.strokeStyle = '#1b4332'; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(142 + k * 10, 54); c.lineTo(142 + k * 10, 66); c.stroke(); } }
    c.fillStyle = '#b5838d'; c.beginPath(); c.arc(kl ? 250 : 230, 115, 34, 0, 7); c.fill(); c.fillStyle = '#6d597a'; c.beginPath(); c.arc(kl ? 254 : 234, 112, 11, 0, 7); c.fill();
    c.fillStyle = '#f4a261'; c.beginPath(); c.ellipse(kl ? 370 : 160, kl ? 70 : 60, 26, 13, 0, 0, 7); c.fill(); c.strokeStyle = '#9c4a1a'; c.beginPath(); for (let k = 0; k < 5; k++) { const x0 = (kl ? 352 : 142) + k * 8; c.moveTo(x0, (kl ? 70 : 60) - 9); c.lineTo(x0 + 4, (kl ? 70 : 60) + 9); } c.stroke();
    if (!kl) {
      c.strokeStyle = '#4cc9f0'; c.lineWidth = 3; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(280, 100 + k * 14); c.bezierCurveTo(310, 92 + k * 14, 350, 112 + k * 14, 370, 104 + k * 14); c.stroke(); } c.lineWidth = 1;
      c.fillStyle = '#3a0ca3'; for (let k = 0; k < 14; k++) { c.beginPath(); c.arc(290 + (k % 7) * 12, k < 7 ? 97 : 125, 2.2, 0, 7); c.fill(); } for (let k = 0; k < 8; k++) { c.beginPath(); c.arc(300 + k * 9, 80 + (k % 3) * 4, 2.2, 0, 7); c.fill(); }
      c.strokeStyle = '#f72585'; c.lineWidth = 4; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(420, 140 - k * 9, 24 - k * 2, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); } c.lineWidth = 1;
      c.fillStyle = '#ffd23f'; for (const [x, y] of [[470, 85], [455, 140], [380, 125]]) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); }
      c.fillStyle = '#8d99ae'; c.beginPath(); c.arc(180, 150, 12, 0, 7); c.fill();
      if (stage) { const R2 = [[330, 85], [330, 130], [380, 125], [420, 120], [470, 85], [520, 90]][dot]; c.fillStyle = '#ff006e'; c.beginPath(); c.arc(R2[0], R2[1], 7, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.stroke(); }
    }
    c.font = 'bold 11px system-ui'; c.textAlign = 'center';
    ORG.forEach((o, i) => { if (!plant && kl && (o[0] === 'Chloroplast' || o[0] === 'Zellwand' || o[0] === 'Vakuole')) return;
      if (i === sel) { c.strokeStyle = '#fff'; c.setLineDash([4, 3]); c.beginPath(); c.arc(o[2], o[3], 30, 0, 7); c.stroke(); c.setLineDash([]); }
      if (done.has(i)) { c.fillStyle = 'rgba(20,16,43,.75)'; const tw = c.measureText(o[1]).width + 8; c.fillRect(o[2] - tw / 2, o[3] + 18, tw, 15); c.fillStyle = '#9ef0b5'; c.fillText(o[1], o[2], o[3] + 29); } });
    c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText(plant ? 'Pflanzenzelle' : 'Tierzelle', 10, 18);
  };
  draw();
});

const lab_membrane = L('💊 Apotheke: Das Membranmodell', 'Teil 1: Bau die Doppelschicht – wohin zeigen die wasserliebenden Köpfe? Teil 2: Schick Teilchen zur Membran und wähle den Weg. Teste auch Ricks „CellPass“.', () => klZ() ? [
  { q: 'Warum kommt Sauerstoff ohne „Tür“ durch die Membran?', o: ['*Er ist sehr klein und ungeladen.', 'Weil die Zelle ihn ansaugt.', 'Weil die Membran Löcher hat.'], x: 'Kleine Gase rutschen zwischen den Fettmolekülen hindurch.' },
  { q: 'Was passierte mit Ricks „CellPass“-Eiweiß?', o: ['*Es kam nicht durch – es ist viel zu groß.', 'Es kam sofort in die Zelle.', 'Es zerstörte die Membran.'], x: 'Ricks Werbeversprechen ist Betrug.' },
] : [
  { q: 'Warum lagern sich Phospholipide in Wasser von selbst zu einer Doppelschicht zusammen?', o: ['*Die hydrophoben Fettsäureschwänze meiden das Wasser und zeigen zueinander, die hydrophilen Köpfe zum Wasser.', 'Weil sie elektrisch geladen sind und sich anziehen.', 'Weil Proteine sie zusammenhalten.'], x: 'Selbstorganisation durch den hydrophoben Effekt.' },
  { q: 'Glukose diffundiert über einen Carrier in die Zelle. Was gilt?', o: ['*Erleichterte Diffusion: mit dem Konzentrationsgefälle, ohne ATP, sättigbar', 'Aktiver Transport mit ATP', 'Freie Diffusion durch die Lipidschicht'], x: 'Sind alle Carrier besetzt, steigt die Transportrate nicht weiter (Sättigung).' },
], (w, ready) => {
  const kl = klZ();
  let outer = null, inner = null, mol = 0, anim = null, raf = 0; const tk = clock(); const passed = new Set();
  const MOL = kl ? [['Sauerstoff', 'O₂', '#4cc9f0', [0]], ['Kohlenstoffdioxid', 'CO₂', '#adb5bd', [0]], ['Traubenzucker', 'Zucker', '#ffd23f', [1]], ['Salz-Ion', 'Na⁺', '#f15bb5', [1]], ['CellPass-Eiweiß', '🧱', '#e63946', [2]]]
    : [['O₂', 'O₂', '#4cc9f0', [0]], ['CO₂', 'CO₂', '#adb5bd', [0]], ['H₂O', 'H₂O', '#90e0ef', [0, 1]], ['Glukose', 'Glc', '#ffd23f', [2]], ['Na⁺', 'Na⁺', '#f15bb5', [1]], ['CellPass-Protein', '🧱', '#e63946', [3]]];
  const ROUTE = kl ? ['durch die Fettschicht', 'durch eine Tür (Protein)', 'kommt nicht durch'] : ['frei durch die Lipidschicht', 'Kanalprotein', 'Carrier', 'kommt nicht durch (nur Endocytose)'];
  const r1 = el(w, 'div', 'labRow2'); el(r1, 'b', null, kl ? 'Außenschicht: Köpfe zeigen' : 'Äußere Lipidschicht: Köpfe');
  chipRow(r1, null, [['nach außen (zum Wasser)', 'out'], ['nach innen', 'in']], (v) => { outer = v; check1(); }, null);
  const r2 = el(w, 'div', 'labRow2'); el(r2, 'b', null, kl ? 'Innenschicht: Köpfe zeigen' : 'Innere Lipidschicht: Köpfe');
  chipRow(r2, null, [['nach innen (zum Zellplasma)', 'in'], ['nach außen', 'out']], (v) => { inner = v; check1(); }, null);
  const c = cv(w, 560, 220), n = note(w);
  const r3 = el(w, 'div', 'labRow2'); el(r3, 'b', null, 'Teilchen:'); chipRow(r3, null, MOL.map((m, i) => [m[0], i]), (v) => { mol = v; }, 0);
  const r4 = el(w, 'div', 'labRow2'); el(r4, 'b', null, 'Weg:');
  ROUTE.forEach((t, ri) => btn(r4, t, () => {
    if (outer !== 'out' || inner !== 'in') return say(n, 'Bau erst die Doppelschicht richtig (Teil 1).', false);
    const m = MOL[mol], ok = m[3].includes(ri);
    anim = { m, ri, ok, t: 0 };
    if (ok) { passed.add(m[0]); say(n, `✔ ${m[0]}: ${t}.${ri === ROUTE.length - 1 ? ' Ricks Pulver ist zu groß für die Zelle.' : ''}`, true); }
    else say(n, `✘ ${m[0]} nimmt einen anderen Weg.`, false);
    const has = (a) => a.every((x) => passed.has(x));
    if (has(kl ? ['Sauerstoff', 'Kohlenstoffdioxid'] : ['O₂', 'CO₂'])) tick('g');
    if (has(kl ? ['Traubenzucker', 'Salz-Ion'] : ['Glukose', 'Na⁺', 'H₂O'])) tick('p');
    if (passed.has(kl ? 'CellPass-Eiweiß' : 'CellPass-Protein')) tick('r');
  }, 'chip'));
  const tick = checks(w, n, [['b', 'Doppelschicht richtig aufbauen'], ['g', kl ? 'Sauerstoff und Kohlenstoffdioxid durchschicken' : 'O₂ und CO₂ durchschicken'], ['p', kl ? 'Zucker und Salz den richtigen Weg zeigen' : 'H₂O, Glukose und Na⁺ den richtigen Weg zeigen'], ['r', 'Ricks CellPass testen']], '✔ Modell fertig – Ricks Werbung ist widerlegt.', ready);
  function check1() { if (outer === 'out' && inner === 'in') { tick('b'); say(n, '✔ Köpfe zum Wasser, Schwänze nach innen – eine stabile Doppelschicht.', true); } else if (outer && inner) say(n, '✘ Die Fettschwänze mögen kein Wasser. Wohin müssen dann die Köpfe zeigen?', false); }
  const lipid = (x, y, up) => { c.fillStyle = '#ff9f1c'; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); c.strokeStyle = '#ffd6a5'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 2, y + (up ? 6 : -6)); c.lineTo(x - 2, y + (up ? 26 : -26)); c.moveTo(x + 2, y + (up ? 6 : -6)); c.lineTo(x + 2, y + (up ? 26 : -26)); c.stroke(); c.lineWidth = 1; };
  const frame = () => {
    const dt = tk(); c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 220);
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText('außen (Blut, wässrig)', 10, 16); c.fillText('innen (Zellplasma, wässrig)', 10, 212);
    const yo = outer === 'in' ? 120 : 64, yi = inner === 'out' ? 100 : 156;
    for (let x = 14; x < 550; x += 14) { if (Math.abs(x - 196) < 22 || Math.abs(x - 364) < 22) continue; if (outer) lipid(x, yo, outer === 'out'); if (inner) lipid(x, yi, inner === 'out'); }
    c.fillStyle = '#7b2cbf'; c.fillRect(178, 58, 12, 104); c.fillRect(202, 58, 12, 104); c.fillStyle = '#c77dff'; c.font = 'bold 10px system-ui'; c.fillText(kl ? 'Tür' : 'Kanal', 180, 54);
    c.fillStyle = '#3a86ff'; c.beginPath(); c.roundRect ? c.roundRect(346, 58, 36, 104, 12) : c.rect(346, 58, 36, 104); c.fill(); c.fillStyle = '#9ec5ff'; c.fillText(kl ? 'Tür' : 'Carrier', 348, 54);
    if (anim) {
      anim.t += dt; const { m, ri, ok } = anim, tt = Math.min(1, anim.t / 1.6);
      const gx = ri === 0 ? 470 : ri === 1 ? 196 : kl ? 280 : ri === 2 ? 364 : 280;
      let y = 28 + tt * 170; if (!ok || ri === ROUTE.length - 1) y = tt < 0.5 ? 28 + tt * 2 * 22 : 50 - (tt - 0.5) * 2 * 22;
      c.fillStyle = m[2]; c.beginPath(); c.arc(gx, y, m[1] === '🧱' ? 16 : 10, 0, 7); c.fill(); c.fillStyle = '#111'; c.font = 'bold 10px system-ui'; c.textAlign = 'center'; c.fillText(m[1], gx, y + 4); c.textAlign = 'left';
      if (anim.t > 2.2) anim = null;
    }
    raf = requestAnimationFrame(frame);
  };
  say(n, 'Phospholipide haben einen wasserliebenden Kopf und zwei wasserscheue Fettschwänze.', undefined);
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_osmosis = L('🥬 Strandlabor: Osmose im Versuch', 'Teil 1: Lege Kartoffelstäbchen 30 Minuten in verschiedene Salzlösungen und wiege sie danach. Teil 2: Beobachte Zellen unter dem Mikroskop in verschiedenen Lösungen.', () => klZ() ? [
  { q: 'Was passierte mit dem Kartoffelstäbchen in klarem Wasser?', o: ['*Es wurde schwerer, weil die Zellen Wasser aufgenommen haben.', 'Es wurde leichter.', 'Es löste sich auf.'], x: 'In den Zellen ist mehr gelöst als im klaren Wasser – Wasser strömt hinein.' },
  { q: 'Warum wird Lupes Salat in frischem Wasser wieder knackig?', o: ['*Die Zellen nehmen wieder Wasser auf und werden prall.', 'Weil das Wasser kalt ist.', 'Weil das Salz neue Zellen bildet.'], x: 'Der Wasserverlust ist umkehrbar, solange die Zellen leben.' },
] : [
  { q: 'Bei welcher Konzentration ändert sich die Masse der Kartoffelstäbchen nicht?', o: ['*Bei der zum Zellsaft isotonischen Konzentration – hier knapp unter 1 % NaCl', 'Bei 0 %', 'Bei 5 %'], x: 'Dort strömt netto kein Wasser – der Schnittpunkt mit der x-Achse.' },
  { q: 'Warum platzte das rote Blutkörperchen in destilliertem Wasser, die Zwiebelzelle aber nicht?', o: ['*Tierzellen haben keine Zellwand, die dem Wassereinstrom standhält.', 'Weil Blutkörperchen kleiner sind.', 'Weil Zwiebelzellen kein Wasser aufnehmen.'], x: 'Bei Pflanzenzellen baut sich Turgordruck auf, bis kein Wasser mehr einströmt.' },
], (w, ready) => {
  const kl = klZ();
  const CONC = [0, 0.5, 0.9, 2, 5], res = new Map();
  const dm = (cc) => Math.round((cc < 0.85 ? 11 * (0.85 - cc) / 0.85 : -22 * (1 - Math.exp(-(cc - 0.85) / 1.6))) * 10) / 10;
  let cell = 0, med = 0, state = 1, plasmo = false, raf = 0; const tk = clock();
  const r1 = el(w, 'div', 'labRow2'); el(r1, 'b', null, 'Kartoffelstäbchen 30 min in:');
  CONC.forEach((cc) => btn(r1, cc === 0 ? 'Wasser (0 %)' : `${de(cc, cc % 1 ? 1 : 0)} % Salz`, () => { res.set(cc, dm(cc)); say(n, `${cc === 0 ? 'Wasser' : de(cc, 1) + ' % Salz'}: Masse ${dm(cc) > 0 ? '+' : ''}${de(dm(cc), 1)} %`, dm(cc) >= 0); if (res.size >= 4) { tick('k'); iso.style.display = ''; } drawPlot(); }, 'chip'));
  const pc = cv(w, 560, 150);
  const iso = el(w, 'div', 'labRow2'); iso.style.display = 'none'; el(iso, 'b', null, kl ? 'Wo bleibt das Stäbchen etwa gleich schwer?' : 'Isotonisch etwa bei:');
  for (const [t, ok] of [['0 %', false], ['knapp 1 %', true], ['5 %', false]]) btn(iso, t, () => { if (ok) { tick('i'); say(n, '✔ Dort ist außen genauso viel gelöst wie im Zellsaft – kein Netto-Wasserstrom.', true); } else say(n, '✘ Schau, wo die Kurve die Nulllinie schneidet.', false); }, 'chip');
  if (!kl) chipRow(w, 'Zelle:', [['Zwiebelzelle', 0], ['Rotes Blutkörperchen', 1]], (v) => { cell = v; state = 1; }, 0);
  chipRow(w, 'Mikroskop – Lösung:', kl ? [['klares Wasser', 0], ['wenig Salz', 1], ['viel Salz', 2]] : [['destilliertes Wasser', 0], ['0,9 % NaCl', 1], ['5 % NaCl', 2]], (v) => { med = v; if (cell === 0 && v === 2) plasmo = true; if (cell === 0 && v === 2) tick('pl'); if (cell === 0 && v === 0 && plasmo) tick('de'); if (cell === 1) { rbc.add(v); if (rbc.size === 3) tick('rb'); } }, 1);
  const rbc = new Set();
  const c = cv(w, 560, 170), n = note(w);
  const CH = [['k', 'Mindestens vier Lösungen testen'], ['i', 'Den Punkt ohne Massenänderung finden'], ['pl', kl ? 'Salatzelle in Salzwasser beobachten' : 'Plasmolyse beobachten (Zwiebelzelle in 5 %)'], ['de', kl ? 'Die Zelle in Wasser wieder prall machen' : 'Deplasmolyse: zurück in Wasser']];
  if (!kl) CH.push(['rb', 'Rotes Blutkörperchen in allen drei Lösungen']);
  const tick = checks(w, n, CH, '✔ Osmose verstanden – die Salz-Brüder sind überführt.', ready);
  const drawPlot = () => {
    const pts = [...res.entries()].sort((a, b) => a[0] - b[0]);
    pc.fillStyle = '#0d1b2a'; pc.fillRect(0, 0, 560, 150); const X = (x) => 50 + x / 5 * 490, Y = (y) => 75 - y * 2.8;
    pc.strokeStyle = 'rgba(255,255,255,.35)'; pc.beginPath(); pc.moveTo(50, 8); pc.lineTo(50, 142); pc.moveTo(50, 75); pc.lineTo(548, 75); pc.stroke();
    pc.fillStyle = '#9ab'; pc.font = '11px system-ui'; pc.fillText('Massenänderung in %', 56, 14); pc.textAlign = 'right'; pc.fillText('Salzgehalt in %', 548, 92); pc.fillText('+10', 46, Y(10) + 4); pc.fillText('0', 46, 79); pc.fillText('−20', 46, Y(-20) + 4); pc.textAlign = 'left';
    if (pts.length > 1) { pc.strokeStyle = '#7CFF4F'; pc.lineWidth = 2; pc.beginPath(); pts.forEach(([x, y], i) => (i ? pc.lineTo(X(x), Y(y)) : pc.moveTo(X(x), Y(y)))); pc.stroke(); pc.lineWidth = 1; }
    for (const [x, y] of pts) { pc.fillStyle = y >= 0 ? '#7CFF4F' : '#ff6b6b'; pc.beginPath(); pc.arc(X(x), Y(y), 4, 0, 7); pc.fill(); }
  };
  const frame = () => {
    const dt = tk(), goal = med === 0 ? 1.25 : med === 1 ? 1 : 0.55; state += (goal - state) * Math.min(1, dt * 1.5);
    c.fillStyle = '#05080f'; c.fillRect(0, 0, 560, 170); c.save(); c.beginPath(); c.arc(280, 85, 80, 0, 7); c.clip();
    c.fillStyle = med === 0 ? '#e8f6fb' : med === 1 ? '#eef2f0' : '#f5ece0'; c.fillRect(200, 5, 160, 160);
    if (cell === 0) {   // Pflanzenzelle: Wand bleibt, Protoplast schrumpft (Plasmolyse) oder liegt prall an
      for (const ox of [-130, 0, 130]) { const x0 = 280 + ox - 60, y0 = 45; c.strokeStyle = '#6b8f3a'; c.lineWidth = 6; c.strokeRect(x0, y0, 120, 80); c.lineWidth = 1;
        const s = Math.min(1, state), wv = 112 * s, hv = 72 * s; c.fillStyle = kl ? '#b7e4c7' : '#e0aaff'; c.beginPath(); c.ellipse(x0 + 60, y0 + 40, wv / 2, hv / 2, 0, 0, 7); c.fill();
        c.fillStyle = '#7b6d8d'; c.beginPath(); c.arc(x0 + 60 - wv * 0.35, y0 + 40, 5, 0, 7); c.fill(); }
    } else {            // Rotes Blutkörperchen: quillt und platzt (Hämolyse) bzw. schrumpft stachelig
      const s = state; c.fillStyle = '#e63946';
      if (s > 1.2 && med === 0) { c.strokeStyle = 'rgba(230,57,70,.4)'; c.setLineDash([5, 5]); c.beginPath(); c.arc(280, 85, 46, 0, 7); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(230,57,70,.15)'; c.beginPath(); c.arc(280, 85, 60, 0, 7); c.fill(); }
      else { c.beginPath(); const R = 34 * s; for (let a = 0; a <= 6.3; a += 0.15) { const spike = med === 2 ? 1 + 0.12 * Math.sin(a * 12) : 1; const x = 280 + Math.cos(a) * R * spike, y = 85 + Math.sin(a) * R * spike * (med === 1 ? 0.8 : 1); a ? c.lineTo(x, y) : c.moveTo(x, y); } c.fill();
        if (med === 1) { c.fillStyle = '#b5172a'; c.beginPath(); c.ellipse(280, 85, 12, 9, 0, 0, 7); c.fill(); } }
    }
    c.restore(); c.strokeStyle = '#333'; c.lineWidth = 5; c.beginPath(); c.arc(280, 85, 82, 0, 7); c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#fff'; c.font = '12px system-ui';
    const txt = cell === 0 ? (med === 0 ? 'prall: Turgor drückt gegen die Zellwand' : med === 1 ? 'kaum Veränderung' : kl ? 'schlaff: Wasser ist ausgeströmt' : 'Plasmolyse: Protoplast löst sich von der Wand')
      : (med === 0 ? (state > 1.2 ? 'Hämolyse: Die Zelle ist geplatzt' : 'quillt auf …') : med === 1 ? 'isotonisch: normale Form' : 'geschrumpft, stachelig (Stechapfelform)');
    c.fillText(txt, 10, 18); c.fillText(cell === 0 ? (kl ? 'Salatzelle' : 'Zwiebelzelle') : 'Rotes Blutkörperchen', 10, 160);
    raf = requestAnimationFrame(frame);
  };
  drawPlot(); frame(); return () => cancelAnimationFrame(raf);
});

// =============== STATIONEN DES LEBENS ===============
const klL = () => K.isKlein('leben');

const lab_kidney = L('🫘 Nierenzentrum: Das Nephron-Modell', 'Teil 1: Was passiert mit den Stoffen im Blut? Wähle einen Stoff und seinen Weg durch das Nephron. Teil 2: Stell den Regler ein und beobachte die Harnmenge.', () => klL() ? [
  { q: 'Warum wurde der Urin dunkler, als du wenig getrunken hast?', o: ['*Die Niere holt mehr Wasser zurück – die Abfallstoffe sind in weniger Wasser gelöst.', 'Weil Blut in den Urin gelangt.', 'Weil die Niere schlechter arbeitet.'], x: 'Dunkler Urin heißt meist: mehr trinken!' },
  { q: 'Was macht die Dialysemaschine bei Tomás?', o: ['*Sie filtert Abfallstoffe und überschüssiges Wasser aus seinem Blut – wie eine künstliche Niere.', 'Sie pumpt sein Herz.', 'Sie gibt ihm Sauerstoff.'], x: 'Dreimal pro Woche, jeweils mehrere Stunden.' },
] : [
  { q: 'Wann schüttet die Hypophyse besonders viel ADH aus?', o: ['*Bei Wassermangel (hohe Salzkonzentration im Blut)', 'Nach dem Trinken von viel Wasser', 'Im Schlaf immer gleich viel'], x: 'Osmorezeptoren im Hypothalamus messen die Konzentration – ein negativer Rückkopplungskreis.' },
  { q: 'Fehlt ADH (Diabetes insipidus), entstehen bis zu 20 Liter Harn pro Tag. Warum?', o: ['*Ohne Aquaporine im Sammelrohr kann dort kaum Wasser zurückresorbiert werden.', 'Weil der Glomerulus mehr filtert.', 'Weil Glukose im Harn ist.'], x: 'Der Primärharn bleibt verdünnt und wird zum großen Teil ausgeschieden.' },
], (w, ready) => {
  const kl = klL();
  const S = [['Blutzellen', '#e63946', 0], ['Eiweiße', '#f4a261', 0], ['Wasser', '#4cc9f0', 1], ['Glukose', '#ffd23f', 1], ['Salze', '#e0e1dd', 1], ['Harnstoff', '#a7c957', 2]];
  const WAY = kl ? ['bleibt im Blut (zu groß für den Filter)', 'wird gefiltert und fast ganz zurückgeholt', 'wird gefiltert und mit dem Urin ausgeschieden']
    : ['nicht filtriert – bleibt im Blut', 'filtriert, fast vollständig rückresorbiert', 'filtriert, zu einem großen Teil ausgeschieden'];
  let sel = -1, slider = 0.5, raf = 0, t = 0; const tk = clock(), done = new Set(), dots = [];
  const c = cv(w, 560, 210), n = note(w);
  const r1 = el(w, 'div', 'labRow2'); el(r1, 'b', null, 'Stoff:');
  const sb = S.map((s, i) => btn(r1, s[0], () => { sel = i; sb.forEach((b, k) => b.classList.toggle('on', k === i)); say(n, `${s[0]}: Welchen Weg nimmt der Stoff?`, undefined); }, 'chip'));
  const r2 = el(w, 'div', 'labRow2'); el(r2, 'b', null, 'Weg:');
  WAY.forEach((tx, wi) => btn(r2, tx, () => {
    if (sel < 0) return say(n, 'Wähle zuerst einen Stoff.', false);
    const s = S[sel]; if (s[2] !== wi) return say(n, `✘ ${s[0]} nimmt einen anderen Weg.`, false);
    done.add(sel); sb[sel].disabled = true; for (let k = 0; k < 6; k++) dots.push({ c: s[1], way: wi, p: -k * 0.12 });
    say(n, `✔ ${s[0]}: ${tx}.`, true); sel = -1; if (done.size === S.length) tick('f');
  }, 'chip'));
  const r3 = el(w, 'div', 'labRow2'); el(r3, 'b', null, kl ? 'Heute getrunken: wenig' : 'ADH-Ausschüttung: keine');
  const sl = el(r3, 'input'); sl.type = 'range'; sl.min = 0; sl.max = 100; sl.value = 50; sl.style.width = '220px'; el(r3, 'b', null, kl ? 'viel' : 'maximal');
  const tick = checks(w, n, kl ? [['f', 'Alle Stoffe richtig durch die Niere schicken'], ['lo', 'Wenig trinken: Urin beobachten'], ['hi', 'Viel trinken: Urin beobachten']]
    : [['f', 'Alle Stoffe richtig durch das Nephron schicken'], ['hi', 'Maximal ADH: konzentrierter Harn'], ['lo', 'Kein ADH: Harnflut (Diabetes insipidus)']], '✔ Niere verstanden – und klar, warum Tomás ohne sie nicht leben kann.', ready);
  sl.oninput = () => { slider = sl.value / 100; if (kl) { if (slider < 0.1) tick('lo'); if (slider > 0.9) tick('hi'); } else { if (slider > 0.9) tick('hi'); if (slider < 0.08) tick('lo'); } };
  const vol = () => kl ? Math.max(0.4, 0.5 + slider * 3.5 - 0.8) : 0.5 + Math.pow(1 - slider, 3) * 17.5;
  const PATH = [[40, 60], [120, 60], [150, 80], [200, 80], [250, 70], [300, 90], [330, 170], [360, 90], [420, 80], [470, 90], [470, 200]];
  const along = (p) => { const L2 = PATH.length - 1, f = Math.max(0, Math.min(1, p)) * L2, i = Math.min(L2 - 1, Math.floor(f)), u = f - i; return [PATH[i][0] + (PATH[i + 1][0] - PATH[i][0]) * u, PATH[i][1] + (PATH[i + 1][1] - PATH[i][1]) * u]; };
  const frame = () => {
    const dt = tk(); t += dt; c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 210);
    c.strokeStyle = '#e63946'; c.lineWidth = 6; c.beginPath(); c.moveTo(10, 40); c.lineTo(130, 40); c.stroke(); c.strokeStyle = '#457b9d'; c.beginPath(); c.moveTo(130, 30); c.bezierCurveTo(250, 10, 400, 20, 540, 30); c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#ff6b6b'; c.beginPath(); c.arc(130, 60, 20, 0, 7); c.fill(); c.strokeStyle = '#ffd6a5'; c.lineWidth = 2; c.beginPath(); c.arc(130, 60, 26, 0.6, 5.7); c.stroke();
    c.strokeStyle = '#ffd6a5'; c.lineWidth = 9; c.beginPath(); PATH.slice(2).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText(kl ? 'Filter (Nierenkörperchen)' : 'Glomerulus + Bowman-Kapsel', 70, 100); c.fillText(kl ? 'Nierenkanälchen' : 'prox. Tubulus', 210, 112); c.fillText(kl ? 'Schleife' : 'Henle-Schleife', 300, 195); c.textAlign = 'right'; c.fillText(kl ? 'Sammelrohr' : 'Sammelrohr (ADH)', 462, 150); c.textAlign = 'left'; c.fillText('Blut', 14, 32); c.fillText(kl ? 'zum Harnleiter' : 'Endharn', 480, 205);
    for (const d of dots) {
      d.p += dt * 0.12; if (d.p > 1.15) d.p = -0.1;
      let x, y;
      if (d.way === 0) { const u = (d.p + 0.1) / 1.25; x = 10 + u * 530; y = 40 - Math.sin(u * 3) * 6; if (x > 130) y = 30 - (x - 130) * 0.01; }
      else { [x, y] = along(d.p); if (d.way === 1 && d.p > 0.35) { const u = (d.p - 0.35) * 2.5; y -= Math.min(1, u) * (y - 28); } }
      if (d.p < 0) continue; c.fillStyle = d.c; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill();
    }
    const v = vol(), col = v > 3 ? '#fffbe0' : v > 1.5 ? '#ffe680' : v > 0.8 ? '#ffc93c' : '#d98e04';
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(505, 120, 44, 70); c.fillStyle = col; const hh = Math.min(70, v / (kl ? 3.5 : 18) * 70); c.fillRect(505, 190 - hh, 44, hh);
    c.fillStyle = '#fff'; c.font = 'bold 12px system-ui'; c.fillText(`Harn: ${de(v, 1)} l/Tag`, 20, 170); c.font = '11px system-ui'; c.fillStyle = '#9ab'; c.fillText(kl ? 'Gefiltert pro Tag: ca. 180 l' : 'Primärharn ca. 180 l/Tag', 20, 190);
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_match = L('🧬 Transplantationszentrum: Passt die Niere?', 'Tomás hat Blutgruppe A. Prüfe die Angebote: Welche Niere passt? Danach stellst du die Medikamente gegen Abstoßung ein.', () => klL() ? [
  { q: 'Warum passte die Niere mit Blutgruppe B nicht zu Tomás (A)?', o: ['*Sein Immunsystem hat Antikörper gegen B und würde die Niere angreifen.', 'Weil sie zu groß ist.', 'Weil B die seltenste Blutgruppe ist.'], x: 'Wie bei einer Bluttransfusion müssen die Blutgruppen zusammenpassen.' },
  { q: 'Was passierte bei zu hoher Medikamentendosis?', o: ['*Das Immunsystem war so geschwächt, dass Infektionen drohten.', 'Die Niere wuchs.', 'Gar nichts.'], x: 'Man braucht genau die richtige Dosis – lebenslang mit regelmäßigen Kontrollen.' },
] : [
  { q: 'Warum ist Spenderin S. besser geeignet als Spender M., obwohl beide von der Blutgruppe her passen?', o: ['*Bei ihr stimmen 5 von 6 HLA-Merkmalen überein – das Abstoßungsrisiko ist geringer.', 'Weil sie jünger ist.', 'Weil Blutgruppe 0 nie passt.'], x: 'HLA-Merkmale sind Erkennungsmoleküle auf Körperzellen, an denen das Immunsystem „fremd“ erkennt.' },
  { q: 'Welche Zellen sind bei der akuten Abstoßung vor allem beteiligt?', o: ['*T-Lymphozyten, die fremde HLA-Moleküle erkennen', 'Rote Blutkörperchen', 'Blutplättchen'], x: 'Immunsuppressiva hemmen vor allem die Aktivierung der T-Zellen.' },
], (w, ready) => {
  const kl = klL();
  const D = [['Schwarzmarkt-Niere', '?', '–', false, 'Ungeprüft: Blutgruppe unbekannt, keine Untersuchung auf Krankheiten.'], ['Spenderin K.', 'B', '1/6', false, 'Blutgruppe B passt nicht zu A.'], ['Spender M.', '0', '2/6', true, 'Blutgruppe 0 passt zu A.'],
    ['Spenderin S.', 'A', '5/6', true, 'Gleiche Blutgruppe.'], ['Spender R.', 'AB', '3/6', false, 'AB passt nicht zu A.']];
  let sel = -1, dose = 0.15, raf = 0, t = 0; const tk = clock(), judged = new Set(), seen = new Set();
  const c = cv(w, 560, 190), n = note(w);
  const r1 = el(w, 'div', 'labRow2'); el(r1, 'b', null, 'Angebot:');
  const db = D.map((d, i) => btn(r1, d[0], () => { sel = i; db.forEach((b, k) => b.classList.toggle('on', k === i)); say(n, `${d[0]}: Blutgruppe ${d[1]}${kl ? '' : `, HLA-Übereinstimmung ${d[2]}`}. Passt die Niere?`, undefined); draw(); }, 'chip'));
  const r2 = el(w, 'div', 'labRow2'); el(r2, 'b', null, 'Urteil:');
  for (const [tx, v] of [['✔ passt', true], ['✘ passt nicht', false]]) btn(r2, tx, () => {
    if (sel < 0) return say(n, 'Wähle zuerst ein Angebot.', false);
    const d = D[sel]; if (d[3] !== v) return say(n, `✘ Schau dir die Blutgruppe noch einmal an. Tomás hat A.`, false);
    judged.add(sel); db[sel].disabled = true; say(n, `✔ ${d[4]}`, true); sel = -1; if (judged.size === D.length) { tick('b'); if (!kl) best.style.display = ''; } draw();
  }, 'chip');
  const best = el(w, 'div', 'labRow2'); best.style.display = 'none'; el(best, 'b', null, 'Wer bekommt den Zuschlag?');
  for (const [tx, ok] of [['Spender M. (0, HLA 2/6)', false], ['Spenderin S. (A, HLA 5/6)', true]]) btn(best, tx, () => { if (ok) { tick('h'); say(n, '✔ Mehr übereinstimmende HLA-Merkmale = geringeres Abstoßungsrisiko.', true); } else say(n, '✘ Beide passen von der Blutgruppe – aber wo stimmen mehr Gewebemerkmale überein?', false); }, 'chip');
  const r3 = el(w, 'div', 'labRow2'); el(r3, 'b', null, 'Medikamente gegen Abstoßung: wenig');
  const sl = el(r3, 'input'); sl.type = 'range'; sl.min = 0; sl.max = 100; sl.value = 15; sl.style.width = '220px'; el(r3, 'b', null, 'viel');
  const CH = [['b', 'Alle Angebote prüfen']]; if (!kl) CH.push(['h', 'Die beste Niere auswählen']); CH.push(['lo', 'Zu wenig Medikamente: Abstoßung beobachten'], ['hi', 'Zu viele Medikamente: Infektionsgefahr beobachten'], ['ok', 'Die passende Dosis finden']);
  const tick = checks(w, n, CH, '✔ Legal, geprüft, passend – so sieht eine sichere Transplantation aus.', ready);
  sl.oninput = () => { dose = sl.value / 100; };
  const draw = () => {};
  const frame = () => {
    const dt = tk(); t += dt;
    const st = dose < 0.35 ? 'lo' : dose > 0.8 ? 'hi' : 'ok'; if (judged.size === D.length) { if (!seen.has(st)) { seen.add(st); } if (seen.has(st)) tick(st); }
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 190);
    c.fillStyle = st === 'lo' ? '#9d4edd' : '#c1121f'; c.beginPath(); c.ellipse(280, 95, 46, 62, 0.25, 0, 7); c.fill(); c.fillStyle = '#0d1b2a'; c.beginPath(); c.ellipse(312, 95, 14, 20, 0.25, 0, 7); c.fill();
    const nT = st === 'lo' ? 9 : st === 'ok' ? 3 : 1; c.fillStyle = '#4cc9f0';
    for (let k = 0; k < nT; k++) { const a = t * 0.8 + k * 0.7, r = st === 'lo' ? 66 + Math.sin(t * 3 + k) * 4 : 110; c.beginPath(); c.arc(280 + Math.cos(a) * r, 95 + Math.sin(a) * r * 0.75, 7, 0, 7); c.fill(); }
    if (st === 'hi') { c.fillStyle = '#80ed99'; for (let k = 0; k < 8; k++) { const x = 60 + ((k * 61 + t * 30) % 440), y = 30 + (k * 37) % 140; c.save(); c.translate(x, y); c.rotate(k); c.fillRect(-8, -3, 16, 6); c.restore(); } }
    c.fillStyle = '#fff'; c.font = 'bold 12px system-ui'; c.fillText(st === 'lo' ? '⚠ Abstoßung: T-Zellen greifen die Niere an' : st === 'hi' ? '⚠ Abwehr zu schwach: Bakterien vermehren sich' : '✔ Stabil: Niere arbeitet, Abwehr ausreichend', 12, 20);
    c.font = '11px system-ui'; c.fillStyle = '#9ab'; c.fillText(judged.size === D.length ? 'Neue Niere eingesetzt' : 'Erst alle Angebote prüfen …', 12, 182);
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_braindeath = L('🏥 Intensivstation: Die Hirntoddiagnostik', 'Ein Patient mit schwerer Hirnblutung wird beatmet. Führe die Untersuchungen durch, wie es die Richtlinien vorschreiben. Achte auf die Monitore.', () => klL() ? [
  { q: 'Das Herz schlug die ganze Zeit. War der Patient trotzdem tot?', o: ['*Ja – das Gehirn war endgültig ausgefallen; das Herz schlug nur dank Beatmung weiter.', 'Nein, wer einen Herzschlag hat, lebt.', 'Das kann man nicht wissen.'], x: 'Das Herz hat einen eigenen Taktgeber, braucht aber Sauerstoff aus der Beatmung.' },
  { q: 'Warum muss ein zweiter Arzt alles noch einmal prüfen?', o: ['*Damit ganz sicher kein Fehler passiert – unabhängig vom ersten Arzt.', 'Weil der erste Arzt müde ist.', 'Damit es schneller geht.'], x: 'Beide gehören nicht zum Team, das Organe entnimmt oder transplantiert.' },
] : [
  { q: 'Warum prüft man beim Apnoe-Test den CO₂-Gehalt im Blut?', o: ['*Ein hoher CO₂-Wert ist der stärkste Atemreiz – fehlt die Atmung trotzdem, ist das Atemzentrum im Hirnstamm ausgefallen.', 'Weil CO₂ das Gehirn heilt.', 'Um den Blutzucker zu messen.'], x: 'Der Test wird unter Sauerstoffgabe durchgeführt, damit kein zusätzlicher Schaden entsteht.' },
  { q: 'Welche Funktion hat der Nachweis der Irreversibilität (z. B. Null-Linien-EEG)?', o: ['*Er belegt, dass der Ausfall endgültig ist und nicht nur vorübergehend.', 'Er zeigt, ob das Herz schlägt.', 'Er misst die Körpertemperatur.'], x: 'Alternativ: festgelegte Wartezeit und erneute klinische Untersuchung.' },
], (w, ready) => {
  const kl = klL();
  const T = kl ? [
    ['Laut ansprechen und Schmerzreiz', 'k', 'Keine Reaktion: tiefe Bewusstlosigkeit (Koma).'],
    ['Pupillen mit Licht prüfen', 'p', 'Pupillen weit und lichtstarr – kein Pupillenreflex.'],
    ['Beatmung kurz pausieren (Atemtest)', 'a', 'Keine eigene Atembewegung – das Atemzentrum ist ausgefallen.'],
    ['Herzschlag ansehen', 'h', 'Das Herz schlägt – weil die Maschine beatmet. Das ist kein Zeichen, dass das Gehirn arbeitet.'],
  ] : [
    ['Patientenakte: Voraussetzungen prüfen', 'v', 'Schwere Hirnblutung im CT. Narkosemittel seit 3 Tagen abgesetzt, keine Vergiftung, Körpertemperatur 36,6 °C – Voraussetzungen erfüllt.'],
    ['Schmerzreiz setzen', 'k', 'Keine Reaktion, keine Abwehrbewegung: Koma.'],
    ['Pupillen beleuchten', 'p', 'Weite, lichtstarre Pupillen beidseits.'],
    ['Hornhaut berühren', 'c', 'Kein Lidschluss: Kornealreflex erloschen.'],
    ['Absaugen in der Luftröhre', 'r', 'Kein Husten- oder Würgereflex.'],
    ['Apnoe-Test', 'a', 'Beatmung pausiert, CO₂ steigt über 60 mmHg – keine Atembewegung.'],
    ['EEG ableiten (Irreversibilität)', 'i', 'Null-Linien-EEG über 30 Minuten: keine elektrische Hirnaktivität.'],
    ['Herzschlag ansehen', 'h', 'Das Herz schlägt – dank Beatmung und Medikamenten. Kein Kriterium für die Hirnfunktion.'],
  ];
  let eegFlat = false, apnea = false, raf = 0, t = 0; const tk = clock(), did = new Set();
  const c = cv(w, 560, 190), n = note(w);
  const r1 = el(w, 'div', 'labRow2');
  T.forEach(([tx, k, res]) => btn(r1, tx, () => {
    if (!kl && k !== 'v' && !did.has('v')) return say(n, '✘ Zuerst die Voraussetzungen prüfen: Narkose, Vergiftung oder Unterkühlung könnten den Ausfall nur vortäuschen.', false);
    did.add(k); if (k === 'i') eegFlat = true; if (k === 'a') { apnea = true; setTimeout(() => { apnea = false; }, 2500); }
    say(n, (k === 'h' ? 'ℹ ' : '✔ ') + res, true); tick(k);
  }, 'chip'));
  const r2 = el(w, 'div', 'labRow2');
  btn(r2, '👩‍⚕️ Zweite Ärztin prüft unabhängig', () => {
    const need = T.map((x) => x[1]).filter((k) => k !== 'h');
    if (!need.every((k) => did.has(k))) return say(n, '✘ Erst müssen alle Untersuchungen vollständig sein.', false);
    tick('z'); say(n, '✔ Die zweite Ärztin – nicht aus dem Transplantationsteam – kommt zum selben Ergebnis. Der Hirntod ist festgestellt. Erst jetzt wird die Familie nach dem Willen des Verstorbenen gefragt.', true);
  }, 'chip');
  const CH = T.map(([tx, k]) => [k, k === 'h' ? 'Verstehen, warum das Herz noch schlägt' : tx]); CH.push(['z', 'Unabhängige Bestätigung durch eine zweite Ärztin']);
  const tick = checks(w, n, CH, '✔ Diagnose nach Richtlinie – nichts davon ist Willkür. Die Flyer lügen.', ready);
  const frame = () => {
    const dt = tk(); t += dt; c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 190);
    c.fillStyle = '#111d2b'; c.fillRect(10, 10, 540, 170);
    const line = (y, col, f, label) => { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); for (let x = 0; x < 380; x += 2) { const v = f(x / 380 * 6 + t); x ? c.lineTo(150 + x, y + v) : c.moveTo(150 + x, y + v); } c.stroke(); c.lineWidth = 1; c.fillStyle = col; c.font = 'bold 11px system-ui'; c.fillText(label, 20, y + 4); };
    line(45, '#7CFF4F', (u) => { const ph = (u * 1.2) % 1; return ph < 0.05 ? -22 : ph < 0.08 ? 10 : 0; }, 'EKG ♥ 82/min');
    line(95, '#4cc9f0', (u) => apnea ? 0 : -Math.max(0, Math.sin(u * 1.5)) * 14, apnea ? 'Beatmung: PAUSE' : 'Beatmung (Gerät)');
    line(145, '#ffd23f', (u) => eegFlat ? 0 : Math.sin(u * 23) * 3 + Math.sin(u * 37) * 2, eegFlat ? 'EEG: Null-Linie' : 'EEG: noch nicht abgeleitet');
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_donation = L('📇 Infoabend: Der Organspendeausweis', 'Übungsausweise für erfundene Personen: Kreuze an, was die Person möchte. Deine eigene Entscheidung triffst du frei – auch „Nein“ ist eine gültige Entscheidung.', () => klL() ? [
  { q: 'Warum ist es gut, die eigene Entscheidung festzuhalten – egal ob Ja oder Nein?', o: ['*Dann müssen die Angehörigen nicht in einer schweren Situation raten, was man gewollt hätte.', 'Weil man sonst Strafe zahlt.', 'Weil es Pflicht ist, Ja zu sagen.'], x: 'Bei rund zwei Dritteln der möglichen Spenden fehlt eine dokumentierte Entscheidung.' },
  { q: 'Wie viele Menschen spendeten 2025 in Deutschland nach ihrem Tod Organe?', o: ['*985', '8.200', '50.000'], x: 'Gleichzeitig warteten rund 8.200 Menschen auf ein Organ.' },
] : [
  { q: 'Bei rund zwei Dritteln der Spendermeldungen kommt keine Organspende zustande – häufig, weil keine dokumentierte Entscheidung vorliegt. Welche Folgerung ist am besten begründet?', o: ['*Mehr dokumentierte Entscheidungen würden den Angehörigen helfen und könnten mehr Spenden ermöglichen.', 'Man sollte Angehörige gar nicht mehr fragen.', 'Organspende sollte bezahlt werden.'], x: 'Genau hier setzen Befürworter der Widerspruchslösung und der Aufklärung an – mit unterschiedlichen Mitteln.' },
  { q: 'Welches Gegenargument zur Widerspruchslösung wird in der Debatte häufig genannt?', o: ['*Schweigen sei keine Zustimmung – der Staat dürfe über den Körper nicht ohne ausdrückliches Ja verfügen.', 'Es gäbe dann zu viele Organe.', 'Organe könnten nicht mehr gekühlt werden.'], x: 'Befürworter halten dagegen: Jeder kann einfach widersprechen, es geht nur darum, sich einmal zu entscheiden.' },
], (w, ready) => {
  const BOX = ['Ja, alle Organe', 'Ja, mit Ausnahme von …', 'Ja, nur folgende …', 'Nein', 'Eine Person meines Vertrauens entscheidet'];
  const P = [['Lena (17)', '„Ich möchte nach meinem Tod alles spenden, was anderen hilft.“', 0], ['Murat (45)', '„Gern – aber mein Herz nicht.“', 1], ['Sofia (30)', '„Nur meine Nieren und die Hornhaut der Augen.“', 2],
    ['Herr Klein (70)', '„Ich habe nachgedacht und möchte das nicht.“', 3], ['Ayşe (52)', '„Das soll meine Tochter für mich entscheiden.“', 4]];
  let k = 0, mark = -1; const ok = new Set();
  const c = cv(w, 560, 170), n = note(w);
  const r1 = el(w, 'div', 'labRow2');
  BOX.forEach((b, i) => btn(r1, b, () => {
    if (k >= P.length) return; if (P[k][2] !== i) { mark = -1; draw(); return say(n, `✘ Lies noch einmal, was ${P[k][0].split(' ')[0]} sagt.`, false); }
    mark = i; draw(); say(n, `✔ ${P[k][0]}: „${b}“. ${i === 3 ? 'Auch ein Nein hilft – die Familie weiß dann Bescheid.' : ''}`, true);
    setTimeout(() => { k++; mark = -1; if (k >= P.length) tick('a'); draw(); }, 700);
  }, 'chip'));
  const age = el(w, 'div', 'labRow2'); el(age, 'b', null, 'Ab 14 Jahren darf man einer Spende …');
  for (const [tx, v] of [['widersprechen', true], ['zustimmen', false]]) btn(age, tx, () => { if (v) { tick('w'); say(n, '✔ Widersprechen ab 14, zustimmen ab 16 Jahren.', true); } else say(n, '✘ Zustimmen kann man erst ab 16.', false); }, 'chip');
  const f = el(w, 'div', 'labRow2'); btn(f, '📊 Zahlen 2025 ansehen', () => { facts = true; tick('z'); draw(); say(n, 'DSO 2025: 985 Menschen spendeten nach ihrem Tod Organe, 3.256 Organe wurden transplantiert – und rund 8.200 Menschen standen Ende 2025 auf der Warteliste.', true); }, 'chip');
  let facts = false;
  const tick = checks(w, n, [['a', 'Fünf Übungsausweise richtig ausfüllen'], ['w', 'Die Altersgrenzen kennen'], ['z', 'Die aktuellen Zahlen ansehen']], '✔ Infoabend geschafft. Ob und wie du selbst spendest, entscheidest allein du.', ready);
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 170);
    if (facts) {
      const bar = (y, v, max, col, lab) => { c.fillStyle = col; c.fillRect(170, y, v / max * 360, 22); c.fillStyle = '#fff'; c.font = 'bold 12px system-ui'; c.fillText(lab, 12, y + 16); c.fillText(v.toLocaleString('de-DE'), 176 + v / max * 360 - (v > 3000 ? 60 : -6), y + 16); };
      bar(18, 8199, 8199, '#e63946', 'Warteliste (31.12.2025)'); bar(60, 3256, 8199, '#4cc9f0', 'Transplantierte Organe'); bar(102, 985, 8199, '#7CFF4F', 'Spender nach dem Tod');
      c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText('Quelle: Deutsche Stiftung Organtransplantation (DSO), Jahresbericht 2025', 12, 160); return;
    }
    if (k >= P.length) { c.fillStyle = '#9ef0b5'; c.font = 'bold 16px system-ui'; c.fillText('✔ Alle Übungsausweise ausgefüllt', 140, 90); return; }
    c.fillStyle = '#f8f9fa'; c.fillRect(150, 10, 400, 150); c.fillStyle = '#e63946'; c.fillRect(150, 10, 400, 24); c.fillStyle = '#fff'; c.font = 'bold 13px system-ui'; c.fillText('ÜBUNGS-Organspendeausweis (erfundene Person)', 160, 27);
    c.fillStyle = '#111'; c.font = '12px system-ui'; BOX.forEach((b, i) => { c.strokeStyle = '#333'; c.strokeRect(165, 44 + i * 22, 13, 13); if (mark === i) { c.fillStyle = '#e63946'; c.font = 'bold 14px system-ui'; c.fillText('✗', 166, 56 + i * 22); c.fillStyle = '#111'; c.font = '12px system-ui'; } c.fillText(b, 186, 55 + i * 22); });
    c.fillStyle = '#fff'; c.font = 'bold 13px system-ui'; c.fillText(P[k][0], 10, 30); c.font = '12px system-ui'; const words = P[k][1].split(' '); let line = '', y = 52; for (const wd of words) { if (c.measureText(line + wd).width > 132) { c.fillText(line, 10, y); y += 16; line = ''; } line += wd + ' '; } c.fillText(line, 10, y);
  };
  draw();
});

// =============== PFLANZEN & BLÜTEN ===============
const klP = () => K.isKlein('pflanze');

const lab_xylem = L('🌿 Uni-Gewächshaus: Der Selleriestangen-Versuch', 'Selleriestangen stehen in blauem Wasser. Stell die Bedingungen ein, starte eine Stunde und lies ab, wie viel Wasser aufgenommen wurde. Ändere immer nur eine Bedingung!', () => klP() ? [
  { q: 'Bei welcher Bedingung nahm die Stange am wenigsten Wasser auf?', o: ['*Ohne Blätter', 'Mit Wind', 'In der Sonne'], x: 'Ohne Blätter verdunstet fast nichts – also wird auch kaum Wasser nachgezogen.' },
  { q: 'Warum stieg die blaue Farbe im Stängel nach oben?', o: ['*Die Farbe wird mit dem Wasser in feinen Röhren nach oben transportiert.', 'Die Pflanze malt sich an.', 'Die Farbe ist leichter als Luft.'], x: 'Diese Röhren liegen in den Leitbündeln.' },
] : [
  { q: 'Die Plastiktüte über den Blättern senkte die Wasseraufnahme stark. Warum?', o: ['*In der Tüte steigt die Luftfeuchte – das Konzentrationsgefälle für Wasserdampf sinkt, es verdunstet weniger.', 'Die Tüte hält das Licht ab.', 'Die Tüte drückt die Spaltöffnungen zu.'], x: 'Transpiration ist Diffusion von Wasserdampf aus dem Blatt in die Luft.' },
  { q: 'Was beweist der Versuch „ohne Blätter“?', o: ['*Der Hauptantrieb des Wassertransports ist die Transpiration an den Blättern (Transpirationssog).', 'Der Wurzeldruck ist der Hauptantrieb.', 'Blätter verbrauchen das meiste Wasser für Fotosynthese.'], x: 'Für die Fotosynthese wird nur ein sehr kleiner Teil des Wassers verbraucht.' },
], (w, ready) => {
  const kl = klP();
  let wind = false, sun = true, bag = false, leaves = true, color = 0, raf = 0, run = 0; const tk = clock(), res = [];
  const tg = (label, get, set) => { const b = btn(row, '', () => { set(!get()); upd(); }, 'chip'); const upd = () => { b.textContent = `${label}: ${get() ? 'an' : 'aus'}`; b.classList.toggle('on', get()); }; upd(); return upd; };
  const row = el(w, 'div', 'labRow2');
  tg('💨 Ventilator', () => wind, (v) => { wind = v; }); tg('☀️ Sonne', () => sun, (v) => { sun = v; }); tg(kl ? '🛍️ Tüte über den Blättern' : '🛍️ Tüte (hohe Luftfeuchte)', () => bag, (v) => { bag = v; }); tg('🍃 Blätter', () => leaves, (v) => { leaves = v; });
  const c = cv(w, 560, 200), n = note(w);
  const r2 = el(w, 'div', 'labRow2');
  btn(r2, '⏱️ 1 Stunde laufen lassen', () => {
    const ml = Math.round(4 * (wind ? 1.8 : 1) * (sun ? 1.5 : 0.7) * (bag ? 0.3 : 1) * (leaves ? 1 : 0.1) * 10) / 10;
    const diff = [wind, !sun, bag, !leaves].filter(Boolean).length;
    res.push({ ml, lab: [wind && 'Wind', !sun && 'Schatten', bag && 'Tüte', !leaves && 'o. Blätter'].filter(Boolean).join('+') || 'Kontrolle' }); if (res.length > 6) res.shift();
    run = 1; color = 0;
    if (diff === 0) tick('k'); else if (diff === 1) { if (wind) tick('w'); if (bag) tick('b'); if (!leaves) tick('l'); }
    say(n, `Wasseraufnahme: ${de(ml, 1)} ml pro Stunde.${diff > 1 ? ' Achtung: Du hast mehrere Bedingungen gleichzeitig geändert – dann weißt du nicht, welche wirkt.' : ''}`, diff <= 1);
  }, 'chip');
  const tick = checks(w, n, [['k', 'Kontrolle messen (Sonne an, sonst alles normal)'], ['w', 'Nur den Wind ändern'], ['b', 'Nur die Tüte überstülpen'], ['l', 'Nur die Blätter entfernen']], '✔ Der Motor ist die Verdunstung an den Blättern – darum vertrocknen die ausgerissenen Palmen.', ready);
  const frame = () => {
    const dt = tk(); if (run) { color = Math.min(1, color + dt * 0.6); if (color >= 1) run = 0; }
    c.fillStyle = sun ? '#16324f' : '#0d1b2a'; c.fillRect(0, 0, 560, 200); if (sun) { c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(40, 30, 16, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(76,201,240,.25)'; c.fillRect(80, 150, 60, 44); c.strokeStyle = '#adb5bd'; c.strokeRect(80, 110, 60, 84); c.fillStyle = '#3a86ff'; c.fillRect(81, 150, 58, 43);
    c.fillStyle = '#95d5b2'; c.fillRect(104, 40, 14, 150); const last = res[res.length - 1]; const h = last ? Math.min(1, last.ml / 10) * color : 0;
    c.fillStyle = '#3a86ff'; c.fillRect(107, 190 - h * 150, 3, h * 150); c.fillRect(113, 190 - h * 150, 3, h * 150);
    if (leaves) { c.fillStyle = '#52b788'; for (const [x, y, a] of [[95, 45, -0.6], [128, 40, 0.6], [100, 30, -0.3], [122, 25, 0.3]]) { c.save(); c.translate(x, y); c.rotate(a + (wind ? Math.sin(performance.now() / 120 + x) * 0.15 : 0)); c.beginPath(); c.ellipse(0, 0, 18, 8, 0, 0, 7); c.fill(); c.restore(); } }
    if (bag) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.setLineDash([4, 3]); c.beginPath(); c.ellipse(111, 35, 36, 26, 0, 0, 7); c.stroke(); c.setLineDash([]); }
    if (wind) { c.strokeStyle = 'rgba(255,255,255,.5)'; for (let k = 0; k < 3; k++) { const x = 160 + ((performance.now() / 6 + k * 40) % 80); c.beginPath(); c.moveTo(x, 30 + k * 10); c.lineTo(x - 20, 30 + k * 10); c.stroke(); } }
    c.fillStyle = '#fff'; c.font = 'bold 12px system-ui'; c.fillText('Wasseraufnahme (ml/h)', 270, 22);
    res.forEach((r, i) => { const x = 270 + i * 46; c.fillStyle = '#4cc9f0'; c.fillRect(x, 170 - r.ml * 12, 30, r.ml * 12); c.fillStyle = '#fff'; c.font = '10px system-ui'; c.fillText(de(r.ml, 1), x + 2, 165 - r.ml * 12); c.save(); c.translate(x + 18, 192); c.rotate(-0.5); c.fillText(r.lab, -20, 0); c.restore(); });
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_flower = L('🌹 Blumen Grace: Wir zerlegen eine Rose', 'Zupfe die Blütenteile von außen nach innen ab und lege sie auf das Brett (Legebild). Danach schneidest du den Stiel an.', () => klP() ? [
  { q: 'Welche Blütenteile lagen ganz innen?', o: ['*Der Stempel mit Narbe, Griffel und Fruchtknoten', 'Die Kelchblätter', 'Die Kronblätter'], x: 'Von außen nach innen: Kelch, Krone, Staubblätter, Stempel.' },
  { q: 'Was zeigten die blauen Punkte im angeschnittenen Stiel?', o: ['*Die Leitbündel, in denen das gefärbte Wasser nach oben stieg', 'Blaue Samen', 'Schimmel'], x: 'Beweis: Die Rosen wurden über das Wasser gefärbt.' },
] : [
  { q: 'Du hast 5 Kelchblätter, 5 Kronblätter, viele Staubblätter und mehrere freie Fruchtblätter gezählt. Welche Formel passt (Wildrose)?', o: ['*K5 C5 A∞ G∞', 'K5 C5 A5 G1', 'K∞ C∞ A5 G5'], x: 'Bei der Rose sitzen viele Fruchtblätter in einem krugförmigen Blütenboden – daraus wird die Hagebutte.' },
  { q: 'Im Querschnitt des Stiels lagen die blauen Punkte ringförmig angeordnet. Was verrät das?', o: ['*Bei zweikeimblättrigen Pflanzen wie der Rose liegen die Leitbündel im Stängel ringförmig.', 'Die Farbe war ungleich verteilt.', 'Die Rose ist einkeimblättrig.'], x: 'Bei Einkeimblättrigen (z. B. Mais) sind sie über den Querschnitt verstreut.' },
], (w, ready) => {
  const kl = klP();
  const PARTS = kl ? [['Kelchblätter', 5, '#2d6a4f'], ['Kronblätter', 5, '#4895ef'], ['Staubblätter', 12, '#ffd23f'], ['Stempel', 1, '#90be6d']]
    : [['Kelchblätter (K)', 5, '#2d6a4f'], ['Kronblätter (C)', 5, '#4895ef'], ['Staubblätter (A)', 14, '#ffd23f'], ['Fruchtblätter (G)', 6, '#90be6d']];
  let k = 0, cut = false; const c = cv(w, 560, 200), n = note(w);
  const r = el(w, 'div', 'labRow2'); el(r, 'b', null, 'Abzupfen:');
  const bs = shuffle(PARTS.map((_, i) => i)).map((i) => btn(r, PARTS[i][0], () => {
    if (k >= PARTS.length) return; if (i !== k) return say(n, `✘ Das liegt weiter ${i > k ? 'innen' : 'außen'} – erst kommt etwas anderes dran.`, false);
    bs.find((b) => b.textContent === PARTS[i][0]).disabled = true; k++; say(n, `✔ ${PARTS[i][0]}: ${PARTS[i][1] > 10 ? 'viele' : PARTS[i][1]} Stück aufs Brett gelegt.`, true); if (k === PARTS.length) tick('z'); draw();
  }, 'chip'));
  const r2 = el(w, 'div', 'labRow2'); btn(r2, '🔪 Stiel quer anschneiden', () => { cut = true; tick('s'); say(n, kl ? '✔ Blaue Punkte im Stiel: Dort stieg die Tinte nach oben – die Rose wurde gefärbt!' : '✔ Ringförmig angeordnete blaue Leitbündel – die Farbe kam mit dem Wasser durchs Xylem.', true); draw(); }, 'chip');
  const CH = [['z', 'Rose von außen nach innen zerlegen'], ['s', 'Den Stiel anschneiden']];
  if (!kl) { CH.push(['f', 'Die Blütenformel aufstellen']); const r3 = el(w, 'div', 'labRow2'); el(r3, 'b', null, 'Formel:');
    for (const [tx, ok] of [['K5 C5 A5 G1', false], ['K5 C5 A∞ G∞', true], ['K∞ C5 A∞ G1', false]]) btn(r3, tx, () => { if (k < PARTS.length) return say(n, 'Zerlege die Rose zuerst vollständig.', false); if (ok) { tick('f'); say(n, '✔ K5 C5 A∞ G∞ – viele Staub- und Fruchtblätter.', true); } else say(n, '✘ Zähl auf dem Brett nach.', false); }, 'chip'); }
  const tick = checks(w, n, CH, '✔ Beweis gesichert: gefärbte weiße Rosen, keine Geheimzüchtung.', ready);
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    const cx = 100, cy = 100;
    for (let i = PARTS.length - 1; i >= k; i--) { const [, cnt, col] = PARTS[i], rr = [70, 55, 30, 12][i]; c.fillStyle = col;
      for (let j = 0; j < Math.min(cnt, 14); j++) { const a = j / Math.min(cnt, 14) * 6.283; c.beginPath(); c.ellipse(cx + Math.cos(a) * rr * 0.6, cy + Math.sin(a) * rr * 0.6, i === 2 ? 4 : rr * 0.45, i === 2 ? 4 : rr * 0.28, a, 0, 7); c.fill(); } }
    c.fillStyle = '#e9d8a6'; c.fillRect(200, 10, 350, 130); c.fillStyle = '#5c4a32'; c.font = 'bold 11px system-ui'; c.fillText('Legebild', 208, 24);
    for (let i = 0; i < k; i++) { const [lab, cnt, col] = PARTS[i]; c.fillStyle = '#5c4a32'; c.font = '10px system-ui'; c.fillText(lab, 208, 46 + i * 26); c.fillStyle = col;
      for (let j = 0; j < Math.min(cnt, 14); j++) { c.beginPath(); c.ellipse(320 + j * 16, 42 + i * 26, i === 2 ? 3 : 7, i === 2 ? 3 : 5, 0, 0, 7); c.fill(); } }
    c.fillStyle = '#95d5b2'; c.beginPath(); c.arc(300, 172, 22, 0, 7); c.fill(); c.fillStyle = '#d8f3dc'; c.beginPath(); c.arc(300, 172, 17, 0, 7); c.fill();
    if (cut) { c.fillStyle = '#3a86ff'; for (let j = 0; j < 8; j++) { const a = j / 8 * 6.283; c.beginPath(); c.arc(300 + Math.cos(a) * 11, 172 + Math.sin(a) * 11, 2.6, 0, 7); c.fill(); } }
    c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText(cut ? 'Stielquerschnitt' : 'Stiel (noch nicht angeschnitten)', 330, 176);
  };
  draw();
});

const lab_pollen = L('🐝 Lehrbienenstand: Der Bienenflug', 'Steuere die Biene: Tippe auf die Blüten, die sie anfliegen soll. Zwei Apfelbäume verschiedener Sorten und ein Löwenzahn stehen bereit. Danach testest du AgroMax’ Gift.', () => klP() ? [
  { q: 'Warum brachte Löwenzahn-Pollen der Apfelblüte nichts?', o: ['*Pollen muss von derselben Pflanzenart stammen.', 'Weil Löwenzahn-Pollen zu schwer ist.', 'Weil die Biene ihn verloren hat.'], x: 'Eine Apfelblüte kann nur mit Apfelpollen befruchtet werden.' },
  { q: 'Was passierte, als das Gift gesprüht wurde?', o: ['*Die Biene fand die Blüten nicht mehr – es gab keine Bestäubung und keine Äpfel.', 'Die Biene flog schneller.', 'Es wuchsen mehr Äpfel.'], x: 'Das Gift schädigt das Nervensystem der Bienen.' },
] : [
  { q: 'Warum führte Pollen vom selben Apfelbaum nicht zur Befruchtung?', o: ['*Die Sorte ist selbstunverträglich – nur Pollen einer anderen Sorte wächst zur Samenanlage.', 'Weil der Pollen schon zu alt war.', 'Weil die Biene keinen Nektar fand.'], x: 'Darum pflanzen Obstbauern verschiedene Sorten nebeneinander.' },
  { q: 'Welche Rolle spielt der Pollenschlauch?', o: ['*Er transportiert die Spermazellen durch den Griffel zur Samenanlage.', 'Er saugt Nektar.', 'Er hält die Biene fest.'], x: 'Er wächst von der Narbe aus nach unten.' },
], (w, ready) => {
  const kl = klP();
  const F = [['Apfel A1', 80, 70, 'apfel', 'A'], ['Apfel A2', 130, 110, 'apfel', 'A'], ['Apfel B1', 300, 70, 'apfel', 'B'], ['Apfel B2', 350, 115, 'apfel', 'B'], ['Löwenzahn', 430, 160, 'loew', 'L']];
  let bee = { x: 220, y: 170, tx: 220, ty: 170 }, carry = null, spray = false, pollinated = -1, tube = 0, fruit = false, raf = 0; const tk = clock();
  const c = cv(w, 560, 200), n = note(w);
  const r = el(w, 'div', 'labRow2'); el(r, 'b', null, 'Anfliegen:');
  F.forEach((f, i) => btn(r, f[0], () => {
    if (spray) { bee.tx = 220 + Math.random() * 80; bee.ty = 150; tick('g'); return say(n, '✘ Die Biene taumelt orientierungslos herum und findet die Blüte nicht. Keine Bestäubung, keine Äpfel.', false); }
    bee.tx = f[1]; bee.ty = f[2] - 6;
    if (carry && f[3] === 'apfel') {
      if (carry[3] !== 'apfel') { tick('w'); say(n, '✘ Löwenzahn-Pollen auf der Apfelnarbe: falsche Art – keine Befruchtung möglich.', false); }
      else if (carry[4] === f[4]) say(n, kl ? 'Pollen vom selben Baum – bei dieser Apfelsorte klappt das nicht. Flieg zum anderen Baum!' : '✘ Pollen vom selben Baum: Selbstunverträglichkeit – der Pollenschlauch stoppt im Griffel.', false);
      else { pollinated = i; tick('a'); say(n, `✔ Kreuzbestäubung! Pollen von Sorte ${carry[4]} auf der Narbe von ${f[0]}.`, true); }
    } else say(n, `${f[0]}: Die Biene trinkt Nektar und bekommt Pollen ab.`, undefined);
    carry = f;
  }, 'chip'));
  const r2 = el(w, 'div', 'labRow2');
  btn(r2, kl ? '🔬 Befruchtung ansehen' : '🔬 Pollenschlauch wachsen lassen', () => { if (pollinated < 0) return say(n, 'Erst muss eine Apfelblüte richtig bestäubt sein.', false); tube = 0.01; }, 'chip');
  const bS = btn(r2, '☠️ AgroMax-Gift sprühen', () => { spray = !spray; bS.classList.toggle('on', spray); bS.textContent = spray ? '🌿 Gift weg (neues Bienenvolk)' : '☠️ AgroMax-Gift sprühen'; say(n, spray ? 'Gift gesprüht. Versuch jetzt, eine Blüte anzufliegen.' : 'Neues, gesundes Bienenvolk – ohne Gift.', undefined); }, 'chip');
  const tick = checks(w, n, [['a', 'Eine Apfelblüte kreuzbestäuben'], ['w', 'Pollen der falschen Art ausprobieren'], ['s', kl ? 'Befruchtung und Fruchtbildung ansehen' : 'Pollenschlauch bis zur Samenanlage verfolgen'], ['g', 'Die Wirkung des Gifts testen']], '✔ Ohne Bestäuber keine Äpfel – AgroMax ist überführt.', ready);
  const flower = (x, y, kind, glow) => { if (kind === 'loew') { c.fillStyle = '#ffd23f'; for (let j = 0; j < 16; j++) { const a = j / 16 * 6.283; c.beginPath(); c.ellipse(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 7, 2.5, a, 0, 7); c.fill(); } return; }
    c.fillStyle = glow ? '#ffccd5' : '#fff0f3'; for (let j = 0; j < 5; j++) { const a = j / 5 * 6.283; c.beginPath(); c.arc(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 7, 0, 7); c.fill(); } c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); };
  const frame = () => {
    const dt = tk(); bee.x += (bee.tx - bee.x) * Math.min(1, dt * 3); bee.y += (bee.ty - bee.y) * Math.min(1, dt * 3);
    if (tube > 0 && tube < 1) { tube = Math.min(1, tube + dt * 0.35); if (tube >= 1) { fruit = true; tick('s'); say(n, kl ? '✔ Pollen und Eizelle sind verschmolzen – aus dem Fruchtknoten wächst ein Apfel!' : '✔ Der Pollenschlauch hat die Samenanlage erreicht: Befruchtung. Der Fruchtknoten wird zum Apfel.', true); } }
    c.fillStyle = spray ? '#2b2d1f' : '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    c.fillStyle = '#6b4423'; c.fillRect(100, 120, 10, 70); c.fillRect(320, 120, 10, 70); c.fillStyle = '#2d6a4f'; c.beginPath(); c.arc(105, 95, 55, 0, 7); c.arc(325, 95, 55, 0, 7); c.fill();
    c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText('Sorte A', 88, 196); c.fillText('Sorte B', 308, 196);
    F.forEach((f, i) => flower(f[1], f[2], f[3], i === pollinated));
    if (spray) { c.fillStyle = 'rgba(180,200,120,.18)'; for (let k = 0; k < 30; k++) { c.beginPath(); c.arc((k * 97 + performance.now() / 30) % 560, (k * 53) % 200, 3, 0, 7); c.fill(); } }
    const wob = spray ? Math.sin(performance.now() / 90) * 6 : 0; c.fillStyle = '#ffd23f'; c.beginPath(); c.ellipse(bee.x + wob, bee.y, 7, 5, 0, 0, 7); c.fill(); c.fillStyle = '#111'; c.fillRect(bee.x + wob - 2, bee.y - 5, 2, 10); c.fillRect(bee.x + wob + 2, bee.y - 5, 2, 10);
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(bee.x + wob - 2, bee.y - 6, 4, 3, -0.5, 0, 7); c.ellipse(bee.x + wob + 3, bee.y - 6, 4, 3, 0.5, 0, 7); c.fill();
    if (carry) { c.fillStyle = carry[3] === 'loew' ? '#ff9f1c' : '#fff3b0'; c.beginPath(); c.arc(bee.x + wob, bee.y + 6, 2.5, 0, 7); c.fill(); }
    if (tube > 0) {   // Längsschnitt durch den Stempel
      const x0 = 500, y0 = 14; c.fillStyle = '#90be6d'; c.fillRect(x0 + 18, y0, 10, 60); c.beginPath(); c.ellipse(x0 + 23, y0 + 80, 22, 18, 0, 0, 7); c.fill(); c.fillStyle = '#d8f3dc'; c.beginPath(); c.arc(x0 + 23, y0 + 84, 6, 0, 7); c.fill();
      c.strokeStyle = '#ffd23f'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + 23, y0); c.lineTo(x0 + 23, y0 + tube * 80); c.stroke(); c.lineWidth = 1;
      c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText('Narbe → Griffel → Samenanlage', 392, 130);
      if (fruit) { c.fillStyle = '#e63946'; c.beginPath(); c.arc(pollinated >= 0 ? F[pollinated][1] : 0, (pollinated >= 0 ? F[pollinated][2] : 0) + 14, 9, 0, 7); c.fill(); }
    }
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_germ = L('🌱 Strandlabor: Der Keimungsversuch', 'Setze Schalen mit je 10 frischen Bohnen an. Stell die Bedingungen ein und lass sie 7 Tage stehen. Teste danach Mister Seeds „Super-Saat“.', () => klP() ? [
  { q: 'Welche Schale war die Kontrolle?', o: ['*Die Schale mit Wasser, Wärme und Luft', 'Die Schale im Kühlschrank', 'Die Schale ohne Wasser'], x: 'Mit ihr vergleicht man alle anderen Schalen.' },
  { q: 'Warum keimte Mister Seeds Saatgut auch unter besten Bedingungen nicht?', o: ['*Die Samen waren tot – zu alt und zu heiß gelagert.', 'Weil Licht fehlte.', 'Weil sie zu viel Wasser bekamen.'], x: 'Nur lebende Samen können keimen.' },
] : [
  { q: 'Die Bohnen unter Wasser keimten nicht, obwohl Wasser im Überfluss da war. Warum?', o: ['*Ihnen fehlte Sauerstoff für die Zellatmung, die die Energie für das Wachstum liefert.', 'Weil sie zu viel Licht hatten.', 'Weil Wasser giftig ist.'], x: 'Keimende Samen atmen besonders stark.' },
  { q: 'Wie würdest du die Keimfähigkeit von Saatgut angeben?', o: ['*Als Prozentsatz gekeimter Samen unter optimalen Bedingungen (z. B. 9 von 10 = 90 %)', 'Als Gewicht der Samen', 'Als Farbe der Samen'], x: 'Handelsübliches Saatgut muss Mindest-Keimfähigkeiten einhalten.' },
], (w, ready) => {
  const kl = klP();
  let water = true, warm = true, air = true, light = true, seed = 0; const dishes = [];
  const opt = (label, A, Bv, set, init) => chipRow(w, label, [[A, true], [Bv, false]], (v) => set(v), init ? 0 : 1);
  opt('Wasser:', 'feuchte Watte', 'trocken', (v) => { water = v; }, true);
  opt('Temperatur:', 'Zimmer (20 °C)', 'Kühlschrank (4 °C)', (v) => { warm = v; }, true);
  opt('Luft:', 'normal', kl ? 'ganz unter Wasser' : 'unter Wasser (kein O₂)', (v) => { air = v; }, true);
  opt('Licht:', 'hell', 'dunkler Schrank', (v) => { light = v; }, true);
  chipRow(w, 'Saatgut:', [['frische Bohnen', 0], ['Mister Seeds „Super-Saat“', 1]], (v) => { seed = v; }, 0);
  const c = cv(w, 560, 170), n = note(w);
  const r = el(w, 'div', 'labRow2');
  btn(r, '📅 Schale ansetzen – 7 Tage warten', () => {
    const ok = water && warm && air, g = seed ? 0 : ok ? 9 : 0;
    dishes.push({ g, lab: seed ? 'Super-Saat' : [!water && 'trocken', !warm && 'kalt', !air && 'ohne O₂', !light && 'dunkel'].filter(Boolean).join('+') || 'Kontrolle' }); if (dishes.length > 6) dishes.shift();
    const miss = [!water, !warm, !air, !light].filter(Boolean).length;
    if (!seed) { if (miss === 0) tick('k'); if (miss === 1) { if (!water) tick('w'); if (!warm) tick('t'); if (!air) tick('o'); if (!light) tick('l'); } }
    else if (ok) tick('s');
    say(n, `${g} von 10 Bohnen gekeimt.${seed && ok ? ' Trotz bester Bedingungen – das Saatgut ist tot!' : ''}${miss > 1 && !seed ? ' Tipp: Ändere nur eine Bedingung gegenüber der Kontrolle.' : ''}${!seed && miss === 1 && !light ? ' Licht ist zum Keimen nicht nötig!' : ''}`, g > 0 || miss === 1);
    draw();
  }, 'chip');
  const tick = checks(w, n, [['k', 'Kontrollschale (alles optimal)'], ['w', 'Nur ohne Wasser'], ['t', 'Nur kalt'], ['o', 'Nur ohne Sauerstoff'], ['l', 'Nur im Dunkeln'], ['s', 'Super-Saat unter besten Bedingungen testen']], '✔ Keimung braucht Wasser, Wärme und Sauerstoff – und lebende Samen. Mister Seed ist überführt.', ready);
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 170);
    if (!dishes.length) { c.fillStyle = '#9ab'; c.font = '12px system-ui'; c.fillText('Noch keine Schalen angesetzt.', 20, 30); }
    dishes.forEach((d, i) => { const x = 50 + i * 90; c.fillStyle = '#e9ecef'; c.beginPath(); c.ellipse(x, 110, 38, 14, 0, 0, 7); c.fill(); c.fillStyle = '#f8f9fa'; c.beginPath(); c.ellipse(x, 106, 34, 10, 0, 0, 7); c.fill();
      for (let k = 0; k < 10; k++) { const bx = x - 26 + (k % 5) * 13, by = 102 + Math.floor(k / 5) * 7; c.fillStyle = '#d4a373'; c.beginPath(); c.ellipse(bx, by, 4.5, 3, 0, 0, 7); c.fill();
        if (k < d.g) { c.strokeStyle = '#52b788'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + 3, by - 18, bx - 2, by - 30 - (k % 3) * 6); c.stroke(); c.lineWidth = 1; c.fillStyle = '#74c69d'; c.beginPath(); c.ellipse(bx - 2, by - 32 - (k % 3) * 6, 4, 2.5, 0.4, 0, 7); c.fill(); } }
      c.fillStyle = '#fff'; c.font = 'bold 11px system-ui'; c.textAlign = 'center'; c.fillText(`${d.g}/10`, x, 140); c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText(d.lab, x, 156); c.textAlign = 'left'; });
  };
  draw();
});

// =============== MECHANIK: KRAFTWANDLER ===============
const klW = () => K.isKlein('kraftw');

const lab_spring = L('⚖️ Physikraum: Federn auf dem Prüfstand', 'Hänge Massestücke an die Federn und lies die Verlängerung ab. Vergleiche die Eichfeder aus dem Physikraum mit den Waagen des Fisch-Königs.', () => klW() ? [
  { q: 'Woran hast du die gezinkte Waage erkannt?', o: ['*Bei gleicher Masse wurde ihre Feder länger – sie zeigt zu viel an.', 'Sie war schwerer.', 'Sie hatte eine andere Farbe.'], x: 'Eine zu weiche Feder dehnt sich zu stark – die Skala zeigt dann mehr Kilogramm an, als wirklich daliegen.' },
  { q: 'Doppelte Masse – was passiert mit der Verlängerung der Feder?', o: ['*Sie verdoppelt sich auch.', 'Sie bleibt gleich.', 'Sie halbiert sich.'], x: 'Verlängerung und Kraft sind proportional – solange man die Feder nicht überdehnt.' },
] : [
  { q: 'Die Waage des Fisch-Königs hat D = 0,4 N/cm statt 0,5 N/cm, ihre Skala ist aber für 0,5 N/cm gedruckt. Wie viel zeigt sie bei 8 kg Fisch an?', o: ['*10 kg', '6,4 kg', '8 kg'], x: 'Die Feder dehnt sich 0,5 : 0,4 = 1,25-mal so stark → 8 kg · 1,25 = 10 kg.' },
  { q: 'Warum zeigt dieselbe Federwaage auf dem Mond weniger an?', o: ['*Die Gewichtskraft ist dort kleiner (g = 1,62 N/kg), die Masse bleibt gleich.', 'Die Masse ist auf dem Mond kleiner.', 'Die Feder wird auf dem Mond härter.'], x: 'Eine Balkenwaage zeigt dagegen überall dieselbe Masse an – sie vergleicht zwei Gewichtskräfte.' },
], (w, ready) => {
  const kl = klW();
  const SPR = [['Eichfeder (Physikraum)', 0.5], ['Waage 1 vom Fisch-König', 0.4], ['Waage 2 vom Fisch-König', 0.5]];
  let spr = 0, m = 0, moon = false; const pts = { 0: new Map(), 1: new Map(), 2: new Map() };
  chipRow(w, 'Feder:', SPR.map((s, i) => [s[0], i]), (v) => { spr = v; draw(); }, 0);
  chipRow(w, 'Masse:', [50, 100, 200, 300, 400].map((g) => [`${g} g`, g]), (v) => { m = v; measure(); }, null);
  const c = cv(w, 560, 220), n = note(w);
  const g = () => (moon ? 1.62 : 9.81);
  const measure = () => {
    const F = m / 1000 * g(), s = F / SPR[spr][1];
    if (!moon) pts[spr].set(m, s);
    draw();
    say(n, kl ? `${SPR[spr][0]}: ${m} g → Feder ${de(s, 1)} cm länger` : `${SPR[spr][0]}${moon ? ' (Mond)' : ''}: m = ${m} g, F = ${de(F, 2)} N, s = ${de(s, 2)} cm`, true);
    if (pts[0].size >= 3) tick('e');
    if (pts[1].size >= 2 && pts[2].size >= 2) tick('f');
    if (moon) tick('m');
  };
  const r = el(w, 'div', 'labRow2'); el(r, 'b', null, kl ? 'Welche Waage ist gezinkt?' : 'Federkonstante der Eichfeder?');
  for (const [t, ok] of (kl ? [['Waage 1', true], ['Waage 2', false], ['beide', false]] : [['0,25 N/cm', false], ['0,5 N/cm', true], ['2 N/cm', false]]))
    btn(r, t, () => { if (ok) { tick('d'); say(n, kl ? '✔ Waage 1 dehnt sich bei gleicher Masse stärker – sie zeigt zu viel an.' : '✔ D = F : s ≈ 0,5 N/cm – die Gerade durch den Ursprung bestätigt das Hookesche Gesetz.', true); } else say(n, '✘ Vergleiche die Messwerte noch einmal.', false); }, 'chip');
  const CH = [['e', 'Eichfeder mit mindestens 3 Massen messen'], ['f', 'Beide Waagen des Fisch-Königs messen'], ['d', kl ? 'Die gezinkte Waage benennen' : 'Die Federkonstante bestimmen']];
  if (!kl) {
    CH.push(['m', 'Eine Messung auf dem Mond durchführen']);
    const r2 = el(w, 'div', 'labRow2');
    const mb = btn(r2, '🌙 Auf den Mond', () => { moon = !moon; mb.textContent = moon ? '🌍 Zurück zur Erde' : '🌙 Auf den Mond'; say(n, moon ? 'Mond: g = 1,62 N/kg. Häng ein Massestück an!' : 'Erde: g = 9,81 N/kg', undefined); draw(); }, 'chip');
  }
  const tick = checks(w, n, CH, '✔ Beweis gesichert: Waage 1 ist gezinkt.', ready);
  const COL = ['#7CFF4F', '#ff6b6b', '#4cc9f0'];
  const draw = () => {
    c.fillStyle = moon ? '#1b1b2f' : '#0d1b2a'; c.fillRect(0, 0, 560, 220);
    c.fillStyle = '#adb5bd'; c.fillRect(30, 10, 140, 8);
    const s = m ? (m / 1000 * g()) / SPR[spr][1] : 0, L0 = 50, len = L0 + s * 12;
    c.strokeStyle = spr === 1 ? '#ff6b6b' : '#ffd23f'; c.lineWidth = 2; c.beginPath(); c.moveTo(100, 18);
    for (let k = 1; k <= 16; k++) c.lineTo(100 + (k < 16 ? (k % 2 ? 10 : -10) : 0), 18 + len * k / 16);
    c.stroke(); c.lineWidth = 1;
    if (m) { c.fillStyle = '#8d99ae'; c.fillRect(88, 18 + len, 24, 10 + m / 25); c.fillStyle = '#fff'; c.font = '10px system-ui'; c.fillText(`${m} g`, 116, 30 + len); }
    c.strokeStyle = '#9ab'; c.beginPath(); c.moveTo(150, 18 + L0); c.lineTo(150, 214); c.stroke(); c.fillStyle = '#9ab'; c.font = '9px system-ui';
    for (let k = 0; k <= 12; k += 2) { const y = 18 + L0 + k * 12; c.fillRect(146, y, 8, 1); c.fillText(`${k}`, 156, y + 3); }
    c.fillText('cm', 154, 14 + L0);
    const X = (v) => 230 + v * 32, Y = (F) => 200 - F * 40;
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(230, 20); c.lineTo(230, 200); c.lineTo(550, 200); c.stroke();
    c.fillStyle = '#9ab'; c.fillText(kl ? 'Verlängerung in cm →' : 's in cm →', 470, 214); c.fillText(kl ? '↑ Gewichtskraft' : '↑ F in N', 234, 16);
    for (const k of [0, 1, 2]) {
      const arr = [...pts[k].entries()].sort((a, b) => a[0] - b[0]); c.fillStyle = COL[k];
      for (const [mm, ss] of arr) { c.beginPath(); c.arc(X(ss), Y(mm / 1000 * 9.81), 4, 0, 7); c.fill(); }
      if (arr.length > 1) { c.strokeStyle = COL[k]; c.beginPath(); c.moveTo(X(0), Y(0)); const [mm, ss] = arr[arr.length - 1]; c.lineTo(X(ss), Y(mm / 1000 * 9.81)); c.stroke(); }
    }
    c.font = '10px system-ui'; SPR.forEach((s2, k) => { c.fillStyle = COL[k]; c.fillText('● ' + s2[0], 380, 30 + k * 14); });
  };
  draw();
});

const lab_lever = L('🔧 Dieters Werkstatt: Die Hebelbank', 'Links hängen Gewichte. Häng rechts Gewichte so an, dass die Hebelbank waagerecht steht – drei Runden. Danach probierst du die Brechstange aus.', () => klW() ? [
  { q: 'Links hängen 2 Gewichte am 3. Loch. Wo hängst du 3 Gewichte rechts hin?', o: ['*Ans 2. Loch', 'Ans 3. Loch', 'Ans 5. Loch'], x: '2 · 3 = 3 · 2 – beide Seiten drehen gleich stark.' },
  { q: 'Wo fasst du die Brechstange an?', o: ['*Möglichst weit hinten am Ende', 'Ganz vorne am Gitter', 'In der Mitte'], x: 'Langer Kraftarm – wenig Kraft.' },
] : [
  { q: 'Mit welcher Kraft musst du am 1-m-Ende der Brechstange drücken, wenn das Gitter 600 N in 10 cm Abstand vom Drehpunkt hält?', o: ['*60 N', '600 N', '6000 N'], x: 'F · 1 m = 600 N · 0,1 m → F = 60 N.' },
  { q: 'Warum spart die Brechstange keine Arbeit?', o: ['*Das lange Ende bewegt sich um einen viel längeren Weg – Kraft · Weg bleibt gleich.', 'Weil sie aus Stahl ist.', 'Weil das Gitter nachgibt.'], x: 'Goldene Regel der Mechanik.' },
], (w, ready) => {
  const kl = klW();
  const ROUNDS = [[2, 3], [3, 2], [4, 3]];
  let rd = 0, cnt = 1, pos = 1, tilt = 0, raf = 0, grip = 0; const tk = clock();
  const c = cv(w, 560, 190), n = note(w);
  chipRow(w, 'Gewichte rechts:', [1, 2, 3, 4, 6].map((k) => [`${k}`, k]), (v) => { cnt = v; check(); }, 0);
  chipRow(w, 'Loch rechts:', [1, 2, 3, 4, 5, 6].map((k) => [`Loch ${k}`, k]), (v) => { pos = v; check(); }, 0);
  const r = el(w, 'div', 'labRow2'); el(r, 'b', null, 'Brechstange anfassen bei:');
  for (const [t, a] of [['10 cm', 0.1], ['50 cm', 0.5], ['1 m', 1]]) btn(r, t, () => {
    grip = a; const F = 600 * 0.1 / a; if (a === 1) tick('b');
    say(n, kl ? (a === 1 ? '✔ Ganz hinten – das Gitter springt fast von allein auf!' : `Puh – ${a === 0.1 ? 'unmöglich, viel zu schwer' : 'geht, aber schwer'}. Fass weiter hinten an.`) : `Nötige Kraft: F = 600 N · 0,1 m : ${de(a, 1)} m = ${Math.round(F)} N${a === 1 ? ' ✔' : ''}`, a === 1);
  }, 'chip');
  const tick = checks(w, n, [['r0', 'Runde 1 ausbalancieren'], ['r1', 'Runde 2 ausbalancieren'], ['r2', 'Runde 3 ausbalancieren'], ['b', 'Die Brechstange richtig anfassen']], '✔ Hebelgesetz verstanden: Kraft mal Kraftarm = Last mal Lastarm.', ready);
  let busy = false;
  function check() {
    if (rd >= ROUNDS.length || busy) return;
    const [lc, lp] = ROUNDS[rd], L2 = lc * lp, R = cnt * pos;
    if (L2 === R) {
      busy = true; tick('r' + rd); say(n, kl ? `✔ Gleichgewicht! ${lc} · ${lp} = ${cnt} · ${pos}` : `✔ F₁ · a₁ = ${lc} · ${lp} = ${cnt} · ${pos} = F₂ · a₂`, true);
      setTimeout(() => { rd++; busy = false; if (rd < ROUNDS.length) say(n, `Runde ${rd + 1}: Links hängen jetzt ${ROUNDS[rd][0]} Gewichte an Loch ${ROUNDS[rd][1]}.`, undefined); }, 1100);
    } else say(n, R > L2 ? 'Rechts dreht stärker – die Bank kippt nach rechts.' : 'Links dreht stärker – die Bank kippt nach links.', false);
  }
  say(n, `Runde 1: Links hängen ${ROUNDS[0][0]} Gewichte an Loch ${ROUNDS[0][1]}.`, undefined);
  const frame = () => {
    const dt = tk(), [lc, lp] = ROUNDS[Math.min(rd, ROUNDS.length - 1)], diff = cnt * pos - lc * lp;
    tilt += (Math.max(-0.25, Math.min(0.25, diff * 0.04)) - tilt) * Math.min(1, dt * 4);
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 190);
    c.fillStyle = '#6c757d'; c.beginPath(); c.moveTo(280, 100); c.lineTo(262, 175); c.lineTo(298, 175); c.fill();
    c.save(); c.translate(280, 100); c.rotate(tilt); c.fillStyle = '#c9a46a'; c.fillRect(-250, -6, 500, 12);
    for (let k = 1; k <= 6; k++) for (const sgn of [-1, 1]) { c.fillStyle = '#5c4a32'; c.beginPath(); c.arc(sgn * k * 38, 0, 3, 0, 7); c.fill(); c.fillStyle = '#9ab'; c.font = '9px system-ui'; c.fillText(k, sgn * k * 38 - 3, -10); }
    const stack = (x, k, col) => { c.strokeStyle = '#ddd'; c.beginPath(); c.moveTo(x, 6); c.lineTo(x, 10); c.stroke(); for (let j = 0; j < k; j++) { c.fillStyle = col; c.fillRect(x - 9, 10 + j * 12, 18, 10); } };
    if (rd < ROUNDS.length) stack(-lp * 38, lc, '#4cc9f0');
    stack(pos * 38, cnt, '#ffd23f');
    c.restore();
    c.fillStyle = '#fff'; c.font = 'bold 12px system-ui'; c.fillText(rd >= ROUNDS.length ? 'Alle Runden geschafft!' : `Runde ${rd + 1} von 3`, 10, 18);
    if (grip) { c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText(`Brechstange: Griff bei ${de(grip, 1)} m`, 10, 182); }
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_pulley = L('⛓️ Opa Rollos Garage: Der Flaschenzug', 'Der Tresor wiegt 400 kg – das sind etwa 4000 N. Du schaffst höchstens 600 N Zugkraft. Wähle, wie viele Seilstücke den Tresor tragen, und zieh ihn 2 m hoch.', () => klW() ? [
  { q: 'Warum klappte es mit einer einzigen festen Rolle nicht?', o: ['*Sie lenkt die Kraft nur um – man müsste die vollen 4000 N aufbringen.', 'Weil das Seil zu kurz war.', 'Weil Rollen nicht funktionieren.'], x: 'Erst lose Rollen verteilen die Last auf mehrere Seilstücke.' },
  { q: 'Was war der Preis für die kleine Kraft?', o: ['*Man muss viel mehr Seil ziehen.', 'Der Tresor wird schwerer.', 'Es gibt keinen Preis.'], x: 'Bei 8 tragenden Seilstücken: 8 · 2 m = 16 m Seil.' },
] : [
  { q: 'Mit Reibung brauchst du am 8er-Flaschenzug 575 N statt 500 N. Wie groß ist der Wirkungsgrad?', o: ['*etwa 87 %', 'etwa 115 %', 'etwa 50 %'], x: 'η = 500 N · 16 m : (575 N · 16 m) ≈ 0,87.' },
  { q: 'Wie viel Hubarbeit steckt im Tresor 2 m weiter oben?', o: ['*8000 J', '1000 J', '64 000 J'], x: 'W = G · h = 4000 N · 2 m – unabhängig vom Flaschenzug.' },
], (w, ready) => {
  const kl = klW(), G = 4000, MAX = 600;
  let nS = 1, fric = false, h = 0, pulling = false, raf = 0; const tk = clock(), tried = new Set();
  chipRow(w, 'Tragende Seilstücke:', [['1 (feste Rolle)', 1], ['2', 2], ['4', 4], ['6', 6], ['8', 8]], (v) => { nS = v; h = 0; }, 0);
  if (!kl) { const r0 = el(w, 'div', 'labRow2'); const fb = btn(r0, 'Reibung: aus', () => { fric = !fric; fb.textContent = `Reibung: ${fric ? 'an (+15 %)' : 'aus'}`; if (fric) tick('rb'); }, 'chip'); }
  const c = cv(w, 560, 220), n = note(w);
  const r = el(w, 'div', 'labRow2');
  btn(r, '💪 Ziehen!', () => {
    const F = G / nS * (fric ? 1.15 : 1); tried.add(nS); if (tried.size >= 2) tick('t');
    if (F > MAX) { say(n, `✘ Nötige Zugkraft ${Math.round(F)} N – du schaffst nur ${MAX} N. Der Tresor rührt sich nicht.`, false); return; }
    pulling = true; h = 0; tick('ok'); say(n, `✔ Zugkraft ${Math.round(F)} N · Zugweg ${nS} · 2 m = ${nS * 2} m Seil. Der Tresor steigt!`, true);
  }, 'chip main');
  const CH = [['t', 'Mindestens zwei Flaschenzüge ausprobieren'], ['ok', 'Den Tresor mit höchstens 600 N hochziehen']];
  if (!kl) CH.push(['rb', 'Mit Reibung rechnen']);
  const tick = checks(w, n, CH, '✔ Der Tresor ist oben – Rollos Ersparnisse sind gerettet.', ready);
  const frame = () => {
    const dt = tk(); if (pulling) { h = Math.min(2, h + dt * 0.8); if (h >= 2) pulling = false; }
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 220); c.fillStyle = '#6c757d'; c.fillRect(60, 8, 300, 10);
    const nFixed = Math.max(1, Math.ceil(nS / 2)), nLoose = Math.floor(nS / 2), sy = 180 - h * 40, top = 30;
    c.strokeStyle = '#ffd23f'; c.lineWidth = 3;
    for (let k = 0; k < nFixed; k++) { c.beginPath(); c.arc(140 + k * 30, top, 11, 0, 7); c.stroke(); }
    for (let k = 0; k < nLoose; k++) { c.beginPath(); c.arc(140 + k * 30, sy - 30, 11, 0, 7); c.stroke(); }
    c.lineWidth = 1.5; c.strokeStyle = '#e9ecef'; c.beginPath();
    for (let k = 0; k < nS; k++) { const x = 129 + k * 15; c.moveTo(x, top); c.lineTo(x, nS === 1 ? sy - 20 : sy - 30); }
    const ex = 140 + (nFixed - 1) * 30 + 11; c.moveTo(ex, top); c.lineTo(ex, 205); c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#495057'; c.fillRect(110, sy - 20, 70, 50); c.fillStyle = '#adb5bd'; c.beginPath(); c.arc(145, sy + 5, 10, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.font = 'bold 10px system-ui'; c.fillText('400 kg', 126, sy + 26);
    const F = G / nS * (fric ? 1.15 : 1);
    c.font = 'bold 13px system-ui'; c.fillText(`Seilstücke: ${nS}`, 380, 40); c.fillStyle = F > MAX ? '#ff6b6b' : '#7CFF4F'; c.fillText(`Zugkraft: ${Math.round(F)} N`, 380, 64);
    c.fillStyle = '#9ab'; c.font = '12px system-ui'; c.fillText(`deine Kraft: max. ${MAX} N`, 380, 86); c.fillText(`Zugweg für 2 m: ${nS * 2} m`, 380, 108); c.fillText(`Höhe: ${de(h, 1)} m`, 380, 130);
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_energy = L('🛹 Skatehalle: Energie in der Halfpipe', 'Lass die Skaterin aus verschiedenen Höhen starten – mit und ohne Reibung. Beobachte die Energiebalken. Danach vergleichst du die Leistung beim Treppenlauf.', () => klW() ? [
  { q: 'Wo war die Skaterin am schnellsten?', o: ['*Ganz unten in der Mitte', 'Ganz oben', 'Überall gleich schnell'], x: 'Dort ist die ganze Lageenergie in Bewegungsenergie umgewandelt.' },
  { q: 'Wohin ging die Energie mit Reibung?', o: ['*Sie wurde zu Wärme (innere Energie) in Rollen und Boden.', 'Sie ist verschwunden.', 'Sie wurde zu Licht.'], x: 'Energie bleibt erhalten – sie wird nur entwertet.' },
] : [
  { q: 'Wie schnell ist die Skaterin unten ohne Reibung bei 3,2 m Starthöhe (g ≈ 10 N/kg)?', o: ['*8 m/s', '32 m/s', '3,2 m/s'], x: 'm · g · h = ½ · m · v² → v = √(2 · g · h) = √64 m/s. Die Masse kürzt sich heraus!' },
  { q: 'Warum spielt die Masse für die Geschwindigkeit unten keine Rolle?', o: ['*Lage- und Bewegungsenergie sind beide proportional zur Masse – sie kürzt sich heraus.', 'Weil schwere Skater bremsen.', 'Weil Masse keine Energie hat.'], x: 'Ohne Reibung kommen schwere und leichte Skater unten gleich schnell an.' },
], (w, ready) => {
  const kl = klW();
  let h0 = 2, fric = false, mass = 60, t = 0, run = false, Eloss = 0, raf = 0; const tk = clock();
  chipRow(w, 'Starthöhe:', [['1,25 m', 1.25], ['2 m', 2], ['3,2 m', 3.2]], (v) => { h0 = v; run = false; }, 1);
  if (!kl) chipRow(w, 'Masse:', [['40 kg', 40], ['60 kg', 60]], (v) => { mass = v; }, 1);
  const c = cv(w, 560, 200), n = note(w);
  const r = el(w, 'div', 'labRow2');
  const fb = btn(r, 'Reibung: aus', () => { fric = !fric; fb.textContent = `Reibung: ${fric ? 'an' : 'aus'}`; }, 'chip');
  btn(r, '▶ Start', () => { run = true; t = 0; Eloss = 0; say(n, 'Los geht’s!', undefined); }, 'chip main');
  const r2 = el(w, 'div', 'labRow2'); el(r2, 'b', null, kl ? 'Kim und Ben sind gleich schwer und laufen dieselbe Treppe hoch – Kim in 5 s, Ben in 3 s. Wer leistet mehr?' : 'Kim (60 kg) läuft 4 m hoch in 5 s, Ben (50 kg) in 3 s. Wer leistet mehr?');
  for (const [tx, ok] of [['Kim', false], ['Ben', true], ['beide gleich', false]]) btn(r2, tx, () => { if (ok) { tick('p'); say(n, kl ? '✔ Ben – gleiche Arbeit in kürzerer Zeit.' : '✔ Ben: 50 · 10 · 4 J : 3 s ≈ 667 W, Kim: 2400 J : 5 s = 480 W.', true); } else say(n, '✘ Leistung = Arbeit : Zeit. Rechne nach!', false); }, 'chip');
  const tick = checks(w, n, [['o', 'Eine Fahrt ohne Reibung beobachten'], ['f', 'Eine Fahrt mit Reibung beobachten'], ['p', 'Die Leistung beim Treppenlauf vergleichen']], '✔ Energie verstanden – und der Board-Dieb ist überführt.', ready);
  const X0 = 280, R = 190, ramp = (x) => (x / R) ** 2 * 4;   // Höhe in m an Position x (Parabel, Rand 4 m)
  const frame = () => {
    const dt = tk(); c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    c.strokeStyle = '#adb5bd'; c.lineWidth = 4; c.beginPath();
    for (let x = -R; x <= R; x += 4) { const y = 170 - ramp(x) * 34; if (x === -R) c.moveTo(X0 + x, y); else c.lineTo(X0 + x, y); }
    c.stroke(); c.lineWidth = 1;
    let hNow = h0;
    if (run) {
      t += dt; const top = h0 * (fric ? Math.exp(-t * 0.12) : 1), xm = Math.sqrt(top / 4) * R, x = -xm * Math.cos(t * 1.6);
      hNow = ramp(x); Eloss = h0 - top;
      c.fillStyle = '#ff006e'; c.beginPath(); c.arc(X0 + x, 170 - hNow * 34 - 8, 8, 0, 7); c.fill();
      if (t > 6) { run = false; tick(fric ? 'f' : 'o'); say(n, fric ? `Mit Reibung: Der Umkehrpunkt sinkt auf ${de(top, 2)} m – der Rest wurde zu Wärme.` : `Ohne Reibung: Sie kommt immer wieder auf ${de(h0, 2)} m – Energie bleibt erhalten.`, true); }
    } else { const xm = Math.sqrt(h0 / 4) * R; c.fillStyle = '#ff006e'; c.beginPath(); c.arc(X0 - xm, 170 - h0 * 34 - 8, 8, 0, 7); c.fill(); Eloss = 0; }
    const E = mass * 10 * h0, Ep = mass * 10 * hNow, Ew = mass * 10 * Eloss, Ek = Math.max(0, E - Ep - Ew), MAXE = mass * 10 * 3.2;
    const bar = (y, v, col, lab) => { c.fillStyle = col; c.fillRect(20, y, v / MAXE * 160, 12); c.fillStyle = '#fff'; c.font = '10px system-ui'; c.fillText(kl ? lab : `${lab} ${Math.round(v)} J`, 186, y + 10); };
    bar(14, Ep, '#4cc9f0', 'Lageenergie'); bar(32, Ek, '#ffd23f', 'Bewegungsenergie'); bar(50, Ew, '#ff6b6b', 'Wärme (Reibung)');
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

// =============== HAUS- UND NUTZTIERE ===============
const klT = () => K.isKlein('tiere');
const seedT = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

const lab_dog = L('🐺 Tierheim: Vom Wolf zum Hund – der Zucht-Simulator', 'Eine Gruppe Wölfe lebt am Lager der Steinzeit-Menschen. Jeder Wolf ist unterschiedlich zahm. Wähle aus, wer Junge bekommen darf, und schau, was nach einigen Generationen passiert.', () => klT() ? [
  { q: 'Warum wurden die Wölfe von Generation zu Generation zahmer?', o: ['*Nur die zahmsten durften Junge bekommen – und sie vererbten ihre Zahmheit.', 'Weil sie trainiert wurden.', 'Weil sie mehr Futter bekamen.'], x: 'So entstanden aus Wölfen nach und nach Hunde.' },
  { q: 'Warum sind die Jungen nicht alle genau gleich?', o: ['*Jedes Tier ist ein bisschen anders – das nennt man Variation.', 'Weil sie verschieden gefüttert werden.', 'Weil sie verschieden alt sind.'], x: 'Ohne diese Unterschiede könnte man gar nicht auswählen.' },
] : [
  { q: 'Was zeigte die Kontrollgruppe ohne Auswahl?', o: ['*Der Mittelwert blieb ungefähr gleich – die Veränderung kommt von der Auswahl.', 'Sie wurde trotzdem zahmer.', 'Sie wurde wilder.'], x: 'Ein Versuch braucht einen Vergleich, sonst weiß man nicht, was die Ursache ist.' },
  { q: 'Worin unterscheidet sich künstliche von natürlicher Selektion?', o: ['*Bei der künstlichen wählt der Mensch aus, bei der natürlichen die Umwelt (wer überlebt und sich fortpflanzt).', 'Es gibt keinen Unterschied.', 'Natürliche Selektion gibt es nur bei Pflanzen.'], x: 'Darwin nutzte die Taubenzucht als Beispiel, um die natürliche Selektion zu erklären.' },
], (w, ready) => {
  const kl = klT(); const R = seedT(42);
  const mk = (mean) => Array.from({ length: 24 }, () => Math.max(1, Math.min(10, Math.round(mean + (R() + R() + R() - 1.5) * 2.4))));
  let pop = mk(3), ctrl = mk(3), gen = 0, sel = true; const hist = [{ g: 0, m: avg(pop), c: avg(ctrl) }];
  function avg(a) { return a.reduce((s, v) => s + v, 0) / a.length; }
  const c = cv(w, 560, 200), n = note(w);
  const r = el(w, 'div', 'labRow2');
  if (!kl) { const sb = btn(r, 'Auswahl: die zahmsten 25 %', () => { sel = !sel; sb.textContent = sel ? 'Auswahl: die zahmsten 25 %' : 'Auswahl: zufällig (Kontrolle)'; }, 'chip'); }
  btn(r, '🐾 Nächste Generation', () => {
    gen++;
    const breed = (p, choose) => { const par = choose ? [...p].sort((a, b) => b - a).slice(0, 6) : p.slice(0, 6); const m = avg(par); return mk(m * 0.85 + avg(p) * 0.15); };
    pop = breed(pop, sel || kl); ctrl = breed(ctrl, false); hist.push({ g: gen, m: avg(pop), c: avg(ctrl) });
    if (!sel && !kl) tick('k');
    if (avg(pop) >= 7) tick('z');
    say(n, `Generation ${gen}: Zahmheit im Mittel ${de(avg(pop), 1)}${kl ? '' : ` (Kontrolle: ${de(avg(ctrl), 1)})`}`, true); draw();
  }, 'chip main');
  const r2 = el(w, 'div', 'labRow2'); el(r2, 'b', null, kl ? 'Warum sind die Welpen unterschiedlich zahm?' : 'Was ist die Voraussetzung dafür, dass Zucht funktioniert?');
  for (const [t, ok] of (kl ? [['Jedes Tier ist etwas anders (Variation)', true], ['Sie sind verschieden müde', false]] : [['Merkmale sind verschieden ausgeprägt und erblich', true], ['Die Tiere wollen sich verändern', false], ['Viel Futter', false]]))
    btn(r2, t, () => { if (ok) { tick('v'); say(n, '✔ Genau: Variation und Vererbung.', true); } else say(n, '✘ Denk an die Unterschiede zwischen den Tieren.', false); }, 'chip');
  const CH = [['z', 'Auf Zahmheit züchten, bis der Mittelwert 7 erreicht'], ['v', 'Die Voraussetzung der Zucht benennen']];
  if (!kl) CH.splice(1, 0, ['k', 'Eine Generation ohne Auswahl (Kontrolle) züchten']);
  const tick = checks(w, n, CH, '✔ So wurde aus dem Wolf der Hund.', ready);
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    pop.forEach((v, i) => { const x = 20 + (i % 12) * 22, y = 30 + Math.floor(i / 12) * 34; const t = (v - 1) / 9; c.fillStyle = `rgb(${Math.round(120 + 120 * t)},${Math.round(120 + 60 * t)},${Math.round(130 - 60 * t)})`;
      c.beginPath(); c.ellipse(x + 8, y + 10, 9, 6, 0, 0, 7); c.fill(); c.beginPath(); c.arc(x + 17, y + 5, 5, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.font = '9px system-ui'; c.fillText(v, x + 5, y + 26); });
    c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText('Zahl = Zahmheit (1 wild … 10 sehr zahm)', 20, 18);
    const X = (g) => 310 + g * 28, Y = (m) => 185 - m * 15;
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(310, 30); c.lineTo(310, 185); c.lineTo(550, 185); c.stroke();
    c.fillStyle = '#9ab'; c.fillText('Mittelwert', 314, 26); c.fillText('Generation →', 480, 198);
    const line = (key, col) => { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); hist.forEach((h, i) => (i ? c.lineTo(X(h.g), Y(h[key])) : c.moveTo(X(h.g), Y(h[key])))); c.stroke(); c.lineWidth = 1; };
    line('m', '#ffd23f'); if (!kl) line('c', '#4cc9f0');
    c.fillStyle = '#ffd23f'; c.fillText('● Auswahl', 450, 40); if (!kl) { c.fillStyle = '#4cc9f0'; c.fillText('● Kontrolle', 450, 54); }
  };
  draw();
});

const lab_rumen = L('🐄 Tierarztpraxis: Vier Mägen und ein Milchtest', 'Verfolge das Gras durch die Kuh: Tippe die Stationen in der richtigen Reihenfolge an. Danach prüfst du die Milchproben mit der Milchspindel.', () => klT() ? [
  { q: 'Warum kaut die Kuh das Gras zweimal?', o: ['*Gras ist schwer verdaulich – fein zerkaut können die Kleinstlebewesen es besser zerlegen.', 'Weil es ihr gut schmeckt.', 'Weil sie keine Zähne hat.'], x: 'Wiederkäuen dauert viele Stunden am Tag.' },
  { q: 'Woran hast du die gepanschte Milch erkannt?', o: ['*Die Milchspindel sank tiefer ein – die Milch war „dünner“.', 'Sie war blauer.', 'Sie roch nach Fisch.'], x: 'Wasser ist weniger dicht als Milch.' },
] : [
  { q: 'Probe C hat eine Dichte von 1,018 g/cm³. Wie viel Wasser wurde etwa zugesetzt (Milch 1,030 g/cm³, Wasser 1,000 g/cm³)?', o: ['*etwa 40 %', 'etwa 4 %', 'etwa 80 %'], x: 'Mischungsrechnung: 1,030 − x · 0,030 = 1,018 → x = 0,4.' },
  { q: 'Warum kann das Rind Cellulose nutzen, der Mensch aber kaum?', o: ['*Im Pansen leben Mikroorganismen mit cellulosespaltenden Enzymen – der Mensch hat solche nicht.', 'Weil das Rind größer ist.', 'Weil Rinder länger kauen.'], x: 'Eine Symbiose: Die Mikroorganismen bekommen Futter und Wärme, das Rind die Spaltprodukte.' },
], (w, ready) => {
  const kl = klT();
  const ST = [['Maul', 70, 90], ['Pansen', 230, 120], ['Netzmagen', 330, 80], ['Maul (Wiederkäuen)', 70, 90], ['Blättermagen', 390, 120], ['Labmagen', 460, 140], ['Darm', 500, 175]];
  let k = -1, bx = 70, by = 90, raf = 0; const tk = clock(); const SM = [['Probe A', 1.031], ['Probe B', 1.029], ['Probe C', 1.018]]; const tested = new Set(); let curS = -1;
  const c = cv(w, 560, 210), n = note(w);
  const r = el(w, 'div', 'labRow2'); el(r, 'b', null, 'Station:');
  const bs = shuffle(ST.map((_, i) => i)).map((i) => btn(r, ST[i][0], () => {
    if (i !== k + 1) return say(n, k < 0 ? '✘ Das Gras kommt zuerst ins Maul.' : `✘ Nach „${ST[k][0]}“ kommt etwas anderes.`, false);
    k = i; bs.find((b) => b.textContent === ST[i][0]).disabled = true; say(n, `✔ ${ST[i][0]}`, true); if (k === ST.length - 1) { tick('w'); say(n, '✔ Geschafft – vom Maul bis in den Darm, mit Wiederkäuen.', true); }
  }, 'chip'));
  const r2 = el(w, 'div', 'labRow2'); el(r2, 'b', null, 'Milchspindel in:');
  SM.forEach((s, i) => btn(r2, s[0], () => { curS = i; tested.add(i); if (tested.size === 3) tick('t'); say(n, kl ? `${s[0]}: Die Spindel sinkt ${s[1] < 1.025 ? 'tief' : 'normal'} ein.` : `${s[0]}: Dichte ${de(s[1], 3)} g/cm³`, true); }, 'chip'));
  const r3 = el(w, 'div', 'labRow2'); el(r3, 'b', null, 'Gepanscht ist:');
  SM.forEach((s, i) => btn(r3, s[0], () => { if (tested.size < 3) return say(n, 'Teste zuerst alle drei Proben.', false); if (i === 2) { tick('p'); say(n, '✔ Probe C – sie ist mit Wasser gestreckt.', true); } else say(n, '✘ Die Werte dieser Probe sind normal.', false); }, 'chip'));
  const tick = checks(w, n, [['w', 'Den Weg des Grases verfolgen'], ['t', 'Alle drei Milchproben testen'], ['p', 'Die gepanschte Probe benennen']], '✔ Beweis: Die Molkerei panscht.', ready);
  const frame = () => {
    const dt = tk(); c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 210);
    c.fillStyle = '#5c4a32'; c.beginPath(); c.ellipse(300, 125, 250, 72, 0, 0, 7); c.fill(); c.fillStyle = '#7a6045'; c.beginPath(); c.ellipse(60, 90, 40, 26, 0, 0, 7); c.fill();
    const blob = (x, y, rx, ry, col, lab) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '10px system-ui'; c.textAlign = 'center'; c.fillText(lab, x, y + 3); c.textAlign = 'left'; };
    blob(230, 120, 70, 45, '#8ac926', 'Pansen'); blob(330, 80, 28, 20, '#52b788', 'Netzmagen'); blob(390, 120, 26, 22, '#e9c46a', 'Blättermagen'); blob(460, 140, 30, 20, '#f4a261', 'Labmagen');
    c.strokeStyle = '#e76f51'; c.lineWidth = 5; c.beginPath(); c.moveTo(485, 150); c.bezierCurveTo(540, 170, 470, 190, 530, 195); c.stroke(); c.lineWidth = 1;
    c.strokeStyle = '#c9a46a'; c.lineWidth = 4; c.beginPath(); c.moveTo(80, 92); c.lineTo(175, 110); c.stroke(); c.lineWidth = 1; c.fillStyle = '#fff'; c.font = '10px system-ui'; c.fillText('Maul', 45, 94); c.fillText('Darm', 505, 205);
    if (k >= 0) { const [, tx, ty] = ST[k]; bx += (tx - bx) * Math.min(1, dt * 3); by += (ty - by) * Math.min(1, dt * 3); c.fillStyle = '#7CFF4F'; c.beginPath(); c.arc(bx, by, 7, 0, 7); c.fill(); }
    if (curS >= 0) { const d = SM[curS][1], depth = (1.035 - d) * 2200; c.fillStyle = '#fefae0'; c.fillRect(20, 140, 50, 60); c.fillStyle = '#adb5bd'; c.fillRect(42, 115 + depth, 6, 60); c.beginPath(); c.arc(45, 175 + depth, 7, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillText(SM[curS][0], 20, 136); }
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_egg = L('🥚 Eierlabor: Stempel, Aufbau, Frische', 'Lies den Stempel auf dem Ei, untersuche ein aufgeschlagenes Ei und mach den Frischetest im Wasserglas.', () => klT() ? [
  { q: 'Der Stempel lautet „3-DE-0312345“. Wie wurde die Henne gehalten?', o: ['*Im Käfig bzw. in Kleingruppenhaltung', 'Bio', 'Freiland'], x: 'Die erste Ziffer verrät die Haltung.' },
  { q: 'Welches Ei war das älteste?', o: ['*Das Ei, das oben schwamm', 'Das Ei, das flach am Boden lag', 'Alle gleich alt'], x: 'Mit der Zeit verdunstet Wasser durch die Schale, die Luftkammer wird größer.' },
] : [
  { q: 'Der Lieferschein nennt „Herkunft: 3-PL“, auf den Eiern steht „0-DE“. Was ist bewiesen?', o: ['*Die Eier wurden umgestempelt: Käfig-Eier aus Polen als deutsche Bio-Eier verkauft.', 'Die Hühner wurden umgesiedelt.', 'Nichts.'], x: 'Ein Abgleich von Dokumenten ist oft der wichtigste Beweis bei Lebensmittelbetrug.' },
  { q: 'Warum stellt sich ein älteres Ei im Wasser mit der stumpfen Seite nach oben?', o: ['*Dort liegt die Luftkammer, die mit der Zeit wächst und Auftrieb gibt.', 'Weil der Dotter schwerer wird.', 'Weil die Schale dicker wird.'], x: 'Bei sehr alten Eiern reicht der Auftrieb, dass sie schwimmen.' },
], (w, ready) => {
  const kl = klT();
  const PARTS = [['Kalkschale', 'Schutz, porös für Luft'], ['Luftkammer', 'Luftvorrat, wächst mit dem Alter'], ['Eiklar', 'Wasser und Eiweiß, Stoßdämpfer'], ['Dotter', 'Nahrungsvorrat'], ['Keimscheibe', 'daraus wird das Küken'], ['Hagelschnur', 'hält den Dotter in der Mitte']];
  let part = -1, egg = -1; const seen = new Set(), eggs = new Set();
  const r0 = el(w, 'div', 'labRow2'); el(r0, 'b', null, 'Stempel „0-DE-0312345“ – Haltung?');
  for (const [t, ok] of [['0 = Bio', true], ['0 = Käfig', false], ['DE = Haltung', false]]) btn(r0, t, () => { if (ok) { tick('s'); say(n, kl ? '✔ 0 heißt Bio. Laut Lieferschein kommen die Eier aber aus Käfighaltung – umgestempelt!' : '✔ 0 = ökologisch, DE = Deutschland, 03… = Bundesland Niedersachsen + Betrieb. Der Lieferschein sagt aber „3-PL“ – umgestempelt!', true); } else say(n, '✘ Die erste Ziffer ist die Haltungsform.', false); }, 'chip');
  const c = cv(w, 560, 190), n = note(w);
  const r1 = el(w, 'div', 'labRow2'); el(r1, 'b', null, 'Teil zeigen:');
  PARTS.forEach((p, i) => btn(r1, p[0], () => { part = i; seen.add(i); if (seen.size === PARTS.length) tick('a'); say(n, `${p[0]}: ${p[1]}`, true); draw(); }, 'chip'));
  const r2 = el(w, 'div', 'labRow2'); el(r2, 'b', null, 'Ins Wasserglas:');
  ['Ei 1', 'Ei 2', 'Ei 3'].forEach((t, i) => btn(r2, t, () => { egg = i; eggs.add(i); say(n, ['Ei 1 sinkt und liegt flach – frisch.', 'Ei 2 stellt sich schräg auf – etwa 2 Wochen alt.', 'Ei 3 schwimmt oben – alt, nicht mehr essen!'][i], i < 2); if (eggs.size === 3) tick('f'); draw(); }, 'chip'));
  const tick = checks(w, n, [['s', 'Den Stempel entschlüsseln'], ['a', 'Alle Teile des Eis ansehen'], ['f', 'Drei Eier im Wasserglas testen']], '✔ Eierschwindel aufgedeckt.', ready);
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 190);
    const hl = (i) => part === i;
    c.fillStyle = '#f8edeb'; c.beginPath(); c.ellipse(150, 95, 120, 80, 0, 0, 7); c.fill(); c.strokeStyle = hl(0) ? '#ffd23f' : '#d6ccc2'; c.lineWidth = hl(0) ? 6 : 4; c.stroke(); c.lineWidth = 1;
    c.fillStyle = hl(1) ? '#ffd23f' : '#cfe8ef'; c.beginPath(); c.ellipse(45, 95, 18, 40, 0, 0, 7); c.fill();
    c.fillStyle = hl(2) ? 'rgba(255,210,63,.5)' : 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(160, 95, 92, 62, 0, 0, 7); c.fill();
    c.strokeStyle = hl(5) ? '#ffd23f' : '#e9edc9'; c.lineWidth = 3; c.beginPath(); c.moveTo(105, 95); c.quadraticCurveTo(95, 80, 75, 92); c.moveTo(215, 95); c.quadraticCurveTo(225, 110, 245, 98); c.stroke(); c.lineWidth = 1;
    c.fillStyle = hl(3) ? '#ffb703' : '#fb8500'; c.beginPath(); c.arc(160, 95, 42, 0, 7); c.fill();
    c.fillStyle = hl(4) ? '#ffd23f' : '#fff3b0'; c.beginPath(); c.ellipse(160, 58, 9, 4, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(76,201,240,.25)'; c.fillRect(330, 50, 200, 130); c.strokeStyle = '#adb5bd'; c.strokeRect(330, 50, 200, 130);
    if (egg >= 0) { const pos = [[430, 160, Math.PI / 2], [430, 150, 0.6], [430, 62, 0.2]][egg]; c.save(); c.translate(pos[0], pos[1]); c.rotate(pos[2]); c.fillStyle = '#f8edeb'; c.beginPath(); c.ellipse(0, 0, 14, 19, 0, 0, 7); c.fill(); c.restore(); }
    c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText('aufgeschlagenes Ei (Schema)', 90, 186); c.fillText('Wasserglas', 400, 44);
  };
  draw();
});

// =============== HUMANGENETIK ===============
const klH = () => K.isKlein('hgen');
const seedH = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const ask = (w, n, label, arr, okFn) => { const r = el(w, 'div', 'labRow2'); el(r, 'b', null, label); arr.forEach(([t, ok, msg]) => btn(r, t, () => { if (ok) { if (okFn() !== false) say(n, '✔ ' + msg, true); } else say(n, '✘ ' + msg, false); }, 'chip')); return r; };

const lab_pedigree = L('📜 Notariat: Der Stammbaum der Alvarez', 'In der Familie Alvarez tritt seit Generationen eine weiße Haarsträhne auf. Untersuche den Stammbaum – und die Blutgruppen. Passt Rico in die Familie?', () => klH() ? [
  { q: 'Warum beweist die Haarsträhne allein noch nicht, ob Rico der Sohn ist?', o: ['*Auch ein echter Sohn kann die Strähne haben oder nicht – beides ist möglich.', 'Weil Rico sich die Haare färbt.', 'Doch, sie beweist es.'], x: 'Ein Merkmal, das nur manchmal vererbt wird, schließt niemanden sicher aus.' },
  { q: 'Warum kann Rico mit Blutgruppe A nicht das Kind von zwei Eltern mit Blutgruppe 0 sein?', o: ['*Eltern mit 0 haben nur das Allel 0 – sie können kein A vererben.', 'Doch, das geht.', 'Weil A selten ist.'], x: 'Blutgruppe 0 ist reinerbig 00.' },
] : [
  { q: 'Don Alvarez (Aa) und Martha (aa) bekommen ein weiteres Kind. Wie wahrscheinlich hat es die Strähne?', o: ['*50 %', '25 %', '100 %'], x: 'Aa × aa → 1 Aa : 1 aa.' },
  { q: 'Warum ist ein Ausschluss über Blutgruppen sicherer als eine „Bestätigung“?', o: ['*Ein Widerspruch zu den Regeln schließt aus; passende Blutgruppen haben dagegen sehr viele Menschen.', 'Blutgruppen ändern sich nie, Haare schon.', 'Gar nicht.'], x: 'Darum nutzt man für eine Bestätigung heute den genetischen Fingerabdruck.' },
], (w, ready) => {
  const kl = klH();
  const c = cv(w, 560, 230), n = note(w);
  // Personen: [x, y, mann?, betroffen, Name, Blutgruppe]
  const P = [[150, 35, 1, 1, 'Opa Diego', '0'], [250, 35, 0, 0, 'Oma Inés', '0'],
    [90, 105, 0, 0, 'Tante Rosa', '0'], [200, 105, 1, 1, 'Don Alvarez', '0'], [300, 105, 0, 0, 'Martha', '0'], [400, 105, 1, 1, 'Onkel Luis', '0'],
    [150, 180, 1, 1, 'Carlos', '0'], [230, 180, 0, 0, 'Sofía', '0'], [310, 180, 0, 1, 'Elena', '0'], [470, 180, 1, 0, 'Rico ?', 'A']];
  let showBG = false;
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 230); c.strokeStyle = '#adb5bd'; c.lineWidth = 2;
    const ln = (a, b, x2, y2) => { c.beginPath(); c.moveTo(a, b); c.lineTo(x2, y2); c.stroke(); };
    ln(162, 35, 238, 35); ln(200, 35, 200, 70); ln(90, 70, 400, 70); [90, 200, 400].forEach((x) => ln(x, 70, x, 93));
    ln(212, 105, 288, 105); ln(250, 105, 250, 145); ln(150, 145, 310, 145); [150, 230, 310].forEach((x) => ln(x, 145, x, 168));
    c.setLineDash([5, 4]); ln(310, 145, 470, 145); ln(470, 145, 470, 168); c.setLineDash([]);
    P.forEach(([x, y, m, a, nm, bg]) => {
      c.fillStyle = a ? '#ffd23f' : '#0d1b2a'; c.strokeStyle = '#fff'; c.beginPath();
      if (m) c.rect(x - 12, y - 12, 24, 24); else c.arc(x, y, 12, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#ddd'; c.font = '10px system-ui'; c.textAlign = 'center'; c.fillText(nm, x, y + 25);
      if (showBG) { c.fillStyle = bg === 'A' ? '#ff6b6b' : '#4cc9f0'; c.fillText('Blutgr. ' + bg, x, y - 16); }
      c.textAlign = 'left';
    });
    c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText('■ ● gelb = weiße Strähne', 430, 20); c.fillText('- - - Rico behauptet, Sohn zu sein', 380, 218);
  };
  draw();
  ask(w, n, 'Erbgang der Strähne:', kl
    ? [['dominant', true, 'Die Strähne kommt in jeder Generation vor, jedes betroffene Kind hat einen betroffenen Elternteil.'], ['rezessiv', false, 'Dann müssten gesunde Eltern betroffene Kinder haben – das gibt es hier nicht.']]
    : [['autosomal-dominant', true, 'Jede Generation, Vater → Sohn möglich (Don → Carlos), beide Geschlechter.'], ['autosomal-rezessiv', false, 'Kein gesundes Elternpaar hat hier ein betroffenes Kind.'], ['X-chromosomal-rezessiv', false, 'Don gibt die Strähne an seinen Sohn Carlos weiter – bei X-chromosomal unmöglich.']],
  () => tick('e'));
  if (!kl) ask(w, n, 'Genotyp von Don:', [['AA', false, 'Dann hätten alle seine Kinder die Strähne – Sofía hat sie nicht.'], ['Aa', true, 'Sofía (aa) beweist: Don trägt auch ein a.'], ['aa', false, 'Don hat die Strähne, also mindestens ein A.']], () => tick('g'));
  const r = el(w, 'div', 'labRow2'); btn(r, '🩸 Blutgruppen einblenden', () => { showBG = true; tick('s'); draw(); say(n, 'Die Blutgruppen der Familie sind eingeblendet.', true); }, 'chip main');
  ask(w, n, 'Urteil über Rico:', [['Rico kann nicht Dons Sohn sein', true, 'Don und Martha haben Blutgruppe 0 (00) – ihr Kind muss auch 0 haben. Rico hat A.'], ['Rico ist sicher der Sohn', false, 'Schau dir die Blutgruppen an.'], ['Man kann nichts sagen', false, 'Die Blutgruppen sagen sehr wohl etwas.']],
    () => { if (!showBG) return (say(n, 'Blende zuerst die Blutgruppen ein.', false), false); tick('b'); });
  const CH = [['e', 'Den Erbgang der Strähne bestimmen'], ['s', 'Die Blutgruppen einblenden'], ['b', 'Ein begründetes Urteil über Rico fällen']];
  if (!kl) CH.splice(1, 0, ['g', 'Dons Genotyp ableiten']);
  const tick = checks(w, n, CH, '✔ Rico ist als Betrüger entlarvt.', ready);
});

const lab_karyo = L('🔬 Genetik-Labor: Karyogramme lesen', 'Zwei Proben von GenoMagic-Kunden wurden echt untersucht. Werte die Karyogramme aus und vergleiche mit dem, was GenoMagic verschickt hat.', () => klH() ? [
  { q: 'Woran erkennt man im Karyogramm das chromosomale Geschlecht?', o: ['*An den Gonosomen: XX weiblich, XY männlich', 'Am Chromosom 1', 'An der Farbe'], x: 'Das Y-Chromosom ist sehr klein.' },
  { q: 'Was hat GenoMagic falsch gemacht?', o: ['*Alle Kunden bekamen dasselbe Bild – egal, was in ihren Zellen ist.', 'Sie haben zu genau gemessen.', 'Nichts.'], x: 'Ein echter Befund muss zur Probe passen.' },
] : [
  { q: 'Probe 2 zeigt 45,X. Wie kann so etwas entstehen?', o: ['*Non-Disjunction: Eine Keimzelle bekam kein Gonosom.', 'Durch eine Punktmutation.', 'Durch Rauchen nach der Geburt.'], x: 'Beim Turner-Syndrom fehlt ein X; die Betroffenen sind Frauen, oft kleinwüchsig und unfruchtbar.' },
  { q: 'Warum ordnet man Chromosomen auch nach dem Bandenmuster, nicht nur nach der Größe?', o: ['*Mehrere Chromosomen sind fast gleich groß – erst das Bandenmuster erlaubt eine sichere Zuordnung und zeigt Strukturveränderungen.', 'Weil es schöner aussieht.', 'Weil Größe nichts aussagt.'], x: 'Bandenmuster entstehen durch Färbung (z. B. G-Banden).' },
], (w, ready) => {
  const kl = klH();
  const S = [{ name: 'Probe 1', sex: 'XX', extra: 21, miss: null, n: 47, fund: 'Trisomie 21' },
    kl ? { name: 'Probe 2', sex: 'XY', extra: null, miss: null, n: 46, fund: 'unauffällig' } : { name: 'Probe 2', sex: 'X', extra: null, miss: 'X', n: 45, fund: 'Turner-Syndrom' }];
  let cur = 0, fake = false; const done = [new Set(), new Set()];
  const c = cv(w, 560, 220), n = note(w);
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 220); const s = S[cur];
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText(fake ? 'GenoMagic-Befund (verschickt an BEIDE Kunden): „46,XX – normal. Talent: Musik!“' : s.name + ' – Karyogramm (Schema)', 12, 16);
    for (let i = 1; i <= 24; i++) {
      const col = (i - 1) % 12, row = Math.floor((i - 1) / 12), x = 25 + col * 44, y = 40 + row * 92;
      const h = i <= 22 ? 70 - i * 2.3 : 0; let items;
      if (fake) items = i <= 22 ? [h, h] : i === 23 ? [56, 56] : [];
      else if (i <= 22) items = i === s.extra ? [h, h, h] : [h, h];
      else if (i === 23) items = s.sex === 'XX' ? [56, 56] : [56];
      else items = s.sex === 'XY' ? [18] : [];
      items.forEach((hh, k) => { const xx = x + k * 11; c.fillStyle = i === s.extra && !fake ? '#ffd23f' : '#c8b6ff'; c.beginPath(); c.roundRect(xx, y + 70 - hh, 8, hh, 4); c.fill();
        c.fillStyle = 'rgba(13,27,42,.6)'; for (let b = 0; b < hh - 6; b += 9) c.fillRect(xx, y + 70 - hh + 4 + b + (i % 3), 8, 2);
        c.fillStyle = '#0d1b2a'; c.fillRect(xx, y + 70 - hh * 0.6, 8, 2); });
      c.fillStyle = '#ddd'; c.font = '10px system-ui'; c.fillText(i <= 22 ? String(i) : i === 23 ? 'X' : 'Y', x + 6, y + 84);
    }
  };
  const r0 = el(w, 'div', 'labRow2'); el(r0, 'b', null, 'Ansicht:');
  [['Probe 1', 0], ['Probe 2', 1]].forEach(([t, i]) => btn(r0, t, () => { cur = i; fake = false; draw(); say(n, `${t} geöffnet.`, true); }, 'chip'));
  btn(r0, 'GenoMagic-Befund', () => { fake = true; draw(); say(n, 'Das hat GenoMagic beiden Kunden geschickt.', true); }, 'chip');
  const answer = (key, val) => { if (fake) return say(n, 'Öffne zuerst eine echte Probe.', false); const s = S[cur]; const right = { n: String(s.n), g: s.sex, f: s.fund }[key];
    if (val !== right) return say(n, '✘ Schau noch mal genau hin – zähle die Chromosomen paarweise.', false);
    done[cur].add(key); say(n, `✔ ${s.name}: richtig.`, true); if (done[cur].size === 3) tick(cur ? 'p2' : 'p1'); };
  const r1 = el(w, 'div', 'labRow2'); el(r1, 'b', null, 'Anzahl:'); ['45', '46', '47'].forEach((t) => btn(r1, t, () => answer('n', t), 'chip'));
  const r2 = el(w, 'div', 'labRow2'); el(r2, 'b', null, 'Gonosomen:'); ['XX', 'XY', 'X'].forEach((t) => btn(r2, t, () => answer('g', t), 'chip'));
  const r3 = el(w, 'div', 'labRow2'); el(r3, 'b', null, 'Befund:'); (kl ? ['unauffällig', 'Trisomie 21'] : ['unauffällig', 'Trisomie 21', 'Turner-Syndrom', 'Klinefelter-Syndrom']).forEach((t) => btn(r3, t, () => answer('f', t), 'chip'));
  ask(w, n, 'Vergleich mit GenoMagic:', [['Befund passt nicht zu den Proben – gefälscht', true, 'GenoMagic hat beiden dasselbe geschickt. Und „Talente“ zeigt ein Karyogramm nie.'], ['Befund stimmt', false, 'Vergleiche Anzahl und Gonosomen.']],
    () => { if (done[0].size < 3 || done[1].size < 3) return (say(n, 'Werte zuerst beide Proben vollständig aus.', false), false); tick('f'); });
  const tick = checks(w, n, [['p1', 'Probe 1 auswerten (Anzahl, Gonosomen, Befund)'], ['p2', 'Probe 2 auswerten'], ['f', 'Den GenoMagic-Befund als Fälschung entlarven']], '✔ Beweise gesichert.', ready);
  draw();
});

const lab_wunder = L('🌸 Gewächshaus: Wunderblumen kreuzen', 'Wähle zwei Elternpflanzen, säe 100 Samen und zähle die Blütenfarben der Nachkommen.', () => klH() ? [
  { q: 'Was kam bei rosa × rosa heraus?', o: ['*rot, rosa und weiß – etwa 1 : 2 : 1', 'nur rosa', 'nur rot und weiß'], x: 'Die Anlagen für rot und weiß werden neu kombiniert.' },
  { q: 'Wie bekommt man sicher nur rosa Blüten?', o: ['*rot × weiß kreuzen', 'rosa × rosa kreuzen', 'gar nicht'], x: 'rr × ww ergibt nur rw – alle rosa.' },
] : [
  { q: 'Bei 100 Samen aus rosa × rosa zählt man 22 : 53 : 25. Widerspricht das 1 : 2 : 1?', o: ['*Nein – zufällige Abweichungen sind bei 100 Samen normal.', 'Ja, die Regel ist widerlegt.', 'Ja, es müssten genau 25 : 50 : 25 sein.'], x: 'Wahrscheinlichkeiten gelten für große Zahlen; ein Chi-Quadrat-Test prüft, ob die Abweichung zufällig sein kann.' },
  { q: 'Warum ist der Phänotyp bei der Wunderblume für Genetiker so praktisch?', o: ['*Man kann jedem Phänotyp direkt den Genotyp zuordnen – keine Testkreuzung nötig.', 'Weil sie schnell wächst.', 'Weil sie keine Allele hat.'], x: 'Bei dominant-rezessiv sehen AA und Aa gleich aus.' },
], (w, ready) => {
  const kl = klH(); const R = seedH(7);
  const G = [['rot', 'rr', '#e63946'], ['rosa', 'rw', '#ffafcc'], ['weiß', 'ww', '#f8f9fa']];
  let p1 = 1, p2 = 1, kids = [];
  const c = cv(w, 560, 200), n = note(w);
  const lab = (i) => (kl ? G[i][0] : `${G[i][0]} (${G[i][1]})`);
  chipRow(w, 'Mutterpflanze:', G.map((g, i) => [lab(i), i]), (v) => { p1 = v; kids = []; draw(); }, 1);
  chipRow(w, 'Vaterpflanze:', G.map((g, i) => [lab(i), i]), (v) => { p2 = v; kids = []; draw(); }, 1);
  const r = el(w, 'div', 'labRow2');
  btn(r, '🌱 100 Samen säen', () => {
    const a = G[p1][1], b = G[p2][1]; kids = Array.from({ length: 100 }, () => { const g = [a[R() < 0.5 ? 0 : 1], b[R() < 0.5 ? 0 : 1]].sort().join(''); return g === 'rr' ? 0 : g === 'rw' ? 1 : 2; });
    const cnt = [0, 1, 2].map((k) => kids.filter((x) => x === k).length);
    if ((p1 === 0 && p2 === 2) || (p1 === 2 && p2 === 0)) tick('a');
    if (p1 === 1 && p2 === 1) tick('b');
    say(n, `Ergebnis: ${cnt[0]} rot · ${cnt[1]} rosa · ${cnt[2]} weiß`, true); draw();
  }, 'chip main');
  ask(w, n, 'Kann man „reinerbig rosa“ Samen verkaufen?', [['Nein – rosa ist immer mischerbig', true, 'Rosa = rw. Die Nachkommen spalten immer wieder auf.'], ['Ja, mit Dünger', false, 'Dünger ändert keine Gene.'], ['Ja, wenn man lange genug züchtet', false, 'Probier rosa × rosa – es spaltet immer auf.']], () => tick('c'));
  const tick = checks(w, n, [['a', 'rot × weiß kreuzen (F1)'], ['b', 'rosa × rosa kreuzen (F2)'], ['c', 'Das Werbeversprechen beurteilen']], '✔ Werbelüge entlarvt.', ready);
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    if (!kl) { // Punnett-Quadrat
      const a = G[p1][1], b = G[p2][1]; c.font = '12px system-ui'; c.fillStyle = '#9ab'; c.fillText('Kreuzungsschema', 20, 18);
      for (let i = 0; i < 2; i++) { c.fillStyle = '#ddd'; c.fillText(a[i], 25, 62 + i * 40); c.fillText(b[i], 62 + i * 40, 38);
        for (let j = 0; j < 2; j++) { const g = [a[i], b[j]].sort().join(''); const k = g === 'rr' ? 0 : g === 'rw' ? 1 : 2; c.fillStyle = G[k][2]; c.fillRect(45 + j * 40, 45 + i * 40, 36, 36); c.fillStyle = '#111'; c.fillText(g, 54 + j * 40, 68 + i * 40); } }
    }
    const ox = kl ? 30 : 170;
    kids.forEach((k, i) => { const x = ox + (i % 20) * 18, y = 25 + Math.floor(i / 20) * 34; c.fillStyle = '#52b788'; c.fillRect(x + 6, y + 8, 2, 14); c.fillStyle = G[k][2];
      for (let p = 0; p < 5; p++) { c.beginPath(); c.arc(x + 7 + Math.cos(p * 1.26) * 4, y + 6 + Math.sin(p * 1.26) * 4, 3, 0, 7); c.fill(); } });
    if (!kids.length) { c.fillStyle = '#9ab'; c.font = '12px system-ui'; c.fillText('Noch nichts gesät.', ox, 100); }
  };
  draw();
});

const lab_sweat = L('💧 Muko-Ambulanz: Schweißtest und Erbrisiko', 'Miss den Chloridgehalt im Schweiß von drei Kindern. Prüfe dann, ob das Salzspray des Wunderheilers etwas ändert – und berechne das Risiko für die Geschwister.', () => klH() ? [
  { q: 'Warum ist der Schweiß bei Mukoviszidose so salzig?', o: ['*Ein Salz-Kanal in den Zellen funktioniert nicht richtig.', 'Weil die Kinder mehr Chips essen.', 'Weil sie mehr schwitzen.'], x: 'In der Schweißdrüse wird das Salz nicht zurückgeholt.' },
  { q: 'Hat das Salzspray den Chloridwert verändert?', o: ['*Nein – die Ursache liegt im Gen, nicht auf der Haut.', 'Ja, er ist gesunken.', 'Ja, er ist auf 0 gefallen.'], x: 'Echte Medikamente (sogenannte CFTR-Modulatoren) helfen dem Kanal-Eiweiß in den Zellen.' },
] : [
  { q: 'Kind C hat 45 mmol/l. Was ist der richtige nächste Schritt?', o: ['*Grenzbereich (30–59) – weitere Tests, z. B. eine DNA-Analyse des CFTR-Gens', 'Sicher gesund', 'Sicher Mukoviszidose'], x: 'Grenzwerte sind keine scharfen Linien – die Diagnose stützt sich auf mehrere Befunde.' },
  { q: 'Ein gesundes Geschwisterkind (Eltern Aa × Aa). Wie wahrscheinlich ist es Überträger?', o: ['*2/3', '1/2', '1/4'], x: 'Wenn es gesund ist, fällt aa weg: AA, Aa, aA bleiben → 2 von 3 sind Aa.' },
], (w, ready) => {
  const kl = klH();
  const KIDS = [['Kind A', 22], ['Kind B', 96], ['Kind C', 45]]; const meas = new Set(); let show = -1, spray = false;
  const c = cv(w, 560, 180), n = note(w);
  const r0 = el(w, 'div', 'labRow2'); el(r0, 'b', null, 'Schweiß messen:');
  KIDS.forEach(([t], i) => btn(r0, t, () => { show = i; spray = false; meas.add(i); if (meas.size === 3) tick('m'); say(n, `${t}: ${KIDS[i][1]} mmol/l Chlorid`, true); draw(); }, 'chip'));
  ask(w, n, 'Mukoviszidose hat:', KIDS.map(([t], i) => [t, i === 1, i === 1 ? 'Über 60 mmol/l – typisch für Mukoviszidose.' : 'Der Wert liegt nicht über 60 mmol/l.']), () => { if (meas.size < 3) return (say(n, 'Miss zuerst alle drei Kinder.', false), false); tick('d'); });
  const r1 = el(w, 'div', 'labRow2');
  btn(r1, '🧴 Kind B mit „Heilsalz“ einsprühen und neu messen', () => { if (!meas.has(1)) return say(n, 'Miss Kind B zuerst ohne Spray.', false); show = 1; spray = true; tick('s'); say(n, 'Nach dem Spray: 96 mmol/l – keine Veränderung.', false); draw(); }, 'chip');
  ask(w, n, 'Risiko für ein weiteres Kind (beide Eltern Überträger):', [['25 %', true, 'Aa × Aa → 1/4 aa.'], ['50 %', false, 'Zeichne das Kreuzungsschema: nur 1 von 4 Feldern ist aa.'], ['0 %', false, 'Beide Eltern tragen ein a.']], () => tick('r'));
  const tick = checks(w, n, [['m', 'Alle drei Kinder messen'], ['d', 'Die Diagnose stellen'], ['s', 'Das Heilsalz testen'], ['r', 'Das Risiko für Geschwister berechnen']], '✔ Der Wunderheiler ist widerlegt.', ready);
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 180);
    const X = (v) => 40 + v * 4.6; c.fillStyle = 'rgba(82,183,136,.3)'; c.fillRect(X(0), 40, X(30) - X(0), 70); c.fillStyle = 'rgba(255,210,63,.3)'; c.fillRect(X(30), 40, X(60) - X(30), 70); c.fillStyle = 'rgba(230,57,70,.3)'; c.fillRect(X(60), 40, X(110) - X(60), 70);
    c.fillStyle = '#ddd'; c.font = '11px system-ui'; c.fillText('unauffällig', X(4), 125); c.fillText('Grenzbereich', X(34), 125); c.fillText('Mukoviszidose wahrscheinlich', X(64), 125);
    [0, 30, 60, 90, 110].forEach((v) => c.fillText(v, X(v) - 6, 142)); c.fillText('Chlorid im Schweiß (mmol/l)', 40, 162);
    if (show >= 0) { const v = KIDS[show][1]; c.fillStyle = '#fff'; c.fillRect(X(v) - 2, 32, 4, 86); c.fillText(KIDS[show][0] + (spray ? ' (nach Spray)' : '') + ': ' + v, Math.min(X(v) - 30, 380), 26); }
  };
  draw();
});

// =============== BEWEGUNGSAPPARAT ===============
const klB = () => K.isKlein('bewap');
const askB = (w, n, label, arr, okFn) => { const r = el(w, 'div', 'labRow2'); el(r, 'b', null, label); arr.forEach(([t, ok, msg]) => btn(r, t, () => { if (ok) { if (okFn() !== false) say(n, '✔ ' + msg, true); } else say(n, '✘ ' + msg, false); }, 'chip')); return r; };

const lab_xray = L('🩻 Radiologie: Echte und gefälschte Röntgenbilder', 'Lerne zuerst die Knochen des Arms kennen. Dann vergleichst du drei Röntgenbilder der „Praxis Dr. Bone“ mit dem, was in der Schadensmeldung steht.', () => klB() ? [
  { q: 'Wie hast du Bild 3 als Fälschung erkannt?', o: ['*Es ist genau dasselbe Bild wie Bild 1 – nur mit anderem Namen.', 'Es war zu dunkel.', 'Es zeigte ein Bein.'], x: 'Kein Bruch sieht bei zwei Menschen genau gleich aus.' },
  { q: 'Welche zwei Knochen liegen im Unterarm?', o: ['*Elle und Speiche', 'Schienbein und Wadenbein', 'Oberarm und Schlüsselbein'], x: 'Die Speiche liegt auf der Daumenseite.' },
] : [
  { q: 'Warum ist ein Knochen nach dem Einlegen in Essig biegsam wie Gummi?', o: ['*Die Säure löst die Kalksalze – übrig bleibt das elastische Kollagen.', 'Der Essig macht ihn nass.', 'Das Kollagen wird gelöst.'], x: 'Umgekehrt bleiben beim Ausglühen nur die Kalksalze – der Knochen wird spröde.' },
  { q: 'Warum sind Röhrenknochen innen hohl bzw. schwammartig?', o: ['*Das spart Gewicht, ohne viel Stabilität zu verlieren – wie ein Rohr oder Fachwerk.', 'Weil Knochen innen tot sind.', 'Damit Luft durchkommt.'], x: 'Die Bälkchen der Spongiosa liegen entlang der Hauptbelastungslinien.' },
], (w, ready) => {
  const kl = klB();
  const BONES = ['Oberarmknochen', 'Elle', 'Speiche', 'Handwurzelknochen']; let hi = 0, img = -1; const judged = new Set();
  const IMG = [{ who: 'Patient: T. Moreno', claim: 'Speichenbruch', crack: 2 }, { who: 'Patient: L. Fischer', claim: 'Bruch des Oberarmknochens', crack: -1 }, { who: 'Patient: R. Gómez', claim: 'Speichenbruch', crack: 2 }];
  const c = cv(w, 560, 220), n = note(w);
  const draw = () => {
    c.fillStyle = '#05070a'; c.fillRect(0, 0, 560, 220);
    const bone = (x1, y1, x2, y2, wd, i) => { c.strokeStyle = (img < 0 && i === hi) ? '#ffd23f' : 'rgba(230,240,255,.85)'; c.lineWidth = wd; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
    bone(60, 60, 230, 70, 16, 0); bone(240, 64, 420, 78, 9, 1); bone(240, 84, 420, 92, 8, 2);
    for (let k = 0; k < 6; k++) { c.fillStyle = (img < 0 && hi === 3) ? '#ffd23f' : 'rgba(230,240,255,.85)'; c.beginPath(); c.arc(436 + (k % 3) * 11, 78 + Math.floor(k / 3) * 12, 5, 0, 7); c.fill(); }
    for (let f = 0; f < 4; f++) { c.strokeStyle = 'rgba(230,240,255,.7)'; c.lineWidth = 4; c.beginPath(); c.moveTo(470, 70 + f * 8); c.lineTo(520, 64 + f * 9); c.stroke(); }
    c.lineWidth = 1; c.lineCap = 'butt';
    if (img >= 0) { const I = IMG[img]; if (I.crack === 2) { c.strokeStyle = '#05070a'; c.lineWidth = 3; c.beginPath(); c.moveTo(352, 82); c.lineTo(347, 89); c.lineTo(355, 96); c.stroke(); c.lineWidth = 1; }
      c.fillStyle = '#9ab'; c.font = '12px system-ui'; c.fillText(I.who, 20, 160); c.fillText('Gemeldet: ' + I.claim, 20, 180); c.fillStyle = '#fff'; c.font = 'bold 13px system-ui'; c.fillText('R', 520, 30); c.font = '11px system-ui'; c.fillStyle = '#556'; c.fillText('Aufnahme-Nr. 4471', 420, 200); }
    else { c.fillStyle = '#9ab'; c.font = '12px system-ui'; c.fillText(hi < 4 ? 'Welcher Knochen leuchtet gelb?' : 'Alle Knochen benannt.', 20, 170); }
  };
  const r0 = el(w, 'div', 'labRow2'); el(r0, 'b', null, 'Knochen:');
  BONES.forEach((b, i) => btn(r0, b, () => { if (img >= 0) { img = -1; } if (hi >= 4) return; if (i === hi) { say(n, `✔ ${b}`, true); hi++; if (hi === 4) tick('n'); } else say(n, '✘ Das ist ein anderer Knochen.', false); draw(); }, 'chip'));
  const r1 = el(w, 'div', 'labRow2'); el(r1, 'b', null, 'Röntgenbild:');
  IMG.forEach((_, i) => btn(r1, `Bild ${i + 1}`, () => { img = i; draw(); say(n, `Bild ${i + 1} geöffnet.`, true); }, 'chip'));
  const judge = (fake) => { if (img < 0) return say(n, 'Öffne zuerst ein Röntgenbild.', false); const right = img === 0 ? !fake : fake;
    if (!right) return say(n, img === 0 ? '✘ Schau genau: Wo ist der Bruch, was wurde gemeldet?' : '✘ Vergleiche Bild und Meldung – und die Bilder untereinander.', false);
    judged.add(img); say(n, ['✔ Echt: Der Riss liegt in der Speiche, wie gemeldet.', '✔ Gefälscht: Kein Bruch zu sehen – und der Oberarmknochen ist heil.', '✔ Gefälscht: Das ist Bild 1 – gleicher Riss, gleiche Aufnahme-Nummer, anderer Name.'][img], true);
    if (judged.size === 3) tick('b'); };
  const r2 = el(w, 'div', 'labRow2'); el(r2, 'b', null, 'Urteil:'); btn(r2, 'passt zur Meldung', () => judge(false), 'chip'); btn(r2, 'gefälscht', () => judge(true), 'chip');
  if (!kl) askB(w, n, 'Knochen 24 h in Essig – danach ist er:', [['biegsam (Kalk gelöst)', true, 'Kollagen bleibt – der Knochen lässt sich verknoten.'], ['spröde (Kollagen weg)', false, 'Das passiert beim Ausglühen.'], ['unverändert', false, 'Säure löst Kalk.']], () => tick('v'));
  const CH = [['n', 'Alle Armknochen benennen'], ['b', 'Alle drei Röntgenbilder beurteilen']]; if (!kl) CH.push(['v', 'Den Essig-Versuch deuten']);
  const tick = checks(w, n, CH, '✔ Versicherungsbetrug bewiesen.', ready);
  draw();
});

const lab_joint = L('🦾 Prothesen-Werkstatt: Gelenke im Test', 'Wähle einen Gelenktyp und probiere aus, welche Bewegungen er zulässt. Dann entscheidest du, welches Gelenk die Prothese an welcher Stelle braucht.', () => klB() ? [
  { q: 'Welches Gelenk kann sich am vielseitigsten bewegen?', o: ['*Das Kugelgelenk', 'Das Scharniergelenk', 'Das Drehgelenk'], x: 'Darum kann man den Arm in der Schulter kreisen lassen.' },
  { q: 'Warum würde ein Kugelgelenk im Knie nicht gut passen?', o: ['*Das Knie soll beim Laufen stabil sein und nicht zur Seite wegknicken.', 'Es wäre zu klein.', 'Es würde quietschen.'], x: 'Weniger Bewegungsmöglichkeiten bedeuten mehr Stabilität.' },
] : [
  { q: 'Wie viele Bewegungsachsen hat ein Sattelgelenk?', o: ['*zwei', 'eine', 'drei'], x: 'Kugelgelenk: drei, Scharnier- und Drehgelenk: je eine.' },
  { q: 'Warum ist die Schulter das Gelenk, das am häufigsten auskugelt?', o: ['*Die Gelenkpfanne ist flach – viel Beweglichkeit, wenig knöcherne Führung.', 'Weil sie ein Scharniergelenk ist.', 'Weil sie keine Bänder hat.'], x: 'Die Hüftpfanne ist tiefer – darum ist das Hüftgelenk stabiler, aber weniger beweglich.' },
], (w, ready) => {
  const kl = klB();
  const T = kl ? [['Kugelgelenk', 'bsd'], ['Scharniergelenk', 'b'], ['Drehgelenk', 'd']] : [['Kugelgelenk', 'bsd'], ['Scharniergelenk', 'b'], ['Sattelgelenk', 'bs'], ['Drehgelenk', 'd']];
  const MV = [['↕ beugen', 'b'], ['↔ zur Seite', 's'], ['⟳ drehen', 'd']];
  let cur = 0, mv = '', t = 0, raf = 0; const tried = new Set(); const tk = clock();
  const c = cv(w, 560, 180), n = note(w);
  chipRow(w, 'Gelenk:', T.map(([nm], i) => [nm, i]), (v) => { cur = v; mv = ''; draw(); }, 0);
  const r = el(w, 'div', 'labRow2'); el(r, 'b', null, 'Bewegung:');
  MV.forEach(([lbl, k]) => btn(r, lbl, () => { mv = k; t = 0; tried.add(cur); if (tried.size === T.length) tick('t');
    say(n, T[cur][1].includes(k) ? `✔ Das ${T[cur][0]} lässt das zu.` : `✘ Blockiert – das ${T[cur][0]} kann das nicht.`, T[cur][1].includes(k)); }, 'chip'));
  const pick = (label, key, right, why) => askB(w, n, label, T.map(([nm]) => [nm, nm === right, nm === right ? why : 'Probier im Modell aus, was diese Stelle können muss.']), () => tick(key));
  pick('Prothese – Schulter:', 's', 'Kugelgelenk', 'Der Arm muss in alle Richtungen kreisen können.');
  pick('Prothese – Knie:', 'k', 'Scharniergelenk', 'Beugen und Strecken – stabil in einer Ebene.');
  if (!kl) pick('Prothese – Daumengrund:', 'd', 'Sattelgelenk', 'Zwei Achsen – der Daumen kann den Fingern gegenüberstehen.');
  const CH = [['t', 'Jeden Gelenktyp ausprobieren'], ['s', 'Das Schultergelenk wählen'], ['k', 'Das Kniegelenk wählen']]; if (!kl) CH.push(['d', 'Das Daumengelenk wählen']);
  const tick = checks(w, n, CH, '✔ Die Prothese ist geplant.', ready);
  const draw = () => {
    const dt = tk(); t += dt; c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 180);
    const ok = mv && T[cur][1].includes(mv); const ph = Math.sin(t * 3) * (ok ? 1 : 0.08);
    c.fillStyle = '#adb5bd'; c.fillRect(60, 80, 180, 22); // fester Knochen
    c.fillStyle = '#e9edc9'; c.beginPath(); c.arc(250, 91, 20, 0, 7); c.fill();
    c.save(); c.translate(250, 91);
    let rot = 0, sx = 1; if (mv === 'b') rot = -0.7 * (ph + 1) / 2 * (ok ? 1 : 0.15); if (mv === 's') sx = 1 - 0.45 * Math.abs(ph);
    c.rotate(rot); c.scale(sx, 1); c.fillStyle = ok || !mv ? '#ffd23f' : '#e63946'; c.fillRect(18, -11, 180, 22);
    if (mv === 'd') { c.fillStyle = '#0d1b2a'; const off = ((t * (ok ? 60 : 3)) % 40); for (let x = 30 + off; x < 190; x += 40) c.fillRect(x, -11, 5, 22); }
    c.restore();
    c.fillStyle = '#fff'; c.font = '13px system-ui'; c.fillText(T[cur][0], 60, 30); c.fillStyle = '#9ab'; c.font = '11px system-ui';
    c.fillText(mv ? (ok ? 'Bewegung möglich' : 'blockiert!') : 'Wähle eine Bewegung', 60, 150);
    raf = requestAnimationFrame(draw);
  };
  draw(); return () => cancelAnimationFrame(raf);
});

const lab_arm = L('💪 Gold Gym: Bizeps, Trizeps und der Hebeltrick', 'Spanne die Muskeln des Modellarms an. Beobachte, was der Gegenspieler macht. Dann deckst du Iron Ivans Trick auf.', () => klB() ? [
  { q: 'Warum braucht der Arm zwei Muskeln für Beugen und Strecken?', o: ['*Ein Muskel kann nur ziehen – zum Zurückbewegen braucht es einen Gegenspieler.', 'Damit der Arm schöner aussieht.', 'Ein Muskel würde reichen.'], x: 'Gegenspielerprinzip: Bizeps beugt, Trizeps streckt.' },
  { q: 'Wo setzt die Sehne des Bizeps an?', o: ['*Am Unterarm, kurz hinter dem Ellenbogen', 'An der Hand', 'Am Oberarmknochen unten'], x: 'Darum bewegt sich der Unterarm, wenn der Bizeps zieht.' },
] : [
  { q: 'Iron Ivans Polster verschiebt seinen Ellenbogen so, dass der wirksame Kraftarm 6 statt 4 cm lang ist. Wie viel Kraft spart er bei 50 N Last und 32 cm Lastarm?', o: ['*Er braucht nur etwa 267 N statt 400 N – ein Drittel weniger.', 'Gar nichts.', 'Er braucht doppelt so viel.'], x: '50 N · 32 cm : 6 cm ≈ 267 N.' },
  { q: 'Warum hat die Natur den Bizeps so nah am Gelenk angesetzt, obwohl das viel Kraft kostet?', o: ['*Kleine Muskelverkürzung → große, schnelle Bewegung der Hand.', 'Aus Versehen.', 'Damit der Arm schwerer ist.'], x: 'Der Arm ist auf Weg und Tempo optimiert, nicht auf Kraft.' },
], (w, ready) => {
  const kl = klB();
  let ang = 150, target = 150, load = 50, arm = 4, raf = 0; const tk = clock();
  const c = cv(w, 560, 200), n = note(w);
  const r = el(w, 'div', 'labRow2');
  btn(r, 'Bizeps anspannen', () => { target = Math.max(40, target - 40); say(n, 'Der Bizeps zieht sich zusammen – der Trizeps wird gedehnt.', true); }, 'chip main');
  btn(r, 'Trizeps anspannen', () => { target = Math.min(180, target + 40); say(n, 'Der Trizeps zieht sich zusammen – der Bizeps wird gedehnt.', true); }, 'chip main');
  askB(w, n, 'Beim Beugen ist gedehnt:', [['Trizeps', true, 'Er ist der Gegenspieler des Bizeps.'], ['Bizeps', false, 'Der Bizeps zieht sich beim Beugen zusammen.'], ['keiner', false, 'Einer muss nachgeben.']], () => tick('g'));
  if (!kl) {
    chipRow(w, 'Hantel:', [['2 kg (20 N)', 20], ['5 kg (50 N)', 50]], (v) => { load = v; }, 1);
    chipRow(w, 'Kraftarm (Bizeps-Ansatz):', [['4 cm (normal)', 4], ['6 cm (Ivans Polster)', 6]], (v) => { arm = v; if (v === 6) tick('i'); }, 0);
    askB(w, n, 'Muskelkraft bei 5 kg, 4 cm, 32 cm Lastarm:', [['400 N', true, '50 N · 32 cm : 4 cm = 400 N.'], ['50 N', false, 'Der Kraftarm ist viel kürzer als der Lastarm.'], ['6,25 N', false, 'Andersherum: Der Muskel braucht mehr Kraft.']], () => tick('h'));
  }
  const CH = [['b', 'Den Arm stark beugen (unter 70°)'], ['s', 'Den Arm wieder ganz strecken'], ['g', 'Den Gegenspieler benennen']];
  if (!kl) CH.push(['h', 'Die Muskelkraft berechnen'], ['i', 'Ivans Polster ausprobieren']);
  const tick = checks(w, n, CH, '✔ Trick aufgedeckt.', ready);
  let bent = false;
  const draw = () => {
    const dt = tk(); ang += (target - ang) * Math.min(1, dt * 5);
    if (ang < 70) { bent = true; tick('b'); } if (bent && ang > 170) tick('s');
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    const sx = 140, sy = 18, ex = 140, ey = 100; const th = (180 - ang) * Math.PI / 180; const hx = ex + Math.sin(th) * 88, hy = ey + Math.cos(th) * 88;
    c.strokeStyle = '#e9edc9'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke();
    const ix = ex + Math.sin(th) * 20, iy = ey + Math.cos(th) * 20; const contr = (180 - ang) / 140;
    c.strokeStyle = '#e63946'; c.lineWidth = 6 + 10 * contr; c.beginPath(); c.moveTo(sx + 8, sy + 10); c.quadraticCurveTo(sx + 25 + 20 * contr, (sy + ey) / 2, ix, iy); c.stroke();
    c.strokeStyle = '#4361ee'; c.lineWidth = 6 + 10 * (1 - contr); c.beginPath(); c.moveTo(sx - 8, sy + 10); c.quadraticCurveTo(sx - 25 - 20 * (1 - contr), (sy + ey) / 2, ex - 6, ey + 8); c.stroke();
    c.lineWidth = 1; c.lineCap = 'butt'; c.fillStyle = '#adb5bd'; c.beginPath(); c.arc(hx, hy, 10, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText('Bizeps', sx + 40, 50); c.fillText('Trizeps', sx - 95, 50); c.fillText(`Winkel: ${Math.round(ang)}°`, 20, 190);
    if (!kl) { c.fillStyle = '#ffd23f'; c.font = '13px system-ui'; c.fillText('Hebel am Unterarm', 340, 40); c.fillStyle = '#ddd';
      c.fillText(`Last: ${load} N · Lastarm 32 cm`, 340, 70); c.fillText(`Kraftarm: ${arm} cm`, 340, 92); c.fillText(`Muskelkraft = ${load} · 32 : ${arm}`, 340, 120); c.fillStyle = '#ffd23f'; c.fillText(`≈ ${Math.round(load * 32 / arm)} N`, 340, 145); }
    raf = requestAnimationFrame(draw);
  };
  draw(); return () => cancelAnimationFrame(raf);
});

// =============== BIOMOLEKÜLE ===============
const klM = () => K.isKlein('biomol');
const askM = (w, n, label, arr, okFn) => { const r = el(w, 'div', 'labRow2'); el(r, 'b', null, label); arr.forEach(([t, ok, msg]) => btn(r, t, () => { if (ok) { if (okFn() !== false) say(n, '✔ ' + msg, true); } else say(n, '✘ ' + msg, false); }, 'chip')); return r; };
const tube = (c, x, y, col, lab) => { c.strokeStyle = '#adb5bd'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 60); c.arc(x + 10, y + 60, 10, Math.PI, 0, true); c.lineTo(x + 20, y); c.stroke(); c.lineWidth = 1;
  if (col) { c.fillStyle = col; c.beginPath(); c.moveTo(x + 2, y + 25); c.lineTo(x + 2, y + 60); c.arc(x + 10, y + 60, 8, Math.PI, 0, true); c.lineTo(x + 18, y + 25); c.fill(); }
  c.fillStyle = '#ddd'; c.font = '10px system-ui'; c.textAlign = 'center'; c.fillText(lab, x + 10, y + 86); c.textAlign = 'left'; };

const lab_sugar = L('🍯 Lebensmittellabor: Was steckt im Honig?', 'Teste drei Proben mit drei Nachweisen: Iod-Lösung (Stärke), Fehling-Probe (reduzierende Zucker) und Glucose-Teststreifen.', () => klM() ? [
  { q: 'Welcher Test hat den gestreckten Honig verraten?', o: ['*Die Iod-Probe – sie wurde blau-schwarz, weil Stärkesirup drin war.', 'Der Glucose-Streifen', 'Gar keiner'], x: 'Echter Honig enthält keine Stärke.' },
  { q: 'Warum braucht man die Zuckerlösung als Vergleich?', o: ['*Damit man sieht, wie die Tests bei einer bekannten Probe ausfallen (Kontrolle).', 'Weil sie gut schmeckt.', 'Man braucht sie nicht.'], x: 'Ohne Vergleich kann man Farben schlecht deuten.' },
] : [
  { q: 'Warum war die Fehling-Probe beim Discount-Honig kein Beweis für Betrug?', o: ['*Echter Honig enthält auch reduzierende Zucker – beide Proben reagieren positiv.', 'Weil Fehling nur Stärke nachweist.', 'Sie war der Beweis.'], x: 'Ein Nachweis beweist nur, wenn er die Proben unterscheidet.' },
  { q: 'Stärkesirup wird industriell aus Stärke durch Enzyme gespalten. Warum färbt er sich trotzdem oft mit Iod?', o: ['*Die Spaltung ist unvollständig – längere Glucoseketten (Dextrine) bleiben übrig.', 'Weil Sirup Iod enthält.', 'Er färbt sich nie.'], x: 'Moderne Fälscher nutzen vollständig gespaltene Sirupe – dann braucht man Isotopen- oder Spurenanalysen.' },
], (w, ready) => {
  const kl = klM();
  const S = ['Echter Honig', 'Discount-Honig', 'Zuckerlösung'];
  const T = [['Iod', ['#d4a373', '#3a0ca3', '#e9c46a']], ['Fehling', ['#c1440e', '#c1440e', '#1d4ed8']], ['Glucose-Streifen', ['#2a9d8f', '#2a9d8f', '#e9c46a']]];
  const RES = [['negativ', 'blau-schwarz!', 'negativ'], ['ziegelrot', 'ziegelrot', 'bleibt blau'], ['grün (Glucose)', 'grün (Glucose)', 'gelb (keine Glucose)']];
  let s = 0, t = 0; const done = {};
  const c = cv(w, 560, 210), n = note(w);
  chipRow(w, 'Probe:', S.map((x, i) => [x, i]), (v) => { s = v; }, 0);
  chipRow(w, 'Nachweis:', T.map(([x], i) => [x, i]), (v) => { t = v; }, 0);
  const r = el(w, 'div', 'labRow2');
  btn(r, '🧪 Test durchführen', () => { done[t * 3 + s] = 1; say(n, `${T[t][0]} mit ${S[s]}: ${RES[t][s]}`, true); if (Object.keys(done).length === 9) tick('t'); draw(); }, 'chip main');
  askM(w, n, 'Urteil:', [['Discount-Honig ist mit Stärkesirup gestreckt', true, 'Nur die Iod-Probe trennt die beiden Honige.'], ['Discount-Honig ist echt', false, 'Sieh dir die Iod-Probe an.'], ['Zuckerlösung ist Honig', false, 'Die Zuckerlösung ist unsere Kontrolle.']],
    () => { if (!done[1]) return (say(n, 'Teste zuerst den Discount-Honig mit Iod.', false), false); tick('b'); });
  if (!kl) askM(w, n, 'Warum bleibt die Zuckerlösung (Saccharose) bei Fehling blau?', [['Saccharose ist nicht reduzierend', true, 'Die reduzierenden Gruppen von Glucose und Fructose stecken in der Bindung.'], ['Sie ist zu verdünnt', false, 'Auch konzentriert bleibt sie blau.'], ['Fehling ist kaputt', false, 'Beim Honig hat Fehling funktioniert.']], () => tick('s'));
  const CH = [['t', 'Alle Proben mit allen Nachweisen testen'], ['b', 'Den gestreckten Honig benennen']]; if (!kl) CH.push(['s', 'Das Fehling-Ergebnis der Zuckerlösung erklären']);
  const tick = checks(w, n, CH, '✔ Honigbetrug bewiesen.', ready);
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 210);
    T.forEach(([nm, cols], ti) => { c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText(nm, 20 + ti * 185, 18);
      S.forEach((sn, si) => tube(c, 30 + ti * 185 + si * 50, 34, done[ti * 3 + si] ? cols[si] : null, ['Echt', 'Discount', 'Zucker'][si])); });
  };
  draw();
});

const lab_fat = L('🫒 Öl-Labor: Fette bauen und testen', 'Baue Fettmoleküle aus Glycerin und drei Fettsäuren. Dann stellst du drei Öle in den Kühlschrank.', () => klM() ? [
  { q: 'Welche Fettsäuren machen ein Fett fest?', o: ['*Gesättigte, gerade Fettsäuren', 'Ungesättigte mit Knick', 'Gar keine'], x: 'Gerade Ketten liegen dicht zusammen.' },
  { q: 'Das „Olio d’Oro“ blieb im Kühlschrank klar. Was heißt das?', o: ['*Es verhält sich wie Sonnenblumenöl – das ist verdächtig.', 'Es ist besonders gutes Olivenöl.', 'Gar nichts.'], x: 'Echtes Olivenöl wird in der Kälte meist trüb und dickflüssig.' },
] : [
  { q: 'Warum senkt eine cis-Doppelbindung den Schmelzpunkt?', o: ['*Der Knick verhindert eine dichte Packung – weniger Van-der-Waals-Kräfte zwischen den Ketten.', 'Doppelbindungen sind wärmer.', 'Sie macht das Molekül schwerer.'], x: 'Darum sind Öle mit vielen ungesättigten Fettsäuren flüssig.' },
  { q: 'Warum ist der Kühlschranktest allein kein gerichtsfester Beweis?', o: ['*Das Verhalten hängt von Sorte, Herkunft und Mischung ab – erst eine Analyse der Fettsäuren und Farbstoffe beweist den Betrug.', 'Weil Kühlschränke ungenau sind.', 'Er ist ein sicherer Beweis.'], x: 'Wissenschaft unterscheidet Hinweise und Belege.' },
], (w, ready) => {
  const kl = klM();
  let fa = []; const built = new Set(); const fridge = new Set(); let cold = false;
  const c = cv(w, 560, 200), n = note(w);
  const r = el(w, 'div', 'labRow2'); el(r, 'b', null, 'Fettsäure anhängen:');
  const add = (sat) => { if (fa.length >= 3) fa = []; fa.push(sat); if (fa.length === 3) { const solid = fa.filter(Boolean).length >= 2; built.add(solid ? 'f' : 'l'); if (built.size === 2) tick('m');
    say(n, solid ? 'Viele gerade Ketten – das Fett ist bei 20 °C fest (wie Butter).' : 'Viele Knicke – das Fett ist bei 20 °C flüssig (wie Öl).', true); } draw(); };
  btn(r, kl ? 'gesättigt (gerade)' : 'gesättigt (Palmitinsäure)', () => add(true), 'chip'); btn(r, kl ? 'ungesättigt (Knick)' : 'ungesättigt (Ölsäure)', () => add(false), 'chip');
  btn(r, '↺ neu', () => { fa = []; draw(); }, 'chip');
  const OILS = [['Echtes Olivenöl', 1], ['Sonnenblumenöl', 0], ['Olio d’Oro', 0]];
  const r2 = el(w, 'div', 'labRow2'); el(r2, 'b', null, 'In den Kühlschrank (4 °C):');
  OILS.forEach(([nm, cloud], i) => btn(r2, nm, () => { fridge.add(i); cold = true; if (fridge.size === 3) tick('k'); say(n, `${nm}: ${cloud ? 'wird trüb und dickflüssig' : 'bleibt klar und flüssig'}`, true); draw(); }, 'chip'));
  askM(w, n, 'Verdächtig ist:', [['Olio d’Oro', true, 'Es verhält sich wie Sonnenblumenöl.'], ['Echtes Olivenöl', false, 'Das ist unsere Referenz.'], ['keins', false, 'Vergleiche mit dem echten Olivenöl.']], () => { if (fridge.size < 3) return (say(n, 'Teste zuerst alle drei Öle.', false), false); tick('v'); });
  if (!kl) askM(w, n, 'Reicht das als Beweis?', [['Nein – ein Hinweis, die Fettsäure-Analyse muss folgen', true, 'Richtig: Hinweis ≠ Beweis.'], ['Ja, eindeutig', false, 'Auch echte Öle verhalten sich unterschiedlich.']], () => tick('h'));
  const CH = [['m', 'Ein festes und ein flüssiges Fett bauen'], ['k', 'Alle drei Öle kühlen'], ['v', 'Das verdächtige Öl benennen']]; if (!kl) CH.push(['h', 'Hinweis und Beweis unterscheiden']);
  const tick = checks(w, n, CH, '✔ Öl-Betrug aufgedeckt.', ready);
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    c.fillStyle = '#ffd23f'; c.fillRect(30, 30, 26, 120); c.fillStyle = '#111'; c.font = '10px system-ui'; c.save(); c.translate(47, 130); c.rotate(-Math.PI / 2); c.fillText('Glycerin', 0, 0); c.restore();
    fa.forEach((sat, i) => { const y = 50 + i * 40; c.strokeStyle = sat ? '#e9edc9' : '#90e0ef'; c.lineWidth = 4; c.beginPath(); c.moveTo(56, y);
      for (let k = 1; k <= 8; k++) { let x = 56 + k * 22, yy = y + (k % 2 ? -6 : 6); if (!sat && k > 4) yy += (k - 4) * 9; c.lineTo(x, yy); } c.stroke(); c.lineWidth = 1; });
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText(`${fa.length}/3 Fettsäuren`, 30, 175);
    OILS.forEach(([nm, cloud], i) => { const x = 330 + i * 75; c.strokeStyle = '#adb5bd'; c.strokeRect(x, 50, 46, 100); const on = fridge.has(i);
      c.fillStyle = on && cloud ? 'rgba(200,190,120,.95)' : 'rgba(186,200,60,.55)'; c.fillRect(x + 2, 70, 42, 78); if (on && cloud) { c.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < 14; k++) c.fillRect(x + 4 + (k * 13) % 38, 74 + (k * 23) % 70, 3, 3); }
      c.fillStyle = '#ddd'; c.font = '10px system-ui'; c.textAlign = 'center'; c.fillText(nm.split(' ')[0], x + 23, 168); c.textAlign = 'left'; });
    if (cold) { c.fillStyle = '#4cc9f0'; c.fillText('❄ 4 °C', 330, 40); }
  };
  draw();
});

const lab_biuret = L('🥛 Sportmedizin: Wie viel Eiweiß ist wirklich drin?', 'Prüfe vier Proben mit dem Biuret-Reagenz und denaturiere Eiklar.', () => klM() ? [
  { q: 'Was zeigt eine violette Färbung mit Biuret-Reagenz?', o: ['*Es ist Eiweiß (Protein) in der Probe.', 'Es ist Zucker drin.', 'Es ist Fett drin.'], x: 'Ohne Eiweiß bleibt das Reagenz hellblau.' },
  { q: 'Warum wird ein gekochtes Ei nicht wieder flüssig, wenn es abkühlt?', o: ['*Die Eiweiß-Ketten haben ihre Form dauerhaft verloren.', 'Weil das Wasser fehlt.', 'Es wird wieder flüssig.'], x: 'Die Denaturierung durch Hitze ist nicht umkehrbar.' },
] : [
  { q: 'Warum wurde der Aminosäure-Mix bei der Stickstoff-Messung als „95 % Protein“ gewertet?', o: ['*Die Methode misst Stickstoff und rechnet ihn in Protein um – freie Aminosäuren enthalten auch Stickstoff.', 'Weil Aminosäuren Proteine sind.', 'Messfehler.'], x: 'Darum gilt Biuret (Peptidbindungen) hier als aussagekräftiger.' },
  { q: 'Warum denaturiert Essig Eiweiß?', o: ['*Die Säure verändert die Ladungen der Seitenketten – Ionenbindungen und Wasserstoffbrücken brechen.', 'Essig ist heiß.', 'Essig spaltet Peptidbindungen sofort.'], x: 'Das nutzt man bei Quark und Käse: Milchproteine gerinnen.' },
], (w, ready) => {
  const kl = klM();
  const S = [['Molkenprotein (Referenz)', '#7b2cbf', 'tief violett', '85 %'], ['MegaMuscle 90', '#b8a1d9', 'nur schwach violett', '88 %'], ['Aminosäure-Mix', '#4cc9f0', 'hellblau – negativ', '95 %'], ['Wasser', '#4cc9f0', 'hellblau – negativ', '0 %']];
  const done = new Set(); let nTest = false, egg = 0;
  const c = cv(w, 560, 180), n = note(w);
  const r = el(w, 'div', 'labRow2'); el(r, 'b', null, 'Biuret in:');
  S.forEach(([nm, , res], i) => btn(r, nm, () => { done.add(i); if (done.size === 4) tick('t'); say(n, `${nm}: ${res}`, i === 0); draw(); }, 'chip'));
  if (!kl) { const r2 = el(w, 'div', 'labRow2'); btn(r2, '⚗ Stickstoff-Messung (alle Proben)', () => { nTest = true; tick('n'); say(n, 'Stickstoff-Messung: alle Pulver über 85 % „Protein“ – sieht gut aus …', true); draw(); }, 'chip'); }
  askM(w, n, 'MegaMuscle 90 …', [['… enthält viel weniger echtes Eiweiß als angegeben', true, 'Die Biuret-Färbung ist viel schwächer als bei der Referenz.'], ['… ist besser als die Referenz', false, 'Vergleiche die Farben.'], ['… enthält gar kein Eiweiß', false, 'Etwas violett ist es schon.']], () => { if (done.size < 4) return (say(n, 'Teste zuerst alle vier Proben.', false), false); tick('v'); });
  const r3 = el(w, 'div', 'labRow2'); el(r3, 'b', null, 'Eiklar:');
  btn(r3, '🔥 erhitzen', () => { egg = 1; tick('d'); say(n, 'Das Eiklar wird weiß und fest – denaturiert.', true); draw(); }, 'chip');
  if (!kl) btn(r3, '🍶 Essig zugeben', () => { egg = 2; tick('e'); say(n, 'Auch Säure lässt das Eiklar gerinnen.', true); draw(); }, 'chip');
  const CH = [['t', 'Alle vier Proben mit Biuret testen'], ['v', 'MegaMuscle beurteilen'], ['d', 'Eiklar durch Hitze denaturieren']];
  if (!kl) CH.splice(1, 0, ['n', 'Die Stickstoff-Messung vergleichen']), CH.push(['e', 'Eiklar durch Säure denaturieren']);
  const tick = checks(w, n, CH, '✔ MegaMuscle ist entlarvt.', ready);
  const draw = () => {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 180);
    S.forEach(([nm, col, , np], i) => { tube(c, 30 + i * 70, 20, done.has(i) ? col : '#bde0fe', ['Referenz', 'Mega', 'Amino', 'Wasser'][i]); if (nTest) { c.fillStyle = '#ffd23f'; c.font = '10px system-ui'; c.fillText('N: ' + np, 24 + i * 70, 128); } });
    c.fillStyle = '#adb5bd'; c.beginPath(); c.ellipse(450, 110, 80, 18, 0, 0, 7); c.fill();
    c.fillStyle = egg ? '#f8f9fa' : 'rgba(240,240,200,.35)'; c.beginPath(); c.ellipse(450, 100, 55, 16, 0, 0, 7); c.fill(); c.fillStyle = '#fb8500'; c.beginPath(); c.arc(450, 96, 12, 0, 7); c.fill();
    c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText(egg === 2 ? 'Eiklar + Essig' : egg ? 'Eiklar erhitzt' : 'Eiklar roh', 410, 150);
  };
  draw();
});

const lab_yeast = L('🍞 Backstube: Was frisst die Hefe?', 'Vier Kolben mit Hefe, Wasser und je einem Zusatz – oben ein Luftballon. Wähle die Temperatur und starte. Je mehr Gas, desto dicker der Ballon.', () => klM() ? [
  { q: 'Warum blieb der Ballon bei 80 °C schlaff?', o: ['*Die Hefe ist bei dieser Hitze abgestorben.', 'Weil es zu kalt war.', 'Weil Zucker fehlte.'], x: 'Hefe sind lebende Pilze – zu heißes Wasser tötet sie.' },
  { q: 'Woran hat Hanne gemerkt, dass ihr Zucker vertauscht wurde?', o: ['*Mit Süßstoff bildet die Hefe kein Gas – genau wie im Versuch.', 'Der Zucker war blau.', 'Am Geruch.'], x: 'Süß schmecken heißt nicht, dass Hefe es verwerten kann.' },
] : [
  { q: 'Warum gärt Haushaltszucker etwas langsamer an als Traubenzucker?', o: ['*Saccharose muss erst durch das Enzym Invertase in Glucose und Fructose gespalten werden.', 'Haushaltszucker ist giftig für Hefe.', 'Er gärt schneller.'], x: 'Milchzucker kann Bäckerhefe gar nicht spalten – ihr fehlt das Enzym.' },
  { q: 'Wie viel ATP gewinnt die Hefe bei der alkoholischen Gärung pro Glucose?', o: ['*netto 2 ATP – nur aus der Glykolyse', '38 ATP', '0 ATP'], x: 'Darum verbraucht Hefe ohne Sauerstoff sehr viel Zucker.' },
], (w, ready) => {
  const kl = klM();
  const F = kl ? [['Traubenzucker', 1], ['Haushaltszucker', 0.8], ['Süßstoff', 0], ['nur Wasser', 0]] : [['Traubenzucker', 1], ['Haushaltszucker', 0.8], ['Milchzucker', 0], ['Süßstoff', 0], ['nur Wasser', 0]];
  let temp = 35, run = false, time = 0, raf = 0; const vol = F.map(() => 0); const runs = new Set(); const tk = clock();
  const c = cv(w, 560, 200), n = note(w);
  chipRow(w, 'Temperatur:', [['5 °C', 5], ['35 °C', 35], ['80 °C', 80]], (v) => { temp = v; }, 1);
  const r = el(w, 'div', 'labRow2');
  btn(r, '▶ Versuch starten (1 Stunde)', () => { vol.fill(0); time = 0; run = true; runs.add(temp); if (runs.has(35)) tick('r'); if (runs.has(80) || runs.has(5)) tick('x'); say(n, `Versuch läuft bei ${temp} °C …`, true); }, 'chip main');
  askM(w, n, 'Was hat der Saboteur in Hannes Lager getauscht?', [['Zucker gegen Süßstoff', true, 'Süßstoff kann die Hefe nicht vergären – kein Gas, kein lockerer Teig.'], ['Zucker gegen Traubenzucker', false, 'Damit wäre der Teig noch besser aufgegangen.'], ['Wasser gegen Milch', false, 'Daran liegt es nicht.']], () => { if (!runs.has(35)) return (say(n, 'Mach zuerst den Versuch bei 35 °C.', false), false); tick('s'); });
  if (!kl) askM(w, n, 'Was regeneriert die Gärung?', [['NAD⁺', true, 'Ohne NAD⁺ stünde die Glykolyse still.'], ['Sauerstoff', false, 'Gärung läuft ohne Sauerstoff.'], ['Glucose', false, 'Glucose wird verbraucht, nicht regeneriert.']], () => tick('g'));
  const CH = [['r', 'Versuch bei 35 °C durchführen'], ['x', 'Eine andere Temperatur testen'], ['s', 'Die Sabotage erklären']]; if (!kl) CH.push(['g', 'Die Aufgabe der Gärung benennen']);
  const tick = checks(w, n, CH, '✔ Sabotage bewiesen.', ready);
  const frame = () => {
    const dt = tk(); if (run) { time += dt; const k = temp === 35 ? 1 : temp === 5 ? 0.15 : 0; F.forEach(([, rate], i) => { vol[i] = Math.min(1, vol[i] + dt * 0.25 * rate * k); }); if (time > 4.5) { run = false; say(n, `Nach einer Stunde bei ${temp} °C: ${temp === 80 ? 'kein Ballon hat sich gefüllt – die Hefe ist tot.' : temp === 5 ? 'kaum Gas – zu kalt, die Hefe arbeitet sehr langsam.' : 'Traubenzucker und Haushaltszucker liefern Gas, die anderen nicht.'}`, temp === 35); } }
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    const dx = 540 / F.length;
    F.forEach(([nm], i) => { const x = 20 + i * dx + dx / 2 - 20; c.fillStyle = 'rgba(244,211,94,.35)'; c.beginPath(); c.moveTo(x, 150); c.lineTo(x + 40, 150); c.lineTo(x + 28, 110); c.lineTo(x + 28, 92); c.lineTo(x + 12, 92); c.lineTo(x + 12, 110); c.closePath(); c.fill(); c.strokeStyle = '#adb5bd'; c.stroke();
      const rr = 6 + vol[i] * 28; c.fillStyle = '#e63946'; c.beginPath(); c.ellipse(x + 20, 88 - rr, rr * 0.85, rr, 0, 0, 7); c.fill();
      c.fillStyle = '#ddd'; c.font = '10px system-ui'; c.textAlign = 'center'; c.fillText(nm, x + 20, 170); c.textAlign = 'left'; });
    c.fillStyle = '#9ab'; c.fillText(`${temp} °C · ${Math.round(Math.min(time, 4.5) / 4.5 * 60)} min`, 20, 190);
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

// =============== DRUCK & FLIEGEN ===============
const klD = () => K.isKlein('druck');
const askD = (w, n, label, arr, okFn) => { const r = el(w, 'div', 'labRow2'); el(r, 'b', null, label); arr.forEach(([t, ok, msg]) => btn(r, t, () => { if (ok) { if (okFn() !== false) say(n, '✔ ' + msg, true); } else say(n, '✘ ' + msg, false); }, 'chip')); return r; };
const bar2 = (c, x, y, wd, val, max, col, lab) => { c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x, y, wd, 16); c.fillStyle = col; c.fillRect(x, y, Math.min(1, val / max) * wd, 16); c.fillStyle = '#fff'; c.font = '11px system-ui'; c.fillText(lab, x, y - 4); };

const lab_suction = L('🪟 Physik-Labor: Hält der Saugnapf?', 'Der Kletterer wiegt mit Ausrüstung 80 kg – das sind 800 N. Stelle Größe, Dichtigkeit und Zahl der Saugnäpfe ein und prüfe, ob er an der Scheibe hängen bleibt.', () => klD() ? [
  { q: 'Warum hilft ein größerer Saugnapf?', o: ['*Auf eine größere Fläche drückt die Luft mit mehr Kraft.', 'Er ist schwerer.', 'Er ist klebriger.'], x: 'Kraft = Druck · Fläche.' },
  { q: 'Warum hält ein undichter Saugnapf kaum?', o: ['*Luft strömt nach – innen und außen ist fast der gleiche Druck.', 'Weil er zu leicht ist.', 'Weil er nass ist.'], x: 'Nur der Druckunterschied drückt den Napf an.' },
] : [
  { q: 'Auf der Zugspitze ist der Luftdruck nur 0,7 bar. Was passiert mit der Haltekraft eines gut angedrückten Saugnapfs (innen 0,2 bar)?', o: ['*Sie sinkt von 0,8 bar auf 0,5 bar Druckdifferenz – um mehr als ein Drittel.', 'Sie steigt.', 'Sie bleibt gleich.'], x: 'Die Haltekraft hängt vom Unterschied zwischen außen und innen ab.' },
  { q: 'Warum hält ein Saugnapf an rauem Putz nicht?', o: ['*Durch die Unebenheiten strömt Luft nach, der Druckunterschied verschwindet.', 'Putz stößt Gummi ab.', 'Putz ist zu schwer.'], x: 'Darum hat der Juwelier eine raue Folie auf die Scheiben geklebt.' },
], (w, ready) => {
  const kl = klD();
  let dia = 10, pin = 0.5, num = 1, out = 1.0; const seen = new Set();
  const c = cv(w, 560, 190), n = note(w);
  const F = () => Math.max(0, out - pin) * 1e5 * Math.PI * (dia / 200) ** 2 * num;
  chipRow(w, 'Durchmesser:', [['5 cm', 5], ['10 cm', 10], ['15 cm', 15]], (v) => { dia = v; draw(); }, 1);
  chipRow(w, kl ? 'Angedrückt:' : 'Druck unter dem Napf:', kl ? [['sehr gut', 0.2], ['halb', 0.5], ['undicht', 0.95]] : [['0,2 bar', 0.2], ['0,4 bar', 0.4], ['0,5 bar', 0.5], ['0,95 bar (undicht)', 0.95]], (v) => { pin = v; draw(); }, kl ? 1 : 2);
  chipRow(w, 'Anzahl Saugnäpfe:', [['1', 1], ['2', 2], ['4', 4]], (v) => { num = v; draw(); }, 0);
  if (!kl) chipRow(w, 'Ort:', [['Meereshöhe (1,0 bar)', 1.0], ['Zugspitze (0,7 bar)', 0.7]], (v) => { out = v; if (v < 1) tick('z'); draw(); }, 0);
  const r = el(w, 'div', 'labRow2');
  btn(r, '🧗 Kletterer anhängen', () => { const f = F(); const ok = f >= 800; seen.add(ok); if (ok) tick('h'); else tick('f');
    say(n, `Haltekraft ${Math.round(f)} N ${ok ? '≥' : '<'} 800 N – ${ok ? 'er hält!' : 'er rutscht ab!'}`, ok); draw(true, ok); }, 'chip main');
  if (!kl) askD(w, n, 'Ein Napf, 10 cm, innen 0,4 bar, außen 1,0 bar – Haltekraft?', [['≈ 470 N', true, 'A = π · (0,05 m)² ≈ 0,0079 m²; F = 60 000 Pa · 0,0079 m² ≈ 470 N.'], ['≈ 4700 N', false, 'Rechne die Fläche in m² um.'], ['≈ 60 N', false, '0,6 bar sind 60 000 Pa.']], () => tick('c'));
  const CH = [['h', 'Eine Einstellung finden, bei der er hält'], ['f', 'Eine Einstellung finden, bei der er abrutscht']];
  if (!kl) CH.push(['c', 'Die Haltekraft eines Napfs berechnen'], ['z', 'Den Versuch auf der Zugspitze wiederholen']);
  const tick = checks(w, n, CH, '✔ Das Geheimnis des Kletterers ist gelüftet.', ready);
  function draw(hang, ok) {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 190);
    c.fillStyle = 'rgba(144,224,239,.25)'; c.fillRect(30, 10, 200, 170); c.strokeStyle = '#90e0ef'; c.strokeRect(30, 10, 200, 170);
    for (let i = 0; i < num; i++) { const x = 70 + (i % 2) * 90, y = 50 + Math.floor(i / 2) * 70, rr = dia * 1.6; c.fillStyle = pin > 0.9 ? '#e76f51' : '#ff006e'; c.beginPath(); c.ellipse(x, y, rr, rr * 0.5, 0, 0, 7); c.fill(); }
    if (hang) { const y0 = ok ? 90 : 150; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(130, y0 - 30, 9, 0, 7); c.moveTo(130, y0 - 21); c.lineTo(130, y0 + 10); c.moveTo(110, y0 - 40); c.lineTo(130, y0 - 10); c.lineTo(150, y0 - 40); c.moveTo(130, y0 + 10); c.lineTo(115, y0 + 30); c.moveTo(130, y0 + 10); c.lineTo(145, y0 + 30); c.stroke(); c.lineWidth = 1; }
    const f = F(); bar2(c, 270, 60, 260, f, 2500, f >= 800 ? '#52b788' : '#e63946', `Haltekraft: ${Math.round(f)} N`); bar2(c, 270, 120, 260, 800, 2500, '#ffd23f', 'Gewichtskraft Kletterer: 800 N');
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText(`Druckdifferenz ${de(Math.max(0, out - pin), 2)} bar · Fläche je Napf ${de(Math.PI * (dia / 2) ** 2, 0)} cm²`, 270, 170);
  }
  draw();
});

const lab_hydraulic = L('🚗 Polizeitechnik: Presse und Tauchtiefe', 'Baue eine hydraulische Presse, die ein Auto zusammendrücken kann (dafür braucht man etwa 50 000 N). Danach schickst du einen Taucher in die Tiefe.', () => klD() ? [
  { q: 'Was passierte mit dem Weg am kleinen Kolben, als du den großen Kolben größer gemacht hast?', o: ['*Er wurde viel länger – man muss öfter pumpen.', 'Er wurde kürzer.', 'Er blieb gleich.'], x: 'Kraft gewinnt man nur, wenn man Weg verliert.' },
  { q: 'Wie groß war der Druck in 30 m Wassertiefe?', o: ['*etwa 4 bar', 'etwa 1 bar', 'etwa 30 bar'], 'x': '1 bar Luft plus 3 bar Wasser.' },
] : [
  { q: 'Kleiner Kolben 2 cm², großer 1000 cm². Um die Platte 10 cm zu bewegen, wie weit muss der kleine Kolben insgesamt gedrückt werden?', o: ['*50 m (in vielen Pumpstößen)', '10 cm', '50 cm'], x: 's₁ = s₂ · A₂ : A₁ = 10 cm · 500.' },
  { q: 'Warum funktioniert Hydraulik mit Öl, aber schlecht mit Luft?', o: ['*Flüssigkeiten sind kaum komprimierbar – Luft würde sich zusammendrücken, statt die Kraft weiterzugeben.', 'Öl ist schwerer.', 'Luft ist zu warm.'], x: 'Luft in der Bremsleitung ist gefährlich: Das Pedal wird „weich“.' },
], (w, ready) => {
  const kl = klD();
  let a1 = 5, a2 = 500, f1 = 200, depth = 0, press = 0, raf = 0; const tk = clock(); const dived = new Set();
  const c = cv(w, 560, 200), n = note(w);
  const F2 = () => f1 * a2 / a1;
  chipRow(w, 'Kleiner Kolben:', [['2 cm²', 2], ['5 cm²', 5], ['10 cm²', 10]], (v) => { a1 = v; press = 0; }, 1);
  chipRow(w, 'Großer Kolben:', [['100 cm²', 100], ['500 cm²', 500], ['1000 cm²', 1000]], (v) => { a2 = v; press = 0; }, 1);
  chipRow(w, 'Kraft am Pumpenhebel:', [['100 N', 100], ['200 N', 200]], (v) => { f1 = v; press = 0; }, 1);
  const r = el(w, 'div', 'labRow2');
  btn(r, '⬇ Pressen', () => { press = 0.001; const f = F2(); if (f >= 50000) { tick('p'); say(n, `F₂ = ${Math.round(f).toLocaleString('de-DE')} N – das Auto wird zusammengedrückt! Weg am kleinen Kolben für 10 cm: ${de(10 * a2 / a1 / 100, 1)} m.`, true); } else say(n, `F₂ = ${Math.round(f).toLocaleString('de-DE')} N – zu wenig, das Auto hält stand.`, false); }, 'chip main');
  chipRow(w, 'Taucher auf:', [['0 m', 0], ['10 m', 10], ['30 m', 30]], (v) => { depth = v; dived.add(v); if (dived.has(30)) tick('t'); say(n, `In ${v} m Tiefe: ${de(1 + v / 10, 0)} bar`, true); }, 0);
  if (!kl) askD(w, n, '5 cm², 500 cm², 200 N – Kraft am großen Kolben?', [['20 000 N', true, '200 N · 500 : 5.'], ['2000 N', false, 'Das Flächenverhältnis ist 100.'], ['200 N', false, 'Dann gäbe es keine Verstärkung.']], () => tick('r'));
  const CH = [['p', 'Eine Presse bauen, die das Auto zusammendrückt'], ['t', 'Den Taucher auf 30 m schicken']]; if (!kl) CH.push(['r', 'Die Kraft am großen Kolben berechnen']);
  const tick = checks(w, n, CH, '✔ Die Physik der Presse ist geklärt.', ready);
  const frame = () => {
    const dt = tk(); const strong = F2() >= 50000; if (press > 0 && press < 1) press = Math.min(strong ? 1 : 0.15, press + dt * 0.6);
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    const w1 = 6 + Math.sqrt(a1) * 3, w2 = 30 + Math.sqrt(a2) * 3;
    c.fillStyle = '#e9c46a'; c.fillRect(30, 150, 280, 20); c.fillRect(60 - w1 / 2, 60, w1, 100); c.fillRect(210 - w2 / 2, 110, w2, 50);
    c.fillStyle = '#adb5bd'; c.fillRect(60 - w1 / 2 - 2, 60 + press * 70, w1 + 4, 8); c.fillRect(210 - w2 / 2, 104, w2, 8);
    const squash = strong ? press : press * 0.2; const ch = 40 * (1 - 0.6 * squash);
    c.fillStyle = '#e63946'; c.fillRect(170, 104 - ch, 80, ch); c.fillStyle = '#495057'; c.fillRect(150, 20, 120, 12); c.fillRect(205, 32, 10, Math.max(0, 104 - ch - 32));
    c.fillStyle = '#fff'; c.font = '11px system-ui'; c.fillText(`F₁ = ${f1} N`, 30, 50); c.fillText(`F₂ = ${Math.round(F2()).toLocaleString('de-DE')} N`, 160, 190);
    c.fillStyle = '#0077b6'; c.fillRect(360, 20, 180, 170); const dy = 30 + depth * 4.5; c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(450, dy, 7, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.fillText(`${depth} m · ${de(1 + depth / 10, 0)} bar`, 464, dy + 4); c.fillText('Meer', 366, 34);
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_fall = L('🪂 Zollfahndung: Wie fallen die Pakete?', 'Ein Paket (20 kg) fällt aus 200 m Höhe. Vergleiche: mit Fallschirm, ohne Fallschirm – und ohne Luft. Der Graph zeigt die Geschwindigkeit.', () => klD() ? [
  { q: 'Warum wurde das Paket ohne Schirm irgendwann nicht mehr schneller?', o: ['*Der Luftwiderstand wurde so groß wie die Gewichtskraft.', 'Weil es leichter wurde.', 'Weil die Erde aufhörte zu ziehen.'], x: 'Dann sind die Kräfte im Gleichgewicht – die Geschwindigkeit bleibt gleich.' },
  { q: 'Warum gehen die Pakete mit Schirm heil?', o: ['*Sie landen mit nur etwa 5 m/s – so schnell wie beim Sprung von einer Mauer.', 'Weil sie weich sind.', 'Weil der Schirm sie trägt wie ein Ballon.'], x: 'Der große Schirm hat einen riesigen Luftwiderstand.' },
] : [
  { q: 'Woran erkennt man im v-t-Diagramm die Endgeschwindigkeit?', o: ['*Die Kurve wird waagerecht – die Beschleunigung ist null.', 'Die Kurve steigt immer steiler.', 'Die Kurve fällt auf null.'], x: 'Steigung im v-t-Diagramm = Beschleunigung.' },
  { q: 'Im Vakuum war die Kurve eine Gerade. Warum?', o: ['*Ohne Luftwiderstand bleibt die Beschleunigung konstant g.', 'Weil das Paket schwerer war.', 'Zufall.'], x: 'v = g · t ist eine Gerade durch den Ursprung.' },
], (w, ready) => {
  const kl = klD();
  const MODES = kl ? [['mit Fallschirm', 0.4], ['ohne Fallschirm', 0.004]] : [['mit Fallschirm', 0.4], ['ohne Fallschirm', 0.004], ['ohne Luft (Vakuum)', 0]];
  let mode = 0, run = false, t = 0, h = 200, v = 0, raf = 0; const tk = clock(); const curves = []; let cur = null; const done = new Set();
  const c = cv(w, 560, 210), n = note(w);
  chipRow(w, 'Versuch:', MODES.map(([nm], i) => [nm, i]), (vv) => { mode = vv; }, 0);
  const r = el(w, 'div', 'labRow2');
  btn(r, '▶ Paket abwerfen', () => { if (run) return; run = true; t = 0; h = 200; v = 0; cur = { m: mode, pts: [[0, 0]] }; curves.push(cur); say(n, `${MODES[mode][0]}: Paket fällt …`, true); }, 'chip main');
  askD(w, n, kl ? 'Warum fällt das Paket ohne Schirm nicht immer schneller?' : 'Endgeschwindigkeit ist erreicht, wenn …', kl
    ? [['Die Luft bremst irgendwann so stark, wie die Erde zieht', true, 'Kräftegleichgewicht.'], ['Das Paket wird leichter', false, 'Die Masse bleibt gleich.'], ['Die Schwerkraft hört auf', false, 'Sie wirkt die ganze Zeit.']]
    : [['F_L = F_G', true, 'Dann ist die resultierende Kraft null, a = 0.'], ['F_L = 0', false, 'Das ist am Anfang so.'], ['v = g', false, 'Einheiten passen nicht zusammen.']], () => { if (!done.has(1)) return (say(n, 'Wirf zuerst ein Paket ohne Fallschirm ab.', false), false); tick('e'); });
  const CH = [['m', 'Paket mit Fallschirm abwerfen'], ['o', 'Paket ohne Fallschirm abwerfen']]; if (!kl) CH.push(['v', 'Paket im Vakuum fallen lassen']); CH.push(['e', 'Die Endgeschwindigkeit erklären']);
  const tick = checks(w, n, CH, '✔ Fallversuch ausgewertet.', ready);
  const frame = () => {
    const dt = tk() * 8;
    if (run) { const k = MODES[cur.m][1]; for (let i = 0; i < 10; i++) { const d = dt / 10; v += (10 - k * v * v) * d; h -= v * d; t += d; if (h <= 0) break; }
      cur.pts.push([t, v]); if (h <= 0) { run = false; h = 0; done.add(cur.m); tick(['m', 'o', 'v'][cur.m]); say(n, `Aufprall nach ${de(t, 1)} s mit ${de(v, 1)} m/s (${Math.round(v * 3.6)} km/h).`, cur.m === 0); } }
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 210);
    c.fillStyle = '#2b2d42'; c.fillRect(20, 10, 70, 190); c.fillStyle = '#52b788'; c.fillRect(20, 196, 70, 4);
    const py = 196 - h / 200 * 180; c.fillStyle = '#c9a46a'; c.fillRect(48, py - 12, 14, 12);
    if (cur && cur.m === 0 && (run || h > 0 || h === 0)) { c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(48, py - 12); c.lineTo(40, py - 34); c.moveTo(62, py - 12); c.lineTo(70, py - 34); c.stroke(); c.fillStyle = '#ff006e'; c.beginPath(); c.arc(55, py - 34, 18, Math.PI, 0); c.fill(); }
    const X = (tt) => 130 + tt * 9, Y = (vv) => 190 - vv * 2.5;
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(130, 20); c.lineTo(130, 190); c.lineTo(550, 190); c.stroke();
    c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText('v in m/s', 134, 18); c.fillText('t in s →', 505, 204); [20, 40, 60].forEach((vv) => c.fillText(vv, 112, Y(vv) + 3)); [10, 20, 30, 40].forEach((tt) => c.fillText(tt, X(tt) - 4, 202));
    const COL = ['#ff006e', '#ffd23f', '#4cc9f0'];
    curves.forEach((cv_) => { c.strokeStyle = COL[cv_.m]; c.lineWidth = 2; c.beginPath(); cv_.pts.forEach(([tt, vv], i) => { const x = Math.min(550, X(tt)), y = Math.max(20, Y(vv)); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); c.lineWidth = 1; });
    MODES.forEach(([nm], i) => { c.fillStyle = COL[i]; c.fillText('● ' + nm, 400, 30 + i * 14); });
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_wing = L('✈️ Flugsimulator: Wann trägt der Flügel?', 'Stelle Anstellwinkel und Geschwindigkeit ein. Der Auftrieb muss mindestens so groß sein wie die Gewichtskraft – sonst bleibt das Flugzeug am Boden.', () => klD() ? [
  { q: 'Was passierte bei 20° Anstellwinkel?', o: ['*Die Luft riss vom Flügel ab – der Auftrieb brach ein.', 'Das Flugzeug stieg besonders gut.', 'Nichts.'], x: 'Darum dürfen Piloten die Nase nicht zu steil hochziehen.' },
  { q: 'Warum braucht ein Flugzeug eine lange Startbahn?', o: ['*Es muss erst schnell genug werden, damit der Auftrieb reicht.', 'Damit die Passagiere einsteigen können.', 'Weil es rückwärts startet.'], x: 'Langsam reicht der Auftrieb nicht.' },
] : [
  { q: 'Bei 100 km/h reichte selbst der beste Winkel nicht. Warum klappt es bei 200 km/h mit 10°?', o: ['*Doppelte Geschwindigkeit ergibt etwa vierfachen Auftrieb (∝ v²).', 'Weil das Flugzeug leichter wird.', 'Weil der Winkel egal ist.'], x: 'Darum ist die Abhebegeschwindigkeit so wichtig.' },
  { q: 'Warum zieht ein Pilot vor dem Strömungsabriss die Nase nicht weiter hoch, sondern drückt sie herunter?', o: ['*Kleinerer Anstellwinkel lässt die Strömung wieder anliegen – der Auftrieb kehrt zurück.', 'Um schneller zu sinken.', 'Damit die Triebwerke kühlen.'], x: 'Gegen den Reflex: Bei Strömungsabriss Nase runter.' },
], (w, ready) => {
  const kl = klD();
  let ang = 5, sp = 200, raf = 0, y = 0; const tk = clock(); let tt = 0;
  const cL = (a) => (a <= 15 ? 0.2 + 0.1 * a : 0.6);
  const lift = () => cL(ang) * (sp / 100) ** 2 * 0.25;
  const c = cv(w, 560, 200), n = note(w);
  chipRow(w, 'Anstellwinkel:', [['0°', 0], ['5°', 5], ['10°', 10], ['15°', 15], ['20°', 20]], (v) => { ang = v; check(); }, 1);
  chipRow(w, 'Geschwindigkeit:', kl ? [['langsam', 100], ['mittel', 200], ['schnell', 300]] : [['100 km/h', 100], ['200 km/h', 200], ['300 km/h', 300]], (v) => { sp = v; check(); }, 1);
  function check() { const L_ = lift(); if (ang > 15) { tick('s'); say(n, '⚠ Strömungsabriss! Die Luft löst sich vom Flügel – der Auftrieb bricht ein.', false); }
    else if (L_ >= 1) { tick('a'); say(n, `Auftrieb ${de(L_, 2)} × Gewicht – das Flugzeug hebt ab!`, true); } else say(n, `Auftrieb nur ${de(L_, 2)} × Gewicht – zu wenig.`, false); }
  if (!kl) askD(w, n, 'Doppelte Geschwindigkeit, gleicher Winkel – Auftrieb?', [['etwa 4-mal so groß', true, 'Auftrieb ∝ v².'], ['doppelt so groß', false, 'Probier 100 → 200 km/h im Simulator.'], ['gleich', false, 'Mehr Luft strömt schneller um den Flügel.']], () => tick('v'));
  const CH = [['a', 'Das Flugzeug abheben lassen'], ['s', 'Einen Strömungsabriss erzeugen']]; if (!kl) CH.push(['v', 'Die Abhängigkeit von der Geschwindigkeit benennen']);
  const tick = checks(w, n, CH, '✔ Du verstehst, wie Flügel tragen.', ready);
  const frame = () => {
    const dt = tk(); tt += dt * sp / 100; const L_ = lift(); const ty = ang > 15 ? -10 : L_ >= 1 ? 40 : 0; y += (ty - y) * Math.min(1, dt * 1.5);
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    const cx = 230, cy = 110 - y, a = ang * Math.PI / 180;   // Luft strömt von links: Vorderkante links hoch = Nase hoch
    c.strokeStyle = 'rgba(144,224,239,.6)';
    for (let k = -3; k <= 3; k++) { c.beginPath(); for (let x = 20; x <= 450; x += 10) { let yy = cy + k * 16; const rel = x - cx;
      if (rel > -60) { const bend = ang > 15 && k <= 0 && rel > 0 ? Math.sin((x + tt * 60) / 9) * 8 : (Math.min(rel + 60, 200) / 200) * ang * 1.6 * (k <= 0 ? 1 : 0.7); yy += bend; }
      x === 20 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
    c.save(); c.translate(cx, cy); c.rotate(a); c.fillStyle = '#e9edc9'; c.beginPath(); c.moveTo(-60, 0); c.bezierCurveTo(-50, -18, 20, -14, 60, 0); c.bezierCurveTo(20, 4, -50, 6, -60, 0); c.fill(); c.restore();
    c.strokeStyle = '#52b788'; c.lineWidth = 4; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy - Math.min(80, 50 * L_)); c.stroke();
    c.strokeStyle = '#e63946'; c.beginPath(); c.moveTo(cx + 8, cy); c.lineTo(cx + 8, cy + 50); c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#52b788'; c.font = '11px system-ui'; c.fillText('Auftrieb', cx - 58, cy - 40); c.fillStyle = '#e63946'; c.fillText('Gewicht', cx + 14, cy + 45);
    c.fillStyle = '#fff'; c.fillText(`Anstellwinkel ${ang}° · ${kl ? ({ 100: 'langsam', 200: 'mittel', 300: 'schnell' })[sp] : sp + ' km/h'}`, 20, 20);
    bar2(c, 460, 50, 90, L_, 2, L_ >= 1 && ang <= 15 ? '#52b788' : '#e63946', 'Auftrieb/Gewicht'); c.fillStyle = '#fff'; c.fillRect(460 + 45, 46, 2, 24);
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

// =============== WETTER, ERDE & WELTALL ===============
const klE = () => K.isKlein('erde');
const askE = (w, n, label, arr, okFn) => { const r = el(w, 'div', 'labRow2'); el(r, 'b', null, label); arr.forEach(([t, ok, msg]) => btn(r, t, () => { if (ok) { if (okFn() !== false) say(n, '✔ ' + msg, true); } else say(n, '✘ ' + msg, false); }, 'chip')); return r; };

const lab_season = L('🌍 Planetarium: Warum ist im Juli nicht überall Sommer?', 'Wähle einen Monat. Links siehst du die Erde auf ihrer Bahn um die Sonne (Achse immer gleich geneigt), rechts, wie hoch die Mittagssonne in Nice City und in Sydney steht.', () => klE() ? [
  { q: 'In welchem Monat sollte man für Badeurlaub nach Sydney fahren?', o: ['*Im Dezember oder Januar', 'Im Juli', 'Es ist dort immer gleich warm'], x: 'Dann ist die Südhalbkugel der Sonne zugeneigt.' },
  { q: 'Warum ist es im Winter kälter?', o: ['*Die Sonne steht tiefer, ihre Strahlen treffen flacher auf, und die Tage sind kürzer.', 'Weil die Erde weiter weg ist.', 'Weil die Sonne kleiner wird.'], x: 'Flache Strahlen verteilen sich auf eine größere Fläche.' },
] : [
  { q: 'Wie hoch steht die Mittagssonne am 21. Juni am nördlichen Wendekreis (23,4° N)?', o: ['*Genau senkrecht (90°)', '66,6°', '45°'], x: 'Mittagshöhe = 90° − |Breite − Deklination| = 90° − 0°.' },
  { q: 'Warum ist der Abstand zur Sonne nicht die Ursache der Jahreszeiten?', o: ['*Er ändert sich nur um gut 3 %, und die Erde ist im Nordwinter sogar am nächsten an der Sonne.', 'Weil der Abstand gleich bleibt.', 'Doch, er ist die Ursache.'], x: 'Außerdem hätten dann beide Halbkugeln gleichzeitig Sommer.' },
], (w, ready) => {
  const kl = klE();
  const MON = [['März', 0, 0], ['Juni', 1, 23.4], ['September', 2, 0], ['Dezember', 3, -23.4]];
  let mi = 1; const seen = new Set();
  const c = cv(w, 560, 210), n = note(w);
  chipRow(w, 'Monat:', MON.map(([nm], i) => [nm, i]), (v) => { mi = v; seen.add(v); if (seen.has(1)) tick('j'); if (seen.has(3)) tick('d'); const [nm, , de_] = MON[v];
    const hN = 90 - Math.abs(26 - de_), hS = 90 - Math.abs(-34 - de_); say(n, `${nm}: Mittagssonne Nice City ${Math.round(hN)}°, Sydney ${Math.round(hS)}° – ${hS > hN + 10 ? 'Sommer in Sydney!' : hN > hS + 10 ? 'Sommer in Nice City, Winter in Sydney' : 'Frühling/Herbst'}`, true); draw(); }, 1);
  askE(w, n, kl ? 'Warum ist im Juli in Sydney Winter?' : 'Ursache der Jahreszeiten:', kl
    ? [['Die Erdachse ist schräg', true, 'Im Juli ist der Süden von der Sonne weggeneigt.'], ['Australien ist weiter weg von der Sonne', false, 'Alle Orte haben praktisch denselben Abstand.'], ['Dort scheint die Sonne nicht', false, 'Sie scheint – nur flach.']]
    : [['Achsneigung → Einfallswinkel und Tageslänge', true, 'Genau.'], ['Abstand Erde–Sonne', false, 'Im Januar ist die Erde sogar am nächsten.'], ['Schwankende Sonnenleistung', false, 'Die ändert sich kaum.']], () => { if (seen.size < 2) return (say(n, 'Schau dir zuerst mindestens Juni und Dezember an.', false), false); tick('w'); });
  const tick = checks(w, n, [['j', 'Den Juni ansehen'], ['d', 'Den Dezember ansehen'], ['w', 'Die Ursache der Jahreszeiten benennen']], '✔ Reisebüro widerlegt.', ready);
  function draw() {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 210);
    const sx = 140, sy = 105; c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(sx, sy, 18, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(sx, sy, 110, 70, 0, 0, 7); c.stroke();
    const P = [[sx, sy - 70], [sx - 110, sy], [sx, sy + 70], [sx + 110, sy]]; // März oben, Juni links, Sept unten, Dez rechts
    P.forEach(([x, y], i) => { const on = i === mi; c.fillStyle = on ? '#4cc9f0' : 'rgba(76,201,240,.35)'; c.beginPath(); c.arc(x, y, on ? 13 : 8, 0, 7); c.fill();
      c.strokeStyle = on ? '#fff' : 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(x + 6, y - 15); c.lineTo(x - 6, y + 15); c.stroke();   // Achse: Nordende zeigt immer nach rechts oben
      c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText(MON[i][0], x - 18, y + (i === 0 ? -18 : 28)); });
    c.fillStyle = '#9ab'; c.fillText('Achse zeigt immer gleich', 10, 14);
    const de_ = MON[mi][2];
    [['Nice City (26° N)', 26, 320], ['Sydney (34° S)', -34, 450]].forEach(([nm, lat, x0]) => { const h = 90 - Math.abs(lat - de_);
      c.fillStyle = '#52b788'; c.fillRect(x0 - 50, 170, 100, 4); c.strokeStyle = '#ffd23f'; c.lineWidth = 3; const a = h * Math.PI / 180;
      c.beginPath(); c.moveTo(x0, 170); c.lineTo(x0 - Math.cos(a) * 90, 170 - Math.sin(a) * 90); c.stroke(); c.lineWidth = 1;
      c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x0 - Math.cos(a) * 90, 170 - Math.sin(a) * 90, 8, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.font = '11px system-ui'; c.fillText(nm, x0 - 45, 192); c.fillText(`${Math.round(h)}°`, x0 - 10, 160); });
    c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText('Höhe der Mittagssonne', 330, 18);
  }
  draw();
});

const lab_climate = L('🌦️ Wetteramt: Klimadiagramme gegen Fake-Daten', 'Links das echte Klimadiagramm von Nice City (Mittel über 30 Jahre), rechts eines aus Deutschland. Prüfe, ob „Schneefall in Nice City“ zum Klima passt.', () => klE() ? [
  { q: 'Was zeigen die blauen Säulen im Klimadiagramm?', o: ['*Wie viel Regen im Durchschnitt in jedem Monat fällt', 'Die Temperatur', 'Die Sonnenstunden'], x: 'Die rote Linie zeigt die Temperatur.' },
  { q: 'Warum ist „Schnee in Nice City“ so unglaubwürdig?', o: ['*Selbst im kältesten Monat liegt der Durchschnitt bei etwa 20 °C.', 'Weil Schnee verboten ist.', 'Weil es dort nie regnet.'], x: 'Für Schnee braucht man Temperaturen um oder unter 0 °C.' },
] : [
  { q: 'Wie hoch ist der Jahresniederschlag in Nice City etwa?', o: ['*rund 1500 mm', 'rund 150 mm', 'rund 15 000 mm'], x: 'Summe der Monatswerte; Berlin hat nur gut ein Drittel davon.' },
  { q: 'Warum beweist ein einzelner kalter Tag nichts gegen eine langfristige Klimaerwärmung?', o: ['*Klima ist ein Mittelwert über Jahrzehnte; einzelne Wetterereignisse schwanken stark.', 'Weil Thermometer ungenau sind.', 'Doch, er widerlegt sie.'], x: 'Wetter ≠ Klima.' },
], (w, ready) => {
  const kl = klE();
  const NC = { t: [20, 21, 22, 24, 26, 28, 28.5, 29, 28, 26, 23, 21], p: [50, 55, 65, 80, 150, 240, 170, 220, 240, 160, 80, 55] };
  const BE = { t: [0.5, 1.5, 4.5, 9, 14, 17, 19.5, 19, 15, 10, 5, 1.5], p: [42, 33, 40, 37, 54, 69, 56, 58, 45, 37, 44, 55] };
  const c = cv(w, 560, 220), n = note(w);
  const dia = (x0, d, nm) => { const X = (i) => x0 + 18 + i * 19, Yt = (t) => 180 - t * 4, Yp = (p) => 180 - p * 0.5;
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(x0 + 10, 30); c.lineTo(x0 + 10, 180); c.lineTo(x0 + 250, 180); c.stroke();
    d.p.forEach((p, i) => { c.fillStyle = '#4cc9f0'; c.fillRect(X(i) - 6, Yp(p), 12, 180 - Yp(p)); });
    c.strokeStyle = '#e63946'; c.lineWidth = 2; c.beginPath(); d.t.forEach((t, i) => (i ? c.lineTo(X(i), Yt(t)) : c.moveTo(X(i), Yt(t)))); c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#ddd'; c.font = '9px system-ui'; 'JFMAMJJASOND'.split('').forEach((m, i) => c.fillText(m, X(i) - 3, 192));
    c.font = '12px system-ui'; c.fillText(nm, x0 + 14, 22); c.fillStyle = '#e63946'; c.font = '9px system-ui'; c.fillText('°C', x0 - 4, 34); [0, 10, 20, 30].forEach((t) => c.fillText(t, x0 - 6, Yt(t) + 3));
    c.fillStyle = '#4cc9f0'; c.fillText(`Σ ${d.p.reduce((s, v) => s + v, 0)} mm`, x0 + 180, 22); c.fillText('mm', x0 + 252, 34); [0, 100, 200].forEach((p) => c.fillText(p, x0 + 252, Yp(p) + 3)); };
  c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 220); dia(20, NC, 'Nice City'); dia(300, BE, 'Berlin');
  c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText('rote Linie: Temperatur · blaue Säulen: Niederschlag (gerundete Mittelwerte)', 20, 214);
  askE(w, n, 'Kältester Monat in Nice City:', [['Januar (≈ 20 °C)', true, 'Selbst dann ist es warm.'], ['Juli', false, 'Juli gehört zu den heißesten Monaten.'], ['Dezember (≈ 0 °C)', false, 'Das ist Berlin.']], () => tick('k'));
  askE(w, n, 'Regenreichster Monat in Nice City:', [['Juni / September', true, 'Regenzeit im Sommer – mit Gewittern und Hurrikanen.'], ['Januar', false, 'Der Winter ist eher trocken.'], ['März', false, 'Schau auf die höchsten blauen Säulen.']], () => tick('r'));
  askE(w, n, '„Schneefall in Nice City“ ist …', [['… mit dem Klima praktisch unmöglich – gefälscht', true, 'Durchschnitt nie unter 20 °C.'], ['… im Januar normal', false, 'Dafür müsste es um 0 °C sein.'], ['… im Juli normal', false, 'Im Juli ist es fast 30 °C.']], () => tick('f'));
  const tick = checks(w, n, [['k', 'Den kältesten Monat ablesen'], ['r', 'Den regenreichsten Monat ablesen'], ['f', 'Die Hacker-Meldung beurteilen']], '✔ Der Wetter-Hack ist bewiesen.', ready);
});

const lab_storm = L('🌀 Hurrikan-Zentrum: Sturm und Gewitter', 'Zuerst ein Gewitter: Zähle die Sekunden zwischen Blitz und Donner. Dann wählst du die Wassertemperatur und schaust, ob ein Hurrikan entsteht.', () => klE() ? [
  { q: 'Warum hört man den Donner später, als man den Blitz sieht?', o: ['*Licht ist viel schneller als Schall.', 'Der Donner entsteht später.', 'Weil die Ohren langsam sind.'], x: 'Schall braucht etwa 3 Sekunden pro Kilometer.' },
  { q: 'Was passiert mit einem Hurrikan, wenn er über Land zieht?', o: ['*Er wird schwächer – ihm fehlt das warme Meerwasser.', 'Er wird stärker.', 'Nichts.'], x: 'Trotzdem bringt er auch über Land noch Sturm und viel Regen.' },
] : [
  { q: 'Warum ist die Hurrikan-Saison im Atlantik von Juni bis November?', o: ['*Dann ist das Meer warm genug (≥ 26 °C).', 'Weil dann Ferien sind.', 'Zufall.'], x: 'Der Höhepunkt liegt im September, wenn das Wasser am wärmsten ist.' },
  { q: 'Ein Hurrikan hat 180 km/h Windgeschwindigkeit. Welche Kategorie?', o: ['*Kategorie 3', 'Kategorie 1', 'Kategorie 5'], x: 'Kat. 3: 178–208 km/h.' },
], (w, ready) => {
  const kl = klE();
  const ROUNDS = [6, 12, 3]; let round = 0, flash = 0, count = 0, cnt = false, temp = 22, grow = 0, raf = 0; const tk = clock(); let right = 0;
  const c = cv(w, 560, 200), n = note(w);
  const r = el(w, 'div', 'labRow2');
  btn(r, '⚡ Blitz!', () => { flash = 0.3; count = 0; cnt = true; say(n, 'Zähle mit …', true); }, 'chip main');
  const r2 = el(w, 'div', 'labRow2'); el(r2, 'b', null, 'Entfernung:');
  [1, 2, 3, 4].forEach((km) => btn(r2, `${km} km`, () => { if (cnt || count === 0) return say(n, 'Lass erst blitzen und warte auf den Donner.', false); const want = Math.round(ROUNDS[round % 3] / 3);
    if (km === want) { right++; round++; count = 0; say(n, `✔ ${ROUNDS[(round - 1) % 3]} s : 3 = ${km} km.`, true); if (right >= 2) tick('g'); } else say(n, '✘ Sekunden geteilt durch 3.', false); }, 'chip'));
  chipRow(w, 'Meerwasser:', [['22 °C', 22], ['27 °C', 27], ['30 °C', 30]], (v) => { temp = v; grow = 0; const ok = v >= 26; if (ok && v === 30) tick('h'); if (!ok) tick('c');
    say(n, ok ? `${v} °C: Es verdunstet viel Wasser – ein Hurrikan entsteht${v === 30 ? ' und wird sehr stark!' : '.'}` : `${v} °C: Zu kalt – es bilden sich nur normale Wolken.`, ok); }, 0);
  if (!kl) askE(w, n, '180 km/h – Kategorie?', [['Kat. 1', false, 'Kat. 1: 119–153 km/h.'], ['Kat. 3', true, '178–208 km/h.'], ['Kat. 5', false, 'Kat. 5 erst ab 252 km/h.']], () => tick('k'));
  const CH = [['g', 'Zweimal die Gewitter-Entfernung richtig bestimmen'], ['c', 'Zu kaltes Meer testen'], ['h', 'Einen starken Hurrikan entstehen lassen']]; if (!kl) CH.push(['k', 'Die Kategorie bestimmen']);
  const tick = checks(w, n, CH, '✔ Du kannst Unwetter einschätzen.', ready);
  const frame = () => {
    const dt = tk(); if (cnt) { count += dt * 2; if (count >= ROUNDS[round % 3]) { cnt = false; count = ROUNDS[round % 3]; say(n, `💥 DONNER! – nach ${count} Sekunden.`, true); } } flash = Math.max(0, flash - dt);
    if (temp >= 26) grow = Math.min(1, grow + dt * 0.3);
    c.fillStyle = flash > 0 ? '#e0e1dd' : '#0d1b2a'; c.fillRect(0, 0, 250, 200); c.fillStyle = '#495057'; c.beginPath(); c.ellipse(120, 40, 90, 25, 0, 0, 7); c.fill();
    if (flash > 0) { c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.beginPath(); c.moveTo(110, 60); c.lineTo(95, 110); c.lineTo(120, 110); c.lineTo(100, 170); c.stroke(); c.lineWidth = 1; }
    c.fillStyle = flash > 0 ? '#111' : '#fff'; c.font = 'bold 22px system-ui'; c.fillText(`${Math.floor(count)} s`, 20, 190);
    c.fillStyle = '#0077b6'; c.fillRect(260, 0, 300, 200); c.fillStyle = temp >= 26 ? 'rgba(255,183,3,.25)' : 'rgba(255,255,255,.06)'; c.fillRect(260, 150, 300, 50);
    const t = performance.now() / 1000, R = 15 + 60 * grow * (temp === 30 ? 1 : 0.6);
    if (temp >= 26) { for (let k = 0; k < 4; k++) { c.strokeStyle = `rgba(255,255,255,${0.7 - k * 0.12})`; c.lineWidth = 6; c.beginPath(); c.arc(410, 90, R * (0.4 + k * 0.2), -t * 2 - k, -t * 2 - k + 4); c.stroke(); } c.lineWidth = 1;
      c.fillStyle = '#0077b6'; c.beginPath(); c.arc(410, 90, 6, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '10px system-ui'; c.fillText('Auge', 420, 94); }
    else { c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(410, 70, 50, 14, 0, 0, 7); c.fill(); }
    c.fillStyle = '#fff'; c.font = '11px system-ui'; c.fillText(`Meer: ${temp} °C`, 270, 190);
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_quake = L('🌋 Geo-Labor: Platten und Seismogramm', 'Lass die Erdplatten sich bewegen. Dann liest du am Seismogramm ab, wie weit das Beben entfernt war.', () => klE() ? [
  { q: 'Welche Welle kommt beim Seismometer zuerst an?', o: ['*Die P-Welle (Primärwelle)', 'Die S-Welle', 'Beide gleichzeitig'], x: 'P-Wellen sind schneller – darum heißen sie „primär“.' },
  { q: 'Konnte das Orakel das Beben vorhersagen?', o: ['*Nein – Erdbeben lassen sich nicht auf Tag und Stunde vorhersagen.', 'Ja, genau.', 'Ja, ungefähr auf die Minute.'], x: 'Man kann nur sagen, wo Beben wahrscheinlich sind.' },
] : [
  { q: 'Warum kann man mit drei Stationen den Ort des Bebens bestimmen?', o: ['*Jede Station kennt ihre Entfernung; drei Kreise schneiden sich in genau einem Punkt.', 'Weil drei Stationen lauter sind.', 'Man braucht dafür 30 Stationen.'], x: 'Das nennt man Triangulation.' },
  { q: 'Magnitude 8 gegenüber Magnitude 6 – wie viel mehr Energie?', o: ['*etwa 1000-mal (32 · 32)', 'etwa 64-mal', 'etwa 2-mal'], x: 'Pro Stufe ≈ 32-fach.' },
], (w, ready) => {
  const kl = klE();
  let mode = 0, t = 0, raf = 0; const seen = new Set(); const tk = clock();
  const c = cv(w, 560, 200), n = note(w);
  const r = el(w, 'div', 'labRow2'); el(r, 'b', null, 'Platten:');
  [['auseinander', 1], ['zusammen', 2], ['aneinander vorbei', 3]].forEach(([nm, m]) => btn(r, nm, () => { mode = m; t = 0; seen.add(m); if (seen.size === 3) tick('p');
    say(n, ['', 'Divergenz: Magma steigt auf, neuer Meeresboden entsteht (z. B. Island).', 'Konvergenz: Gebirge falten sich auf oder eine Platte taucht ab – Vulkane und starke Beben.', 'Transformstörung: Die Platten verhaken sich und ruckeln – Erdbeben (z. B. Kalifornien).'][m], true); }, 'chip'));
  askE(w, n, 'Seismogramm: S kommt 10 s nach P. Entfernung?', [['≈ 80 km', true, '10 s · 8 km/s.'], ['≈ 10 km', false, 'Pro Sekunde Abstand etwa 8 km.'], ['≈ 800 km', false, 'Zu weit.']], () => tick('d'));
  if (!kl) askE(w, n, 'Magnitude 7 statt 6 – Energie?', [['≈ 32-mal', true, 'Logarithmische Skala.'], ['≈ 2-mal', false, 'Die Skala ist nicht linear.'], ['≈ 10-mal', false, '10-fach ist die Amplitude, nicht die Energie.']], () => tick('e'));
  const CH = [['p', 'Alle drei Plattengrenzen ansehen'], ['d', 'Die Entfernung aus dem Seismogramm bestimmen']]; if (!kl) CH.push(['e', 'Die Magnitudenskala deuten']);
  const tick = checks(w, n, CH, '✔ Das Orakel ist widerlegt.', ready);
  const frame = () => {
    const dt = tk(); t = Math.min(t + dt, 3); const s = t * 10;
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    c.fillStyle = '#9c6644'; const lx = 30, rx = 150; let ly = 60, ry = 60;
    if (mode === 1) { c.fillRect(lx - s, 60, 115, 40); c.fillRect(rx + s, 60, 115, 40); c.fillStyle = '#e85d04'; c.fillRect(lx + 115 - s, 70, rx - lx - 115 + 2 * s, 30); }
    else if (mode === 2) { c.fillRect(lx + s, 60, 120, 40); c.save(); c.fillStyle = '#7f5539'; c.translate(rx + 30 - s, 60); c.rotate(0.35); c.fillRect(0, 0, 120, 30); c.restore(); c.fillStyle = '#9c6644'; c.beginPath(); c.moveTo(lx + s + 90, 60); c.lineTo(lx + s + 110, 60 - s * 1.2); c.lineTo(lx + s + 130, 60); c.fill(); }
    else if (mode === 3) { c.fillRect(lx, 50 - s / 2, 115, 30); c.fillRect(lx + 115, 80 + s / 2, 115, 30); c.fillStyle = '#e63946'; c.fillText('↑', lx + 50, 45); c.fillText('↓', lx + 165, 125 + s / 2); }
    else { c.fillRect(lx, 60, 115, 40); c.fillRect(lx + 120, 60, 115, 40); }
    c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText('Erdplatten (Schema)', 30, 18);
    const ox = 290, oy = 120; c.strokeStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(ox, oy); c.lineTo(550, oy); c.stroke();
    c.strokeStyle = '#4cc9f0'; c.beginPath(); for (let x = 0; x <= 260; x++) { const ts = x / 10; let a = 0; if (ts > 3) a += 12 * Math.exp(-(ts - 3) / 4) * Math.sin(ts * 9); if (ts > 13) a += 38 * Math.exp(-(ts - 13) / 5) * Math.sin(ts * 5); x ? c.lineTo(ox + x, oy - a) : c.moveTo(ox + x, oy - a); } c.stroke();
    c.fillStyle = '#ffd23f'; c.fillText('P', ox + 30, 60); c.fillText('S', ox + 130, 60); c.fillStyle = '#9ab'; c.fillText('Seismogramm · 1 Strich = 1 s', ox, 190);
    for (let k = 0; k <= 26; k += 2) c.fillRect(ox + k * 10, oy + 40, 1, k % 10 ? 4 : 8);
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_moon = L('🌙 Sternwarte: Die Mondphasen', 'Die Sonne scheint von links. Lass den Mond um die Erde wandern und beobachte rechts, was wir von der Erde aus sehen.', () => klE() ? [
  { q: 'Wo steht der Mond bei Vollmond?', o: ['*Auf der sonnenabgewandten Seite der Erde', 'Zwischen Erde und Sonne', 'Hinter der Sonne'], x: 'Dann sehen wir seine ganze beleuchtete Seite.' },
  { q: 'Warum sieht man bei Neumond den Mond nicht?', o: ['*Seine beleuchtete Seite zeigt von uns weg.', 'Er ist dann weg.', 'Die Erde verdeckt ihn.'], x: 'Er steht dann am Taghimmel nahe der Sonne.' },
] : [
  { q: 'Warum gibt es nicht bei jedem Vollmond eine Mondfinsternis?', o: ['*Die Mondbahn ist gegen die Erdbahn um etwa 5° geneigt – meist läuft der Mond am Erdschatten vorbei.', 'Weil der Erdschatten zu klein ist.', 'Es gibt immer eine.'], x: 'Nur wenn der Vollmond nahe der Bahnebene steht, kommt es zur Finsternis.' },
  { q: 'Wann geht der Vollmond ungefähr auf?', o: ['*Bei Sonnenuntergang', 'Bei Sonnenaufgang', 'Mittags'], x: 'Er steht der Sonne gegenüber.' },
], (w, ready) => {
  const kl = klE();
  const NAMES = ['Neumond', 'zunehmende Sichel', 'erstes Viertel (zunehmender Halbmond)', 'zunehmender Mond', 'Vollmond', 'abnehmender Mond', 'letztes Viertel (abnehmender Halbmond)', 'abnehmende Sichel'];
  let step = 0; const seen = new Set([0]);
  const c = cv(w, 560, 210), n = note(w);
  const r = el(w, 'div', 'labRow2');
  btn(r, '⟲ Mond weiterwandern (≈ 3,7 Tage)', () => { step = (step + 1) % 8; seen.add(step); if (seen.size === 8) tick('a'); say(n, `Tag ${de(step * 3.69, 0)}: ${NAMES[step]}`, true); draw(); }, 'chip main');
  askE(w, n, 'Vollmond ist, wenn …', [['… die Erde zwischen Sonne und Mond steht', true, 'Wir sehen die ganze beleuchtete Seite.'], ['… der Mond zwischen Sonne und Erde steht', false, 'Das ist Neumond.'], ['… der Erdschatten auf den Mond fällt', false, 'Das wäre eine Mondfinsternis.']], () => tick('v'));
  askE(w, n, kl ? 'Linke Hälfte hell (wie das „a“): der Mond ist …' : 'Letztes Viertel – linke Hälfte hell – der Mond …', kl
    ? [['… abnehmend', true, 'Abnehmend wie das „a“.'], ['… zunehmend', false, 'Zunehmend ist die rechte Seite hell.']]
    : [['… nimmt ab und steht am Morgenhimmel', true, 'Er geht etwa um Mitternacht auf.'], ['… nimmt zu und steht am Abendhimmel', false, 'Das ist das erste Viertel.']], () => tick('z'));
  const tick = checks(w, n, [['a', 'Den Mond einmal ganz um die Erde wandern lassen'], ['v', 'Die Stellung bei Vollmond erklären'], ['z', 'Zu- und abnehmenden Mond unterscheiden']], '✔ Mondphasen verstanden.', ready);
  function phase(x, y, R, th) {
    c.fillStyle = '#22223b'; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); const L_ = '#f8f9fa', k = Math.cos(th), wax = th <= Math.PI;
    c.fillStyle = L_; c.beginPath(); if (wax) c.arc(x, y, R, -Math.PI / 2, Math.PI / 2); else c.arc(x, y, R, Math.PI / 2, Math.PI * 1.5); c.fill();
    c.fillStyle = k > 0 ? '#22223b' : L_; c.beginPath(); c.ellipse(x, y, R * Math.abs(k), R, 0, 0, 7); c.fill();
  }
  function draw() {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 210);
    c.fillStyle = '#ffd23f'; c.fillRect(0, 0, 12, 210); for (let y = 20; y < 210; y += 30) { c.strokeStyle = 'rgba(255,210,63,.3)'; c.beginPath(); c.moveTo(14, y); c.lineTo(60, y); c.stroke(); } c.fillStyle = '#ffd23f'; c.font = '10px system-ui'; c.fillText('Sonne', 16, 12);
    const ex = 170, ey = 105, R = 70; c.strokeStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(ex, ey, R, 0, 7); c.stroke();
    c.fillStyle = '#4cc9f0'; c.beginPath(); c.arc(ex, ey, 16, 0, 7); c.fill(); c.fillStyle = '#0d1b2a'; c.beginPath(); c.arc(ex, ey, 16, -Math.PI / 2, Math.PI / 2); c.fill(); c.strokeStyle = '#4cc9f0'; c.beginPath(); c.arc(ex, ey, 16, 0, 7); c.stroke();
    for (let i = 0; i < 8; i++) { const th = i * Math.PI / 4, mx = ex - Math.cos(th) * R, my = ey + Math.sin(th) * R; c.fillStyle = i === step ? '#fff' : 'rgba(255,255,255,.15)'; c.beginPath(); c.arc(mx, my, i === step ? 9 : 5, 0, 7); c.fill();
      if (i === step) { c.fillStyle = '#22223b'; c.beginPath(); c.arc(mx, my, 9, -Math.PI / 2, Math.PI / 2); c.fill(); } }
    c.fillStyle = '#9ab'; c.fillText('Blick von oben (Nordpol)', 110, 200);
    phase(420, 95, 60, step * Math.PI / 4); c.fillStyle = '#fff'; c.font = '12px system-ui'; c.textAlign = 'center'; c.fillText(NAMES[step], 420, 180); c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText('So sehen wir ihn von der Erde', 420, 198); c.textAlign = 'left';
  }
  draw();
});

// =============== ELEKTRONIK & CODES ===============
const klT2 = () => K.isKlein('elektro');
const askT = (w, n, label, arr, okFn) => { const r = el(w, 'div', 'labRow2'); el(r, 'b', null, label); arr.forEach(([t, ok, msg]) => btn(r, t, () => { if (ok) { if (okFn() !== false) say(n, '✔ ' + msg, true); } else say(n, '✘ ' + msg, false); }, 'chip')); return r; };

const lab_diode = L('🚦 Verkehrswerkstatt: LED richtig anschließen', 'Eine rote LED (2 V, höchstens 20 mA) hängt an einer 9-V-Batterie. Probiere Einbaurichtung und Vorwiderstand aus.', () => klT2() ? [
  { q: 'Was passiert, wenn man die LED ohne Vorwiderstand an 9 V anschließt?', o: ['*Es fließt viel zu viel Strom – die LED geht kaputt.', 'Sie leuchtet besonders schön.', 'Nichts.'], x: 'Der Widerstand begrenzt den Strom.' },
  { q: 'Was haben die Ampel-Hacker gemacht?', o: ['*Sie haben die LEDs in Sperrrichtung gepolt – dann fließt kein Strom.', 'Sie haben die LEDs angemalt.', 'Sie haben die Batterie geklaut.'], x: 'In Sperrrichtung lässt die Diode keinen Strom durch.' },
] : [
  { q: 'Warum wählt man beim Vorwiderstand den nächstgrößeren Normwert (390 Ω statt 350 Ω)?', o: ['*Ein etwas größerer Widerstand macht den Strom etwas kleiner – die LED bleibt sicher unter 20 mA.', 'Weil 350 Ω verboten ist.', 'Weil größere Widerstände heller machen.'], x: 'Mit 390 Ω: I = 7 V : 390 Ω ≈ 18 mA.' },
  { q: 'Mit 10 kΩ leuchtete die LED kaum. Warum?', o: ['*Nur 0,7 mA – zu wenig Strom für helles Licht.', 'Weil sie in Sperrrichtung war.', 'Weil 10 kΩ Licht absorbiert.'], x: 'I = 7 V : 10 000 Ω = 0,7 mA.' },
], (w, ready) => {
  const kl = klT2();
  let fwd = true, R = 390, burnt = false;
  const c = cv(w, 560, 190), n = note(w);
  const I = () => (!fwd ? 0 : R === 0 ? 999 : 7 / R * 1000);
  chipRow(w, 'LED:', [['langes Bein an + (richtig)', true], ['falsch herum', false]], (v) => { fwd = v; draw(); }, 0);
  chipRow(w, 'Vorwiderstand:', [['keiner', 0], ['100 Ω', 100], ['390 Ω', 390], ['10 kΩ', 10000]], (v) => { R = v; draw(); }, 2);
  const r = el(w, 'div', 'labRow2');
  btn(r, '🔌 Einschalten', () => { if (burnt) return say(n, 'Die LED ist kaputt – nimm eine neue.', false); const i = I();
    if (!fwd) { tick('s'); say(n, 'Sperrrichtung: Es fließt kein Strom, die LED bleibt dunkel.', false); }
    else if (i > 30) { burnt = true; tick('b'); say(n, `${R ? `≈ ${Math.round(i)} mA` : 'Riesiger Strom'} – zu viel! Die LED ist durchgebrannt. 💨`, false); }
    else if (i < 5) { say(n, `Nur ${de(i, 1)} mA – die LED glimmt kaum.`, false); }
    else { tick('g'); say(n, `≈ ${Math.round(i)} mA – die LED leuchtet hell und sicher.`, true); }
    on = true; draw(); }, 'chip main');
  btn(r, '🔁 Neue LED', () => { burnt = false; on = false; draw(); say(n, 'Neue LED eingesetzt.', true); }, 'chip');
  if (!kl) askT(w, n, 'Vorwiderstand für 9 V, 2 V, 20 mA:', [['350 Ω', true, 'R = 7 V : 0,02 A.'], ['450 Ω', false, 'Ziehe die LED-Spannung von 9 V ab.'], ['35 Ω', false, '20 mA = 0,02 A.']], () => tick('c'));
  const CH = [['g', 'Die LED sicher zum Leuchten bringen'], ['s', 'Die Sperrrichtung testen'], ['b', 'Ohne passenden Widerstand testen (Achtung!)']]; if (!kl) CH.push(['c', 'Den Vorwiderstand berechnen']);
  const tick = checks(w, n, CH, '✔ Du weißt, was die Ampel-Hacker gemacht haben.', ready);
  let on = false;
  function draw() {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 190); c.strokeStyle = '#adb5bd'; c.lineWidth = 3;
    c.strokeRect(80, 40, 360, 110); c.lineWidth = 1;
    c.fillStyle = '#0d1b2a'; c.fillRect(60, 80, 40, 30); c.fillStyle = '#fff'; c.fillRect(64, 86, 32, 4); c.fillRect(72, 98, 16, 4); c.font = '11px system-ui'; c.fillText('9 V', 30, 100); c.fillText('+', 100, 88);
    c.fillStyle = '#0d1b2a'; c.fillRect(190, 30, 80, 20); c.strokeStyle = '#ffd23f'; c.strokeRect(200, 32, 60, 16); c.fillStyle = '#ffd23f'; c.fillText(R ? (R >= 1000 ? R / 1000 + ' kΩ' : R + ' Ω') : '— (kein)', 205, 26);
    const i = on && !burnt ? I() : 0, lit = fwd && i >= 5 && i <= 30, dim = fwd && i > 0 && i < 5;
    c.save(); c.translate(340, 150); if (fwd) c.rotate(Math.PI);   // unten fließt der Strom von rechts nach links zum Minuspol c.fillStyle = '#0d1b2a'; c.fillRect(-30, -16, 60, 32);
    c.fillStyle = burnt ? '#555' : lit ? '#ff1744' : dim ? '#7a1f2b' : '#4a1520'; c.beginPath(); c.moveTo(-14, -14); c.lineTo(14, 0); c.lineTo(-14, 14); c.closePath(); c.fill(); c.fillRect(14, -14, 4, 28); c.restore();
    if (lit) { c.fillStyle = 'rgba(255,23,68,.25)'; c.beginPath(); c.arc(340, 150, 40, 0, 7); c.fill(); }
    if (burnt) { c.fillStyle = '#adb5bd'; c.font = '16px system-ui'; c.fillText('💨', 350, 125); }
    c.fillStyle = '#9ab'; c.font = '11px system-ui'; c.fillText(on ? `I ≈ ${!fwd ? 0 : R ? de(i, 1) : '∞'} mA` : 'aus', 410, 180); c.fillText(fwd ? 'Durchlassrichtung' : 'Sperrrichtung', 300, 185);
  }
  draw();
});

const lab_transistor = L('🌗 Fachhandel: Der Dämmerungsschalter', 'Ein Lichtsensor (LDR) steuert über einen Transistor die Gartenlampe. Ändere die Helligkeit, leuchte mit der Taschenlampe auf den Sensor – und finde einen Schutz gegen den Trick.', () => klT2() ? [
  { q: 'Warum ging die Lampe aus, als der Einbrecher den Sensor anleuchtete?', o: ['*Der Sensor bekam Licht und „dachte“, es sei Tag.', 'Die Taschenlampe hat die Lampe kaputt gemacht.', 'Zufall.'], x: 'Der Schalter misst nur am Sensor.' },
  { q: 'Wie hilft der Schirm über dem Sensor?', o: ['*Er schirmt seitliches Licht ab – nur das Tageslicht von oben zählt.', 'Er hält den Regen ab.', 'Er macht die Lampe heller.'], x: 'Gute Sensoren sind so montiert, dass man sie nicht leicht anleuchten kann.' },
] : [
  { q: 'Warum braucht man für 230-V-Gartenlampen zusätzlich ein Relais?', o: ['*Der kleine Transistor schaltet nur den Relaisstrom; das Relais schaltet den großen Netzstrom getrennt davon.', 'Weil Transistoren keine Lampen mögen.', 'Gar nicht nötig.'], x: 'So bleibt die Elektronik vom Netz getrennt.' },
  { q: 'Was bedeutet „Der Transistor ist gesättigt“?', o: ['*Er ist voll durchgeschaltet – mehr Basisstrom erhöht den Kollektorstrom nicht weiter.', 'Er ist kaputt.', 'Er hat genug gegessen.'], x: 'Als Schalter betreibt man ihn genau so: ganz aus oder ganz an.' },
], (w, ready) => {
  const kl = klT2();
  let env = 'day', torch = false, shield = false; const RL = { day: 1, dusk: 10, night: 100 };
  const c = cv(w, 560, 200), n = note(w);
  const calc = () => { const rl = torch && !shield ? 0.5 : RL[env]; const ub = 9 * rl / (rl + 10); const ib = Math.max(0, (ub - 0.7) / 4.7); const ic = Math.min(60, ib * 100); return { rl, ub, ib, ic, on: ub > 0.7 && ic > 20 }; };
  const upd = () => { const s = calc(); if (env === 'night' && s.on && !torch) tick('n'); if (env === 'night' && torch && !shield && !s.on) tick('t'); if (env === 'night' && torch && shield && s.on) tick('s');
    say(n, `LDR ${s.rl >= 1 ? s.rl + ' kΩ' : '500 Ω'} · U_Basis ${de(s.ub, 2)} V → ${s.on ? 'Transistor schaltet durch – Lampe AN' : 'Transistor sperrt – Lampe AUS'}`, s.on); draw(); };
  chipRow(w, 'Umgebung:', [['☀ Tag', 'day'], ['🌆 Dämmerung', 'dusk'], ['🌙 Nacht', 'night']], (v) => { env = v; upd(); }, 0);
  chipRow(w, 'Taschenlampe auf Sensor:', [['aus', false], ['an', true]], (v) => { torch = v; upd(); }, 0);
  chipRow(w, 'Schirm über Sensor:', [['nein', false], ['ja', true]], (v) => { shield = v; upd(); }, 0);
  if (!kl) askT(w, n, 'B = 100, I_B = 0,5 mA → I_C?', [['50 mA', true, 'I_C = 100 · 0,5 mA.'], ['0,5 mA', false, 'Der Transistor verstärkt.'], ['5 A', false, 'Zu viel – 100 · 0,5 mA.']], () => tick('c'));
  const CH = [['n', 'Nachts: Lampe geht an'], ['t', 'Den Trick nachstellen (Nacht + Taschenlampe)'], ['s', 'Den Trick mit dem Schirm verhindern']]; if (!kl) CH.push(['c', 'Den Kollektorstrom berechnen']);
  const tick = checks(w, n, CH, '✔ Der Dämmerungs-Trick ist durchschaut.', ready);
  function draw() {
    const s = calc(); c.fillStyle = env === 'day' ? '#1d3557' : env === 'dusk' ? '#14213d' : '#05070a'; c.fillRect(0, 0, 560, 200);
    c.strokeStyle = '#adb5bd'; c.lineWidth = 2; c.beginPath(); c.moveTo(60, 20); c.lineTo(500, 20); c.moveTo(60, 180); c.lineTo(500, 180); c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#fff'; c.font = '11px system-ui'; c.fillText('+9 V', 20, 24); c.fillText('0 V', 24, 184);
    c.strokeStyle = '#adb5bd'; c.beginPath(); c.moveTo(120, 20); c.lineTo(120, 60); c.moveTo(120, 100); c.lineTo(120, 120); c.moveTo(120, 160); c.lineTo(120, 180); c.moveTo(120, 110); c.lineTo(230, 110); c.stroke();
    c.strokeStyle = '#ffd23f'; c.strokeRect(110, 60, 20, 40); c.fillStyle = '#ffd23f'; c.fillText('10 kΩ', 136, 84);
    c.strokeStyle = '#e9c46a'; c.strokeRect(110, 120, 20, 40); c.beginPath(); c.moveTo(90, 125); c.lineTo(106, 135); c.moveTo(90, 140); c.lineTo(106, 150); c.stroke(); c.fillStyle = '#e9c46a'; c.fillText(`LDR ${s.rl >= 1 ? s.rl + ' kΩ' : '0,5 kΩ'}`, 136, 146);
    if (shield) { c.fillStyle = '#6c757d'; c.fillRect(80, 112, 26, 6); c.fillRect(80, 112, 4, 54); }
    if (torch) { c.fillStyle = 'rgba(255,240,150,.45)'; c.beginPath(); c.moveTo(30, 130); c.lineTo(100, 120); c.lineTo(100, 160); c.closePath(); c.fill(); c.fillStyle = '#ffd23f'; c.fillText('🔦', 14, 150); }
    c.strokeStyle = '#fff'; c.beginPath(); c.arc(260, 110, 26, 0, 7); c.stroke(); c.beginPath(); c.moveTo(230, 110); c.lineTo(248, 110); c.moveTo(248, 94); c.lineTo(248, 126); c.moveTo(248, 102); c.lineTo(272, 88); c.moveTo(248, 118); c.lineTo(272, 132); c.stroke();
    c.fillText('B', 232, 104); c.fillText('C', 276, 86); c.fillText('E', 276, 142);
    c.strokeStyle = '#adb5bd'; c.beginPath(); c.moveTo(272, 88); c.lineTo(272, 60); c.lineTo(380, 60); c.lineTo(380, 20); c.moveTo(272, 132); c.lineTo(272, 180); c.stroke();
    c.fillStyle = s.on ? '#ffd23f' : '#333'; c.beginPath(); c.arc(380, 90, 18, 0, 7); c.fill(); c.strokeStyle = '#adb5bd'; c.beginPath(); c.moveTo(380, 72); c.lineTo(380, 60); c.moveTo(380, 108); c.lineTo(380, 180); c.stroke();
    if (s.on) { c.fillStyle = 'rgba(255,210,63,.2)'; c.beginPath(); c.arc(380, 90, 45, 0, 7); c.fill(); }
    c.fillStyle = '#fff'; c.fillText('Lampe', 404, 94); c.fillStyle = '#9ab';
    c.fillText(`U_B = ${de(s.ub, 2)} V`, 430, 130); c.fillText(`I_B = ${de(s.ib, 2)} mA`, 430, 146); c.fillText(`I_C = ${de(s.ic, 0)} mA${s.ic >= 60 ? ' (gesättigt)' : ''}`, 430, 162);
  }
  draw();
});

const MORSE = { S: '...', O: '---', P: '.--.', I: '..', E: '.', R: '.-.', N: '-.', A: '.-', C: '-.-.', H: '....', T: '-' };
const lab_morse = L('📡 Funkraum: Lichtsignale entschlüsseln', 'Spiel die aufgezeichneten Lichtsignale vom Frachter ab und entschlüssle sie mit der Morsetabelle. Dann sendest du selbst ein Notsignal.', () => klT2() ? [
  { q: 'Woran erkennt man, wo ein Buchstabe endet?', o: ['*An der längeren Pause', 'An einem besonders langen Strich', 'Gar nicht'], x: 'Kurze Pause = innerhalb des Buchstabens, längere Pause = neuer Buchstabe.' },
  { q: 'Warum ist Morsecode keine gute Geheimschrift?', o: ['*Jeder kann die Morsetabelle nachschlagen.', 'Weil Licht zu hell ist.', 'Er ist eine perfekte Geheimschrift.'], x: 'Codieren ist nicht dasselbe wie Verschlüsseln.' },
] : [
  { q: '„SOS“ braucht im Morsecode 9 Signale, in 8-Bit-ASCII 24 Bit. Woran liegt das?', o: ['*ASCII nutzt für jedes Zeichen 8 Bit, Morse kurze Zeichen für häufige Buchstaben.', 'Morse ist digital, ASCII nicht.', 'Zufall.'], x: 'Allerdings braucht Morse zusätzlich Pausen als Trennzeichen.' },
  { q: 'Wie könnte ein Empfänger die Lichtsignale automatisch lesen?', o: ['*Mit einer Fotodiode, deren Strom sich bei Licht ändert, und einer Zeitmessung für kurz/lang', 'Mit einem Mikrofon', 'Mit einem Thermometer'], x: 'So funktionieren auch Glasfaser-Empfänger – nur viel schneller.' },
], (w, ready) => {
  const kl = klT2();
  const MSG = kl ? [['SOS', ['SOS', 'OSO', 'SEE']], ['PIER', ['PIER', 'PEER', 'TIER']]] : [['SOS', ['SOS', 'OSO', 'SEE']], ['PIER', ['PIER', 'PEER', 'TIER']], ['NACHT', ['NACHT', 'NICHT', 'ACHT']]];
  let mi = 0, sched = [], t0 = 0, raf = 0, sent = ''; const solved = new Set(); const U = 0.28;
  const c = cv(w, 560, 190), n = note(w);
  const build = (word) => { const s = []; let t = 0; word.split('').forEach((ch, li) => { MORSE[ch].split('').forEach((sym, si) => { const d = sym === '.' ? 1 : 3; s.push([t, t + d]); t += d + 1; }); t += 2; }); return s; };
  const play = () => { sched = build(MSG[mi][0]); t0 = performance.now() / 1000; };
  chipRow(w, 'Funkspruch:', MSG.map((m, i) => [`Nr. ${i + 1}`, i]), (v) => { mi = v; sched = []; draw(); optsUpd(); }, 0);
  const r = el(w, 'div', 'labRow2'); btn(r, '▶ Signal abspielen', () => { play(); say(n, 'Signal läuft – achte auf kurz, lang und Pausen.', true); }, 'chip main');
  const ro = el(w, 'div', 'labRow2'); el(ro, 'b', null, 'Entschlüsselt:');
  const optsUpd = () => { ro.querySelectorAll('button').forEach((b) => b.remove()); MSG[mi][1].forEach((o) => btn(ro, o, () => { if (o === MSG[mi][0]) { solved.add(mi); say(n, `✔ Nr. ${mi + 1}: „${o}“`, true); if (solved.size === MSG.length) tick('d'); } else say(n, '✘ Vergleiche Zeichen für Zeichen mit der Tabelle.', false); }, 'chip')); };
  optsUpd();
  const r2 = el(w, 'div', 'labRow2'); el(r2, 'b', null, 'Selbst senden:');
  const sh = el(r2, 'span', null, '');
  const upd2 = () => { sh.textContent = ' ' + (sent.replace(/\./g, '·').replace(/-/g, '−').replace(/\|/g, '  ') || '…') + ' '; };
  btn(r2, '· kurz', () => { sent += '.'; upd2(); }, 'chip'); btn(r2, '− lang', () => { sent += '-'; upd2(); }, 'chip'); btn(r2, '␣ Pause', () => { sent += '|'; upd2(); }, 'chip'); btn(r2, '↺', () => { sent = ''; upd2(); }, 'chip');
  btn(r2, '📤 Senden', () => { if (sent.replace(/\|+$/, '') === '...|---|...') { tick('e'); say(n, '✔ SOS gesendet – die Küstenwache antwortet!', true); } else say(n, '✘ Das ist noch kein SOS: drei kurz, Pause, drei lang, Pause, drei kurz.', false); }, 'chip main');
  if (!kl) askT(w, n, 'Bits für „SOS“ in 8-Bit-ASCII:', [['24', true, '3 Zeichen · 8 Bit.'], ['9', false, 'Das ist die Zahl der Morsesignale.'], ['3', false, 'Jedes Zeichen hat 8 Bit.']], () => tick('a'));
  const CH = [['d', 'Alle Funksprüche entschlüsseln'], ['e', 'Selbst SOS senden']]; if (!kl) CH.push(['a', 'Morse und ASCII vergleichen']);
  const tick = checks(w, n, CH, '✔ Die Schmuggler-Nachrichten sind geknackt.', ready);
  function draw() {
    const now = performance.now() / 1000 - t0, tu = now / U; const on = sched.some(([a, b]) => tu >= a && tu < b);
    c.fillStyle = '#05070a'; c.fillRect(0, 0, 560, 190);
    c.fillStyle = on ? '#fff3b0' : '#333'; c.beginPath(); c.arc(90, 90, 40, 0, 7); c.fill(); if (on) { c.fillStyle = 'rgba(255,243,176,.25)'; c.beginPath(); c.arc(90, 90, 75, 0, 7); c.fill(); }
    c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText('Signallampe des Frachters', 30, 180);
    c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText('Morsetabelle', 230, 22); c.font = '13px ui-monospace, monospace';
    Object.entries(MORSE).forEach(([k, v], i) => { c.fillStyle = '#ffd23f'; c.fillText(k, 230 + Math.floor(i / 6) * 160, 46 + (i % 6) * 22); c.fillStyle = '#fff'; c.fillText(v.replace(/\./g, '·').replace(/-/g, '−'), 252 + Math.floor(i / 6) * 160, 46 + (i % 6) * 22); });
    raf = requestAnimationFrame(draw);
  }
  draw(); return () => cancelAnimationFrame(raf);
});

const lab_speaker = L('🔊 Tonstudio: Wie funktioniert ein Lautsprecher?', 'Schicke verschiedene Signale durch die Schwingspule und beobachte die Membran. Mit 🔊 kannst du den Ton auch hören.', () => klT2() ? [
  { q: 'Was passierte mit Gleichstrom?', o: ['*Die Membran sprang einmal nach vorne und blieb dort – kein Ton.', 'Es kam ein lauter Ton.', 'Die Membran schwang sehr schnell.'], x: 'Für einen Ton muss die Membran hin- und herschwingen.' },
  { q: 'Warum funktioniert eine Wanze wie ein kleiner Lautsprecher, nur umgekehrt?', o: ['*Die Stimme bewegt die Membran und die Spule – dabei entsteht ein Strom.', 'Weil sie Musik spielt.', 'Weil sie keinen Magneten hat.'], x: 'Ein dynamisches Mikrofon ist ein umgekehrter Lautsprecher.' },
] : [
  { q: 'Wie kehrt sich die Kraft auf die Schwingspule um?', o: ['*Mit der Stromrichtung – bei Wechselstrom also im Takt der Frequenz.', 'Gar nicht.', 'Durch Umdrehen des Magneten von Hand.'], x: 'Lorentzkraft: F = I · l · B, Richtung nach der Drei-Finger-Regel.' },
  { q: 'Warum kann man mit einem Lautsprecher auch Töne aufnehmen?', o: ['*Bewegt Schall die Spule im Magnetfeld, wird eine Spannung induziert.', 'Gar nicht.', 'Weil er einen Speicher hat.'], x: 'Manche Gegensprechanlagen nutzen denselben Lautsprecher zum Sprechen und Hören.' },
], (w, ready) => {
  const kl = klT2();
  let sig = 'ac440', amp = 1, raf = 0, ph = 0, dcPos = 0; const tried = new Set(); const tk = clock(); let ac = null;
  const SIG = { dc: ['Gleichstrom', 0], ac50: ['Wechselstrom 50 Hz', 50], ac440: ['Wechselstrom 440 Hz', 440], ac2000: ['Wechselstrom 2000 Hz', 2000] };
  const c = cv(w, 560, 190), n = note(w);
  chipRow(w, 'Signal:', Object.entries(SIG).map(([k, v]) => [v[0], k]), (v) => { sig = v; tried.add(v); dcPos = 0; if (v === 'dc') { tick('d'); say(n, 'Gleichstrom: Die Membran springt einmal nach vorne und bleibt dort. Kein Ton – nur ein Knacken.', false); }
    else say(n, `${SIG[v][1]} Hz: Die Membran schwingt ${SIG[v][1]}-mal pro Sekunde – ${SIG[v][1] < 100 ? 'ein tiefes Brummen' : SIG[v][1] > 1000 ? 'ein hoher Pfeifton' : 'der Kammerton a'}.`, true);
    if (tried.has('ac50') && tried.has('ac2000')) tick('f'); }, 2);
  chipRow(w, 'Stromstärke:', [['klein (leise)', 0.4], ['groß (laut)', 1]], (v) => { amp = v; if (v < 1) tick('a'); say(n, v < 1 ? 'Kleinerer Strom: kleinere Auslenkung – leiser.' : 'Größerer Strom: größere Auslenkung – lauter.', true); }, 1);
  const r = el(w, 'div', 'labRow2');
  btn(r, '🔊 Ton anhören', () => { const f = SIG[sig][1]; if (!f) return say(n, 'Bei Gleichstrom gibt es nichts zu hören.', false);
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = 0.08 * amp; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.6); } catch (e) { say(n, 'Ton nicht verfügbar.', false); } }, 'chip');
  askT(w, n, kl ? 'Ein höherer Ton bedeutet …' : 'Ein dynamisches Mikrofon …', kl
    ? [['… die Membran schwingt schneller', true, 'Höhere Frequenz.'], ['… die Membran schwingt weiter', false, 'Das macht den Ton lauter.'], ['… der Magnet ist größer', false, 'Der Magnet bleibt gleich.']]
    : [['… nutzt Induktion: Schall bewegt die Spule, Spannung entsteht', true, 'Umkehrung des Lautsprechers.'], ['… braucht keinen Magneten', false, 'Ohne Magnetfeld keine Induktion.'], ['… erzeugt Schall', false, 'Es nimmt Schall auf.']], () => tick('m'));
  const tick = checks(w, n, [['d', 'Gleichstrom testen'], ['f', 'Einen tiefen und einen hohen Ton vergleichen'], ['a', 'Leise und laut vergleichen'], ['m', kl ? 'Tonhöhe erklären' : 'Das Mikrofon erklären']], '✔ Lautsprecher und Mikrofon verstanden.', ready);
  const frame = () => {
    const dt = tk(); const f = SIG[sig][1]; ph += dt * (f ? Math.min(14, 2 + Math.log2(f) * 1.2) : 0);
    const x = f ? Math.sin(ph * 6.28) * 14 * amp : (dcPos = Math.min(14 * amp, dcPos + dt * 120));
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 190);
    c.fillStyle = '#6c757d'; c.fillRect(60, 60, 50, 70); c.fillStyle = '#e63946'; c.fillRect(60, 60, 50, 20); c.fillStyle = '#4361ee'; c.fillRect(60, 110, 50, 20); c.fillStyle = '#fff'; c.font = '10px system-ui'; c.fillText('N', 80, 74); c.fillText('S', 80, 124); c.fillText('Magnet', 60, 146);
    c.fillStyle = '#ffd23f'; c.fillRect(112 + x, 70, 18, 50); c.fillStyle = '#111'; for (let y = 72; y < 120; y += 6) c.fillRect(112 + x, y, 18, 2); c.fillStyle = '#ffd23f'; c.fillText('Spule', 106 + x, 64);
    c.strokeStyle = '#e9edc9'; c.lineWidth = 4; c.beginPath(); c.moveTo(130 + x, 95); c.lineTo(200 + x, 30); c.moveTo(130 + x, 95); c.lineTo(200 + x, 160); c.stroke(); c.lineWidth = 1; c.fillStyle = '#e9edc9'; c.fillText('Membran', 190 + x, 24);
    if (f) for (let k = 0; k < 6; k++) { const xx = 230 + ((ph * 40 + k * 50) % 300); c.strokeStyle = `rgba(144,224,239,${0.6 - k * 0.08})`; c.beginPath(); c.arc(140, 95, xx - 140, -0.5, 0.5); c.stroke(); }
    c.fillStyle = '#9ab'; c.fillText(f ? `${f} Hz (Animation verlangsamt)` : 'Gleichstrom', 380, 180);
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => { cancelAnimationFrame(raf); try { ac && ac.close(); } catch (e) {} };
});

// =============== ERWACHSENWERDEN (behutsam: nur schematische Grafiken) ===============
const klEW = () => K.isKlein('erw');
const askEW = (w, n, label, arr, okFn) => { const r = el(w, 'div', 'labRow2'); el(r, 'b', null, label); arr.forEach(([t, ok, msg]) => btn(r, t, () => { if (ok) { if (okFn() !== false) say(n, '✔ ' + msg, true); } else say(n, '✘ ' + msg, false); }, 'chip')); return r; };
const wrapEW = (c, text, x, y, maxW, lh) => { const words = text.split(' '); let line = ''; for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (c.measureText(t).width > maxW && line) { c.fillText(line, x, y); y += lh; line = wd; } else line = t; } c.fillText(line, x, y); };

const lab_puberty = L('💬 Jugendzentrum: Gerüchte-Check', 'Prüfe die Behauptungen aus der App: Mythos oder Fakt? Danach schaust du dir an, in welchem Alter die Pubertät normalerweise beginnt.', () => klEW() ? [
  { q: 'Deine Freundin hat ihre Periode noch nicht, alle anderen schon. Was stimmt?', o: ['*Das ist normal – jeder Körper hat sein eigenes Tempo.', 'Sie ist krank.', 'Sie muss mehr essen.'], x: 'Die erste Periode kommt meist zwischen 10 und 15 Jahren.' },
  { q: 'Woher kommen Pickel in der Pubertät?', o: ['*Hormone regen die Talgdrüsen an – nicht schlechtes Waschen.', 'Vom Schokolade-Essen allein', 'Vom Handy'], x: 'Sanfte Reinigung hilft; bei starken Pickeln kann eine Hautärztin helfen.' },
] : [
  { q: 'Warum beginnt die Pubertät bei manchen mit 9, bei anderen mit 14?', o: ['*Gene, Ernährung und Körperbau beeinflussen, wann das Gehirn das Startsignal gibt.', 'Zufall ohne Ursache', 'Wegen der Schulnoten'], x: 'Beides liegt im normalen Bereich.' },
  { q: 'Was wäre ein guter Grund, ärztlich nachzufragen?', o: ['*Wenn mit 14–15 noch gar keine Anzeichen da sind oder etwas Sorgen macht', 'Wenn man Pickel hat', 'Wenn man wächst'], x: 'Ärztinnen und Ärzte helfen gern – Fragen sind nie peinlich.' },
], (w, ready) => {
  const kl = klEW();
  const ST = [['Pickel bekommt man, weil man sich nicht wäscht.', false, 'Mythos: Hormone regen die Talgdrüsen an.'], ['Die Pubertät beginnt bei allen zur selben Zeit.', false, 'Mythos: Zwischen etwa 8 und 14 Jahren ist alles normal.'],
    ['Stimmungsschwankungen sind in der Pubertät normal.', true, 'Fakt: Hormone und Umbau im Gehirn.'], ['Wer jetzt klein ist, bleibt für immer klein.', false, 'Mythos: Der Wachstumsschub kommt bei jedem zu einer anderen Zeit.'],
    ['Wer mit 12 noch keine Periode hat, ist krank.', false, 'Mythos: Die erste Periode kommt meist zwischen 10 und 15.']];
  if (!kl) ST.push(['Alle Menschen bilden Östrogen und Testosteron – nur in unterschiedlicher Menge.', true, 'Fakt.'], ['Auch bei Jungen kann sich in der Pubertät die Brust vorübergehend leicht vergrößern.', true, 'Fakt: Das ist häufig und geht meist von selbst zurück.']);
  let i = 0, right = 0, age = 11;
  const c = cv(w, 560, 200), n = note(w);
  const r = el(w, 'div', 'labRow2'); el(r, 'b', null, 'Behauptung ist …');
  const judge = (v) => { if (i >= ST.length) return; const [, ok, msg] = ST[i]; if (v === ok) { right++; say(n, '✔ ' + msg, true); i++; if (i >= ST.length) tick('g'); draw(); } else say(n, '✘ Überleg noch einmal.', false); };
  btn(r, '❌ Mythos', () => judge(false), 'chip'); btn(r, '✅ Fakt', () => judge(true), 'chip');
  chipRow(w, 'Beispielalter:', [['9 Jahre', 9], ['11 Jahre', 11], ['13 Jahre', 13], ['15 Jahre', 15]], (v) => { age = v; tick('n'); say(n, v <= 14 ? `Mit ${v} Jahren kann die Pubertät schon begonnen haben – oder noch nicht. Beides ist normal.` : 'Mit 15 sind bei den meisten die ersten Anzeichen da. Wenn nicht: einfach ärztlich nachfragen – ohne Sorge.', true); draw(); }, 1);
  const tick = checks(w, n, [['g', 'Alle Behauptungen prüfen'], ['n', 'Den normalen Altersbereich ansehen']], '✔ Gerüchte entlarvt.', ready);
  function draw() {
    c.fillStyle = '#1b263b'; c.fillRect(0, 0, 560, 200);
    c.fillStyle = '#fff'; c.font = '14px system-ui';
    if (i < ST.length) { c.fillStyle = '#ffd23f'; c.fillText(`Behauptung ${i + 1} von ${ST.length}:`, 20, 26); c.fillStyle = '#fff'; wrapEW(c, `„${ST[i][0]}“`, 20, 50, 520, 20); }
    else { c.fillStyle = '#52b788'; c.fillText(`Alle ${ST.length} Behauptungen geprüft.`, 20, 30); }
    const X = (a) => 60 + (a - 7) * 55;
    [['Beginn der Pubertät', 8, 14, '#4cc9f0'], ['erste Periode', 10, 15, '#ff99c8'], ['Stimmbruch', 12, 16, '#a0c4ff']].forEach(([t, a, b, col], k) => { const y = 110 + k * 22; c.fillStyle = col; c.fillRect(X(a), y, X(b) - X(a), 14); c.fillStyle = '#ddd'; c.font = '10px system-ui'; c.fillText(t, X(a) + 4, y + 11); });
    c.fillStyle = '#9ab'; c.font = '10px system-ui'; for (let a = 7; a <= 16; a++) c.fillText(a, X(a) - 4, 192); c.fillText('Alter in Jahren (typische Bereiche)', 380, 100);
    c.fillStyle = '#ffd23f'; c.fillRect(X(age) - 1, 104, 3, 76);
  }
  draw();
});

const lab_cycle = L('🔄 Praxis: Das Zyklus-Modell', 'Der Kreis zeigt einen Zyklus, Tag 1 ist der erste Tag der Periode. Gehe Tag für Tag weiter und markiere den Eisprung. Dann änderst du die Zykluslänge.', () => klEW() ? [
  { q: 'Wann beginnt ein neuer Zyklus?', o: ['*Mit dem ersten Tag der Periode', 'Mit dem Eisprung', 'An jedem Monatsersten'], x: 'Darum zählt man ab dem ersten Tag der Blutung.' },
  { q: 'Warum kann eine App keine „sicheren Tage“ versprechen?', o: ['*Der Zyklus ist nicht immer gleich lang – der Eisprung verschiebt sich.', 'Weil Handys ungenau sind.', 'Sie kann es doch.'], x: 'Gerade bei Jugendlichen ist der Zyklus oft unregelmäßig.' },
] : [
  { q: 'Bei einem 35-Tage-Zyklus lag der Eisprung an Tag 21. Warum nicht an Tag 14?', o: ['*Der Eisprung liegt etwa 14 Tage vor der nächsten Periode – die Länge der Phase davor schwankt.', 'Weil die App es so will.', 'Zufall.'], x: 'Die Gelbkörperphase ist recht konstant (≈ 14 Tage), die Follikelphase variabel.' },
  { q: 'Was löst kurz vor dem Eisprung das Freisetzen der Eizelle aus?', o: ['*Ein steiler Anstieg von LH (luteinisierendes Hormon)', 'Ein Abfall von Östrogen', 'Insulin'], x: 'Ovulationstests weisen genau diesen LH-Gipfel nach.' },
], (w, ready) => {
  const kl = klEW();
  let L_ = 28, day = 1; const found = new Set();
  const c = cv(w, 560, 210), n = note(w);
  const phase = (d) => (d <= 5 ? 0 : d < L_ - 15 ? 1 : d <= L_ - 13 ? 2 : 3);
  const PH = [['Periode', '#ff6b8b'], ['Aufbau, Eizelle reift', '#ffd6a5'], ['Eisprung', '#ffd23f'], [kl ? 'Wartephase' : 'Gelbkörperphase', '#caffbf']];
  chipRow(w, 'Zykluslänge:', [['24 Tage', 24], ['28 Tage', 28], ['35 Tage', 35]], (v) => { L_ = v; day = 1; say(n, `Zyklus mit ${v} Tagen.`, true); draw(); }, 1);
  const r = el(w, 'div', 'labRow2');
  btn(r, '◀ Tag', () => { day = day > 1 ? day - 1 : L_; draw(); }, 'chip'); btn(r, 'Tag ▶', () => { day = day < L_ ? day + 1 : 1; draw(); }, 'chip'); btn(r, '+7 Tage ⏩', () => { day = ((day - 1 + 7) % L_) + 1; draw(); }, 'chip');
  btn(r, '📍 Hier ist der Eisprung!', () => { const ov = L_ - 14; if (Math.abs(day - ov) <= 1) { found.add(L_); say(n, `✔ Richtig – Tag ${ov}, etwa 14 Tage vor der nächsten Periode.`, true); if (found.has(28)) tick('o'); if (found.size >= 2) tick('c'); } else say(n, '✘ Noch nicht – achte auf die gelbe Markierung im Kreis.', false); }, 'chip main');
  askEW(w, n, kl ? 'Ist der Zyklus immer gleich lang?' : 'Gibt es „100 % sichere Tage“?', kl
    ? [['Nein – er kann schwanken', true, 'Besonders am Anfang.'], ['Ja, immer 28 Tage', false, 'Probier 24 und 35 Tage aus.']]
    : [['Nein – der Eisprung verschiebt sich, und Spermien überleben mehrere Tage', true, 'Darum ist die Kalendermethode unsicher.'], ['Ja, Tag 1 bis 7 sind immer sicher', false, 'Bei kurzen Zyklen kann der Eisprung früh kommen.']], () => tick('s'));
  const tick = checks(w, n, [['o', 'Den Eisprung im 28-Tage-Zyklus finden'], ['c', 'Den Eisprung in einem anders langen Zyklus finden'], ['s', kl ? 'Die Schwankung erklären' : 'Die „sicheren Tage“ beurteilen']], '✔ „SafeDays“ ist widerlegt.', ready);
  function draw() {
    c.fillStyle = '#1b263b'; c.fillRect(0, 0, 560, 210);
    const cx = 110, cy = 105, R = 80;
    for (let d = 1; d <= L_; d++) { const a0 = -Math.PI / 2 + (d - 1) / L_ * 2 * Math.PI, a1 = a0 + 2 * Math.PI / L_; c.fillStyle = PH[phase(d)][1]; c.globalAlpha = d === day ? 1 : 0.55;
      c.beginPath(); c.arc(cx, cy, R, a0, a1); c.arc(cx, cy, R - 22, a1, a0, true); c.closePath(); c.fill(); }
    c.globalAlpha = 1; const am = -Math.PI / 2 + (day - 0.5) / L_ * 2 * Math.PI; c.fillStyle = '#fff'; c.beginPath(); c.arc(cx + Math.cos(am) * (R + 10), cy + Math.sin(am) * (R + 10), 5, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.font = 'bold 16px system-ui'; c.textAlign = 'center'; c.fillText(`Tag ${day}`, cx, cy - 2); c.font = '11px system-ui'; c.fillText(`von ${L_}`, cx, cy + 14); c.textAlign = 'left';
    PH.forEach(([t, col], k) => { c.fillStyle = col; c.fillRect(220, 22 + k * 18, 12, 12); c.fillStyle = '#ddd'; c.font = '11px system-ui'; c.fillText(t, 238, 32 + k * 18); });
    c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText(`Jetzt: ${PH[phase(day)][0]}`, 220, 112);
    // Schleimhaut als abstrakter Balken
    const th = day <= 5 ? 1 - day / 6 : Math.min(1, 0.2 + (day - 5) / (L_ - 10));
    c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText('Dicke der Gebärmutterschleimhaut (schematisch)', 220, 136); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(220, 142, 150, 12); c.fillStyle = '#ff99c8'; c.fillRect(220, 142, 150 * th, 12);
    if (!kl) { const X = (d) => 400 + (d - 1) / (L_ - 1) * 150, ov = L_ - 14;
      const est = (d) => 0.2 + 0.7 * Math.exp(-((d - (ov - 1)) ** 2) / 12) + (d > ov ? 0.25 * Math.exp(-((d - (ov + 7)) ** 2) / 20) : 0);
      const pro = (d) => (d > ov ? 0.8 * Math.exp(-((d - (ov + 7)) ** 2) / 18) : 0.05);
      const lh = (d) => 0.05 + 0.9 * Math.exp(-((d - (ov - 0.5)) ** 2) / 0.8);
      [[est, '#4cc9f0', 'Östrogen'], [pro, '#caffbf', 'Progesteron'], [lh, '#ffd23f', 'LH']].forEach(([f, col, t], k) => { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); for (let d = 1; d <= L_; d += 0.25) { const y = 190 - f(d) * 80; d === 1 ? c.moveTo(X(d), y) : c.lineTo(X(d), y); } c.stroke(); c.lineWidth = 1; c.fillStyle = col; c.font = '10px system-ui'; c.fillText(t, 400 + [0, 50, 122][k], 22); });
      c.fillStyle = '#fff'; c.fillRect(X(day), 100, 1, 92); c.fillStyle = '#9ab'; c.fillText('Hormone (schematisch)', 400, 205); }
  }
  draw();
});

const lab_contra = L('🛡️ Beratungszentrum: Verhütung im Vergleich', 'Vergleiche die Methoden sachlich und prüfe drei Packungen aus dem beschlagnahmten Karton.', () => klEW() ? [
  { q: 'Woran hast du die gefälschten Packungen erkannt?', o: ['*Kein CE-Zeichen oder abgelaufenes Datum', 'An der Farbe', 'Am Geruch'], x: 'Sichere Produkte tragen ein Prüfzeichen und ein Haltbarkeitsdatum.' },
  { q: 'Was gilt immer – egal, wie alt man ist?', o: ['*Niemand darf zu etwas gedrängt werden. Ein Nein ist ein Nein.', 'Man muss machen, was andere wollen.', 'Wer schweigt, sagt Ja.'], x: 'Selbstbestimmung ist ein Recht – auch gegenüber Freunden und Partnern.' },
] : [
  { q: 'Warum ist der Pearl-Index beim Kondom als Spanne (etwa 2–12) angegeben?', o: ['*Er hängt stark von der richtigen Anwendung ab.', 'Weil Kondome verschieden groß sind.', 'Weil er jedes Jahr neu gewürfelt wird.'], x: 'Methoden-Sicherheit und Anwendungs-Sicherheit unterscheiden sich.' },
  { q: 'Warum empfehlen Beratungsstellen oft „Kondom plus eine weitere Methode“?', o: ['*Doppelter Schutz vor Schwangerschaft und zusätzlich Schutz vor Infektionen', 'Weil eine Methode verboten ist.', 'Damit es teurer wird.'], x: 'Hormonelle Methoden schützen nicht vor Infektionen.' },
], (w, ready) => {
  const kl = klEW();
  const PI = [['Pille', 0.1, 0.9], ['Hormonspirale', 0.16, 0.16], ['Kupferspirale', 0.3, 0.8], ['Kondom', 2, 12], ['„Aufpassen“', 4, 18], ['Kalendermethode', 9, 40]];
  const PK = [{ nm: 'Packung A', ce: true, date: '2029', ok: true }, { nm: 'Packung B', ce: false, date: '2028', ok: false }, { nm: 'Packung C', ce: true, date: '2023 (abgelaufen)', ok: false }];
  let cur = -1; const judged = new Set();
  const c = cv(w, 560, 200), n = note(w);
  const r0 = el(w, 'div', 'labRow2'); el(r0, 'b', null, 'Packung ansehen:');
  PK.forEach((p, i) => btn(r0, p.nm, () => { cur = i; draw(); say(n, `${p.nm}: ${p.ce ? 'CE-Zeichen vorhanden' : 'KEIN CE-Zeichen'}, haltbar bis ${p.date}.`, true); }, 'chip'));
  const r1 = el(w, 'div', 'labRow2'); el(r1, 'b', null, 'Urteil:');
  const judge = (v) => { if (cur < 0) return say(n, 'Sieh dir zuerst eine Packung an.', false); if (PK[cur].ok === v) { judged.add(cur); say(n, `✔ ${PK[cur].nm}: ${v ? 'in Ordnung.' : 'nicht verwenden!'}`, true); if (judged.size === 3) tick('k'); } else say(n, '✘ Prüfe CE-Zeichen und Datum.', false); };
  btn(r1, '👍 sicher', () => judge(true), 'chip'); btn(r1, '👎 nicht verwenden', () => judge(false), 'chip');
  askEW(w, n, 'Schützt auch vor Infektionen:', [['Kondom', true, 'Als einzige der Methoden.'], ['Pille', false, 'Sie schützt nur vor Schwangerschaft.'], ['Kalendermethode', false, 'Sie schützt vor gar nichts zuverlässig.']], () => tick('i'));
  if (!kl) askEW(w, n, 'Am unsichersten (im Diagramm):', [['Kalendermethode', true, 'Pearl-Index bis etwa 40.'], ['Hormonspirale', false, 'Sie gehört zu den sichersten.'], ['Pille', false, 'Bei richtiger Anwendung sehr sicher.']], () => tick('p'));
  else askEW(w, n, 'Wer entscheidet, wann man bereit ist?', [['Ich selbst – ohne Druck', true, 'Genau. Und man darf seine Meinung jederzeit ändern.'], ['Die Clique', false, 'Freunde dürfen nicht entscheiden.'], ['Wer älter ist', false, 'Alter gibt kein Recht, zu drängen.']], () => tick('e'));
  const CH = [['k', 'Alle drei Packungen beurteilen'], ['i', 'Den Schutz vor Infektionen benennen'], kl ? ['e', 'Die Selbstbestimmung benennen'] : ['p', 'Den Pearl-Index vergleichen']];
  const tick = checks(w, n, CH, '✔ Gut informiert – und die Fälschungen sind erkannt.', ready);
  function draw() {
    c.fillStyle = '#1b263b'; c.fillRect(0, 0, 560, 200);
    if (!kl) { const X = (v) => 130 + v / 40 * 230; c.fillStyle = '#fff'; c.font = '11px system-ui'; c.fillText('Pearl-Index (Schwangerschaften pro 100 Frauen pro Jahr, Spannen je nach Quelle)', 10, 16);
      PI.forEach(([nm, a, b], k) => { const y = 28 + k * 22; c.fillStyle = '#ddd'; c.fillText(nm, 10, y + 11); c.fillStyle = b < 1 ? '#52b788' : b < 13 ? '#ffd23f' : '#e76f51'; c.fillRect(X(a), y, Math.max(3, X(b) - X(a)), 14); c.fillStyle = '#9ab'; c.fillText(a === b ? `${de(a, 2)}` : `${de(a, a < 1 ? 1 : 0)}–${de(b, b < 1 ? 1 : 0)}`, X(b) + 6, y + 11); });
      c.fillStyle = '#9ab'; c.fillText('ohne Verhütung: etwa 85', 140, 168); }
    else { c.fillStyle = '#fff'; c.font = '13px system-ui'; c.fillText('Merke:', 20, 30); c.font = '12px system-ui'; ['• Kondom: schützt vor Schwangerschaft UND vor Infektionen', '• Pille & Co.: schützen nur vor Schwangerschaft', '• „Aufpassen“ und Tage-Zählen: unsicher', '• Du entscheidest – niemand darf drängen'].forEach((t, k) => c.fillText(t, 20, 56 + k * 22)); }
    if (cur >= 0) { const p = PK[cur]; const x0 = 430, y0 = 110; c.fillStyle = '#e9ecef'; c.fillRect(x0, y0, 110, 70); c.fillStyle = '#212529'; c.font = 'bold 12px system-ui'; c.fillText(p.nm, x0 + 8, y0 + 18);
      c.font = '11px system-ui'; c.fillStyle = p.ce ? '#1d3557' : '#adb5bd'; c.fillText(p.ce ? 'CE 0123' : '(kein Zeichen)', x0 + 8, y0 + 38); c.fillStyle = /abgelaufen/.test(p.date) ? '#d62828' : '#212529'; c.fillText('bis ' + p.date, x0 + 8, y0 + 58); }
  }
  draw();
});

// =============== ERGÄNZUNGSKAPITEL ===============
const askX = (w, n, label, arr, okFn) => { const r = el(w, 'div', 'labRow2'); el(r, 'b', null, label); arr.forEach(([t, ok, msg]) => btn(r, t, () => { if (ok) { if (okFn() !== false) say(n, '✔ ' + msg, true); } else say(n, '✘ ' + msg, false); }, 'chip')); return r; };
const rndX = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

const lab_resist = L('🧫 Hygiene-Labor: Wie entsteht ein resistenter Keim?', 'In der Petrischale leben Bakterien – blau sind empfindliche, rot sind zufällig widerstandsfähige. Vergleiche eine vollständige Behandlung mit einer abgebrochenen.', () => K.isKlein('immun') ? [
  { q: 'Warum waren nach der abgebrochenen Behandlung fast nur noch rote Bakterien da?', o: ['*Die empfindlichen waren tot, die widerstandsfähigen überlebten und vermehrten sich.', 'Die blauen sind rot geworden.', 'Zufall.'], x: 'Das Antibiotikum hat die widerstandsfähigen „ausgewählt“.' },
  { q: 'Was hilft dem Körper, die letzten Bakterien loszuwerden?', o: ['*Das eigene Immunsystem – wenn nur noch wenige Bakterien übrig sind', 'Nichts', 'Mehr Süßigkeiten'], x: 'Antibiotikum und Immunsystem arbeiten zusammen.' },
] : [
  { q: 'Warum ist eine kombinierte Therapie mit zwei Antibiotika manchmal sinnvoll?', o: ['*Ein Bakterium müsste gleichzeitig gegen beide resistent sein – das ist viel unwahrscheinlicher.', 'Doppelt hilft immer doppelt.', 'Damit es billiger wird.'], x: 'So behandelt man z. B. Tuberkulose.' },
  { q: 'Im Modell wurden nach dem Abbruch fast alle Bakterien rot. Welcher Evolutionsfaktor wirkt hier?', o: ['*Selektion', 'Gendrift', 'Isolation'], x: 'Die Umwelt (Antibiotikum) entscheidet, wer sich vermehrt.' },
], (w, ready) => {
  const kl = K.isKlein('immun');
  let s = 95, r = 5, day = 0, raf = 0, label = 'Start'; const R = rndX(7); const pts = Array.from({ length: 220 }, () => [R(), R(), R()]);
  const c = cv(w, 560, 200), n = note(w);
  const reset = () => { s = 95; r = 5; day = 0; label = 'Start'; };
  const ab = () => { s = Math.round(s * 0.1); r = Math.round(r * 0.95); day++; }, grow = () => { s = Math.min(200, s * 2); r = Math.min(200, r * 2); if (s + r > 200) { const f = 200 / (s + r); s = Math.round(s * f); r = Math.round(r * f); } day++; };
  const r1 = el(w, 'div', 'labRow2');
  btn(r1, '💊 Behandlung 7 Tage durchziehen', () => { reset(); for (let i = 0; i < 7; i++) { ab(); if (s + r < 12) { s = 0; r = 0; } } label = 'vollständige Behandlung'; tick('v'); say(n, 'Nach 7 Tagen: Die Bakterien sind so wenige, dass das Immunsystem den Rest erledigt – alle weg.', true); draw(); }, 'chip main');
  btn(r1, '⛔ Nach 2 Tagen abbrechen', () => { reset(); ab(); ab(); for (let i = 0; i < 4; i++) grow(); label = 'abgebrochen nach 2 Tagen'; tick('a'); say(n, `Nach dem Abbruch vermehren sich die Überlebenden: ${Math.round(r / (s + r) * 100)} % sind jetzt resistent!`, false); draw(); }, 'chip main');
  btn(r1, '↺ Neue Schale', () => { reset(); draw(); }, 'chip');
  if (!kl) askX(w, n, 'Ein resistentes Bakterium gibt ein Plasmid an eine andere Art weiter. Das ist …', [['horizontaler Gentransfer', true, 'So verbreiten sich Resistenzgene besonders schnell.'], ['Mutation', false, 'Das Gen ist schon da – es wird übertragen.'], ['Selektion', false, 'Selektion wählt aus, überträgt aber nichts.']], () => tick('p'));
  else askX(w, n, 'Antibiotikum gegen Grippe?', [['Nein – Grippe ist ein Virus', true, 'Antibiotika wirken nur gegen Bakterien.'], ['Ja', false, 'Antibiotika wirken nicht gegen Viren.']], () => tick('p'));
  const tick = checks(w, n, [['v', 'Eine vollständige Behandlung testen'], ['a', 'Eine abgebrochene Behandlung testen'], ['p', kl ? 'Antibiotika richtig einsetzen' : 'Den horizontalen Gentransfer benennen']], '✔ Du weißt, wie Resistenzen entstehen.', ready);
  function draw() {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200); c.fillStyle = '#fefae0'; c.beginPath(); c.arc(110, 100, 90, 0, 7); c.fill(); c.strokeStyle = '#adb5bd'; c.lineWidth = 3; c.stroke(); c.lineWidth = 1;
    const tot = s + r; for (let i = 0; i < Math.min(tot, 200); i++) { const [a, b] = pts[i]; const ang = a * 6.28, rr = Math.sqrt(b) * 80; c.fillStyle = i < r ? '#e63946' : '#4361ee'; c.beginPath(); c.ellipse(110 + Math.cos(ang) * rr, 100 + Math.sin(ang) * rr, 4, 2.4, pts[i][2] * 3, 0, 7); c.fill(); }
    c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText(label, 230, 30); c.fillText(`Bakterien: ${tot}`, 230, 54);
    c.fillStyle = '#4361ee'; c.fillText(`empfindlich: ${s}`, 230, 78); c.fillStyle = '#e63946'; c.fillText(`resistent: ${r}`, 230, 98);
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(230, 120, 300, 16); if (tot) { c.fillStyle = '#e63946'; c.fillRect(230, 120, 300 * r / tot, 16); }
    c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText('Anteil resistenter Bakterien', 230, 150);
  }
  draw();
});

const lab_drift = L('🧬 Evolutions-Lab: Was verändert eine Population?', 'Am Computer laufen drei Populationen 40 Generationen lang. Verändere Größe und Selektion und beobachte die Häufigkeit des Allels A.', () => K.isKlein('evo') ? [
  { q: 'Was passierte in der kleinen Population (10 Tiere)?', o: ['*Die Häufigkeit schwankte stark – manchmal verschwand A ganz, nur durch Zufall.', 'Nichts.', 'A wurde immer häufiger.'], x: 'Diesen Zufall nennt man Gendrift.' },
  { q: 'Was bewirkte die Selektion?', o: ['*Das vorteilhafte Allel A wurde in allen Populationen häufiger.', 'A verschwand.', 'Nichts.'], x: 'Wer besser angepasst ist, hat mehr Nachkommen.' },
] : [
  { q: 'Warum blieben die Linien bei 1000 Tieren ohne Selektion fast waagerecht?', o: ['*In großen Populationen gleichen sich Zufallsschwankungen aus – nahezu Hardy-Weinberg-Gleichgewicht.', 'Weil keine Fortpflanzung stattfand.', 'Weil Mutationen fehlten.'], x: 'Gendrift wird mit wachsender Population schwächer.' },
  { q: 'Welche Bedingung des Hardy-Weinberg-Gleichgewichts verletzt die Selektion?', o: ['*Alle Genotypen haben gleiche Überlebens- und Fortpflanzungschancen.', 'Die Population ist groß.', 'Es gibt keine Mutationen.'], x: 'Weitere Bedingungen: keine Mutation, keine Migration, Zufallspaarung, große Population.' },
], (w, ready) => {
  const kl = K.isKlein('evo');
  let N = 100, sel = false, runs = []; const R = rndX(11);
  const c = cv(w, 560, 200), n = note(w);
  const sim = () => { runs = [0, 1, 2].map(() => { let p = 0.5; const out = [p]; for (let g = 0; g < 40; g++) { let pe = sel ? p * 1.15 / (p * 1.15 + (1 - p)) : p; let k = 0; for (let i = 0; i < 2 * N; i++) if (R() < pe) k++; p = k / (2 * N); out.push(p); } return out; }); };
  chipRow(w, 'Populationsgröße:', [['10 Tiere', 10], ['100 Tiere', 100], ['1000 Tiere', 1000]], (v) => { N = v; }, 1);
  chipRow(w, 'Selektion für A:', [['aus', false], ['an', true]], (v) => { sel = v; }, 0);
  const r = el(w, 'div', 'labRow2');
  btn(r, '▶ 40 Generationen simulieren', () => { sim(); const ends = runs.map((x) => x[40]);
    if (N === 10 && !sel) { tick('d'); say(n, `Kleine Population: Endwerte ${ends.map((e) => de(e, 2)).join(' · ')} – reiner Zufall (Gendrift)!`, true); }
    else if (N === 1000 && !sel) { tick('g'); say(n, `Große Population ohne Selektion: fast unverändert (${ends.map((e) => de(e, 2)).join(' · ')}).`, true); }
    else if (sel) { tick('s'); say(n, `Mit Selektion steigt A überall: ${ends.map((e) => de(e, 2)).join(' · ')}.`, true); }
    else say(n, `Endwerte: ${ends.map((e) => de(e, 2)).join(' · ')}`, true); draw(); }, 'chip main');
  if (!kl) askX(w, n, '16 % der Tiere sind aa. Häufigkeit q von a?', [['0,4', true, 'q = √0,16.'], ['0,16', false, 'Das ist q², nicht q.'], ['0,84', false, 'Das ist 1 − q².']], () => tick('h'));
  else askX(w, n, 'Werden durch Training erworbene Muskeln vererbt?', [['Nein', true, 'Nur Veränderungen der Gene in Keimzellen werden vererbt.'], ['Ja', false, 'Das war Lamarcks Irrtum.']], () => tick('h'));
  const tick = checks(w, n, [['d', 'Gendrift in einer kleinen Population beobachten'], ['g', 'Eine große Population ohne Selektion simulieren'], ['s', 'Selektion einschalten'], ['h', kl ? 'Lamarck widerlegen' : 'Hardy-Weinberg anwenden']], '✔ GeneGym ist widerlegt.', ready);
  function draw() {
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200); const X = (g) => 50 + g * 12, Y = (p) => 180 - p * 160;
    c.strokeStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(50, 20); c.lineTo(50, 180); c.lineTo(540, 180); c.stroke();
    c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText('Häufigkeit von A', 54, 16); c.fillText('1', 38, 24); c.fillText('0,5', 28, 104); c.fillText('0', 38, 182); c.fillText('Generation →', 470, 195);
    const COL = ['#ffd23f', '#4cc9f0', '#ff6b8b']; runs.forEach((ru, k) => { c.strokeStyle = COL[k]; c.lineWidth = 2; c.beginPath(); ru.forEach((p, g) => (g ? c.lineTo(X(g), Y(p)) : c.moveTo(X(g), Y(p)))); c.stroke(); }); c.lineWidth = 1;
    c.fillStyle = '#fff'; c.font = '11px system-ui'; c.fillText(`N = ${N} · Selektion ${sel ? 'an' : 'aus'}`, 380, 30);
  }
  draw();
});

const lab_allen = L('🦊 Waldmuseum: Groß oder klein, Ohren lang oder kurz?', 'Baue ein Modelltier aus Körpergröße und Ohrenlänge und schicke es in die Arktis oder in die Wüste. Der Wärmehaushalt entscheidet.', () => K.isKlein('oeko') ? [
  { q: 'Welches Tier passt besser in die Arktis?', o: ['*Ein großes Tier mit kleinen Ohren', 'Ein kleines Tier mit großen Ohren', 'Egal'], x: 'Es verliert weniger Wärme.' },
  { q: 'Wozu hat der Fennek in der Wüste so riesige Ohren?', o: ['*Über die dünne, gut durchblutete Haut gibt er Wärme ab (und hört gut).', 'Zum Fliegen', 'Zum Graben'], x: 'Große Ohren wirken wie Kühlrippen.' },
] : [
  { q: 'Warum gelten Bergmann- und Allen-Regel nicht für Eidechsen?', o: ['*Wechselwarme Tiere erzeugen kaum eigene Körperwärme – sie müssen keine Wärme „sparen“.', 'Weil sie keine Ohren haben.', 'Sie gelten auch dort.'], x: 'Die Regeln betreffen Endotherme (Säuger, Vögel).' },
  { q: 'Was passiert mit dem Oberflächen-Volumen-Verhältnis, wenn sich die Kantenlänge verdoppelt?', o: ['*Es halbiert sich.', 'Es verdoppelt sich.', 'Es bleibt gleich.'], x: 'O ~ a², V ~ a³ → O/V ~ 1/a.' },
], (w, ready) => {
  const kl = K.isKlein('oeko');
  let a = 2, ear = 0, zone = 'arktis'; const ok = new Set();
  const c = cv(w, 560, 190), n = note(w);
  const ov = () => (6 * a * a + ear * a * a * 1.5) / (a * a * a);
  chipRow(w, 'Körpergröße (Kantenlänge):', [['klein (1)', 1], ['mittel (2)', 2], ['groß (4)', 4]], (v) => { a = v; draw(); }, 1);
  chipRow(w, 'Ohren:', [['kurz', 0], ['lang', 2]], (v) => { ear = v; draw(); }, 0);
  chipRow(w, 'Lebensraum:', [['❄ Arktis', 'arktis'], ['☀ Wüste', 'wueste']], (v) => { zone = v; draw(); }, 0);
  const r = el(w, 'div', 'labRow2');
  btn(r, '🐾 Aussetzen', () => { const x = ov(); const fit = zone === 'arktis' ? x <= 1.6 : x >= 6; if (fit) { ok.add(zone); tick(zone === 'arktis' ? 'b' : 'w'); }
    say(n, `O/V = ${de(x, 2)} – ${zone === 'arktis' ? (fit ? 'wenig Wärmeverlust, das Tier kommt gut durch den Winter.' : 'zu viel Wärmeverlust – das Tier friert.') : (fit ? 'viel Oberfläche, das Tier kann gut Wärme abgeben.' : 'zu wenig Oberfläche – das Tier überhitzt.')}`, fit); draw(); }, 'chip main');
  if (!kl) askX(w, n, 'Würfel 2 cm: O/V = ?', [['3 : 1', true, '24 cm² : 8 cm³.'], ['6 : 1', false, 'Das gilt für 1 cm.'], ['12 : 1', false, 'Rechne O = 6a², V = a³.']], () => tick('c'));
  else askX(w, n, 'Großes Tier, kleine Ohren: aus …', [['der Arktis (wie der Polarfuchs)', true, 'Genau.'], ['der Wüste (wie der Fennek)', false, 'Der Fennek ist klein mit riesigen Ohren.']], () => tick('c'));
  const tick = checks(w, n, [['b', 'Ein Tier bauen, das in der Arktis zurechtkommt'], ['w', 'Ein Tier bauen, das in der Wüste zurechtkommt'], ['c', kl ? 'Das Foto aus dem Zoo einordnen' : 'Das O/V-Verhältnis berechnen']], '✔ Bergmann und Allen verstanden.', ready);
  function draw() {
    c.fillStyle = zone === 'arktis' ? '#caf0f8' : '#f4d58d'; c.fillRect(0, 0, 560, 190); c.fillStyle = zone === 'arktis' ? '#ffffff' : '#e9c46a'; c.fillRect(0, 150, 560, 40);
    const s = a * 22, x = 150 - s / 2, y = 150 - s; c.fillStyle = zone === 'arktis' ? '#adb5bd' : '#d4a373'; c.fillRect(x, y, s, s);
    const eh = ear ? s * 0.9 : s * 0.25; c.beginPath(); c.moveTo(x + s * 0.15, y); c.lineTo(x + s * 0.3, y - eh); c.lineTo(x + s * 0.45, y); c.moveTo(x + s * 0.55, y); c.lineTo(x + s * 0.7, y - eh); c.lineTo(x + s * 0.85, y); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.arc(x + s * 0.35, y + s * 0.3, Math.max(2, s * 0.05), 0, 7); c.arc(x + s * 0.65, y + s * 0.3, Math.max(2, s * 0.05), 0, 7); c.fill();
    c.fillStyle = '#111'; c.font = '13px system-ui'; c.fillText(`Oberfläche : Volumen = ${de(ov(), 2)}`, 300, 50); c.font = '11px system-ui'; c.fillText(zone === 'arktis' ? 'Arktis: Wärme sparen (O/V klein)' : 'Wüste: Wärme abgeben (O/V groß)', 300, 74);
    c.fillText('Modelltier (Würfel + Ohren), schematisch', 300, 98);
  }
  draw();
});

const lab_lightspec = L('💡 Pflanzenlabor: Welches Licht braucht die Pflanze?', 'Eine Wasserpest-Pflanze steht im Wasser. Beleuchte sie mit verschiedenen Farben und zähle die Sauerstoffbläschen.', () => K.isKlein('stoff') ? [
  { q: 'Bei welcher Farbe stiegen die wenigsten Bläschen auf?', o: ['*Grün', 'Rot', 'Blau'], x: 'Grünes Licht wird vom Blatt zurückgeworfen – es kann kaum genutzt werden.' },
  { q: 'Was ist in den Bläschen?', o: ['*Sauerstoff', 'Kohlenstoffdioxid', 'Luft aus dem Blumenladen'], x: 'Sauerstoff entsteht bei der Fotosynthese.' },
] : [
  { q: 'Warum ist die Bläschenzahl ein Maß für die Fotosyntheserate?', o: ['*Pro gebildetem Zucker wird eine feste Menge O₂ frei – mehr O₂ heißt mehr Fotosynthese.', 'Bläschen sind Zucker.', 'Gar nicht.'], x: 'Genauer misst man mit einem O₂-Sensor.' },
  { q: 'Was passiert mit dem Calvin-Zyklus kurz nach dem Ausschalten des Lichts?', o: ['*Er kommt zum Erliegen, sobald ATP und NADPH verbraucht sind.', 'Er läuft unbegrenzt weiter.', 'Er läuft schneller.'], x: 'Darum ist „Dunkelreaktion“ ein irreführender Name – er ist lichtabhängig, nur indirekt.' },
], (w, ready) => {
  const kl = K.isKlein('stoff');
  const COL = { rot: ['#ff3b3b', 10], blau: ['#4361ee', 9], gruen: ['#2dc653', 2], weiss: ['#ffffff', 12], aus: ['#111', 0] };
  let col = 'aus', raf = 0, t = 0; const tested = new Set(); const bub = []; const tk = clock();
  const c = cv(w, 560, 200), n = note(w);
  chipRow(w, 'Licht:', [['aus', 'aus'], ['rot', 'rot'], ['grün', 'gruen'], ['blau', 'blau'], ['weiß', 'weiss']], (v) => { col = v; if (v !== 'aus') tested.add(v); if (tested.size >= 4) tick('t'); say(n, v === 'aus' ? 'Dunkel: keine Bläschen.' : `${COL[v][1]} Bläschen pro Minute.`, COL[v][1] > 5); }, 0);
  askX(w, n, 'Die schlechteste Lampenfarbe für Gewächshäuser:', [['Grün', true, 'Das hat der Lampenhändler nicht verstanden.'], ['Rot', false, 'Rot wirkt sehr gut.'], ['Blau', false, 'Blau wirkt sehr gut.']], () => { if (tested.size < 4) return (say(n, 'Teste zuerst alle vier Farben.', false), false); tick('g'); });
  if (!kl) askX(w, n, 'Engelmann (1882): Wo sammelten sich die Bakterien an der Alge?', [['im roten und blauen Licht', true, 'Dort entstand am meisten O₂.'], ['im grünen Licht', false, 'Grün wird kaum genutzt.'], ['überall gleich', false, 'Nein – sie zeigten das Wirkungsspektrum.']], () => tick('e'));
  else askX(w, n, 'Was braucht die Pflanze außer Licht?', [['Wasser und Kohlenstoffdioxid', true, 'Daraus macht sie Zucker und Sauerstoff.'], ['Nur Erde', false, 'Die Wasserpest wächst sogar ohne Erde.'], ['Sauerstoff', false, 'Den gibt sie ab.']], () => tick('e'));
  const tick = checks(w, n, [['t', 'Alle vier Lichtfarben testen'], ['g', 'Die schlechteste Farbe benennen'], ['e', kl ? 'Die Ausgangsstoffe benennen' : 'Den Engelmann-Versuch deuten']], '✔ Der Lampenschwindel ist bewiesen.', ready);
  const frame = () => {
    const dt = tk(); t += dt; const rate = COL[col][1]; if (R0() < rate * dt * 0.6) bub.push([235 + R0() * 30, 150]);
    for (const b of bub) b[1] -= dt * 40; while (bub.length && bub[0][1] < 30) bub.shift();
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200);
    if (col !== 'aus') { const g = c.createRadialGradient(80, 100, 5, 80, 100, 160); g.addColorStop(0, COL[col][0]); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = 0.5; c.fillStyle = g; c.fillRect(0, 0, 300, 200); c.globalAlpha = 1; }
    c.fillStyle = '#555'; c.fillRect(50, 85, 40, 30); c.fillStyle = COL[col][0]; c.beginPath(); c.arc(95, 100, 12, 0, 7); c.fill();
    c.fillStyle = 'rgba(144,224,239,.25)'; c.fillRect(210, 30, 80, 150); c.strokeStyle = '#adb5bd'; c.strokeRect(210, 30, 80, 150);
    c.strokeStyle = '#2d6a4f'; c.lineWidth = 3; c.beginPath(); c.moveTo(250, 178); c.lineTo(250, 150); for (let k = 0; k < 5; k++) { c.moveTo(250, 170 - k * 5); c.lineTo(238, 162 - k * 5); c.moveTo(250, 170 - k * 5); c.lineTo(262, 162 - k * 5); } c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#fff'; for (const b of bub) { c.beginPath(); c.arc(b[0], b[1], 2.5, 0, 7); c.fill(); }
    c.font = '12px system-ui'; c.fillText('Wasserpest (Elodea)', 205, 22); c.fillText(`Bläschen/min: ${rate}`, 330, 60);
    Object.entries({ rot: 10, grün: 2, blau: 9, weiß: 12 }).forEach(([k, v], i) => { const key = k === 'grün' ? 'gruen' : k === 'weiß' ? 'weiss' : k; c.fillStyle = tested.has(key) ? COL[key][0] : '#333'; c.fillRect(330 + i * 50, 170 - (tested.has(key) ? v * 8 : 0), 30, tested.has(key) ? v * 8 : 2); c.fillStyle = '#9ab'; c.font = '10px system-ui'; c.fillText(k, 332 + i * 50, 184); });
    raf = requestAnimationFrame(frame);
  };
  const R0 = rndX(5); frame(); return () => cancelAnimationFrame(raf);
});

const lab_particles = L('🧊 Physik-Institut: Das Teilchenmodell', 'Wähle Stoff und Temperatur und beobachte die Teilchen. Wie sind sie angeordnet, wie schnell bewegen sie sich?', () => K.isKlein('schall') ? [
  { q: 'Wie bewegen sich die Teilchen in einem Gas?', o: ['*Schnell und frei durch den ganzen Raum', 'Gar nicht', 'Nur auf der Stelle'], x: 'Darum verteilt sich ein Gas in jedem Gefäß.' },
  { q: 'Was passiert mit den Teilchen beim Gefrieren?', o: ['*Sie werden langsamer und ordnen sich zu einem festen Muster.', 'Sie verschwinden.', 'Sie werden größer.'], x: 'Die Teilchen selbst ändern sich nicht – nur Abstand und Bewegung.' },
] : [
  { q: 'Warum verbrennt man sich an 100 °C heißem Dampf schlimmer als an 100 °C heißem Wasser?', o: ['*Beim Kondensieren auf der Haut wird zusätzlich die Verdampfungswärme frei.', 'Dampf ist heißer.', 'Das stimmt nicht.'], x: 'Wasser: etwa 2260 kJ pro kg Verdampfungswärme.' },
  { q: 'Warum ist Trockeneis in geschlossenen Räumen gefährlich?', o: ['*Das entstehende CO₂-Gas ist schwerer als Luft und verdrängt den Sauerstoff.', 'Weil es explodiert.', 'Weil es giftig grün ist.'], x: 'Darum Trockeneis nur bei guter Lüftung verwenden.' },
], (w, ready) => {
  const kl = K.isKlein('schall');
  let sub = 'wasser', T = 20, raf = 0; const seen = new Set(); const tk = clock(); const R = rndX(3);
  const P = Array.from({ length: 36 }, (_, i) => ({ x: 0, y: 0, vx: R() - 0.5, vy: R() - 0.5, gx: 40 + (i % 6) * 24, gy: 60 + Math.floor(i / 6) * 22 }));
  P.forEach((p) => { p.x = p.gx; p.y = p.gy; });
  const state = () => sub === 'wasser' ? (T < 0 ? 'fest' : T < 100 ? 'flüssig' : 'gasförmig') : (T < -78 ? 'fest' : 'gasförmig');
  const c = cv(w, 560, 200), n = note(w);
  const upd = () => { const s = state(); seen.add(s); if (seen.has('fest') && seen.has('flüssig') && seen.has('gasförmig')) tick('a'); say(n, `${sub === 'wasser' ? 'Wasser' : 'Kohlenstoffdioxid'} bei ${T} °C: ${s}`, true); };
  if (!kl) chipRow(w, 'Stoff:', [['Wasser', 'wasser'], ['Kohlenstoffdioxid', 'co2']], (v) => { sub = v; upd(); }, 0);
  chipRow(w, 'Temperatur:', [['−100 °C', -100], ['−20 °C', -20], ['20 °C', 20], ['120 °C', 120]], (v) => { T = v; upd(); }, 2);
  if (!kl) askX(w, n, 'CO₂ bei −100 °C → 20 °C: der Übergang heißt …', [['Sublimation', true, 'Fest → gasförmig, ohne flüssig zu werden (bei normalem Luftdruck).'], ['Schmelzen', false, 'CO₂ wird bei normalem Druck nicht flüssig.'], ['Kondensation', false, 'Das ist gas → flüssig.']], () => tick('s'));
  else askX(w, n, 'Beim Erwärmen …', [['… bewegen sich die Teilchen schneller', true, 'Temperatur = Teilchenbewegung.'], ['… werden die Teilchen größer', false, 'Die Teilchen selbst bleiben gleich groß.'], ['… werden es mehr Teilchen', false, 'Die Zahl bleibt gleich.']], () => tick('s'));
  const tick = checks(w, n, [['a', 'Alle drei Aggregatzustände beobachten'], ['s', kl ? 'Erwärmen im Teilchenmodell erklären' : 'Die Sublimation benennen']], '✔ Teilchenmodell verstanden.', ready);
  const frame = () => {
    const dt = Math.min(0.05, tk()); const s = state(); const sp = s === 'fest' ? 0 : s === 'flüssig' ? 40 : 160;
    for (const p of P) { if (s === 'fest') { const j = 1 + (T + 100) / 60; p.x += (p.gx + (R() - 0.5) * j - p.x) * 0.5; p.y += (p.gy + 70 + (R() - 0.5) * j - p.y) * 0.5; }
      else { p.x += p.vx * sp * dt; p.y += p.vy * sp * dt + (s === 'flüssig' ? 30 * dt : 0); if (p.x < 18 || p.x > 252) p.vx *= -1; if (p.y > 182) { p.y = 182; p.vy = -Math.abs(p.vy); } if (p.y < (s === 'flüssig' ? 110 : 18)) { p.vy = Math.abs(p.vy); } p.x = Math.max(18, Math.min(252, p.x)); if (R() < 0.05) { p.vx = R() - 0.5; p.vy = R() - 0.5; } } }
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200); c.strokeStyle = '#adb5bd'; c.strokeRect(10, 10, 250, 180);
    c.fillStyle = sub === 'wasser' ? '#4cc9f0' : '#e9edc9'; for (const p of P) { c.beginPath(); c.arc(p.x, p.y, 6, 0, 7); c.fill(); }
    c.fillStyle = '#fff'; c.font = '14px system-ui'; c.fillText(`${state().toUpperCase()}`, 290, 40); c.font = '12px system-ui';
    c.fillText(`${sub === 'wasser' ? 'Wasser' : 'CO₂'} · ${T} °C`, 290, 64);
    c.fillStyle = '#9ab'; c.fillText({ fest: 'dicht, geordnet, schwingen am Platz', flüssig: 'dicht, ungeordnet, gegeneinander verschiebbar', gasförmig: 'weit auseinander, schnell, frei' }[state()], 290, 90);
    c.fillText(sub === 'wasser' ? 'Schmelzpunkt 0 °C · Siedepunkt 100 °C' : 'Sublimationspunkt −78 °C (Normaldruck)', 290, 120);
    raf = requestAnimationFrame(frame);
  };
  frame(); return () => cancelAnimationFrame(raf);
});

const lab_energymix = L('⚡ Netzleitstelle: Ein Tag mit Sonne und Wind', 'Plane die Stromversorgung von Nice City für 24 Stunden: Solaranlagen, Windräder und ein Speicher. Die graue Fläche ist der Verbrauch – rote Lücken heißen Stromausfall.', () => K.isKlein('strom') ? [
  { q: 'Warum braucht man einen Speicher?', o: ['*Mittags gibt es zu viel Sonnenstrom, abends zu wenig – der Speicher verschiebt ihn.', 'Damit es teurer wird.', 'Braucht man nicht.'], x: 'Speicher füllen die Lücken nachts und bei Flaute.' },
  { q: 'Wie entsteht Strom im Windrad?', o: ['*Der Rotor dreht Magnete in einem Generator – in den Spulen wird Strom induziert.', 'Durch Reibung', 'Durch Sonnenlicht'], x: 'Wie beim Fahrraddynamo – nur riesig.' },
] : [
  { q: 'Warum reicht es nicht, über den Tag genug Strom zu erzeugen?', o: ['*Erzeugung und Verbrauch müssen in jedem Moment gleich groß sein – sonst bricht die Netzfrequenz ein.', 'Es reicht doch.', 'Weil Strom schlecht wird.'], x: 'Das Netz selbst speichert praktisch keine Energie.' },
  { q: 'Welche Möglichkeit gleicht eine mehrtägige Flaute im Winter am ehesten aus?', o: ['*Langzeitspeicher (z. B. Wasserstoff), Netzverbund mit anderen Regionen und flexible Back-up-Kraftwerke', 'Ein Handy-Akku', 'Mehr Solarzellen im Winter'], x: 'Batterien helfen über Stunden, nicht über Wochen.' },
], (w, ready) => {
  const kl = K.isKlein('strom');
  let sol = 1, win = 1, store = false, windy = true; const seen = {};
  const c = cv(w, 560, 200), n = note(w);
  const D = (h) => 0.6 + 0.4 * Math.exp(-((h - 19) ** 2) / 8) + 0.2 * Math.exp(-((h - 8) ** 2) / 4);
  const S = (h) => Math.max(0, Math.sin(Math.PI * (h - 6) / 12)) * 0.9 * sol;
  const Wd = (h) => (windy ? 0.26 + 0.1 * Math.sin(h / 2.5) : 0.04) * win;
  const run = () => { let st = 1.5, cov = 0, tot = 0; const rows = [], dt = 0.5, cap = 4;
    for (let h = 0; h < 24; h += dt) { const d = D(h), g = S(h) + Wd(h); let used;
      if (g >= d) { used = d; if (store) st = Math.min(cap, st + (g - d) * dt * 0.9); }
      else { const dis = store ? Math.min(st, (d - g) * dt) : 0; st -= dis; used = g + dis / dt; }
      tot += d * dt; cov += used * dt; rows.push([h, d, g, used]); }
    return { pct: cov / tot * 100, rows }; };
  chipRow(w, 'Wetter:', [['🌬 windig', true], ['😶 Flaute', false]], (v) => { windy = v; draw(); }, 0);
  chipRow(w, 'Solaranlagen:', [['0', 0], ['1', 1], ['2', 2]], (v) => { sol = v; draw(); }, 1);
  chipRow(w, 'Windräder:', [['0', 0], ['1', 1], ['2', 2]], (v) => { win = v; draw(); }, 1);
  chipRow(w, 'Speicher:', [['aus', false], ['an', true]], (v) => { store = v; draw(); }, 0);
  if (!kl) askX(w, n, 'Was muss im Stromnetz in jedem Moment gelten?', [['Erzeugung = Verbrauch', true, 'Sonst weicht die Netzfrequenz von 50 Hz ab.'], ['Erzeugung > 2 × Verbrauch', false, 'Überschuss muss genauso abgeregelt oder gespeichert werden.'], ['Nichts Besonderes', false, 'Das Netz ist kein Speicher.']], () => tick('q'));
  else askX(w, n, 'Nachts liefert die Solaranlage …', [['… nichts', true, 'Darum braucht man Wind, Speicher oder andere Quellen.'], ['… halb so viel', false, 'Ohne Licht kein Solarstrom.'], ['… mehr', false, 'Nein.']], () => tick('q'));
  const tick = checks(w, n, [['f', 'Bei Flaute eine Versorgungslücke beobachten'], ['c', 'Bei Wind mindestens 95 % des Tages versorgen'], ['q', kl ? 'Solarstrom bei Nacht beurteilen' : 'Die Grundregel des Stromnetzes benennen']], '✔ Nice City ist versorgt – und der Saboteur widerlegt.', ready);
  function draw() {
    const { pct, rows } = run(); if (!windy && pct < 90) tick('f'); if (windy && pct >= 95) tick('c');
    say(n, `Versorgt: ${de(pct, 1)} % des Tagesbedarfs${pct >= 95 ? ' – sehr gut!' : pct < 80 ? ' – große Lücken!' : ''}`, pct >= 95);
    c.fillStyle = '#0d1b2a'; c.fillRect(0, 0, 560, 200); const X = (h) => 40 + h * 21, Y = (v) => 180 - v * 75;
    c.fillStyle = 'rgba(173,181,189,.35)'; c.beginPath(); c.moveTo(X(0), Y(0)); rows.forEach(([h, d]) => c.lineTo(X(h), Y(d))); c.lineTo(X(23.5), Y(0)); c.fill();
    rows.forEach(([h, d, g, u]) => { if (u < d - 0.01) { c.fillStyle = 'rgba(230,57,70,.7)'; c.fillRect(X(h), Y(d), 10, Y(u) - Y(d)); } });
    c.strokeStyle = '#ffd23f'; c.lineWidth = 2; c.beginPath(); rows.forEach(([h], i) => { const v = S(h); i ? c.lineTo(X(h), Y(v)) : c.moveTo(X(h), Y(v)); }); c.stroke();
    c.strokeStyle = '#4cc9f0'; c.beginPath(); rows.forEach(([h], i) => { const v = Wd(h); i ? c.lineTo(X(h), Y(v)) : c.moveTo(X(h), Y(v)); }); c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#9ab'; c.font = '10px system-ui'; [0, 6, 12, 18, 24].forEach((h) => c.fillText(h + ' Uhr', X(h) - 10, 194));
    c.fillStyle = '#ffd23f'; c.fillText('— Solar', 420, 16); c.fillStyle = '#4cc9f0'; c.fillText('— Wind', 470, 16); c.fillStyle = '#adb5bd'; c.fillText('▒ Verbrauch', 420, 30); c.fillStyle = '#e63946'; c.fillText('█ Lücke', 490, 30);
  }
  draw();
});

// =============== NACHBARSCHAFTSHILFE (Zufallsbegegnungen in Häusern mit Schild „Hilfe gesucht!“) ===============
// Jede Aufgabe: kurze Entscheidungsreihen (je Reihe ein Haken) + eine Abschlussfrage. Schwierigkeit nach dem Modus der passenden Akte;
// noch kein Modus gewählt → die leichtere Variante.
const klHelp = (s) => (K.track(s) ? K.isKlein(s) : true);
function HL(def) {
  return (a, at, from, done) => {
    labBusy(true);
    const kl = klHelp(def.subj);
    const o = overlay(def.title), msg = o.querySelector('.msg'), area = o.querySelector('.area');
    o.querySelector('.tag').textContent = 'NACHBARSCHAFTSHILFE';
    area.classList.add('col'); msg.textContent = def.ask;
    const w = document.createElement('div'); w.className = 'labW'; area.appendChild(w);
    const dQ = document.createElement('div'); dQ.className = 'dQ'; area.appendChild(dQ);
    const c = cv(w, 560, 110); const n = note(w);
    const rows = def.rows(kl); const solved = new Set();
    const draw = () => { c.fillStyle = '#1b263b'; c.fillRect(0, 0, 560, 110); c.font = '56px system-ui'; c.fillText(def.icon, 20, 78);
      c.fillStyle = '#ffd23f'; c.font = 'bold 15px system-ui'; c.fillText(def.who, 100, 34); c.fillStyle = '#ddd'; c.font = '12px system-ui';
      const words = (def.scene || '').split(' '); let line = '', y = 56; for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (c.measureText(t).width > 440 && line) { c.fillText(line, 100, y); y += 16; line = wd; } else line = t; } c.fillText(line, 100, y);
      c.fillStyle = '#52b788'; c.font = '12px system-ui'; c.fillText(`${solved.size} / ${rows.length} gelöst`, 470, 100); };
    rows.forEach(([label, opts], ri) => { const r = el(w, 'div', 'labRow2'); el(r, 'b', null, label);
      opts.forEach(([t, ok, m]) => btn(r, t, () => { if (ok) { solved.add(ri); tick('r' + ri); say(n, '✔ ' + m, true); draw(); } else say(n, '✘ ' + m, false); }, 'chip')); });
    const tick = checks(w, n, rows.map((r_, i) => ['r' + i, r_[2] || r_[0].replace(/[:?]$/, '')]), def.thanks, () => { if (!dQ.childElementCount) next(); });
    const QS = def.q(kl); let k = 0;
    const next = () => { if (k < QS.length) inlineQ(dQ, QS[k++], next); else { o.remove(); labBusy(false); done('ok'); } };
    draw();
    return null;
  };
}
const help_sicherung = HL({ subj: 'elek', icon: '🔌', title: 'Die Sicherung fliegt raus', who: 'Herr Alvarez', ask: '„Jedes Mal, wenn ich Wasserkocher, Föhn und Heizlüfter gleichzeitig anmache, ist der Strom weg! Kannst du mir helfen?“',
  scene: 'Wasserkocher 2000 W, Föhn 1800 W, Heizlüfter 2000 W – alle an einer Steckdose. Sicherung: 16 A, Spannung 230 V.', thanks: '✔ Herr Alvarez verteilt die Geräte jetzt auf zwei Räume.',
  rows: (kl) => kl ? [['Warum fliegt die Sicherung raus?', [['Zu viele starke Geräte gleichzeitig – der Strom ist zu groß', true, 'Die Sicherung schützt die Leitung vor Überhitzung.'], ['Die Steckdose ist zu alt', false, 'Es liegt an der Menge Strom.'], ['Weil es regnet', false, 'Nein.']]],
    ['Was ist die richtige Lösung?', [['Nicht alles gleichzeitig benutzen', true, 'Genau.'], ['Eine stärkere Sicherung einbauen', false, 'Gefährlich! Dann kann die Leitung heiß werden und brennen.'], ['Die Sicherung zukleben', false, 'Lebensgefährlich!']]]]
    : [['Gesamtleistung:', [['5800 W', true, '2000 + 1800 + 2000 W.'], ['2000 W', false, 'Alle drei laufen gleichzeitig.'], ['580 W', false, 'Addiere die Leistungen.']]],
      ['Stromstärke:', [['≈ 25 A', true, 'I = P : U = 5800 W : 230 V ≈ 25 A > 16 A.'], ['≈ 2,5 A', false, 'Rechne I = P : U.'], ['≈ 16 A', false, 'Das ist die Sicherung, nicht der Strom.']]],
      ['Lösung:', [['Geräte auf verschiedene Stromkreise verteilen', true, 'Dann bleibt jeder Kreis unter 16 A.'], ['Sicherung durch 25 A ersetzen', false, 'Die Leitung ist nur für 16 A ausgelegt – Brandgefahr!'], ['Mehrfachsteckdose dazwischen', false, 'Ändert nichts am Gesamtstrom.']]]],
  q: (kl) => [kl ? { q: 'Wozu ist eine Sicherung da?', o: ['*Sie unterbricht den Strom, bevor die Leitung zu heiß wird.', 'Sie macht den Strom stärker.', 'Sie spart Strom.'], x: 'Überlastete Leitungen können einen Brand auslösen.' }
    : { q: 'Ein Wasserkocher (2300 W) an 230 V – welcher Strom fließt?', o: ['*10 A', '1 A', '23 A'], x: 'I = P : U.' }] });
const help_lichterkette = HL({ subj: 'elek', icon: '🎄', title: 'Die Lichterkette ist dunkel', who: 'Frau Nguyen', ask: '„Eine einzige Birne ist kaputt – und die ganze Lichterkette bleibt dunkel. Warum nur?“',
  scene: 'Fünf Birnen hängen hintereinander an einem Kabel. Bei Birne 4 sieht der Glühfaden komisch aus.', thanks: '✔ Neue Birne rein – alles leuchtet!',
  rows: (kl) => [['Wie sind die Birnen geschaltet?', [['In Reihe (hintereinander)', true, 'Es gibt nur einen Weg für den Strom.'], ['Parallel (nebeneinander)', false, 'Dann würden die anderen weiterleuchten.']]],
    ['Warum ist alles aus?', [['Der Stromkreis ist unterbrochen', true, 'Ein kaputter Glühfaden unterbricht die ganze Reihe.'], ['Die Batterie ist zu stark', false, 'Nein.'], ['Die Birnen sind müde', false, 'Nein.']]],
    ['Welche Birne tauschen?', [['Birne 2', false, 'Die sieht gut aus.'], ['Birne 4', true, 'Ihr Glühfaden ist durchgebrannt.'], ['Alle', false, 'Nur die kaputte muss raus.']]]],
  q: (kl) => [{ q: 'Warum sind die Lampen in einer Wohnung parallel geschaltet?', o: ['*Jede Lampe bekommt die volle Spannung und lässt sich einzeln schalten.', 'Weil es billiger ist.', 'Damit alle gleichzeitig ausgehen.'], x: kl ? 'Sonst wäre die ganze Wohnung dunkel, wenn eine Lampe kaputt ist.' : 'In der Parallelschaltung liegt an jedem Zweig dieselbe Spannung.' }] });
const help_standby = HL({ subj: 'elek', icon: '📺', title: 'Die Stromrechnung ist zu hoch', who: 'Familie Rossi', ask: '„Unsere Stromrechnung ist riesig – dabei schalten wir alles aus! Na ja … mit der Fernbedienung.“',
  scene: 'Fernseher, Spielkonsole und Musikanlage stehen Tag und Nacht im Standby: zusammen 10 W. Strompreis: 0,40 $ pro kWh.', thanks: '✔ Familie Rossi kauft eine Steckdosenleiste mit Schalter.',
  rows: (kl) => kl ? [['Was verbraucht heimlich Strom?', [['Geräte im Standby (rotes Lämpchen)', true, 'Sie warten auf die Fernbedienung – und verbrauchen dabei Strom.'], ['Ein ausgesteckter Föhn', false, 'Ohne Stecker fließt kein Strom.']]],
    ['Was hilft?', [['Steckdosenleiste mit Schalter ausschalten', true, 'Dann ist wirklich alles aus.'], ['Fernbedienung verstecken', false, 'Das hilft nicht.']]]]
    : [['Energie pro Jahr (10 W, 24 h, 365 Tage):', [['≈ 88 kWh', true, '10 W · 8760 h = 87 600 Wh.'], ['≈ 10 kWh', false, 'Ein Jahr hat 8760 Stunden.'], ['≈ 876 kWh', false, 'Achte auf Wh und kWh.']]],
      ['Kosten pro Jahr:', [['≈ 35 $', true, '88 kWh · 0,40 $.'], ['≈ 3,50 $', false, 'Kommastelle prüfen.'], ['≈ 350 $', false, 'Zu viel.']]],
      ['Lösung:', [['Schaltbare Steckdosenleiste', true, 'Spart jedes Jahr Geld und Energie.'], ['Geräte öfter einschalten', false, 'Nein.']]]],
  q: (kl) => [{ q: 'Was bedeutet 1 kWh?', o: ['*Ein Gerät mit 1000 W läuft eine Stunde lang.', 'Ein Gerät mit 1 W läuft eine Stunde.', '1000 Volt für eine Stunde.'], x: 'Energie = Leistung · Zeit.' }] });
const help_glas = HL({ subj: 'schall', icon: '🫙', title: 'Das Marmeladenglas klemmt', who: 'Oma Hildegard', ask: '„Ich krieg das Glas nicht auf! Mein Enkel sagt, man soll es unter Wasser halten. Aber warm oder kalt?“',
  scene: 'Ein Glas mit Metalldeckel. Am Waschbecken gibt es warmes und kaltes Wasser.', thanks: '✔ Plopp! Das Glas ist offen. Oma backt dir einen Kuchen.',
  rows: (kl) => [['Was hilft?', [['Deckel unter warmes Wasser halten', true, 'Der Metalldeckel dehnt sich aus.'], ['Deckel unter kaltes Wasser halten', false, 'Kälte lässt Stoffe schrumpfen – dann klemmt es noch mehr.']]],
    ['Warum funktioniert das?', [['Metall dehnt sich beim Erwärmen stärker aus als Glas', true, 'Der Deckel wird etwas weiter als der Glasrand.'], ['Das Glas schmilzt', false, 'Nein, dafür ist warmes Wasser viel zu kühl.']]],
    ...(kl ? [] : [['Was dehnt sich bei gleicher Erwärmung am stärksten aus?', [['Aluminium', true, 'Aluminium dehnt sich etwa dreimal so stark aus wie Glas.'], ['Glas', false, 'Glas dehnt sich wenig aus.'], ['Stahl', false, 'Stahl weniger als Aluminium.']]]])],
  q: (kl) => [{ q: 'Warum haben Brücken Dehnungsfugen?', o: ['*Im Sommer dehnt sich die Brücke aus – die Fugen geben ihr Platz.', 'Damit Regen abfließt.', 'Zur Verzierung.'], x: 'Ohne Fugen könnte sich die Brücke verbiegen oder reißen.' }] });
const help_klavier = HL({ subj: 'kraftw', icon: '🎹', title: 'Das Klavier muss nach oben', who: 'Musiklehrer Herr Okafor', ask: '„Mein Klavier soll durchs Fenster in den ersten Stock. Ich habe einen Flaschenzug – aber wie viele Rollen brauche ich?“',
  scene: 'Das Klavier wiegt 300 kg (etwa 3000 N). Herr Okafor und du könnt zusammen höchstens 800 N am Seil ziehen.', thanks: '✔ Das Klavier schwebt sicher ins Musikzimmer!',
  rows: (kl) => kl ? [['Was macht ein Flaschenzug?', [['Er verteilt das Gewicht auf mehrere Seilstücke – man braucht weniger Kraft', true, 'Genau.'], ['Er macht das Klavier leichter', false, 'Das Gewicht bleibt gleich.']]],
    ['Was ist der Preis dafür?', [['Man muss mehr Seil ziehen', true, 'Kraft gespart – Weg verloren.'], ['Nichts', false, 'Etwas kostet es immer.']]]]
    : [['Tragende Seilstücke mindestens:', [['4', true, '3000 N : 4 = 750 N < 800 N.'], ['2', false, '1500 N – zu viel.'], ['3', false, '1000 N – immer noch zu viel.']]],
      ['Seillänge, um 5 m hochzuheben (4 Seilstücke):', [['20 m', true, 'Weg am Seil = Hubhöhe · Zahl der Seilstücke.'], ['5 m', false, 'Mehr Seilstücke heißt mehr Seil.'], ['1,25 m', false, 'Andersherum.']]]],
  q: (kl) => [{ q: 'Wie lautet die „Goldene Regel der Mechanik“?', o: ['*Was man an Kraft spart, muss man an Weg zusetzen.', 'Je schwerer, desto leichter.', 'Kraft und Weg werden beide kleiner.'], x: 'Die Arbeit (Kraft · Weg) bleibt gleich.' }] });
const help_brille = HL({ subj: 'optik', icon: '👓', title: 'Oma kann die Zeitung nicht lesen', who: 'Frau Kowalski', ask: '„Weit weg sehe ich alles scharf, aber die Zeitung verschwimmt. Im Optikerladen liegen zwei Brillen – welche passt?“',
  scene: 'Brille A: Gläser in der Mitte dicker als am Rand. Brille B: Gläser in der Mitte dünner als am Rand.', thanks: '✔ Frau Kowalski liest dir die Schlagzeile vor!',
  rows: (kl) => [['Welche Brille passt?', [['Brille A – Sammellinse', true, 'Sie hilft, nahe Dinge scharf zu sehen.'], ['Brille B – Zerstreuungslinse', false, 'Die hilft bei Kurzsichtigkeit.']]],
    kl ? ['Woran erkennt man eine Sammellinse?', [['In der Mitte dicker als am Rand', true, 'Sie bündelt das Licht.'], ['An der Farbe', false, 'Nein.']]]
      : ['Wo entsteht das Bild eines nahen Gegenstands ohne Brille?', [['Hinter der Netzhaut', true, 'Die Augenlinse bricht im Alter zu schwach (Altersweitsichtigkeit).'], ['Vor der Netzhaut', false, 'Das ist Kurzsichtigkeit.']]]],
  q: (kl) => [{ q: 'Welche Linse braucht ein kurzsichtiger Mensch?', o: ['*Eine Zerstreuungslinse', 'Eine Sammellinse', 'Gar keine'], x: 'Kurzsichtige sehen in der Ferne unscharf; das Bild entsteht vor der Netzhaut.' }] });
const help_daemmung = HL({ subj: 'schall', icon: '🥶', title: 'Im Winter ist es eiskalt', who: 'Herr Silva', ask: '„Ich heize und heize – aber es wird nicht warm. Wo verschwindet die Wärme?“',
  scene: 'Altes Haus: einfache Fensterscheiben, ungedämmtes Dach, auf dem Dachboden liegen Styroporplatten und Metallbleche.', thanks: '✔ Neue Fenster und Dämmung – Herr Silva spart Heizkosten.',
  rows: (kl) => [['Wo geht viel Wärme verloren?', [['Durch die alten Einfachfenster und das Dach', true, 'Glas und ungedämmte Flächen leiten viel Wärme nach draußen.'], ['Durch die Teppiche', false, 'Teppiche halten eher warm.']]],
    ['Bestes Dämmmaterial?', [['Styropor (viel eingeschlossene Luft)', true, 'Stehende Luft leitet Wärme schlecht.'], ['Metallblech', false, 'Metall leitet Wärme sehr gut – das Gegenteil von Dämmung.']]],
    ...(kl ? [] : [['Warum dämmt Doppelverglasung?', [['Die Luft- oder Gasschicht zwischen den Scheiben leitet Wärme schlecht', true, 'Wärmeleitung wird stark verringert.'], ['Zwei Scheiben spiegeln die Kälte', false, 'Kälte wird nicht gespiegelt.']]]])],
  q: (kl) => [{ q: 'Welche drei Arten des Wärmetransports gibt es?', o: ['*Wärmeleitung, Wärmeströmung, Wärmestrahlung', 'Kälte, Wärme, Hitze', 'Licht, Schall, Strom'], x: 'Dämmung bremst vor allem die Leitung und Strömung.' }] });
const help_pflanze = HL({ subj: 'zelle', icon: '🪴', title: 'Die Zimmerpflanze welkt', who: 'Frau Haddad', ask: '„Ich habe meiner Pflanze extra viel Dünger gegeben – und jetzt hängt sie schlaff herunter!“',
  scene: 'Die Erde ist feucht, aber auf dem Topfrand sind weiße Salzkrusten vom Dünger.', thanks: '✔ Durchgespült und umgetopft – nach zwei Tagen steht sie wieder!',
  rows: (kl) => [['Was ist passiert?', kl ? [['Zu viel Dünger zieht Wasser aus den Wurzeln', true, 'Das Wasser wandert dorthin, wo mehr gelöste Salze sind.'], ['Sie hat zu wenig Dünger', false, 'Im Gegenteil.']]
      : [['Das Bodenwasser ist salziger als der Zellsaft – Wasser strömt durch Osmose aus den Wurzelzellen', true, 'Die Zellen verlieren Wasser (Plasmolyse).'], ['Der Dünger verstopft die Blätter', false, 'Nein.'], ['Zu wenig Licht', false, 'Die Salzkrusten sprechen eine andere Sprache.']]],
    ['Was hilft?', [['Erde gründlich mit Wasser durchspülen oder umtopfen', true, 'So wird das überschüssige Salz entfernt.'], ['Noch mehr düngen', false, 'Dann wird es schlimmer.']]]],
  q: (kl) => [{ q: 'Was ist Osmose?', o: ['*Wasser wandert durch eine Membran zur Seite mit mehr gelösten Teilchen.', 'Salz wandert in die Pflanze.', 'Die Pflanze trinkt durch die Blätter.'], x: 'Darum welken auch Salatblätter mit Salz.' }] });
const help_hund = HL({ subj: 'tiere', icon: '🐕', title: 'Der Hund hat Schokolade gefressen', who: 'Familie Johnson', ask: '„Hilfe! Bello hat eine ganze Tafel Schokolade vom Tisch geklaut! Ist das schlimm?“',
  scene: 'Bello, ein kleiner Hund, hat eine Tafel Zartbitterschokolade gefressen.', thanks: '✔ Der Tierarzt hat Bello geholfen. Er wedelt schon wieder!',
  rows: (kl) => [['Was tun?', [['Sofort beim Tierarzt anrufen', true, 'Je schneller, desto besser.'], ['Abwarten', false, 'Schokolade kann für Hunde lebensgefährlich sein.'], ['Milch geben', false, 'Hilft nicht.']]],
    ['Warum ist Schokolade für Hunde gefährlich?', kl ? [['Sie enthält einen Stoff, der für Hunde giftig ist', true, 'Er heißt Theobromin.'], ['Sie ist zu süß', false, 'Das allein ist nicht das Problem.']]
      : [['Theobromin – Hunde bauen es viel langsamer ab als Menschen', true, 'Zartbitter enthält besonders viel davon.'], ['Kakao macht Hunde nur müde', false, 'Es kann Herz und Nerven schädigen.']]]],
  q: (kl) => [{ q: 'Was ist für Hunde ebenfalls giftig?', o: ['*Weintrauben und Rosinen', 'Gekochte Karotten', 'Wasser'], x: 'Auch Zwiebeln und Xylit (Süßstoff) sind gefährlich.' }] });
const help_blutzucker = HL({ subj: 'hormon', icon: '🩸', title: 'Opa versteht sein Messgerät nicht', who: 'Opa Ernesto', ask: '„Der Arzt hat mir ein Blutzuckermessgerät gegeben. Was bedeuten die Zahlen?“',
  scene: 'Morgens vor dem Frühstück: 95 mg/dl. Zwei Stunden nach einem großen Kuchenstück: 250 mg/dl.', thanks: '✔ Opa schreibt die Werte auf und bespricht sie mit seiner Ärztin.',
  rows: (kl) => [['Welcher Wert ist auffällig hoch?', [['250 nach dem Kuchen', true, 'Nach dem Essen sollte er deutlich niedriger bleiben.'], ['95 am Morgen', false, 'Der liegt im normalen Bereich.']]],
    ['Welches Hormon senkt den Blutzucker?', [['Insulin', true, 'Es kommt aus der Bauchspeicheldrüse.'], kl ? ['Adrenalin', false, 'Adrenalin hebt ihn eher an.'] : ['Glukagon', false, 'Glukagon ist der Gegenspieler – es hebt den Blutzucker.']]],
    ['Was soll Opa tun?', [['Die Werte mit seiner Ärztin besprechen', true, 'Nur sie entscheidet über die Behandlung.'], ['Insulin vom Nachbarn spritzen', false, 'Gefährlich! Medikamente nur nach ärztlicher Verordnung.']]]],
  q: (kl) => [{ q: 'Was senkt das Risiko für Typ-2-Diabetes?', o: ['*Viel Bewegung und ausgewogenes Essen', 'Viel Limonade', 'Wenig Schlaf'], x: 'Übergewicht und Bewegungsmangel sind die größten Risikofaktoren.' }] });
const help_allergie = HL({ subj: 'immun', icon: '🥜', title: 'Geburtstag mit Nussallergie', who: 'Frau Tanaka', ask: '„Zur Party kommt ein Kind mit Nussallergie. Welche Snacks kann ich anbieten?“',
  scene: 'Müsliriegel: „enthält Haselnüsse“. Kekse: „kann Spuren von Nüssen enthalten“. Reiswaffeln: „Zutaten: Reis, Salz“.', thanks: '✔ Die Party wird ein voller Erfolg – für alle!',
  rows: (kl) => [['Welcher Snack ist sicher?', [['Reiswaffeln', true, 'Keine Nüsse in der Zutatenliste.'], ['Müsliriegel', false, 'Enthält Haselnüsse!'], ['Kekse', false, 'Spuren reichen bei manchen schon für eine Reaktion.']]],
    ['„Kann Spuren enthalten“ heißt …', [['… für Allergiker nicht sicher', true, 'In der Fabrik werden auch Nüsse verarbeitet.'], ['… völlig unbedenklich', false, 'Nein.']]],
    ['Das Kind bekommt plötzlich Atemnot. Was tun?', [['Sofort Erwachsene holen und den Notruf 112 wählen', true, 'Bei schweren Reaktionen zählt jede Minute. Viele Allergiker haben ein Notfallset dabei.'], ['Wasser geben und abwarten', false, 'Bei Atemnot ist das ein Notfall!']]]],
  q: (kl) => [{ q: 'Was passiert bei einer Allergie?', o: ['*Das Immunsystem reagiert übertrieben auf einen eigentlich harmlosen Stoff.', 'Man wird von Bakterien angesteckt.', 'Der Körper hat zu wenig Vitamine.'], x: kl ? 'Allergien sind nicht ansteckend.' : 'Beteiligt sind IgE-Antikörper und Mastzellen, die Histamin freisetzen.' }] });
const help_aquarium = HL({ subj: 'stoff', icon: '🐠', title: 'Die Fische japsen', who: 'Kevin (12)', ask: '„Das Licht am Aquarium ist seit Tagen kaputt. Jetzt schwimmen die Fische ganz oben und schnappen nach Luft!“',
  scene: 'Im Aquarium wachsen viele Wasserpflanzen. Eine Luftpumpe gibt es nicht. Die Lampe ist seit Tagen aus.', thanks: '✔ Neue Lampe – die Pflanzen blubbern wieder Sauerstoff.',
  rows: (kl) => [['Warum fehlt Sauerstoff?', [['Ohne Licht machen die Pflanzen keine Fotosynthese – und sie verbrauchen selbst Sauerstoff', true, 'Pflanzen atmen auch, Tag und Nacht.'], ['Die Fische sind zu groß', false, 'Nein.']]],
    ['Was hilft schnell?', [['Licht reparieren und eine Luftpumpe anschließen', true, 'Die Pumpe bringt Sauerstoff ins Wasser.'], ['Mehr Futter geben', false, 'Zersetzendes Futter verbraucht sogar noch Sauerstoff.']]],
    ...(kl ? [] : [['Was entsteht bei der Fotosynthese?', [['Glucose und Sauerstoff', true, 'Aus CO₂ und Wasser mit Lichtenergie.'], ['CO₂ und Wasser', false, 'Das sind die Ausgangsstoffe.']]]])],
  q: (kl) => [{ q: 'Wann verbrauchen Pflanzen Sauerstoff?', o: ['*Immer – bei der Zellatmung, Tag und Nacht', 'Nie', 'Nur im Winter'], x: 'Im Licht produzieren sie aber mehr, als sie verbrauchen.' }] });
const help_antibiotikum = HL({ subj: 'immun', icon: '💊', title: 'Altes Antibiotikum im Schrank', who: 'Herr Müller', ask: '„Ich hab eine fiese Erkältung. Im Schrank liegen noch Antibiotika vom letzten Mal – die nehm ich einfach, oder?“',
  scene: 'Halb volle Packung Antibiotika, Verfallsdatum fast erreicht. Herr Müller schnieft und hustet.', thanks: '✔ Herr Müller trinkt Tee und bringt die Tabletten zur Apotheke.',
  rows: (kl) => [['Hilft das Antibiotikum gegen die Erkältung?', [['Nein – Erkältungen werden meist von Viren ausgelöst', true, 'Antibiotika wirken nur gegen Bakterien.'], ['Ja, immer', false, 'Gegen Viren wirken sie nicht.']]],
    ['Was passiert mit den Resten?', [['In der Apotheke abgeben', true, 'Nicht ins Klo – sonst landen sie im Abwasser.'], ['Aufheben fürs nächste Mal', false, 'Selbstbehandlung fördert Resistenzen.']]]],
  q: (kl) => [{ q: 'Warum fördert falscher Antibiotika-Einsatz Resistenzen?', o: ['*Widerstandsfähige Bakterien überleben und vermehren sich.', 'Die Tabletten werden schwächer.', 'Man gewöhnt sich daran.'], x: 'Das ist Selektion.' }] });
const help_schimmel = HL({ subj: 'zelle', icon: '🍞', title: 'Schimmel auf dem Brot', who: 'Lena (14)', ask: '„Auf meinem Brot ist ein grüner Fleck. Kann ich den einfach abschneiden und den Rest essen?“',
  scene: 'Ein Laib Brot mit einem flauschigen grün-weißen Fleck. Daneben ein Glas Marmelade mit einem kleinen weißen Fleck.', thanks: '✔ Brot und Marmelade landen im Müll – Lena holt frisches.',
  rows: (kl) => [['Was ist Schimmel?', [['Ein Pilz', true, 'Sichtbar sind nur die Sporen – das Pilzgeflecht steckt tief im Brot.'], ['Ein Bakterium', false, 'Schimmel ist ein Pilz.']]],
    ['Kann man den Rest essen?', [['Nein – das Geflecht durchzieht das ganze Brot', true, 'Schimmelpilze können Giftstoffe bilden.'], ['Ja, Fleck abschneiden reicht', false, 'Das unsichtbare Geflecht bleibt drin.']]],
    ...(kl ? [] : [['Warum auch die Marmelade wegwerfen?', [['In weichen, feuchten Lebensmitteln verteilen sich die Pilzgifte (Mykotoxine) schnell', true, 'Bei Hartkäse kann man großzügig abschneiden, bei Marmelade nicht.'], ['Marmelade schimmelt nie', false, 'Sie hat ja schon einen Fleck.']]]])],
  q: (kl) => [{ q: 'Was verlangsamt Schimmel?', o: ['*Kühl, trocken und luftig lagern', 'Warm und feucht lagern', 'In eine Plastiktüte einschweißen, solange es noch warm ist'], x: 'Pilze lieben Wärme und Feuchtigkeit.' }] });
const help_bienen = HL({ subj: 'pflanze', icon: '🐝', title: 'Bienen im Garten', who: 'Herr Garcia', ask: '„In meinem Apfelbaum summt ein ganzer Bienenschwarm. Ich hole das Insektenspray!“',
  scene: 'Ein Bienenschwarm hängt als Traube an einem Ast. Der Apfelbaum blüht.', thanks: '✔ Eine Imkerin holt den Schwarm ab – und Herr Garcia bekommt ein Glas Honig.',
  rows: (kl) => [['Warum sind Bienen wichtig?', [['Sie bestäuben Blüten – ohne sie gäbe es kaum Äpfel', true, 'Viele Obstsorten brauchen Insektenbestäubung.'], ['Sie fressen Äpfel', false, 'Nein.']]],
    ['Was ist richtig?', [['Eine Imkerin oder die Feuerwehr anrufen – Schwärme werden eingefangen', true, 'Schwärmende Bienen sind meist friedlich.'], ['Insektenspray', false, 'Das tötet nützliche Tiere – und ist bei Honigbienen nicht nötig.']]]],
  q: (kl) => [{ q: 'Was passiert bei der Bestäubung?', o: ['*Pollen gelangt auf die Narbe einer Blüte.', 'Die Biene frisst die Blüte.', 'Die Blüte wird gegossen.'], x: kl ? 'Danach kann aus der Blüte eine Frucht wachsen.' : 'Danach wächst ein Pollenschlauch zur Eizelle – die Befruchtung folgt.' }] });
const help_sonne = HL({ subj: 'sinne', icon: '☀️', title: 'Sonnenbrand am ersten Tag', who: 'Tourist Mr. Brown', ask: '„Ich war nur zwei Stunden am Strand – und jetzt bin ich krebsrot! Was habe ich falsch gemacht?“',
  scene: 'Mr. Brown lag von 12 bis 14 Uhr in der Sonne, ohne Sonnencreme und ohne Schatten.', thanks: '✔ Morgen geht Mr. Brown erst nachmittags an den Strand – mit Hut und Creme.',
  rows: (kl) => [['Was schützt vor Sonnenbrand?', [['Sonnencreme, Schatten, T-Shirt und Hut', true, 'Am besten alles zusammen.'], ['Sich mit Öl einreiben', false, 'Öl schützt kaum.']]],
    ['Wann ist die Sonne am stärksten?', [['Mittags, etwa 11 bis 15 Uhr', true, 'Dann steht sie am höchsten.'], ['Morgens um 7', false, 'Da ist die Strahlung viel schwächer.']]],
    ...(kl ? [] : [['Was bedeutet Lichtschutzfaktor 30?', [['Man kann (theoretisch) etwa 30-mal so lange in der Sonne bleiben', true, 'Nachcremen verlängert den Schutz nicht.'], ['30 Minuten Schutz', false, 'Nein.']]]])],
  q: (kl) => [{ q: 'Welche Strahlung verursacht Sonnenbrand?', o: ['*UV-Strahlung', 'Infrarot (Wärme)', 'Funkwellen'], x: 'UV-Strahlung schädigt die Hautzellen – zu viel erhöht das Hautkrebsrisiko.' }] });
const help_karies = HL({ subj: 'koerper', icon: '🦷', title: 'Ständig Zahnweh', who: 'Familie Kim', ask: '„Unser Sohn nascht den ganzen Tag Gummibärchen – und jetzt hat er Zahnschmerzen. Wie kommt das?“',
  scene: 'Gummibärchen und Limo von morgens bis abends, Zähneputzen nur ab und zu.', thanks: '✔ Neue Regel: Süßes nach dem Essen – und abends gründlich putzen.',
  rows: (kl) => [['Wie entsteht Karies?', [['Bakterien im Zahnbelag machen aus Zucker Säure, die den Zahnschmelz angreift', true, 'Genau.'], ['Zucker ist selbst eine Säure', false, 'Die Säure kommt von den Bakterien.']]],
    ['Was hilft am meisten?', [['Zweimal täglich mit Fluorid-Zahnpasta putzen, Süßes nicht ständig zwischendurch', true, 'Häufiges Naschen gibt den Bakterien immer wieder Futter.'], ['Mehr Limo trinken', false, 'Das macht es schlimmer.']]]],
  q: (kl) => [{ q: 'Was ist die härteste Substanz im menschlichen Körper?', o: ['*Der Zahnschmelz', 'Der Oberschenkelknochen', 'Die Fingernägel'], x: 'Trotzdem kann Säure ihn auflösen.' }] });
const help_rauchen = HL({ subj: 'koerper', icon: '🚬', title: 'Der Raucherhusten', who: 'Nachbar Herr Becker', ask: '„Jeden Morgen huste ich mir die Seele aus dem Leib. Ich rauche seit 30 Jahren. Ob das zusammenhängt?“',
  scene: 'Herr Becker raucht eine Schachtel am Tag. Morgens hustet er lange und zäh.', thanks: '✔ Herr Becker lässt sich beim Hausarzt zum Aufhören beraten.',
  rows: (kl) => [['Warum hustet er morgens?', [['Rauch lähmt die Flimmerhärchen in den Atemwegen – der Schleim bleibt liegen', true, 'Morgens muss er ihn abhusten.'], ['Weil die Luft morgens kalt ist', false, 'Es liegt am Rauch.']]],
    ['Was hilft am meisten?', [['Mit dem Rauchen aufhören – die Lunge erholt sich teilweise', true, 'Schon nach Wochen arbeiten die Flimmerhärchen wieder besser.'], ['Leichtere Zigaretten', false, 'Auch die schaden.']]],
    ...(kl ? [] : [['Was im Rauch verschlechtert den Sauerstofftransport?', [['Kohlenstoffmonoxid – es blockiert das Hämoglobin', true, 'CO bindet viel stärker als Sauerstoff.'], ['Wasserdampf', false, 'Harmlos.']]]])],
  q: (kl) => [{ q: 'Was lagert sich beim Rauchen in der Lunge ab?', o: ['*Teer', 'Zucker', 'Kalk'], x: 'Teer enthält viele krebserregende Stoffe.' }] });
const help_kompost = HL({ subj: 'oeko', icon: '🪱', title: 'Der Kompost stinkt', who: 'Frau Santos', ask: '„Mein Komposthaufen riecht faulig – und Plastiktüten liegen auch drin. Was mache ich falsch?“',
  scene: 'Ein nasser, zusammengepresster Komposthaufen mit Essensresten, Laub und ein paar Plastiktüten.', thanks: '✔ Umgeschichtet, Plastik raus – bald gibt es feinen Humus.',
  rows: (kl) => [['Wer verwandelt Abfall in Humus?', [['Regenwürmer, Asseln, Pilze und Bakterien (Zersetzer)', true, 'Sie zerlegen tote Pflanzenteile.'], ['Die Sonne allein', false, 'Ohne Lebewesen passiert kaum etwas.']]],
    ['Was gehört nicht auf den Kompost?', [['Plastik', true, 'Das können die Zersetzer nicht abbauen.'], ['Laub', false, 'Laub ist ideal.'], ['Gemüseschalen', false, 'Die gehören dazu.']]],
    ...(kl ? [] : [['Warum stinkt er faulig?', [['Zu nass und zu dicht – ohne Sauerstoff arbeiten Fäulnisbakterien statt der Zersetzer', true, 'Lockern und Zweige untermischen bringt Luft hinein.'], ['Zu viele Regenwürmer', false, 'Die sind gut.']]]])],
  q: (kl) => [{ q: 'Wozu ist Humus gut?', o: ['*Er gibt Nährstoffe zurück an den Boden – für neue Pflanzen.', 'Er hält Insekten fern.', 'Er ist nur Dreck.'], x: 'So schließt sich der Stoffkreislauf.' }] });

export const LABS = { help_sicherung, help_lichterkette, help_standby, help_glas, help_klavier, help_brille, help_daemmung, help_pflanze, help_hund, help_blutzucker, help_allergie, help_aquarium, help_antibiotikum, help_schimmel, help_bienen, help_sonne, help_karies, help_rauchen, help_kompost, lab_resist, lab_drift, lab_allen, lab_lightspec, lab_particles, lab_energymix, lab_puberty, lab_cycle, lab_contra, lab_diode, lab_transistor, lab_morse, lab_speaker, lab_season, lab_climate, lab_storm, lab_quake, lab_moon, lab_suction, lab_hydraulic, lab_fall, lab_wing, lab_sugar, lab_fat, lab_biuret, lab_yeast, lab_xray, lab_joint, lab_arm, lab_pedigree, lab_karyo, lab_wunder, lab_sweat, lab_dog, lab_rumen, lab_egg, lab_spring, lab_lever, lab_pulley, lab_energy, lab_xylem, lab_flower, lab_pollen, lab_germ, lab_kidney, lab_match, lab_braindeath, lab_donation, lab_micro, lab_cell, lab_membrane, lab_osmosis, lab_mendel, lab_splice, lab_ribosome, lab_operon, lab_shadow, lab_mirror, lab_refract, lab_lens, lab_locate, lab_osc, lab_bimetal, lab_insul, lab_eye, lab_glasses, lab_ear, lab_touch, lab_speed, lab_brake, lab_crash, lab_float, lab_circuit, lab_ohm, lab_series, lab_power, lab_nutrient, lab_lung, lab_heart, lab_blood, lab_dna, lab_rep, lab_mitosis, lab_rnai, lab_klon, lab_synapse, lab_dopamine, lab_brain, lab_growth, lab_immune, lab_herd, lab_allergy, lab_str, lab_crispr, lab_db, lab_stress, lab_diabetes, lab_nuclide, lab_halflife, lab_chain, lab_induct, lab_gen, lab_trafo, lab_grid, lab_sankey };
