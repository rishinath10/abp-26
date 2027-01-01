// Asia Big Power website server.
//
// - Serves the site with clean addresses (/products, /partners, /events/<post>).
// - Sends the contact, partner, newsletter and notify forms by email (POST /api/contact).
// - Runs a password-protected admin at /admin for Events & News posts and photos.
// - Serves the bottle-cap promo at claim.bigpower.asia (claim.js), edited at /admin/claim.html.
//
// Posts and uploaded photos live in DATA_DIR (default: ./data, kept out of git),
// so pulling new code never touches them.
//
// Settings come from environment variables (cPanel → Setup Node.js App → Environment variables):
//   ADMIN_PASSWORD   password for /admin (required for the admin to work)
//   SESSION_SECRET   optional, any long random text; signs admin logins
//   SMTP_HOST, SMTP_PORT (465 or 587), SMTP_USER, SMTP_PASS   the mailbox that sends form emails
//   MAIL_TO          where form emails go (default: SMTP_USER)
//   SITE_URL         e.g. https://bigpower.asia, used in the sitemap and link previews
//   DATA_DIR         optional, where posts and uploads are kept

'use strict';

const fs = require('fs');
const fsp = require('fs').promises;
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const zlib = require('zlib');
const express = require('express');
const multer = require('multer');
const smtp = require('./smtp');

const ROOT = __dirname;
const env = process.env;
const PORT = env.PORT || 3000;
const DATA_DIR = path.resolve(env.DATA_DIR || path.join(ROOT, 'data'));
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const POSTS_FILE = path.join(DATA_DIR, 'posts.json');
const SITE_URL = (env.SITE_URL || '').replace(/\/+$/, '');
const POST_TYPES = ['blog', 'event', 'exhibition'];

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ---------- Site data and page builder ----------
// js/data.js (products, brands) and js/app.js (page builder) run here too, so every page is sent
// fully written out: search engines and AI crawlers see the text without running JavaScript.
const render = vm.createContext({ window: { __SSR: true }, URLSearchParams });
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/data.js'), 'utf8'), render, { filename: 'js/data.js' });
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8'), render, { filename: 'js/app.js' });
const SITE = render.window.SITE;

// ---------- Posts store ----------
let posts = [];
function loadPosts() {
  if (!fs.existsSync(POSTS_FILE)) {
    const seed = path.join(ROOT, 'content/posts.json');
    fs.writeFileSync(POSTS_FILE, fs.existsSync(seed) ? fs.readFileSync(seed) : '[]');
  }
  posts = JSON.parse(fs.readFileSync(POSTS_FILE, 'utf8'));
}
async function savePosts() {
  const tmp = `${POSTS_FILE}.${process.pid}.tmp`;
  await fsp.writeFile(tmp, JSON.stringify(posts, null, 2));
  await fsp.rename(tmp, POSTS_FILE);
}
loadPosts();

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const isImagePath = (v) => /^\/(uploads|images)\/[\w\-./]+$/.test(v) && !v.includes('..');

function cleanPost(input) {
  const p = {
    slug: str(input.slug, 80).toLowerCase(),
    type: POST_TYPES.includes(input.type) ? input.type : 'blog',
    title: str(input.title, 160),
    date: str(input.date, 10),
    endDate: str(input.endDate, 10),
    location: str(input.location, 120),
    venue: str(input.venue, 160),
    booth: str(input.booth, 80),
    image: str(input.image, 300),
    partner: str(input.partner, 80),
    partnerLogo: str(input.partnerLogo, 300),
    excerpt: str(input.excerpt, 300),
    body: str(input.body, 50000),
    featured: input.featured === true,
    contain: input.contain === true,
    gallery: Array.isArray(input.gallery) ? input.gallery.slice(0, 40)
      .map((g) => ({ src: str(g && g.src, 300), caption: str(g && g.caption, 200) }))
      .filter((g) => isImagePath(g.src)) : [],
  };
  const errors = [];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) errors.push('Web address must use only lowercase letters, numbers and dashes.');
  if (!p.title) errors.push('Title is required.');
  if (!isDate(p.date)) errors.push('Date is required.');
  if (p.endDate && (!isDate(p.endDate) || p.endDate < p.date)) errors.push('End date must be on or after the start date.');
  if (p.image && !isImagePath(p.image)) errors.push('Cover photo is not valid.');
  if (p.partnerLogo && !isImagePath(p.partnerLogo)) errors.push('Partner logo is not valid.');
  ['endDate', 'location', 'venue', 'booth', 'image', 'partner', 'partnerLogo'].forEach((k) => { if (!p[k]) delete p[k]; });
  if (!p.featured) delete p.featured;
  if (!p.contain) delete p.contain;
  return { post: p, errors };
}

