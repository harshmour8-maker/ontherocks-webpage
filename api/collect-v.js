// POST /api/collect-v — the website's own visit counter (see api/_analytics.js).
// Takes page views and add-to-cart taps from assets/a.js. Ignores bots. Never returns an error to visitors.
const { handler, CATALOG } = require('./_lib');
const { logEvent } = require('./_analytics');

const id = x => String(x || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24);
const txt = (x, n) => String(x || '').replace(/[^\w .,'&/:-]/g, '').trim().slice(0, n);
const BOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|lighthouse|pingdom|uptime|gtmetrix|curl|wget|python-requests/i;

function hostOf(r) {
  try { const h = new URL(String(r)).hostname.replace(/^www\./, ''); return /(^|\.)ontherocks\.co\.in$|localhost|vercel\.app$/.test(h) ? '' : h.slice(0, 60); }
  catch (_) { return ''; }
}
function cityOf(req) {
  const h = req.headers || {};
  let c = h['x-vercel-ip-city'] || '';
  try { c = decodeURIComponent(c); } catch (_) {}
  const country = h['x-vercel-ip-country'] || '';
  c = txt(c, 40);
  if (!c) return '';
  return country && country !== 'IN' ? `${c}, ${country}` : c;
}

module.exports = handler(async (b, req) => {
  try {
    const ua = String((req.headers || {})['user-agent'] || '');
    if (!ua || BOTS.test(ua)) return { ok: true };
    const v = id(b.v), s = id(b.s), t = String(b.t || '');
    if (!v) return { ok: true };
    const ev = { t, v, s };
    if (t === 'pv') {
      ev.p = String(b.p || '/').toLowerCase().replace(/[^a-z0-9/_-]/g, '').replace(/\.html$/, '').slice(0, 40) || '/';
      if (b.n) ev.n = 1;
      ev.k = Math.min(Math.max(parseInt(b.k, 10) || 1, 1), 9999);   // visit number for this browser (2+ = came back)
      const r = hostOf(b.r); if (r) ev.r = r;
      const u = txt(b.u, 30).toLowerCase(); if (u) ev.u = u;
      ev.d = /iPad|Tablet/i.test(ua) ? 't' : /Mobi|Android|iPhone/i.test(ua) ? 'm' : 'd';
      const c = cityOf(req); if (c) ev.c = c;
    } else if (t === 'add') {
      if (!CATALOG[b.id]) return { ok: true };
      ev.id = b.id; ev.q = Math.min(Math.max(parseInt(b.q, 10) || 1, 1), 50);
    } else return { ok: true };
    await logEvent(ev);
  } catch (_) { /* analytics must never bother a visitor */ }
  return { ok: true };
});
