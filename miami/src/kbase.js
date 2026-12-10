// Bausteine für Kurs-Missionen: Fragen und Rätsel-Vorlagen (Reihenfolge, Zuordnung, Gegenstrang)
export const mkQ = (topic, subj) => (lvl, text, a, ex) => ({ topic, subj, lvl, q: text, a: a.map((x) => x.replace(/^\*/, '')), c: a.findIndex((x) => x.startsWith('*')), ex });
// ======================= Rätsel-Bausteine =======================
// Reihenfolge-Rätsel: richtige Einträge in Reihenfolge, Ablenker mit '!' davor
export function order(title, tag, intro, items, distract, okMsg, hint) {
  const all = [...items, ...distract.map((d) => '!' + d)].map((x, i) => ({ x, i })).sort((a, b) => ((a.i * 7919) % 13) - ((b.i * 7919) % 13));
  const tiles = all.map(({ x, i }) => ({ id: 't' + i, label: x.replace(/^!/, '') }));
  return { title, tag, intro, kind: 'build', slots: items.length, slotLabels: items.map((_, i) => `${i + 1}.`), unique: true, tiles, hint, answer: items.map((_, k) => 't' + k),
    check: (sel) => sel.every((id, k) => id === 't' + k) ? { ok: true, msg: okMsg } : { ok: false, msg: 'Die Reihenfolge stimmt noch nicht.' } };
}
// Zuordnung: Zeilen mit Zuständen; rows = [[text, richtigerIndex]]
export function assign(title, tag, intro, states, rows, okMsg, hint) {
  return { title, tag, intro, kind: 'switch', states: ['?', ...states], tiles: rows.map(([t], i) => ({ id: 'r' + i, label: t })), hint, answer: rows.map((r) => r[1]),
    check: (sel) => sel.every((v, i) => v === rows[i][1]) ? { ok: true, msg: okMsg } : { ok: false, msg: `${sel.filter((v, i) => v !== rows[i][1]).length} Zuordnung(en) stimmen noch nicht.` } };
}
// Komplementärstrang bauen
export function strand(title, tag, intro, src, pairs, from, to, okMsg, hint) {
  const want = [...src].map((c) => pairs[c]);
  const bases = [...new Set(Object.values(pairs))].sort();
  return { title, tag, intro, kind: 'build', slots: src.length, slotLabels: [...src], tiles: bases.map((b) => ({ id: b, label: b })), hint, answer: want,
    ref: `<div class="seq">${from} ${src.split('').join(' ')} ${to}</div>`,
    check: (sel) => { const w = sel.filter((b, i) => b !== want[i]).length; return w ? { ok: false, msg: `${w} Base(n) passen noch nicht.` } : { ok: true, msg: okMsg }; } };
}
export const DNA = { A: 'T', T: 'A', G: 'C', C: 'G' }, RNA = { A: 'U', U: 'A', G: 'C', C: 'G' };

