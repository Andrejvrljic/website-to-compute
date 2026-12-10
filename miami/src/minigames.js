// Minispiele in Bars, Cafés und der Spielhalle: Darts, Billard, Flipper, Schach.
// Jedes Spiel öffnet ein Vollbild-Overlay und meldet am Ende done({ win, score, text }).

function ov(title, sub) {
  const o = document.createElement('div'); o.className = 'mgOv';
  o.innerHTML = `<div class="mgTop"><b>${title}</b><span class="mgInfo">${sub || ''}</span><button class="mgX">✕ Verlassen</button></div><div class="mgStage"></div><div class="mgCtl"></div><p class="mgMsg"></p>`;
  document.body.appendChild(o);
  return { o, stage: o.querySelector('.mgStage'), ctl: o.querySelector('.mgCtl'), info: o.querySelector('.mgInfo'), msg: o.querySelector('.mgMsg'), x: o.querySelector('.mgX') };
}
function canvas(stage, w, h) {
  const c = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1);
  c.width = w * dpr; c.height = h * dpr; c.style.width = '100%'; c.style.maxWidth = w + 'px'; c.style.aspectRatio = `${w}/${h}`; c.style.touchAction = 'none';
  stage.appendChild(c); const x = c.getContext('2d'); x.scale(dpr, dpr); return { c, x };
}
const pos = (c, e, w, h) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * w, (e.clientY - r.top) / r.height * h]; };
function endScreen(g, text, win, again, done, res) {
  g.msg.innerHTML = ''; g.ctl.innerHTML = '';
  const p = document.createElement('div'); p.className = 'mgEnd ' + (win ? 'win' : 'lose'); p.textContent = text; g.ctl.appendChild(p);
  if (again) { const a = document.createElement('button'); a.className = 'pb'; a.textContent = 'Nochmal'; a.onclick = () => { g.o.remove(); again(); }; g.ctl.appendChild(a); }
  const b = document.createElement('button'); b.className = 'pb main'; b.textContent = 'Weiter'; b.onclick = () => { g.o.remove(); done(res); }; g.ctl.appendChild(b);
}

// =====================================================================================
// DARTS: Halten zum Ruhigzielen, loslassen zum Werfen. 3 Runden à 3 Pfeile gegen einen Gegner.
// =====================================================================================
const SECT = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
function dartScore(x, y) {   // Koordinaten in Board-Radien (1 = Doppelring außen)
  const r = Math.hypot(x, y) * 170;
  if (r < 6.35) return [50, 'Bull'];
  if (r < 16) return [25, 'Single Bull'];
  if (r > 170) return [0, 'daneben'];
  let a = Math.atan2(x, -y) * 180 / Math.PI; a = (a + 360 + 9) % 360;
  const s = SECT[Math.floor(a / 18)];
  if (r > 99 && r < 107) return [s * 3, `Triple ${s}`];
  if (r > 162) return [s * 2, `Double ${s}`];
  return [s, String(s)];
}
export function darts(opt, done) {
  const g = ov('🎯 Darts', ''), W = 360, H = 360, { c, x } = canvas(g.stage, W, H);
  const foe = opt.foe || { name: 'Big Mike', skill: 0.5 };
  const R = 160, cx = W / 2, cy = H / 2;
  let round = 1, dart = 0, me = 0, them = 0, throws = [], hold = 0, holding = false, t0 = performance.now(), raf = 0, over = false, last = '', themLast = 0;
  g.msg.textContent = `Gegen ${foe.name}. Finger auf die Scheibe halten: das Fadenkreuz wird ruhiger. Loslassen = Wurf. Nicht zu lange halten – der Arm wird müde!`;
  const sway = () => { const k = holding ? Math.max(0.12, Math.abs(1 - hold / 1.1) * 0.9 + (hold > 1.6 ? (hold - 1.6) * 0.8 : 0)) : 1; return k; };
  let aim = [0, 0];
  function draw(now) {
    const t = (now - t0) / 1000, dt = Math.min(0.05, (now - (draw.l || now)) / 1000); draw.l = now;
    if (holding) hold += dt;
    const k = sway(); aim = [Math.sin(t * 1.3) * 0.32 * k + Math.sin(t * 3.1) * 0.06 * k, Math.cos(t * 1.7) * 0.28 * k + Math.sin(t * 2.3) * 0.05 * k];
    x.fillStyle = '#1a1209'; x.fillRect(0, 0, W, H);
    // Scheibe
    for (let i = 0; i < 20; i++) {
      const a0 = (i * 18 - 9 - 90) * Math.PI / 180, a1 = a0 + 18 * Math.PI / 180;
      const ring = (r0, r1, col) => { x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r1, a0, a1); x.arc(cx, cy, r0, a1, a0, true); x.fill(); };
      const even = i % 2 === 0;
      ring(0, R * 170 / 170, even ? '#111' : '#f3e3c3'); ring(R * 99 / 170, R * 107 / 170, even ? '#d62828' : '#2a9d8f'); ring(R * 162 / 170, R, even ? '#d62828' : '#2a9d8f');
      x.fillStyle = '#fff'; x.font = 'bold 12px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle';
      const am = (a0 + a1) / 2; x.fillText(SECT[i], cx + Math.cos(am) * (R + 11), cy + Math.sin(am) * (R + 11));
    }
    x.fillStyle = '#2a9d8f'; x.beginPath(); x.arc(cx, cy, R * 16 / 170, 0, 7); x.fill(); x.fillStyle = '#d62828'; x.beginPath(); x.arc(cx, cy, R * 6.35 / 170, 0, 7); x.fill();
    for (const [px, py] of throws) { x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(cx + px * R, cy + py * R, 4, 0, 7); x.fill(); x.strokeStyle = '#000'; x.stroke(); }
    if (!over) { const ax = cx + aim[0] * R, ay = cy + aim[1] * R; x.strokeStyle = holding ? '#7CFF4F' : '#fff'; x.lineWidth = 2; x.beginPath(); x.arc(ax, ay, 10, 0, 7); x.moveTo(ax - 16, ay); x.lineTo(ax + 16, ay); x.moveTo(ax, ay - 16); x.lineTo(ax, ay + 16); x.stroke(); }
    g.info.textContent = `Runde ${Math.min(3, round)}/3 · Pfeil ${Math.min(3, dart + 1)}/3 · Du ${me} : ${them} ${foe.name}${last ? ' · ' + last : ''}`;
    raf = requestAnimationFrame(draw);
  }
  const foeRound = () => { let s = 0; for (let k = 0; k < 3; k++) { const sp = 0.42 - foe.skill * 0.3, a = Math.random() * 6.283, r = Math.abs(randn()) * sp; s += dartScore(Math.cos(a) * r, Math.sin(a) * r - 0.62 * (Math.random() < foe.skill ? 1 : 0.4))[0]; } return s; };
  function release() {
    if (!holding || over) return; holding = false;
    const p = [aim[0] + randn() * 0.02, aim[1] + randn() * 0.02]; throws.push(p);
    const [s, l] = dartScore(p[0], p[1]); me += s; last = `${l}${s ? ` (+${s})` : ''}`; dart++; hold = 0;
    if (dart === 3) {
      themLast = foeRound(); them += themLast;
      g.msg.textContent = `Runde ${round}: ${foe.name} wirft ${themLast} Punkte.`;
      dart = 0; round++;
      if (round > 3) { over = true; cancelAnimationFrame(raf); draw(performance.now()); cancelAnimationFrame(raf); const win = me > them; endScreen(g, win ? `Gewonnen! ${me} : ${them}` : me === them ? `Unentschieden ${me} : ${them}` : `Verloren ${me} : ${them}`, win, () => darts(opt, done), done, { win, score: me }); return; }
      setTimeout(() => { if (!over) throws = []; }, 900);
    }
  }
  c.onpointerdown = (e) => { e.preventDefault(); if (!over) { holding = true; hold = 0; } };
  c.onpointerup = c.onpointerleave = c.onpointercancel = (e) => { e.preventDefault(); release(); };
  g.x.onclick = () => { over = true; cancelAnimationFrame(raf); g.o.remove(); done({ win: false, score: me, quit: true }); };
  raf = requestAnimationFrame(draw);
}
function randn() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