// ---------- Compression and caching ----------
const wantsGzip = (req) => /\bgzip\b/.test(req.headers['accept-encoding'] || '');
function sendText(req, res, body, type, gz) {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(body);
  res.type(type).vary('Accept-Encoding');
  if (buf.length > 1024 && wantsGzip(req)) {
    res.set('Content-Encoding', 'gzip');
    return res.send(gz || zlib.gzipSync(buf));
  }
  res.send(buf);
}

// CSS and JS files are read once at start-up and kept compressed. Pages link them as file.css?v=<hash>,
// so browsers can keep them for a year and still get new ones as soon as a file changes.
const ASSETS = {};
['css', 'js'].forEach((dir) => {
  fs.readdirSync(path.join(ROOT, dir)).filter((f) => /\.(css|js)$/.test(f)).forEach((f) => {
    const raw = fs.readFileSync(path.join(ROOT, dir, f));
    ASSETS[`/${dir}/${f}`] = {
      raw, gz: zlib.gzipSync(raw, { level: 9 }), type: path.extname(f),
      hash: crypto.createHash('md5').update(raw).digest('hex').slice(0, 10),
    };
  });
});

// ---------- App ----------
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 'loopback');

app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'SAMEORIGIN',
  });
  next();
});

// Site ownership files for Google Search Console and similar (kept in ./verification)
app.get(/^\/(google[0-9a-f]+\.html|BingSiteAuth\.xml|yandex_[0-9a-f]+\.html)$/, (req, res, next) => {
  const file = path.join(ROOT, 'verification', req.path.slice(1));
  fs.access(file, (err) => (err ? next() : res.sendFile(file)));
});

// Old addresses from the previous website
const OLD_PAGES = { '/index.html': '/', '/about.html': '/about', '/blog.html': '/events', '/contact.html': '/contact',
  '/gallery.html': '/gallery', '/network.html': '/network', '/products.html': '/products', '/product-detail.html': '/products',
  '/product/tiger-power-325': '/product/tiger-power-315' }; // Tiger Power is 315ml, not 325ml
app.get(Object.keys(OLD_PAGES), (req, res) => res.redirect(301, OLD_PAGES[req.path]));

app.get('/js/posts.js', (req, res) => {
  res.set('Cache-Control', 'no-cache');
  sendText(req, res, `window.SITE.posts = ${JSON.stringify(posts).replace(/</g, '\\u003c')};\n`, 'application/javascript');
});

app.get(/^\/(css|js)\/[\w.-]+$/, (req, res, next) => {
  const a = ASSETS[req.path];
  if (!a) return next();
  res.set('Cache-Control', req.query.v === a.hash ? 'public, max-age=31536000, immutable' : 'public, max-age=3600');
  sendText(req, res, a.raw, a.type, a.gz);
});

const staticOpts = { maxAge: '7d', index: false, dotfiles: 'deny' };
app.use('/images', express.static(path.join(ROOT, 'images'), staticOpts));
// Smaller copies of uploaded photos are named "photo-sm.webp". When a photo has
// none (older uploads), the full photo is sent instead.
app.get(/^\/uploads\/([\w\-./]+)-sm\.(webp|jpe?g|png)$/i, (req, res, next) => {
  const base = req.params[0]; const ext = req.params[1];
  if (base.includes('..')) return next();
  fs.access(path.join(UPLOAD_DIR, `${base}-sm.${ext}`), (missing) => {
    if (!missing) return next();
    res.set('Cache-Control', 'public, max-age=86400');
    res.sendFile(path.join(UPLOAD_DIR, `${base}.${ext}`), { dotfiles: 'deny' }, (err) => { if (err && !res.headersSent) next(); });
  });
});
app.use('/uploads', express.static(UPLOAD_DIR, { ...staticOpts, maxAge: '30d', immutable: true }));

