// Reads the public contribution calendar from GitHub so the page never shows made-up numbers.
module.exports = async (req, res) => {
  try {
    const r = await fetch('https://github.com/users/Kbhamare44/contributions', { headers: { 'user-agent': 'krishbhamare.vercel.app' } });
    if (!r.ok) throw new Error('GitHub answered ' + r.status);
    const html = await r.text();
    const days = [];
    for (const tag of html.match(/<td[^>]*data-date="[^>]*>/g) || []) {
      const date = /data-date="([^"]+)"/.exec(tag), level = /data-level="(\d)"/.exec(tag);
      if (date && level) days.push([date[1], Number(level[1])]);
    }
    if (!days.length) throw new Error('No days found');
    days.sort((a, b) => (a[0] < b[0] ? -1 : 1));
    const total = /([\d,]+)\s+contributions?/.exec(html);
    res.setHeader('cache-control', 'public, s-maxage=21600, stale-while-revalidate=86400');
    res.status(200).json({ total: total ? Number(total[1].replace(/,/g, '')) : null, days });
  } catch (e) {
    res.status(502).json({ error: String(e.message || e) });
  }
};
