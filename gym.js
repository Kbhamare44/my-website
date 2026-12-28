/* The Laurier Athletics gym: 100 student athletes, 15 referees, one button. Basketball is a shot meter, badminton is a rally.
   Distances are in metres, x from the middle of the scene and y up from the floor. */
UI.gym = (c, first = 'basketball') => {
  const g = c.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const INK = '#1b0a38', GOLD = '#f5b325', WHITE = '#fbf8ff', SKIN = ['#7a4a30', '#c08a62', '#dba981', '#5d3823', '#9c6845'], SHIRT = ['#6d48b5', '#5a37a3', '#7d59c2', '#4d2c92', '#c08f35'];
  const PERFECT = .72, GRAV = 9.8, HOOP = 2, RIM = 3.05, RR = .27, BR = .15, REACH = 2.25;
  let sport, W = 0, H = 0, S = 1, F = 0, now = 0, prev = 0, raf = 0, seen = false, cheer = 0, msg = '', hold = -1, wait = 0;
  let ball, shot, hoops = { made: 0, streak: 0, best: 0 }, bird, rally = { points: 0, n: 0, best: 0 }, me = { x: -2.1, swing: 9 }, opp = { x: 2.1, swing: 9 }, ref = 9;
  const X = x => W / 2 + x * S, Y = y => F - y * S, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

  // ---------- rules
  const HINT = { basketball: 'Hold, release in the gold', badminton: 'Tap to serve' };
  function reset() { hold = -1; wait = 0; ball = null; shot = null; msg = HINT[sport]; bird = { state: 'serve' }; rally.n = 0; me.x = -2.1; opp.x = 2.1; }
  function press() { if (sport === 'basketball') { if (!ball) { hold = 0; msg = ''; } } else swing(); }
  function release() {
    if (sport !== 'basketball' || hold < 0) return; const p = hold; hold = -1; const x = -1.72, y = 2.12, T = 1.02, tx = HOOP + (p - PERFECT) * 2.4;
    ball = { x, y, vx: (tx - x) / T, vy: (RIM - y + .5 * GRAV * T * T) / T, a: 0, t: 0 }; shot = { p, done: false, clean: true }; me.swing = 0;
  }
  function stepBall(dt) {
    const b = ball, py = b.y; b.t += dt; b.vy -= GRAV * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt * 3; const board = HOOP + RR + .13;
    if (b.vx > 0 && b.x + BR > board && b.x < board + .1 && b.y > RIM - .12 && b.y < RIM + .95) { b.x = board - BR; b.vx *= -.55; shot.clean = false; }
    if (!shot.done) for (const rx of [HOOP - RR, HOOP + RR]) { const dx = b.x - rx, dy = b.y - RIM, d = Math.hypot(dx, dy); if (d < BR) { const nx = dx / d, ny = dy / d, v = b.vx * nx + b.vy * ny; if (v < 0) { b.vx -= 1.55 * v * nx; b.vy -= 1.55 * v * ny; shot.clean = false; } b.x = rx + nx * BR; b.y = RIM + ny * BR; } }
    if (!shot.done && b.vy < 0 && py >= RIM && b.y < RIM && Math.abs(b.x - HOOP) < RR) { shot.done = true; b.vx *= .25; hoops.made++; hoops.streak++; hoops.best = Math.max(hoops.best, hoops.streak); msg = shot.clean ? 'Swish' : 'Good'; cheer = 1.7; ref = 0; }
    if (b.y < BR && b.vy < 0) { b.y = BR; b.vy *= -.6; b.vx *= .8; if (!shot.done && !shot.over) { shot.over = true; hoops.streak = 0; msg = shot.p < PERFECT ? 'Short' : 'Long'; } if (!wait) wait = .75; }
    if (b.t > 4) wait = .01;
  }
  const hitX = p => p === me ? me.x + .38 : opp.x - .38;
  function fly(to) { const from = to === opp ? me : opp; bird = { state: 'fly', to, x0: bird.x ?? hitX(from), y0: bird.y ?? REACH, t: 0, T: Math.max(.74, 1.3 - rally.n * .035), h: 1.15 + Math.random() * .6 }; to.goal = (to === me ? -1 : 1) * (1.75 + Math.random() * .65); bird.x1 = to.goal + (to === me ? .38 : -.38); }
  function swing() {
    if (me.swing < .34 || bird.state === 'over') return; me.swing = 0;
    if (bird.state === 'serve') { bird.x = me.x + .4; bird.y = 1.2; msg = 'Tap as the ring closes'; return fly(opp); }
    if (bird.state !== 'fly' || bird.to !== me) return; const off = (bird.t - 1) * bird.T; if (Math.abs(off) > .14) { msg = off < 0 ? 'Too early' : 'Too late'; return; }
    rally.n++; rally.best = Math.max(rally.best, rally.n);
    if (Math.abs(off) < .04 && rally.n > 2) { bird = { state: 'smash', x0: bird.x, y0: 2.35, t: 0, T: .42 }; msg = 'Smash'; return; }
    msg = 'Rally ' + rally.n; fly(opp);
  }
  function stepBird(dt) {
    const b = bird; [me, opp].forEach(p => { const home = p === me ? -2.1 : 2.1, goal = b.state === 'fly' && b.to === p ? p.goal : home; p.x += clamp(goal - p.x, -2.4 * dt, 2.4 * dt); });
    if (b.state === 'fly') {
      b.t += dt / b.T; const e = b.t < 1 ? 1 - Math.pow(1 - b.t, 1.45) : 1 + (b.t - 1) * .25; b.px = b.x; b.py = b.y; b.x = mix(b.x0, b.x1, e); b.y = mix(b.y0, REACH, Math.min(b.t, 1)) + 4 * b.h * b.t * (1 - b.t) * (b.t > 1 ? 1.4 : 1);
      if (b.to === opp && b.t >= 1) { opp.swing = 0; return fly(me); } if (b.y < .06) { b.y = .06; b.state = 'over'; msg = rally.n ? `Rally ended at ${rally.n}` : 'Missed'; wait = 1.2; }
    } else if (b.state === 'smash') { b.t += dt / b.T; const t = Math.min(1, b.t); b.px = b.x; b.py = b.y; b.x = mix(b.x0, 2.85, t); b.y = b.y0 * (1 - Math.pow(t, 1.8)) + .05; if (t === 1) { b.state = 'over'; rally.points++; cheer = 1.7; ref = 0; wait = 1.4; } }
  }
  function step(dt) {
    now += dt; me.swing += dt; opp.swing += dt; ref += dt; cheer = Math.max(0, cheer - dt); if (wait && (wait -= dt) <= 0) { wait = 0; if (sport === 'basketball') ball = null; else { bird = { state: 'serve' }; rally.n = 0; msg = 'Tap to serve'; } }
    if (sport === 'badminton') return stepBird(dt); if (hold >= 0 && (hold += dt / .95) >= 1) { hold = 1; release(); } if (ball) for (let i = 0; i < 4 && ball; i++) stepBall(dt / 4);
  }

  // ---------- drawing
  const line = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w * S; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.stroke(); };
  const disc = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(X(x), Y(y), r * S, 0, 7); g.fill(); };
  const joint = (a, b, l, bend) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy) || .01, l * 1.999), k = Math.sqrt(l * l - d * d / 4), m = Math.hypot(dx, dy) || .01; return [(a[0] + b[0]) / 2 - dy / m * k * bend, (a[1] + b[1]) / 2 + dx / m * k * bend]; };
  function figure(x, dir, o) { // o: hip height, lean, hands, kit, shorts, skin
    const at = (dx, y) => [x + dx * dir, y], hip = at(0, o.hip), sh = at(o.lean, o.hip + .56), head = at(o.lean * 1.45 + .03, o.hip + .83), feet = [at(-.2, .06), at(.2, .06)], arm = (h, back) => { const e = joint(sh, h, .31, back ? -dir : -dir); line([sh, e, h], .1, o.skin); line([sh, [mix(sh[0], e[0], .5), mix(sh[1], e[1], .5)]], .15, o.kit); };
    g.fillStyle = '#5b2f1040'; g.beginPath(); g.ellipse(X(x), Y(0) + .03 * S, .42 * S, .07 * S, 0, 0, 7); g.fill();
    if (o.back) arm(o.back, true);
    feet.forEach((f, i) => { const k = joint(hip, [f[0], f[1] + .05], .46, dir); line([hip, k, [f[0], f[1] + .05]], .13, i ? o.skin : o.dark); line([hip, [mix(hip[0], k[0], .85), mix(hip[1], k[1], .85)]], .2, o.shorts); line([f, [f[0] + .12 * dir, f[1]]], .1, o.shoe || WHITE); });
    line([hip, sh], .29, o.kit); if (o.stripes) for (let i = -1; i < 2; i++) line([[hip[0] + i * .09, hip[1]], [sh[0] + i * .09, sh[1] + .06]], .035, '#15131a');
    line([sh, at(o.lean * 1.3, o.hip + .7)], .1, o.skin); disc(...head, .135, o.skin); g.fillStyle = o.hair; g.beginPath(); g.arc(X(head[0]), Y(head[1]), .15 * S, dir > 0 ? Math.PI * .75 : Math.PI, dir > 0 ? Math.PI * 1.98 : Math.PI * 2.25); g.fill();
    arm(o.front);
  }
  const BALL = '#e8792b'; function drawBall(x, y, a) { g.save(); g.translate(X(x), Y(y)); g.rotate(a); const r = BR * S; g.fillStyle = BALL; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = '#5a2b0c'; g.lineWidth = Math.max(1.2, .018 * S); g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.moveTo(0, -r); g.lineTo(0, r); g.arc(-1.1 * r, 0, .75 * r, -.95, .95); g.moveTo(.66 * r, -.62 * r); g.arc(1.1 * r, 0, .75 * r, Math.PI + .95, Math.PI - .95, true); g.stroke(); g.restore(); }

  function room() {
    const back = Y(.42), rows = W < 600 ? 5 : 4, per = 100 / rows, gap = Math.min(W / (per + .6), .78 * S), k = Math.min(1, gap / (.4 * S)), rise = .43 * S * Math.max(.72, k);
    const wall = g.createLinearGradient(0, 0, 0, back); wall.addColorStop(0, '#2c0a63'); wall.addColorStop(1, '#3b1580'); g.fillStyle = wall; g.fillRect(0, 0, W, back);
    const top = back - rise * (rows + 1) - .1 * S; g.fillStyle = '#210749'; g.fillRect(0, top, W, back - top);
    const jump = (i, a) => calm || !cheer ? 0 : Math.abs(Math.sin(now * 8 + i * 1.9)) * a * S * Math.min(1, cheer), up = cheer > 0;
    const person = (i, x, y, shirt, skin, s) => { const u = S * k * s, j = jump(i, .16); y -= j; g.fillStyle = shirt; g.beginPath(); g.roundRect(x - .17 * u, y - .34 * u, .34 * u, .4 * u + j, [.13 * u, .13 * u, 0, 0]); g.fill(); g.strokeStyle = skin; g.lineCap = 'round'; g.lineWidth = .07 * u; if (up && i % 3) { g.beginPath(); g.moveTo(x - .15 * u, y - .26 * u); g.lineTo(x - .2 * u, y - .62 * u); g.moveTo(x + .15 * u, y - .26 * u); g.lineTo(x + .2 * u, y - .62 * u); g.stroke(); } g.fillStyle = skin; g.beginPath(); g.arc(x, y - .45 * u, .105 * u, 0, 7); g.fill(); g.fillStyle = '#1a0d22'; g.beginPath(); g.arc(x, y - .465 * u, .112 * u, Math.PI * (.95 + rnd(i) * .1), Math.PI * 2.05); g.fill(); };
    for (let r = rows; r > 0; r--) { const y = back - r * rise; for (let i = 0; i < per; i++) { const id = r * 40 + i; person(id, W / 2 + (i - (per - 1) / 2 + (r % 2 ? .22 : -.22)) * gap, y, SHIRT[Math.floor(rnd(id) * 5)], SKIN[Math.floor(rnd(id + 900) * 5)], .97 + rnd(id + 7) * .1); } g.fillStyle = '#47208c'; g.fillRect(0, y, W, rise * .24); g.fillStyle = '#2a0c5a'; g.fillRect(0, y + rise * .24, W, rise * .1); }
    g.fillStyle = '#2a0a5e59'; g.fillRect(0, top, W, back - top); const rg = Math.min(W / 15.6, .95 * S);
    for (let i = 0; i < 15; i++) { const x = W / 2 + (i - 7) * rg, u = S * k, j = jump(i + 500, .1); person(i + 500, x, back - .02 * S, '#e9e4ef', SKIN[Math.floor(rnd(i + 77) * 5)], 1.05); g.fillStyle = '#1c1722'; for (let n = -1; n < 2; n++) g.fillRect(x + n * .1 * u - .02 * u, back - .02 * S - j - .33 * u, .04 * u, .36 * u + j); }
    g.fillStyle = '#d9a262'; g.fillRect(0, back, W, H - back); g.fillStyle = '#c98f4f'; const ph = Math.max(5, .1 * S); for (let y = back, n = 0; y < H; y += ph, n++) { g.fillRect(0, y, W, 1); for (let x = rnd(n) * 160; x < W; x += 90 + rnd(n + x) * 130) g.fillRect(x, y, 1, ph); }
    g.fillStyle = '#4b1f96'; g.fillRect(0, back, W, .06 * S);
  }
  function scoreboard() {
    const w = Math.min(3.7 * S, W - 36), h = 1.12 * S, x = W / 2 - w / 2, y = Math.max(.12 * S, (Y(.42) - (W < 600 ? 6 : 5) * .36 * S - h) * .22), cells = sport === 'basketball' ? [['Made', hoops.made], ['Streak', hoops.streak], ['Best', hoops.best]] : [['Points', rally.points], ['Rally', rally.n], ['Best', rally.best]];
    g.fillStyle = '#12052b'; g.strokeStyle = GOLD; g.lineWidth = Math.max(2, .025 * S); g.beginPath(); g.roundRect(x, y, w, h, .08 * S); g.fill(); g.stroke(); g.textAlign = 'center';
    cells.forEach(([k, v], i) => { const cx = x + w * (i + .5) / 3; g.fillStyle = '#c9b8ea'; g.font = `500 ${Math.max(12, .15 * S)}px "Public Sans",sans-serif`; g.fillText(k, cx, y + .25 * S); g.fillStyle = GOLD; g.font = `600 ${.42 * S}px "Spline Sans Mono",monospace`; g.fillText(String(v).padStart(2, '0'), cx, y + .65 * S); });
    g.fillStyle = WHITE; g.font = `500 ${Math.max(13, .17 * S)}px "Spline Sans Mono",monospace`; g.fillText(msg, W / 2, y + .96 * S); g.textAlign = 'left';
  }
  const KIT = { kit: '#fbf8ff', shorts: '#e2d9f2', skin: '#b07a52', dark: '#94633f', hair: '#1a0d14', shoe: GOLD }, AWAY = { kit: GOLD, shorts: '#d6930f', skin: '#7a4a30', dark: '#633a24', hair: '#140b10' }, REF = { kit: '#f3eff8', shorts: '#1c1722', skin: '#dba981', dark: '#1c1722', hair: '#5b3a22', shoe: '#1c1722', stripes: true };
  const referee = x => { const up = ref < 1.5, y = up ? 2.05 : 1.0; figure(x, 1, { ...REF, hip: .92, lean: 0, front: [x + (up ? .16 : .2), y], back: [x - (up ? .16 : .2), y] }); };

  function court() {
    referee(.55); const h = X(HOOP), r = RIM; line([[HOOP + .9, 0], [HOOP + .9, 2.7], [HOOP + .46, r + .25]], .11, '#7c5bb8'); g.fillStyle = '#fbf8ff'; g.fillRect(X(HOOP + RR + .13), Y(r + .95), .08 * S, 1.07 * S); g.fillStyle = '#c4202b'; g.fillRect(X(HOOP + RR + .13), Y(r + .5), .035 * S, .42 * S);
    const p = Math.max(0, hold), after = ball && me.swing < .9, bend = hold >= 0 ? Math.min(1, p * 1.7) * (1 - clamp((p - .6) * 2.2, 0, .8)) : 0, lift = hold >= 0 ? clamp((p - .12) * 1.6, 0, 1) : 0, hip = .92 - .13 * bend + (after ? .05 : 0), x = me.x = -2.1;
    const hx = after ? .42 : mix(.36, .2, lift), hy = after ? 2.02 : mix(1.22, 1.93, lift) - .1 * bend; figure(x, 1, { ...KIT, hip, lean: .05, front: [x + hx, hy - (after ? 0 : .06)], back: after ? null : [x + hx + .06, hy - .1] }); if (!ball) drawBall(x + hx + .05, hy + .1, 0);
    if (ball) drawBall(ball.x, ball.y, ball.a); g.strokeStyle = '#ffffffd9'; g.lineWidth = Math.max(1.2, .018 * S); const sway = shot?.done && ball ? Math.sin(ball.t * 22) * .05 * S * Math.max(0, 1.9 - ball.t) : 0; g.beginPath(); for (let i = 0; i <= 5; i++) { const a = -RR + i * RR * .4, b = -RR * .55 + i * RR * .22; g.moveTo(h + a * S, Y(r)); g.lineTo(h + b * S + sway, Y(r - .4)); if (i < 5) { g.moveTo(h + (a + RR * .4) * S, Y(r)); g.lineTo(h + b * S + sway, Y(r - .4)); } } g.stroke(); line([[HOOP - RR, r], [HOOP + RR + .13, r]], .05, '#e2402f');
    if (hold >= 0) { const mx = X(x - .62), mh = 1.5 * S, my = Y(.5), w = .17 * S; g.fillStyle = '#12052b'; g.beginPath(); g.roundRect(mx - w / 2 - 3, my - mh - 3, w + 6, mh + 6, w); g.fill(); g.fillStyle = GOLD; g.fillRect(mx - w / 2, my - mh * (PERFECT + .055), w, mh * .11); g.fillStyle = '#ffffffb8'; g.beginPath(); g.roundRect(mx - w / 2, my - mh * p, w, mh * p, w / 2); g.fill(); g.fillStyle = WHITE; g.fillRect(mx - w / 2 - 5, my - mh * p - 2, w + 10, 4); }
  }
  function player(p, dir, kit) { const s = p.swing / .3, on = s < 1, a = on ? mix(2.5, -.1, Math.sin(s * Math.PI / 2)) : 1.05, hy = on ? mix(1.95, 1.75, s) : 1.2, hx = on ? mix(.05, .45, s) : .4, hand = [p.x + hx * dir, hy], tip = [hand[0] + Math.cos(a) * .4 * dir, hand[1] + Math.sin(a) * .4], mid = [hand[0] + Math.cos(a) * .55 * dir, hand[1] + Math.sin(a) * .55];
    figure(p.x, dir, { ...kit, hip: .86, lean: .07, front: hand, back: [p.x + (on ? .3 : .28) * dir, on ? 1.65 : 1.15] }); line([hand, tip], .035, INK); g.save(); g.translate(X(mid[0]), Y(mid[1])); g.rotate(-a * dir + (dir < 0 ? Math.PI : 0)); g.beginPath(); g.ellipse(0, 0, .19 * S, .14 * S, 0, 0, 7); g.fillStyle = '#ffffff40'; g.fill(); g.strokeStyle = WHITE; g.lineWidth = .03 * S; g.stroke(); g.restore(); }
  function badminton() {
    referee(-.55); player(opp, -1, AWAY); line([[0, 0], [0, 1.57]], .06, INK); g.fillStyle = '#ffffff3d'; g.fillRect(X(0) - .03 * S, Y(1.52), .06 * S, .72 * S); line([[-.02, 1.55], [.02, 1.55]], .09, WHITE); player(me, 1, KIT); const b = bird, serve = b.state === 'serve', x = serve ? me.x + .52 : b.x, y = serve ? 1.42 : b.y;
    if (b.state === 'fly' && b.to === me && b.t < 1.12) { const near = Math.abs(b.t - 1) * b.T < .14; g.strokeStyle = near ? GOLD : '#ffffffb8'; g.lineWidth = near ? .05 * S : .025 * S; g.beginPath(); g.arc(X(b.x1), Y(REACH), S * mix(.95, .19, clamp(b.t, 0, 1)), 0, 7); g.stroke(); }
    let a = Math.PI / 2; if (!serve && b.px != null && b.state !== 'over') a = Math.atan2(-(b.y - b.py), b.x - b.px); g.save(); g.translate(X(x), Y(y)); g.rotate(a); g.fillStyle = WHITE; g.beginPath(); g.moveTo(0, -.035 * S); g.lineTo(-.2 * S, -.1 * S); g.lineTo(-.2 * S, .1 * S); g.lineTo(0, .035 * S); g.fill(); g.fillStyle = GOLD; g.beginPath(); g.arc(.01 * S, 0, .05 * S, 0, 7); g.fill(); g.restore();
  }
  function draw() { if (!W) return; room(); scoreboard(); sport === 'basketball' ? court() : badminton(); }
  const loop = t => { const dt = Math.min(.034, (t - prev) / 1000 || 0); prev = t; step(dt); draw(); raf = seen ? requestAnimationFrame(loop) : 0; };
  const fit = () => { const r = c.getBoundingClientRect(); if (!r.width) return; const d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); S = Math.min(W / 6.1, H / 5.75); F = H - .62 * S; draw(); };

  c.tabIndex = 0; c.setAttribute('role', 'application'); c.onpointerdown = e => { if (e.button) return; press(); }; addEventListener('pointerup', release); c.onpointercancel = () => { if (hold >= 0) { hold = -1; msg = HINT[sport]; } }; c.oncontextmenu = e => e.preventDefault();
  c.onkeydown = e => { if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) press(); } }; c.onkeyup = e => { if (e.code === 'Space') release(); }; c.onblur = () => { if (hold >= 0) hold = -1; };
  const ro = new ResizeObserver(fit), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) { prev = performance.now(); raf = requestAnimationFrame(loop); } }); ro.observe(c); io.observe(c); document.fonts?.ready.then(draw);
  const api = { set(s) { sport = s; c.setAttribute('aria-label', s === 'basketball' ? 'Free throws in the gym. Hold space, then release when the meter reaches the gold.' : 'Badminton rally in the gym. Press space to serve, then again as the ring closes.'); reset(); draw(); }, stop() { seen = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointerup', release); }, get state() { return { sport, hold, ball, bird, hoops, rally, msg }; } };
  api.set(first); return api;
};

// The gym on the page, and the lockers
(() => {
  const { $, $$ } = UI, gym = UI.gym($('#gym')), tabs = $$('[data-sport]'), hint = { basketball: 'Hold to shoot, release in the gold.', badminton: 'Tap to swing as the ring closes.' };
  const pick = s => { gym.set(s); tabs.forEach(t => t.setAttribute('aria-pressed', t.dataset.sport === s)); $('#gym-hint').textContent = hint[s]; };
  tabs.forEach(t => t.onclick = () => pick(t.dataset.sport)); pick('basketball'); UI.court = gym;
  UI.play = s => { pick(s); $('.gym-bar').scrollIntoView(); $('#gym').focus({ preventScroll: true }); };
  $$('[data-play]').forEach(b => b.onclick = () => UI.play(b.dataset.play));
  $$('.locker').forEach(l => l.onclick = () => l.setAttribute('aria-expanded', l.classList.toggle('open')));
})();