// ---------- Simple per-IP rate limits ----------
function limiter(max, windowMs) {
  const hits = new Map();
  setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (v.reset < now) hits.delete(k); }, windowMs).unref();
  return (req, res, next) => {
    const now = Date.now();
    const h = hits.get(req.ip);
    if (!h || h.reset < now) { hits.set(req.ip, { n: 1, reset: now + windowMs }); return next(); }
    if (++h.n > max) return res.status(429).json({ error: 'Too many attempts. Please try again later.' });
    next();
  };
}

// ---------- Form emails ----------
const mailReady = !!(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
const smtpOpts = { host: env.SMTP_HOST, port: Number(env.SMTP_PORT || 465), user: env.SMTP_USER, pass: env.SMTP_PASS };

const FORM_LABELS = { contact: 'Contact', partner: 'Partner enquiry', newsletter: 'Newsletter', notify: 'Store launch', claim: 'Cap promo' };
const isEmail = (v) => /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i.test(v);

app.post('/api/contact', limiter(6, 10 * 60 * 1000), express.json({ limit: '20kb' }), async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // spam trap filled: pretend success
  if (!mailReady) return res.status(503).json({ error: 'Email is not set up yet.' });
  const form = FORM_LABELS[b.form] ? b.form : 'contact';
  const email = str(b.email, 200);
  const subject = str(b.subject, 200).replace(/[\r\n]+/g, ' ');
  const body = str(b.body, 10000);
  if (!isEmail(email) || !subject) return res.status(400).json({ error: 'Please check your email address.' });
  try {
    await smtp.sendMail(smtpOpts, {
      from: env.SMTP_USER,
      fromName: 'Big Power website',
      to: env.MAIL_TO || env.SMTP_USER,
      replyTo: email,
      subject: `[Website · ${FORM_LABELS[form]}] ${subject}`,
      text: `${body}\n\n— Sent from the website form by ${email}`,
    });
    res.json({ ok: true });
  } catch (err) {
    console.error(new Date().toISOString(), 'Form email failed:', err.code || '', err.message);
    res.status(502).json({ error: 'Could not send right now.' });
  }
});

// ---------- Admin auth ----------
const ADMIN_PASSWORD = env.ADMIN_PASSWORD || '';
const SECRET = env.SESSION_SECRET || crypto.createHash('sha256').update(`abp:${ADMIN_PASSWORD}`).digest('hex');
const COOKIE = 'abp_admin';
const SESSION_MS = 12 * 60 * 60 * 1000;

const sign = (v) => crypto.createHmac('sha256', SECRET).update(v).digest('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const safeEqual = (a, b) => {
  const x = Buffer.from(String(a)); const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
function readCookie(req, name) {
  const m = (req.headers.cookie || '').split(/;\s*/).find((c) => c.startsWith(`${name}=`));
  return m ? decodeURIComponent(m.slice(name.length + 1)) : '';
}
function isAdmin(req) {
  const [exp, sig] = readCookie(req, COOKIE).split('.');
  return !!ADMIN_PASSWORD && !!exp && Number(exp) > Date.now() && safeEqual(sig, sign(exp));
}
function setSession(req, res, value, maxAge) {
  const secure = req.secure ? '; Secure' : '';
  res.set('Set-Cookie', `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`);
}
// Admin API calls must be logged in and come from the admin page itself.
function requireAdmin(req, res, next) {
  if (req.get('X-Requested-With') !== 'abp-admin') return res.status(403).json({ error: 'Forbidden' });
  if (!isAdmin(req)) return res.status(401).json({ error: 'Please log in again.' });
  next();
}

app.post('/api/admin/login', limiter(10, 15 * 60 * 1000), express.json({ limit: '2kb' }), (req, res) => {
  if (!ADMIN_PASSWORD) return res.status(503).json({ error: 'Admin password is not set on the server yet.' });
  if (!safeEqual(str(req.body && req.body.password, 200), ADMIN_PASSWORD)) {
    return res.status(401).json({ error: 'Wrong password.' });
  }
  const exp = String(Date.now() + SESSION_MS);
  setSession(req, res, `${exp}.${sign(exp)}`, SESSION_MS / 1000);
  res.json({ ok: true });
});
app.post('/api/admin/logout', (req, res) => { setSession(req, res, '', 0); res.json({ ok: true }); });
app.get('/api/admin/me', (req, res) => res.json({ loggedIn: isAdmin(req), configured: !!ADMIN_PASSWORD }));

const adminApi = express.Router();
adminApi.use(requireAdmin, express.json({ limit: '200kb' }));

adminApi.get('/posts', (req, res) => res.json(posts));

adminApi.post('/posts', async (req, res) => {
  const { post, errors } = cleanPost(req.body || {});
  const original = str(req.body && req.body.originalSlug, 80);
  if (posts.some((p) => p.slug === post.slug && p.slug !== original)) errors.push('Another post already uses this web address.');
  if (errors.length) return res.status(400).json({ error: errors.join(' ') });
  if (post.featured) posts.forEach((p) => { delete p.featured; });
  const i = posts.findIndex((p) => p.slug === (original || post.slug));
  if (i >= 0) posts[i] = post; else posts.push(post);
  await savePosts();
  res.json(post);
});

adminApi.delete('/posts/:slug', async (req, res) => {
  const before = posts.length;
  posts = posts.filter((p) => p.slug !== req.params.slug);
  if (posts.length === before) return res.status(404).json({ error: 'Post not found.' });
  await savePosts();
  res.json({ ok: true });
});

const IMAGE_TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const dir = path.join(UPLOAD_DIR, new Date().toISOString().slice(0, 7));
      fs.mkdir(dir, { recursive: true }, (err) => cb(err, dir));
    },
    filename: (req, file, cb) => {
      const base = path.parse(file.originalname).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'photo';
      cb(null, `${base}-${crypto.randomBytes(4).toString('hex')}${IMAGE_TYPES[file.mimetype]}`);
    },
  }),
  limits: { fileSize: 12 * 1024 * 1024, files: 40 },
  fileFilter: (req, file, cb) => cb(null, !!IMAGE_TYPES[file.mimetype]),
});

