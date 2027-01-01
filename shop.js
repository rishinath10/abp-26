// Online shop: prices, packs, delivery options and WhatsApp orders.
//
// Visitors fill a cart on the website and send the order summary to the company's WhatsApp.
// Before WhatsApp opens, the order is checked here against the real prices and saved in
// DATA_DIR/orders.json, so no order is lost if a chat is missed.
// Prices, packs, stock, delivery fees and the WhatsApp number are edited at /admin/shop.html
// and kept in DATA_DIR/shop.json, so new code never overwrites them.
// The server runs on Node.js 10: no optional chaining (?.) or ?? here.

'use strict';

const fs = require('fs');
const fsp = require('fs').promises;
const path = require('path');
const express = require('express');

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const money = (v) => {
  if (v === '' || v === null || v === undefined) return null;
  const n = Math.round(Number(v) * 100) / 100;
  return Number.isFinite(n) && n >= 0 && n < 1000000 ? n : null;
};
const int = (v, min, max, dflt) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : dflt;
};
const rm = (n) => `RM ${Number(n).toFixed(2)}`;

const STATES = ['Johor', 'Kedah', 'Kelantan', 'Kuala Lumpur', 'Labuan', 'Melaka', 'Negeri Sembilan', 'Pahang', 'Penang', 'Perak',
  'Perlis', 'Putrajaya', 'Sabah', 'Sarawak', 'Selangor', 'Terengganu'];
const ORDER_STATUSES = ['new', 'confirmed', 'paid', 'delivered', 'cancelled'];

// Placeholder prices by can size, used until real prices are entered in the admin.
const PLACEHOLDER = {
  '250ml': { can: 2.5, carton: 54, wholesale: 48 },
  '300ml': { can: 3, carton: 64.8, wholesale: 57.6 },
  '315ml': { can: 3.2, carton: 69, wholesale: 61.2 },
  '325ml': { can: 3.3, carton: 72, wholesale: 63.6 },
};

function defaults(products) {
  return {
    whatsapp: '',            // digits with country code, e.g. 60123456789
    showPrices: true,        // false: no prices on the site, the order asks for a quote
    pricesConfirmed: false,  // false: the admin shows a reminder that prices are placeholders
    cartonSize: 24,
    wholesaleMin: 10,        // cartons
    orderNote: 'We reply on WhatsApp to confirm stock, delivery date and payment (bank transfer or DuitNow).',
    delivery: [
      { id: 'kv', label: 'Delivery in Klang Valley', note: 'KL, Selangor & Putrajaya. 1 to 3 working days.', fee: 10, freeOver: 150, minOrder: 30, needsAddress: true, states: ['Kuala Lumpur', 'Selangor', 'Putrajaya'] },
      { id: 'west', label: 'Courier, Peninsular Malaysia', note: '2 to 5 working days.', fee: 18, freeOver: 300, minOrder: 50, needsAddress: true, states: STATES.filter((x) => ['Sabah', 'Sarawak', 'Labuan'].indexOf(x) < 0) },
      { id: 'east', label: 'Courier, Sabah, Sarawak & Labuan', note: '4 to 8 working days.', fee: 35, freeOver: null, minOrder: 50, needsAddress: true, states: ['Sabah', 'Sarawak', 'Labuan'] },
      { id: 'pickup', label: 'Self-pickup at Seri Kembangan HQ', note: 'Collect from our office after we confirm your order.', fee: 0, freeOver: null, minOrder: 0, needsAddress: false, states: [] },
    ],
    products: products.map((p) => {
      const ph = PLACEHOLDER[p.volume] || PLACEHOLDER['300ml'];
      return { slug: p.slug, available: true, inStock: true, can: ph.can, carton: ph.carton, wholesale: ph.wholesale };
    }),
  };
}