// =====================================================================================
// BILLARD: Trickshot-Challenge. Ziehen (wie eine Schleuder) zum Zielen, loslassen zum Stoßen.
// =====================================================================================
export function pool(opt, done) {
  const g = ov('🎱 Billard', ''), W = 600, H = 330, { c, x } = canvas(g.stage, W, H);
  const B = { x0: 30, x1: 570, z0: 30, z1: 300 }, r = 9, PR = 17;
  const pockets = [[B.x0, B.z0], [300, B.z0 - 4], [B.x1, B.z0], [B.x0, B.z1], [300, B.z1 + 4], [B.x1, B.z1]];
  const cols = ['#ffd23f', '#3a86ff', '#e63946', '#7b2cbf', '#ff8a00', '#2a9d8f', '#8d4b2b'];
  const limit = opt.shots || 14;
  let balls, shots = 0, potted = 0, drag = null, moving = false, raf = 0, over = false;
  const reset = () => {
    balls = [{ x: 150, y: 165, vx: 0, vy: 0, c: '#fff', cue: true }];
    let k = 0; for (let row = 0; row < 4; row++) for (let i = 0; i <= row; i++) { if (k >= 7) break; balls.push({ x: 400 + row * 17, y: 165 + (i - row / 2) * 19, vx: 0, vy: 0, c: cols[k++] }); }
  };
  reset();
  g.msg.textContent = `Locht alle 7 Kugeln mit höchstens ${limit} Stößen ein. Finger auf den Tisch, nach hinten ziehen (wie eine Schleuder) und loslassen. Weiße versenkt = ein Stoß Strafe.`;
  const cue = () => balls.find((b) => b.cue);
  function step(dt) {
    for (const b of balls) { b.x += b.vx * dt; b.y += b.vy * dt; const f = Math.pow(0.55, dt); b.vx *= f; b.vy *= f; const sp = Math.hypot(b.vx, b.vy); if (sp < 4) { b.vx = 0; b.vy = 0; } }
    for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
      const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d < 2 * r && d > 0) { const nx = dx / d, ny = dy / d, ov2 = (2 * r - d) / 2; a.x -= nx * ov2; a.y -= ny * ov2; b.x += nx * ov2; b.y += ny * ov2;
        const p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (p > 0) { a.vx -= p * nx; a.vy -= p * ny; b.vx += p * nx; b.vy += p * ny; } }
    }
    for (const b of balls.slice()) {
      if (pockets.some(([px, py]) => Math.hypot(b.x - px, b.y - py) < PR)) {
        if (b.cue) { shots++; b.x = 150; b.y = 165; b.vx = b.vy = 0; g.msg.textContent = 'Weiße versenkt – ein Stoß Strafe!'; }
        else { balls.splice(balls.indexOf(b), 1); potted++; g.msg.textContent = `Versenkt! Noch ${7 - potted}.`; }
        continue;
      }
      if (b.x < B.x0 + r) { b.x = B.x0 + r; b.vx = Math.abs(b.vx) * 0.8; } if (b.x > B.x1 - r) { b.x = B.x1 - r; b.vx = -Math.abs(b.vx) * 0.8; }
      if (b.y < B.z0 + r) { b.y = B.z0 + r; b.vy = Math.abs(b.vy) * 0.8; } if (b.y > B.z1 - r) { b.y = B.z1 - r; b.vy = -Math.abs(b.vy) * 0.8; }
    }
  }
  function draw() {
    x.fillStyle = '#5a3a1e'; x.fillRect(0, 0, W, H); x.fillStyle = '#1f7a4d'; x.fillRect(B.x0, B.z0, B.x1 - B.x0, B.z1 - B.z0);
    x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(150, B.z0, 1, B.z1 - B.z0);
    for (const [px, py] of pockets) { x.fillStyle = '#0b0b0b'; x.beginPath(); x.arc(px, py, PR - 2, 0, 7); x.fill(); }
    const q = cue();
    if (drag && q && !moving) {
      const dx = q.x - drag[0], dy = q.y - drag[1], L = Math.min(160, Math.hypot(dx, dy)), a = Math.atan2(dy, dx);
      x.strokeStyle = 'rgba(255,255,255,.6)'; x.setLineDash([6, 6]); x.beginPath(); x.moveTo(q.x, q.y); x.lineTo(q.x + Math.cos(a) * 420, q.y + Math.sin(a) * 420); x.stroke(); x.setLineDash([]);
      x.strokeStyle = '#e9c46a'; x.lineWidth = 5; x.beginPath(); x.moveTo(q.x - Math.cos(a) * (14 + L * 0.5), q.y - Math.sin(a) * (14 + L * 0.5)); x.lineTo(q.x - Math.cos(a) * (200 + L * 0.5), q.y - Math.sin(a) * (200 + L * 0.5)); x.stroke(); x.lineWidth = 1;
      x.fillStyle = '#fff'; x.font = 'bold 13px system-ui'; x.fillText(`Kraft ${Math.round(L / 1.6)} %`, 40, 22);
    }
    for (const b of balls) { x.fillStyle = b.c; x.beginPath(); x.arc(b.x, b.y, r, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(b.x - 3, b.y - 3, 3, 0, 7); x.fill(); }
    g.info.textContent = `Stöße ${shots}/${limit} · versenkt ${potted}/7`;
  }
  function loop(now) {
    const dt = Math.min(0.033, (now - (loop.l || now)) / 1000); loop.l = now;
    for (let k = 0; k < 8; k++) step(dt / 8);
    moving = balls.some((b) => b.vx || b.vy);
    draw();
    if (!moving && !over) {
      if (potted === 7) { over = true; endScreen(g, `Abgeräumt mit ${shots} Stößen!`, true, () => pool(opt, done), done, { win: true, score: limit - shots }); return; }
      if (shots >= limit) { over = true; endScreen(g, `Keine Stöße mehr – ${potted} von 7 versenkt.`, false, () => pool(opt, done), done, { win: false, score: potted }); return; }
    }
    raf = requestAnimationFrame(loop);
  }
  c.onpointerdown = (e) => { if (moving || over) return; drag = pos(c, e, W, H); c.setPointerCapture(e.pointerId); };
  c.onpointermove = (e) => { if (drag) drag = pos(c, e, W, H); };
  c.onpointerup = (e) => {
    if (!drag || moving) { drag = null; return; } const q = cue(); const dx = q.x - drag[0], dy = q.y - drag[1], L = Math.min(160, Math.hypot(dx, dy)); drag = null;
    if (L < 8) return; q.vx = dx / Math.hypot(dx, dy) * L * 7; q.vy = dy / Math.hypot(dx, dy) * L * 7; shots++;
  };
  g.x.onclick = () => { over = true; cancelAnimationFrame(raf); g.o.remove(); done({ win: false, quit: true }); };
  raf = requestAnimationFrame(loop);
}

