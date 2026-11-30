// POST /api/create-order  { items:[{id,qty}], customer:{name,phone,email,city,address,lat?,lng?} }
// Prices the cart on the server, checks stock, and creates a Razorpay order. Customer and item
// details are saved in the order's notes, so every order is visible in your Razorpay dashboard too.
const { handler, HttpError, priceCart, checkCustomer, checkSlot, razorpay, env, CATALOG } = require('./_lib');
const { safeLog } = require('./_analytics');
const { checkCartStock, packCart } = require('./_stock');

module.exports = handler(async body => {
  const { total, delivery, discount, lines } = priceCart(body.items);
  const c = checkCustomer(body.customer);
  if (!c.email) throw new HttpError(400, 'Add your email so we can send your receipt.');
  const slot = checkSlot(body.slot);
  const items = body.items.map(i => ({ id: i.id, qty: Math.floor(Number(i.qty)), price: CATALOG[i.id].p }));
  await checkCartStock(items);
  const ref = 'OTR-' + Date.now().toString(36).toUpperCase();
  const vid = String(body.vid || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24);

  const order = await razorpay('orders', {
    amount: Math.round(total * 100), // paise
    currency: 'INR',
    receipt: ref,
    notes: {
      name: c.name, phone: c.phone, email: c.email || '-', city: c.city,
      address: c.address, map_address: c.mapAddress || '-', items: lines.join('; ').slice(0, 255),
      cart: packCart(items), delivery: String(delivery), discount: String(discount), slot: `${slot.label}|${slot.start}`,
      location: c.lat !== undefined ? `${c.lat},${c.lng}` : '-',
      vid: vid || '-',
    },
  });

  // site analytics: checkout started (shows in admin as 'started checkout, not paid' until payment arrives)
  await safeLog({ t: 'chk', v: vid, ref, total, name: c.name, phone: c.phone, items: items.map(i => `${CATALOG[i.id].n} × ${i.qty}`).join(', ').slice(0, 200) });

  return { orderId: order.id, amount: order.amount, keyId: env('RAZORPAY_KEY_ID'), ref };
});
