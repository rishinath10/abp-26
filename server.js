// Asia Big Power website server.
//
// - Serves the site with clean addresses (/products, /partners, /events/<post>).
// - Sends the contact, partner, newsletter and notify forms by email (POST /api/contact).
// - Runs a password-protected admin at /admin for Events & News posts and photos.
//
// Posts and uploaded photos live in DATA_DIR (default: ~/abp-data), outside the
// code folder, so deploying new code never touches them.
//
// Settings come from environment variables (cPanel → Setup Node.js App → Environment variables):
//   ADMIN_PASSWORD   password for /admin (required for the admin to work)
//   SESSION_SECRET   optional, any long random text; signs admin logins
//   SMTP_HOST, SMTP_PORT (465), SMTP_USER, SMTP_PASS   the mailbox that sends form emails
//   MAIL_TO          where form emails go (default: SMTP_USER)
//   SITE_URL         e.g. https://bigpower.asia, used in the sitemap and link previews
//   DATA_DIR         optional, where posts and uploads are kept

'use strict';

const fs = require('fs');
const fsp = require('fs/promises');
const os = require('os');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const express = require('express');
const multer = require('multer');
const nodemailer = require('nodemailer');

const ROOT = __dirname;
const env = process.env;
const PORT = env.PORT || 3000;
const DATA_DIR = path.resolve(env.DATA_DIR || path.join(os.homedir(), 'abp-data'));
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const POSTS_FILE = path.join(DATA_DIR, 'posts.json');
const SITE_URL = (env.SITE_URL || '').replace(/\/+$/, '');
const POST_TYPES = ['blog', 'event', 'exhibition'];

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ---------- Site data (products, brands) from js/data.js ----------
function loadSite() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/data.js'), 'utf8'), ctx);
  return ctx.window.SITE;
}
const SITE = loadSite();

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
  ['endDate', 'location', 'venue', 'booth', 'image'].forEach((k) => { if (!p[k]) delete p[k]; });
  if (!p.featured) delete p.featured;
  if (!p.contain) delete p.contain;
  return { post: p, errors };
}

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

const staticOpts = { maxAge: '1h', index: false, dotfiles: 'deny' };
app.use('/css', express.static(path.join(ROOT, 'css'), staticOpts));
app.use('/js', express.static(path.join(ROOT, 'js'), staticOpts));
app.use('/images', express.static(path.join(ROOT, 'images'), staticOpts));
app.use('/uploads', express.static(UPLOAD_DIR, { ...staticOpts, maxAge: '30d', immutable: true }));

app.get('/js/posts.js', (req, res) => {
  res.type('application/javascript').set('Cache-Control', 'no-cache');
  res.send(`window.SITE.posts = ${JSON.stringify(posts).replace(/</g, '\\u003c')};\n`);
});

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
const mailer = env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS
  ? nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT || 465),
    secure: Number(env.SMTP_PORT || 465) === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  })
  : null;

const FORM_LABELS = { contact: 'Contact', partner: 'Partner enquiry', newsletter: 'Newsletter', notify: 'Store launch' };
const isEmail = (v) => /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i.test(v);

app.post('/api/contact', limiter(6, 10 * 60 * 1000), express.json({ limit: '20kb' }), async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // spam trap filled: pretend success
  if (!mailer) return res.status(503).json({ error: 'Email is not set up yet.' });
  const form = FORM_LABELS[b.form] ? b.form : 'contact';
  const email = str(b.email, 200);
  const subject = str(b.subject, 200).replace(/[\r\n]+/g, ' ');
  const body = str(b.body, 10000);
  if (!isEmail(email) || !subject) return res.status(400).json({ error: 'Please check your email address.' });
  try {
    await mailer.sendMail({
      from: { name: 'Big Power website', address: env.SMTP_USER },
      to: env.MAIL_TO || env.SMTP_USER,
      replyTo: email,
      subject: `[Website · ${FORM_LABELS[form]}] ${subject}`,
      text: `${body}\n\n— Sent from the website form by ${email}`,
    });
    res.json({ ok: true });
  } catch (err) {
    console.error('Form email failed:', err.message);
    res.status(502).json({ error: 'Could not send right now.' });
  }
});

// ---------- Admin auth ----------
const ADMIN_PASSWORD = env.ADMIN_PASSWORD || '';
const SECRET = env.SESSION_SECRET || crypto.createHash('sha256').update(`abp:${ADMIN_PASSWORD}`).digest('hex');
const COOKIE = 'abp_admin';
const SESSION_MS = 12 * 60 * 60 * 1000;

const sign = (v) => crypto.createHmac('sha256', SECRET).update(v).digest('base64url');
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
  limits: { fileSize: 12 * 1024 * 1024, files: 20 },
  fileFilter: (req, file, cb) => cb(null, !!IMAGE_TYPES[file.mimetype]),
});

// Check the file really is an image, whatever its name says.
function looksLikeImage(buf) {
  return (buf[0] === 0xff && buf[1] === 0xd8) // JPEG
    || buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) // PNG
    || (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP');
}