// Cleans what the admin sends. Returns { shop, errors }.
function clean(input, products) {
  const b = input || {};
  const errors = [];
  const whatsapp = String(b.whatsapp || '').replace(/\D/g, '').replace(/^0/, '60');
  if (whatsapp && !/^\d{9,15}$/.test(whatsapp)) errors.push('The WhatsApp number should have 9 to 15 digits, with the country code (60 for Malaysia).');
  const delivery = (Array.isArray(b.delivery) ? b.delivery : []).slice(0, 8).map((d, i) => ({
    id: /^[a-z0-9-]{1,20}$/.test(d && d.id) ? d.id : `opt${i + 1}`,
    label: str(d && d.label, 80),
    note: str(d && d.note, 160),
    fee: money(d && d.fee) === null ? 0 : money(d.fee),
    freeOver: money(d && d.freeOver),
    minOrder: money(d && d.minOrder) || 0,
    needsAddress: !(d && d.needsAddress === false),
    states: (Array.isArray(d && d.states) ? d.states : []).filter((s) => STATES.indexOf(s) >= 0),
  })).filter((d) => d.label);
  if (!delivery.length) errors.push('Keep at least one delivery or pickup option.');
  const ids = {};
  delivery.forEach((d) => { if (ids[d.id]) d.id = `${d.id}-${Math.random().toString(36).slice(2, 5)}`; ids[d.id] = 1; });
  const given = {};
  (Array.isArray(b.products) ? b.products : []).forEach((p) => { if (p && p.slug) given[p.slug] = p; });
  const list = products.map((p) => {
    const g = given[p.slug] || {};
    return { slug: p.slug, available: g.available !== false, inStock: g.inStock !== false, can: money(g.can), carton: money(g.carton), wholesale: money(g.wholesale) };
  });
  return {
    errors,
    shop: {
      whatsapp,
      showPrices: b.showPrices !== false,
      pricesConfirmed: b.pricesConfirmed === true,
      cartonSize: int(b.cartonSize, 1, 200, 24),
      wholesaleMin: int(b.wholesaleMin, 1, 10000, 10),
      orderNote: str(b.orderNote, 300),
      delivery,
      products: list,
    },
  };
}

// The packs a visitor can buy for one drink, from the shop settings.
function packsFor(shop, slug) {
  const s = shop.products.find((x) => x.slug === slug);
  if (!s || !s.available) return [];
  const out = [];
  if (s.can !== null) out.push({ id: 'can', label: 'Single can', units: 1, price: s.can, min: 1, wholesale: false });
  if (s.carton !== null) out.push({ id: 'carton', label: `Carton (${shop.cartonSize} cans)`, units: shop.cartonSize, price: s.carton, min: 1, wholesale: false });
  if (s.wholesale !== null) out.push({ id: 'wholesale', label: `Wholesale carton (${shop.cartonSize} cans)`, units: shop.cartonSize, price: s.wholesale, min: shop.wholesaleMin, wholesale: true });
  return out;
}