// Check the file really is an image, whatever its name says.
function looksLikeImage(buf) {
  return (buf[0] === 0xff && buf[1] === 0xd8) // JPEG
    || buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) // PNG
    || (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP');
}

async function isImageFile(f) {
  const fh = await fsp.open(f.path, 'r');
  const { buffer } = await fh.read(Buffer.alloc(12), 0, 12, 0);
  await fh.close();
  if (looksLikeImage(buffer)) return true;
  await fsp.unlink(f.path).catch(() => {});
  return false;
}

// "photos" are the photos; "thumbs" (optional) are smaller copies, in the same order.
adminApi.post('/upload', upload.fields([{ name: 'photos', maxCount: 20 }, { name: 'thumbs', maxCount: 20 }]), async (req, res) => {
  const urls = [];
  const photos = (req.files && req.files.photos) || [];
  const thumbs = (req.files && req.files.thumbs) || [];
  for (let i = 0; i < photos.length; i++) {
    const f = photos[i]; const t = thumbs[i];
    if (!(await isImageFile(f))) { if (t) await fsp.unlink(t.path).catch(() => {}); continue; }
    if (t) {
      const ext = path.extname(f.path);
      if (path.extname(t.path) === ext && await isImageFile(t)) await fsp.rename(t.path, f.path.slice(0, -ext.length) + '-sm' + ext).catch(() => {});
      else await fsp.unlink(t.path).catch(() => {});
    }
    urls.push(`/uploads/${path.relative(UPLOAD_DIR, f.path).split(path.sep).join('/')}`);
  }
  for (const t of thumbs.slice(photos.length)) await fsp.unlink(t.path).catch(() => {});
  if (!urls.length) return res.status(400).json({ error: 'Please choose JPG, PNG or WebP photos.' });
  res.json({ urls });
});

// Bottle-cap promo: claim.bigpower.asia (see claim.js).
require('./claim')(app, { DATA_DIR, SITE_URL, company: SITE.company, requireAdmin, limiter });
require('./shop')(app, {
  SITE, DATA_DIR, requireAdmin, limiter, productTitle: (p) => productTitle(p),
  notify: (subject, text) => (mailReady
    ? smtp.sendMail(smtpOpts, { from: env.SMTP_USER, fromName: 'Big Power website', to: env.MAIL_TO || env.SMTP_USER, subject: `[Website · Order] ${subject}`, text })
    : Promise.resolve()),
});

app.use('/api/admin', adminApi);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

