/* Desktop mode: the same site as windows you can drag around, plus the gym. */
(() => {
  const D = window.KRISH, { $, $$, el } = UI, root = $('#desktop'); let z = 10, built = false, opener, timer;
  const icon = (bg, path) => `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="11" fill="${bg}"/>${path}</svg>`, s = 'fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"';
  const apps = {
    about: { name: 'About', w: 420, h: 400, x: 150, y: 40, svg: icon('#c4202b', `<circle cx="24" cy="18" r="7" ${s}/><path d="M11 39c1-8 6-12 13-12s12 4 13 12" ${s}/>`), body: () => { const d = el('div', { className: 'pad' }, el('h3', { textContent: 'Krish Bhamare' }), el('p', { textContent: 'Business student at Wilfrid Laurier University with experience in product, analytics and technology consulting.' }), el('p', { textContent: 'Co-Founder and Incoming President of Business Entertainment Laurier.' }), el('p', { textContent: 'Oversaw intramural basketball/badminton leagues for 100+ student athletes, managing end-to-end logistics and 15+ referees.' }), el('button', { className: 'btn', type: 'button', textContent: 'Copy email', onclick: UI.copyEmail })); return d; } },
    query: { name: 'SQL', w: 640, h: 470, x: 330, y: 90, svg: icon('#0b1622', `<ellipse cx="24" cy="13" rx="12" ry="5" ${s}/><path d="M12 13v22c0 3 5 5 12 5s12-2 12-5V13M12 24c0 3 5 5 12 5s12-2 12-5" ${s}/>`), body: w => { const b = el('div', { className: 'console' }); UI.console(b)(); return b; } },
    eats: { name: 'Trending Eats', w: 640, h: 500, x: 240, y: 60, svg: icon('#f3774d', `<path d="M24 40s12-11 12-20a12 12 0 0 0-24 0c0 9 12 20 12 20z" ${s}/><circle cx="24" cy="20" r="4" ${s}/>`), body: () => el('div', { className: 'strip' }, ...[['map', 'Map of viral spots'], ['feed', 'Ranked feed'], ['reviews', 'Restaurant page with a TikTok review']].map(([f, a]) => el('img', { src: `assets/img/eats-${f}.webp`, alt: a }))) },
    resume: { name: 'Resume', w: 640, h: 560, x: 380, y: 30, svg: icon('#2d6a9f', `<path d="M14 8h14l8 8v24H14zM28 8v8h8M20 25h10M20 32h10" ${s}/>`), body: () => matchMedia('(max-width:560px)').matches ? el('div', { className: 'pad' }, el('p', { textContent: 'Opens as a PDF in a new tab.' }), el('a', { className: 'btn btn-main', href: D.resume, target: '_blank', rel: 'noopener', textContent: 'Open resume' })) : el('iframe', { src: D.resume + '#view=FitH', title: 'Resume' }) },
    gym: { name: 'Gym', w: 600, h: 500, x: 460, y: 120, svg: icon('#d9812e', `<circle cx="24" cy="24" r="14" ${s}/><path d="M10 24h28M24 10v28M14 14c6 6 6 14 0 20M34 14c-6 6-6 14 0 20" ${s} stroke-width="2.4"/>`), body: gym }
  };

  function show(id) {
    const a = apps[id]; if (a.win) { raise(a.win); return; }
    const W = innerWidth, H = innerHeight - 56, w = Math.min(a.w, W - 16), h = Math.min(a.h, W < 560 ? H - 244 : H - 16), title = el('span', { textContent: a.name }), x = el('button', { type: 'button', textContent: '×', onclick: () => { a.stop?.(); a.win.remove(); a.tab.remove(); a.win = null; } }); x.setAttribute('aria-label', 'Close ' + a.name);
    const head = el('header', {}, title, x), win = a.win = el('section', { className: 'win' }, head); win.setAttribute('aria-label', a.name); Object.assign(win.style, { width: w + 'px', height: h + 'px', left: Math.max(8, Math.min(a.x, W - w - 8)) + 'px', top: Math.max(8, Math.min(W < 560 ? 236 : a.y, H - h - 8)) + 'px' });
    root.append(win); const body = el('div', { className: 'win-body' }); win.append(body); body.append(a.body(a)); win.onpointerdown = () => raise(win);
    head.onpointerdown = e => { if (e.target === x) return; raise(win); head.setPointerCapture(e.pointerId); const ox = e.clientX - win.offsetLeft, oy = e.clientY - win.offsetTop; const f = $('iframe', win); if (f) f.style.pointerEvents = 'none'; head.onpointermove = m => { win.style.left = Math.max(60 - win.offsetWidth, Math.min(innerWidth - 60, m.clientX - ox)) + 'px'; win.style.top = Math.max(0, Math.min(innerHeight - 100, m.clientY - oy)) + 'px'; }; head.onpointerup = head.onpointercancel = () => { head.onpointermove = null; if (f) f.style.pointerEvents = ''; }; };
    a.tab = el('button', { type: 'button', textContent: a.name, onclick: () => raise(win) }); $('.open', root).append(a.tab); raise(win); x.focus({ preventScroll: true });
  }
  function raise(w) { w.style.zIndex = ++z; $$('.win', root).forEach(n => n.classList.toggle('top', n === w)); }

  function gym(app) { const c = el('canvas', { className: 'gym' }), g = UI.gym(c), tabs = ['basketball', 'badminton'].map((n, i) => el('button', { type: 'button', textContent: i ? 'Badminton' : 'Basketball', onclick() { g.set(n); tabs.forEach(t => t.setAttribute('aria-pressed', t === this)); } })); tabs.forEach((t, i) => t.setAttribute('aria-pressed', !i)); app.stop = g.stop; return el('div', { className: 'gym-win' }, el('div', { className: 'seg' }, ...tabs), c); }

  function build() {
    const icons = el('div', { className: 'icons' }, ...Object.entries(apps).map(([id, a]) => { const b = el('button', { type: 'button', onclick: () => show(id) }); b.innerHTML = a.svg; b.append(a.name); return b; }));
    root.append(icons, el('div', { className: 'dock' }, el('button', { type: 'button', className: 'leave', textContent: 'Back to site', onclick: close }), el('div', { className: 'open' }), el('time'))); root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Desktop mode'); built = true;
  }
  const tick = () => $('time', root).textContent = UI.fmt(Scene.hour);
  UI.openDesktop = () => { opener = document.activeElement; if (!built) build(); root.style.backgroundImage = `url(${Scene.shot()})`; root.hidden = false; document.body.style.overflow = 'hidden'; $$('header.bar, main, footer').forEach(n => n.inert = true); tick(); timer = setInterval(tick, 10000); if (!$('.win', root)) show('about'); if (location.hash !== '#desktop') history.pushState(null, '', '#desktop'); };
  function close() { if (root.hidden) return; root.hidden = true; clearInterval(timer); document.body.style.overflow = ''; $$('header.bar, main, footer').forEach(n => n.inert = false); if (location.hash === '#desktop') history.replaceState(null, '', location.pathname + location.search); opener?.focus?.({ preventScroll: true }); }
  addEventListener('keydown', e => { if (e.key === 'Escape' && !root.hidden && !$('#search').open) close(); }); addEventListener('popstate', () => location.hash === '#desktop' ? UI.openDesktop() : close());
  $$('[data-open-desktop]').forEach(b => b.onclick = UI.openDesktop); if (location.hash === '#desktop') UI.openDesktop();
})();
