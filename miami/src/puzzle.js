// Rätsel-Oberfläche für Lernkontrollen: Bausteine in die richtige Reihenfolge bringen,
// Schalter stellen oder Begriffe zuordnen. Ergebnisse werden von der Mission geprüft.
const $ = (id) => document.getElementById(id);

// cfg: {
//   title, tag, intro, ref (HTML, z. B. Codesonne),
//   kind: 'build'  -> Bausteine antippen, sie landen nacheinander in den Feldern
//         'switch' -> jedes Element hat mehrere Zustände (states), antippen schaltet weiter
//   tiles: [{ id, label, cls }], slots: Anzahl Felder (build), slotLabels: [...] (Beschriftung über den Feldern)
//   states: ['AUS','AN'] (switch), check(sel) -> { ok, msg }, onSolved, reward
// }
// Anzeige mischen: Die Lösung darf nie in der Reihenfolge der Anzeige stehen (sonst ist sie ablesbar).
const mix = (n) => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rising = (arr, strict) => arr.every((v, i) => !i || (strict ? v > arr[i - 1] : v >= arr[i - 1]));
function displayOrder(cfg) {
  const n = cfg.tiles.length; if (cfg.fixed || n < 2) return [...Array(n).keys()];
  let best = null;
  for (let t = 0; t < 40; t++) {
    const ord = mix(n);
    if (cfg.kind === 'switch') {
      const ans = ord.map((i) => cfg.answer ? cfg.answer[i] : 0);
      if (new Set(ans).size < 2 || !(rising(ans) || rising([...ans].reverse()))) return ord;
    } else if (cfg.unique && Array.isArray(cfg.answer)) {
      const pos = cfg.answer.map((id) => ord.indexOf(cfg.tiles.findIndex((x) => x.id === id))).filter((p) => p >= 0);
      if (pos.length < 2 || !(rising(pos, true) || rising([...pos].reverse(), true))) return ord;
    } else return [...Array(n).keys()];   // Paletten mit Mehrfachnutzung (z. B. Basen) behalten ihre Ordnung
    best = ord;
  }
  return best;
}
export const _displayOrder = displayOrder;   // für Tests

// onQuit: „✕ Verlassen“ – Fenster schließen, ohne Ergebnis; der Schritt bleibt offen und kann neu gestartet werden
export function showPuzzle(cfg, onDone, onQuit) {
  const panel = $('puzzle'); window.__pz = cfg;
  const sel = cfg.kind === 'switch' ? cfg.tiles.map((t) => t.start || 0) : [];
  const ord = displayOrder(cfg); window.__pzOrd = ord;
  let xq = panel.querySelector('.xQuit');
  if (!xq) { xq = document.createElement('button'); xq.className = 'xQuit'; xq.textContent = '✕ Verlassen'; panel.querySelector('.card').prepend(xq); }
  xq.onclick = () => { panel.classList.remove('on'); (onQuit || (() => onDone(false, -1)))(); };
  let tries = 0;
  $('pzTitle').textContent = cfg.title;
  $('pzTag').textContent = cfg.tag || 'AUFGABE';
  $('pzIntro').textContent = cfg.intro || '';
  const ref = $('pzRef'); ref.innerHTML = cfg.ref || ''; ref.style.display = cfg.ref ? 'block' : 'none';
  const slots = $('pzSlots'), tiles = $('pzTiles'), msg = $('pzMsg'), check = $('pzCheck'), skip = $('pzSkip');
  msg.textContent = ''; msg.className = '';
  const render = () => {
    slots.innerHTML = ''; tiles.innerHTML = '';
    if (cfg.kind === 'switch') {
      slots.style.display = 'none';
      ord.forEach((i) => { const t = cfg.tiles[i];
        const b = document.createElement('button'); b.className = 'tile sw s' + sel[i];
        b.innerHTML = `<b></b><small></small>`;
        b.querySelector('b').textContent = t.label;
        b.querySelector('small').textContent = (t.states || cfg.states)[sel[i]];
        b.onclick = () => { sel[i] = (sel[i] + 1) % (t.states || cfg.states).length; render(); };
        tiles.appendChild(b);
      });
      return;
    }
    slots.style.display = 'flex';
    for (let i = 0; i < cfg.slots; i++) {
      const s = document.createElement('div'); s.className = 'slot' + (sel[i] ? ' full ' + (tileOf(sel[i]).cls || '') : '');
      if (cfg.slotLabels) { const l = document.createElement('small'); l.textContent = cfg.slotLabels[i] || ''; s.appendChild(l); }
      const v = document.createElement('span'); v.textContent = sel[i] ? tileOf(sel[i]).label : ''; s.appendChild(v);
      if (sel[i]) s.onclick = () => { sel.splice(i, 1); render(); };
      slots.appendChild(s);
    }
    for (const t of ord.map((i) => cfg.tiles[i])) {
      const used = cfg.unique && sel.includes(t.id);
      const b = document.createElement('button'); b.className = 'tile ' + (t.cls || '') + (used ? ' used' : '');
      b.textContent = t.label; b.disabled = used;
      b.onclick = () => { if (sel.length < cfg.slots) { sel.push(t.id); render(); } };
      tiles.appendChild(b);
    }
  };
  const tileOf = (id) => cfg.tiles.find((t) => t.id === id) || { label: id };
  check.onclick = () => {
    if (cfg.kind !== 'switch' && sel.length < cfg.slots) { msg.textContent = 'Es sind noch nicht alle Felder belegt.'; msg.className = 'bad'; return; }
    const r = cfg.check(sel.slice());
    tries++;
    msg.textContent = r.msg || (r.ok ? 'Richtig!' : 'Noch nicht richtig.');
    msg.className = r.ok ? 'ok' : 'bad';
    if (r.ok) { check.style.display = 'none'; skip.style.display = 'none'; $('pzNext').style.display = 'inline-block'; }
    else if (tries >= 3 && cfg.hint) { msg.textContent += '\nTipp: ' + cfg.hint; }
    if (!r.ok && tries >= 4) skip.style.display = 'inline-block';
  };
  $('pzClear').onclick = () => { if (cfg.kind === 'switch') sel.fill(0); else sel.length = 0; msg.textContent = ''; render(); };
  $('pzNext').onclick = () => { panel.classList.remove('on'); onDone(true, tries); };
  skip.onclick = () => { panel.classList.remove('on'); onDone(false, tries); };
  check.style.display = 'inline-block'; skip.style.display = 'none'; $('pzNext').style.display = 'none';
  $('pzClear').style.display = 'inline-block';
  render();
  panel.classList.add('on');
}