app.use('/admin', (req, res, next) => { res.set('X-Robots-Tag', 'noindex'); next(); },
  express.static(path.join(ROOT, 'admin'), { ...staticOpts, maxAge: 0, index: 'index.html' }));

// ---------- Search engines and AI assistants ----------
const C = SITE.company;
const baseUrl = (req) => SITE_URL || `${req.protocol}://${req.get('host')}`;
const imgPath = (src) => (src ? (src.startsWith('/') ? src : `/${src}`) : '');
const productTitle = (p) => render.window.renderRoute(`/product/${p.slug}`).title.replace(/ \| Asia Big Power$/, '');
const postDate = (p) => p.endDate || p.date;
const sortedPosts = () => posts.slice().sort((x, y) => (x.date < y.date ? 1 : -1));
const plainText = (body) => String(body || '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/^## /gm, '').replace(/\s+/g, ' ').trim();

function sitePaths() {
  return [
    '/', '/products', '/about', '/network', '/partners', '/events', '/gallery', '/contact',
    ...SITE.categories.map((c) => `/products/${c.id}`),
    ...SITE.brands.map((b) => `/products/brand/${b.id}`),
    ...SITE.products.map((p) => `/product/${p.slug}`),
    ...posts.map((p) => `/events/${p.slug}`),
  ];
}
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /checkout\n\nSitemap: ${baseUrl(req)}/sitemap.xml\n`);
});
app.get('/sitemap.xml', (req, res) => {
  const base = baseUrl(req);
  const lastmod = Object.assign({}, ...posts.map((p) => ({ [`/events/${p.slug}`]: p.date })));
  const urls = sitePaths().map((p) => `  <url><loc>${base}${p}</loc>${lastmod[p] ? `<lastmod>${lastmod[p]}</lastmod>` : ''}</url>`).join('\n');
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
});

// A plain-text summary of the company and site for AI assistants (llmstxt.org).
app.get('/llms.txt', (req, res) => {
  const b = baseUrl(req);
  const lines = [
    `# ${C.name}`, '',
    `> ${C.name} is a Malaysian beverage manufacturer founded in ${C.founded}, based in Seri Kembangan, Selangor. `
      + `It makes ${SITE.brands.map((x) => x.name).join(', ')} drinks: energy, honey, isotonic and vitamin drinks in cans. `
      + `The factory is JAKIM Halal certified, and the drinks are sold across Malaysia and exported to ${SITE.countries.length - 1} markets.`, '',
    '## Company facts', '',
    `- Legal name: ${C.name}`,
    `- Founded: ${C.founded}`,
    `- Address: ${C.address}`,
    `- Phone: ${C.phone}`,
    `- Email: ${C.email}`,
    `- Vision: ${C.vision}`,
    `- Mission: ${C.mission}`,
    `- Markets: ${SITE.countries.join(', ')}`,
    `- Certificates: ${SITE.trade.certificates.map((x) => `${x.name} (${x.detail})`).join('; ')}`,
    ...SITE.awards.map((a) => `- Award: ${a.title}. ${a.text}`), '',
    '## Main pages', '',
    `- [About us](${b}/about): history, vision, mission and awards`,
    `- [Our drinks](${b}/products): all ${SITE.products.length} drinks`,
    `- [Distributors & export](${b}/partners): how to become a distributor in Malaysia or an importer abroad`,
    `- [Global network](${b}/network): export markets`,
    `- [Events & news](${b}/events): exhibitions, sponsorships and company news`,
    `- [Contact](${b}/contact): address, phone, email and enquiry form`, '',
    '## Brands', '',
    ...SITE.brands.map((x) => `- [${x.name}](${b}/products/brand/${x.id}): ${x.blurb || ''}`), '',
    '## Drinks', '',
    ...SITE.products.map((p) => `- [${productTitle(p)}](${b}/product/${p.slug}): ${p.shortDesc || p.description}${p.halal ? ' Halal.' : ''}${p.healthierChoice ? ' Healthier Choice logo.' : ''}`), '',
    '## Events & news', '',
    ...sortedPosts().map((p) => `- [${p.title}](${b}/events/${p.slug}) (${p.date}${p.endDate && p.endDate !== p.date ? ` to ${p.endDate}` : ''}): ${p.excerpt || ''}`), '',
    '## Frequently asked questions', '',
    ...SITE.faqs.map((f) => `- **${f.q}** ${f.a}`), '',
  ];
  res.set('Cache-Control', 'public, max-age=3600');
  sendText(req, res, lines.join('\n'), 'text/plain; charset=utf-8');
});

