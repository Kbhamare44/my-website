/* Toronto from the lake, drawn from scratch. The sky follows the real sunrise and
   sunset in Toronto; the slider lets you change the time. */
(() => {
  const cv = document.getElementById('scene'), c = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const rgb = (a, o = 1) => `rgba(${a.map(Math.round).join()},${o})`;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // Toronto clock and sun
  function torontoNow() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date()).map(x => [x.type, +x.value]));
    return p;
  }
  const d = torontoNow();
  const utc = Date.UTC(d.year, d.month - 1, d.day), doy = (utc - Date.UTC(d.year, 0, 0)) / 864e5;
  const dst = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Toronto', timeZoneName: 'short' }).format(new Date(utc + 6e7)).includes('EDT');
  const lat = 43.65 * Math.PI / 180, dec = -23.44 * Math.PI / 180 * Math.cos(2 * Math.PI * (doy + 10) / 365);
  const half = 12 / Math.PI * Math.acos((Math.sin(-.0145) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec)));
  const noon = dst ? 13.3 : 12.3, SR = noon - half, SS = noon + half;

  const K = [
    [0, '#060b18', '#0c1630', '#1a2747'], [SR - 1.6, '#0b1430', '#1c2650', '#3a3a68'], [SR - .5, '#24376b', '#6f5f91', '#e39a80'],
    [SR + .35, '#5b86b8', '#dcae9f', '#ffcf94'], [SR + 1.6, '#83b7dd', '#bcd9ea', '#f4ead2'], [noon, '#7db6e0', '#b4d8ee', '#e6f0f2'],
    [SS - 1.6, '#86b5d8', '#c3d7e0', '#f6e2bd'], [SS - .25, '#486aa5', '#d08d8c', '#ffb166'], [SS + .5, '#26346c', '#8a5583', '#ee8260'],
    [SS + 1.4, '#101a3c', '#33315f', '#6d4a70'], [Math.min(23.5, SS + 2.8), '#070d1d', '#0f1a36', '#1f2c4e'], [24, '#060b18', '#0c1630', '#1a2747']
  ].map(k => [k[0], ...k.slice(1).map(hex)]);
  const skyAt = h => { let i = 0; while (i < K.length - 2 && h > K[i + 1][0]) i++; const t = clamp((h - K[i][0]) / (K[i + 1][0] - K[i][0])); return [1, 2, 3].map(j => mix(K[i][j], K[i + 1][j], t)); };
  const lum = a => { const [r, g, b] = a.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const nightAt = h => clamp(Math.max((SR + .3 - h) / 1.3, (h - SS + .5) / 1.3));

  const stars = Array.from({ length: 170 }, () => [rnd(), rnd() * .8, rnd() * 1.1 + .3, rnd() * 6]);
  const clouds = Array.from({ length: 7 }, () => ({ x: rnd() * 1.3, y: .1 + rnd() * .42, s: .6 + rnd() * .9, v: .0012 + rnd() * .002, p: Array.from({ length: 7 }, (_, i) => [(i - 3) * .32 + rnd() * .2, (rnd() - .5) * .35, .45 + rnd() * .5]) }));
  // skyline: [x centre, width, height] in units of the scene, back row then front row
  const far = [], near = [];
  for (let x = -.02; x < 1.02;) { const w = .014 + rnd() * .022, m = Math.exp(-(((x - .65) / .17) ** 2)); far.push({ x, w, h: .05 + m * (.14 + rnd() * .2) + rnd() * .03, top: rnd() }); x += w * (.8 + rnd() * .3); }
  for (let x = .02; x < 1;) { const w = .018 + rnd() * .026, m = Math.exp(-(((x - .66) / .2) ** 2)); near.push({ x, w, h: .022 + m * (.06 + rnd() * .13) + rnd() * .03, top: rnd() }); x += w * (.95 + rnd() * .55); }
  const lights = Array.from({ length: 5200 }, () => rnd());

  let W, H, dpr, horizon, city = document.createElement('canvas'), cc = city.getContext('2d'), hour, manual = false, visible = true, last = 0, dirty = true;

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; horizon = Math.round(H * (W < 600 ? .8 : .765)); city.width = W * dpr; city.height = horizon * dpr; dirty = true;
  }
  const X = x => W < 700 ? (x - .5) * 1.75 * W + W * .42 : x * W;       // zoom into downtown on phones
  const U = () => H * (W < 700 ? .37 : 1);

  function drawCity(sky, night) {
    const u = U(), sx = W < 700 ? 1.75 : 1; cc.setTransform(dpr, 0, 0, dpr, 0, 0); cc.clearRect(0, 0, W, horizon);
    const ink = [13, 24, 40]; let n = 0;
    const row = (list, col, on) => list.forEach(b => {
      const x = X(b.x), w = b.w * W * sx, h = b.h * u, y = horizon - h; cc.fillStyle = rgb(col); cc.fillRect(x, y, w, h + 1);
      if (b.top > .78) cc.fillRect(x + w * .25, y - h * .07, w * .5, h * .08);
      if (b.top < .16) cc.fillRect(x + w * .48, y - h * .16, 1.5, h * .17);
      const cw = 5, ch = 7;
      for (let wx = x + 3; wx < x + w - 3; wx += cw) for (let wy = y + 5; wy < horizon - 5; wy += ch) {
        const r = lights[n++ % lights.length];
        if (night > .04 && r < night * on) { cc.fillStyle = r * 97 % 1 > .8 ? `rgba(190,220,255,${.5 * night + .2})` : `rgba(255,${205 + (r * 311 % 1) * 35 | 0},${130 + (r * 173 % 1) * 60 | 0},${.55 * night + .3})`; cc.fillRect(wx, wy, 2.4, 3.2); }
      }
    });
    row(far, mix(mix(sky[2], sky[1], .4), ink, .38 + night * .06), .34);
    // the tower
    const tx = X(.535), th = u * (W < 700 ? .5 : .62), ty = horizon - th, col = mix(mix(sky[2], sky[1], .5), ink, .62 - night * .42).map((v, i) => v + ([150, 160, 190][i] - v) * night * .3); cc.fillStyle = rgb(col);
    const s = th / 100; cc.beginPath(); cc.moveTo(tx - 3.6 * s, horizon); cc.quadraticCurveTo(tx - 1.2 * s, horizon - 20 * s, tx - 1.05 * s, horizon - 62 * s); cc.lineTo(tx + 1.05 * s, horizon - 62 * s); cc.quadraticCurveTo(tx + 1.2 * s, horizon - 20 * s, tx + 3.6 * s, horizon); cc.fill();
    cc.beginPath(); cc.moveTo(tx - 1.2 * s, horizon - 60 * s); cc.lineTo(tx - 4.1 * s, horizon - 63 * s); cc.quadraticCurveTo(tx - 4.6 * s, horizon - 65 * s, tx - 3.6 * s, horizon - 66.6 * s); cc.lineTo(tx - 1.7 * s, horizon - 69 * s); cc.lineTo(tx + 1.7 * s, horizon - 69 * s); cc.lineTo(tx + 3.6 * s, horizon - 66.6 * s); cc.quadraticCurveTo(tx + 4.6 * s, horizon - 65 * s, tx + 4.1 * s, horizon - 63 * s); cc.lineTo(tx + 1.2 * s, horizon - 60 * s); cc.fill();
    cc.fillRect(tx - .7 * s, horizon - 82 * s, 1.4 * s, 14 * s); cc.fillRect(tx - 1.2 * s, horizon - 82.6 * s, 2.4 * s, 1.6 * s); cc.fillRect(tx - .28 * s, ty, .56 * s, 18 * s);
    if (night > .05) { cc.fillStyle = `rgba(255,70,80,${night})`; cc.fillRect(tx - 4.2 * s, horizon - 64.9 * s, 8.4 * s, .9 * s); cc.fillStyle = `rgba(255,70,80,${night * .55})`; for (let i = 6; i < 58; i += 4) cc.fillRect(tx - .3 * s, horizon - i * s, .6 * s, 2 * s); }
    row(near, mix(mix(sky[2], sky[1], .5), ink, .6 + night * .1), .42);
    // the dome beside it
    const dx = X(.485), dw = u * .066; cc.fillStyle = rgb(mix(mix(sky[2], [255, 255, 255], .3 * (1 - night)), ink, .42 + night * .4)); cc.beginPath(); cc.ellipse(dx, horizon, dw, dw * .5, 0, Math.PI, 0); cc.fill();
    // shoreline trees
    cc.fillStyle = rgb(mix(mix(sky[2], [30, 60, 50], .7), ink, .55 + night * .35)); for (let i = 0; i < 90; i++) { const r = 3 + lights[i] * 5; cc.beginPath(); cc.arc(i / 89 * W, horizon - 1, r, 0, 7); cc.fill(); }
  }

  function draw(ms) {
    const h = hour, sky = skyAt(h), night = nightAt(h), T = ms / 1000;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    let g = c.createLinearGradient(0, 0, 0, horizon); g.addColorStop(0, rgb(sky[0])); g.addColorStop(.58, rgb(sky[1])); g.addColorStop(1, rgb(sky[2])); c.fillStyle = g; c.fillRect(0, 0, W, horizon);
    if (night > .3) for (const [x, y, r, p] of stars) { c.fillStyle = `rgba(255,255,255,${(night - .3) * (.75 + .35 * Math.sin(T * 1.3 + p))})`; c.beginPath(); c.arc(x * W, y * horizon, r, 0, 7); c.fill(); }
    // sun, then moon
    const q = (h - SR) / (SS - SR), up = q > -.05 && q < 1.05, sx = W < 700 ? W * (.62 + q * .3) : W * (.46 + q * .48), sy = horizon - Math.sin(clamp(q, 0, 1) * Math.PI) * horizon * (W < 700 ? .18 : .66) + (q < 0 ? -q : q > 1 ? q - 1 : 0) * 900;
    if (up) { const low = 1 - Math.sin(clamp(q, 0, 1) * Math.PI), R = Math.max(W, H) * (.24 + low * .26), sc = mix([255, 250, 228], [255, 178, 96], low); g = c.createRadialGradient(sx, sy, 0, sx, sy, R); g.addColorStop(0, rgb(sc, .85)); g.addColorStop(.12, rgb(sc, .42)); g.addColorStop(1, rgb(sc, 0)); c.fillStyle = g; c.fillRect(0, 0, W, horizon); c.fillStyle = rgb(mix(sc, [255, 255, 255], .55)); c.beginPath(); c.arc(sx, sy, 24 + low * 14, 0, 7); c.fill(); }
    const mq = ((h - SS + 24) % 24) / (24 - SS + SR), mx = W * (W < 700 ? .74 : .66) + mq * W * (W < 700 ? .2 : .3), my = horizon - Math.sin(clamp(mq) * Math.PI) * horizon * (W < 700 ? .18 : .4);
    if (night > .25 && mq < 1) { g = c.createRadialGradient(mx, my, 0, mx, my, 150); g.addColorStop(0, `rgba(214,226,255,${.35 * night})`); g.addColorStop(1, 'rgba(214,226,255,0)'); c.fillStyle = g; c.fillRect(mx - 150, my - 150, 300, 300); c.fillStyle = `rgba(240,244,255,${night})`; c.beginPath(); c.arc(mx, my, 19, 0, 7); c.fill(); c.fillStyle = rgb(sky[0], .16); [[-6, -4, 5], [5, 5, 4], [3, -8, 2.5]].forEach(a => { c.beginPath(); c.arc(mx + a[0], my + a[1], a[2], 0, 7); c.fill(); }); }
    for (const k of clouds) { const x = ((k.x + T * k.v) % 1.4 - .2) * W, y = k.y * horizon, z = 62 * k.s; for (const [a, b, r] of k.p) { const cx = x + a * z * 2.4, cy = y + b * z * .5, rr = z * r * 1.25; g = c.createRadialGradient(cx, cy, 0, cx, cy, rr); const col = mix(mix([255, 255, 255], sky[2], .45), sky[0], night * .75); g.addColorStop(0, rgb(col, .3 - night * .17)); g.addColorStop(1, rgb(col, 0)); c.save(); c.translate(0, cy); c.scale(1, .42); c.translate(0, -cy); c.fillStyle = g; c.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); c.restore(); } }
    if (night > .1) { const ax = X(.66), R = W * .5; g = c.createRadialGradient(ax, horizon, 0, ax, horizon, R); g.addColorStop(0, `rgba(255,176,104,${.34 * night})`); g.addColorStop(.5, `rgba(180,120,140,${.12 * night})`); g.addColorStop(1, 'rgba(120,90,140,0)'); c.fillStyle = g; c.fillRect(ax - R, 0, R * 2, horizon); }
    if (dirty) { drawCity(sky, night); dirty = false; }
    // keep the words readable while the sun is low
    if (scrim > 0) { g = c.createLinearGradient(0, 0, W * (W < 700 ? 1.6 : .78), 0); g.addColorStop(0, rgb([14, 20, 48], scrim)); g.addColorStop(.55, rgb([14, 20, 48], scrim * .8)); g.addColorStop(1, rgb([14, 20, 48], 0)); c.fillStyle = g; c.fillRect(0, 0, W, horizon); }
    // the name stands behind the towers: the h1 keeps its place in the page and this paints it
    if (!bare && document.fonts.check('600 40px Jost')) { const box = cv.getBoundingClientRect(), cs = getComputedStyle(name); c.font = `${cs.fontWeight} ${cs.fontSize} Jost`; c.letterSpacing = cs.letterSpacing; c.fillStyle = ink; const m = c.measureText('K'); for (const s of name.children) { const r = s.getBoundingClientRect(); c.fillText(s.textContent, r.left - box.left, r.top - box.top + (r.height + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2); } name.classList.add('painted'); }
    c.drawImage(city, 0, 0, W, horizon);
    // lake
    const lh = H - horizon, deep = mix(mix(sky[0], [12, 46, 70], .5), [6, 16, 28], .25 + night * .35); g = c.createLinearGradient(0, horizon, 0, H); g.addColorStop(0, rgb(mix(sky[2], deep, .35))); g.addColorStop(.35, rgb(mix(sky[1], deep, .62))); g.addColorStop(1, rgb(deep)); c.fillStyle = g; c.fillRect(0, horizon, W, lh);
    c.globalAlpha = .5; const st = 4; for (let y = 0; y < lh * .95; y += st) { const src = horizon - (y + st) * 1.35; if (src < 0) break; const off = Math.sin(y * .34 + T * 1.7) * (1 + y * .05) + Math.sin(y * .11 - T) * 1.5; c.globalAlpha = .52 * (1 - y / lh); c.drawImage(city, 0, src * dpr, W * dpr, st * 1.35 * dpr, off, horizon + y, W, st); } c.globalAlpha = 1;
    const gx = up ? sx : mx, gc = up ? [255, 214, 150] : [205, 220, 255], ga = up ? .55 : .4 * night; for (let i = 0; i < 46; i++) { const f = i / 46, y = horizon + 4 + f * f * lh * .92, w = (10 + f * 90) * (.5 + .5 * Math.sin(T * 1.9 + i * 2.4)); c.fillStyle = rgb(gc, ga * (1 - f * .8)); c.fillRect(gx - w / 2 + Math.sin(i * 7.3 + T * .7) * (4 + f * 26), y, w, 1.3 + f * 1.4); }
    // island ferry
    const fx = ((T * 9 + W * .16) % (W + 220)) - 110, fy = horizon + lh * .2 + Math.sin(T) * .8, z = W < 600 ? .7 : 1; c.save(); c.translate(fx, fy); c.scale(z, z); c.fillStyle = rgb(mix([246, 246, 242], [22, 36, 56], night * .62)); c.fillRect(-26, -15, 52, 8); c.fillRect(-18, -22, 34, 7); c.fillStyle = rgb(mix([196, 32, 43], [80, 18, 34], night * .5)); c.beginPath(); c.moveTo(-36, -8); c.lineTo(36, -8); c.lineTo(30, 1); c.lineTo(-30, 1); c.fill(); c.fillRect(2, -29, 6, 8); c.fillStyle = night > .3 ? '#ffdf9c' : '#33475a'; for (let i = -22; i < 24; i += 7) c.fillRect(i, -13, 4, 3.4); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-62, 1, 94, 1.4); c.restore();
  }

  const name = document.querySelector('.hero h1'); let bare = false, scrim = 0, theme, ink = '#fff';
  function setHour(h) {
    hour = h; dirty = true; const sky = skyAt(h), night = nightAt(h), under = mix(sky[0], sky[1], .55), L = lum(under), light = L < .36; scrim = light ? clamp((L - .05) * 3.2, 0, .6) : 0;
    root.style.setProperty('--sky-ink', ink = light ? '#fff' : '#0d1c29'); root.style.setProperty('--sky-bg', light ? '#0d1c29' : '#fff');
    const t = night > .5 ? 'night' : 'day'; if (t !== theme) { theme = t; root.dataset.theme = t; }
    document.dispatchEvent(new CustomEvent('hour', { detail: { h, manual } })); if (still) draw(0);
  }
  const live = () => { const n = torontoNow(); return n.hour + n.minute / 60; };
  function loop(ms) { if (visible && !document.hidden && ms - last > 32) { last = ms; draw(ms); } requestAnimationFrame(loop); }

  window.Scene = { set(h) { manual = true; setHour(((h % 24) + 24) % 24); }, now() { manual = false; setHour(live()); }, get hour() { return hour; }, SR, SS, shot() { bare = true; draw(performance.now()); bare = false; const url = cv.toDataURL('image/jpeg', .85); draw(performance.now()); return url; } };
  size(); const preset = new URLSearchParams(location.search).get('t'); preset ? Scene.set(+preset) : setHour(live());
  addEventListener('resize', () => { size(); if (still) draw(0); });
  new IntersectionObserver(e => visible = e[0].isIntersecting).observe(cv);
  setInterval(() => manual || setHour(live()), 30000);
  if (!still) requestAnimationFrame(loop);
})();
