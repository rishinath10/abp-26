// Asia Big Power: single-page site with clean URLs (/products, /product/big-power, /checkout, ...), served by server.js.
// The same page-building code runs on the server (window.__SSR), so search engines get each page's full text
// without running JavaScript. Keep the page functions free of browser APIs.
// The server runs this file on Node.js 10: no optional chaining (?.), no ??, no Object.fromEntries in page code.
(function () {
  const S = window.SITE;
  const C = S.company;
  const SSR = !!window.__SSR;
  const app = SSR ? null : document.getElementById('app');

  const cat = (id) => S.categories.find((c) => c.id === id);
  const brand = (id) => S.brands.find((b) => b.id === id);
  const prod = (slug) => S.products.find((p) => p.slug === slug);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const rm = (n) => `RM ${Number(n).toFixed(2)}`;
  const plural = (n, one, many) => `${n} ${n === 1 ? one : (many || one + 's')}`;

  // ---------- Icons ----------
  const ICONS = {
    bag: '<path d="M6 7h12l1 13H5L6 7Z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    search: '<path d="m21 21-4.3-4.3M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z"/>',
    pin: '<path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10Z"/><circle cx="12" cy="11" r="2.5"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/>',
    mail: '<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 10h18M8 2.5v4M16 2.5v4"/>',
    truck: '<path d="M2.5 6h11v10h-11zM13.5 9.5h4l3 3.5v3h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    shield: '<path d="M12 2.5 4 5.5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10v-6l-8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    store: '<path d="M4 9.5V20h16V9.5M3 4h18l-1.5 5.5a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0L3 4Z"/><path d="M10 20v-5h4v5"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0V4ZM7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  };
  const WA_PATH = '<path fill="currentColor" stroke="none" d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-.9 1.2-.3.2-.6.1a8.2 8.2 0 0 1-2.4-1.5 9 9 0 0 1-1.7-2.1c-.2-.3 0-.5.1-.6l.4-.5.3-.5a.6.6 0 0 0 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1.1 2.5 5.900 5.900 0 0 0 1.2 3.1 13.4 13.4 0 0 0 5.2 4.6c.7.3 1.3.5 1.7.6a4.2 4.2 0 0 0 1.9.1 3.2 3.2 0 0 0 2.1-1.5 2.6 2.6 0 0 0 .2-1.5c-.1-.1-.3-.2-.6-.3ZM12 21.8a9.9 9.9 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8Zm8.4-18.3A11.8 11.8 0 0 0 1.8 17.7L.1 24l6.4-1.7a11.8 11.8 0 0 0 5.6 1.4A11.8 11.8 0 0 0 20.4 3.5Z"/>';
  const icon = (name, cls) => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${name === 'whatsapp' ? WA_PATH : (ICONS[name] || '')}</svg>`;

  // ---------- Colours ----------
  // Background tint behind each can, picked from the can itself.
  const TINT = {
    'big-power': '#ffe45c', 'big-power-coffee': '#e9c9a6', 'big-power-tongkat-ali': '#ffdf5e', 'all-wiins': '#ffd27a',
    'tiger-power-250': '#b9ecc9', 'tiger-power-315': '#ffe36a', 'big-bee-honey': '#ffe670', 'big-bee-pineapple': '#ffb3ac',
    'big-bee-aloe-vera': '#d6f08a', 'big-bee-grass-jelly': '#ffd0c2', 'big-bee-birds-nest': '#f2e6d2', 'big-bee-honey-lemon-tea': '#ffcf7f',
    'spoti-isotonic': '#cfe8ff', 'spoti-mint-lemon': '#b8eed5', 'spoti-vitamin-c-orange': '#ffc978', 'spoti-vitamin-c-lemon': '#ecf58a',
  };
  const tint = (p) => TINT[p.slug] || '#fff3b0';
  const BRAND_STYLE = {
    'big-power': { bg: '#ffd100', text: '#0d1530', can: 'big-power' },
    'tiger-power': { bg: '#0f8a4f', text: '#ffffff', can: 'tiger-power-315' },
    'all-wiins': { bg: '#ff6a13', text: '#ffffff', can: 'all-wiins' },
    'big-bee': { bg: '#f6a500', text: '#0d1530', can: 'big-bee-honey' },
    'spoti-boost': { bg: '#1594ff', text: '#ffffff', can: 'spoti-vitamin-c-orange' },
  };
  const bstyle = (id) => BRAND_STYLE[id] || BRAND_STYLE['big-power'];

  // ---------- Shop data (prices come from the admin, see shop.js on the server) ----------
  const SHOP = () => S.shop || { items: [], delivery: [], states: [], showPrices: true, whatsapp: '' };
  const shopItem = (slug) => SHOP().items.find((x) => x.slug === slug) || null;
  const packsOf = (slug) => { const it = shopItem(slug); return it ? it.packs : []; };
  const canBuy = (slug) => { const it = shopItem(slug); return !!(it && it.inStock && it.packs.length); };
  const unitNote = (k) => (k.units > 1 && k.price !== null ? `${rm(k.price / k.units)} per can` : '');
  const waLink = (text) => (SHOP().whatsapp ? `https://wa.me/${SHOP().whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}` : '');
  function fromPrice(slug) {
    const packs = packsOf(slug).filter((k) => !k.wholesale);
    const k = packs[0] || packsOf(slug)[0];
    if (!k) return '';
    if (k.price === null) return '<span class="price">Ask for price<small>Quote on WhatsApp</small></span>';
    return `<span class="price">${rm(k.price)}<small>${k.units === 1 ? 'per can' : esc(k.label)}</small></span>`;
  }

  // ---------- Events & news posts (managed in /admin, loaded from /js/posts.js) ----------
  const POST_TYPES = { blog: 'Blog', event: 'Event', exhibition: 'Exhibition' };
  const parseDate = (iso) => { const a = String(iso).split('-').map(Number); return new Date(a[0], (a[1] || 1) - 1, a[2] || 1); };
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmtDate = (iso) => { const d = parseDate(iso); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
  const fmtRange = (p) => {
    if (!p.endDate || p.endDate === p.date) return fmtDate(p.date);
    const a = parseDate(p.date); const b = parseDate(p.endDate);
    if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) return `${a.getDate()}–${fmtDate(p.endDate)}`;
    return `${fmtDate(p.date)} – ${fmtDate(p.endDate)}`;
  };
  const allPosts = () => S.posts.slice().sort((x, y) => parseDate(y.date) - parseDate(x.date));
  const isUpcoming = (p) => (p.type === 'event' || p.type === 'exhibition') && parseDate(p.endDate || p.date) >= new Date(new Date().toDateString());
  const typeLabel = (p) => (isUpcoming(p) ? 'Upcoming ' + POST_TYPES[p.type].toLowerCase() : POST_TYPES[p.type] || 'Blog');
  const smUpload = (src) => (/^\/uploads\/.+\.(webp|jpe?g|png)$/i.test(src || '') ? src.replace(/\.(\w+)$/, '-sm.$1') : src);
  // Post text: blank line between paragraphs, "## " starts a subheading, ![Caption](/uploads/photo.webp) places a photo.
  const renderLine = (line) => {
    const img = /^!\[(.*?)\]\((.+?)\)$/.exec(line.trim());
    if (img) return `<figure><img src="${esc(img[2])}" alt="${esc(img[1])}" loading="lazy" />${img[1] ? `<figcaption>${esc(img[1])}</figcaption>` : ''}</figure>`;
    if (line.indexOf('## ') === 0) return `<h2>${esc(line.slice(3))}</h2>`;
    return null;
  };
  const renderBody = (body) => {
    const blocks = Array.isArray(body) ? body : String(body || '').split(/\n\s*\n/);
    return blocks.map((block) => {
      const out = []; let para = [];
      const flush = () => { if (para.length) out.push(`<p>${para.map(esc).join('<br>')}</p>`); para = []; };
      block.split('\n').map((l) => l.trim()).filter(Boolean).forEach((line) => {
        const special = renderLine(line);
        if (special) { flush(); out.push(special); } else para.push(line);
      });
      flush();
      return out.join('');
    }).join('');
  };

  // ---------- Building blocks ----------
  const crumbs = (list) => `<nav class="crumbs" aria-label="Breadcrumb">${list.map((c, i) => (i < list.length - 1 ? `<a href="${c[1]}">${esc(c[0])}</a><span aria-hidden="true">/</span>` : `<span aria-current="page">${esc(c[0])}</span>`)).join('')}</nav>`;

  const pageHead = (o) => `
    <section class="page-head ${o.tone ? `tone-${o.tone}` : ''}">
      <div class="wrap">
        ${o.crumbs ? crumbs(o.crumbs) : ''}
        ${o.kicker ? `<p class="kicker">${o.kicker}</p>` : ''}
        <h1 class="display h2" style="margin-top:12px">${o.title}</h1>
        ${o.lead ? `<p class="lead ${o.tone === 'ink' ? 'muted' : ''}">${o.lead}</p>` : ''}
        ${o.extra || ''}
      </div>
    </section>`;

  const productCard = (p) => {
    const b = brand(p.brand);
    const buyable = canBuy(p.slug);
    const listed = !!shopItem(p.slug);
    return `
    <article class="pcard" data-search="${esc([p.name, p.type, p.volume, b ? b.name : '', cat(p.category) ? cat(p.category).name : '', p.shortDesc].join(' ').toLowerCase())}">
      <div class="pcard-media" style="--tint:${tint(p)}">
        <img src="${p.image}" alt="" loading="lazy" width="341" height="640" />
        <span class="tag pcard-size">${esc(p.volume)}</span>
        ${listed && !buyable ? '<span class="tag tag-red pcard-out">Sold out</span>' : ''}
      </div>
      <div class="pcard-body">
        <span class="pcard-brand">${esc(b ? b.name : '')}</span>
        <h3 class="pcard-name"><a href="/product/${p.slug}">${esc(p.name)}</a></h3>
        <div class="pcard-foot">
          ${listed ? fromPrice(p.slug) : '<span class="price">Ask us<small>Not sold online yet</small></span>'}
          ${buyable ? `<button type="button" class="add-btn" data-add="${p.slug}" aria-label="Add ${esc(p.name)} to cart">${icon('plus')}<span>Add</span></button>` : ''}
        </div>
      </div>
    </article>`;
  };

  const rangeTiles = () => {
    const cans = { energy: ['tiger-power-315', 'big-power', 'all-wiins'], honey: ['big-bee-pineapple', 'big-bee-honey', 'big-bee-aloe-vera'], isotonic: ['spoti-isotonic', 'spoti-vitamin-c-orange', 'spoti-vitamin-c-lemon'] };
    const short = { energy: 'Energy', honey: 'Honey', isotonic: 'Isotonic & vitamin' };
    return `<div class="ranges">${S.categories.map((c) => `
      <a href="/products/${c.id}" class="range range-${c.id}">
        <h3 class="display">${short[c.id] || esc(c.name)}</h3>
        <p>${esc(c.blurb)}</p>
        <span class="range-go">${plural(S.products.filter((p) => p.category === c.id).length, 'drink')} ${icon('arrow')}</span>
        <span class="range-cans" aria-hidden="true">${(cans[c.id] || []).map((s) => { const p = prod(s); return p ? `<img src="${p.image}" alt="" loading="lazy" width="341" height="640" />` : ''; }).join('')}</span>
      </a>`).join('')}</div>`;
  };

  const brandCards = () => `<div class="brands">${S.brands.map((b) => {
    const st = bstyle(b.id); const can = prod(st.can);
    return `
      <a href="/products/brand/${b.id}" class="brand-card" style="--bc:${st.bg};--bt:${st.text}">
        <img class="b-logo" src="${b.logo}" alt="" loading="lazy" />
        <span class="b-name">${esc(b.name)}</span>
        <span class="b-count">${plural(S.products.filter((p) => p.brand === b.id).length, 'drink')}</span>
        ${can ? `<img class="b-can" src="${can.image}" alt="" loading="lazy" width="341" height="640" />` : ''}
      </a>`;
  }).join('')}</div>`;

  const howToOrder = () => `
    <section class="section dark">
      <div class="wrap">
        <div class="head-row">
          <div><p class="kicker" style="color:var(--yellow)">How ordering works</p><h2 class="display h2" style="margin-top:12px">Order in 3 steps.</h2></div>
          <p class="lead muted" style="max-width:440px">No account, no payment on the website. You send your order on WhatsApp and we reply to confirm.</p>
        </div>
        <ol class="steps">
          <li class="step"><span class="num">1</span><h3>Fill your cart</h3><p>Pick your drinks by the can, by the carton or at wholesale prices for shops.</p></li>
          <li class="step"><span class="num">2</span><h3>Send on WhatsApp</h3><p>Add your delivery details. Your order summary opens in WhatsApp, ready to send.</p></li>
          <li class="step"><span class="num">3</span><h3>We confirm &amp; deliver</h3><p>We confirm stock and payment (bank transfer or DuitNow), then deliver or get it ready for pickup.</p></li>
        </ol>
      </div>
    </section>`;

  const canRow = (slugs) => slugs.map((s) => { const p = prod(s); return p ? `<img src="${p.image}" alt="" loading="lazy" width="341" height="640" />` : ''; }).join('');

  const wholesaleBand = () => `
    <div class="band band-red">
      <div>
        <p class="kicker" style="color:var(--yellow)">For shops &amp; distributors</p>
        <h2 class="display h2" style="margin-top:12px">Wholesale prices by the carton.</h2>
        <ul class="ticks">
          <li>${icon('check')} Wholesale carton prices from ${plural(SHOP().wholesaleMin || 10, 'carton')} per drink</li>
          <li>${icon('check')} Five brands across energy, honey and isotonic from one supplier</li>
          <li>${icon('check')} JAKIM Halal on every drink. Distributor and export enquiries welcome</li>
        </ul>
        <div class="hero-ctas">
          <a href="/products" class="btn btn-yellow">Order wholesale</a>
          <a href="/partners" class="btn btn-line">Become a distributor</a>
        </div>
      </div>
      <div class="band-cans" aria-hidden="true">${canRow(['big-bee-honey', 'tiger-power-315', 'spoti-vitamin-c-orange'])}</div>
    </div>`;

  const qualityCards = () => `
    <div class="quality">
      <div class="q-card"><span class="q-ico"><img src="images/halal-malaysia.webp" alt="" loading="lazy" /></span><h3>JAKIM Halal</h3><p>Every drink is made in our JAKIM Halal certified facility (MS 1500).</p></div>
      <div class="q-card"><span class="q-ico"><img src="images/healthier-choice-malaysia.webp" alt="" loading="lazy" /></span><h3>Healthier Choice</h3><p>${S.products.filter((p) => p.healthierChoice).length} drinks carry the Healthier Choice logo from the Ministry of Health Malaysia.</p></div>
      <div class="q-card"><span class="q-ico">${icon('shield')}</span><h3>GMP &amp; HACCP</h3><p>Made to Good Manufacturing Practice and HACCP food safety standards.</p></div>
      <div class="q-card"><span class="q-ico">${icon('trophy')}</span><h3>Award winning</h3><p>${esc(S.awards[0].title)}: ${esc(S.awards[0].text)}</p></div>
    </div>`;

  const postCard = (p) => {
    const src = p.image || 'images/klcc-night.webp';
    return `
    <article class="post-card">
      <div class="pc-img ${p.contain ? 'contain' : ''}"><img src="${esc(smUpload(src))}" alt="" loading="lazy" /><span class="tag tag-ink">${typeLabel(p)}</span></div>
      <div class="pc-body">
        <div class="meta"><span>${icon('calendar')} ${fmtRange(p)}</span>${p.location ? `<span>${icon('pin')} ${esc(p.location)}</span>` : ''}</div>
        <h3><a href="/events/${esc(p.slug)}">${esc(p.title)}</a></h3>
        ${p.excerpt ? `<p>${esc(p.excerpt)}</p>` : ''}
      </div>
    </article>`;
  };

  const faqList = (list) => `<div class="faq">${list.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>`;

  const ctaBand = () => `
    <section class="section-sm">
      <div class="wrap">
        <div class="band band-yellow">
          <div>
            <h2 class="display h2">Thirsty? Order now.</h2>
            <p class="lead" style="margin-top:12px">Add your drinks to the cart and send the order on WhatsApp. Delivery in the Klang Valley, courier across Malaysia, or pickup in Seri Kembangan.</p>
            <div class="hero-ctas"><a href="/products" class="btn btn-ink">Shop drinks</a><a href="/contact" class="btn btn-line">Contact us</a></div>
          </div>
          <div class="band-cans" aria-hidden="true">${canRow(['big-power-coffee', 'big-power', 'all-wiins'])}</div>
        </div>
      </div>
    </section>`;

  // ---------- Pages ----------
  function home() {
    const best = ['big-power', 'tiger-power-315', 'all-wiins', 'big-bee-honey', 'spoti-vitamin-c-orange', 'big-power-coffee', 'big-bee-pineapple', 'spoti-isotonic'].map(prod).filter(Boolean);
    const posts = allPosts().slice(0, 3);
    return `
    <section class="hero">
      <div class="wrap">
        <div class="hero-copy">
          <p class="kicker" style="color:var(--yellow)">Proudly Malaysian since ${C.founded}</p>
          <h1 class="display h1" style="margin-top:14px">Energy<br>for <em>all.</em></h1>
          <p class="lead">Energy, honey and isotonic drinks from Big Power, Tiger Power, All Wiins, Big Bee and Spoti Boost. Fill your cart, send the order on WhatsApp, and we deliver.</p>
          <div class="hero-ctas">
            <a href="/products" class="btn btn-yellow">${icon('bag')} Shop drinks</a>
            <a href="/partners" class="btn btn-line">Wholesale prices</a>
          </div>
        </div>
        <div class="hero-cans">
          <span class="hero-disc" aria-hidden="true"></span>
          <img src="images/splash/tiger-power-315.webp" alt="Tiger Power energy drink can" width="351" height="660" />
          <img src="images/splash/big-power.webp" alt="Big Power energy drink can" width="351" height="660" fetchpriority="high" />
          <img src="images/splash/big-bee-honey.webp" alt="Big Bee sparkling honey drink can" width="351" height="660" />
          <span class="hero-badge" aria-hidden="true">JAKIM<b>Halal</b>certified</span>
        </div>
      </div>
    </section>
    <section class="trust" aria-label="Why buy from us">
      <div class="wrap"><ul>
        <li>${icon('shield')} JAKIM Halal on every drink</li>
        <li>${icon('truck')} Klang Valley delivery &amp; courier nationwide</li>
        <li>${icon('store')} Wholesale prices for shops</li>
        <li>${icon('whatsapp')} Order easily on WhatsApp</li>
      </ul></div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="head-row">
          <div><p class="kicker" style="color:var(--red)">Best sellers</p><h2 class="display h2" style="margin-top:12px">Grab a can.</h2></div>
          <a href="/products" class="link-arrow">Shop all ${S.products.length} drinks ${icon('arrow')}</a>
        </div>
        <div class="grid-products">${best.map(productCard).join('')}</div>
      </div>
    </section>

    <section class="section bg-cream">
      <div class="wrap">
        <div class="head-row"><div><p class="kicker" style="color:var(--red)">Shop by range</p><h2 class="display h2" style="margin-top:12px">What's your drink?</h2></div></div>
        ${rangeTiles()}
      </div>
    </section>

    <section class="section" id="brands">
      <div class="wrap">
        <div class="head-row">
          <div><p class="kicker" style="color:var(--red)">Our brands</p><h2 class="display h2" style="margin-top:12px">Five brands. One maker.</h2></div>
          <p class="lead muted">Made by ${esc(C.name)} in Seri Kembangan, Selangor, and sold across Malaysia and in ${S.countries.length - 1} export markets.</p>
        </div>
        ${brandCards()}
      </div>
    </section>

    ${howToOrder()}

    <section class="section"><div class="wrap">${wholesaleBand()}</div></section>

    <section class="section bg-cream">
      <div class="wrap">
        <div class="head-row"><div><p class="kicker" style="color:var(--red)">Quality</p><h2 class="display h2" style="margin-top:12px">Made right, in Malaysia.</h2></div>
        <a href="/about" class="link-arrow">Our story ${icon('arrow')}</a></div>
        ${qualityCards()}
      </div>
    </section>

    ${posts.length ? `
    <section class="section">
      <div class="wrap">
        <div class="head-row"><div><p class="kicker" style="color:var(--red)">Events &amp; news</p><h2 class="display h2" style="margin-top:12px">Where we've been.</h2></div>
        <a href="/events" class="link-arrow">All events ${icon('arrow')}</a></div>
        <div class="posts">${posts.map(postCard).join('')}</div>
      </div>
    </section>` : ''}`;
  }

  function shopPage(filter) {
    const c = filter ? cat(filter) : null;
    if (filter && !c) return null;
    const list = c ? S.products.filter((p) => p.category === c.id) : S.products;
    const chip = (href, label, on) => `<a href="${href}" class="chip ${on ? 'is-on' : ''}" ${on ? 'aria-current="page"' : ''}>${label}</a>`;
    return `
    ${pageHead({
      crumbs: c ? [['Home', '/'], ['Shop', '/products'], [c.name, '']] : [['Home', '/'], ['Shop', '']],
      kicker: 'Shop', title: c ? esc(c.name) : 'All drinks',
      lead: c ? esc(c.blurb) : 'Energy, honey, isotonic and vitamin drinks, all JAKIM Halal. Buy by the can, by the carton, or at wholesale prices for your shop.',
    })}
    <section class="section-sm" style="padding-top:28px">
      <div class="wrap">
        <div class="shop-bar">
          <div class="chips">
            ${chip('/products', `All (${S.products.length})`, !c)}
            ${S.categories.map((x) => chip(`/products/${x.id}`, `${esc(x.name.replace(' Drinks', ''))} (${S.products.filter((p) => p.category === x.id).length})`, c && c.id === x.id)).join('')}
          </div>
          <label class="search"><span class="sr-only">Search drinks</span>${icon('search')}<input id="shop-search" type="search" placeholder="Search drinks or flavours" autocomplete="off" /></label>
        </div>
        <div class="chips" style="margin-bottom:22px">
          ${S.brands.map((b) => `<a href="/products/brand/${b.id}" class="chip"><img src="${b.logo}" alt="" loading="lazy" />${esc(b.name)}</a>`).join('')}
        </div>
        <p class="shop-count" id="shop-count">${plural(list.length, 'drink')}</p>
        <div class="grid-products" id="shop-grid">${list.map(productCard).join('')}</div>
        <div class="empty" id="shop-empty" hidden>
          <h2 class="display h3">No drinks found</h2>
          <p class="muted" style="margin-top:8px">Try another flavour or brand name.</p>
          <button type="button" class="btn btn-ink btn-sm" style="margin-top:16px" data-clear-search>Clear search</button>
        </div>
      </div>
    </section>
    ${howToOrder()}
    <section class="section"><div class="wrap">${wholesaleBand()}</div></section>`;
  }

  function brandPage(id) {
    const b = brand(id);
    if (!b) return null;
    const st = bstyle(id);
    const list = S.products.filter((p) => p.brand === id);
    const light = st.text === '#ffffff';
    return `
    <section class="page-head brand-head" style="background:${st.bg};color:${st.text}">
      <div class="wrap two-col">
        <div>
          ${crumbs([['Home', '/'], ['Shop', '/products'], [b.name, '']])}
          <img class="brand-logo" src="${b.logo}" alt="${esc(b.name)} logo" />
          <h1 class="display h1" style="margin-top:16px">${esc(b.name)}</h1>
          <p class="lead" style="margin-top:14px;max-width:520px">${esc(b.blurb)}</p>
          <div class="hero-ctas"><a href="#brand-drinks" class="btn ${light ? 'btn-white' : 'btn-ink'}">Shop ${plural(list.length, 'drink')}</a></div>
        </div>
        <div class="fan" aria-hidden="true">${list.slice(0, 3).map((p) => `<img src="${p.image}" alt="" width="341" height="640" />`).join('')}</div>
      </div>
    </section>
    <section class="section" id="brand-drinks">
      <div class="wrap">
        <div class="head-row"><h2 class="display h2">${esc(b.name)} drinks</h2><span class="muted" style="font-weight:700">${plural(list.length, 'drink')}</span></div>
        <div class="grid-products">${list.map(productCard).join('')}</div>
        <h3 class="display h3" style="margin-top:56px">More brands</h3>
        <div class="chips" style="margin-top:14px">${S.brands.filter((x) => x.id !== id).map((x) => `<a href="/products/brand/${x.id}" class="chip"><img src="${x.logo}" alt="" loading="lazy" />${esc(x.name)}</a>`).join('')}<a href="/products" class="chip">All drinks</a></div>
      </div>
    </section>
    <section class="section bg-cream"><div class="wrap">${qualityCards()}</div></section>
    <section class="section"><div class="wrap">${wholesaleBand()}</div></section>`;
  }

  function product(slug) {
    const p = prod(slug);
    if (!p) return null;
    const b = brand(p.brand);
    const c = cat(p.category);
    const item = shopItem(p.slug);
    const packs = item ? item.packs : [];
    const buyable = canBuy(p.slug);
    const first = packs.find((k) => !k.wholesale) || packs[0];
    const more = S.products.filter((x) => x.slug !== p.slug && x.brand === p.brand).concat(S.products.filter((x) => x.brand !== p.brand && x.category === p.category)).slice(0, 4);
    const askText = `Hi, I'd like to order ${productTitle(p)}.`;
    return `
    <div class="wrap">
      <div class="pd">
        <div>
          <div style="margin-bottom:14px">${crumbs([['Shop', '/products'], [b.name, `/products/brand/${b.id}`], [p.name, '']])}</div>
          <div class="pd-media" style="--tint:${tint(p)}"><img src="${p.image}" alt="${esc(productTitle(p))} can" width="341" height="640" fetchpriority="high" /></div>
        </div>
        <div>
          <a href="/products/brand/${b.id}" class="pd-brand"><img src="${b.logo}" alt="" />${esc(b.name)}</a>
          <h1 class="display">${esc(p.name)}</h1>
          <div class="pd-facts">
            <span class="tag tag-ink">${esc(p.volume)} can</span>
            <span class="tag">${esc(c ? c.name : p.type)}</span>
            ${p.halal ? '<span class="tag tag-green">JAKIM Halal</span>' : ''}
            ${p.healthierChoice ? '<span class="tag tag-green">Healthier Choice</span>' : ''}
          </div>
          <p class="desc">${esc(p.description)}</p>

          <div class="pd-buy" id="buy" data-slug="${p.slug}">
            ${buyable ? `
            <h2>Choose a pack</h2>
            <div class="packs" role="radiogroup" aria-label="Pack">
              ${packs.map((k) => `
                <label class="pack">
                  <input type="radio" name="pack" value="${k.id}" data-min="${k.min}" ${first && k.id === first.id ? 'checked' : ''} />
                  <span class="dot"></span>
                  <span class="p-main"><span class="p-label">${esc(k.label)}</span><span class="p-sub">${k.wholesale ? `For shops · minimum ${k.min} cartons` : k.units === 1 ? 'Mix and match with other drinks' : 'Best value for home &amp; office'}</span></span>
                  <span class="p-price">${k.price === null ? 'Quote' : rm(k.price)}${unitNote(k) ? `<small>${unitNote(k)}</small>` : ''}</span>
                </label>`).join('')}
            </div>
            <div class="buy-row">
              <div class="qty" data-qty><button type="button" data-step="-1" aria-label="Fewer">−</button><input type="number" inputmode="numeric" min="1" max="9999" value="1" aria-label="Quantity" /><button type="button" data-step="1" aria-label="More">+</button></div>
              <button type="button" class="btn btn-ink" data-add-pd>${icon('bag')} Add to cart</button>
            </div>
            <button type="button" class="btn btn-wa btn-block" style="margin-top:10px" data-buy-now>${icon('whatsapp')} Buy now on WhatsApp</button>
            <p class="pd-small">${icon('truck')} Delivery in the Klang Valley, courier across Malaysia, or self-pickup in Seri Kembangan.</p>` : `
            <div class="notice ${item ? 'notice-red' : ''}">${icon('info')}<span>${item ? `${esc(p.name)} is sold out at the moment.` : `${esc(p.name)} is not in our online shop yet.`} Message us and we'll help you get it.</span></div>
            <div class="buy-row">${waLink(askText) ? `<a href="${waLink(askText)}" target="_blank" rel="noopener" class="btn btn-wa">${icon('whatsapp')} Ask on WhatsApp</a>` : ''}<a href="/contact?product=${encodeURIComponent(p.name)}" class="btn btn-line">Send an enquiry</a></div>`}
          </div>
        </div>
      </div>
    </div>
    ${buyable ? `<div class="sticky-buy" id="sticky-buy"><span class="sb-name">${esc(p.name)}<small>${first ? `${esc(first.label)}${first.price !== null ? ` · ${rm(first.price)}` : ''}` : ''}</small></span><button type="button" class="btn btn-ink btn-sm" data-add-pd>${icon('bag')} Add to cart</button></div>` : ''}

    <section class="section bg-cream">
      <div class="wrap two-col" style="align-items:start">
        <div>
          <p class="kicker" style="color:var(--red)">Good to know</p>
          <h2 class="display h2" style="margin-top:12px">${esc(productTitle(p))}</h2>
          <div class="stat-row" style="margin-top:24px;grid-template-columns:repeat(2,1fr)">
            <div class="stat"><b>${esc(p.volume)}</b><span>Can size</span></div>
            <div class="stat"><b>${p.halal ? 'Halal' : '—'}</b><span>JAKIM certified</span></div>
          </div>
        </div>
        <div>${faqList(productFaqs(p))}</div>
      </div>
    </section>

    ${more.length ? `
    <section class="section">
      <div class="wrap">
        <div class="head-row"><h2 class="display h2">You might also like</h2><a href="/products/brand/${b.id}" class="link-arrow">All ${esc(b.name)} ${icon('arrow')}</a></div>
        <div class="grid-products">${more.map(productCard).join('')}</div>
      </div>
    </section>` : ''}`;
  }

  // The cart lives in the browser, so the server sends an empty shell that the browser fills in.
  function checkout() {
    return `
    ${pageHead({ tone: 'cream', crumbs: [['Home', '/'], ['Shop', '/products'], ['Checkout', '']], title: 'Checkout', lead: 'Check your order, add your details, then send it to us on WhatsApp.' })}
    <div class="wrap"><div id="checkout-root" class="co"><p class="muted">Loading your cart…</p></div></div>
    <noscript><div class="wrap"><p class="notice">Please turn on JavaScript to order online, or call us on ${esc(C.phone)}.</p></div></noscript>`;
  }

  function about() {
    const years = new Date().getFullYear() - C.founded;
    return `
    ${pageHead({ tone: 'ink', crumbs: [['Home', '/'], ['About us', '']], kicker: 'About us', title: 'Proudly Malaysian since ' + C.founded + '.', lead: `${esc(C.name)} makes energy, honey, isotonic and vitamin drinks in Seri Kembangan, Selangor, for shelves across Malaysia and ${S.countries.length - 1} export markets.` })}
    <section class="section">
      <div class="wrap">
        <div class="stat-row">
          <div class="stat"><b>${C.founded}</b><span>Founded in Seri Kembangan</span></div>
          <div class="stat"><b>${S.brands.length}</b><span>Brands</span></div>
          <div class="stat"><b>${S.products.length}</b><span>Drinks in the range</span></div>
          <div class="stat"><b>${S.countries.length - 1}</b><span>Export markets</span></div>
        </div>
        <div class="vm" style="margin-top:20px">
          <div class="bg-yellow"><p class="kicker">Our vision</p><p>${esc(C.vision)}</p></div>
          <div style="background:var(--red);color:#fff"><p class="kicker">Our mission</p><p>${esc(C.mission)}</p></div>
        </div>
      </div>
    </section>
    <section class="section dark">
      <div class="wrap">
        <div class="head-row"><div><p class="kicker" style="color:var(--yellow)">Our story</p><h2 class="display h2" style="margin-top:12px">${years} years of energy.</h2></div></div>
        <ol class="timeline">${S.timeline.map((t, i) => `<li><span class="t-num">${String(i + 1).padStart(2, '0')}</span><p class="t-label">${esc(t.label)}</p><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></li>`).join('')}</ol>
      </div>
    </section>
    <section class="section bg-cream">
      <div class="wrap">
        <div class="head-row"><div><p class="kicker" style="color:var(--red)">Recognition</p><h2 class="display h2" style="margin-top:12px">Awards.</h2></div></div>
        <div class="quality">${S.awards.map((a) => `<div class="q-card"><span class="q-ico">${icon('trophy')}</span><h3>${esc(a.title)}</h3><p>${esc(a.text)}</p></div>`).join('')}</div>
      </div>
    </section>
    ${ctaBand()}`;
  }

  function network() {
    return `
    ${pageHead({ tone: 'ink', crumbs: [['Home', '/'], ['Global network', '']], kicker: 'Global network', title: 'Malaysian roots. Regional reach.', lead: 'Our drinks are stocked by retail chains and distributors across Malaysia and exported through regional partners.' })}
    <section class="section">
      <div class="wrap">
        <div class="stat-row" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">${S.domestic.map((d) => `<div class="stat"><b>${esc(d.value)}</b><span>${esc(d.label)}</span></div>`).join('')}</div>
      </div>
    </section>
    <section class="section dark">
      <div class="wrap two-col">
        <div>
          <p class="kicker" style="color:var(--yellow)">Where we export</p>
          <h2 class="display h2" style="margin-top:12px">${S.countries.length} countries.</h2>
          <p class="lead muted" style="margin-top:14px">From our headquarters in Selangor to customers across Southeast Asia, South Asia, China, the Middle East and Africa.</p>
          <div class="pills" style="margin-top:22px">${S.countries.map((c) => `<span class="pill ${c === 'Malaysia' ? 'on' : ''}">${esc(c)}</span>`).join('')}</div>
          <div class="hero-ctas"><a href="/partners" class="btn btn-yellow">Become a partner</a></div>
        </div>
        <img class="rounded-img" src="images/export-map.webp" alt="Map of Asia Big Power export markets from Malaysia" width="1400" height="655" loading="lazy" />
      </div>
    </section>
    ${ctaBand()}`;
  }

  function gallery() {
    return `
    ${pageHead({ tone: 'cream', crumbs: [['Home', '/'], ['Gallery', '']], kicker: 'Gallery', title: 'Behind every can.', lead: 'The people, places and drinks of Asia Big Power.' })}
    <section class="section">
      <div class="wrap">
        <div class="gallery">${S.gallery.map((g) => `<figure class="${g.contain ? 'contain' : ''}"><img src="${g.image}" alt="${esc(g.title)}" loading="lazy" /><figcaption><b>${esc(g.title)}</b>${esc(g.text)}</figcaption></figure>`).join('')}</div>
        <h2 class="display h2" style="margin:64px 0 24px">The range</h2>
        <div class="grid-products">${S.products.map(productCard).join('')}</div>
      </div>
    </section>`;
  }

  function eventsPage(activeType) {
    const all = allPosts();
    const types = Object.keys(POST_TYPES).filter((t) => all.some((p) => (p.type || 'blog') === t));
    const list = activeType ? all.filter((p) => (p.type || 'blog') === activeType) : all;
    const lead = list[0]; const rest = list.slice(1);
    const chip = (t, label) => { const on = (t || '') === (activeType || ''); return `<a href="/events${t ? `?type=${t}` : ''}" class="chip ${on ? 'is-on' : ''}" ${on ? 'aria-current="page"' : ''}>${label}</a>`; };
    return `
    ${pageHead({ tone: 'cream', crumbs: [['Home', '/'], ['Events & news', '']], kicker: 'Events & news', title: 'Where we’ve been.', lead: 'Trade shows we exhibit at, community events we support, and news from the Asia Big Power team.' })}
    <section class="section" style="padding-top:32px">
      <div class="wrap">
        <div class="head-row" style="margin-bottom:22px"><nav class="chips" aria-label="Filter posts">${chip('', 'All')}${types.map((t) => chip(t, POST_TYPES[t] + (t === 'blog' ? '' : 's'))).join('')}</nav><span class="muted" style="font-weight:700">${plural(list.length, 'post')}</span></div>
        ${lead ? `
        <article class="post-lead">
          <div class="pc-img"><img src="${esc(smUpload(lead.image || 'images/klcc-night.webp'))}" alt="" loading="lazy" /></div>
          <div class="pc-body">
            <span class="tag tag-ink" style="align-self:flex-start">${typeLabel(lead)}</span>
            <div class="meta"><span>${icon('calendar')} ${fmtRange(lead)}</span>${lead.location ? `<span>${icon('pin')} ${esc(lead.location)}</span>` : ''}</div>
            <h2><a href="/events/${esc(lead.slug)}">${esc(lead.title)}</a></h2>
            ${lead.excerpt ? `<p class="muted">${esc(lead.excerpt)}</p>` : ''}
          </div>
        </article>` : '<div class="empty"><p>Nothing here yet. Check back soon.</p></div>'}
        ${rest.length ? `<div class="posts">${rest.map(postCard).join('')}</div>` : ''}
      </div>
    </section>`;
  }

  function post(slug) {
    const all = allPosts();
    const p = all.find((x) => x.slug === slug);
    if (!p) return null;
    const related = all.filter((x) => x.slug !== p.slug).slice(0, 3);
    const imgSrc = p.image || 'images/klcc-night.webp';
    const isEvent = p.type === 'event' || p.type === 'exhibition';
    const details = [['Date', fmtRange(p)], ['Venue', p.venue || p.location], ['Booth', p.booth]].filter((d) => d[1]);
    return `
    ${pageHead({
      tone: 'ink', crumbs: [['Home', '/'], ['Events & news', '/events'], [p.title, '']], title: esc(p.title), lead: p.excerpt ? esc(p.excerpt) : '',
      extra: `<div class="meta" style="margin-top:18px;color:#c6cbe0"><span class="tag" style="background:var(--yellow)">${typeLabel(p)}</span><span>${icon('calendar')} ${fmtRange(p)}</span>${p.location ? `<span>${icon('pin')} ${esc(p.location)}</span>` : ''}</div>`,
    })}
    <section class="section" style="padding-top:40px">
      <div class="wrap">
        <div class="article-hero ${p.contain ? 'contain' : ''}"><img src="${esc(imgSrc)}" ${!p.contain && smUpload(imgSrc) !== imgSrc ? `srcset="${esc(smUpload(imgSrc))} 960w, ${esc(imgSrc)} 2000w" sizes="(max-width: 960px) 100vw, 1200px"` : ''} alt="${esc(p.imageAlt || p.title)}" fetchpriority="high" /></div>
        <div class="article">
          ${isEvent && details.length ? `<dl class="facts-box">${details.map((d) => `<div><dt>${d[0]}</dt><dd>${esc(d[1])}</dd></div>`).join('')}</dl>` : ''}
          ${p.partner || p.partnerLogo ? `<div class="notice" style="background:#fff;border:2px solid var(--line);align-items:center"><span style="font-weight:800">In partnership with</span>${p.partnerLogo ? `<img src="${esc(p.partnerLogo)}" alt="${esc(p.partner || 'Event partner')}" style="height:48px;width:auto" loading="lazy" />` : `<b>${esc(p.partner)}</b>`}</div>` : ''}
          ${renderBody(p.body)}
          ${p.gallery && p.gallery.length ? `<h2>Photos</h2><div class="photo-grid">${p.gallery.map((g, i) => { const src = typeof g === 'string' ? g : g.src; const cap = typeof g === 'string' ? '' : g.caption || ''; return `<a href="${esc(src)}" target="_blank" rel="noopener"><img src="${esc(smUpload(src))}" alt="${esc(cap || `${p.title}, photo ${i + 1}`)}" loading="lazy" /></a>`; }).join('')}</div>` : ''}
          ${isEvent ? `<div class="band band-yellow" style="padding:24px"><div><p style="font-weight:800;font-size:18px">Met us at ${esc(p.venue || 'the event')}? Let's talk business.</p><div class="hero-ctas" style="margin-top:14px"><a href="/partners" class="btn btn-ink btn-sm">Partner enquiry</a><a href="/products" class="btn btn-line btn-sm">Shop drinks</a></div></div></div>` : ''}
        </div>
      </div>
    </section>
    ${related.length ? `<section class="section bg-cream"><div class="wrap"><h2 class="display h2" style="margin-bottom:24px">More news</h2><div class="posts">${related.map(postCard).join('')}</div></div></section>` : ''}`;
  }

  function partners() {
    const T = S.trade;
    const exportMarkets = S.countries.filter((c) => c !== 'Malaysia');
    const onReq = '<span class="muted">On request</span>';
    const steps = [
      ['Send an enquiry', 'Tell us your company, market and the brands you want to carry.'],
      ['Get pricing', 'Our sales team replies with a price list, pack details and certificates.'],
      ['Agree terms', 'We confirm volume, labelling and delivery or shipping terms.'],
      ['First order', 'Production is scheduled and stock is delivered or shipped to you.'],
    ];
    return `
    <section class="page-head tone-red">
      <div class="wrap two-col">
        <div>
          ${crumbs([['Home', '/'], ['Wholesale & export', '']])}
          <p class="kicker" style="margin-top:14px;color:var(--yellow)">Wholesale, distributors &amp; export</p>
          <h1 class="display h2" style="margin-top:12px">Stock Malaysia's favourite cans.</h1>
          <p class="lead" style="margin-top:14px">Shops can order wholesale cartons online. Distributors and importers in ${exportMarkets.length} export markets work with our sales team in Seri Kembangan.</p>
          <div class="hero-ctas"><a href="/products" class="btn btn-yellow">${icon('bag')} Order wholesale online</a><a href="#partner-enquiry" class="btn btn-line">Distributor enquiry</a></div>
        </div>
        <div class="fan" aria-hidden="true">${canRow(['tiger-power-315', 'big-power', 'big-bee-honey'])}</div>
      </div>
    </section>
    <section class="section">
      <div class="wrap">
        <div class="stat-row">
          <div class="stat"><b>${C.founded}</b><span>Making drinks in Seri Kembangan since</span></div>
          <div class="stat"><b>${S.brands.length}</b><span>Brands, ${S.products.length} drinks</span></div>
          <div class="stat"><b>${exportMarkets.length}</b><span>Export markets</span></div>
          <div class="stat"><b>Halal</b><span>JAKIM MS 1500, GMP &amp; HACCP</span></div>
        </div>
        <div class="two-col" style="margin-top:20px;align-items:stretch">
          <div class="card" style="margin:0">
            <p class="kicker" style="color:var(--red)">Shops in Malaysia</p>
            <h2 class="display h3" style="margin-top:10px">Wholesale online</h2>
            <p class="muted" style="margin-top:10px">Sundry shops, mamak stalls, gyms and mini-marts can order at wholesale carton prices straight from our shop. Choose "Wholesale carton" on any drink.</p>
            <ul class="ticks light-ticks"><li>${icon('check')} From ${plural(SHOP().wholesaleMin || 10, 'carton')} per drink</li><li>${icon('check')} Order on WhatsApp, pay by bank transfer or DuitNow</li><li>${icon('check')} Delivery in the Klang Valley or courier nationwide</li></ul>
            <a href="/products" class="btn btn-ink" style="margin-top:20px">Shop wholesale</a>
          </div>
          <div class="card card-dark" style="margin:0">
            <p class="kicker" style="color:var(--yellow)">Distributors &amp; importers</p>
            <h2 class="display h3" style="margin-top:10px">Carry our brands</h2>
            <p class="muted" style="margin-top:10px">We work with distributors across Malaysia and importers who want Halal-certified Malaysian drinks for their region.</p>
            <div class="pills" style="margin-top:16px">${exportMarkets.map((c) => `<span class="pill">${esc(c)}</span>`).join('')}</div>
            <a href="#partner-enquiry" class="btn btn-yellow" style="margin-top:20px">Send an enquiry</a>
          </div>
        </div>
      </div>
    </section>
    <section class="section bg-cream">
      <div class="wrap">
        <div class="head-row"><div><h2 class="display h2">The range for trade</h2><p class="lead muted">${S.products.length} drinks in ${S.brands.length} brands. Pack and shelf-life details come with every price list.</p></div><p style="font-weight:700">Distributor minimum order: ${T.moq ? esc(T.moq) : 'on request'}</p></div>
        <div class="table-wrap"><table class="trade">
          <thead><tr><th>Drink</th><th>Brand</th><th>Can size</th><th>Carton</th><th>Shelf life</th><th>Marks</th></tr></thead>
          <tbody>${S.products.map((p) => `<tr>
            <td><a href="/product/${p.slug}"><img src="${p.image}" alt="" loading="lazy" width="341" height="640" />${esc(p.name)}</a></td>
            <td data-l="Brand">${esc(brand(p.brand).name)}</td><td data-l="Can size">${esc(p.volume)}</td>
            <td data-l="Carton">${p.carton || T.cartonDefault ? esc(p.carton || T.cartonDefault) : onReq}</td>
            <td data-l="Shelf life">${p.shelfLife || T.shelfLifeDefault ? esc(p.shelfLife || T.shelfLifeDefault) : onReq}</td>
            <td data-l="Marks">${[p.halal ? 'Halal' : '', p.healthierChoice ? 'Healthier Choice' : ''].filter(Boolean).join(' · ') || '—'}</td></tr>`).join('')}</tbody>
        </table></div>
      </div>
    </section>
    <section class="section">
      <div class="wrap two-col" style="align-items:start">
        <div>
          <h2 class="display h2">Certificates</h2>
          <p class="muted" style="margin-top:10px">Copies are sent with every price list. Tick "Certificates" in the form.</p>
          <div class="contact-list" style="margin-top:22px">${T.certificates.map((c) => `<div class="contact-item"><span class="ci-ico">${c.logo ? `<img src="${c.logo}" alt="" style="width:36px;height:36px;object-fit:contain" />` : icon('check')}</span><div><b>${esc(c.name)}</b><span class="muted">${esc(c.detail)}</span>${c.pdf ? ` · <a href="${c.pdf}">Download PDF</a>` : ''}</div></div>`).join('')}</div>
        </div>
        <div>
          <h2 class="display h2">How it works</h2>
          <ol class="contact-list" style="margin-top:22px">${steps.map((s, i) => `<li class="contact-item"><span class="ci-ico" style="font-weight:900;font-size:20px">${i + 1}</span><div><b>${s[0]}</b><span class="muted">${s[1]}</span></div></li>`).join('')}</ol>
        </div>
      </div>
    </section>
    <section id="partner-enquiry" class="section dark">
      <div class="wrap" style="max-width:860px">
        <h2 class="display h2">Distributor enquiry</h2>
        <p class="lead muted" style="margin-top:10px">Our sales team replies by email or WhatsApp.</p>
        <div class="form-card" style="margin-top:26px">
          <form data-form="partner" class="fields fields-2">
            <div class="field"><label for="pf-company">Company name</label><input id="pf-company" name="company" required autocomplete="organization" class="input" /></div>
            <div class="field"><label for="pf-name">Your name</label><input id="pf-name" name="name" required autocomplete="name" class="input" /></div>
            <div class="field"><label for="pf-email">Email</label><input id="pf-email" name="email" type="email" required autocomplete="email" class="input" /></div>
            <div class="field"><label for="pf-phone">Phone or WhatsApp</label><input id="pf-phone" name="phone" type="tel" autocomplete="tel" class="input" /></div>
            <div class="field"><label for="pf-country">Country</label><input id="pf-country" name="country" required autocomplete="country-name" value="Malaysia" class="input" /></div>
            <div class="field"><label for="pf-business">Business type</label><select id="pf-business" name="business" class="input"><option>Distributor</option><option>Wholesaler</option><option>Importer</option><option>Retail chain</option><option>Other</option></select></div>
            <fieldset class="field span-2" style="border:0;padding:0;margin:0"><legend class="label">Brands you are interested in</legend><div class="check-chips">${S.brands.map((b) => `<label class="check-chip"><input type="checkbox" name="brands" value="${esc(b.name)}" /><span>${esc(b.name)}</span></label>`).join('')}</div></fieldset>
            <fieldset class="field span-2" style="border:0;padding:0;margin:0"><legend class="label">Please send me</legend><div class="check-chips">${['Price list', 'Certificates', 'Samples'].map((x) => `<label class="check-chip"><input type="checkbox" name="wants" value="${x}" ${x === 'Price list' ? 'checked' : ''} /><span>${x}</span></label>`).join('')}</div></fieldset>
            <div class="field span-2"><label for="pf-volume">Expected monthly volume <span class="opt">(optional)</span></label><input id="pf-volume" name="volume" placeholder="e.g. 500 cartons or 1 container" class="input" /></div>
            <div class="field span-2"><label for="pf-msg">Message <span class="opt">(optional)</span></label><textarea id="pf-msg" name="message" rows="4" class="input" placeholder="Where you sell, brands you carry, delivery location"></textarea></div>
            <div class="span-2"><button type="submit" class="btn btn-red">Send enquiry</button><p class="form-feedback" hidden></p></div>
          </form>
        </div>
      </div>
    </section>`;
  }

  function contact(params) {
    const pre = params.get('product') || '';
    const wa = waLink('Hi Asia Big Power, ');
    return `
    ${pageHead({ crumbs: [['Home', '/'], ['Contact', '']], kicker: 'Contact us', title: "Let's talk.", lead: 'Questions about an order, wholesale prices or becoming a distributor? We are happy to help.' })}
    <section class="section">
      <div class="wrap two-col" style="align-items:start">
        <div>
          <div class="contact-list">
            ${wa ? `<a href="${wa}" target="_blank" rel="noopener" class="contact-item"><span class="ci-ico" style="background:var(--wa);color:#fff">${icon('whatsapp')}</span><div><b>WhatsApp</b><span class="muted">Fastest for orders and questions</span></div></a>` : ''}
            <div class="contact-item"><span class="ci-ico">${icon('phone')}</span><div><b>Office line</b><a href="${C.phoneHref}">${esc(C.phone)}</a></div></div>
            <div class="contact-item"><span class="ci-ico">${icon('mail')}</span><div><b>Email</b><a href="mailto:${C.email}">${esc(C.email)}</a></div></div>
            <div class="contact-item"><span class="ci-ico">${icon('pin')}</span><div><b>Headquarters &amp; pickup</b><span>${esc(C.address)}</span></div></div>
          </div>
          <div class="map-slot" id="map-slot" style="margin-top:14px"><button type="button" data-load-map>${icon('pin')}<span>Show map</span><span class="muted" style="font-weight:600;font-size:14px">Loads Google Maps</span></button></div>
        </div>
        <div class="form-card">
          <h2 class="display h3">Send a message</h2>
          <form data-form="contact" class="fields" style="margin-top:18px">
            <div class="fields fields-2">
              <div class="field"><label for="cf-name">Name</label><input id="cf-name" name="name" autocomplete="name" required class="input" /></div>
              <div class="field"><label for="cf-phone">Phone <span class="opt">(optional)</span></label><input id="cf-phone" name="phone" type="tel" autocomplete="tel" class="input" placeholder="+60" /></div>
            </div>
            <div class="field"><label for="cf-email">Email</label><input id="cf-email" name="email" type="email" autocomplete="email" required class="input" /></div>
            <div class="field"><label for="cf-topic">Topic</label><select id="cf-topic" name="topic" class="input"><option>General enquiry</option><option>Order question</option><option>Wholesale prices</option><option>Become a distributor</option><option>Export enquiry</option></select></div>
            <div class="field"><label for="cf-msg">Message</label><textarea id="cf-msg" name="message" rows="5" required class="input">${pre ? esc(`I'd like to know more about ${pre}.`) : ''}</textarea></div>
            <div><button type="submit" class="btn btn-ink">Send message</button><p class="form-feedback" hidden></p></div>
          </form>
        </div>
      </div>
    </section>
    <section class="section bg-cream"><div class="wrap" style="max-width:860px"><h2 class="display h2" style="margin-bottom:24px">Questions</h2>${faqList(S.faqs)}</div></section>`;
  }

  function notFound() {
    return `
    ${pageHead({ title: 'Page not found', lead: 'The page you were looking for has moved or no longer exists.' })}
    <section class="section"><div class="wrap chips"><a href="/" class="btn btn-ink">Home</a><a href="/products" class="btn btn-line">Shop drinks</a><a href="/contact" class="btn btn-line">Contact us</a></div></section>`;
  }

  // ---------- Titles, FAQs and routing (also used by the server) ----------
  function productTitle(p) {
    const inName = (w) => p.name.toLowerCase().split(/\s+/).indexOf(w.toLowerCase()) >= 0;
    const extra = String(p.type || '').split(/\s+/).filter((w) => w && !inName(w));
    if (p.volume && p.name.indexOf(p.volume) < 0) extra.push(p.volume);
    return [p.name].concat(extra).join(' ');
  }
  function productFaqs(p) {
    const b = brand(p.brand);
    const c = cat(p.category);
    const list = [{ q: `What is ${productTitle(p)}?`, a: `${productTitle(p)} is a ${p.volume} canned ${(p.type || 'drink').toLowerCase()} from the ${b ? b.name : 'Big Power'} range, made by ${C.name} in Malaysia. ${p.description}` }];
    if (p.halal) list.push({ q: `Is ${p.name} Halal?`, a: `Yes. ${p.name} is made in our JAKIM Halal certified facility in Seri Kembangan, Selangor, Malaysia.` });
    if (p.healthierChoice) list.push({ q: `Does ${p.name} carry the Healthier Choice logo?`, a: `Yes. ${p.name} carries the Healthier Choice logo from the Ministry of Health Malaysia.` });
    list.push({ q: `How do I order ${p.name}?`, a: `Add ${p.name} to your cart on this page and send the order to us on WhatsApp. We deliver in the Klang Valley, send by courier across Malaysia, or you can pick up at our office in Seri Kembangan. For distributor or export orders, contact ${C.email} or ${C.phone}.` });
    if (c) list.push({ q: `What other ${c.name.toLowerCase()} does ${C.name} make?`, a: `Our ${c.name.toLowerCase()} include ${S.products.filter((x) => x.category === p.category && x.slug !== p.slug).map(productTitle).join(', ')}.` });
    return list;
  }

  const SITE_TITLE = 'Asia Big Power Sdn Bhd | Premium Malaysian Beverages';
  const PAGE_TITLES = { products: 'Shop Drinks', checkout: 'Checkout', about: 'About Us', network: 'Global Network', gallery: 'Gallery', events: 'Events & News', blog: 'Events & News', partners: 'Wholesale & Export', contact: 'Contact Us' };
  const nameOf = (x, key) => (x ? x[key] : undefined);
  function pageTitle(parts) {
    let t = PAGE_TITLES[parts[0]];
    if (parts[0] === 'product') { const p = prod(parts[1]); t = p && productTitle(p); }
    if ((parts[0] === 'events' || parts[0] === 'blog') && parts[1]) t = nameOf(S.posts.find((p) => p.slug === parts[1]), 'title');
    if (parts[0] === 'products' && parts[1] === 'brand') t = nameOf(brand(parts[2]), 'name');
    else if (parts[0] === 'products' && parts[1]) t = nameOf(cat(parts[1]), 'name');
    if (!t) return SITE_TITLE;
    return (t + ' | Asia Big Power').length <= 62 ? `${t} | Asia Big Power` : (t + ' | Big Power').length <= 62 ? `${t} | Big Power` : t;
  }

  function renderRoute(pathname, search) {
    const params = new URLSearchParams(search || '');
    const parts = pathname.split('/').filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch (e) { return s; } });
    let html = null;
    let nav = parts[0] || 'home';
    let pageKind = nav;
    switch (parts[0]) {
      case undefined: html = home(); break;
      case 'products':
        if (parts[1] === 'brand') { html = brandPage(parts[2]); nav = 'brands'; pageKind = 'brand'; } else html = shopPage(parts[1]);
        break;
      case 'product': html = product(parts[1]); nav = 'products'; break;
      case 'checkout': html = checkout(); nav = 'products'; break;
      case 'about': html = about(); break;
      case 'network': html = network(); nav = 'about'; break;
      case 'gallery': html = gallery(); nav = 'about'; break;
      case 'events':
      case 'blog':
        html = parts[1] ? post(parts[1]) : eventsPage(POST_TYPES[params.get('type')] ? params.get('type') : '');
        nav = 'events'; pageKind = parts[1] ? 'post' : 'events';
        break;
      case 'partners': html = partners(); break;
      case 'contact': html = contact(params); break;
    }
    const found = html !== null;
    if (!found) { html = notFound(); nav = ''; pageKind = 'notfound'; }
    return { html, nav, pageKind, parts, found, title: found ? pageTitle(parts) : 'Page not found | Asia Big Power' };
  }

  // Server side: hand the page builder to server.js and stop here.
  if (SSR) { window.renderRoute = renderRoute; window.productFaqs = productFaqs; return; }

  // =====================================================================
  // Browser only from here on
  // =====================================================================
  if (location.hash.indexOf('#/') === 0) history.replaceState(null, '', location.hash.slice(1) || '/');
  const $ = (s, root) => (root || document).querySelector(s);
  const $$ = (s, root) => Array.prototype.slice.call((root || document).querySelectorAll(s));
  let currentKind = '';

  // ---------- Cart (kept in this browser) ----------
  const CART_KEY = 'abp-cart-v1';
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]'); if (!Array.isArray(cart)) cart = []; } catch (e) { cart = []; }
  const packOf = (slug, id) => packsOf(slug).find((k) => k.id === id) || null;
  function tidyCart() {
    cart = cart.filter((l) => l && prod(l.slug) && packOf(l.slug, l.pack) && canBuy(l.slug)).map((l) => ({ slug: l.slug, pack: l.pack, qty: Math.max(1, Math.min(9999, parseInt(l.qty, 10) || 1)) }));
  }
  function saveCart() {
    tidyCart();
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* private mode */ }
    const n = cart.reduce((a, l) => a + l.qty, 0);
    $$('[data-cart-count]').forEach((el) => { el.textContent = n > 99 ? '99+' : String(n); el.dataset.n = String(n); });
    const cb = $('.cart-btn'); if (cb) cb.setAttribute('aria-label', n ? `Open cart, ${plural(n, 'item')}` : 'Open cart');
    renderDrawer();
    if (currentKind === 'checkout') { const y = window.scrollY; renderCheckout(); window.scrollTo(0, y); }
  }
  function addToCart(slug, packId, qty) {
    const k = packOf(slug, packId);
    if (!k || !canBuy(slug)) return;
    let l = cart.find((x) => x.slug === slug && x.pack === packId);
    if (l) l.qty += qty; else { l = { slug, pack: packId, qty }; cart.push(l); }
    if (l.qty < k.min) l.qty = k.min;
    saveCart();
    const btn = $('.cart-btn');
    if (btn) { btn.classList.remove('cart-bump'); void btn.offsetWidth; btn.classList.add('cart-bump'); }
    toast(`Added ${prod(slug).name} · ${k.label}${qty > 1 ? ` × ${qty}` : ''}`);
  }
  function lineTotal(l) { const k = packOf(l.slug, l.pack); return k && k.price !== null ? Math.round(k.price * l.qty * 100) / 100 : null; }
  function totals(deliveryId) {
    const sh = SHOP();
    const priced = sh.showPrices && cart.every((l) => lineTotal(l) !== null);
    const subtotal = priced ? Math.round(cart.reduce((a, l) => a + lineTotal(l), 0) * 100) / 100 : null;
    const wholesale = cart.some((l) => { const k = packOf(l.slug, l.pack); return k && k.wholesale; });
    const d = sh.delivery.find((x) => x.id === deliveryId) || null;
    let fee = null;
    if (d && subtotal !== null && !wholesale) fee = d.freeOver !== null && subtotal >= d.freeOver ? 0 : d.fee;
    if (d && !d.needsAddress) fee = subtotal === null ? null : 0;
    const total = subtotal === null ? null : Math.round((subtotal + (fee || 0)) * 100) / 100;
    return { subtotal, fee, total, wholesale, d };
  }
  const minIssue = (l) => { const k = packOf(l.slug, l.pack); return k && l.qty < k.min ? `Wholesale starts at ${k.min} cartons.` : ''; };

  function lineHtml(l, i) {
    const p = prod(l.slug); const k = packOf(l.slug, l.pack); const t = lineTotal(l);
    const packs = packsOf(l.slug);
    return `
      <div class="line">
        <a href="/product/${p.slug}" class="l-img" style="--tint:${tint(p)}"><img src="${p.image}" alt="" width="341" height="640" /></a>
        <div>
          <a href="/product/${p.slug}" class="l-name">${esc(p.name)}</a>
          <select class="input l-select" data-line-pack="${i}" aria-label="Pack for ${esc(p.name)}">${packs.map((x) => `<option value="${x.id}" ${x.id === k.id ? 'selected' : ''}>${esc(x.label)}${x.price !== null ? ` · ${rm(x.price)}` : ''}</option>`).join('')}</select>
          <div class="l-ctrl">
            <div class="qty qty-sm"><button type="button" data-line-step="${i}" data-d="-1" aria-label="Fewer ${esc(p.name)}">−</button><input type="number" inputmode="numeric" min="1" value="${l.qty}" data-line-qty="${i}" aria-label="Quantity of ${esc(p.name)}" /><button type="button" data-line-step="${i}" data-d="1" aria-label="More ${esc(p.name)}">+</button></div>
            <button type="button" class="l-remove" data-line-remove="${i}">Remove</button>
          </div>
        </div>
        <div class="l-total">${t === null ? '' : rm(t)}</div>
        ${minIssue(l) ? `<p class="l-warn">${minIssue(l)}</p>` : ''}
      </div>`;
  }

  function renderDrawer() {
    const body = $('#cart-body'); const foot = $('#cart-foot');
    if (!body) return;
    if (!cart.length) {
      body.innerHTML = `<div class="drawer-empty"><img src="${prod('big-power').image}" alt="" style="width:70px" /><h3 class="display h3">Your cart is empty</h3><p class="muted" style="margin-top:8px">Add a few cans and send your order on WhatsApp.</p></div>`;
      foot.innerHTML = '<a href="/products" class="btn btn-ink btn-block" data-close-cart>Shop drinks</a>';
      return;
    }
    const t = totals('');
    body.innerHTML = cart.map(lineHtml).join('');
    foot.innerHTML = `
      ${t.subtotal !== null ? `<div class="sum-row total"><span>Subtotal</span><span>${rm(t.subtotal)}</span></div><p class="muted" style="font-size:14px">Delivery is added at checkout.</p>` : '<p class="muted" style="font-size:14px">We will send you a quote on WhatsApp.</p>'}
      <a href="/checkout" class="btn btn-ink btn-block" data-close-cart>Checkout</a>
      <button type="button" class="btn btn-line btn-block btn-sm" data-close-cart>Continue shopping</button>`;
  }

  function changeLine(i, fn) {
    const l = cart[i];
    if (!l) return;
    fn(l);
    if (l.qty < 1) cart.splice(i, 1);
    saveCart();
  }
  document.addEventListener('click', (e) => {
    const step = e.target.closest('[data-line-step]');
    if (step) { changeLine(+step.dataset.lineStep, (l) => { l.qty += +step.dataset.d; }); return; }
    const rem = e.target.closest('[data-line-remove]');
    if (rem) changeLine(+rem.dataset.lineRemove, (l) => { l.qty = 0; });
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches('[data-line-qty]')) changeLine(+t.dataset.lineQty, (l) => { l.qty = Math.min(9999, parseInt(t.value, 10) || 0); });
    if (t.matches('[data-line-pack]')) {
      const i = +t.dataset.linePack;
      changeLine(i, (l) => {
        const dup = cart.findIndex((x, j) => j !== i && x.slug === l.slug && x.pack === t.value);
        if (dup >= 0) { cart[dup].qty += l.qty; l.qty = 0; } else { l.pack = t.value; const k = packOf(l.slug, l.pack); if (k && l.qty < k.min) l.qty = k.min; }
      });
    }
  });

  // Drawer open/close
  const drawer = $('#cart'); const scrim = $('.scrim');
  let lastFocus = null;
  function openCart() {
    hideToast();
    lastFocus = document.activeElement;
    drawer.hidden = false; scrim.hidden = false;
    requestAnimationFrame(() => { drawer.classList.add('is-on'); scrim.classList.add('is-on'); });
    document.body.classList.add('no-scroll');
    setTimeout(() => { const b = $('[data-close-cart]', drawer); if (b) b.focus(); }, 60);
  }
  function closeCart() {
    if (drawer.hidden) return;
    drawer.classList.remove('is-on'); scrim.classList.remove('is-on');
    document.body.classList.remove('no-scroll');
    setTimeout(() => { drawer.hidden = true; scrim.hidden = true; }, 300);
    if (lastFocus && lastFocus.focus && document.body.contains(lastFocus)) lastFocus.focus();
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-cart]')) { e.preventDefault(); openCart(); return; }
    if (e.target.closest('[data-close-cart]')) closeCart();
  });

  // Toast
  let toastTimer = null;
  function toast(msg) {
    $('#toast-text').textContent = msg;
    $('#toast').classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 3500);
  }
  function hideToast() { $('#toast').classList.remove('is-on'); }

  // Menu (phones)
  const menu = $('#menu'); const menuBtn = $('#menu-btn');
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('no-scroll', open);
    if (open) { const b = $('[data-close-menu]', menu); if (b) b.focus(); } else menuBtn.focus();
  }
  menuBtn.addEventListener('click', () => setMenu(true));
  menu.addEventListener('click', (e) => { if (e.target.closest('[data-close-menu]') || e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeCart(); if (!menu.hidden) setMenu(false); } });

  // "Add" on product cards adds the smallest pack; the pack can be changed in the cart.
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    e.preventDefault();
    const slug = b.dataset.add;
    const k = packsOf(slug).find((x) => !x.wholesale) || packsOf(slug)[0];
    if (!k) return;
    addToCart(slug, k.id, k.min);
    b.classList.add('is-added');
    b.querySelector('span').textContent = 'Added';
    setTimeout(() => { b.classList.remove('is-added'); b.querySelector('span').textContent = 'Add'; }, 1400);
  });

  // ---------- Product page ----------
  let stickyObs = null;
  function wireProduct() {
    const box = $('#buy');
    if (!box || !$('[name=pack]', box)) return;
    const slug = box.dataset.slug;
    const qtyIn = $('[data-qty] input', box);
    const chosen = () => { const r = $('[name=pack]:checked', box); return r ? r.value : ''; };
    const minOf = () => { const r = $('[name=pack]:checked', box); return r ? +r.dataset.min : 1; };
    const clamp = (v) => Math.max(minOf(), Math.min(9999, parseInt(v, 10) || minOf()));
    const sticky = $('#sticky-buy');
    const syncSticky = () => {
      if (!sticky) return;
      const k = packOf(slug, chosen());
      $('small', sticky).textContent = k ? `${k.label}${k.price !== null ? ` · ${rm(k.price)}` : ''}${+qtyIn.value > 1 ? ` × ${qtyIn.value}` : ''}` : '';
    };
    box.addEventListener('change', (e) => {
      if (e.target.name === 'pack') { qtyIn.min = String(minOf()); qtyIn.value = String(minOf()); syncSticky(); }
      if (e.target === qtyIn) { qtyIn.value = String(clamp(qtyIn.value)); syncSticky(); }
    });
    box.addEventListener('click', (e) => {
      const s = e.target.closest('[data-step]');
      if (!s) return;
      qtyIn.value = String(clamp((parseInt(qtyIn.value, 10) || 1) + +s.dataset.step));
      syncSticky();
    });
    const add = () => addToCart(slug, chosen(), clamp(qtyIn.value));
    $$('[data-add-pd]').forEach((b) => b.addEventListener('click', add));
    const now = $('[data-buy-now]', box);
    if (now) now.addEventListener('click', () => { add(); hideToast(); go('/checkout'); });
    if (sticky && 'IntersectionObserver' in window) {
      document.body.classList.add('has-sticky-buy');
      stickyObs = new IntersectionObserver((en) => { sticky.classList.toggle('is-on', !en[0].isIntersecting && en[0].boundingClientRect.top < 0); }, { threshold: 0 });
      stickyObs.observe($('.buy-row', box));
    }
  }

  // ---------- Shop page search ----------
  function wireShop() {
    const input = $('#shop-search');
    if (!input) return;
    const cards = $$('#shop-grid .pcard');
    const run = () => {
      const q = input.value.trim().toLowerCase();
      let n = 0;
      cards.forEach((c) => { const show = !q || q.split(/\s+/).every((w) => c.dataset.search.indexOf(w) >= 0); c.hidden = !show; if (show) n++; });
      $('#shop-count').textContent = plural(n, 'drink');
      $('#shop-empty').hidden = n > 0;
    };
    input.addEventListener('input', run);
    const clear = $('[data-clear-search]');
    if (clear) clear.addEventListener('click', () => { input.value = ''; run(); input.focus(); });
  }

  // ---------- Checkout ----------
  const FORM_KEY = 'abp-checkout-v1';
  let coForm = {};
  try { coForm = JSON.parse(localStorage.getItem(FORM_KEY) || '{}') || {}; } catch (e) { coForm = {}; }
  let lastOrder = null;
  try { lastOrder = JSON.parse(sessionStorage.getItem('abp-last-order') || 'null'); } catch (e) { lastOrder = null; }
  const saveForm = () => { try { localStorage.setItem(FORM_KEY, JSON.stringify(coForm)); } catch (e) { /* ignore */ } };

  function renderCheckout() {
    const root = $('#checkout-root');
    if (!root) return;
    const sh = SHOP();
    if (lastOrder && !cart.length) { renderDone(root, lastOrder); return; }
    if (!cart.length) {
      root.innerHTML = '<div class="empty" style="grid-column:1/-1"><h2 class="display h3">Your cart is empty</h2><p class="muted" style="margin-top:8px">Add some drinks first.</p><a href="/products" class="btn btn-ink" style="margin-top:16px">Shop drinks</a></div>';
      return;
    }
    const f = coForm;
    if (!f.delivery || !sh.delivery.some((d) => d.id === f.delivery)) f.delivery = sh.delivery[0] ? sh.delivery[0].id : '';
    const t = totals(f.delivery);
    const needsAddr = t.d ? t.d.needsAddress : true;
    const covers = (d, st) => !st || !d.needsAddress || !d.states.length || d.states.indexOf(st) >= 0;
    const val = (k) => esc(f[k] || '');
    const focused = document.activeElement && document.activeElement.closest('#checkout-root') ? document.activeElement.id : '';
    root.innerHTML = `
      <form id="co-form" novalidate>
        <div class="card">
          <h2><span class="n">1</span>Your details</h2>
          <div class="fields fields-2">
            <div class="field"><label for="co-name">Full name</label><input id="co-name" name="name" class="input" autocomplete="name" required value="${val('name')}" /></div>
            <div class="field"><label for="co-phone">Phone (WhatsApp)</label><input id="co-phone" name="phone" type="tel" class="input" autocomplete="tel" required placeholder="012-345 6789" value="${val('phone')}" /></div>
            <div class="field span-2"><label for="co-business">Shop or company name <span class="opt">${t.wholesale ? '(needed for wholesale)' : '(optional)'}</span></label><input id="co-business" name="business" class="input" autocomplete="organization" ${t.wholesale ? 'required' : ''} value="${val('business')}" /></div>
          </div>
        </div>
        <div class="card">
          <h2><span class="n">2</span>Delivery or pickup</h2>
          <div class="radio-cards">
            ${sh.delivery.map((d) => {
              const fee = t.subtotal === null || (t.wholesale && d.needsAddress) ? (d.needsAddress ? 'Quoted' : 'Free') : !d.needsAddress ? 'Free' : d.freeOver !== null && t.subtotal >= d.freeOver ? 'Free' : rm(d.fee);
              const off = !covers(d, f.state);
              return `<label class="rc ${off ? 'is-off' : ''}"><input type="radio" name="delivery" value="${d.id}" ${d.id === f.delivery ? 'checked' : ''} /><span class="dot"></span><span class="rc-main"><span class="rc-title">${esc(d.label)}</span><span class="rc-sub">${esc(d.note)}${d.freeOver !== null && d.needsAddress && !t.wholesale ? ` Free over ${rm(d.freeOver)}.` : ''}${d.minOrder && !t.wholesale ? ` Minimum order ${rm(d.minOrder)}.` : ''}${off ? ` Not available in ${esc(f.state)}.` : ''}</span></span><span class="rc-fee">${fee}</span></label>`;
            }).join('')}
          </div>
          ${needsAddr ? `
          <div class="fields fields-2" style="margin-top:16px">
            <div class="field span-2"><label for="co-address">Address</label><input id="co-address" name="address" class="input" autocomplete="street-address" required placeholder="Unit, building, street" value="${val('address')}" /></div>
            <div class="field"><label for="co-postcode">Postcode</label><input id="co-postcode" name="postcode" class="input" inputmode="numeric" autocomplete="postal-code" maxlength="5" required value="${val('postcode')}" /></div>
            <div class="field"><label for="co-city">City</label><input id="co-city" name="city" class="input" autocomplete="address-level2" required value="${val('city')}" /></div>
            <div class="field span-2"><label for="co-state">State</label><select id="co-state" name="state" class="input" required><option value="">Choose a state</option>${sh.states.map((s) => `<option ${f.state === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
          </div>` : `<p class="notice" style="margin-top:16px">${icon('pin')}<span>Pickup at ${esc(C.address)}. We'll message you when your order is ready.</span></p>`}
          <div class="field" style="margin-top:16px"><label for="co-note">Note <span class="opt">(optional)</span></label><textarea id="co-note" name="note" class="input" placeholder="Preferred delivery time, landmarks, anything else">${val('note')}</textarea></div>
        </div>
        <input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0" />
      </form>
      <aside class="co-summary">
        <div class="card">
          <h2>Your order</h2>
          <div class="co-lines">${cart.map(lineHtml).join('')}</div>
          <div class="sum-box">
            ${t.subtotal !== null ? `
            <div class="sum-row"><span>Subtotal</span><span>${rm(t.subtotal)}</span></div>
            <div class="sum-row"><span>Delivery</span><span>${t.fee === null ? 'To be confirmed' : t.fee === 0 ? 'Free' : rm(t.fee)}</span></div>
            <div class="sum-row total"><span>Total</span><span>${rm(t.total)}${t.fee === null ? ' + delivery' : ''}</span></div>
            ${t.wholesale && needsAddr ? '<p class="muted" style="font-size:14px">Delivery for wholesale orders is quoted on WhatsApp.</p>' : ''}
            ${t.d && t.d.minOrder && !t.wholesale && t.subtotal < t.d.minOrder ? `<p class="notice notice-red" style="font-size:14px">${icon('info')}<span>${esc(t.d.label)} needs an order of at least ${rm(t.d.minOrder)}. Add ${rm(t.d.minOrder - t.subtotal)} more.</span></p>` : ''}` : '<p class="muted">We will reply on WhatsApp with prices and delivery.</p>'}
          </div>
          <div id="co-error" class="form-error" style="margin-top:14px" role="alert" hidden></div>
          ${sh.whatsapp ? `<button type="submit" form="co-form" class="btn btn-wa btn-block" style="margin-top:16px" id="co-submit">${icon('whatsapp')} Send order on WhatsApp</button>`
            : `<div class="notice" style="margin-top:16px">${icon('info')}<span>Online ordering opens soon. To order now, call us on <a href="${C.phoneHref}" style="text-decoration:underline">${esc(C.phone)}</a>.</span></div>`}
          <p class="pd-small">${icon('info')} ${esc(sh.orderNote || '')}</p>
        </div>
      </aside>`;
    if (focused) { const el = document.getElementById(focused); if (el) el.focus(); }
  }

  document.addEventListener('input', (e) => {
    if (!e.target.closest('#co-form') || e.target.name === 'website') return;
    coForm[e.target.name] = e.target.value;
    e.target.removeAttribute('aria-invalid');
    saveForm();
  });
  document.addEventListener('change', (e) => {
    if (!e.target.closest('#co-form')) return;
    if (e.target.name !== 'delivery' && e.target.name !== 'state') return;
    coForm[e.target.name] = e.target.value;
    // Picking a state can rule out a delivery option; switch to one that covers it.
    const sh = SHOP(); const d = sh.delivery.find((x) => x.id === coForm.delivery);
    if (e.target.name === 'state' && d && d.needsAddress && d.states.length && d.states.indexOf(coForm.state) < 0) {
      const alt = sh.delivery.find((x) => x.needsAddress && (!x.states.length || x.states.indexOf(coForm.state) >= 0));
      if (alt) coForm.delivery = alt.id;
    }
    saveForm();
    const y = window.scrollY; renderCheckout(); window.scrollTo(0, y);
  });

  document.addEventListener('submit', async (e) => {
    if (e.target.id !== 'co-form') return;
    e.preventDefault();
    const form = e.target;
    const err = $('#co-error');
    const btn = $('#co-submit');
    if (!btn) return;
    err.hidden = true;
    const bad = $$('[required]', form).filter((el) => !String(el.value).trim() || (el.name === 'postcode' && !/^\d{5}$/.test(el.value.trim())) || (el.name === 'phone' && !/^\+?[\d\s-]{8,20}$/.test(el.value.trim())));
    $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
    bad.forEach((el) => el.setAttribute('aria-invalid', 'true'));
    if (bad.length || cart.some(minIssue)) {
      err.innerHTML = `${icon('info')}<span>${cart.some(minIssue) ? 'Wholesale items need the minimum number of cartons.' : 'Please fill in the highlighted fields.'}</span>`;
      err.hidden = false;
      if (bad[0]) bad[0].focus();
      return;
    }
    const d = {}; new FormData(form).forEach((v, k) => { d[k] = String(v); });
    btn.disabled = true; const label = btn.innerHTML; btn.textContent = 'Preparing your order…';
    try {
      const res = await fetch('/api/order', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cart, delivery: d.delivery, website: d.website || '', customer: { name: d.name, phone: d.phone, business: d.business, address: d.address, postcode: d.postcode, city: d.city, state: d.state, note: d.note } }),
      });
      const r = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(r.error || 'Could not send your order. Please try again.');
      lastOrder = { id: r.id, text: r.text, whatsapp: r.whatsapp };
      try { sessionStorage.setItem('abp-last-order', JSON.stringify(lastOrder)); } catch (x) { /* ignore */ }
      coForm.note = ''; saveForm();
      cart = []; saveCart();
      renderDone($('#checkout-root'), lastOrder);
      window.scrollTo(0, 0);
      $('#done-title').focus({ preventScroll: true });
    } catch (x) {
      err.innerHTML = `${icon('info')}<span>${esc(x.message === 'Failed to fetch' ? 'No connection. Please check your internet and try again.' : x.message)}</span>`;
      err.hidden = false;
      btn.disabled = false; btn.innerHTML = label;
    }
  });

  function renderDone(root, o) {
    const url = `https://wa.me/${o.whatsapp}?text=${encodeURIComponent(o.text)}`;
    root.innerHTML = `
      <div class="done" style="grid-column:1/-1">
        <span class="done-ico">${icon('check')}</span>
        <p class="kicker" style="color:var(--red)">Order ${esc(o.id)}</p>
        <h2 class="display h2" style="margin-top:10px" id="done-title" tabindex="-1">One last tap!</h2>
        <p class="lead" style="margin-top:12px">Open WhatsApp and press <b>Send</b> so we get your order. We'll reply to confirm stock, delivery and payment.</p>
        <div class="hero-ctas" style="justify-content:center"><a href="${url}" target="_blank" rel="noopener" class="btn btn-wa" id="open-wa">${icon('whatsapp')} Open WhatsApp</a><button type="button" class="btn btn-line" data-copy-order>${icon('copy')} <span>Copy order</span></button></div>
        <details style="margin-top:26px;text-align:left"><summary style="font-weight:800;cursor:pointer">Show order summary</summary><pre style="margin-top:12px">${esc(o.text)}</pre></details>
        <p style="margin-top:26px"><a href="/products" class="link-arrow" data-new-order>Start a new order</a></p>
      </div>`;
  }
  document.addEventListener('click', (e) => {
    const cp = e.target.closest('[data-copy-order]');
    if (cp && lastOrder && navigator.clipboard) navigator.clipboard.writeText(lastOrder.text).then(() => { $('span', cp).textContent = 'Copied'; }, () => {});
    if (e.target.closest('[data-new-order]')) { lastOrder = null; try { sessionStorage.removeItem('abp-last-order'); } catch (x) { /* ignore */ } }
  });

  // ---------- Forms (contact, partner) send through /api/contact, or fall back to the visitor's email app ----------
  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('form[data-form]');
    if (!form) return;
    e.preventDefault();
    const d = {}; new FormData(form).forEach((v, k) => { d[k] = String(v); });
    let subject; let body;
    if (form.dataset.form === 'partner') {
      const fd = new FormData(form);
      subject = `Partner enquiry: ${d.company} (${d.country}, ${d.business})`;
      body = [`Company: ${d.company}`, `Contact: ${d.name}`, `Email: ${d.email}`, d.phone ? `Phone/WhatsApp: ${d.phone}` : '', `Country: ${d.country}`, `Business type: ${d.business}`,
        `Brands: ${fd.getAll('brands').join(', ') || 'Not specified'}`, `Please send: ${fd.getAll('wants').join(', ') || 'Not specified'}`, d.volume ? `Expected monthly volume: ${d.volume}` : '', '', d.message || ''].filter((l, i, a) => l !== '' || (i > 0 && a[i - 1] !== '')).join('\n');
    } else {
      subject = `${d.topic} - ${d.name}`;
      body = `${d.message}\n\nName: ${d.name}${d.phone ? `\nPhone: ${d.phone}` : ''}`;
    }
    const fb = form.querySelector('.form-feedback');
    const btn = form.querySelector('[type=submit]'); const label = btn.innerHTML;
    btn.disabled = true; btn.textContent = 'Sending…';
    let sent = false;
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ form: form.dataset.form, subject, body, email: d.email || '', name: d.name || '', website: d.website || '' }) });
      sent = res.ok;
    } catch (x) { sent = false; }
    btn.disabled = false; btn.innerHTML = label;
    if (sent) {
      form.reset();
      fb.textContent = form.dataset.form === 'partner' ? 'Thank you, your enquiry has been sent. Our trade team will be in touch soon.' : "Thank you, your message has been sent. We'll get back to you soon.";
      fb.hidden = false;
      return;
    }
    fb.innerHTML = `Your email app should open with your message ready to send. Nothing opened? Email us at <strong>${esc(C.email)}</strong>.`;
    fb.hidden = false;
    location.href = `mailto:${C.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  // Map on the contact page loads only when asked (no Google requests before that)
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-load-map]')) return;
    $('#map-slot').innerHTML = `<iframe src="${C.mapEmbed}" title="Map to Asia Big Power" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
  });

  // ---------- Routing ----------
  function go(url) { history.pushState(null, '', url); route(); }
  let firstRender = !!(app && app.dataset.ssr);
  function route() {
    const r = renderRoute(location.pathname, location.search);
    document.title = r.title;
    const keep = firstRender && app.dataset.ssr === location.pathname + location.search;
    firstRender = false;
    if (!keep) app.innerHTML = `<div class="page-view page-enter">${r.html}</div>`;
    delete app.dataset.ssr;
    if (stickyObs) { stickyObs.disconnect(); stickyObs = null; }
    document.body.classList.remove('has-sticky-buy');
    $$('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === r.nav));
    currentKind = r.pageKind;
    document.body.classList.toggle('on-checkout', r.pageKind === 'checkout');
    if (r.pageKind === 'product') wireProduct();
    if (r.pageKind === 'products') wireShop();
    if (r.pageKind === 'checkout') renderCheckout();
    if (!keep) {
      const target = location.hash && document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
    }
  }
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download') || a.hasAttribute('data-skip')) return;
    const href = a.getAttribute('href');
    if (href.charAt(0) === '#' || href.charAt(0) !== '/' || href.indexOf('//') === 0) return;
    if (/^\/(admin|api|uploads|images|css|js)(\/|$)/.test(href) || /\.[a-z0-9]{2,5}(\?|#|$)/i.test(href)) return;
    e.preventDefault();
    const path = href.split('#')[0];
    const hash = href.split('#')[1];
    if (path === location.pathname + location.search) {
      const t = hash && document.getElementById(hash);
      if (t) { history.replaceState(null, '', href); t.scrollIntoView({ behavior: 'smooth' }); } else window.scrollTo(0, 0);
      return;
    }
    go(href);
  });
  window.addEventListener('popstate', route);
  const skip = $('[data-skip]');
  if (skip) skip.addEventListener('click', (e) => { e.preventDefault(); app.focus(); });

  // Floating WhatsApp button, when the number is set in the admin
  const wa = $('#wa-float');
  if (wa && SHOP().whatsapp) { wa.href = waLink('Hi Asia Big Power, '); wa.hidden = false; }

  saveCart();
  route();
})();