// =====================================================================================
// FLIPPER: linke/rechte Bildschirmhälfte = linker/rechter Flipper. 3 Kugeln.
// =====================================================================================
export function pinball(opt, done) {
  const g = ov('🕹️ Flipper „Nice City Nights“', ''), W = 440, H = 640, { c, x } = canvas(g.stage, W, H);
  g.stage.classList.add('tall'); g.o.classList.add('pin');
  const seg = (ax, ay, bx, by, o = {}) => ({ ax, ay, bx, by, ...o });
  // Rundbogen oben aus Segmenten
  const arc = []; { const cx = 220, cy = 150, rx = 206, ry = 125; let px = 14, py = 150; for (let k = 1; k <= 14; k++) { const a = Math.PI - k / 14 * Math.PI; const nx = cx + Math.cos(a) * rx * (k === 14 ? 1.0 : 1), ny = cy - Math.sin(a) * ry; arc.push(seg(px, py, Math.min(nx, 426), ny)); px = Math.min(nx, 426); py = ny; } }
  const walls = [seg(14, 540, 14, 150), ...arc, seg(426, 150, 426, 630), seg(400, 600, 400, 190), seg(400, 630, 426, 630),
    seg(14, 540, 132, 580), seg(400, 540, 308, 580),                       // Einlaufbahnen zu den Flippern
    seg(170, 52, 170, 92), seg(220, 46, 220, 92), seg(270, 52, 270, 92),   // Rollover-Gassen oben
    seg(52, 440, 52, 520), seg(52, 520, 106, 548), seg(362, 440, 362, 520), seg(362, 520, 308, 548)];   // Slingshot-Rückseiten
  const kickers = [seg(52, 440, 106, 548, { k: 1 }), seg(362, 440, 308, 548, { k: 1 })];
  const gate = seg(400, 190, 426, 160);   // Einbahn-Klappe: Kugel kann nicht zurück in die Abschussbahn
  const bumpers = [{ x: 150, y: 190, r: 24 }, { x: 280, y: 190, r: 24 }, { x: 215, y: 270, r: 24 }, { x: 90, y: 330, r: 11, p: 50 }, { x: 330, y: 330, r: 11, p: 50 }];
  const targets = [0, 1, 2].map((i) => ({ x: 22, y: 250 + i * 46, hit: false }));
  const lanes = [{ x: 145, on: false }, { x: 195, on: false }, { x: 245, on: false }, { x: 295, on: false }];
  const fl = [{ px: 132, py: 580, L: 80, dir: 1, a: 0.5, w: 0, up: false }, { px: 308, py: 580, L: 80, dir: -1, a: 0.5, w: 0, up: false }];
  const tip = (f) => { const an = f.dir > 0 ? f.a : Math.PI - f.a; return [f.px + Math.cos(an) * f.L, f.py + Math.sin(an) * f.L]; };
  let ball = null, balls = 3, score = 0, mult = 1, launch = 0, charging = false, raf = 0, over = false, lit = {}, save = 0, trail = [], flash = 0, flashTxt = '';
  const R = 8;
  const newBall = () => { ball = { x: 413, y: 612, vx: 0, vy: 0, inLane: true, out: false }; trail = []; };
  g.o._dbg = () => ({ ball, balls, score });
  newBall();
  g.msg.textContent = 'Start halten und loslassen = Kugel abschießen. Linke/rechte Bildschirmseite oder ◀ ▶ = Flipper.';
  const say = (t) => { flash = 1.6; flashTxt = t; };
  function collideSeg(ax, ay, bx, by, thick, vsFn, e) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy; let t = ((ball.x - ax) * dx + (ball.y - ay) * dy) / L2; t = Math.max(0, Math.min(1, t));
    const qx = ax + dx * t, qy = ay + dy * t, nx0 = ball.x - qx, ny0 = ball.y - qy, d = Math.hypot(nx0, ny0);
    if (d >= R + thick || d === 0) return null;
    const nx = nx0 / d, ny = ny0 / d; ball.x = qx + nx * (R + thick); ball.y = qy + ny * (R + thick);
    const vs = vsFn ? vsFn(qx, qy) : [0, 0]; let rvx = ball.vx - vs[0], rvy = ball.vy - vs[1]; const vn = rvx * nx + rvy * ny;
    if (vn < 0) { rvx -= (1 + e) * vn * nx; rvy -= (1 + e) * vn * ny; ball.vx = rvx + vs[0]; ball.vy = rvy + vs[1]; }
    return [nx, ny, vn];
  }
  const add = (p) => { score += p * mult; };
  function physics(dt) {
    for (const f of fl) { const target = f.up ? -0.5 : 0.5, sp = 24; const old = f.a; f.a += Math.sign(target - f.a) * Math.min(Math.abs(target - f.a), sp * dt); f.w = (f.a - old) / dt; }
    if (!ball) return;
    if (ball.inLane && !ball.vy) return;
    ball.vy += 900 * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt;
    const sp = Math.hypot(ball.vx, ball.vy); if (sp > 1500) { ball.vx *= 1500 / sp; ball.vy *= 1500 / sp; }
    for (const w of walls) collideSeg(w.ax, w.ay, w.bx, w.by, 2, null, 0.45);
    if (ball.out) collideSeg(gate.ax, gate.ay, gate.bx, gate.by, 2, null, 0.3);
    for (const k of kickers) { const h = collideSeg(k.ax, k.ay, k.bx, k.by, 2, null, 0.4); if (h && h[2] < -60) { ball.vx += h[0] * 420; ball.vy += h[1] * 420; add(30); lit['k' + k.ax] = 0.12; } }
    for (const b of bumpers) {
      const dx = ball.x - b.x, dy = ball.y - b.y, d = Math.hypot(dx, dy);
      if (d < b.r + R) { const nx = dx / d, ny = dy / d; ball.x = b.x + nx * (b.r + R); ball.y = b.y + ny * (b.r + R); const vn = ball.vx * nx + ball.vy * ny; if (vn < 0) { ball.vx -= 2 * vn * nx; ball.vy -= 2 * vn * ny; } const s = Math.max(b.p ? 420 : 600, Math.hypot(ball.vx, ball.vy)); const kk = s / (Math.hypot(ball.vx, ball.vy) || 1); ball.vx *= kk; ball.vy *= kk; add(b.p || 100); lit[bumpers.indexOf(b)] = 0.15; }
    }
    for (const t of targets) { const h = collideSeg(t.x, t.y - 16, t.x, t.y + 16, 4, null, 0.5); if (h && !t.hit) { t.hit = true; add(150); if (targets.every((q) => q.hit)) { add(1000); say('ZIELE KOMPLETT +1000'); setTimeout(() => targets.forEach((q) => (q.hit = false)), 900); } } }
    for (const f of fl) {
      const [tx, ty] = tip(f), ang = f.dir > 0 ? f.a : Math.PI - f.a, wv = f.dir > 0 ? f.w : -f.w;
      collideSeg(f.px, f.py, tx, ty, 6, (qx, qy) => { const s = Math.hypot(qx - f.px, qy - f.py); return [-Math.sin(ang) * wv * s, Math.cos(ang) * wv * s]; }, 0.3);
    }
    // Rollover-Gassen
    if (ball.y > 55 && ball.y < 90) for (const ln of lanes) if (Math.abs(ball.x - ln.x) < 12 && !ln.on) { ln.on = true; add(100); if (lanes.every((q) => q.on)) { mult = Math.min(5, mult + 1); say(`MULTIPLIKATOR ×${mult}`); setTimeout(() => lanes.forEach((q) => (q.on = false)), 700); } }
    // Sicherheitsnetz gegen Durchrutschen
    if (!ball.out && ball.x < 396) { ball.out = true; save = 6; }
    if (ball.out && ball.x > 400 - R && ball.y > 185) { ball.x = 400 - R - 1; ball.vx = -Math.abs(ball.vx) * 0.5; }
    if (ball.x < 14 + R) { ball.x = 14 + R + 0.5; ball.vx = Math.abs(ball.vx) * 0.5; }
    if (ball.x > 426 - R) { ball.x = 426 - R - 0.5; ball.vx = -Math.abs(ball.vx) * 0.5; }
    if (ball.y < 26 + R) { ball.y = 26 + R + 0.5; ball.vy = Math.abs(ball.vy) * 0.5; }
    ball.inLane = !ball.out && ball.x > 400;
    if (ball.inLane && ball.y > 600 && Math.abs(ball.vy) < 120) { ball.y = 612; ball.vy = 0; ball.vx = 0; }
    if (ball.y > H + 20) {
      if (save > 0) { newBall(); say('KUGEL GERETTET'); return; }
      balls--; mult = 1; if (balls > 0) { newBall(); say(`Noch ${balls} Kugel${balls > 1 ? 'n' : ''}`); } else { over = true; ball = null; }
    }
  }
  function draw() {
    const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2b0f4c'); gr.addColorStop(1, '#0c1d3d'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    // Spielfeld-Deko
    x.save(); x.globalAlpha = 0.18; x.fillStyle = '#ff2fa0'; x.beginPath(); x.arc(215, 420, 90, 0, 7); x.fill(); x.restore();
    x.fillStyle = 'rgba(255,47,160,.35)'; x.font = 'bold 34px system-ui'; x.textAlign = 'center'; x.fillText('NICE CITY', 207, 410); x.font = 'bold 20px system-ui'; x.fillText('NIGHTS', 207, 436);
    x.fillStyle = mult > 1 ? '#ffd23f' : 'rgba(255,255,255,.25)'; x.font = 'bold 18px system-ui'; x.fillText(`×${mult}`, 207, 470);
    // Rollover-Lichter
    for (const ln of lanes) { x.fillStyle = ln.on ? '#7CFF4F' : 'rgba(124,255,79,.18)'; x.beginPath(); x.arc(ln.x, 74, 6, 0, 7); x.fill(); }
    // Wände
    x.strokeStyle = '#00e5ff'; x.lineWidth = 4; x.lineCap = 'round'; x.shadowColor = '#00e5ff'; x.shadowBlur = 8;
    for (const w of walls) { x.beginPath(); x.moveTo(w.ax, w.ay); x.lineTo(w.bx, w.by); x.stroke(); }
    x.shadowBlur = 0; if (ball && ball.out) { x.strokeStyle = '#ffd23f'; x.lineWidth = 3; x.beginPath(); x.moveTo(gate.ax, gate.ay); x.lineTo(gate.bx, gate.by); x.stroke(); }
    // Slingshots
    for (const k of kickers) { x.fillStyle = (lit['k' + k.ax] || 0) > 0 ? '#ffffff' : 'rgba(255,47,160,.55)'; x.beginPath(); x.moveTo(k.ax, k.ay); x.lineTo(k.bx, k.by); x.lineTo(k.ax, k.by - 28); x.closePath(); x.fill(); x.strokeStyle = '#ff2fa0'; x.lineWidth = 4; x.beginPath(); x.moveTo(k.ax, k.ay); x.lineTo(k.bx, k.by); x.stroke(); }
    // Ziele
    for (const t of targets) { x.fillStyle = t.hit ? '#3a3a3a' : '#ffd23f'; x.fillRect(t.x - 5, t.y - 16, 10, 32); }
    // Bumper
    bumpers.forEach((b, i) => { const on = (lit[i] || 0) > 0; const rg = x.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, 2, b.x, b.y, b.r); rg.addColorStop(0, '#fff'); rg.addColorStop(1, on ? '#fff' : (b.p ? '#ffd23f' : '#ff2fa0')); x.fillStyle = rg; x.beginPath(); x.arc(b.x, b.y, b.r, 0, 7); x.fill(); x.strokeStyle = on ? '#ffd23f' : '#fff'; x.lineWidth = on ? 5 : 2; x.stroke(); });
    // Flipper
    x.lineCap = 'round'; for (const f of fl) { const [tx, ty] = tip(f); x.strokeStyle = '#7a5c00'; x.lineWidth = 15; x.beginPath(); x.moveTo(f.px, f.py); x.lineTo(tx, ty); x.stroke(); x.strokeStyle = '#ffd23f'; x.lineWidth = 11; x.beginPath(); x.moveTo(f.px, f.py); x.lineTo(tx, ty); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(f.px, f.py, 4, 0, 7); x.fill(); }
    x.lineCap = 'butt';
    // Abschussfeder
    x.fillStyle = '#555'; x.fillRect(404, 622 + launch * 6, 18, 8); if (charging) { x.fillStyle = '#7CFF4F'; x.fillRect(404, 620 - launch * 90, 18, launch * 90); }
    // Kugel mit Schweif
    if (ball) { trail.push([ball.x, ball.y]); if (trail.length > 8) trail.shift(); trail.forEach(([tx, ty], i) => { x.fillStyle = `rgba(200,230,255,${i / 30})`; x.beginPath(); x.arc(tx, ty, R * i / 8, 0, 7); x.fill(); });
      const bg = x.createRadialGradient(ball.x - 3, ball.y - 3, 1, ball.x, ball.y, R); bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#8d99ae'); x.fillStyle = bg; x.beginPath(); x.arc(ball.x, ball.y, R, 0, 7); x.fill(); }
    if (save > 0 && ball && ball.out) { x.fillStyle = '#7CFF4F'; x.font = 'bold 12px system-ui'; x.fillText('BALL SAVE', 220, 590); }
    if (flash > 0) { x.globalAlpha = Math.min(1, flash); x.fillStyle = '#fff'; x.font = 'bold 22px system-ui'; x.fillText(flashTxt, 210, 520); x.globalAlpha = 1; }
    x.textAlign = 'left';
    g.info.textContent = `Punkte ${score} · Kugeln ${Math.max(0, balls)}${mult > 1 ? ` · ×${mult}` : ''}`;
  }
  function loop(now) {
    const dt = Math.min(0.033, (now - (loop.l || now)) / 1000); loop.l = now;
    if (charging) launch = Math.min(1, launch + dt * 0.9);
    if (save > 0 && ball && ball.out) save -= dt; flash -= dt;
    for (let k = 0; k < 12; k++) physics(dt / 12);
    for (const k in lit) lit[k] -= dt;
    draw();
    if (over) { fin(); const win = score >= (opt.goal || 3000); endScreen(g, `${score} Punkte${win ? ' – Highscore-Ziel geschafft!' : ` (Ziel: ${opt.goal || 3000})`}`, win, () => pinball(opt, d0), d0, { win, score }); return; }
    raf = requestAnimationFrame(loop);
  }
  const btn = document.createElement('button'); btn.className = 'pb main'; btn.textContent = '🚀 Start (halten)'; g.ctl.appendChild(btn);
  const startDown = () => { if (ball && ball.inLane && !ball.vy) { charging = true; launch = 0.15; } };
  const startUp = () => { if (charging) { charging = false; ball.vy = -(1150 + launch * 500); } };
  btn.onpointerdown = startDown; btn.onpointerup = btn.onpointerleave = startUp;
  // Flipper: ganze Bildschirmhälften (auch neben dem Spielfeld) plus große Tasten unten
  const flipAt = (e, v) => { if (e.target.closest('button')) return; e.preventDefault(); fl[e.clientX < innerWidth / 2 ? 0 : 1].up = v; };
  g.o.addEventListener('pointerdown', (e) => flipAt(e, true));
  const rel = (e) => { if (e.target.closest && e.target.closest('button.mgFlip')) return; fl[0].up = false; fl[1].up = false; };
  g.o.addEventListener('pointerup', rel); g.o.addEventListener('pointercancel', rel);
  for (const [i, t] of [[0, '◀'], [1, '▶']]) { const b = document.createElement('button'); b.className = 'mgFlip ' + (i ? 'r' : 'l'); b.textContent = t; b.onpointerdown = (e) => { e.preventDefault(); fl[i].up = true; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => { fl[i].up = false; }; g.o.appendChild(b); }
  const kd = (e) => { if (e.key === 'ArrowLeft' || e.key === 'a') fl[0].up = e.type === 'keydown'; if (e.key === 'ArrowRight' || e.key === 'd') fl[1].up = e.type === 'keydown'; if (e.key === ' ' || e.key === 'ArrowDown') (e.type === 'keydown' ? startDown : startUp)(); };
  addEventListener('keydown', kd); addEventListener('keyup', kd);
  const fin = () => { removeEventListener('keydown', kd); removeEventListener('keyup', kd); g.o.querySelectorAll('.mgFlip').forEach((b) => b.remove()); };
  const d0 = done;
  g.x.onclick = () => { over = true; cancelAnimationFrame(raf); fin(); g.o.remove(); d0({ win: false, score, quit: true }); };
  raf = requestAnimationFrame(loop);
}

