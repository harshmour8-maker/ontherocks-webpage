// Site analytics, kept in the same Upstash Redis database as orders.
// Every event is one short line in a list per day (India time): an:2026-11-29 → [ {...}, {...} ]
// Lists are deleted automatically after 400 days. No cookies, no names for ordinary visits:
// a visitor is a random ID kept in their own browser. Checkout events keep the name and phone the
// customer typed, so you can follow up on payments that didn't finish.
const { counterReady, redis, pipeline } = require('./_counter');
const { CATALOG } = require('./_lib');

const KEEP_DAYS = 400;
const IST = 5.5 * 3600e3;
const dayOf = ms => new Date(ms + IST).toISOString().slice(0, 10);

async function logEvent(ev) {
  if (!counterReady()) return;
  try {
    ev.ts = ev.ts || Date.now();
    const key = 'an:' + dayOf(ev.ts);
    const n = await redis('RPUSH', key, JSON.stringify(ev));
    if (n === 1) await redis('EXPIRE', key, String(KEEP_DAYS * 86400));
  } catch (e) { console.warn('[analytics] not saved:', e.message); }
}

// Never let analytics break checkout or payment.
const safeLog = ev => logEvent(ev).catch(() => {});

function sourceName(r, u) {
  const x = String(u || r || '').toLowerCase();
  if (!x) return 'Direct / typed in';
  if (/google/.test(x)) return 'Google';
  if (/instagram|^ig$/.test(x)) return 'Instagram';
  if (/facebook|fb\.|^fb$|m\.me/.test(x)) return 'Facebook';
  if (/whatsapp|wa\.me|^wa$/.test(x)) return 'WhatsApp';
  if (/bing/.test(x)) return 'Bing';
  if (/youtube|youtu\.be/.test(x)) return 'YouTube';
  if (/t\.co$|twitter|^x$|x\.com/.test(x)) return 'X / Twitter';
  if (/linkedin|lnkd/.test(x)) return 'LinkedIn';
  if (/blinkit|bigbasket|swiggy|zepto|flipkart/.test(x)) return x.replace(/^www\./, '');
  return x.replace(/^www\./, '');
}
const PAGE = { '/': 'Home', '/shop': 'Shop', '/artisanal': 'Artisanal', '/faq': 'FAQ', '/contact': 'Contact',
  '/delivery': 'Delivery policy', '/refunds': 'Refunds', '/privacy': 'Privacy', '/terms': 'Terms', '/order': 'Order confirmation' };
const DEV = { m: 'Mobile', d: 'Computer', t: 'Tablet' };

function top(map, n = 10) {
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([name, count]) => ({ name, count }));
}
const inc = (m, k, by = 1) => m.set(k, (m.get(k) || 0) + by);

