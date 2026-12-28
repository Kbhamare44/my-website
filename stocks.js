/* The gross profitability project: chart drawn from the exported results, and the real notebook cells. */
UI.sql = code => { // small SQL highlighter shared with the console
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return esc(code).replace(/(--[^\n]*)|('[^']*')|\b(select|from|where|and|or|not|between|is|null|as|order by|group by|over|partition by|with|desc|asc|join|inner join|on|case|when|then|else|end|limit|distinct|having|in|drop|table|delete|update|set|insert|into|values|create)\b|\b(\d+(?:\.\d+)?)\b/gi, (m, c, s, k, n) => c ? `<i class="c">${c}</i>` : s ? `<i class="s">${s}</i>` : k ? `<i class="k">${k}</i>` : `<i class="n">${n}</i>`);
};
UI.stocks = (() => {
  const { el } = UI, S = window.STOCKS, NS = 'http://www.w3.org/2000/svg';
  const sv = (t, a = {}, txt) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); if (txt != null) n.textContent = txt; return n; };
  const series = [['3', 'High', '#1c37b5', 3], ['m', 'Market', '#0c0c0c', 2, '5 4'], ['2', 'Middle', '#5f7ceb', 2], ['1', 'Low', '#93a7ee', 2]];
  const money = v => '$' + Math.round(v).toLocaleString('en-CA'), pct = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v * 100).toFixed(0) + '%';
  const mon = m => new Date(m + '-15T12:00').toLocaleDateString('en-CA', { month: 'short', year: 'numeric' });

  function growth(box) {
    const W = box.clientWidth || 600, H = Math.max(260, Math.min(340, W * .6)), R = W < 480 ? 74 : 116, L = 44, T = 14, B = 26, n = S.months.length, x = i => L + i / (n - 1) * (W - L - R), y = v => H - B - v / 100000 * (H - T - B);
    const g = sv('svg', { width: W, height: H, role: 'img', 'aria-label': 'Growth of $10,000 from July 2010 to June 2024. High profitability $94,093, market $67,667, middle $61,140, low $31,833.' });
    for (let v = 0; v <= 100000; v += 25000) g.append(sv('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'grid' }), sv('text', { x: L - 8, y: y(v) + 4, class: 'tick', 'text-anchor': 'end' }, v / 1000 + 'K'));
    S.months.forEach((m, i) => { if (m.endsWith('-06') && (+m.slice(0, 4)) % (W < 480 ? 7 : 2) === 0) g.append(sv('text', { x: x(i), y: H - 6, class: 'tick', 'text-anchor': i ? 'middle' : 'start' }, m.slice(0, 4))); });
    [...series].reverse().forEach(([k, , c, w, d]) => g.append(sv('polyline', { points: S.growth[k].map((v, i) => x(i).toFixed(1) + ',' + y(v).toFixed(1)).join(' '), fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linejoin': 'round', ...(d ? { 'stroke-dasharray': d } : {}) })));
    series.forEach(([k, name, c]) => { const v = S.growth[k].at(-1), yy = y(v) + (k === 'm' ? -4 : k === '2' ? 6 : 0); g.append(sv('circle', { cx: x(n - 1), cy: y(v), r: 4, fill: c })); const t = sv('text', { x: x(n - 1) + 10, y: yy + 4, class: 'end' }); t.append(sv('tspan', { class: 'nm' }, name + ' '), sv('tspan', W < 480 ? { x: x(n - 1) + 10, dy: 0 } : {}, W < 480 ? '' : money(v))); g.append(t); });
    const rule = sv('line', { y1: T, y2: H - B, class: 'rule', visibility: 'hidden' }), dots = series.map(([, , c]) => sv('circle', { r: 4.5, fill: c, stroke: '#fff', 'stroke-width': 2, visibility: 'hidden' })), tip = el('div', { className: 'tip', hidden: true }); g.append(rule, ...dots);
    const hold = el('div', { className: 'plot' }); hold.append(g, tip);
    hold.onpointermove = e => { const r = hold.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.round((e.clientX - r.left - L) / (W - L - R) * (n - 1)))); rule.setAttribute('x1', x(i)); rule.setAttribute('x2', x(i)); rule.setAttribute('visibility', 'visible'); series.forEach(([k], j) => { dots[j].setAttribute('cx', x(i)); dots[j].setAttribute('cy', y(S.growth[k][i])); dots[j].setAttribute('visibility', 'visible'); }); tip.replaceChildren(el('b', { textContent: mon(S.months[i]) }), ...series.map(([k, name, c]) => { const d = el('i'); d.style.background = c; return el('div', {}, d, el('span', { textContent: name }), el('span', { textContent: money(S.growth[k][i]) })); })); tip.hidden = false; tip.style.left = Math.min(W - 172, Math.max(0, x(i) < W / 2 ? x(i) + 14 : x(i) - 180)) + 'px'; };
    hold.onpointerleave = () => { rule.setAttribute('visibility', 'hidden'); dots.forEach(d => d.setAttribute('visibility', 'hidden')); tip.hidden = true; }; return hold;
  }
  function years(box) {
    const gap = S.years['3'].map((v, i) => v - S.years['1'][i]), W = box.clientWidth || 600, H = Math.max(260, Math.min(340, W * .6)), n = gap.length, L = 8, T = 26, B = 30, bw = (W - L * 2) / n, lo = -.1, hi = .32, y = v => T + (hi - v) / (hi - lo) * (H - T - B);
    const g = sv('svg', { width: W, height: H, role: 'img', 'aria-label': 'High group return minus low group return, by year. Positive in 9 of 14 years.' });
    gap.forEach((v, i) => { const a = y(Math.max(v, 0)), h = Math.max(2, Math.abs(y(v) - y(0))), b = sv('rect', { x: L + i * bw + 2, y: a, width: Math.min(bw - 4, 40), height: h, fill: v > 0 ? '#1c37b5' : '#c4202b' }); b.append(sv('title', {}, `${2010 + i} to ${2011 + i}: high ${pct(S.years['3'][i])}, low ${pct(S.years['1'][i])}`)); const cx = L + i * bw + 2 + Math.min(bw - 4, 40) / 2; g.append(b, sv('text', { x: cx, y: v > 0 ? a - 6 : a + h + 14, class: 'val', 'text-anchor': 'middle' }, W < 480 ? Math.round(v * 100) : pct(v)), sv('text', { x: cx, y: H - 4, class: 'tick', 'text-anchor': 'middle' }, W < 480 && i % 2 ? '' : '’' + String(10 + i))); });
    g.querySelectorAll('.tick').forEach(t => t.textContent = t.textContent.replace('’', '')); g.append(sv('line', { x1: L, x2: W - L, y1: y(0), y2: y(0), stroke: '#0c0c0c', 'stroke-width': 1.5 })); return g;
  }
  const risk = () => { const rows = [['', 'High', 'Middle', 'Low'], ['Average month', '1.44%', '1.18%', '0.82%'], ['Alpha a month', '0.23%', '−0.06%', '−0.49%'], ['Beta', '0.97', '1.00', '1.06'], ['Sharpe, monthly', '0.31', '0.25', '0.15'], ['Biggest drop', '−30%', '−24%', '−31%']]; return el('table', { className: 'risk' }, el('thead', {}, el('tr', {}, ...rows[0].map(t => el('th', { scope: 'col', textContent: t })))), el('tbody', {}, ...rows.slice(1).map(r => el('tr', {}, ...r.map((t, i) => el(i ? 'td' : 'th', { textContent: t })))))); };
  const views = [['Growth', 'Growth of $10,000, July 2010 to June 2024', growth], ['Year by year', 'High group minus low group, by July to June year', years], ['Risk', 'Risk and performance by group', risk]];
  function chart(box) {
    let v = 0; const title = el('h3'), stage = el('div', { className: 'stage' }), tabs = views.map((d, i) => el('button', { type: 'button', textContent: d[0], onclick() { v = i; draw(); } }));
    const draw = () => { tabs.forEach((t, i) => t.setAttribute('aria-pressed', i === v)); title.textContent = views[v][1]; stage.replaceChildren(views[v][2](stage)); };
    box.append(el('div', { className: 'seg' }, ...tabs), title, stage); let w = 0; new ResizeObserver(() => { if (stage.clientWidth && Math.abs(stage.clientWidth - w) > 2) { w = stage.clientWidth; draw(); } }).observe(stage); draw(); return box;
  }
  const cells = [
    ['Rank', `--Calculates gross profitability: GP = (Sales - COGS) / Total Assets
SELECT
    *,
    (SALE - COGS) as GrossProfit,
    ((SALE - COGS)/"AT") as GP
FROM
    FUNDA
WHERE
    "AT" > 0
    AND SALE IS NOT NULL
    AND COGS IS NOT NULL
    AND SICH NOT BETWEEN 6000 AND 6999
ORDER BY
    PERMNO, FYEAR`],
    ['Sort', `--Sorts stocks into 3 GP portfolios each July
--Portfolio 1 = Low GP, Portfolio 3 = High GP
select
    *,
    ntile(3) over(
        partition by PortFormDate
        order by GP, PERMNO
    ) as Portfolio
from
    StockCharacteristics
order by
    PortFormDate, GP, PERMNO`],
    ['Returns', `--Growth of $10,000 in each portfolio
--Drawdown = how far the value fell from its highest point so far
with value as (
    select
        Portfolio, DATE, WTDRET,
        10000 * product(1 + WTDRET) over(
            partition by Portfolio
            order by DATE
        ) as BuyHoldValue
    from PortfolioMarket
)
select
    *,
    BuyHoldValue / max(BuyHoldValue) over(
        partition by Portfolio
        order by DATE
    ) - 1 as Drawdown
from value`],
    ['Test', `--CAPM regression for each portfolio
select
    Portfolio,
    regr_intercept(EXRET, MKTRF) as Alpha,
    regr_slope(EXRET, MKTRF) as Beta,
    regr_r2(EXRET, MKTRF) as R2,
    avg(EXRET) / stddev_pop(EXRET) as SharpeRatio
from
    PortfolioMarket
group by
    Portfolio
order by
    Portfolio`]
  ];
  function notebook(box) { const pre = el('pre', { tabIndex: 0 }), tabs = cells.map(([n, code], i) => el('button', { type: 'button', textContent: `${i + 1}. ${n}`, onclick() { show(i); } })), show = i => { pre.innerHTML = UI.sql(cells[i][1]); pre.scrollTop = 0; tabs.forEach((t, j) => t.setAttribute('aria-pressed', i === j)); }; box.append(el('div', { className: 'seg' }, ...tabs), el('h3', { textContent: 'From the Deepnote notebook' }), pre); show(1); return box; }
  const mini = document.getElementById('mini'); if (mini) [['1', '#93a7ee', 2], ['m', '#0c0c0c', 2, '5 4'], ['3', '#1c37b5', 4]].forEach(([k, c, w, d]) => mini.append(sv('polyline', { points: S.growth[k].map((v, i) => (i / 168 * 296 + 12).toFixed(1) + ',' + (138 - v / 100000 * 126).toFixed(1)).join(' '), fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linejoin': 'round', ...(d ? { 'stroke-dasharray': d } : {}) })));
  document.querySelectorAll('[data-stock-chart]').forEach(chart); document.querySelectorAll('[data-notebook]').forEach(notebook); return { chart, notebook };
})();