// ---------- Pages ----------
const escHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEFAULT_DESCRIPTION = `Malaysian Halal drinks maker since ${C.founded}: Big Power, Tiger Power, All Wiins, Big Bee and Spoti Boost energy, honey and vitamin drinks.`;
const DESCRIPTIONS = {
  products: 'Shop energy, honey, isotonic and vitamin drinks from Big Power, Tiger Power, All Wiins, Big Bee and Spoti Boost. Order by the can or carton on WhatsApp.',
  checkout: 'Check your order and send it to Asia Big Power on WhatsApp.',
  about: `${C.name} has made drinks in Seri Kembangan, Malaysia since ${C.founded}. Our story, vision, mission and awards.`,
  network: `Big Power drinks are sold across Malaysia and exported to ${SITE.countries.length - 1} markets in Asia, the Middle East and Africa. See where to find us.`,
  partners: 'Become a Big Power distributor in Malaysia or an importer abroad. Trade specs, certificates and enquiry form.',
  events: 'Marathons, trade exhibitions and events that Asia Big Power sponsors or joins in Malaysia, with photos and news from each one.',
  blog: 'Marathons, trade exhibitions and events that Asia Big Power sponsors or joins in Malaysia, with photos and news from each one.',
  gallery: 'Photos of Big Power, Tiger Power, All Wiins, Big Bee and Spoti Boost drinks, our cans, brands and events in Malaysia.',
  contact: `Contact ${C.name} in Seri Kembangan, Selangor: ${C.phone}, ${C.email}.`,
};
const SECTION_NAMES = { products: 'Shop', checkout: 'Checkout', about: 'About Us', network: 'Global Network', partners: 'Distributors & Export', events: 'Events & News', blog: 'Events & News', gallery: 'Gallery', contact: 'Contact Us' };