adminApi.post('/upload', upload.array('photos', 20), async (req, res) => {
  const urls = [];
  for (const f of req.files || []) {
    const fh = await fsp.open(f.path, 'r');
    const { buffer } = await fh.read(Buffer.alloc(12), 0, 12, 0);
    await fh.close();
    if (!looksLikeImage(buffer)) { await fsp.unlink(f.path).catch(() => {}); continue; }
    urls.push(`/uploads/${path.relative(UPLOAD_DIR, f.path).split(path.sep).join('/')}`);
  }
  if (!urls.length) return res.status(400).json({ error: 'Please choose JPG, PNG or WebP photos.' });
  res.json({ urls });
});

app.use('/api/admin', adminApi);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

app.use('/admin', (req, res, next) => { res.set('X-Robots-Tag', 'noindex'); next(); },
  express.static(path.join(ROOT, 'admin'), { ...staticOpts, maxAge: 0, index: 'index.html' }));

// ---------- Search engines ----------
const absolute = (p) => `${SITE_URL || ''}${p}`;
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
  res.type('text/plain').send(`User-agent: *\nDisallow: /admin\nDisallow: /api/\n${SITE_URL ? `Sitemap: ${SITE_URL}/sitemap.xml\n` : ''}`);
});
app.get('/sitemap.xml', (req, res) => {
  const base = SITE_URL || `${req.protocol}://${req.get('host')}`;
  const urls = sitePaths().map((p) => `  <url><loc>${base}${p}</loc></url>`).join('\n');
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
});

// ---------- Pages ----------
const escHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TITLES = {
  products: ['Our Drinks', 'Energy, honey, isotonic and vitamin drinks from Big Power, Tiger Power, All Wiins, Big Bee and Spoti Boost.'],
  about: ['About Us', 'Asia Big Power Sdn Bhd has made drinks in Malaysia since 2000.'],
  network: ['Global Network', 'Big Power drinks are sold across Malaysia and exported to 11 markets.'],
  partners: ['Distributors & Export', 'Become a Big Power distributor in Malaysia or an importer abroad. Trade specs, certificates and enquiry form.'],
  events: ['Events & News', 'Exhibitions, events and news from Asia Big Power.'],
  blog: ['Events & News', 'Exhibitions, events and news from Asia Big Power.'],
  gallery: ['Gallery', 'Photos of Asia Big Power drinks and brands.'],
  contact: ['Contact Us', 'Contact Asia Big Power Sdn Bhd in Seri Kembangan, Selangor.'],
};

// Works out the title, description and preview image for a page, or null if the page does not exist.
function pageMeta(parts) {
  const [a, b, c] = parts;
  if (!a) return {};
  if (a === 'product') {
    const p = SITE.products.find((x) => x.slug === b);
    return p && !c ? { title: p.name, description: p.shortDesc || p.description, image: p.image } : null;
  }
  if ((a === 'events' || a === 'blog') && b) {
    const p = posts.find((x) => x.slug === b);
    return p && !c ? { title: p.title, description: p.excerpt, image: p.image, type: 'article' } : null;
  }
  if (a === 'products' && b === 'brand') {
    const br = SITE.brands.find((x) => x.id === c);
    return br && parts.length === 3 ? { title: br.name, description: br.blurb, image: br.logo } : null;
  }
  if (a === 'products' && b) {
    const cat = SITE.categories.find((x) => x.id === b);
    return cat && !c ? { title: cat.name, description: cat.blurb || TITLES.products[1] } : null;
  }
  if (TITLES[a] && !b) return { title: TITLES[a][0], description: TITLES[a][1] };
  return null;
}

app.get('*', (req, res) => {
  const parts = req.path.split('/').filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch { return s; } });
  const meta = pageMeta(parts);
  let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  if (!meta) res.status(404);
  const m = meta || {};
  const title = m.title ? `${m.title} | Asia Big Power` : 'Asia Big Power Sdn Bhd | Premium Malaysian Beverages';
  const description = m.description || 'Asia Big Power Sdn Bhd is a Malaysian beverage manufacturer established in 2000, making Big Power, Tiger Power, All Wiins, Big Bee and Spoti Boost drinks. JAKIM Halal certified.';
  const image = absolute(m.image ? (m.image.startsWith('/') ? m.image : `/${m.image}`) : '/images/hero-can.webp');
  const url = absolute(req.path);
  html = html
    .replace(/<title>[^<]*<\/title>/, `<title>${escHtml(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escHtml(description)}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${escHtml(title)}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${escHtml(description)}" />`)
    .replace(/<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${escHtml(image)}" />
  <meta property="og:type" content="${m.type || 'website'}" />${SITE_URL && meta ? `
  <meta property="og:url" content="${escHtml(url)}" />
  <link rel="canonical" href="${escHtml(url)}" />` : ''}${meta ? '' : '\n  <meta name="robots" content="noindex" />'}`);
  res.set('Cache-Control', 'no-cache').type('html').send(html);
});

app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  console.error(err);
  if (res.headersSent) return;
  const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : (err.status || 500);
  res.status(status).json({ error: status === 413 ? 'Each photo must be under 12 MB.' : 'Something went wrong.' });
});

app.listen(PORT, () => console.log(`Asia Big Power site on port ${PORT} (data in ${DATA_DIR})`));
