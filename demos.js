/* One small working demo per job. Numbers inside the demos are invented and labelled that way on the page. */
UI.demos = (() => {
  const { el, $ } = UI, note = t => el('p', { className: 'demo-note', textContent: t });
  return {
    // Sun Life: a lobby screen anyone can type on
    sign() {
      const text = el('output', {}), time = el('time'), input = el('input', { type: 'text', maxLength: 42, placeholder: 'Type on the sign' }); input.setAttribute('aria-label', 'Type on the sign');
      const hello = () => { const h = Scene.hour; return `Good ${h < 12 ? 'morning' : h < 17.5 ? 'afternoon' : 'evening'}, Toronto`; };
      const paint = () => { const v = input.value.trim() || hello(); text.textContent = v; text.style.fontSize = (v.length < 9 ? 5.2 : v.length < 16 ? 3.7 : v.length < 27 ? 2.9 : 2.2) + 'em'; time.textContent = UI.fmt(Scene.hour); };
      input.oninput = paint; document.addEventListener('hour', paint); paint();
      return el('div', { className: 'demo sign' }, el('div', { className: 'panel' }, text, time), el('i'), input);
    },
    // FanDuel: ask the agent, watch the tools it picks
    agent() {
      const T = ['Search screenshots', 'Market data API', 'Internal results', 'Draw chart'];
      const Q = [
        { q: 'Who ran the biggest boost this weekend?', use: [0, 1, 3], a: 'Competitor B, with a 50% profit boost on Sunday football.', unit: '%', bars: [['Competitor A', 25], ['Competitor B', 50], ['Competitor C', 30]], src: 'Sources: 3 screenshots, Dec 27. Market data API, Dec 28.' },
        { q: 'Did our parlay promo make money?', use: [2, 3], a: 'Yes, $75K after bonus cost.', unit: 'K', bars: [['Gaming revenue', 120], ['Bonus cost', 45], ['Net revenue', 75]], src: 'Source: internal results, Dec 27.' },
        { q: 'What should we run next Sunday?', use: [0, 1, 2, 3], a: 'A 40% boost. It scores best on net revenue after cost.', unit: 'K', bars: [['50% boost', 48], ['40% boost', 60], ['Free bet', 31]], src: 'Estimates, based on internal results to Dec 27.' }
      ];
      const log = el('div', { className: 'log' }), tools = T.map(t => el('li', { textContent: t })); log.setAttribute('aria-live', 'polite'); let run = 0;
      const wait = ms => new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : ms));
      const answer = x => { const max = Math.max(...x.bars.map(b => b[1])); return [el('p', { className: 'bot', textContent: x.a }), el('div', { className: 'bars' }, ...x.bars.map(([k, v]) => { const b = el('i'); b.style.width = v / max * 100 + '%'; return el('div', {}, el('span', { textContent: k }), el('span', { className: 'track' }, b), el('b', { textContent: x.unit === '%' ? v + '%' : '$' + v + 'K' })); })), el('p', { className: 'src', textContent: x.src })]; };
      const ask = async x => { const me = ++run; tools.forEach(t => t.className = ''); log.replaceChildren(el('p', { className: 'you', textContent: x.q })); for (const i of x.use) { await wait(420); if (me !== run) return; tools[i].className = 'on'; } await wait(420); if (me === run) log.append(...answer(x)); };
      log.append(el('p', { className: 'you', textContent: Q[0].q }), ...answer(Q[0])); Q[0].use.forEach(i => tools[i].className = 'on');
      return el('div', { className: 'demo agent' }, el('ul', { className: 'tools' }, ...tools), log, el('div', { className: 'asks' }, ...Q.map(x => el('button', { type: 'button', textContent: x.q, onclick: () => ask(x) }))), note('Demo. All names and numbers are made up.'));
    },
    // KPMG: the missing orders
    cutoff() {
      const r = el('input', { type: 'range', min: 9, max: 21, step: .25, value: 15 }), at = el('output'), state = el('p', { className: 'state' }), mail = el('p', { className: 'mail-row' }), box = el('div', { className: 'demo cutoff' }); r.setAttribute('aria-label', 'Time the order is placed'); state.setAttribute('aria-live', 'polite');
      const paint = () => { const v = +r.value, late = v > 17; box.classList.toggle('late', late); box.style.setProperty('--p', (v - 9) / 12); at.textContent = UI.fmt(v); r.setAttribute('aria-valuetext', UI.fmt(v)); state.textContent = late ? 'Missed the cutoff. The order disappears until tomorrow.' : 'In before the cutoff. The order goes out tonight.'; mail.textContent = late ? 'Daily report emails it to the supply chain team' : 'Nothing to report'; };
      r.oninput = paint; box.append(el('p', { className: 'ask', textContent: 'Drag the order past the cutoff' }), el('div', { className: 'belt' }, at, r, el('span', { className: 'cut', textContent: '5:00 pm cutoff' })), state, mail, note('Demo. The cutoff time is made up.')); paint(); return box;
    },
    // Dayforce: 20 hours of manual reporting
    hours() {
      const tiles = Array.from({ length: 20 }, (_, i) => { const t = el('i'); t.style.transitionDelay = i * 45 + 'ms'; return t; }), n = el('p', { className: 'state' }), b = el('button', { type: 'button', className: 'btn' }), box = el('div', { className: 'demo hours' });
      const set = on => { box.classList.toggle('done', on); n.textContent = on ? '20+ hours back every month' : '20 hours of manual reporting a month'; b.textContent = on ? 'Go back to manual' : 'Automate it'; }; n.setAttribute('aria-live', 'polite');
      b.onclick = () => set(!box.classList.contains('done')); set(false); box.append(el('div', { className: 'tiles' }, ...tiles), n, b); return box;
    }
  };
})();
