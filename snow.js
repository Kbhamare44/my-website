/* A snowboarder going down an endless hill. Tap for a 360. */
UI.snow = c => {
  const g = c.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let W, H, t = 0, prev = 0, raf = 0, seen = false, air = -1, spray = [];
  const rnd = i => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); }, ground = x => H * .64 + (x - W * .36) * .36 + Math.sin((x + t * 230) / 95) * 7;
  const jump = () => { if (air < 0) air = 0; if (calm) draw(); };
  function tree(x, y, s) { g.fillStyle = '#17352f'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x, y - s * (1 - i * .24)); g.lineTo(x - s * (.17 + i * .07), y - s * (.52 - i * .2)); g.lineTo(x + s * (.17 + i * .07), y - s * (.52 - i * .2)); g.fill(); } g.fillStyle = '#4b2f1d'; g.fillRect(x - s * .03, y - s * .12, s * .06, s * .14); }
  function draw() {
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#7db6e0'); sky.addColorStop(1, '#e8f1f5'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    [['#a9c4d8', .1, .44, 150], ['#c9dbe7', .2, .54, 105]].forEach(([col, sp, base, w], k) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); const off = t * 230 * sp; for (let i = Math.floor(off / w) - 1; i * w - off < W + w; i++) { g.lineTo(i * w - off, H * (base + .02)); g.lineTo(i * w - off + w / 2, H * (base - .1 - rnd(i + k * 50) * .16)); } g.lineTo(W, H); g.fill(); });
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 6; x += 6) g.lineTo(x, ground(x)); g.lineTo(W + 6, H); g.fill();
    const gap = 125, o = t * 230; for (let i = Math.floor(o / gap) - 1; i * gap - o < W + 60; i++) { if (rnd(i) < .25) continue; const x = i * gap - o + rnd(i + 9) * 60; tree(x, ground(x) - 4, H * (.17 + rnd(i + 3) * .1)); }
    const x = W * .36, up = air < 0 ? 0 : Math.sin(air * Math.PI) * H * .27, spin = air < 0 ? 0 : air * Math.PI * 2, y = ground(x) - up, slope = Math.atan2(ground(x + 14) - ground(x - 14), 28), u = H / 5.4;
    if (air < 0) { g.strokeStyle = '#c5d6e2'; g.lineWidth = 3; g.beginPath(); for (let q = 0; q < x; q += 6) g.lineTo(q, ground(q) + 2); g.stroke(); }
    g.fillStyle = '#ffffff'; spray.forEach(p => { g.globalAlpha = p.l; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
    g.save(); g.translate(x, y - u * .5); g.rotate(slope * .8 + spin); g.translate(0, u * .5); g.lineCap = g.lineJoin = 'round'; const L = (p, w, col) => { g.strokeStyle = col; g.lineWidth = w * u; g.beginPath(); p.forEach(([a, b], i) => i ? g.lineTo(a * u, -b * u) : g.moveTo(a * u, -b * u)); g.stroke(); };
    const k = air < 0 ? Math.sin(t * 5) * .03 : -.08; L([[-.52, .1], [-.42, .03], [.42, .03], [.52, .1]], .07, '#c4202b'); L([[-.05, .47 + k], [-.2, .28], [-.24, .08]], .13, '#1d2a4d'); L([[-.05, .47 + k], [.2, .3], [.24, .08]], .13, '#24345f'); L([[-.05, .5 + k], [.04, .82 + k]], .24, '#f5b325'); L([[.03, .78 + k], [-.28, .74 + k], air < 0 ? [-.5, .84 + k] : [-.36, .3]], .1, '#d6930f'); L([[.05, .78 + k], [.32, .72 + k], [.5, .8 + k]], .1, '#f5b325'); g.fillStyle = '#1b0a38'; g.beginPath(); g.arc(.1 * u, -(1.02 + k) * u, .135 * u, 0, 7); g.fill(); g.fillStyle = '#b07a52'; g.beginPath(); g.arc(.15 * u, -(.98 + k) * u, .09 * u, -.9, 1.7); g.fill(); L([[.1, 1.04 + k], [.23, 1.03 + k]], .07, '#7be0f5'); g.restore();
    g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const sx = (rnd(i) * W - t * (60 + rnd(i + 5) * 90)) % W, sy = (rnd(i + 20) * H + t * (30 + rnd(i + 8) * 40)) % H; g.beginPath(); g.arc(sx < 0 ? sx + W : sx, sy, 1 + rnd(i + 40) * 1.6, 0, 7); g.fill(); }
  }
  function step(dt) { t += dt; if (air >= 0 && (air += dt / .95) >= 1) { air = -1; for (let i = 0; i < 16; i++) spray.push({ x: W * .36 - 10, y: ground(W * .36), vx: -60 - Math.random() * 160, vy: -Math.random() * 130, r: 1.5 + Math.random() * 3, l: 1 }); } if (air < 0 && Math.random() < .5) spray.push({ x: W * .36 - 22, y: ground(W * .36 - 22), vx: -120 - Math.random() * 90, vy: -Math.random() * 60, r: 1 + Math.random() * 2, l: .9 }); spray = spray.filter(p => (p.l -= dt * 1.8) > 0); spray.forEach(p => { p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }); }
  const loop = n => { const dt = Math.min(.034, (n - prev) / 1000 || 0); prev = n; if (W) { step(dt); draw(); } raf = seen ? requestAnimationFrame(loop) : 0; };
  new ResizeObserver(() => { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; W = r.width; H = r.height; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); draw(); }).observe(c);
  if (!calm) new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) { prev = performance.now(); raf = requestAnimationFrame(loop); } }).observe(c);
  c.onclick = jump; c.onkeydown = e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); jump(); } }; return { get air() { return air; } };
};
UI.hill = UI.snow(document.getElementById('snow'));