module.exports = function shop(app, opts) {
  const SITE = opts.SITE;
  const DATA_DIR = opts.DATA_DIR;
  const requireAdmin = opts.requireAdmin;
  const limiter = opts.limiter;
  const notify = opts.notify || (() => Promise.resolve());
  const SHOP_FILE = path.join(DATA_DIR, 'shop.json');
  const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
  const products = SITE.products;
  const productTitle = opts.productTitle || ((p) => p.name);

  let current = defaults(products);
  try {
    const saved = JSON.parse(fs.readFileSync(SHOP_FILE, 'utf8'));
    current = clean(saved, products).shop;
  } catch (e) {
    if (e.code !== 'ENOENT') console.error('Could not read shop settings, using defaults:', e.message);
  }
  let orders = [];
  try { orders = JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8')); if (!Array.isArray(orders)) orders = []; } catch (e) { orders = []; }

  // What pages see: the same object on the server (page rendering) and in the browser (/js/shop.js).
  function publicShop() {
    return {
      whatsapp: current.whatsapp,
      showPrices: current.showPrices,
      orderNote: current.orderNote,
      cartonSize: current.cartonSize,
      wholesaleMin: current.wholesaleMin,
      delivery: current.delivery,
      states: STATES,
      items: current.products.filter((p) => p.available).map((p) => ({ slug: p.slug, inStock: p.inStock, packs: current.showPrices ? packsFor(current, p.slug) : packsFor(current, p.slug).map((k) => Object.assign({}, k, { price: null })) })),
    };
  }
  SITE.shop = publicShop();

  const writeJson = async (file, data) => {
    await fsp.mkdir(DATA_DIR, { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    await fsp.writeFile(tmp, JSON.stringify(data, null, 2));
    await fsp.rename(tmp, file);
  };

  app.get('/js/shop.js', (req, res) => {
    res.set('Cache-Control', 'no-cache');
    res.type('application/javascript').send(`window.SITE.shop = ${JSON.stringify(SITE.shop).replace(/</g, '\\u003c')};\n`);
  });

  // ---------- Orders from the website ----------
  function orderId() {
    const d = new Date(Date.now() + 8 * 3600 * 1000); // Malaysia time
    const day = d.toISOString().slice(2, 10).replace(/-/g, '');
    const n = orders.filter((o) => o.id.indexOf(`ABP-${day}-`) === 0).length + 1;
    return `ABP-${day}-${String(n).padStart(3, '0')}`;
  }

  function orderText(o) {
    const lines = [`*New order ${o.id}*`, 'From bigpower.asia', '', '*Items*'];
    o.items.forEach((it, i) => {
      lines.push(`${i + 1}. ${it.name} - ${it.pack} x ${it.qty}${it.total !== null ? ` = ${rm(it.total)}` : ''}`);
    });
    lines.push('');
    if (o.subtotal !== null) {
      lines.push(`Subtotal: ${rm(o.subtotal)}`);
      lines.push(`Delivery: ${o.deliveryFee === null ? 'to be confirmed' : o.deliveryFee === 0 ? 'free' : rm(o.deliveryFee)}`);
      lines.push(`*Total: ${rm(o.total)}*${o.deliveryFee === null ? ' + delivery' : ''}`);
    } else {
      lines.push('Please send me a quote for these items.');
    }
    lines.push('', '*Customer*', `Name: ${o.customer.name}`, `Phone: ${o.customer.phone}`);
    if (o.customer.business) lines.push(`Business: ${o.customer.business}`);
    lines.push(`Delivery: ${o.delivery.label}`);
    if (o.customer.address) lines.push(`Address: ${o.customer.address}, ${o.customer.postcode} ${o.customer.city}, ${o.customer.state}`);
    if (o.customer.note) lines.push(`Note: ${o.customer.note}`);
    lines.push('', 'Please confirm my order and send payment details. Thank you!');
    return lines.join('\n');
  }

  // Checks a cart against the current prices. Used for the order and for the checkout page totals.
  function price(body) {
    const errors = [];
    const rawItems = Array.isArray(body.items) ? body.items.slice(0, 60) : [];
    const items = [];
    rawItems.forEach((it) => {
      const p = products.find((x) => x.slug === (it && it.slug));
      const s = current.products.find((x) => x.slug === (it && it.slug));
      if (!p || !s || !s.available) return errors.push('One of the drinks in your cart is no longer sold online.');
      if (!s.inStock) return errors.push(`${p.name} is out of stock at the moment.`);
      const pack = packsFor(current, p.slug).find((k) => k.id === (it && it.pack));
      if (!pack) return errors.push(`Please choose a pack for ${p.name} again.`);
      const qty = int(it.qty, 0, 100000, 0);
      if (qty < pack.min) return errors.push(`${p.name}: wholesale orders start at ${pack.min} cartons.`);
      const unit = current.showPrices ? pack.price : null;
      items.push({ slug: p.slug, name: productTitle(p), pack: pack.label, packId: pack.id, wholesale: pack.wholesale, qty, unit, total: unit === null ? null : Math.round(unit * qty * 100) / 100 });
    });
    if (!items.length && !errors.length) errors.push('Your cart is empty.');
    const delivery = current.delivery.find((d) => d.id === body.delivery) || null;
    if (!delivery) errors.push('Please choose delivery or pickup.');
    const subtotal = current.showPrices ? Math.round(items.reduce((a, it) => a + it.total, 0) * 100) / 100 : null;
    const wholesale = items.some((it) => it.wholesale);
    let deliveryFee = null;
    if (delivery && subtotal !== null && !wholesale) {
      deliveryFee = delivery.freeOver !== null && subtotal >= delivery.freeOver ? 0 : delivery.fee;
      if (!errors.length && delivery.minOrder && subtotal < delivery.minOrder) errors.push(`${delivery.label} needs an order of at least ${rm(delivery.minOrder)}.`);
    }
    if (delivery && !delivery.needsAddress) deliveryFee = subtotal === null ? null : 0;
    const total = subtotal === null ? null : Math.round((subtotal + (deliveryFee || 0)) * 100) / 100;
    return { errors, items, delivery, subtotal, deliveryFee, total, wholesale };
  }

  app.post('/api/order', limiter(12, 10 * 60 * 1000), express.json({ limit: '30kb' }), async (req, res) => {
    const b = req.body || {};
    if (b.website) return res.json({ ok: true, id: 'ABP-TEST', text: '' }); // spam trap filled
    const r = price(b);
    const c = b.customer || {};
    const customer = {
      name: str(c.name, 80),
      phone: str(c.phone, 30),
      business: str(c.business, 100),
      address: str(c.address, 200),
      postcode: str(c.postcode, 10),
      city: str(c.city, 60),
      state: STATES.indexOf(c.state) >= 0 ? c.state : '',
      note: str(c.note, 500),
    };
    if (!customer.name) r.errors.push('Please enter your name.');
    if (!/^\+?[\d\s-]{8,20}$/.test(customer.phone)) r.errors.push('Please enter a phone number we can reach you on.');
    if (r.delivery && r.delivery.needsAddress) {
      if (!customer.address || !customer.city || !customer.state) r.errors.push('Please fill in the delivery address.');
      if (!/^\d{5}$/.test(customer.postcode)) r.errors.push('Please enter a 5-digit postcode.');
      if (customer.state && r.delivery.states.length && r.delivery.states.indexOf(customer.state) < 0) {
        r.errors.push(`${r.delivery.label} does not cover ${customer.state}. Please pick another delivery option.`);
      }
    } else { customer.address = ''; customer.postcode = ''; customer.city = ''; customer.state = ''; }
    if (r.wholesale && !customer.business) r.errors.push('Wholesale orders need a business or shop name.');
    if (r.errors.length) return res.status(400).json({ error: r.errors.filter((e, i, a) => a.indexOf(e) === i).join(' ') });
    if (!current.whatsapp) return res.status(503).json({ error: 'Online ordering is not open yet. Please call us to order.' });

    const order = {
      id: orderId(), date: new Date().toISOString(), status: 'new',
      items: r.items, subtotal: r.subtotal, deliveryFee: r.deliveryFee, total: r.total, wholesale: r.wholesale,
      delivery: { id: r.delivery.id, label: r.delivery.label }, customer,
    };
    order.text = orderText(order);
    orders.unshift(order);
    if (orders.length > 5000) orders.length = 5000;
    try { await writeJson(ORDERS_FILE, orders); } catch (e) { console.error('Could not save order', order.id, e.message); }
    notify(`New website order ${order.id}${order.total !== null ? ` (${rm(order.total)})` : ''}`, order.text).catch(() => {});
    res.json({ ok: true, id: order.id, text: order.text, whatsapp: current.whatsapp });
  });

  // ---------- Admin ----------
  app.get('/api/admin/shop', requireAdmin, (req, res) => {
    res.json({ shop: current, products: products.map((p) => ({ slug: p.slug, name: productTitle(p), volume: p.volume, image: p.image })), states: STATES });
  });
  app.post('/api/admin/shop', requireAdmin, express.json({ limit: '100kb' }), async (req, res) => {
    const r = clean(req.body, products);
    if (r.errors.length) return res.status(400).json({ error: r.errors.join(' ') });
    current = r.shop;
    SITE.shop = publicShop();
    try { await writeJson(SHOP_FILE, current); } catch (e) { return res.status(500).json({ error: 'Could not save. Please try again.' }); }
    res.json({ ok: true, shop: current });
  });
  app.get('/api/admin/orders', requireAdmin, (req, res) => res.json({ orders: orders.slice(0, 500), statuses: ORDER_STATUSES }));
  app.post('/api/admin/orders/:id', requireAdmin, express.json({ limit: '2kb' }), async (req, res) => {
    const o = orders.find((x) => x.id === req.params.id);
    if (!o) return res.status(404).json({ error: 'Order not found.' });
    const status = str(req.body && req.body.status, 20);
    if (ORDER_STATUSES.indexOf(status) < 0) return res.status(400).json({ error: 'Unknown status.' });
    o.status = status;
    try { await writeJson(ORDERS_FILE, orders); } catch (e) { return res.status(500).json({ error: 'Could not save. Please try again.' }); }
    res.json({ ok: true });
  });
};