// =====================================================================================
// SCHACH gegen den Computer (vollständige Regeln, Umwandlung immer zur Dame)
// =====================================================================================
const VAL = { p: 100, n: 310, b: 320, r: 500, q: 900, k: 0 };
const N8 = [-17, -15, -10, -6, 6, 10, 15, 17], KD = [-9, -8, -7, -1, 1, 7, 8, 9];
const col = (p) => (p === p.toUpperCase() ? 'w' : 'b');
const fx = (s) => s & 7, fy = (s) => s >> 3;
function attacked(b, sq, by) {
  const X = fx(sq), Y = fy(sq);
  const at = (x, y) => (x >= 0 && x < 8 && y >= 0 && y < 8 ? b[y * 8 + x] : null);
  const is = (p, t) => p && col(p) === by && p.toLowerCase() === t;
  const dy = by === 'w' ? 1 : -1;   // weiße Bauern greifen nach "oben" (kleineres y) an → stehen bei y+1
  if (is(at(X - 1, Y + dy), 'p') || is(at(X + 1, Y + dy), 'p')) return true;
  for (const [ax, ay] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) if (is(at(X + ax, Y + ay), 'n')) return true;
  for (let ax = -1; ax <= 1; ax++) for (let ay = -1; ay <= 1; ay++) if ((ax || ay) && is(at(X + ax, Y + ay), 'k')) return true;
  for (const [ax, ay, t] of [[1, 0, 'r'], [-1, 0, 'r'], [0, 1, 'r'], [0, -1, 'r'], [1, 1, 'b'], [1, -1, 'b'], [-1, 1, 'b'], [-1, -1, 'b']]) {
    let x2 = X + ax, y2 = Y + ay;
    while (x2 >= 0 && x2 < 8 && y2 >= 0 && y2 < 8) { const p = b[y2 * 8 + x2]; if (p) { if (col(p) === by && (p.toLowerCase() === t || p.toLowerCase() === 'q')) return true; break; } x2 += ax; y2 += ay; }
  }
  return false;
}
function pseudo(S) {
  const b = S.b, me = S.turn, out = [];
  for (let s = 0; s < 64; s++) {
    const p = b[s]; if (!p || col(p) !== me) continue;
    const t = p.toLowerCase(), X = fx(s), Y = fy(s);
    const push = (to, extra) => out.push({ f: s, t: to, ...extra });
    if (t === 'p') {
      const d = me === 'w' ? -1 : 1, Y1 = Y + d, start = me === 'w' ? 6 : 1;
      if (Y1 >= 0 && Y1 < 8 && !b[Y1 * 8 + X]) { push(Y1 * 8 + X); if (Y === start && !b[(Y + 2 * d) * 8 + X]) push((Y + 2 * d) * 8 + X, { dbl: true }); }
      for (const dx of [-1, 1]) { const X2 = X + dx; if (X2 < 0 || X2 > 7 || Y1 < 0 || Y1 > 7) continue; const to = Y1 * 8 + X2; if (b[to] && col(b[to]) !== me) push(to); else if (to === S.ep) push(to, { ep: true }); }
    } else if (t === 'n') {
      for (const [ax, ay] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) { const x2 = X + ax, y2 = Y + ay; if (x2 < 0 || x2 > 7 || y2 < 0 || y2 > 7) continue; const q = b[y2 * 8 + x2]; if (!q || col(q) !== me) push(y2 * 8 + x2); }
    } else if (t === 'k') {
      for (let ax = -1; ax <= 1; ax++) for (let ay = -1; ay <= 1; ay++) { if (!ax && !ay) continue; const x2 = X + ax, y2 = Y + ay; if (x2 < 0 || x2 > 7 || y2 < 0 || y2 > 7) continue; const q = b[y2 * 8 + x2]; if (!q || col(q) !== me) push(y2 * 8 + x2); }
      const row = me === 'w' ? 56 : 0, opp = me === 'w' ? 'b' : 'w';
      if (s === row + 4 && !attacked(b, s, opp)) {
        if (S.c.includes(me === 'w' ? 'K' : 'k') && !b[row + 5] && !b[row + 6] && !attacked(b, row + 5, opp) && !attacked(b, row + 6, opp)) push(row + 6, { castle: 'k' });
        if (S.c.includes(me === 'w' ? 'Q' : 'q') && !b[row + 3] && !b[row + 2] && !b[row + 1] && !attacked(b, row + 3, opp) && !attacked(b, row + 2, opp)) push(row + 2, { castle: 'q' });
      }
    } else {
      const dirs = t === 'r' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : t === 'b' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      for (const [ax, ay] of dirs) { let x2 = X + ax, y2 = Y + ay; while (x2 >= 0 && x2 < 8 && y2 >= 0 && y2 < 8) { const q = b[y2 * 8 + x2]; if (q) { if (col(q) !== me) push(y2 * 8 + x2); break; } push(y2 * 8 + x2); x2 += ax; y2 += ay; } }
    }
  }
  return out;
}
function make(S, m) {
  const b = S.b.slice(), p = b[m.f], me = S.turn; let c = S.c;
  b[m.t] = p; b[m.f] = null;
  if (m.ep) b[m.t + (me === 'w' ? 8 : -8)] = null;
  if (p.toLowerCase() === 'p' && (fy(m.t) === 0 || fy(m.t) === 7)) b[m.t] = me === 'w' ? 'Q' : 'q';
  if (m.castle) { const row = me === 'w' ? 56 : 0; if (m.castle === 'k') { b[row + 5] = b[row + 7]; b[row + 7] = null; } else { b[row + 3] = b[row]; b[row] = null; } }
  if (p === 'K') c = c.replace(/[KQ]/g, ''); if (p === 'k') c = c.replace(/[kq]/g, '');
  for (const [sq, ch] of [[63, 'K'], [56, 'Q'], [7, 'k'], [0, 'q']]) if (m.f === sq || m.t === sq) c = c.replace(ch, '');
  return { b, turn: me === 'w' ? 'b' : 'w', c, ep: m.dbl ? (m.f + m.t) / 2 : -1 };
}
const kingSq = (b, me) => b.indexOf(me === 'w' ? 'K' : 'k');
function legal(S) { return pseudo(S).filter((m) => { const N = make(S, m); return !attacked(N.b, kingSq(N.b, S.turn), N.turn); }); }
const inCheck = (S) => attacked(S.b, kingSq(S.b, S.turn), S.turn === 'w' ? 'b' : 'w');
function evalS(S) {   // aus Sicht der Seite am Zug
  let v = 0;
  for (let s = 0; s < 64; s++) { const p = S.b[s]; if (!p) continue; const t = p.toLowerCase(), w = col(p) === 'w';
    const X = fx(s), Y = fy(s), cen = 3.5 - Math.max(Math.abs(X - 3.5), Math.abs(Y - 3.5));
    let sc = VAL[t] + (t === 'n' || t === 'b' ? cen * 6 : t === 'p' ? (w ? 6 - Y : Y - 1) * 6 + (X > 1 && X < 6 ? 4 : 0) : t === 'q' ? cen * 2 : 0);
    v += w ? sc : -sc; }
  return S.turn === 'w' ? v : -v;
}
function search(S, d, a, b2) {
  if (d === 0) return evalS(S);
  const ms = legal(S); if (!ms.length) return inCheck(S) ? -99999 - d : 0;
  ms.sort((m1, m2) => (S.b[m2.t] ? VAL[S.b[m2.t].toLowerCase()] : 0) - (S.b[m1.t] ? VAL[S.b[m1.t].toLowerCase()] : 0));
  for (const m of ms) { const v = -search(make(S, m), d - 1, -b2, -a); if (v >= b2) return v; if (v > a) a = v; }
  return a;
}
function bestMove(S, depth, noise) {
  const ms = legal(S); let best = null, bv = -1e9;
  for (const m of ms) { const v = -search(make(S, m), depth - 1, -1e9, 1e9) + Math.random() * noise; if (v > bv) { bv = v; best = m; } }
  return best;
}
export const chessDebug = { legal, make, inCheck, bestMove, start: () => ({ b: 'rnbqkbnrpppppppp'.split('').concat(Array(32).fill(null), 'PPPPPPPPRNBQKBNR'.split('')), turn: 'w', c: 'KQkq', ep: -1 }) };
export function chess(opt, done) {
  const g = ov('♟️ Schach', ''), W = 400, H = 400, { c, x } = canvas(g.stage, W, H), Q = W / 8;
  const lvl = opt.level || 'mittel', depth = { leicht: 1, mittel: 2, schwer: 3 }[lvl], noise = { leicht: 120, mittel: 25, schwer: 6 }[lvl];
  let S = chessDebug.start(), sel = -1, moves = [], last = null, over = false, thinking = false;
  const GL = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  g.msg.textContent = `Du spielst Weiß gegen ${opt.foe || 'Don Ernesto'} (${lvl}). Figur antippen, dann Zielfeld antippen.`;
  function draw() {
    for (let s = 0; s < 64; s++) {
      const X = fx(s), Y = fy(s); x.fillStyle = (X + Y) % 2 ? '#b58863' : '#f0d9b5';
      if (last && (s === last.f || s === last.t)) x.fillStyle = (X + Y) % 2 ? '#c9a95a' : '#f2e38b';
      if (s === sel) x.fillStyle = '#7fc97f';
      x.fillRect(X * Q, Y * Q, Q, Q);
      const p = S.b[s];
      if (p) { x.font = `${Q * 0.8}px "Segoe UI Symbol","Noto Sans Symbols 2","DejaVu Sans",serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.lineWidth = 2; x.strokeStyle = col(p) === 'w' ? '#000' : '#fff'; x.fillStyle = col(p) === 'w' ? '#fff' : '#111';
        x.strokeText(GL[p.toLowerCase()] + '︎', X * Q + Q / 2, Y * Q + Q / 2 + 3); x.fillText(GL[p.toLowerCase()] + '︎', X * Q + Q / 2, Y * Q + Q / 2 + 3); }
      if (moves.some((m) => m.t === s)) { x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.arc(X * Q + Q / 2, Y * Q + Q / 2, S.b[s] ? Q * 0.45 : Q * 0.14, 0, 7); x.fill(); }
    }
    x.fillStyle = 'rgba(0,0,0,.5)'; x.font = '10px system-ui'; for (let k = 0; k < 8; k++) { x.textAlign = 'left'; x.fillText('abcdefgh'[k], k * Q + 2, H - 6); x.fillText(String(8 - k), 2, k * Q + 8); }
    const mat = (w) => S.b.reduce((a, p) => a + (p && col(p) === w ? VAL[p.toLowerCase()] : 0), 0);
    g.info.textContent = `${S.turn === 'w' ? 'Du bist am Zug' : thinking ? 'Gegner denkt …' : 'Gegner am Zug'} · Material ${Math.round((mat('w') - mat('b')) / 100)}${inCheck(S) ? ' · SCHACH!' : ''}`;
  }
  function checkEnd() {
    if (legal(S).length) return false;
    over = true; const mate = inCheck(S), win = mate && S.turn === 'b';
    draw(); endScreen(g, mate ? (win ? 'Schachmatt – du gewinnst!' : 'Schachmatt – verloren.') : 'Patt – Remis.', win, () => chess(opt, done), done, { win, draw: !mate }); return true;
  }
  c.onpointerdown = (e) => {
    if (over || S.turn !== 'w' || thinking) return;
    const [px, py] = pos(c, e, W, H), s = Math.floor(py / Q) * 8 + Math.floor(px / Q);
    const mv = moves.find((m) => m.t === s);
    if (mv) {
      S = make(S, mv); last = mv; sel = -1; moves = []; draw(); if (checkEnd()) return;
      thinking = true; draw();
      setTimeout(() => { const m = bestMove(S, depth, noise); S = make(S, m); last = m; thinking = false; draw(); checkEnd(); }, 60);
      return;
    }
    if (S.b[s] && col(S.b[s]) === 'w') { sel = s; moves = legal(S).filter((m) => m.f === s); } else { sel = -1; moves = []; }
    draw();
  };
  g.x.onclick = () => { over = true; g.o.remove(); done({ win: false, quit: true }); };
  draw();
}
