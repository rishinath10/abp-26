// Bottle-cap promo ("claim") pages: claim.bigpower.asia (and bigpower.asia/claim as a fallback).
//
// The QR code on the PET bottle label opens claim.bigpower.asia. The page explains how to claim
// a free bottle with a stamped cap, lists the shops that take caps, and has a page for shop owners.
// Everything on it is edited in the admin at /admin/claim.html and kept in DATA_DIR/claim.json,
// so new code never overwrites it. Scan and click counts are kept in DATA_DIR/claim-stats.json.

'use strict';

const fs = require('fs');
const fsp = require('fs').promises;
const path = require('path');
const express = require('express');

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const isImagePath = (v) => /^\/(uploads|images)\/[\w\-./]+$/.test(v) && !v.includes('..');
const pair = (v, max) => ({ en: str(v && v.en, max), ms: str(v && v.ms, max) });
const STATUSES = ['auto', 'soon', 'live', 'ended'];

// Words on the page that are not edited in the admin.
const UI = {
  soon: { en: 'Coming soon', ms: 'Akan datang' },
  live: { en: 'Promo is on', ms: 'Promosi sedang berlangsung' },
  ended: { en: 'Promo has ended', ms: 'Promosi telah tamat' },
  heading: { en: 'Check under your cap!', ms: 'Semak di bawah penutup botol!' },
  win: { en: 'Stamped cap? You win', ms: 'Penutup bercop? Anda menang' },
  endedText: { en: 'Thank you for taking part. Watch this space for our next promo.', ms: 'Terima kasih kerana menyertai. Nantikan promosi kami yang seterusnya.' },
  findShop: { en: 'Find a shop to claim', ms: 'Cari kedai untuk tebus' },
  howBtn: { en: 'How to claim', ms: 'Cara menebus' },
  startsIn: { en: 'Promo starts in', ms: 'Promosi bermula dalam' },
  claimLeft: { en: 'Time left to claim', ms: 'Masa untuk menebus' },
  days: { en: 'days', ms: 'hari' }, hours: { en: 'hrs', ms: 'jam' }, mins: { en: 'min', ms: 'min' },
  buyPeriod: { en: 'Buy from', ms: 'Beli dari' }, to: { en: 'to', ms: 'hingga' },
  claimBy: { en: 'Claim by', ms: 'Tebus sebelum' },
  notifyTitle: { en: 'Get told when it starts', ms: 'Dapatkan makluman bila bermula' },
  notifyBtn: { en: 'Notify me', ms: 'Maklumkan saya' },
  notifyOk: { en: "Thanks! We'll email you when the promo starts.", ms: 'Terima kasih! Kami akan e-mel anda apabila promosi bermula.' },
  notifyErr: { en: 'Could not send. Please try again later.', ms: 'Tidak dapat dihantar. Sila cuba lagi nanti.' },
  emailPh: { en: 'Your email', ms: 'E-mel anda' },
  howTitle: { en: 'How it works', ms: 'Cara ia berfungsi' },
  step1: { en: 'Buy & open', ms: 'Beli & buka' },
  step1t: { en: 'Buy a promo PET bottle and open it.', ms: 'Beli botol PET promosi dan bukanya.' },
  step2: { en: 'Check the cap', ms: 'Semak penutup' },
  step2t: { en: 'Look inside the cap. A stamp means you have won.', ms: 'Lihat bahagian dalam penutup. Ada cop bermakna anda menang.' },
  step3: { en: 'Claim at a shop', ms: 'Tebus di kedai' },
  step3t: { en: 'Bring the cap to any shop listed below and swap it for your prize.', ms: 'Bawa penutup ke mana-mana kedai di bawah dan tukar dengan hadiah anda.' },
  sampleCap: { en: 'What a winning cap looks like', ms: 'Contoh penutup yang menang' },
  whereTitle: { en: 'Where to claim', ms: 'Tempat menebus' },
  whereText: { en: 'Take your stamped cap to any of these shops.', ms: 'Bawa penutup bercop anda ke mana-mana kedai ini.' },
  searchPh: { en: 'Search shop, town or state', ms: 'Cari kedai, bandar atau negeri' },
  all: { en: 'All', ms: 'Semua' },
  directions: { en: 'Directions', ms: 'Arah' }, call: { en: 'Call', ms: 'Hubungi' },
  noShops: { en: 'No shop matches. Try another town or state.', ms: 'Tiada kedai yang sepadan. Cuba bandar atau negeri lain.' },
  shopsSoon: { en: 'The list of shops will be published when the promo starts.', ms: 'Senarai kedai akan diterbitkan apabila promosi bermula.' },
  bringTitle: { en: 'When you claim', ms: 'Semasa menebus' },
  termsTitle: { en: 'Terms & conditions', ms: 'Terma & syarat' },
  faqTitle: { en: 'Questions', ms: 'Soalan lazim' },
  retailerTitle: { en: 'Own a shop?', ms: 'Ada kedai?' },
  retailerText: { en: 'See how your shop takes part and gets every free bottle back.', ms: 'Lihat cara kedai anda menyertai dan mendapat semula setiap botol percuma.' },
  retailerBtn: { en: 'For shop owners', ms: 'Untuk pemilik kedai' },
  helpTitle: { en: 'Need help?', ms: 'Perlukan bantuan?' },
  helpText: { en: "A shop won't take your cap, or something else? Talk to us.", ms: 'Kedai tidak terima penutup anda, atau masalah lain? Hubungi kami.' },
  whatsapp: { en: 'WhatsApp us', ms: 'WhatsApp kami' },
  back: { en: 'Back to the promo', ms: 'Kembali ke promosi' },
  retailerPage: { en: 'For shop owners', ms: 'Untuk pemilik kedai' },
  visitSite: { en: 'Visit bigpower.asia', ms: 'Layari bigpower.asia' },
};