// Description, preview image and structured data (schema.org JSON-LD) for a page.
function pageInfo(parts, base) {
  const [a, b, c] = parts;
  const url = (p) => `${base}${p}`;
  const org = { '@id': `${base}/#organization` };
  const crumbs = [['Home', '/']];
  const graph = [];
  let description = DEFAULT_DESCRIPTION;
  let image = '/images/hero-can.webp';
  let type = 'website';
  if (a && SECTION_NAMES[a]) crumbs.push([SECTION_NAMES[a], a === 'blog' ? '/events' : `/${a}`]);
  if (a && DESCRIPTIONS[a]) description = DESCRIPTIONS[a];

  const productNode = (p) => {
    const br = SITE.brands.find((x) => x.id === p.brand);
    const cat = SITE.categories.find((x) => x.id === p.category);
    return {
      '@type': 'Product', '@id': url(`/product/${p.slug}#product`), name: productTitle(p), url: url(`/product/${p.slug}`),
      image: url(imgPath(p.image)), description: p.description, category: cat ? cat.name : p.type,
      brand: br ? { '@type': 'Brand', name: br.name } : undefined, manufacturer: org,
      size: p.volume, countryOfOrigin: { '@type': 'Country', name: 'Malaysia' },
      additionalProperty: [
        p.halal && { '@type': 'PropertyValue', name: 'Halal certification', value: 'JAKIM Halal (MS 1500)' },
        p.healthierChoice && { '@type': 'PropertyValue', name: 'Healthier Choice', value: 'Healthier Choice logo, Ministry of Health Malaysia' },
      ].filter(Boolean),
    };
  };
  const itemList = (list) => ({ '@type': 'ItemList', itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: url(`/product/${p.slug}`), name: productTitle(p) })) });

  if (a === 'product') {
    const p = SITE.products.find((x) => x.slug === b);
    if (p) {
      const br = SITE.brands.find((x) => x.id === p.brand);
      if (br) crumbs.push([br.name, `/products/brand/${br.id}`]);
      crumbs.push([productTitle(p), `/product/${p.slug}`]);
      description = `${productTitle(p)}: ${(p.shortDesc || p.description).replace(/\.$/, '')}.${p.halal ? ' JAKIM Halal.' : ''} Made in Malaysia by Asia Big Power.`; image = p.image;
      graph.push({ '@type': 'FAQPage', mainEntity: render.window.productFaqs(p).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
      graph.push(productNode(p));
    }
  } else if ((a === 'events' || a === 'blog') && b) {
    const p = posts.find((x) => x.slug === b);
    if (p) {
      crumbs.push([p.title, `/events/${p.slug}`]);
      description = p.excerpt || description; image = p.image || image; type = 'article';
      const images = [p.image].concat((p.gallery || []).map((g) => g.src)).filter(Boolean).map((s) => url(imgPath(s)));
      const article = {
        '@type': p.type === 'blog' ? 'BlogPosting' : 'NewsArticle', '@id': url(`/events/${p.slug}#article`),
        headline: p.title, description: p.excerpt, image: images, datePublished: p.date,
        articleBody: plainText(p.body).slice(0, 5000), author: org, publisher: org, mainEntityOfPage: url(`/events/${p.slug}`),
      };
      const partner = p.partner ? { '@type': 'Organization', name: p.partner, logo: p.partnerLogo ? url(imgPath(p.partnerLogo)) : undefined } : undefined;
      if (partner) article.mentions = partner;
      graph.push(article);
      if (p.type === 'event' || p.type === 'exhibition') {
        const where = [p.venue, p.location].filter(Boolean).join(', ');
        graph.push({
          '@type': p.type === 'exhibition' ? 'ExhibitionEvent' : 'Event', name: p.title, description: p.excerpt,
          startDate: p.date, endDate: p.endDate || p.date, image: images.slice(0, 3),
          eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', eventStatus: 'https://schema.org/EventScheduled',
          location: where ? { '@type': 'Place', name: p.venue || p.location, address: where } : undefined,
          url: url(`/events/${p.slug}`),
          organizer: partner, sponsor: org,
        });
        article.about = { '@type': 'Event', name: p.title, startDate: p.date };
      }
    }
  } else if (a === 'products' && b === 'brand') {
    const br = SITE.brands.find((x) => x.id === c);
    if (br) {
      crumbs.push([br.name, `/products/brand/${br.id}`]);
      description = br.blurb || description; image = br.logo || image;
      graph.push(Object.assign({ '@type': 'Brand', name: br.name, description: br.blurb, logo: br.logo ? url(imgPath(br.logo)) : undefined }),
        itemList(SITE.products.filter((p) => p.brand === br.id)));
    }
  } else if (a === 'products' && b) {
    const cat = SITE.categories.find((x) => x.id === b);
    if (cat) {
      crumbs.push([cat.name, `/products/${cat.id}`]);
      description = cat.blurb || description;
      graph.push(itemList(SITE.products.filter((p) => p.category === cat.id)));
    }
  } else if (a === 'products') {
    graph.push(itemList(SITE.products));
  }
  if (!a || a === 'contact') {
    graph.push({ '@type': 'FAQPage', mainEntity: SITE.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  }
  if (a === 'about' || a === 'contact') graph.push({ '@type': a === 'about' ? 'AboutPage' : 'ContactPage', url: url(`/${a}`), about: org });
  if (crumbs.length > 1) {
    graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url(p) })) });
  }
  return { description, image, type, graph };
}

// The company, on every page.
function orgNodes(base) {
  const postal = /(\d{5})\s+([^,]+)/.exec(C.address) || [];
  return [{
    '@type': 'Organization', '@id': `${base}/#organization`, name: C.name, alternateName: ['Asia Big Power', 'Big Power'],
    url: `${base}/`, logo: `${base}/images/logo.webp`, image: `${base}/images/hero-can.webp`,
    description: DEFAULT_DESCRIPTION, foundingDate: String(C.founded), email: C.email, telephone: C.phone,
    address: { '@type': 'PostalAddress', streetAddress: '7, Jalan Desa Serdang 3, Desa Serdang', postalCode: postal[1], addressLocality: postal[2], addressRegion: 'Selangor', addressCountry: 'MY' },
    contactPoint: [{ '@type': 'ContactPoint', telephone: C.phone, email: C.email, contactType: 'sales', areaServed: 'Worldwide', availableLanguage: ['English', 'Malay'] }],
    brand: SITE.brands.map((b) => ({ '@type': 'Brand', name: b.name })),
    award: SITE.awards.map((a) => `${a.title}: ${a.text}`),
    areaServed: SITE.countries.map((n) => ({ '@type': 'Country', name: n.replace(/\s*\(.*\)$/, '') })),
    knowsAbout: ['Energy drinks', 'Honey drinks', 'Isotonic drinks', 'Vitamin drinks', 'Halal beverage manufacturing', 'Beverage export'],
  }, {
    '@type': 'WebSite', '@id': `${base}/#website`, url: `${base}/`, name: 'Asia Big Power', publisher: { '@id': `${base}/#organization` }, inLanguage: 'en',
  }];
}

