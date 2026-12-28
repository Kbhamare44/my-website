(() => {
  const D = window.KRISH, { $, $$, el } = UI;

  $$('[data-link]').forEach(a => { const u = D.links[a.dataset.link]; if (u) { a.href = u; a.hidden = false; } else a.hidden = true; });
  const mac = /Mac|iPhone|iPad/.test(navigator.platform); $('[data-mod]').textContent = mac ? '⌘K' : 'Ctrl K';

  let tt; const toast = UI.toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); };
  const copyEmail = UI.copyEmail = () => navigator.clipboard.writeText(D.email).then(() => toast('Email copied'), () => { location.href = 'mailto:' + D.email; });
  $$('[data-copy-email]').forEach(b => b.onclick = copyEmail);

  // clock and slider
  const slider = $('#time'), text = $('#clock-text'), nowBtn = $('#now');
  const fmt = UI.fmt;
  const paint = ({ h, manual }) => { text.textContent = fmt(h) + ' in Toronto'; if (document.activeElement !== slider || !manual) slider.value = Math.round(h * 60); slider.setAttribute('aria-valuetext', fmt(h)); nowBtn.hidden = !manual; };
  document.addEventListener('hour', e => paint(e.detail)); slider.oninput = () => Scene.set(slider.value / 60); nowBtn.onclick = () => { slider.blur(); Scene.now(); };
  paint({ h: Scene.hour, manual: /[?&]t=/.test(location.search) });

  // experience: one line each, the full version and the demo behind toggles
  const rich = p => p.split('**').map((t, i) => i % 2 ? el('b', { textContent: t }) : t), tags = t => el('ul', { className: 'tags' }, ...t.map(x => el('li', { textContent: x })));
  const fold = (label, ...kids) => el('details', {}, el('summary', { textContent: label }), ...kids);
  UI.full = groups => el('div', { className: 'more' }, ...groups.map(([h, list]) => el('div', {}, el('h4', { textContent: h }), el('ul', {}, ...list.map(p => el('li', {}, ...rich(p)))))));
  $('#line').append(...D.work.map(j => el('li', { className: j.next ? 'stop next' : 'stop' },
    el('div', { className: 'who' }, el('h3', { textContent: j.company }), el('span', { className: 'mono', textContent: j.when })), el('p', { className: 'title', textContent: j.role }), el('p', { className: 'say', textContent: j.line }), tags(j.tags),
    el('div', { className: 'folds' }, fold('Full version', UI.full(j.more)), fold('Try the demo', UI.demos[j.demo]())))));

  // Trending Eats: follow one video through the pipeline
  (() => {
    const steps = [['TikTok', 'Somebody sends a link', 'caption: best smash burger in Kensington Market 🍔 #torontofood\nsaid in the video: we are at Patty Corner, get the double'], ['Gemini', 'Pulls out the details', 'name: Patty Corner\narea: Kensington Market\ndish: double smash burger'], ['Google Places', 'Checks it is real', 'match: Patty Corner, Toronto\nopen for business: yes\nif two branches match, the app asks which one'], ['PostgreSQL', 'Saves it, scores it later', 'restaurant, video and dish saved\ntrending score: blank until there are 5 signals'], ['App', 'Shows up on your map', 'Patty Corner, 1.2 km away\nTry the double smash burger']];
    const out = el('pre'), what = el('p'), btns = steps.map((s, i) => el('button', { type: 'button', textContent: s[0], onclick: () => { stop(); show(i); } })), play = el('button', { type: 'button', className: 'btn', textContent: 'Play' }); let at, tm; out.setAttribute('aria-live', 'polite');
    const show = i => { at = i; btns.forEach((b, j) => { b.classList.toggle('past', j < i); b.setAttribute('aria-pressed', j === i); }); what.textContent = steps[i][1]; out.textContent = steps[i][2]; }, stop = () => { clearInterval(tm); tm = 0; play.textContent = 'Play'; };
    play.onclick = () => { if (tm) return stop(); show(0); play.textContent = 'Stop'; tm = setInterval(() => at < 4 ? show(at + 1) : stop(), 1300); };
    $('#pipe').append(el('div', { className: 'pipe-top' }, el('h3', { textContent: 'Follow one video through the pipeline' }), play), el('div', { className: 'pipe-steps' }, ...btns), el('div', { className: 'pipe-out' }, what, out), el('p', { className: 'demo-note', textContent: 'Demo. The restaurant is made up.' })); show(0);
  })();

  // SQL console: a real SQLite database running in the browser
  let engine; const load = () => engine ||= new Promise((ok, no) => { const s = el('script', { src: 'vendor/sql-wasm.js' }); s.onload = () => initSqlJs({ locateFile: f => 'vendor/' + f }).then(ok, no); s.onerror = no; document.head.append(s); });
  const fresh = SQL => {
    const db = new SQL.Database();
    db.run('CREATE TABLE jobs(company TEXT,title TEXT,team TEXT,started TEXT,ended TEXT,months INTEGER,notes TEXT);CREATE TABLE projects(name TEXT,year INTEGER,ai INTEGER,what TEXT,stack TEXT,link TEXT);CREATE TABLE skills(name TEXT,kind TEXT);CREATE TABLE returns(year INTEGER,portfolio TEXT,pct REAL);');
    D.jobs.forEach(j => db.run('INSERT INTO jobs VALUES(?,?,?,?,?,?,?)', [j.company, j.title, j.team, j.start, j.end, j.months, j.note]));
    D.projects.forEach(p => db.run('INSERT INTO projects VALUES(?,?,?,?,?,?)', [p.name, p.year, p.ai, p.what, p.stack, p.link])); D.skills.forEach(s => db.run('INSERT INTO skills VALUES(?,?)', s));
    for (const [k, n] of [['3', 'high'], ['2', 'middle'], ['1', 'low'], ['m', 'market']]) STOCKS.years[k].forEach((v, i) => db.run('INSERT INTO returns VALUES(?,?,?)', [2010 + i, n, Math.round(v * 1000) / 10])); return db;
  };
  UI.console = box => {
    let db; const input = el('textarea', { spellcheck: false, value: D.queries[0].sql }); input.setAttribute('aria-label', 'SQL query'); input.setAttribute('autocapitalize', 'off');
    const out = el('div', { className: 'out', tabIndex: 0 }), info = el('span', { textContent: 'Ctrl Enter runs it' }), reset = el('button', { type: 'button', className: 'reset', textContent: 'Restore data', hidden: true });
    out.setAttribute('aria-live', 'polite'); out.setAttribute('aria-label', 'Results');
    const say = m => out.replaceChildren(el('p', { textContent: m }));
    async function run() {
      let SQL; try { if (!db) say('Starting the database'); SQL = await load(); db ||= fresh(SQL); } catch { return say('Database failed to load. Check the connection and run again.'); }
      const sql = input.value.trim(); if (!sql) return say('Enter a query or select one above.');
      try {
        const t = performance.now(), res = db.exec(sql), ms = performance.now() - t, r = res[res.length - 1];
        if (/\b(drop|delete|update|insert|alter|create|replace)\b/i.test(sql)) { reset.hidden = false; if (!r) { info.textContent = 'Done'; return say(/drop|delete/i.test(sql) ? 'Data removed from this copy. Select Restore data to reset.' : 'Data updated in this copy.'); } }
        if (!r) { info.textContent = '0 rows'; return say('No matching rows.'); }
        info.textContent = `${r.values.length} ${r.values.length === 1 ? 'row' : 'rows'} in ${ms < 1 ? 'under 1' : Math.round(ms)} ms`;
        const cell = v => { const td = el('td', { className: typeof v === 'number' ? 'num' : '' }); if (v === null) td.append(el('span', { className: 'null', textContent: 'none yet' })); else if (/^https:\/\//.test(v)) td.append(el('a', { href: v, target: '_blank', rel: 'noopener', textContent: 'Open link' })); else td.textContent = v; return td; };
        out.replaceChildren(el('table', {}, el('thead', {}, el('tr', {}, ...r.columns.map(x => el('th', { scope: 'col', textContent: x })))), el('tbody', {}, ...r.values.map(row => el('tr', {}, ...row.map(cell)))))); out.scrollTop = 0;
      } catch (e) { info.textContent = 'Query error'; say(e.message + '. Available tables: jobs, projects, skills, returns.'); }
    }
    const asks = D.queries.map(q => el('button', { type: 'button', textContent: q.ask, onclick() { put(q.sql); } }));
    const put = sql => { input.value = sql; mark(); tint(); run(); };
    const mark = () => asks.forEach((b, i) => b.setAttribute('aria-pressed', input.value === D.queries[i].sql)); mark(); const ink = el('pre', { ariaHidden: 'true' }), tint = () => { ink.innerHTML = UI.sql(input.value) + '\n'; }; input.oninput = () => { mark(); tint(); }; input.onscroll = () => ink.scrollTop = input.scrollTop; tint();
    input.onkeydown = e => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); run(); } };
    reset.onclick = async () => { db = fresh(await load()); reset.hidden = true; info.textContent = 'Data restored'; put(D.queries[0].sql); };
    const tables = { jobs: 'company, title, team, started, ended, months, notes', projects: 'name, year, ai, what, stack, link', skills: 'name, kind', returns: 'year, portfolio, pct' };
    const schema = el('div', { className: 'schema' }, el('p', { textContent: 'Tables' }), ...Object.entries(tables).map(([t, cols]) => el('button', { type: 'button', onclick: () => put(`SELECT *\nFROM ${t}\nLIMIT 10;`) }, el('b', { textContent: t }), el('span', { textContent: cols }))));
    box.append(el('div', { className: 'asks' }, ...asks), schema, el('div', { className: 'edit' }, ink, input), el('div', { className: 'run' }, el('button', { type: 'button', textContent: 'Run query', onclick: run }), info, reset), out); say('Loading'); return run;
  };
  const box = $('[data-console]'), run = UI.console(box); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); run(); } }, { rootMargin: '500px' }).observe(box);

  // search
  const dlg = $('#search'), q = $('#search-input'), list = $('#search-list'), go = id => () => $(id).scrollIntoView(), open = u => () => window.open(u, '_blank', 'noopener');
  const sky = h => () => { scrollTo(0, 0); Scene.set(h); }, app = (id, a) => () => UI.openDesktop(id, a), to = p => () => { location.href = p; };
  const acts = [['Trending Eats', go('#eats'), 'app tiktok food'], ['Experience', go('#work'), 'jobs work sun life fanduel kpmg dayforce'], ['Selected projects', go('#projects'), 'lineupfit sql resume'], ['Gross profitability results', go('#stocks'), 'stocks deepnote power bi finance'], ['Trending Eats case study', to('trending-eats'), 'writing product'], ['Stock strategy write-up', to('stock-strategy'), 'writing sql backtest'], ['Trending Eats on the App Store', open(D.links.appStore), 'download ios'], ['About me', go('#about'), 'education laurier'], ['Business Entertainment Laurier', go('#bel'), 'club bel instagram fashion show insider'], ['Query my resume', go('#query'), 'sql database'], ['Sports', go('#sports'), 'laurier athletics basketball badminton snowboarding'], ['Contact', go('#contact'), 'email hello'], ['Launch desktop', app(), 'krishos windows computer'], ['Play basketball', app('gym', 'basketball'), 'game free throws'], ['Play badminton', app('gym', 'badminton'), 'game rally'], ['Open resume', open(D.resume), 'resume cv pdf'], ['Copy email address', copyEmail, 'contact'], ['Open GitHub', open(D.links.github), 'code'], ['Open LinkedIn', open(D.links.linkedin), ''], ['Open LineupFit', open(D.links.lineup), 'nba basketball'], ['Set time to sunrise', sky(Scene.SR + .4), 'time morning'], ['Set time to sunset', sky(Scene.SS - .1), 'time evening'], ['Set time to night', sky(22.5), 'time dark'], ['Set time to now', () => Scene.now(), 'clock']];
  let hits = [], at = 0;
  const render = () => { const w = q.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/).filter(Boolean); hits = acts.filter(a => { const s = (a[0] + ' ' + a[2]).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return w.every(x => s.includes(x)); }); at = Math.min(at, Math.max(0, hits.length - 1));
    list.replaceChildren(...(hits.length ? hits.map((a, i) => { const li = el('li', { id: 'hit' + i, textContent: a[0], onclick: () => pick(i), onmousemove: () => { if (at !== i) { at = i; render(); } } }); li.setAttribute('role', 'option'); li.setAttribute('aria-selected', i === at); return li; }) : [el('li', { className: 'none', textContent: 'No results' })])); q.setAttribute('aria-activedescendant', hits.length ? 'hit' + at : ''); $('[aria-selected=true]', list)?.scrollIntoView({ block: 'nearest' }); };
  const pick = i => { const a = hits[i]; dlg.close(); a && a[1](); }, openSearch = () => { if (dlg.open) return dlg.close(); q.value = ''; at = 0; render(); dlg.showModal(); q.focus(); };
  q.oninput = () => { at = 0; render(); }; q.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % (hits.length || 1); render(); } if (e.key === 'Enter') { e.preventDefault(); pick(at); } };
  dlg.onclick = e => { if (e.target === dlg) dlg.close(); }; $('[data-open-search]').onclick = openSearch;
  addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); } });
})();