const DEFAULTS = {
  status: 'auto',
  startDate: '2027-03-01',
  endDate: '2027-05-31',
  claimEnd: '2027-06-30',
  product: { en: 'Big Power PET bottles', ms: 'Botol PET Big Power' },
  prize: { en: 'FREE 1 BOTTLE', ms: 'PERCUMA 1 BOTOL' },
  intro: {
    en: 'Look under the cap of every promo PET bottle. If it is stamped, bring it to a participating shop and get another bottle free.',
    ms: 'Lihat di bawah penutup setiap botol PET promosi. Jika ada cop, bawa ke kedai yang menyertai dan dapatkan satu botol lagi secara percuma.',
  },
  bottleImage: '',
  capImage: '',
  whatsapp: '',
  bring: {
    en: ['The stamped cap, clean and undamaged', 'One cap = one free bottle', 'Claim before the last claim date'],
    ms: ['Penutup bercop, bersih dan tidak rosak', 'Satu penutup = satu botol percuma', 'Tebus sebelum tarikh akhir tebusan'],
  },
  terms: {
    en: [
      'The promo runs on selected Big Power PET bottles bought in Malaysia during the promo period.',
      'Each stamped cap can be swapped for one (1) free bottle of the same product, while stocks last.',
      'Caps must be original, clean and not damaged, cut or changed. Copied or damaged caps are not accepted.',
      'Caps can only be claimed at participating shops listed on this page, on or before the last claim date.',
      'Prizes cannot be exchanged for cash, other products or credit.',
      'Asia Big Power Sdn Bhd may change these terms or end the promo early, with notice on this page.',
    ],
    ms: [
      'Promosi ini untuk botol PET Big Power terpilih yang dibeli di Malaysia dalam tempoh promosi.',
      'Setiap penutup bercop boleh ditukar dengan satu (1) botol percuma produk yang sama, selagi stok masih ada.',
      'Penutup mestilah asli, bersih dan tidak rosak, dipotong atau diubah. Penutup tiruan atau rosak tidak diterima.',
      'Penutup hanya boleh ditebus di kedai yang menyertai dan disenaraikan di halaman ini, pada atau sebelum tarikh akhir tebusan.',
      'Hadiah tidak boleh ditukar dengan wang tunai, produk lain atau kredit.',
      'Asia Big Power Sdn Bhd boleh mengubah terma ini atau menamatkan promosi lebih awal, dengan notis di halaman ini.',
    ],
  },
  faq: {
    en: [
      { q: 'How do I know if I have won?', a: 'Open the bottle and look inside the cap. Winning caps have a stamp printed inside.' },
      { q: 'Where can I claim?', a: 'At any shop in the "Where to claim" list on this page. You do not have to go back to the shop where you bought the bottle.' },
      { q: 'Can I claim more than one bottle?', a: 'Yes. Each stamped cap gets one free bottle.' },
      { q: 'What if a shop will not accept my cap?', a: 'Contact us with the shop name and a photo of the cap, and we will help you.' },
    ],
    ms: [
      { q: 'Bagaimana saya tahu saya menang?', a: 'Buka botol dan lihat bahagian dalam penutup. Penutup yang menang ada cop di dalamnya.' },
      { q: 'Di mana saya boleh tebus?', a: 'Di mana-mana kedai dalam senarai "Tempat menebus" di halaman ini. Anda tidak perlu kembali ke kedai tempat anda membeli botol.' },
      { q: 'Bolehkah saya tebus lebih daripada satu botol?', a: 'Ya. Setiap penutup bercop mendapat satu botol percuma.' },
      { q: 'Bagaimana jika kedai tidak menerima penutup saya?', a: 'Hubungi kami dengan nama kedai dan gambar penutup, dan kami akan membantu anda.' },
    ],
  },
  retailer: {
    en: 'Every free bottle your shop gives out is replaced by Asia Big Power.\n\n## How it works\n- Give the customer one bottle for each stamped cap.\n- Keep the caps you collect in a safe place.\n- Hand the caps to your Big Power salesperson or distributor on their next visit.\n- You get one bottle back for every cap.',
    ms: 'Setiap botol percuma yang diberikan oleh kedai anda akan diganti oleh Asia Big Power.\n\n## Cara ia berfungsi\n- Beri pelanggan satu botol bagi setiap penutup bercop.\n- Simpan penutup yang dikumpul di tempat yang selamat.\n- Serahkan penutup kepada jurujual atau pengedar Big Power semasa lawatan seterusnya.\n- Anda akan mendapat satu botol bagi setiap penutup.',
  },
  outlets: [
    { name: 'Sample Shop 1 (replace me)', address: '1, Jalan Contoh', town: 'Seri Kembangan', state: 'Selangor', phone: '', maps: '' },
    { name: 'Sample Shop 2 (replace me)', address: '2, Jalan Contoh', town: 'Kuala Lumpur', state: 'W.P. Kuala Lumpur', phone: '', maps: '' },
    { name: 'Sample Shop 3 (replace me)', address: '3, Jalan Contoh', town: 'Johor Bahru', state: 'Johor', phone: '', maps: '' },
  ],
};

function cleanList(v, max, n) {
  return (Array.isArray(v) ? v : []).map((x) => str(x, max)).filter(Boolean).slice(0, n);
}
function cleanFaq(v) {
  return (Array.isArray(v) ? v : []).slice(0, 30)
    .map((x) => ({ q: str(x && x.q, 300), a: str(x && x.a, 1500) })).filter((x) => x.q && x.a);
}