const INDEX_HTML = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')
  // The site's own styles go straight into the page, so the first paint does not wait for them.
  .replace(/<link rel="stylesheet" href="\/(css\/[\w.-]+\.css)" \/>/g, (m, file) => {
    const a = ASSETS[`/${file}`];
    return a ? `<style>${a.raw.toString().replace(/<\/style/gi, '<\\/style')}</style>` : m;
  })
  .replace(/(href|src)="\/?((?:css|js)\/[\w.-]+\.(?:css|js))"/g, (m, attr, file) => {
    const a = ASSETS[`/${file}`];
    return a ? `${attr}="/${file}?v=${a.hash}"` : `${attr}="/${file}"`;
  })
  .replace('<p id="footer-address"></p>', `<p id="footer-address">${escHtml(C.address)}</p>`)
  .replace('<a id="footer-phone"></a>', `<a id="footer-phone" href="${escHtml(C.phoneHref)}">${escHtml(C.phone)}</a>`)
  .replace('<a id="footer-email"></a>', `<a id="footer-email" href="mailto:${escHtml(C.email)}">${escHtml(C.email)}</a>`)
  .replace('<p id="menu-phone"></p>', `<p id="menu-phone">Call us: <a href="${escHtml(C.phoneHref)}">${escHtml(C.phone)}</a></p>`)
  .replace('<span id="year">2027</span>', `<span id="year">${new Date().getFullYear()}</span>`);

app.get('*', (req, res) => {
  const base = baseUrl(req);
  render.window.SITE.posts = posts;
  let page;
  try {
    page = render.window.renderRoute(req.path, req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '');
  } catch (err) {
    console.error(new Date().toISOString(), 'Page render failed:', req.path, err && err.stack);
    page = null; // the browser builds the page instead
  }
  const found = !page || page.found;
  const info = pageInfo(page ? page.parts : [], base);
  const title = page ? page.title : 'Asia Big Power Sdn Bhd | Premium Malaysian Beverages';
  const image = `${base}${imgPath(info.image)}`;
  const url = `${base}${req.path === '/' ? '/' : req.path.replace(/\/+$/, '')}`;
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': orgNodes(base).concat(found ? info.graph : []) }, (k, v) => (v === undefined || (Array.isArray(v) && !v.length) ? undefined : v))
    .replace(/</g, '\\u003c');
  if (!found) res.status(404);
  const html = INDEX_HTML
    .replace(/<title>[^<]*<\/title>/, `<title>${escHtml(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escHtml(info.description)}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${escHtml(title)}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${escHtml(info.description)}" />`)
    .replace(/<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${escHtml(image)}" />
  <meta property="og:type" content="${info.type}" />
  <meta property="og:site_name" content="Asia Big Power" />
  <meta name="twitter:card" content="summary_large_image" />${found ? `
  <meta property="og:url" content="${escHtml(url)}" />
  <link rel="canonical" href="${escHtml(url)}" />` : '\n  <meta name="robots" content="noindex" />'}${page && page.parts[0] === 'checkout' ? '\n  <meta name="robots" content="noindex" />' : ''}
  <script type="application/ld+json">${ld}</script>`)
    .replace('<main id="app" tabindex="-1"></main>', page
      ? `<main id="app" tabindex="-1" data-ssr="${escHtml(req.url)}"><div class="page-view">${page.html}</div></main>`
      : '<main id="app" tabindex="-1"></main>');
  res.set('Cache-Control', 'no-cache');
  sendText(req, res, html, 'html');
});

app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  console.error(err);
  if (res.headersSent) return;
  const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : (err.status || 500);
  res.status(status).json({ error: status === 413 ? 'Each photo must be under 12 MB.' : 'Something went wrong.' });
});

app.listen(PORT, () => console.log(`Asia Big Power site on port ${PORT} (data in ${DATA_DIR})`));