async function summary(fromMs, toMs) {
  // every India-time day touched by the period (max 400)
  const days = [];
  for (let t = Date.parse(dayOf(fromMs) + 'T00:00:00+05:30'); t <= toMs && days.length < KEEP_DAYS; t += 86400e3) days.push(dayOf(t));
  const lists = [];
  for (let i = 0; i < days.length; i += 30) lists.push(...await pipeline(days.slice(i, i + 30).map(d => ['LRANGE', 'an:' + d, '0', '-1'])));

  const ev = [];
  lists.forEach(l => (l || []).forEach(x => { try { const e = JSON.parse(x); if (e.ts >= fromMs && e.ts <= toMs) ev.push(e); } catch (_) {} }));

  const visitors = new Set(), newV = new Set(), oldV = new Set(), sessions = new Set();
  const cartV = new Set(), chkV = new Set(), buyV = new Set();
  const pages = new Map(), sources = new Map(), devices = new Map(), cities = new Map(), hours = Array(24).fill(0);
  const addQty = new Map(), addVis = new Map(), seenAdd = new Set();
  const perDay = new Map(days.map(d => [d, { day: d, visitors: new Set(), newVisitors: new Set(), views: 0, orders: 0, revenue: 0 }]));
  const devOf = new Map(), cityOf = new Map(), srcOf = new Map();
  let views = 0, orders = 0, revenue = 0, firstTs = null;
  const checkouts = [], paidRefs = new Set(), lastBuy = new Map();
  const live = new Set(), now = Date.now();

  for (const e of ev) {
    if (firstTs === null || e.ts < firstTs) firstTs = e.ts;
    const pd = perDay.get(dayOf(e.ts));
    if (e.t === 'pv') {
      views++; visitors.add(e.v); sessions.add(e.s || e.v);
      if (e.n) newV.add(e.v);
      if (e.k > 1) oldV.add(e.v);
      inc(pages, PAGE[e.p] || e.p || '/');
      hours[new Date(e.ts + IST).getUTCHours()]++;
      if (e.d) devOf.set(e.v, DEV[e.d] || 'Other');
      if (e.c) cityOf.set(e.v, e.c);
      if (!srcOf.has(e.s || e.v)) srcOf.set(e.s || e.v, sourceName(e.r, e.u));   // source of each visit's first page
      if (pd) { pd.views++; pd.visitors.add(e.v); if (e.n) pd.newVisitors.add(e.v); }
      if (now - e.ts < 5 * 60e3) live.add(e.v);
    } else if (e.t === 'add') {
      cartV.add(e.v);
      const name = (CATALOG[e.id] && CATALOG[e.id].n) || e.id;
      inc(addQty, name, e.q || 1);
      if (!seenAdd.has(e.v + '|' + e.id)) { seenAdd.add(e.v + '|' + e.id); inc(addVis, name); }
    } else if (e.t === 'chk') {
      if (e.v) chkV.add(e.v);
      checkouts.push(e);
    } else if (e.t === 'buy') {
      orders++; revenue += e.total || 0; if (e.v) buyV.add(e.v); paidRefs.add(e.ref);
      if (e.v) lastBuy.set(e.v, Math.max(lastBuy.get(e.v) || 0, e.ts));
      if (pd) { pd.orders++; pd.revenue += e.total || 0; }
    }
  }
  devOf.forEach(d => inc(devices, d)); cityOf.forEach(c => inc(cities, c)); srcOf.forEach(s => inc(sources, s));

  // checkout started but never paid (and that person didn't pay later with another attempt)
  const unpaid = checkouts
    .filter(c => !paidRefs.has(c.ref) && !(c.v && (lastBuy.get(c.v) || 0) > c.ts))
    .sort((a, b) => b.ts - a.ts);
  const seenPhone = new Set();
  const dropped = unpaid.filter(c => { const k = c.phone || c.ref; if (seenPhone.has(k)) return false; seenPhone.add(k); return true; })
    .slice(0, 100).map(c => ({ ts: c.ts, name: c.name, phone: c.phone, total: c.total, items: c.items, ref: c.ref }));

  const abandoned = [...cartV].filter(v => !buyV.has(v)).length;
  // repeat = came back: a 2nd or later visit (30 min apart) happened in this period. Someone can be new AND repeat in one period.
  const returning = oldV.size;
  return {
    from: fromMs, to: toMs, firstTs, events: ev.length,
    visitors: visitors.size, newVisitors: newV.size, returningVisitors: returning,
    sessions: sessions.size, views, viewsPerVisit: sessions.size ? +(views / sessions.size).toFixed(1) : 0,
    liveNow: live.size,
    funnel: { visitors: visitors.size, addedToCart: cartV.size, startedCheckout: chkV.size, ordered: buyV.size },
    addedNotOrdered: abandoned,
    cartAbandonRate: cartV.size ? Math.round(abandoned / cartV.size * 100) : 0,
    conversionRate: visitors.size ? +(buyV.size / visitors.size * 100).toFixed(1) : 0,
    orders, revenue: Math.round(revenue), avgOrder: orders ? Math.round(revenue / orders) : 0,
    pages: top(pages), sources: top(sources), devices: top(devices), cities: top(cities),
    products: top(addVis).map(p => ({ ...p, qty: addQty.get(p.name) || 0 })),
    hours,
    daily: [...perDay.values()].map(d => ({ day: d.day, visitors: d.visitors.size, newVisitors: d.newVisitors.size, views: d.views, orders: d.orders, revenue: Math.round(d.revenue) })),
    unpaidCheckouts: dropped,
  };
}

module.exports = { logEvent, safeLog, summary, dayOf };