// Check and tidy what the admin sends.
function cleanClaim(b) {
  const c = {
    status: STATUSES.includes(b.status) ? b.status : 'auto',
    startDate: str(b.startDate, 10), endDate: str(b.endDate, 10), claimEnd: str(b.claimEnd, 10),
    product: pair(b.product, 120), prize: pair(b.prize, 60), intro: pair(b.intro, 600),
    bottleImage: str(b.bottleImage, 300), capImage: str(b.capImage, 300),
    whatsapp: str(b.whatsapp, 20).replace(/[^\d]/g, ''),
    bring: { en: cleanList(b.bring && b.bring.en, 200, 10), ms: cleanList(b.bring && b.bring.ms, 200, 10) },
    terms: { en: cleanList(b.terms && b.terms.en, 600, 40), ms: cleanList(b.terms && b.terms.ms, 600, 40) },
    faq: { en: cleanFaq(b.faq && b.faq.en), ms: cleanFaq(b.faq && b.faq.ms) },
    retailer: pair(b.retailer, 6000),
    outlets: (Array.isArray(b.outlets) ? b.outlets : []).slice(0, 3000).map((o) => ({
      name: str(o && o.name, 120), address: str(o && o.address, 240), town: str(o && o.town, 80),
      state: str(o && o.state, 60), phone: str(o && o.phone, 30), maps: str(o && o.maps, 500),
    })).filter((o) => o.name),
  };
  const errors = [];
  ['startDate', 'endDate', 'claimEnd'].forEach((k) => { if (!isDate(c[k])) errors.push('Please fill in all three dates.'); });
  if (!errors.length && c.endDate < c.startDate) errors.push('The last buying date must be on or after the start date.');
  if (!errors.length && c.claimEnd < c.endDate) errors.push('The last claim date must be on or after the last buying date.');
  if (!c.prize.en || !c.prize.ms) errors.push('Please fill in the prize in both languages.');
  ['bottleImage', 'capImage'].forEach((k) => { if (c[k] && !isImagePath(c[k])) errors.push('A photo is not valid.'); });
  c.outlets.forEach((o) => { if (o.maps && !/^https:\/\/[\w.-]+\//.test(o.maps)) o.maps = ''; });
  if (c.whatsapp && !/^\d{9,15}$/.test(c.whatsapp)) errors.push('WhatsApp number must be digits with the country code, e.g. 60123456789.');
  return { claim: c, errors: [...new Set(errors)] };
}

// Status by date in Malaysia (UTC+8), unless the admin set one by hand.
const myDate = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
function statusOf(c) {
  if (c.status !== 'auto') return c.status;
  const d = myDate();
  if (d < c.startDate) return 'soon';
  if (d > c.claimEnd) return 'ended';
  return 'live';
}

// ---------- Page pieces ----------
const t = (o) => (o.en === o.ms ? esc(o.en) : `<span data-l="en">${esc(o.en)}</span><span data-l="ms">${esc(o.ms)}</span>`);
const fmtDate = (d, lang) => {
  const [y, m, day] = d.split('-').map(Number);
  const months = lang === 'ms'
    ? ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis']
    : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${day} ${months[m - 1]} ${y}`;
};
const date = (d) => t({ en: fmtDate(d, 'en'), ms: fmtDate(d, 'ms') });

// Short text with "## Heading" lines, "- " bullet lines and blank lines between paragraphs.
function prose(text) {
  return String(text || '').split(/\n{2,}/).map((block) => {
    let out = ''; let list = [];
    const flush = () => { if (list.length) out += `<ul class="ticks">${list.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`; list = []; };
    block.split('\n').map((l) => l.trim()).filter(Boolean).forEach((l) => {
      if (l.startsWith('- ')) { list.push(l.slice(2)); return; }
      flush();
      out += l.startsWith('## ') ? `<h2>${esc(l.slice(3))}</h2>` : `<p>${esc(l)}</p>`;
    });
    flush();
    return out;
  }).join('');
}
const both = (en, ms) => (en === ms ? en : `<div data-l="en">${en}</div><div data-l="ms">${ms}</div>`);

// The winning cap, drawn: shown until the admin uploads a photo of a real stamped cap.
const CAP_SVG = (prize) => `<svg viewBox="0 0 240 240" role="img" aria-label="${esc(prize.en)}" class="cap-svg">
  <defs><radialGradient id="cg" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe6f0"/></radialGradient></defs>
  <circle cx="120" cy="120" r="112" fill="#0A1230"/>
  ${Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return `<rect x="117" y="4" width="6" height="14" rx="3" fill="#16244A" transform="rotate(${(a * 180) / Math.PI} 120 120)"/>`; }).join('')}
  <circle cx="120" cy="120" r="92" fill="url(#cg)"/>
  <circle cx="120" cy="120" r="80" fill="none" stroke="#e3171e" stroke-width="4" stroke-dasharray="6 5" opacity=".85"/>
  <g transform="rotate(-12 120 120)" fill="#e3171e" font-family="Outfit, Arial Black, sans-serif" font-weight="900" text-anchor="middle">
    <text x="120" y="112" font-size="30" data-l="en">FREE</text><text x="120" y="112" font-size="26" data-l="ms">PERCUMA</text>
    <text x="120" y="146" font-size="27" data-l="en">1 BOTTLE</text><text x="120" y="146" font-size="27" data-l="ms">1 BOTOL</text>
  </g>
</svg>`;

// A bottle silhouette in the brand colours: shown until the admin uploads a bottle photo.
const BOTTLE_SVG = `<svg viewBox="0 0 120 300" class="bottle-svg" aria-hidden="true">
  <defs><linearGradient id="bg" x1="0" x2="1"><stop offset="0" stop-color="#FFD24D" stop-opacity=".55"/><stop offset=".45" stop-color="#FFF3C4" stop-opacity=".9"/><stop offset="1" stop-color="#F5B800" stop-opacity=".6"/></linearGradient></defs>
  <rect x="38" y="6" width="44" height="26" rx="5" fill="#0A1230"/>
  ${Array.from({ length: 9 }, (_, i) => `<rect x="${41 + i * 4.6}" y="9" width="2" height="20" fill="#16244A"/>`).join('')}
  <path d="M44 32h32v14c0 10 26 22 26 50v176c0 12-8 20-20 20H38c-12 0-20-8-20-20V96c0-28 26-40 26-50z" fill="url(#bg)" stroke="#F5B800" stroke-width="2"/>
  <rect x="18" y="140" width="84" height="80" fill="#0A1230"/>
  <text x="60" y="176" text-anchor="middle" font-family="Outfit, Arial Black, sans-serif" font-weight="900" font-size="17" fill="#FFD24D">BIG</text>
  <text x="60" y="198" text-anchor="middle" font-family="Outfit, Arial Black, sans-serif" font-weight="900" font-size="17" fill="#FFD24D">POWER</text>
</svg>`;

const ICONS = {
  open: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6v3H9zM8 6h8l1 3v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9z"/></svg>',
  cap: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M8.5 12.5l2.3 2.2 4.7-5"/></svg>',
  shop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10l1.5-5h13L20 10M4 10h16v10H4zM10 20v-5h4v5"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 8.5c0 3 2.5 6 6 6.5l1-1.5-2-1-1 1c-1.2-.5-2.3-1.6-2.8-2.8l1-1-1-2z"/></svg>',
};

const CSS = `
:root{--navy:#0A1230;--navy2:#16244A;--gold:#FFD24D;--gold2:#F5B800;--red:#e3171e;--ink:#0f172a;--mute:#5b6478;--line:#e5e8ef;--bg:#f6f4ee}
*{box-sizing:border-box}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;font:400 16px/1.55 "Plus Jakarta Sans",system-ui,sans-serif;color:var(--ink);background:var(--bg)}
html[lang=en] [data-l=ms],html[lang=ms] [data-l=en]{display:none!important}
h1,h2,h3,.display{font-family:Outfit,system-ui,sans-serif;line-height:1.1;margin:0}
a{color:inherit}img{max-width:100%;display:block}
.wrap{max-width:1040px;margin:0 auto;padding:0 20px}
.bar{position:sticky;top:0;z-index:20;background:rgba(10,18,48,.92);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.bar .wrap{display:flex;align-items:center;justify-content:space-between;height:60px}
.bar img{height:26px;width:auto}
.lang{display:flex;background:rgba(255,255,255,.1);border-radius:999px;padding:3px}
.lang button{all:unset;cursor:pointer;color:#cbd2e4;font:700 13px/1 Outfit,sans-serif;letter-spacing:.06em;padding:9px 13px;border-radius:999px;min-width:22px;text-align:center}
.lang button[aria-pressed=true]{background:var(--gold);color:var(--navy)}
.lang button:focus-visible,.btn:focus-visible,summary:focus-visible,.chip:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.hero{position:relative;overflow:hidden;background:radial-gradient(120% 80% at 70% 10%,#1d2f63 0%,var(--navy) 60%);color:#fff;padding:34px 0 56px}
.hero:after{content:"";position:absolute;inset:auto -20% -40% -20%;height:60%;background:radial-gradient(closest-side,rgba(255,210,77,.22),transparent);pointer-events:none}
.hero .wrap{position:relative;z-index:1;display:grid;gap:28px;align-items:center}
@media(min-width:820px){.hero .wrap{grid-template-columns:1.15fr .85fr}.hero{padding:64px 0 84px}}
.pill{display:inline-flex;align-items:center;gap:8px;font:700 12px/1 Outfit,sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:9px 14px;border-radius:999px;background:rgba(255,210,77,.14);color:var(--gold);border:1px solid rgba(255,210,77,.35)}
.pill i{width:8px;height:8px;border-radius:50%;background:var(--gold);box-shadow:0 0 0 0 rgba(255,210,77,.7);animation:ping 1.8s infinite}
.pill.ended{background:rgba(255,255,255,.08);color:#cbd2e4;border-color:rgba(255,255,255,.2)}.pill.ended i{background:#94a3b8;animation:none}
@keyframes ping{70%{box-shadow:0 0 0 10px rgba(255,210,77,0)}100%{box-shadow:0 0 0 0 rgba(255,210,77,0)}}
.hero h1{font-size:clamp(34px,8.5vw,60px);font-weight:900;margin-top:16px;letter-spacing:-.01em}
.win{margin-top:14px;font:600 15px/1.3 Outfit,sans-serif;color:#cbd2e4;text-transform:uppercase;letter-spacing:.1em}
.prize{display:inline-block;margin-top:6px;white-space:nowrap;font:900 clamp(34px,9.4vw,76px)/1 Outfit,sans-serif;color:var(--gold);text-shadow:0 3px 0 #a87400,0 10px 30px rgba(0,0,0,.35);transform:rotate(-2deg)}
.intro{color:#dbe1ef;max-width:34em;margin:18px 0 0}
.dates{display:flex;flex-wrap:wrap;gap:8px 18px;margin-top:18px;font-size:14px;color:#cbd2e4}.dates b{color:#fff}
.ctas{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:0 22px;border-radius:999px;font:800 15px/1 Outfit,sans-serif;text-decoration:none;border:0;cursor:pointer;letter-spacing:.01em}
.btn svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.btn-gold{background:var(--gold);color:var(--navy);box-shadow:0 8px 24px rgba(245,184,0,.3)}.btn-gold:hover{background:#ffdc6e}
.btn-ghost{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.25)}.btn-ghost:hover{background:rgba(255,255,255,.14)}
.btn-navy{background:var(--navy);color:var(--gold)}.btn-navy:hover{background:var(--navy2)}
.btn-line{background:#fff;color:var(--navy);border:1px solid var(--line)}.btn-line:hover{border-color:var(--gold2)}
.btn-wa{background:#25D366;color:#063}.btn-wa:hover{background:#3ee07a}
.art{position:relative;height:260px;display:flex;align-items:flex-end;justify-content:center}
@media(min-width:820px){.art{height:420px}}
.art .bottle{height:100%;width:auto;filter:drop-shadow(0 30px 40px rgba(0,0,0,.45))}
.art .bottle-svg{height:100%;width:auto;filter:drop-shadow(0 30px 40px rgba(0,0,0,.45))}
.art .cap{position:absolute;right:calc(50% - 160px);top:4%;width:130px;transform:rotate(10deg);filter:drop-shadow(0 18px 30px rgba(0,0,0,.5));animation:bob 4s ease-in-out infinite}
@media(min-width:820px){.art .cap{width:190px;right:calc(50% - 210px)}}
.art .cap img{border-radius:50%}
@keyframes bob{50%{transform:rotate(4deg) translateY(-10px)}}
@media(prefers-reduced-motion:reduce){.art .cap,.pill i{animation:none}html{scroll-behavior:auto}}
.count{margin-top:22px;display:inline-flex;align-items:center;gap:14px;padding:12px 16px;border-radius:18px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14)}
.count small{display:block;font-size:12px;color:#cbd2e4;text-transform:uppercase;letter-spacing:.08em}
.count .n{display:flex;gap:12px}.count .n span{font:900 26px/1 Outfit,sans-serif;color:var(--gold)}.count .n em{font-style:normal;font-size:12px;color:#cbd2e4;margin-left:3px}
.notify{margin-top:20px;max-width:440px}.notify label{font-weight:700;font-size:14px}
.notify .row{display:flex;gap:8px;margin-top:8px}.notify input{flex:1;min-width:0;min-height:50px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;padding:0 18px;font:inherit}
.notify input::placeholder{color:#aeb7cc}.notify p{margin:8px 0 0;font-size:14px;color:var(--gold)}
section.block{padding:56px 0}
.kicker{font:800 12px/1 Outfit,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#a87400}
.block h2{font-size:clamp(28px,6vw,40px);font-weight:900;color:var(--navy);margin-top:8px}
.lead{color:var(--mute);margin:10px 0 0}
.steps{display:grid;gap:14px;margin-top:26px;counter-reset:s}
@media(min-width:760px){.steps{grid-template-columns:repeat(3,1fr)}}
.step{background:#fff;border:1px solid var(--line);border-radius:22px;padding:22px;position:relative}
.step:before{counter-increment:s;content:counter(s);position:absolute;top:18px;right:20px;font:900 44px/1 Outfit,sans-serif;color:#f1ead3}
.step .ic{width:50px;height:50px;border-radius:15px;background:var(--navy);display:grid;place-items:center}
.step .ic svg{width:26px;height:26px;fill:none;stroke:var(--gold);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.step h3{font-size:21px;font-weight:800;color:var(--navy);margin-top:16px}.step p{margin:6px 0 0;color:var(--mute)}
.sample{display:flex;align-items:center;gap:18px;margin-top:16px;background:var(--navy);color:#fff;border-radius:22px;padding:18px 20px}
.sample .cap-svg,.sample img{width:96px;height:96px;flex:none;border-radius:50%}
.sample b{font-family:Outfit,sans-serif;font-size:18px;color:var(--gold)}
.find{display:flex;flex-direction:column;gap:12px;margin-top:22px}
.search{position:relative}.search svg{position:absolute;left:16px;top:50%;width:20px;height:20px;transform:translateY(-50%);fill:none;stroke:var(--mute);stroke-width:2}
.search input{width:100%;min-height:54px;border-radius:16px;border:1px solid var(--line);background:#fff;padding:0 16px 0 46px;font:inherit;font-size:16px}
.search input:focus{outline:3px solid var(--gold);outline-offset:1px;border-color:var(--gold2)}
.chips{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}.chips::-webkit-scrollbar{display:none}
.chip{all:unset;cursor:pointer;flex:none;padding:10px 15px;border-radius:999px;background:#fff;border:1px solid var(--line);font:700 14px/1 Outfit,sans-serif;color:var(--navy)}
.chip[aria-pressed=true]{background:var(--navy);color:var(--gold);border-color:var(--navy)}
.shops{list-style:none;padding:0;margin:16px 0 0;display:grid;gap:12px}
@media(min-width:760px){.shops{grid-template-columns:1fr 1fr}}
.shop{background:#fff;border:1px solid var(--line);border-radius:20px;padding:18px}
.shop h3{font-size:18px;font-weight:800;color:var(--navy)}
.shop .addr{margin:6px 0 0;color:var(--mute);font-size:14px}
.shop .where{display:inline-block;margin-top:8px;font:700 12px/1 Outfit,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#a87400;background:#fff6d8;padding:6px 10px;border-radius:999px}
.shop .acts{display:flex;gap:8px;margin-top:14px}.shop .btn{min-height:44px;padding:0 16px;font-size:14px}
.empty{color:var(--mute);padding:18px;text-align:center;background:#fff;border:1px dashed var(--line);border-radius:18px;margin-top:16px}
.more{margin:14px auto 0;display:flex}
.ticks{list-style:none;padding:0;margin:16px 0 0;display:grid;gap:10px}
.ticks li{position:relative;padding-left:34px}
.ticks li:before{content:"";position:absolute;left:0;top:1px;width:22px;height:22px;border-radius:50%;background:var(--gold) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230A1230' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 12.5l4 4 8-9'/%3E%3C/svg%3E") center/14px no-repeat}
.split{display:grid;gap:16px;margin-top:8px}@media(min-width:820px){.split{grid-template-columns:1fr 1fr}}
.card{background:#fff;border:1px solid var(--line);border-radius:22px;padding:24px}
.card h3{font-size:22px;font-weight:900;color:var(--navy)}
.card.dark{background:var(--navy);color:#dbe1ef;border:0}.card.dark h3{color:var(--gold)}
.card .btn{margin-top:16px}
details{border-top:1px solid var(--line)}details:last-child{border-bottom:1px solid var(--line)}
summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;gap:16px;padding:18px 2px;font:700 17px/1.35 Outfit,sans-serif;color:var(--navy)}
summary::-webkit-details-marker{display:none}
summary:after{content:"+";font:400 26px/1 Outfit,sans-serif;color:#a87400;transition:transform .2s}
details[open] summary:after{transform:rotate(45deg)}
details>div{padding:0 2px 18px;color:var(--mute)}
ol.terms{margin:0;padding:0 2px 18px 22px;color:var(--mute);font-size:15px}ol.terms li{margin:6px 0}
.help{background:linear-gradient(135deg,var(--gold),#ffb800);border-radius:26px;padding:28px;display:grid;gap:16px;align-items:center}
@media(min-width:760px){.help{grid-template-columns:1fr auto}}
.help h2{color:var(--navy);margin:0}.help p{margin:6px 0 0;color:#3b3108}.help .acts{display:flex;flex-wrap:wrap;gap:10px}
footer{padding:36px 0 48px;color:var(--mute);font-size:14px}
footer .wrap{display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between}
footer .halal{height:46px;width:auto}
.prose h2{font-size:24px;margin:28px 0 6px;color:var(--navy)}.prose p{margin:10px 0;color:#334}.prose .ticks{margin-top:8px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
`;

const CLIENT_JS = `(function(){
var h=document.documentElement,K='abp-claim-lang';
function setLang(l){h.lang=l;try{localStorage.setItem(K,l)}catch(e){}
document.querySelectorAll('.lang button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.set===l)});
document.querySelectorAll('[data-ph-en]').forEach(function(i){i.placeholder=i.getAttribute('data-ph-'+l)})}
document.querySelectorAll('.lang button').forEach(function(b){b.addEventListener('click',function(){setLang(b.dataset.set)})});
setLang(h.lang);
function hit(t){try{navigator.sendBeacon('/api/claim/hit',new Blob([JSON.stringify({t:t})],{type:'application/json'}))}catch(e){}}
document.addEventListener('click',function(e){var a=e.target.closest('[data-hit]');if(a)hit(a.dataset.hit)});
var c=document.querySelector('[data-until]');
if(c){var end=Date.parse(c.dataset.until),s=c.querySelectorAll('[data-u]');
(function tick(){var ms=Math.max(0,end-Date.now()),d=Math.floor(ms/864e5),hh=Math.floor(ms/36e5)%24,m=Math.floor(ms/6e4)%60;
s[0].textContent=d;s[1].textContent=hh;s[2].textContent=m;if(ms>0)setTimeout(tick,30000)})()}
var list=document.getElementById('shops');
if(list){var q=document.getElementById('q'),chips=document.querySelectorAll('.chip'),empty=document.getElementById('noshops'),more=document.getElementById('more'),state='',limit=8;
function norm(v){return(v||'').toLowerCase()}
function apply(){var v=norm(q.value).trim(),shown=0,match=0;
list.querySelectorAll('.shop').forEach(function(li){var ok=(!state||li.dataset.state===state)&&(!v||norm(li.dataset.s).indexOf(v)>=0);
if(ok)match++;var vis=ok&&(v||state||match<=limit);li.hidden=!vis;if(vis)shown++});
empty.hidden=match>0;if(more)more.hidden=!!(v||state)||match<=limit}
q.addEventListener('input',apply);
chips.forEach(function(b){b.addEventListener('click',function(){state=b.dataset.state;chips.forEach(function(x){x.setAttribute('aria-pressed',x===b)});apply()})});
if(more)more.addEventListener('click',function(){limit=1e9;apply()});apply()}
var f=document.getElementById('notify');
if(f)f.addEventListener('submit',function(e){e.preventDefault();var em=f.querySelector('input[type=email]').value,out=f.querySelector('p');
fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({form:'claim',email:em,website:f.querySelector('[name=website]').value,subject:'Notify me when the cap promo starts',body:'Please email '+em+' when the bottle-cap promo starts.'})})
.then(function(r){out.innerHTML=r.ok?out.dataset.ok:out.dataset.err;if(r.ok)f.querySelector('.row').hidden=true}).catch(function(){out.innerHTML=out.dataset.err})});
})();`;

function page({ title, desc, url, image, body }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<meta name="theme-color" content="#0A1230" />
<link rel="canonical" href="${esc(url)}" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${esc(url)}" />
<meta property="og:image" content="${esc(image)}" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Asia Big Power" />
<link rel="icon" type="image/png" href="/images/favicon.png" />
<script>try{var l=localStorage.getItem('abp-claim-lang')||((navigator.language||'').toLowerCase().indexOf('ms')===0?'ms':'en');document.documentElement.lang=l}catch(e){}</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800;900&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" media="print" onload="this.media='all'">
<style>${CSS}</style>
</head>
<body>
<header class="bar"><div class="wrap">
  <a href="/" aria-label="Big Power cap promo"><img src="/images/logo.webp" alt="Big Power" width="120" height="26" /></a>
  <div class="lang" role="group" aria-label="Language / Bahasa"><button type="button" data-set="en" aria-pressed="true">EN</button><button type="button" data-set="ms" aria-pressed="false">BM</button></div>
</div></header>
${body}
<footer><div class="wrap">
  <div>© ${new Date().getFullYear()} Asia Big Power Sdn Bhd · <a href="https://bigpower.asia/">${t(UI.visitSite)}</a></div>
  <img class="halal" src="/images/halal-malaysia.webp" alt="Halal Malaysia" width="46" height="46" />
</div></footer>
<script>${CLIENT_JS}</script>
</body>
</html>`;
}

function mainPage(c, base, company) {
  const st = statusOf(c);
  const pill = `<span class="pill ${st}"><i></i>${t(UI[st])}</span>`;
  const capArt = c.capImage ? `<img src="${esc(c.capImage)}" alt="" width="190" height="190" />` : CAP_SVG(c.prize);
  const bottle = c.bottleImage ? `<img class="bottle" src="${esc(c.bottleImage)}" alt="${esc(c.product.en)}" />` : BOTTLE_SVG;
  const until = st === 'soon' ? `${c.startDate}T00:00:00+08:00` : `${c.claimEnd}T23:59:59+08:00`;
  const count = st === 'ended' ? '' : `<div class="count" data-until="${until}"><div><small>${t(st === 'soon' ? UI.startsIn : UI.claimLeft)}</small>
    <div class="n"><span><b data-u>0</b><em>${t(UI.days)}</em></span><span><b data-u>0</b><em>${t(UI.hours)}</em></span><span><b data-u>0</b><em>${t(UI.mins)}</em></span></div></div></div>`;
  const notify = st !== 'soon' ? '' : `<form class="notify" id="notify"><label for="em">${t(UI.notifyTitle)}</label>
    <input type="text" name="website" tabindex="-1" autocomplete="off" class="sr" aria-hidden="true" />
    <div class="row"><input id="em" type="email" required autocomplete="email" placeholder="${esc(UI.emailPh.en)}" data-ph-en="${esc(UI.emailPh.en)}" data-ph-ms="${esc(UI.emailPh.ms)}" /><button class="btn btn-gold">${t(UI.notifyBtn)}</button></div>
    <p role="status" data-ok="${esc(t(UI.notifyOk))}" data-err="${esc(t(UI.notifyErr))}"></p></form>`;

  const hero = `<section class="hero"><div class="wrap">
  <div>
    ${pill}
    <h1>${t(UI.heading)}</h1>
    ${st === 'ended' ? `<p class="intro">${t(UI.endedText)}</p>` : `
    <div class="win">${t(UI.win)}</div>
    <div class="prize">${t(c.prize)}</div>
    <p class="intro">${t(c.intro)}</p>
    <div class="dates"><span>${t(UI.buyPeriod)} <b>${date(c.startDate)}</b> ${t(UI.to)} <b>${date(c.endDate)}</b></span><span>${t(UI.claimBy)} <b>${date(c.claimEnd)}</b></span></div>
    ${count}${notify}
    <div class="ctas">${st === 'live' ? `<a class="btn btn-gold" href="#where">${ICONS.pin}${t(UI.findShop)}</a>` : ''}<a class="btn btn-ghost" href="#how">${t(UI.howBtn)}</a></div>`}
  </div>
  <div class="art">${bottle}<div class="cap">${capArt}</div></div>
</div></section>`;

  if (st === 'ended') {
    return hero + `<section class="block"><div class="wrap">${termsAndFaq(c)}</div></section>`;
  }

  const steps = `<section class="block" id="how"><div class="wrap">
  <div class="kicker">${t(c.product)}</div>
  <h2>${t(UI.howTitle)}</h2>
  <div class="steps">
    <div class="step"><div class="ic">${ICONS.open}</div><h3>${t(UI.step1)}</h3><p>${t(UI.step1t)}</p></div>
    <div class="step"><div class="ic">${ICONS.cap}</div><h3>${t(UI.step2)}</h3><p>${t(UI.step2t)}</p></div>
    <div class="step"><div class="ic">${ICONS.shop}</div><h3>${t(UI.step3)}</h3><p>${t(UI.step3t)}</p></div>
  </div>
  <div class="sample">${c.capImage ? `<img src="${esc(c.capImage)}" alt="" width="96" height="96" />` : CAP_SVG(c.prize)}<div><b>${t(UI.sampleCap)}</b><div>${t(c.prize)}</div></div></div>
</div></section>`;

  const states = [...new Set(c.outlets.map((o) => o.state).filter(Boolean))].sort();
  const mapsUrl = (o) => o.maps || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([o.name.replace(/\s*\(replace me\)/i, ''), o.address, o.town, o.state, 'Malaysia'].filter(Boolean).join(', '))}`;
  const shops = st !== 'live' ? `<p class="empty">${t(UI.shopsSoon)}</p>` : `
  <div class="find">
    <label class="search"><span class="sr">${t(UI.searchPh)}</span><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
      <input id="q" type="search" autocomplete="off" placeholder="${esc(UI.searchPh.en)}" data-ph-en="${esc(UI.searchPh.en)}" data-ph-ms="${esc(UI.searchPh.ms)}" /></label>
    ${states.length > 1 ? `<div class="chips" role="group"><button type="button" class="chip" data-state="" aria-pressed="true">${t(UI.all)}</button>${states.map((s) => `<button type="button" class="chip" data-state="${esc(s)}" aria-pressed="false">${esc(s)}</button>`).join('')}</div>` : ''}
  </div>
  <ul class="shops" id="shops">${c.outlets.map((o, i) => `<li class="shop"${i >= 8 ? ' hidden' : ''} data-state="${esc(o.state)}" data-s="${esc([o.name, o.address, o.town, o.state].join(' '))}">
    <h3>${esc(o.name)}</h3>${o.address ? `<p class="addr">${esc(o.address)}</p>` : ''}<span class="where">${esc([o.town, o.state].filter(Boolean).join(', '))}</span>
    <div class="acts"><a class="btn btn-navy" href="${esc(mapsUrl(o))}" target="_blank" rel="noopener" data-hit="dir">${ICONS.pin}${t(UI.directions)}</a>${o.phone ? `<a class="btn btn-line" href="tel:${esc(o.phone.replace(/[^\d+]/g, ''))}" data-hit="call">${ICONS.phone}${t(UI.call)}</a>` : ''}</div>
  </li>`).join('')}</ul>
  <p class="empty" id="noshops" hidden>${t(UI.noShops)}</p>
  ${c.outlets.length > 8 ? `<button type="button" class="btn btn-line more" id="more">${t({ en: `Show all ${c.outlets.length} shops`, ms: `Tunjuk semua ${c.outlets.length} kedai` })}</button>` : ''}`;

  const where = `<section class="block" id="where" style="padding-top:8px"><div class="wrap">
  <h2>${t(UI.whereTitle)}</h2><p class="lead">${t(UI.whereText)}</p>${shops}
</div></section>`;

  const bring = c.bring.en.length ? `<div class="card"><h3>${t(UI.bringTitle)}</h3>${both(`<ul class="ticks">${c.bring.en.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`, `<ul class="ticks">${c.bring.ms.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`)}</div>` : '';
  const retail = `<div class="card dark"><h3>${t(UI.retailerTitle)}</h3><p>${t(UI.retailerText)}</p><a class="btn btn-gold" href="${base}/retailers">${ICONS.shop}${t(UI.retailerBtn)}</a></div>`;
  const cards = `<section class="block" style="padding-top:0"><div class="wrap"><div class="split">${bring}${retail}</div></div></section>`;

  return hero + steps + where + cards + `<section class="block" style="padding-top:0"><div class="wrap">${termsAndFaq(c)}${help(c, company)}</div></section>`;
}

function termsAndFaq(c) {
  const faqList = (list) => list.map((f) => `<details><summary>${esc(f.q)}</summary><div>${esc(f.a)}</div></details>`).join('');
  const termList = (list) => `<ol class="terms">${list.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`;
  return `<div class="split" style="margin-bottom:28px">
  <div><h2 style="font-size:28px;margin-bottom:8px">${t(UI.faqTitle)}</h2>${both(faqList(c.faq.en), faqList(c.faq.ms))}</div>
  <div><h2 style="font-size:28px;margin-bottom:8px">${t(UI.termsTitle)}</h2><details><summary>${t({ en: 'Read the full terms', ms: 'Baca terma penuh' })}</summary>${both(termList(c.terms.en), termList(c.terms.ms))}</details></div>
</div>`;
}

function help(c, company) {
  return `<div class="help"><div><h2>${t(UI.helpTitle)}</h2><p>${t(UI.helpText)}</p></div><div class="acts">
  ${c.whatsapp ? `<a class="btn btn-wa" href="https://wa.me/${esc(c.whatsapp)}" target="_blank" rel="noopener" data-hit="wa">${ICONS.wa}${t(UI.whatsapp)}</a>` : ''}
  <a class="btn btn-navy" href="${esc(company.phoneHref)}" data-hit="call">${ICONS.phone}${esc(company.phone)}</a>
</div></div>`;
}

function retailerPage(c, base, company) {
  return `<section class="hero" style="padding-bottom:40px"><div class="wrap" style="grid-template-columns:1fr">
  <div><a href="${base || '/'}" class="pill" style="text-decoration:none">← ${t(UI.back)}</a><h1>${t(UI.retailerPage)}</h1><p class="intro">${t(c.prize)} · ${t(c.product)}</p></div>
</div></section>
<section class="block"><div class="wrap"><div class="card prose" style="max-width:760px">${both(prose(c.retailer.en), prose(c.retailer.ms))}</div>
<div style="margin-top:28px">${help(c, company)}</div></div></section>`;
}

module.exports = function claim(app, { DATA_DIR, SITE_URL, company, requireAdmin, limiter }) {
  const FILE = path.join(DATA_DIR, 'claim.json');
  const STATS = path.join(DATA_DIR, 'claim-stats.json');
  let data = DEFAULTS;
  try { if (fs.existsSync(FILE)) data = { ...DEFAULTS, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) }; } catch (e) { console.error('claim.json unreadable, using defaults', e.message); }
  let stats = {};
  try { if (fs.existsSync(STATS)) stats = JSON.parse(fs.readFileSync(STATS, 'utf8')); } catch (e) { stats = {}; }

  let statsTimer = null;
  function count(key) {
    const d = myDate();
    stats[d] = stats[d] || {};
    stats[d][key] = (stats[d][key] || 0) + 1;
    if (!statsTimer) statsTimer = setTimeout(() => { statsTimer = null; fsp.writeFile(STATS, JSON.stringify(stats)).catch(() => {}); }, 5000);
  }

  const isClaimHost = (req) => /^claim\./i.test(req.hostname || '');
  const claimOrigin = (req) => {
    if (SITE_URL) return SITE_URL.replace(/^(https?:\/\/)(www\.)?/, '$1claim.');
    return `${req.protocol}://${req.get('host')}`;
  };

  function send(req, res, which) {
    const onHost = isClaimHost(req);
    const base = onHost ? '' : '/claim';
    const origin = claimOrigin(req);
    const isBot = /bot|crawl|spider|preview|facebookexternalhit|whatsapp/i.test(req.get('user-agent') || '');
    if (!isBot && req.method === 'GET') {
      count(which === 'retailers' ? 'retailerViews' : 'views');
      if (req.query.src === 'qr') count('qr');
    }
    const body = which === 'retailers' ? retailerPage(data, base, company) : mainPage(data, base, company);
    const title = which === 'retailers' ? 'Cap promo for shop owners | Big Power' : `${data.prize.en}: check under your cap | Big Power`;
    const html = page({
      title, desc: data.intro.en, url: `${origin}${which === 'retailers' ? '/retailers' : '/'}`,
      image: `${SITE_URL || origin}${data.bottleImage || '/images/logo.webp'}`, body,
    });
    res.set('Cache-Control', 'no-cache').type('html').send(html);
  }

  // On claim.bigpower.asia the promo is the whole site; shared files (/images, /uploads, /api) still work.
  app.use((req, res, next) => {
    if (!isClaimHost(req)) return next();
    if (/^\/(images|uploads|css|js|api|admin)(\/|$)/.test(req.path) || req.path === '/favicon.ico') return next();
    if (req.path === '/robots.txt') return res.type('text').send('User-agent: *\nAllow: /\n');
    if (req.path === '/q') { count('qr'); return res.redirect(302, '/'); } // the address in the QR code on the label
    if (req.path === '/' || req.path === '/cap') return send(req, res, 'main');
    if (req.path === '/retailers') return send(req, res, 'retailers');
    return res.redirect(302, '/');
  });
  // Fallback on the main site, and for previews before the subdomain is set up.
  app.get(['/claim', '/claim/'], (req, res) => send(req, res, 'main'));
  app.get('/claim/retailers', (req, res) => send(req, res, 'retailers'));

  app.post('/api/claim/hit', limiter(60, 10 * 60 * 1000), express.json({ limit: '1kb', type: () => true }), (req, res) => {
    const k = { dir: 'directions', call: 'calls', wa: 'whatsapp' }[req.body && req.body.t];
    if (k) count(k);
    res.status(204).end();
  });

  const admin = express.Router();
  admin.use(requireAdmin, express.json({ limit: '1mb' }));
  admin.get('/', (req, res) => res.json({ claim: data, status: statusOf(data), stats }));
  admin.post('/', async (req, res) => {
    const { claim: c, errors } = cleanClaim(req.body || {});
    if (errors.length) return res.status(400).json({ error: errors.join(' ') });
    const tmp = `${FILE}.${process.pid}.tmp`;
    await fsp.writeFile(tmp, JSON.stringify(c, null, 2));
    await fsp.rename(tmp, FILE);
    data = c;
    res.json({ claim: data, status: statusOf(data) });
  });
  app.use('/api/admin/claim', admin);
};
