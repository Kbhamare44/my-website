(() => {
  const D = window.KRISH, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  window.UI = { $, $$, el };

  $$('[data-link]').forEach(a => { const u = D.links[a.dataset.link]; if (u) { a.href = u; a.hidden = false; } else a.hidden = true; });
  const mac = /Mac|iPhone|iPad/.test(navigator.platform); $('[data-mod]').textContent = mac ? '⌘K' : 'Ctrl K';

  let tt; const toast = UI.toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); };
  const copyEmail = UI.copyEmail = () => navigator.clipboard.writeText(D.email).then(() => toast('Email copied'), () => { location.href = 'mailto:' + D.email; });
  $$('[data-copy-email]').forEach(b => b.onclick = copyEmail);

  // top bar
  const bar = $('.bar'), hero = $('.hero'), onScroll = () => bar.classList.toggle('solid', scrollY > hero.offsetHeight * .72); addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // clock and slider
  const slider = $('#time'), text = $('#clock-text'), nowBtn = $('#now');
  const fmt = UI.fmt = h => { const m = Math.floor(h * 60 + .01) % 1440, H = Math.floor(m / 60); return `${H % 12 || 12}:${String(m % 60).padStart(2, '0')} ${H < 12 ? 'am' : 'pm'}`; };
  const paint = ({ h, manual }) => { text.textContent = fmt(h) + ' in Toronto'; if (document.activeElement !== slider || !manual) slider.value = Math.round(h * 60); slider.setAttribute('aria-valuetext', fmt(h)); nowBtn.hidden = !manual; };
  document.addEventListener('hour', e => paint(e.detail)); slider.oninput = () => Scene.set(slider.value / 60); nowBtn.onclick = () => { slider.blur(); Scene.now(); };
  paint({ h: Scene.hour, manual: /[?&]t=/.test(location.search) });

  // the line
  $('#line').append(...D.jobs.map(j => el('li', { className: j.next ? 'stop next' : 'stop' },
    el('div', { className: 'when', textContent: j.when }),
    el('div', {}, el('h3', {}, j.company, el('small', { textContent: j.title })), el('ul', {}, ...j.points.map(p => el('li', {}, ...p.split('**').map((t, i) => i % 2 ? el('b', { textContent: t }) : t))))))));

  // GitHub activity: real numbers only, and only once there are 200+ in a year
  fetch('/api/contributions').then(r => r.ok ? r.json() : Promise.reject()).then(({ total, days }) => {
    if (!total || total < 200) return; // a sparse graph says less than no graph const lead = new Date(days[0][0] + 'T00:00Z').getUTCDay();
    $('#commits-count').textContent = `${total.toLocaleString()} GitHub contributions in the past year`;
    const cells = $('#cells'); cells.setAttribute('aria-label', `${total} contributions in the past year`);
    for (let i = 0; i < lead; i++) cells.append(el('span')); days.forEach(([date, l]) => cells.append(el('i', { className: 'l' + l, title: date }))); $('#commits').hidden = false;
  }).catch(() => {});

  // SQL console: a real SQLite database running in the browser
  let engine; const load = () => engine ||= new Promise((ok, no) => { const s = el('script', { src: 'vendor/sql-wasm.js' }); s.onload = () => initSqlJs({ locateFile: f => 'vendor/' + f }).then(ok, no); s.onerror = no; document.head.append(s); });
  const fresh = SQL => {
    const db = new SQL.Database();
    db.run('CREATE TABLE jobs(company TEXT,title TEXT,team TEXT,started TEXT,ended TEXT,months INTEGER,notes TEXT);CREATE TABLE projects(name TEXT,year INTEGER,ai INTEGER,what TEXT,stack TEXT,link TEXT);CREATE TABLE skills(name TEXT,kind TEXT);');
    D.jobs.forEach(j => db.run('INSERT INTO jobs VALUES(?,?,?,?,?,?,?)', [j.company, j.title, j.team, j.start, j.end, j.months, j.points.join('. ').replaceAll('**', '')]));
    D.projects.forEach(p => db.run('INSERT INTO projects VALUES(?,?,?,?,?,?)', [p.name, p.year, p.ai, p.what, p.stack, p.link])); D.skills.forEach(s => db.run('INSERT INTO skills VALUES(?,?)', s)); return db;
  };
  UI.console = box => {
    let db; const input = el('textarea', { spellcheck: false, value: D.queries[0].sql }); input.setAttribute('aria-label', 'SQL query'); input.setAttribute('autocapitalize', 'off');
    const out = el('div', { className: 'out', tabIndex: 0 }), info = el('span', { textContent: 'Tables: jobs, projects, skills' }), reset = el('button', { type: 'button', className: 'reset', textContent: 'Restore data', hidden: true });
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
        const cell = v => { const td = el('td', { className: typeof v === 'number' ? 'num' : '' }); if (v === null) td.append(el('span', { className: 'null', textContent: 'null' })); else if (/^https:\/\//.test(v)) td.append(el('a', { href: v, target: '_blank', rel: 'noopener', textContent: 'Open link' })); else td.textContent = v; return td; };
        out.replaceChildren(el('table', {}, el('thead', {}, el('tr', {}, ...r.columns.map(x => el('th', { scope: 'col', textContent: x })))), el('tbody', {}, ...r.values.map(row => el('tr', {}, ...row.map(cell)))))); out.scrollTop = 0;
      } catch (e) { info.textContent = 'Query error'; say(e.message + '. Available tables: jobs, projects, skills.'); }
    }
    const asks = D.queries.map(q => el('button', { type: 'button', textContent: q.ask, onclick() { input.value = q.sql; mark(); run(); } }));
    const mark = () => asks.forEach((b, i) => b.setAttribute('aria-pressed', input.value === D.queries[i].sql)); mark(); input.oninput = mark;
    input.onkeydown = e => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); run(); } };
    reset.onclick = async () => { db = fresh(await load()); reset.hidden = true; info.textContent = 'Data restored'; input.value = D.queries[0].sql; mark(); run(); };
    box.append(el('div', { className: 'asks' }, ...asks), input, el('div', { className: 'run' }, el('button', { type: 'button', textContent: 'Run query', onclick: run }), info, reset), out); say('Loading'); return run;
  };
  const box = $('[data-console]'), run = UI.console(box); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); run(); } }, { rootMargin: '500px' }).observe(box);

  // search
  const dlg = $('#search'), q = $('#search-input'), list = $('#search-list'), go = id => () => $(id).scrollIntoView(), open = u => () => window.open(u, '_blank', 'noopener');
  const sky = h => () => { $('#top').scrollIntoView(); Scene.set(h); };
  const acts = [['Experience', go('#work'), 'experience jobs sun life fanduel kpmg dayforce'], ['Laurier Athletics', go('#athletics'), 'intramural basketball badminton gym referees'], ['Play free throws', () => UI.play('basketball'), 'basketball game'], ['Play badminton', () => UI.play('badminton'), 'rally game'], ['Projects', go('#projects'), 'trending eats lineupfit club'], ['Interests', go('#interests'), 'lockers food nba live events music'], ['Query my resume', go('#query'), 'sql database'], ['Contact', go('#contact'), 'email hello'], ['Open desktop', () => UI.openDesktop(), 'windows computer game basketball'], ['Open resume', open(D.resume), 'resume cv pdf'], ['Copy email address', copyEmail, 'contact'], ['Open GitHub', open(D.links.github), 'code'], ['Open LinkedIn', open(D.links.linkedin), ''], ['Open LineupFit', open(D.links.lineup), 'nba basketball'], ['Set time to sunrise', sky(Scene.SR + .4), 'time morning'], ['Set time to sunset', sky(Scene.SS - .1), 'time evening'], ['Set time to night', sky(22.5), 'time dark'], ['Set time to now', () => Scene.now(), 'clock']];
  let hits = [], at = 0;
  const render = () => { const w = q.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/).filter(Boolean); hits = acts.filter(a => { const s = (a[0] + ' ' + a[2]).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return w.every(x => s.includes(x)); }); at = Math.min(at, Math.max(0, hits.length - 1));
    list.replaceChildren(...(hits.length ? hits.map((a, i) => { const li = el('li', { id: 'hit' + i, textContent: a[0], onclick: () => pick(i), onmousemove: () => { if (at !== i) { at = i; render(); } } }); li.setAttribute('role', 'option'); li.setAttribute('aria-selected', i === at); return li; }) : [el('li', { className: 'none', textContent: 'No results' })])); q.setAttribute('aria-activedescendant', hits.length ? 'hit' + at : ''); $('[aria-selected=true]', list)?.scrollIntoView({ block: 'nearest' }); };
  const pick = i => { const a = hits[i]; dlg.close(); a && a[1](); }, openSearch = () => { if (dlg.open) return dlg.close(); q.value = ''; at = 0; render(); dlg.showModal(); q.focus(); };
  q.oninput = () => { at = 0; render(); }; q.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % (hits.length || 1); render(); } if (e.key === 'Enter') { e.preventDefault(); pick(at); } };
  dlg.onclick = e => { if (e.target === dlg) dlg.close(); }; $('[data-open-search]').onclick = openSearch;
  addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); } });
})();
