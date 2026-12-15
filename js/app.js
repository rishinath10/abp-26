// Asia Big Power — single-page site with hash routes (#/products, #/events, #/product/big-power, ...).
(function () {
  const S = window.SITE;
  const C = S.company;
  const app = document.getElementById('app');
  const EVENTS_KEY = 'abp_custom_events_v1';

  const cat = (id) => S.categories.find((c) => c.id === id);
  const brand = (id) => S.brands.find((b) => b.id === id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  // ---------- Crisp inline SVG icons ----------
  const ICONS = {
    trophy: '<path stroke-linecap="round" stroke-linejoin="round" d="M8 21h8m-4-4v4m-5-9a5 5 0 0 0 10 0V5H7v7Zm-2-6H3.5a1.5 1.5 0 0 0-1.5 1.5v1A3.5 3.5 0 0 0 5.5 12H7m10-6h1.5A1.5 1.5 0 0 1 20 7.5v1A3.5 3.5 0 0 1 16.5 12H15"/>',
    pin: '<path stroke-linecap="round" stroke-linejoin="round" d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10Zm0-7a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/>',
    phone: '<path stroke-linecap="round" stroke-linejoin="round" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/>',
    mail: '<path stroke-linecap="round" stroke-linejoin="round" d="M4 4h16c1.1 0 2 .9 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6c0-1.1.9-2 2-2Zm18 2-10 7L2 6"/>',
    bag: '<path stroke-linecap="round" stroke-linejoin="round" d="M6 7h12l1 13H5L6 7Zm3 0V5a3 3 0 0 1 6 0v2"/>',
    calendar: '<path stroke-linecap="round" stroke-linejoin="round" d="M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/>',
    camera: '<path stroke-linecap="round" stroke-linejoin="round" d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2v11Zm-11-3a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/>',
    plus: '<path stroke-linecap="round" stroke-linejoin="round" d="M12 5v14m-7-7h14"/>',
    search: '<path stroke-linecap="round" stroke-linejoin="round" d="m21 21-4.35-4.35M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z"/>',
    check: '<path stroke-linecap="round" stroke-linejoin="round" d="M20 6 9 17l-5-5"/>',
    copy: '<path stroke-linecap="round" stroke-linejoin="round" d="M8 8V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-3M5 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z"/>',
    trash: '<path stroke-linecap="round" stroke-linejoin="round" d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14Z"/>',
    close: '<path stroke-linecap="round" stroke-linejoin="round" d="M18 6 6 18M6 6l12 12"/>',
    chevronLeft: '<path stroke-linecap="round" stroke-linejoin="round" d="m15 18-6-6 6-6"/>',
    chevronRight: '<path stroke-linecap="round" stroke-linejoin="round" d="m9 18 6-6-6-6"/>',
  };
  const icon = (name, cls = 'w-4 h-4') =>
    `<svg class="${cls} shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  // ---------- Local Events & Newsletter Storage ----------
  function readCustomEvents() {
    try {
      const raw = localStorage.getItem(EVENTS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writeCustomEvents(list) {
    try {
      localStorage.setItem(EVENTS_KEY, JSON.stringify(list));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: 'Browser storage is full. Please remove an older draft or export its snippet first.' };
    }
  }

  function getAllEvents() {
    return [...readCustomEvents(), ...S.posts];
  }

  function slugify(str) {
    return String(str).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `event-${Date.now()}`;
  }

  function compressImageFile(file, maxDim = 1100) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file'));
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          const webp = canvas.toDataURL('image/webp', 0.82);
          resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.84));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function formatSnippet(ev) {
    const clean = {
      slug: ev.slug,
      title: ev.title,
      date: ev.date,
      category: ev.category,
      location: ev.location || 'Malaysia',
      image: ev.image && ev.image.startsWith('data:') ? `images/events/${ev.slug}.webp` : (ev.image || 'images/klcc-night.webp'),
      excerpt: ev.excerpt,
      body: ev.body,
    };
    return JSON.stringify(clean, null, 2) + ',';
  }

  // ---------- Shared building blocks ----------
  const eyebrow = (text, dark) =>
    `<span class="text-xs font-extrabold uppercase tracking-[0.22em] ${dark ? 'text-gold-400' : 'text-gold-700'}">${text}</span>`;

  const pageHero = (kicker, title, text, extraHtml = '') => `
    <section class="bg-navy-glow relative pt-32 pb-16 sm:pb-20 overflow-hidden">
      <div class="absolute top-10 right-10 w-96 h-96 bg-gold-400/10 rounded-full blur-[120px] animate-pulse-glow pointer-events-none"></div>
      <div class="max-w-7xl mx-auto px-6 relative flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div>
          ${eyebrow(kicker, true)}
          <h1 class="font-display font-black text-4xl sm:text-6xl text-white tracking-tight mt-3 max-w-3xl">${title}</h1>
          ${text ? `<p class="text-slate-300 text-lg leading-relaxed mt-5 max-w-2xl">${text}</p>` : ''}
        </div>
        ${extraHtml ? `<div class="shrink-0">${extraHtml}</div>` : ''}
      </div>
    </section>`;

  const badges = (p, size = 'h-9') => `
    ${p.halal ? `<img src="images/halal-malaysia.webp" alt="JAKIM Halal" title="JAKIM Halal certified" class="${size} w-auto object-contain" />` : ''}
    ${p.healthierChoice ? `<img src="images/healthier-choice-malaysia.webp" alt="Healthier Choice" title="Healthier Choice Malaysia" class="${size} w-auto object-contain" />` : ''}`;

  const canHeightCls = (p) => (p.volume === '250ml' ? 'h-[194px]' : p.volume === '300ml' ? 'h-[214px]' : 'h-56');

  const productCard = (p) => {
    const c = cat(p.category);
    const tintMap = {
      energy: 'radial-gradient(circle at 50% 58%, rgba(249,115,22,0.28), rgba(250,204,21,0.16) 52%, transparent 74%)',
      honey: 'radial-gradient(circle at 50% 58%, rgba(245,158,11,0.30), rgba(253,224,71,0.16) 52%, transparent 74%)',
      isotonic: 'radial-gradient(circle at 50% 58%, rgba(14,165,233,0.30), rgba(56,189,248,0.16) 52%, transparent 74%)',
    };
    return `
    <a href="#/product/${p.slug}" class="lift reveal group bg-white rounded-3xl p-5 border border-slate-200 flex flex-col">
      <div class="glass-product-thumb ${c.id === 'honey' ? 'glass-thumb-honey' : ''} h-64 rounded-2xl relative overflow-hidden flex items-center justify-center">
        <div class="absolute inset-0 pointer-events-none" style="background:${tintMap[c.id] || tintMap.energy}"></div>
        <img src="${p.image}" alt="${esc(p.name)} can" loading="lazy" class="relative z-10 ${canHeightCls(p)} w-auto object-contain can-shadow-glass group-hover:scale-110 group-hover:-rotate-3 transition duration-500" />
        <span class="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-white/85 text-navy-950 border border-slate-200/90 shadow-sm text-[10px] font-bold uppercase tracking-wider backdrop-blur-md">${p.volume}</span>
      </div>
      <div class="pt-5 flex-1 flex flex-col">
        <span class="self-start px-2.5 py-1 rounded-full ${c.chip} text-[10px] font-bold uppercase tracking-wider">${p.type}</span>
        <h3 class="font-display font-extrabold text-xl text-navy-950 mt-3">${esc(p.name)}</h3>
        <p class="text-slate-600 text-sm leading-relaxed mt-1.5 flex-1">${esc(p.shortDesc)}</p>
        <div class="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-navy-950 group-hover:text-gold-700 transition">View details</span>
          <span class="w-8 h-8 rounded-full bg-navy-950 text-gold-400 flex items-center justify-center group-hover:bg-gold-400 group-hover:text-navy-950 transition">→</span>
        </div>
      </div>
    </a>`;
  };

  const eventCard = (p, featured = false) => {
    const imgSrc = p.image || 'images/klcc-night.webp';
    const mediaBox = `
      <div class="relative overflow-hidden ${featured ? 'h-64 lg:h-full min-h-[260px]' : 'h-52'} ${p.contain ? 'bg-navy-glow' : 'bg-slate-100'} rounded-2xl">
        <img src="${imgSrc}" alt="${esc(p.title)}" loading="lazy" class="w-full h-full ${p.contain ? 'object-contain p-5 can-shadow' : 'object-cover'} group-hover:scale-105 transition duration-700" />
        <div class="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span class="px-3 py-1 rounded-full bg-navy-950/85 text-gold-400 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md">${esc(p.category)}</span>
          ${p.custom ? '<span class="px-2.5 py-1 rounded-full bg-gold-400 text-navy-950 text-[10px] font-extrabold uppercase tracking-wider">Uploaded</span>' : ''}
        </div>
      </div>`;

    const metaRow = `
      <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 font-semibold">
        <span class="inline-flex items-center gap-1.5">${icon('calendar', 'w-3.5 h-3.5 text-gold-700')} ${esc(p.date)}</span>
        ${p.location ? `<span class="inline-flex items-center gap-1.5">${icon('pin', 'w-3.5 h-3.5 text-gold-700')} ${esc(p.location)}</span>` : ''}
      </div>`;

    const actions = p.custom ? `
      <div class="flex items-center gap-2">
        <button type="button" data-copy-event="${esc(p.slug)}" title="Copy JSON for js/data.js" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-gold-400/20 text-slate-700 text-[11px] font-bold transition">
          ${icon('copy', 'w-3.5 h-3.5')} Export
        </button>
        <button type="button" data-delete-event="${esc(p.slug)}" title="Remove uploaded draft" class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 hover:bg-red-100 text-slate-500 hover:text-red-600 transition" aria-label="Delete ${esc(p.title)}">
          ${icon('trash', 'w-3.5 h-3.5')}
        </button>
      </div>` : '';

    if (featured) {
      return `
      <article class="lift reveal group bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 grid lg:grid-cols-12 gap-6 items-center">
        <a href="#/events/${esc(p.slug)}" class="lg:col-span-6 block h-full">${mediaBox}</a>
        <div class="lg:col-span-6 flex flex-col justify-between space-y-4 sm:px-2">
          ${metaRow}
          <a href="#/events/${esc(p.slug)}" class="block">
            <h2 class="font-display font-black text-2xl sm:text-3xl text-navy-950 group-hover:text-gold-700 transition leading-tight">${esc(p.title)}</h2>
            <p class="text-slate-600 text-sm sm:text-base leading-relaxed mt-3">${esc(p.excerpt)}</p>
          </a>
          <div class="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <a href="#/events/${esc(p.slug)}" class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-950 hover:text-gold-700 transition">Read full story →</a>
            ${actions}
          </div>
        </div>
      </article>`;
    }

    return `
    <article class="lift reveal group bg-white rounded-3xl p-5 border border-slate-200 flex flex-col">
      <a href="#/events/${esc(p.slug)}" class="block">${mediaBox}</a>
      <div class="pt-5 flex-1 flex flex-col">
        ${metaRow}
        <a href="#/events/${esc(p.slug)}" class="block mt-2.5 flex-1">
          <h3 class="font-display font-extrabold text-xl text-navy-950 group-hover:text-gold-700 transition leading-snug">${esc(p.title)}</h3>
          <p class="text-slate-600 text-sm leading-relaxed mt-2">${esc(p.excerpt)}</p>
        </a>
        <div class="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
          <a href="#/events/${esc(p.slug)}" class="text-xs font-bold uppercase tracking-wider text-navy-950 hover:text-gold-700 transition">Read update →</a>
          ${actions}
        </div>
      </div>
    </article>`;
  };

  const faqList = (dark) => `
    <div class="space-y-3">
      ${S.faqs.map((f) => `
        <details class="reveal group rounded-2xl ${dark ? 'bg-white/5 border border-white/10' : 'bg-white border border-slate-200'} p-5">
          <summary class="flex items-center justify-between gap-4 font-display font-bold min-h-[36px] ${dark ? 'text-white' : 'text-navy-950'}">
            <span>${f.q}</span>
            <span class="faq-icon shrink-0 w-7 h-7 rounded-full bg-gold-400 text-navy-950 flex items-center justify-center text-lg leading-none transition">+</span>
          </summary>
          <p class="${dark ? 'text-slate-300' : 'text-slate-600'} text-sm leading-relaxed mt-3">${f.a}</p>
        </details>`).join('')}
    </div>`;

  const ctaBand = () => `
    <section class="bg-gold-400 text-navy-950">
      <div class="max-w-7xl mx-auto px-6 py-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h2 class="font-display font-black text-3xl sm:text-4xl tracking-tight">Become a distribution partner.</h2>
          <p class="mt-2 text-navy-900/80 max-w-xl">Retail, wholesale or export: talk to our sales team in Seri Kembangan.</p>
        </div>
        <a href="#/partners" class="px-7 py-4 rounded-full bg-navy-950 hover:bg-navy-800 text-gold-400 font-display font-bold text-sm shadow-xl transition hover:-translate-y-0.5">Partner with us</a>
      </div>
    </section>`;

  const newsletterBanner = () => `
    <div class="reveal rounded-3xl bg-navy-950 border border-gold-400/25 p-8 sm:p-10 text-white relative overflow-hidden">
      <div class="absolute -top-16 -right-16 w-56 h-56 bg-gold-400/15 rounded-full blur-3xl pointer-events-none"></div>
      <div class="grid lg:grid-cols-12 gap-6 items-center relative">
        <div class="lg:col-span-7 space-y-2">
          <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-400/15 border border-gold-400/35 text-gold-300 text-xs font-bold uppercase tracking-wider">Newsletter</span>
          <h3 class="font-display font-extrabold text-2xl sm:text-3xl">Get event recaps &amp; new flavour drops.</h3>
          <p class="text-slate-300 text-sm leading-relaxed">Subscribe for updates on sponsorships, community activations, and upcoming beverage releases across Malaysia.</p>
        </div>
        <div class="lg:col-span-5">
          <form data-form="newsletter" class="flex flex-col sm:flex-row gap-2.5">
            <input name="email" type="email" autocomplete="email" required placeholder="Enter your email" class="flex-1 min-h-[46px] px-4 py-3 rounded-full bg-white/10 border border-white/15 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-gold-400" />
            <button type="submit" class="min-h-[46px] px-6 py-3 rounded-full bg-gold-400 hover:bg-gold-300 text-navy-950 font-display font-bold text-xs uppercase tracking-wider transition shrink-0">Subscribe</button>
          </form>
          <p class="form-feedback hidden mt-2.5 text-xs text-gold-300 font-medium"></p>
        </div>
      </div>
    </div>`;

  // ---------- Pages ----------
  function home() {
    const featured = S.products.filter((p) => p.featured);
    const latestEvents = getAllEvents().slice(0, 3);
    const heroItems = [
      { slug: 'big-power', name: 'Big Power', shortName: 'Big Power', subtitle: 'Energy · 300ml', cat: 'energy', image: 'images/hero/hero-splash-big-power.webp', thumb: 'images/hero/can-big-power.webp', accent: '#FF7A1A', glow: 'rgba(255, 138, 28, 0.38)' },
      { slug: 'big-bee-honey', name: 'Big Bee', shortName: 'Big Bee', subtitle: 'Sparkling Honey · 325ml', cat: 'honey', image: 'images/hero/hero-splash-big-bee.webp', thumb: 'images/hero/can-big-bee.webp', accent: '#FBBF24', glow: 'rgba(251, 191, 36, 0.36)' },
      { slug: 'spoti-vitamin-c-orange', name: 'Spoti Boost', shortName: 'Spoti Vit C', subtitle: 'Vitamin C · 325ml', cat: 'isotonic', image: 'images/hero/hero-splash-spoti-orange.webp', thumb: 'images/products/spoti-vitamin-c-orange.webp', accent: '#38BDF8', glow: 'rgba(56, 189, 248, 0.38)' },
      { slug: 'tiger-power-325', name: 'Tiger Power', shortName: 'Tiger Power', subtitle: 'Energy · 325ml', cat: 'energy', image: 'images/hero/hero-splash-tiger.webp', thumb: 'images/hero/can-tiger.webp', accent: '#F59E0B', glow: 'rgba(245, 158, 11, 0.38)' },
    ];
    const marquee = ['Big Power Energy', 'Tiger Power', 'All Wiins', 'Big Bee Honey Drinks', 'Spoti Boost Isotonic', 'JAKIM Halal Certified', 'Healthier Choice', 'Crafted in Malaysia since 2000'];

    return `
    <section id="hero" class="bg-navy-glow relative min-h-screen flex items-center pt-24 pb-16 overflow-hidden">
      <img src="images/hero/cinematic-arena.webp" alt="" aria-hidden="true" class="brand-scene-img absolute inset-0 w-full h-full object-cover opacity-90 pointer-events-none select-none" />
      <div class="absolute inset-0 bg-gradient-to-r from-[#030816]/92 via-[#040e27]/72 to-[#030816]/25 pointer-events-none" aria-hidden="true"></div>
      <div class="absolute top-20 left-10 w-80 h-80 bg-blue-600/20 rounded-full blur-[110px] animate-pulse-glow pointer-events-none"></div>

      <div class="max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center relative z-20 w-full">
        <div class="lg:col-span-6 space-y-6 sm:space-y-7 relative z-30">
          <div class="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/5 border border-gold-400/30 backdrop-blur-md">
            <span class="w-2 h-2 rounded-full bg-gold-400 animate-ping"></span>
            <span class="text-xs font-semibold tracking-widest uppercase text-gold-300">Malaysian Beverage Manufacturer · Since 2000</span>
          </div>
          <h1 class="font-display font-black text-5xl sm:text-6xl lg:text-7xl leading-[1.03] tracking-tight text-white">
            Quality Is Our <br />
            <span class="text-transparent bg-clip-text bg-gradient-to-r from-gold-300 via-gold-400 to-amber-500">Top Priority.</span>
          </h1>
          <p class="text-slate-300 text-lg sm:text-xl leading-relaxed max-w-xl">
            Asia Big Power Sdn Bhd makes energy, honey, isotonic and vitamin drinks — committed to quality, innovation and consistent excellence across local and regional markets.
          </p>
          <div class="flex flex-wrap items-center gap-4 pt-1">
            <a href="#/products" class="px-7 py-4 rounded-full bg-gold-400 hover:bg-gold-300 text-navy-950 font-display font-bold text-sm uppercase tracking-wider shadow-xl shadow-gold-400/25 transition hover:-translate-y-0.5">Explore Our Drinks</a>
            <a href="#/events" class="px-7 py-4 rounded-full bg-white/5 hover:bg-white/10 text-white border border-white/15 font-display font-semibold text-sm uppercase tracking-wider backdrop-blur-md transition hover:-translate-y-0.5">Events &amp; News</a>
          </div>
          <div class="grid grid-cols-4 gap-4 pt-6 border-t border-white/10 max-w-lg">
            <div><p class="font-display font-extrabold text-2xl sm:text-3xl text-gold-400">2000</p><p class="text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">Established</p></div>
            <div><p class="font-display font-extrabold text-2xl sm:text-3xl text-white">${S.brands.length}</p><p class="text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">Brands</p></div>
            <div><p class="font-display font-extrabold text-2xl sm:text-3xl text-white">${S.products.length}</p><p class="text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">Drinks</p></div>
            <div><p class="font-display font-extrabold text-2xl sm:text-3xl text-white">100%</p><p class="text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">Halal</p></div>
          </div>
        </div>

        <div class="lg:col-span-6">
          <div id="hero-stage" class="hero-stage relative h-[500px] sm:h-[600px] flex flex-col items-center justify-between select-none">
            <div id="hero-aura" class="hero-aura" aria-hidden="true"></div>
            <div id="hero-honeycomb" class="hero-honeycomb-veil" aria-hidden="true"></div>
            <canvas id="hero-mist" class="absolute inset-0 w-full h-full pointer-events-none z-[35]" aria-hidden="true"></canvas>

            <div class="hero-visual relative w-full flex-1 flex items-center justify-center">
              <div id="hero-can-layer" class="hero-layer-can">
                ${heroItems.map((h, i) => `
                  <a href="#/product/${h.slug}" data-hero-idx="${i}" data-accent="${h.accent}" data-glow="${h.glow}" data-slug="${h.slug}" data-name="${esc(h.name)}" data-sub="${esc(h.subtitle)}" data-cat="${h.cat}" aria-label="Explore ${esc(h.name)}"
                     class="hero-product-card ${i === 0 ? 'is-active' : ''}">
                    ${i === 0
                      ? `<img src="${h.image}" alt="${esc(h.name)}" class="hero-product-img" draggable="false" fetchpriority="high" />
                    <span class="hero-can-specular" style="mask-image:url('${h.image}');-webkit-mask-image:url('${h.image}')" aria-hidden="true"></span>`
                      : `<img data-src="${h.image}" alt="${esc(h.name)}" class="hero-product-img" draggable="false" />
                    <span class="hero-can-specular" data-mask="${h.image}" aria-hidden="true"></span>`}
                  </a>
                `).join('')}
              </div>
            </div>

            <div class="hero-dock relative z-40 w-full flex flex-col items-center gap-2.5 pt-1">
              <div class="flex items-center gap-2 sm:gap-2.5 px-3.5 sm:px-4 py-1.5 rounded-full bg-navy-950/80 border border-white/15 backdrop-blur-md shadow-xl whitespace-nowrap">
                <span id="hero-caption-dot" class="w-2 h-2 rounded-full bg-[#FF7A1A] shrink-0 transition-colors duration-500"></span>
                <span id="hero-caption-title" class="font-display font-bold text-xs sm:text-sm text-white">${esc(heroItems[0].name)}</span>
                <span class="text-gold-400/75" aria-hidden="true">·</span>
                <span id="hero-caption-sub" class="text-[11px] sm:text-xs text-slate-300">${esc(heroItems[0].subtitle)}</span>
                <a id="hero-caption-link" href="#/product/${heroItems[0].slug}" class="ml-1 shrink-0 whitespace-nowrap text-[11px] font-bold uppercase tracking-wider text-gold-400 hover:text-gold-300 transition">Details →</a>
              </div>

              <div class="flex items-center gap-1.5">
                <button type="button" id="hero-prev" class="w-9 h-9 rounded-xl bg-white/[0.06] hover:bg-white/15 border border-white/12 text-slate-300 hover:text-white flex items-center justify-center transition" aria-label="Previous drink">
                  ${icon('chevronLeft', 'w-4 h-4')}
                </button>
                <div class="flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-white/[0.06] border border-white/12 backdrop-blur-md shadow-2xl" role="tablist" aria-label="Featured drinks">
                  ${heroItems.map((h, i) => `
                    <button type="button" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}"
                            data-hero-pick="${i}"
                            class="hero-pick ${i === 0 ? 'is-active' : ''}"
                            title="${esc(h.name)}">
                      <img src="${h.thumb}" alt="" class="h-8 w-auto object-contain" draggable="false" />
                      <span class="hidden sm:inline font-display font-bold text-[11px] tracking-wide">${esc(h.shortName)}</span>
                    </button>
                  `).join('')}
                </div>
                <button type="button" id="hero-next" class="w-9 h-9 rounded-xl bg-white/[0.06] hover:bg-white/15 border border-white/12 text-slate-300 hover:text-white flex items-center justify-center transition" aria-label="Next drink">
                  ${icon('chevronRight', 'w-4 h-4')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="bg-gold-400 text-navy-950 py-3.5 overflow-hidden border-y border-gold-300">
      <div class="flex whitespace-nowrap animate-marquee font-display font-extrabold text-sm tracking-widest uppercase w-max">
        ${[...marquee, ...marquee].map((m) => `<span class="mx-8 inline-flex items-center gap-3"><span class="w-1.5 h-1.5 rounded-full bg-navy-950"></span>${m}</span>`).join('')}
      </div>
    </div>

    <!-- Brands -->
    <section class="bg-white text-navy-950 py-20">
      <div class="max-w-7xl mx-auto px-6">
        <div class="text-center reveal">
          ${eyebrow('Our Household Names')}
          <h2 class="font-display font-black text-4xl sm:text-5xl tracking-tight mt-2">Iconic Brands</h2>
        </div>
        <div class="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
          ${S.brands.map((b) => `
            <a href="#/products/brand/${b.id}" class="lift reveal group rounded-3xl border border-slate-200 bg-slate-50 p-6 flex flex-col items-center text-center">
              <div class="h-28 flex items-center justify-center"><img src="${b.logo}" alt="${b.name} logo" loading="lazy" class="max-h-28 w-auto group-hover:scale-105 transition" /></div>
              <p class="font-display font-bold mt-4">${b.name}</p>
              <p class="text-xs text-slate-500 mt-1 leading-relaxed">${b.blurb}</p>
            </a>`).join('')}
        </div>
      </div>
    </section>

    <!-- World Switcher Bar + Interactive Stage & Flavor Dock -->
    <section id="drinks-worlds" class="bg-navy-950 text-white py-24 relative overflow-hidden">
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(250,204,21,0.08),transparent_55%)] pointer-events-none"></div>
      <div class="max-w-7xl mx-auto px-6 relative">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 reveal">
          <div>
            ${eyebrow('Our Drinks', true)}
            <h2 class="font-display font-black text-4xl sm:text-5xl tracking-tight mt-2 text-white">Engineered for performance,<br class="hidden sm:block" /> taste and vitality.</h2>
          </div>
          <a href="#/products" class="text-sm font-bold uppercase tracking-wider text-gold-400 hover:text-gold-300 transition shrink-0">View all ${S.products.length} drinks →</a>
        </div>

        ${(() => {
          const worlds = [
            {
              id: 'energy', num: '01', tagline: 'Explosive Focus & Endurance',
              pills: ['Taurine & B-Vitamins', 'Clean Kick', 'Halal Certified'],
              scene: 'images/brands/scenes/big-power.webp', light: false,
              wrapCls: 'bg-[#09193d] text-white border border-blue-400/25',
              scrim: 'bg-gradient-to-r from-[#091b42]/88 via-[#102963]/58 to-transparent',
              kickerCls: 'text-gold-300', pillCls: 'bg-white/10 border-white/20 text-white',
              primaryBtn: 'bg-gold-400 hover:bg-gold-300 text-navy-950',
              secondaryBtn: 'bg-white/12 hover:bg-white/22 text-white border border-white/25',
              dockBg: 'border-white/15', chipIdle: 'bg-white/8 border-white/15 text-white hover:bg-white/15',
            },
            {
              id: 'honey', num: '02', tagline: 'Pure Honey · Golden Fun',
              pills: ['Pure Honey Nectar', 'Botanical Blends', 'Healthier Choice'],
              scene: 'images/brands/scenes/big-bee.webp', light: true,
              wrapCls: 'bg-[#FFFDF5] text-slate-900 border border-amber-300/60',
              scrim: 'bg-gradient-to-r from-[#FFFDF5]/95 via-[#FEF3C7]/82 to-transparent',
              kickerCls: 'text-amber-700', pillCls: 'bg-white/85 border-amber-300/70 text-amber-950',
              primaryBtn: 'bg-amber-500 hover:bg-amber-400 text-white',
              secondaryBtn: 'bg-white/90 hover:bg-white text-slate-900 border border-amber-300',
              dockBg: 'border-amber-200/80', chipIdle: 'bg-white/75 border-amber-200/80 text-slate-900 hover:bg-white',
            },
            {
              id: 'isotonic', num: '03', tagline: 'Icy Cold Hydration & Vitamin C',
              pills: ['Electrolyte Recovery', 'Mint, Lemon & Orange', 'Lower in Sugar'],
              scene: 'images/brands/scenes/spoti-boost.webp', light: true,
              wrapCls: 'bg-[#F0F9FF] text-navy-950 border border-sky-300/60',
              scrim: 'bg-gradient-to-r from-[#F0F9FF]/96 via-[#E0F2FE]/86 to-transparent',
              kickerCls: 'text-sky-700', pillCls: 'bg-white/85 border-sky-300/70 text-sky-950',
              primaryBtn: 'bg-sky-950 hover:bg-sky-800 text-cyan-200',
              secondaryBtn: 'bg-white/90 hover:bg-white text-sky-950 border border-sky-300',
              dockBg: 'border-sky-200/80', chipIdle: 'bg-white/80 border-sky-200/80 text-navy-950 hover:bg-white',
            },
          ];
          const switchTabs = worlds.map((w, idx) => {
            const c = cat(w.id);
            const list = S.products.filter((p) => p.category === w.id);
            const lead = list[0];
            return `
            <button type="button" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" data-world-tab="${w.id}"
                    class="world-switch-btn ${idx === 0 ? 'is-active' : ''} flex items-center justify-between gap-3 p-4 sm:p-5 rounded-2xl bg-white/[0.06] border border-white/15 text-left text-white cursor-pointer">
              <div class="min-w-0">
                <div class="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.2em] opacity-75">
                  <span>${w.num}</span>
                  <span aria-hidden="true">·</span>
                  <span>${list.length} Drinks</span>
                </div>
                <p class="font-display font-black text-lg sm:text-xl tracking-tight mt-1 truncate">${esc(c.name)}</p>
                <p class="world-switch-sub text-xs text-slate-300 mt-0.5 truncate">${esc(w.tagline)}</p>
              </div>
              <img src="${splashSrc(lead)}" alt="" class="h-14 w-auto object-contain shrink-0" />
            </button>`;
          }).join('');

          const panes = worlds.map((w, idx) => {
            const c = cat(w.id);
            const list = S.products.filter((p) => p.category === w.id);
            const lead = list[0];
            const sp = splashProfile(lead);
            const isEnergy = w.id === 'energy';
            return `
            <div class="world-stage-pane ${idx === 0 ? 'is-active' : ''} relative rounded-3xl overflow-hidden shadow-2xl ${w.wrapCls}" data-world-pane="${w.id}">
              <img src="${w.scene}" alt="" aria-hidden="true" class="absolute inset-0 w-full h-full object-cover ${isEnergy ? 'object-right opacity-95' : 'opacity-90'} pointer-events-none select-none" />
              <div class="absolute inset-0 ${w.scrim} pointer-events-none" aria-hidden="true"></div>

              <div class="relative z-10 p-6 sm:p-10 lg:p-12">
                <div class="grid lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                  <div class="${isEnergy ? 'lg:col-span-5' : 'lg:col-span-6'} space-y-5">
                    <div class="inline-flex items-center gap-2.5">
                      <span class="font-display font-black text-xs tracking-[0.22em] ${w.kickerCls}">${w.num}</span>
                      <span class="w-6 h-px ${w.light ? 'bg-slate-400/60' : 'bg-white/30'}"></span>
                      <span class="text-xs font-extrabold uppercase tracking-[0.18em] ${w.kickerCls}">${esc(w.tagline)}</span>
                    </div>
                    <h3 class="font-display font-black text-3xl sm:text-5xl tracking-tight leading-tight">${esc(c.name)}</h3>
                    <p class="${w.light ? 'text-slate-700' : 'text-slate-100/90'} text-base sm:text-lg leading-relaxed max-w-lg">${esc(c.blurb)}</p>
                    <div class="flex flex-wrap gap-2">
                      ${w.pills.map((pill) => `<span class="px-3 py-1 rounded-full border text-xs font-semibold backdrop-blur-sm ${w.pillCls}">${pill}</span>`).join('')}
                    </div>
                    <div class="pt-2 flex flex-wrap items-center gap-3">
                      <a data-stage-drink-link href="#/product/${lead.slug}" class="inline-flex items-center gap-2 px-6 py-3.5 rounded-full ${w.primaryBtn} font-display font-bold text-xs uppercase tracking-wider shadow-lg transition hover:-translate-y-0.5">
                        View <span data-stage-drink-btn>${esc(lead.name)}</span> →
                      </a>
                      <a href="#/products/${w.id}" class="inline-flex items-center gap-2 px-6 py-3.5 rounded-full ${w.secondaryBtn} font-display font-bold text-xs uppercase tracking-wider backdrop-blur-md transition">
                        Explore ${list.length} Drinks →
                      </a>
                    </div>
                  </div>

                  <div class="${isEnergy ? 'lg:col-span-3 lg:self-end' : 'lg:col-span-6'} flex flex-col items-center justify-center relative py-2">
                    <a data-stage-can-link href="#/product/${lead.slug}" class="group relative flex items-center justify-center">
                      <img data-stage-hero-img src="${splashSrc(lead)}" alt="${esc(lead.name)}" class="${isEnergy ? 'h-[205px] sm:h-[230px]' : 'h-[260px] sm:h-[320px]'} w-auto object-contain ${w.light ? 'can-shadow-glass' : 'can-shadow'} transition duration-300 group-hover:scale-105" />
                    </a>
                    <div class="mt-2 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full ${w.light ? 'bg-white/90 border border-slate-200 text-navy-950' : 'bg-navy-950/75 border border-white/20 text-white'} shadow-sm backdrop-blur-md text-xs font-bold">
                      <span data-stage-hero-name>${esc(lead.name)}</span>
                      <span class="opacity-50" aria-hidden="true">·</span>
                      <span data-stage-hero-vol class="${w.kickerCls}">${lead.volume}</span>
                    </div>
                  </div>
                  ${isEnergy ? '<div class="hidden lg:block lg:col-span-4" aria-hidden="true"></div>' : ''}
                </div>

                <!-- Live Flavor Dock: One-click access to every drink inside this category -->
                <div class="mt-8 pt-6 border-t ${w.dockBg}">
                  <p class="text-[11px] font-extrabold uppercase tracking-[0.2em] ${w.light ? 'text-slate-500' : 'text-slate-300/85'} mb-3">
                    Quick Flavor Preview · Click a drink to inspect (${list.length} Available)
                  </p>
                  <div class="grid grid-cols-2 sm:grid-cols-3 ${list.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-6'} gap-2.5">
                    ${list.map((p, pIdx) => `
                      <button type="button"
                              data-flavor-pick="${p.slug}"
                              data-hero-src="${splashSrc(p)}"
                              data-name="${esc(p.name)}"
                              data-vol="${p.volume}"
                              data-href="#/product/${p.slug}"
                              class="world-flavor-chip ${pIdx === 0 ? 'is-active' : ''} flex items-center gap-2.5 p-2.5 rounded-2xl border backdrop-blur-md transition text-left cursor-pointer ${w.chipIdle}">
                        <img src="${p.image}" alt="" loading="lazy" class="h-11 w-auto object-contain shrink-0" />
                        <div class="min-w-0">
                          <p class="font-display font-bold text-xs leading-tight truncate">${esc(p.name.replace('Big Bee ', '').replace('Spoti Boost ', ''))}</p>
                          <p class="text-[10px] font-semibold opacity-75 mt-0.5">${p.volume}</p>
                        </div>
                      </button>
                    `).join('')}
                  </div>
                </div>
              </div>
            </div>`;
          }).join('');

          return `
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-5" role="tablist" aria-label="Drink categories">${switchTabs}</div>
            <div id="worlds-stage">${panes}</div>`;
        })()}
      </div>
    </section>

    <!-- Featured -->
    <section class="bg-white text-navy-950 py-24">
      <div class="max-w-7xl mx-auto px-6">
        <div class="reveal mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            ${eyebrow('Best Sellers')}
            <h2 class="font-display font-black text-4xl sm:text-5xl tracking-tight mt-2">Fan Favourites</h2>
          </div>
          <a href="#/products" class="text-sm font-bold uppercase tracking-wider text-navy-950 hover:text-gold-700">Browse full range →</a>
        </div>
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">${featured.map(productCard).join('')}</div>
      </div>
    </section>

    <!-- Who we are -->
    <section class="bg-navy-glow py-24 relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-14 items-center">
        <div class="reveal relative">
          <div class="absolute -inset-4 bg-gold-400/20 blur-3xl rounded-full"></div>
          <img src="images/manufacturing.webp" alt="Asia Big Power production line" loading="lazy" class="relative rounded-3xl border border-white/10 shadow-2xl w-full" />
        </div>
        <div class="reveal space-y-6">
          ${eyebrow('Who We Are', true)}
          <h2 class="font-display font-black text-4xl sm:text-5xl text-white leading-tight">World-Class Manufacturing.</h2>
          <p class="text-slate-300 text-lg leading-relaxed">We combine modern production technology with strict quality controls to deliver premium products that meet global standards.</p>
          <div class="grid sm:grid-cols-3 gap-4">
            ${[['Quality Assurance', 'Rigorous testing at every stage.'], ['Halal Certified', 'Fully JAKIM Halal compliant.'], ['High Volume', 'Ready for large-scale orders.']].map(([t, d]) => `
              <div class="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                <p class="font-display font-bold text-gold-400">${t}</p>
                <p class="text-slate-400 text-sm mt-1">${d}</p>
              </div>`).join('')}
          </div>
          <a href="#/about" class="inline-block text-sm font-bold uppercase tracking-wider text-gold-400 hover:text-gold-300">Our story →</a>
        </div>
      </div>
    </section>

    <!-- Latest Events & Newsletter -->
    <section class="bg-white text-navy-950 py-24">
      <div class="max-w-7xl mx-auto px-6">
        <div class="reveal flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            ${eyebrow('Events & Newsletter')}
            <h2 class="font-display font-black text-4xl sm:text-5xl tracking-tight mt-2">Latest Moments &amp; Updates</h2>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <a href="#/events" class="text-sm font-bold uppercase tracking-wider text-navy-950 hover:text-gold-700 px-2">All updates →</a>
          </div>
        </div>
        <div class="grid md:grid-cols-3 gap-6">
          ${latestEvents.map((ev) => eventCard(ev, false)).join('')}
        </div>
      </div>
    </section>

    <!-- FAQ + store -->
    <section class="bg-slate-50 text-navy-950 py-24">
      <div class="max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-12">
        <div class="lg:col-span-7">
          <div class="reveal mb-8">
            ${eyebrow('Have Questions?')}
            <h2 class="font-display font-black text-4xl tracking-tight mt-2">Frequently Asked Questions</h2>
          </div>
          ${faqList(false)}
        </div>
        <div class="lg:col-span-5">
          <div class="reveal p-8 sm:p-10 rounded-3xl bg-navy-950 border border-gold-400/30 shadow-2xl relative overflow-hidden text-white">
            <div class="absolute -top-12 -right-12 w-40 h-40 bg-gold-400/20 rounded-full blur-2xl"></div>
            <span class="inline-flex px-3.5 py-1 rounded-full bg-gold-400/15 border border-gold-400/40 text-gold-300 text-xs font-bold uppercase tracking-wider">Online Store Coming Soon</span>
            <h3 class="font-display font-extrabold text-3xl mt-5">Order direct to your doorstep.</h3>
            <p class="text-slate-300 text-sm leading-relaxed mt-3">Our official online store is in development. Leave your email and we'll let you know when you can order cartons of your favourite drinks online.</p>
            <form data-form="notify" class="mt-6 flex flex-col sm:flex-row gap-3">
              <input name="email" type="email" autocomplete="email" required placeholder="Your email" class="flex-1 min-h-[46px] px-5 py-3.5 rounded-full bg-white/10 border border-white/15 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-gold-400" />
              <button type="submit" class="min-h-[46px] px-6 py-3.5 rounded-full bg-gold-400 hover:bg-gold-300 text-navy-950 font-display font-bold text-xs uppercase tracking-wider transition">Notify Me</button>
            </form>
            <p class="form-feedback hidden mt-3 text-xs text-gold-300 font-medium"></p>
          </div>
        </div>
      </div>
    </section>
    ${ctaBand()}`;
  }

  // ---------- Brand-Specific Showcase Pages ----------
  const SPLASH_SLUGS = new Set([
    'big-power', 'big-power-coffee', 'big-power-tongkat-ali', 'all-wiins',
    'tiger-power-250', 'tiger-power-325', 'big-bee-honey', 'big-bee-aloe-vera',
    'big-bee-birds-nest', 'big-bee-grass-jelly', 'big-bee-honey-lemon-tea',
    'big-bee-pineapple', 'spoti-vitamin-c-orange', 'spoti-vitamin-c-lemon',
  ]);
  const splashSrc = (p) => (SPLASH_SLUGS.has(p.slug) ? `images/splash/${p.slug}.webp` : p.image);

  function brandSwitcher(activeId, dark = false) {
    const basePill = dark
      ? 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10'
      : 'bg-white/90 border-slate-200 text-slate-700 hover:border-gold-500';
    return `
    <div class="flex flex-wrap items-center gap-2">
      <a href="#/products" class="px-3.5 py-2 rounded-full border text-xs font-bold uppercase tracking-wider transition ${basePill}">← All Drinks</a>
      ${S.brands.map((b) => `
        <a href="#/products/brand/${b.id}" class="inline-flex items-center gap-2 pl-1.5 pr-3.5 py-1.5 rounded-full border text-xs font-bold transition ${b.id === activeId ? 'bg-gold-400 border-gold-300 text-navy-950 shadow-md' : basePill}">
          <img src="${b.logo}" alt="" class="h-5 w-5 object-contain bg-white rounded-full p-0.5" />${b.name}
        </a>`).join('')}
    </div>`;
  }

  function brandCertSection(b, list, cfg) {
    const hasHcl = list.some((p) => p.healthierChoice);
    const cardCls = 'bg-white border border-slate-200 shadow-sm text-navy-950';
    const subText = 'text-slate-600';

    return `
    <section class="bg-white text-navy-950 border-t border-slate-100 py-20 relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-6 relative">
        <div class="reveal mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span class="text-xs font-extrabold uppercase tracking-[0.22em] text-gold-700">Certified Quality &amp; Trust</span>
            <h2 class="font-display font-black text-3xl sm:text-4xl mt-2 text-navy-950">Halal Certified &amp; Crafted To Standard</h2>
          </div>
          <p class="text-xs font-bold uppercase tracking-wider text-slate-500">MS 1500 · GMP · HACCP</p>
        </div>
        <div class="grid md:grid-cols-2 gap-6">
          <div class="reveal rounded-3xl p-7 sm:p-8 flex flex-col sm:flex-row gap-6 items-center sm:items-start ${cardCls}">
            <img src="images/halal-malaysia.webp" alt="JAKIM Halal Malaysia" loading="lazy" class="h-24 w-24 shrink-0 object-contain" />
            <div>
              <span class="inline-flex px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-extrabold uppercase tracking-wider">100% Certified</span>
              <h3 class="font-display font-extrabold text-2xl mt-2">JAKIM Halal Malaysia</h3>
              <p class="${subText} text-sm leading-relaxed mt-2">Every ${esc(b.name)} drink is produced in our JAKIM Halal certified facility in Seri Kembangan under strict Shariah, hygiene, and MS 1500 quality controls.</p>
            </div>
          </div>

          <div class="reveal rounded-3xl p-7 sm:p-8 flex flex-col sm:flex-row gap-6 items-center sm:items-start ${cardCls}">
            <div class="flex items-center gap-3 shrink-0">
              <img src="images/healthier-choice-malaysia.webp" alt="Healthier Choice Malaysia" loading="lazy" class="h-16 sm:h-20 w-auto object-contain" />
              <img src="images/healthier-choice-sg.webp" alt="Healthier Choice Singapore" loading="lazy" class="h-16 sm:h-20 w-auto object-contain" />
            </div>
            <div>
              <span class="inline-flex px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold uppercase tracking-wider">${hasHcl ? 'Lower In Sugar' : 'Quality Tested'}</span>
              <h3 class="font-display font-extrabold text-2xl mt-2">${hasHcl ? 'Healthier Choice Logo' : 'Balanced Functional Formula'}</h3>
              <p class="${subText} text-sm leading-relaxed mt-2">${hasHcl
                ? `${esc(b.name)} features formulations certified with the Ministry of Health Healthier Choice logo — crafted for refreshing flavour with lower sugar levels.`
                : `Formulated to international HACCP and GMP standards with calibrated active ingredients, consistent carbonation, and strict batch testing.`}</p>
            </div>
          </div>
        </div>
      </div>
    </section>`;
  }

  function brandWhereToBuySection(b, cfg) {
    const light = cfg.light;
    const lightBorder = cfg.lightBorder || 'border-amber-200/80';
    const cardCls = light
      ? `bg-white border ${lightBorder} shadow-md text-slate-900`
      : 'bg-white/[0.08] border border-white/16 backdrop-blur-md text-white';
    const muted = light ? 'text-slate-600' : 'text-slate-200/85';
    const channels = [
      ['Hypermarkets & Supermarkets', 'Stocked across leading national retail chains and neighborhood grocers throughout Malaysia.'],
      ['Convenience & Petrol Marts', 'Chilled single-can grab-and-go availability at highway stops, convenience stores, and mini-marts.'],
      ['Wholesale, Events & Export', 'Direct carton supply for corporate events, sports sponsorships, foodservice, and 12+ export markets.'],
    ];

    return `
    <section class="${cfg.buyBg} py-24 relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-6 space-y-14">
        <div class="grid lg:grid-cols-12 gap-10 items-center">
          <div class="lg:col-span-6 space-y-5 reveal">
            <span class="text-xs font-extrabold uppercase tracking-[0.22em] ${cfg.kickerCls}">Where Listed &amp; Where To Buy</span>
            <h2 class="font-display font-black text-4xl sm:text-5xl tracking-tight ${light ? 'text-slate-900' : 'text-white'}">Find ${esc(b.name)} Across Malaysia &amp; Beyond.</h2>
            <p class="${muted} text-base sm:text-lg leading-relaxed">Stocked by retail chains and distributors across Malaysia, and exported to 11 markets through regional partners.</p>
            <div class="grid grid-cols-3 gap-4 pt-2">
              ${S.domestic.map((d) => `
                <div class="p-4 rounded-2xl ${cardCls}">
                  <p class="font-display font-black text-2xl sm:text-3xl ${cfg.statCls}">${d.value}</p>
                  <p class="${muted} text-[11px] font-semibold mt-1 leading-snug">${d.label}</p>
                </div>`).join('')}
            </div>
            <div class="pt-3">
              <p class="text-xs font-bold uppercase tracking-wider ${muted} mb-3">International Presence</p>
              <div class="flex flex-wrap gap-2">
                ${S.countries.map((c) => `<span class="px-3 py-1.5 rounded-full text-xs font-semibold ${c === 'Malaysia' ? cfg.countryActive : (light ? (cfg.countryPill || 'bg-amber-100/80 text-amber-900 border border-amber-300/60') : 'bg-white/12 text-slate-100 border border-white/18')}">${c}</span>`).join('')}
              </div>
            </div>
          </div>

          <div class="lg:col-span-6 space-y-4 reveal">
            ${channels.map(([title, desc]) => `
              <div class="p-5 sm:p-6 rounded-2xl ${cardCls} flex items-start gap-4">
                <span class="w-10 h-10 rounded-xl ${cfg.iconBox} flex items-center justify-center shrink-0">${icon('pin', 'w-5 h-5')}</span>
                <div>
                  <h3 class="font-display font-extrabold text-lg">${title}</h3>
                  <p class="${muted} text-sm leading-relaxed mt-1">${desc}</p>
                </div>
              </div>`).join('')}

            <div class="p-6 rounded-3xl ${cfg.orderCard} flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p class="font-display font-extrabold text-lg">Looking to stock or order cartons?</p>
                <p class="text-xs opacity-85 mt-1">Contact our Seri Kembangan sales desk for nearest retailers or wholesale pricing.</p>
              </div>
              <a href="#/contact?product=${encodeURIComponent(b.name)}" class="shrink-0 px-6 py-3 rounded-full ${cfg.orderBtn} font-display font-bold text-xs uppercase tracking-wider transition hover:-translate-y-0.5">Find / Order →</a>
            </div>
          </div>
        </div>

        <div class="pt-4 border-t ${light ? lightBorder : 'border-white/15'} flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p class="text-xs font-bold uppercase tracking-[0.2em] ${muted}">Explore Other Brands</p>
          ${brandSwitcher(b.id, !light)}
        </div>
      </div>
    </section>`;
  }

  const SPLASH_PROFILE = {
    'big-bee-honey': {
      tag: 'Golden Honey Swirl',
      a: '#FDE047', b: '#F59E0B', c: '#FFFBEB',
      badgeCls: 'bg-amber-100 text-amber-900 border-amber-300',
      flavor: 'honey',
    },
    'big-bee-pineapple': {
      tag: 'Pineapple Fizz Splash',
      a: '#FACC15', b: '#FB923C', c: '#FEF08A',
      badgeCls: 'bg-yellow-100 text-amber-900 border-yellow-300',
      flavor: 'citrus',
    },
    'big-bee-aloe-vera': {
      tag: 'Dewy Aloe & Honey',
      a: '#34D399', b: '#FBBF24', c: '#D1FAE5',
      badgeCls: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      flavor: 'botanical',
    },
    'big-bee-grass-jelly': {
      tag: 'Cooling Herbal & Honey',
      a: '#2DD4BF', b: '#F59E0B', c: '#CCFBF1',
      badgeCls: 'bg-teal-100 text-teal-900 border-teal-300',
      flavor: 'botanical',
    },
    'big-bee-birds-nest': {
      tag: "Pearl & Honey Nectar",
      a: '#FDA4AF', b: '#FDE68A', c: '#FFF1F2',
      badgeCls: 'bg-rose-100 text-rose-900 border-rose-300',
      flavor: 'honey',
    },
    'big-bee-honey-lemon-tea': {
      tag: 'Iced Honey Lemon Splash',
      a: '#FDE047', b: '#EA580C', c: '#FEF9C3',
      badgeCls: 'bg-orange-100 text-orange-900 border-orange-300',
      flavor: 'citrus',
    },
    'spoti-isotonic': {
      tag: 'Glacier Rock Salt Splash',
      a: '#38BDF8', b: '#0284C7', c: '#E0F2FE',
      badgeCls: 'bg-sky-100 text-sky-900 border-sky-300',
      flavor: 'ice',
    },
    'spoti-vitamin-c-orange': {
      tag: 'Chilled Orange & Ice Splash',
      a: '#FB923C', b: '#38BDF8', c: '#FFEDD5',
      badgeCls: 'bg-orange-100 text-orange-900 border-orange-300',
      flavor: 'citrus',
    },
    'spoti-vitamin-c-lemon': {
      tag: 'Frosted Lemon & Ice Splash',
      a: '#FACC15', b: '#38BDF8', c: '#FEF9C3',
      badgeCls: 'bg-yellow-100 text-sky-900 border-yellow-300',
      flavor: 'citrus',
    },
    'spoti-mint-lemon': {
      tag: 'Mint Leaf & Lemon Ice',
      a: '#10B981', b: '#38BDF8', c: '#D1FAE5',
      badgeCls: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      flavor: 'botanical',
    },
    'big-power': {
      tag: 'Electric Taurine Gold',
      a: '#FACC15', b: '#3B82F6', c: '#1E40AF',
      badgeCls: 'bg-gold-400/20 text-gold-300 border-gold-300/40',
      flavor: 'energy',
    },
    'big-power-coffee': {
      tag: 'Roasted Espresso Splash',
      a: '#F59E0B', b: '#92400E', c: '#FDE68A',
      badgeCls: 'bg-amber-400/20 text-amber-200 border-amber-300/40',
      flavor: 'energy',
    },
    'big-power-tongkat-ali': {
      tag: 'Herbal Tongkat Ali Splash',
      a: '#FBBF24', b: '#059669', c: '#FEF08A',
      badgeCls: 'bg-gold-400/20 text-emerald-200 border-gold-300/40',
      flavor: 'energy',
    },
    'tiger-power-250': {
      tag: 'Emerald Stamina Strike',
      a: '#34D399', b: '#FACC15', c: '#059669',
      badgeCls: 'bg-emerald-400/20 text-emerald-100 border-emerald-300/40',
      flavor: 'energy',
    },
    'tiger-power-325': {
      tag: 'Max Emerald Energy Splash',
      a: '#34D399', b: '#FACC15', c: '#047857',
      badgeCls: 'bg-emerald-400/20 text-emerald-100 border-emerald-300/40',
      flavor: 'energy',
    },
    'all-wiins': {
      tag: 'Mixed Fruit & Victory Gold',
      a: '#FB7185', b: '#FACC15', c: '#991B1B',
      badgeCls: 'bg-rose-400/20 text-rose-100 border-gold-300/40',
      flavor: 'energy',
    },
  };

  function splashProfile(p) {
    return SPLASH_PROFILE[p.slug] || SPLASH_PROFILE['big-power'];
  }

  function renderSplashArtwork(p, large = false) {
    const sp = splashProfile(p);
    const size = large ? 'w-[350px] h-[350px] sm:w-[440px] sm:h-[440px]' : 'w-64 h-64';
    return `
      <div class="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden" aria-hidden="true">
        <div class="${size} rounded-full blur-2xl opacity-50" style="background:radial-gradient(circle, ${sp.a} 0%, ${sp.b}44 45%, transparent 72%)"></div>
      </div>`;
  }

  const BRAND_CFG = {
    'big-bee': {
      light: true,
      heroDark: false,
      lightBorder: 'border-amber-300/55',
      heroCls: 'brand-honey-hero text-slate-900',
      scene: 'images/brands/scenes/big-bee.webp',
      sceneOpacity: 'opacity-80',
      heroScrimBrand: 'bg-gradient-to-r from-[#FFFDF5]/86 via-[#FEF3C7]/46 to-transparent',
      heroScrimProduct: 'bg-gradient-to-l from-[#FFFDF5]/88 via-[#FEF3C7]/52 to-transparent',
      fxHtml: '<div class="brand-honey-grid absolute inset-0 opacity-70 pointer-events-none"></div>',
      kicker: "Nature's Liquid Gold · 6 Flavours",
      headline: 'Pure Honey.<br /><span class="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500">Golden Fun.</span>',
      storyTitle: 'Playful golden honey sweetness with six refreshing flavours.',
      storyBody: 'Big Bee brings cheerful golden honey energy to sparkling refreshment and smooth botanicals — Aloe Vera, Bird’s Nest, Grass Jelly, Pineapple, and Honey Lemon Tea crafted with Healthier Choice nutrition.',
      pillars: [['Pure Honey Nectar', 'Natural honey swirl sweetness with bright everyday lift.'], ['6 Splash Flavours', 'Each can brings its own pineapple, aloe, jelly, tea, or nectar kick.'], ['Lower In Sugar', 'Healthier Choice certified across the Big Bee range.']],
      introBg: 'brand-honey-body text-slate-900 border-t border-amber-200/80',
      certBg: 'bg-[#FEF9E7] text-slate-900 border-t border-amber-200/80',
      listBg: 'brand-honey-body text-slate-900 border-t border-amber-200/80',
      buyBg: 'bg-[#FFFDF5] text-slate-900 border-t border-amber-200/80',
      kickerCls: 'text-amber-700',
      chipCls: 'bg-amber-400/25 text-amber-900',
      heroKickerCls: 'text-amber-700',
      heroChipCls: 'bg-amber-400/30 border border-amber-400/50 text-amber-950',
      statCls: 'text-amber-600',
      countryActive: 'bg-amber-500 text-white',
      countryPill: 'bg-amber-100/80 text-amber-900 border border-amber-300/60',
      iconBox: 'bg-amber-500 text-white',
      orderCard: 'bg-amber-100/90 border border-amber-300 text-slate-900',
      orderBtn: 'bg-amber-700 hover:bg-amber-600 text-white',
    },
    'big-power': {
      light: false,
      heroCls: 'brand-lion-hero text-white',
      scene: 'images/brands/scenes/big-power.webp',
      sceneOpacity: 'opacity-95',
      heroScrimBrand: 'bg-gradient-to-r from-[#091b42]/80 via-[#102963]/38 to-transparent',
      heroScrimProduct: 'bg-gradient-to-l from-[#091b42]/84 via-[#102963]/46 to-[#091b42]/18',
      fxHtml: '<div class="absolute inset-0 pointer-events-none opacity-35" style="background:repeating-linear-gradient(-30deg, rgba(250,204,21,0.08) 0px, rgba(250,204,21,0.08) 6px, transparent 6px, transparent 38px)"></div>',
      kicker: 'Flagship Energy · Est. 2000',
      headline: 'Unleash The<br /><span class="text-transparent bg-clip-text bg-gradient-to-r from-gold-300 via-gold-400 to-amber-500">Lion Within.</span>',
      storyTitle: 'Born in Malaysia to fuel relentless focus and endurance.',
      storyBody: 'Since 2000, Big Power has been our flagship energy drink — combining Taurine, Inositol, and Vitamin B Complex across classic 300ml, bold roasted 300ml Coffee, and traditional 250ml Tongkat Ali blends.',
      pillars: [['Taurine & Inositol', 'Sharpens mental alertness and powers physical drive.'], ['Vitamin B Complex', 'Supports energy metabolism during long workdays.'], ['Award Winning Brand', 'Superbrand 2024 & Malaysia IP Award recipient.']],
      introBg: 'bg-[#0e2252] text-white border-t border-blue-400/20',
      certBg: 'bg-[#122a63] text-white border-t border-blue-400/20',
      listBg: 'bg-[#0b1b42] text-white border-t border-blue-400/20',
      buyBg: 'bg-[#102659] text-white border-t border-blue-400/20',
      kickerCls: 'text-gold-400',
      chipCls: 'bg-gold-400/20 text-gold-200 border border-gold-300/35',
      statCls: 'text-gold-400',
      countryActive: 'bg-gold-400 text-navy-950',
      iconBox: 'bg-gold-400 text-navy-950',
      orderCard: 'bg-gradient-to-r from-blue-500/25 to-gold-400/15 border border-gold-400/40 text-white',
      orderBtn: 'bg-gold-400 hover:bg-gold-300 text-navy-950',
    },
    'spoti-boost': {
      light: true,
      heroDark: false,
      lightBorder: 'border-sky-200/80',
      heroCls: 'brand-spoti-hero text-navy-950',
      scene: 'images/brands/scenes/spoti-boost.webp',
      sceneOpacity: 'opacity-90',
      heroScrimBrand: 'bg-gradient-to-r from-[#F0F9FF] via-[#E0F2FE]/92 via-45% to-transparent',
      heroScrimProduct: 'bg-gradient-to-l from-[#F0F9FF] via-[#E0F2FE]/92 via-45% to-transparent',
      fxHtml: '<div class="spoti-track-lines absolute inset-0 pointer-events-none"></div><div class="spoti-condensation absolute inset-0 pointer-events-none"></div>',
      kicker: 'Ice-Cold Hydration · All 4 Variants',
      headline: 'Icy Fresh.<br /><span class="text-transparent bg-clip-text bg-gradient-to-r from-sky-800 via-cyan-700 to-emerald-600">Mint &amp; Citrus Chill.</span>',
      storyTitle: 'Freezing-cold electrolyte recovery with zesty orange, lemon & cool mint.',
      storyBody: 'Poured ice-cold with crisp water condensation, Spoti Boost rapidly replenishes electrolytes with Himalayan rock salt while delivering refreshing Valencia orange, frozen lemon, and spearmint chill.',
      pillars: [['Cold Condensation Chill', 'Electrolyte replenishment with crisp glacial finish.'], ['Mint, Lemon & Orange', 'Vibrant fruit & cooling botanical Vitamin C hits.'], ['Healthier Choice', 'Lower in sugar across all 4 Spoti Boost drinks.']],
      introBg: 'bg-[#F0F9FF] text-navy-950 border-t border-sky-200/80',
      certBg: 'bg-[#E0F2FE] text-navy-950 border-t border-sky-200/80',
      listBg: 'bg-gradient-to-b from-[#E0F2FE] to-[#F8FAFC] text-navy-950 border-t border-sky-200/80',
      buyBg: 'bg-[#F0F9FF] text-navy-950 border-t border-sky-200/80',
      kickerCls: 'text-sky-700',
      chipCls: 'bg-cyan-500/15 border border-sky-300/60 text-sky-900',
      heroKickerCls: 'text-sky-700',
      heroChipCls: 'bg-white/85 border border-sky-300 text-sky-900',
      statCls: 'text-sky-700',
      countryActive: 'bg-sky-600 text-white',
      countryPill: 'bg-sky-100/85 text-sky-900 border border-sky-300/70',
      iconBox: 'bg-sky-600 text-white',
      orderCard: 'bg-sky-100 border border-sky-300 text-navy-950',
      orderBtn: 'bg-sky-950 hover:bg-sky-800 text-cyan-200',
    },
    'tiger-power': {
      light: false,
      heroCls: 'brand-tiger-hero text-white',
      scene: 'images/brands/scenes/tiger-power.webp',
      sceneOpacity: 'opacity-78',
      heroScrimBrand: 'bg-gradient-to-r from-[#064e3b]/80 via-[#047857]/46 to-transparent',
      heroScrimProduct: 'bg-gradient-to-l from-[#064e3b]/84 via-[#047857]/52 to-[#064e3b]/18',
      fxHtml: '<div class="tiger-stripes absolute inset-0 pointer-events-none"></div>',
      kicker: 'Fierce Physical Stamina',
      headline: 'Strike With<br /><span class="text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-gold-300 to-gold-400">Tiger Power.</span>',
      storyTitle: 'Bold physical energy in 325ml standard and 250ml stubby cans.',
      storyBody: 'Tiger Power delivers an intense, crisp energy kick built for high-output work, athletics, and endurance — available in both full 325ml standard cans and compact 250ml stubby packs.',
      pillars: [['Dual Can Formats', '325ml standard & 250ml stubby convenience.'], ['Sustained Kick', 'Formulated for peak physical demand.'], ['Export Proven', 'Trusted across Southeast Asia and regional markets.']],
      introBg: 'bg-[#064a37] text-white border-t border-emerald-400/20',
      certBg: 'bg-[#085942] text-white border-t border-emerald-400/20',
      listBg: 'bg-[#053d2e] text-white border-t border-emerald-400/20',
      buyBg: 'bg-[#07523d] text-white border-t border-emerald-400/20',
      kickerCls: 'text-emerald-200',
      chipCls: 'bg-emerald-400/25 border border-emerald-200/40 text-emerald-100',
      statCls: 'text-gold-300',
      countryActive: 'bg-gold-400 text-navy-950',
      iconBox: 'bg-gold-400 text-navy-950',
      orderCard: 'bg-emerald-400/15 border border-emerald-300/35 text-white',
      orderBtn: 'bg-gold-400 hover:bg-gold-300 text-navy-950',
    },
    'all-wiins': {
      light: false,
      heroCls: 'brand-wiins-hero text-white',
      scene: 'images/brands/scenes/all-wiins.webp',
      sceneOpacity: 'opacity-80',
      heroScrimBrand: 'bg-gradient-to-r from-[#6e171e]/80 via-[#881b22]/46 to-transparent',
      heroScrimProduct: 'bg-gradient-to-l from-[#6e171e]/84 via-[#881b22]/52 to-[#6e171e]/18',
      fxHtml: '',
      kicker: 'Victory & Mental Focus',
      headline: 'Built For<br /><span class="text-transparent bg-clip-text bg-gradient-to-r from-rose-200 via-gold-300 to-gold-400">Every Victory.</span>',
      storyTitle: 'Mixed-fruit energy infused with Tongkat Ali for sharp minds.',
      storyBody: 'All Wiins pairs bold mixed-fruit taste with Tongkat Ali vitality and functional nutrients — keeping students, gamers, and professionals sharp when every moment counts.',
      pillars: [['Tongkat Ali Blend', 'Natural herbal extract paired with crisp mixed fruit.'], ['Cognitive Focus', 'Crafted for study, gaming, and late-night work.'], ['IP Award Winner', 'Malaysia Intellectual Property Award 2018.']],
      introBg: 'bg-[#6e171e] text-white border-t border-rose-300/20',
      certBg: 'bg-[#801c24] text-white border-t border-rose-300/20',
      listBg: 'bg-[#591218] text-white border-t border-rose-300/20',
      buyBg: 'bg-[#751820] text-white border-t border-rose-300/20',
      kickerCls: 'text-rose-200',
      chipCls: 'bg-rose-400/25 border border-rose-200/40 text-rose-100',
      statCls: 'text-gold-300',
      countryActive: 'bg-gold-400 text-navy-950',
      iconBox: 'bg-gold-400 text-navy-950',
      orderCard: 'bg-rose-400/15 border border-gold-300/40 text-white',
      orderBtn: 'bg-gold-400 hover:bg-gold-300 text-navy-950',
    },
  };

  function renderBrandCard(p, brandId) {
    const sp = splashProfile(p);
    if (brandId === 'big-bee') {
      return `
      <a href="#/product/${p.slug}" class="lift reveal group honey-card rounded-3xl p-5 flex flex-col">
        <div class="honey-card-stage rounded-2xl h-64 relative overflow-hidden flex items-center justify-center p-4">
          <div class="brand-honey-grid absolute inset-0 opacity-65 pointer-events-none"></div>
          ${renderSplashArtwork(p)}
          <img src="${splashSrc(p)}" alt="${esc(p.name)}" loading="lazy" class="relative z-10 ${canHeightCls(p)} w-auto object-contain can-shadow-glass group-hover:scale-110 group-hover:-rotate-3 transition duration-500" />
          <span class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 text-amber-800 border border-amber-300/60 shadow-sm text-[10px] font-extrabold uppercase tracking-wider z-20">${p.volume}</span>
        </div>
        <div class="pt-4 flex-1 flex flex-col">
          <span class="self-start px-2.5 py-0.5 rounded-full ${sp.badgeCls} border text-[10px] font-bold tracking-wide">${sp.tag}</span>
          <h3 class="font-display font-extrabold text-xl text-slate-900 mt-2.5">${esc(p.name)}</h3>
          <p class="text-slate-600 text-sm leading-relaxed mt-1.5 flex-1">${esc(p.shortDesc)}</p>
          <div class="mt-4 pt-4 border-t border-amber-200/70 flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-amber-800 group-hover:text-amber-600 transition">View details</span>
            <span class="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center group-hover:bg-amber-400 group-hover:text-slate-900 transition">→</span>
          </div>
        </div>
      </a>`;
    }
    if (brandId === 'spoti-boost') {
      return `
      <a href="#/product/${p.slug}" class="lift reveal group spoti-ice-card rounded-3xl p-5 flex flex-col">
        <div class="h-64 rounded-2xl relative overflow-hidden flex items-center justify-center p-4 bg-[radial-gradient(circle_at_50%_55%,rgba(56,189,248,0.28),rgba(224,242,254,0.45)_58%,rgba(255,255,255,0.75)_100%)] border border-white">
          <div class="spoti-condensation absolute inset-0 opacity-75 pointer-events-none"></div>
          ${renderSplashArtwork(p)}
          <img src="${splashSrc(p)}" alt="${esc(p.name)}" loading="lazy" class="relative z-10 ${canHeightCls(p)} w-auto object-contain can-shadow-glass group-hover:scale-110 group-hover:-rotate-3 transition duration-500" />
          <span class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-sky-950 text-cyan-200 text-[10px] font-bold uppercase tracking-wider z-20">${p.volume}</span>
        </div>
        <div class="pt-4 flex-1 flex flex-col">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="px-2.5 py-0.5 rounded-full bg-cyan-100 text-sky-900 text-[10px] font-bold uppercase tracking-wider">${p.type}</span>
            <span class="px-2.5 py-0.5 rounded-full ${sp.badgeCls} border text-[10px] font-bold tracking-wide">${sp.tag}</span>
          </div>
          <h3 class="font-display font-extrabold text-xl text-navy-950 mt-2.5">${esc(p.name)}</h3>
          <p class="text-slate-600 text-sm leading-relaxed mt-1.5 flex-1">${esc(p.shortDesc)}</p>
          <div class="mt-4 pt-4 border-t border-sky-200/70 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-sky-900">
            <span>View details</span>
            <span class="w-8 h-8 rounded-full bg-sky-950 text-cyan-300 flex items-center justify-center group-hover:bg-cyan-500 group-hover:text-white transition">→</span>
          </div>
        </div>
      </a>`;
    }
    return `
    <a href="#/product/${p.slug}" class="lift reveal group rounded-3xl bg-white/[0.08] border border-white/18 p-6 flex flex-col">
      <div class="h-64 rounded-2xl relative overflow-hidden flex items-center justify-center bg-[radial-gradient(circle_at_50%_55%,rgba(255,255,255,0.14),rgba(255,255,255,0.03)_58%,transparent_80%)]">
        ${renderSplashArtwork(p)}
        <img src="${splashSrc(p)}" alt="${esc(p.name)}" loading="lazy" class="relative z-10 ${canHeightCls(p)} w-auto object-contain can-shadow group-hover:scale-110 group-hover:-rotate-3 transition duration-500" />
        <span class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-gold-400 text-navy-950 text-[10px] font-extrabold uppercase tracking-wider z-20">${p.volume}</span>
      </div>
      <span class="self-start mt-4 px-2.5 py-0.5 rounded-full ${sp.badgeCls} border text-[10px] font-bold tracking-wide">${sp.tag}</span>
      <h3 class="font-display font-extrabold text-2xl text-white mt-2.5">${esc(p.name)}</h3>
      <p class="text-slate-200/90 text-sm leading-relaxed mt-2 flex-1">${esc(p.shortDesc)}</p>
      <div class="mt-5 pt-4 border-t border-white/15 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gold-300">
        <span>View full specs</span>
        <span class="group-hover:translate-x-1 transition">→</span>
      </div>
    </a>`;
  }

  function renderSpotiFourHero(list) {
    const order = ['spoti-isotonic', 'spoti-vitamin-c-orange', 'spoti-vitamin-c-lemon', 'spoti-mint-lemon'];
    const labels = {
      'spoti-isotonic': 'Isotonic',
      'spoti-vitamin-c-orange': 'Vit C Orange',
      'spoti-vitamin-c-lemon': 'Vit C Lemon',
      'spoti-mint-lemon': 'Mint & Lemon',
    };
    const four = order.map((s) => list.find((p) => p.slug === s)).filter(Boolean);
    const items = four.length ? four : list;
    const offsets = [
      'sm:translate-y-4 sm:-rotate-6 z-10 sm:-mr-2',
      'sm:-translate-y-2 sm:-rotate-2 z-20 sm:-mx-1',
      'sm:-translate-y-2 sm:rotate-2 z-30 sm:-mx-1',
      'sm:translate-y-4 sm:rotate-6 z-10 sm:-ml-2',
    ];
    return `
      <div class="relative w-full py-4">
        <div class="grid grid-cols-2 sm:flex sm:items-end sm:justify-center gap-4 sm:gap-1 relative z-20">
          ${items.map((item, idx) => `
            <a href="#/product/${item.slug}" class="group flex flex-col items-center relative ${offsets[idx] || ''}" aria-label="${esc(item.name)}">
              <img src="${splashSrc(item)}" alt="${esc(item.name)}" class="h-[195px] sm:h-[260px] lg:h-[295px] w-auto object-contain can-shadow-glass transition duration-500 group-hover:scale-110 group-hover:-translate-y-2" />
              <span class="mt-2 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-white/95 border border-sky-300 text-sky-950 text-[10px] font-bold shadow-sm">${labels[item.slug] || esc(item.name.replace('Spoti ', ''))}</span>
            </a>`).join('')}
        </div>
      </div>`;
  }

  function brandPage(brandId) {
    const b = brand(brandId);
    if (!b) return null;
    const list = S.products.filter((p) => p.brand === brandId);
    document.title = `${b.name} | Asia Big Power`;

    const cfg = BRAND_CFG[brandId] || BRAND_CFG['big-power'];
    const heroProducts = list.slice(0, 3);
    const leadCan = heroProducts[0];
    const leftCan = heroProducts[1];
    const rightCan = heroProducts[2];
    const renderCard = (p) => renderBrandCard(p, brandId);

    const heroDark = cfg.heroDark !== undefined ? cfg.heroDark : !cfg.light;
    const gridCols = list.length === 1 ? 'max-w-3xl mx-auto' : list.length === 2 ? 'sm:grid-cols-2 max-w-4xl mx-auto' : list.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-3';

    return `
    <!-- 1. Brand Hero Display + Nano Banana 3 Backdrop -->
    <section class="${cfg.heroCls} relative min-h-[82vh] flex items-center pt-28 pb-24 overflow-hidden">
      <img src="${cfg.scene}" alt="" aria-hidden="true" class="brand-scene-img absolute inset-0 w-full h-full object-cover ${brandId === 'big-power' ? 'object-right' : ''} ${cfg.sceneOpacity} pointer-events-none select-none" />
      <div class="absolute inset-0 ${cfg.heroScrimBrand} pointer-events-none" aria-hidden="true"></div>
      ${cfg.fxHtml}

      <div class="max-w-7xl mx-auto px-6 relative z-10 w-full">
        <div class="mb-8">${brandSwitcher(brandId, heroDark)}</div>
        <div class="grid lg:grid-cols-12 gap-10 items-center">
          <div class="${brandId === 'big-power' ? 'lg:col-span-6' : 'lg:col-span-5'} space-y-6">
            <div class="inline-flex items-center gap-3 px-4 py-2 rounded-full ${!heroDark ? 'bg-white/85 border border-sky-200/80 text-slate-900' : 'bg-white/12 border border-white/25 text-gold-300'} ${brandId === 'big-bee' ? 'border-amber-400/50 text-amber-800' : ''} backdrop-blur-md shadow-sm">
              <img src="${b.logo}" alt="${b.name}" class="h-9 w-auto bg-white rounded-full p-0.5" />
              <span class="text-xs font-extrabold uppercase tracking-[0.18em]">${cfg.kicker}</span>
            </div>
            <h1 class="font-display font-black text-5xl sm:text-6xl leading-[1.02] tracking-tight">${cfg.headline}</h1>
            <p class="${!heroDark ? 'text-slate-700' : 'text-slate-100/95'} text-lg leading-relaxed max-w-xl">${b.blurb}</p>
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <a href="#brand-lineup" class="px-7 py-3.5 rounded-full ${cfg.orderBtn} font-display font-bold text-xs uppercase tracking-wider shadow-xl transition hover:-translate-y-0.5">Explore ${list.length} ${list.length === 1 ? 'Drink' : 'Drinks'} ↓</a>
              <a href="#brand-buy" class="px-7 py-3.5 rounded-full ${!heroDark ? 'bg-white/85 hover:bg-white text-slate-900 border border-slate-300/70' : 'bg-white/12 hover:bg-white/22 text-white border border-white/25'} font-display font-bold text-xs uppercase tracking-wider backdrop-blur-md transition">Where To Buy</a>
            </div>
            ${brandId === 'big-power' ? `
            <div class="flex items-end gap-3 pt-3">
              ${leftCan ? `<a href="#/product/${leftCan.slug}" class="hover:-translate-y-1.5 transition"><img src="${splashSrc(leftCan)}" alt="${esc(leftCan.name)}" class="h-[145px] sm:h-[170px] w-auto object-contain can-shadow -rotate-6" /></a>` : ''}
              ${leadCan ? `<a href="#/product/${leadCan.slug}" class="hover:-translate-y-1.5 transition"><img src="${splashSrc(leadCan)}" alt="${esc(leadCan.name)}" class="h-[185px] sm:h-[215px] w-auto object-contain can-shadow" /></a>` : ''}
              ${rightCan ? `<a href="#/product/${rightCan.slug}" class="hover:-translate-y-1.5 transition"><img src="${splashSrc(rightCan)}" alt="${esc(rightCan.name)}" class="h-[145px] sm:h-[170px] w-auto object-contain can-shadow rotate-6" /></a>` : ''}
            </div>` : ''}
          </div>

          <!-- Multi-Can Splash Display (All 4 cans for Spoti Boost; Big Power keeps right 50% open for lion face; trio for others) -->
          ${brandId === 'big-power' ? `
          <div class="hidden lg:block lg:col-span-6" aria-hidden="true"></div>` : `
          <div class="lg:col-span-7 flex items-center justify-center relative min-h-[340px] sm:min-h-[430px]">
            ${brandId === 'spoti-boost'
              ? renderSpotiFourHero(list)
              : `
                ${brandId === 'big-bee' && leadCan ? renderSplashArtwork(leadCan, true) : ''}
                ${leftCan ? `<img src="${splashSrc(leftCan)}" alt="${esc(leftCan.name)}" class="hidden sm:block relative z-10 h-[250px] lg:h-[290px] w-auto object-contain can-shadow -rotate-12 -mr-10 opacity-95" />` : ''}
                ${leadCan ? `<img src="${splashSrc(leadCan)}" alt="${esc(leadCan.name)}" class="relative z-20 h-[340px] sm:h-[440px] w-auto object-contain ${!heroDark ? 'can-shadow-glass' : 'can-shadow'} animate-float" />` : ''}
                ${rightCan ? `<img src="${splashSrc(rightCan)}" alt="${esc(rightCan.name)}" class="hidden sm:block relative z-10 h-[250px] lg:h-[290px] w-auto object-contain can-shadow rotate-12 -ml-10 opacity-95" />` : ''}
              `}
          </div>`}
        </div>
      </div>
    </section>

    <!-- 2. Brief Brand Intro & Story -->
    <section class="${cfg.introBg} py-20 relative">
      <div class="max-w-7xl mx-auto px-6">
        <div class="grid lg:grid-cols-12 gap-10 items-center">
          <div class="lg:col-span-6 reveal space-y-4">
            <span class="text-xs font-extrabold uppercase tracking-[0.22em] ${cfg.kickerCls}">The ${esc(b.name)} Story</span>
            <h2 class="font-display font-black text-3xl sm:text-5xl tracking-tight leading-tight">${cfg.storyTitle}</h2>
            <p class="${cfg.light ? 'text-slate-600' : 'text-slate-200/90'} text-base sm:text-lg leading-relaxed">${cfg.storyBody}</p>
          </div>
          <div class="lg:col-span-6 grid sm:grid-cols-3 gap-4 reveal">
            ${cfg.pillars.map(([title, desc]) => `
              <div class="p-5 rounded-2xl ${cfg.light ? `bg-white border ${cfg.lightBorder || 'border-amber-200/80'} shadow-sm` : 'bg-white/[0.08] border border-white/16'}">
                <p class="font-display font-extrabold text-base ${cfg.statCls}">${title}</p>
                <p class="${cfg.light ? 'text-slate-600' : 'text-slate-200/85'} text-xs leading-relaxed mt-2">${desc}</p>
              </div>`).join('')}
          </div>
        </div>
      </div>
    </section>

    <!-- 3. Halal & Healthier Choice Section -->
    ${brandCertSection(b, list, cfg)}

    <!-- 4. Full Product Listing (Official Splash Mockups + Product-Type Splashes) -->
    <section id="brand-lineup" class="${cfg.listBg} py-24 relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-6 relative">
        <div class="mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4 reveal">
          <div>
            <span class="text-xs font-extrabold uppercase tracking-[0.22em] ${cfg.kickerCls}">Official Splash Lineup</span>
            <h2 class="font-display font-black text-3xl sm:text-5xl mt-2">Explore Every ${esc(b.name)} Drink</h2>
          </div>
          <span class="text-xs font-bold uppercase tracking-wider ${cfg.light ? 'text-slate-600' : 'text-slate-200/85'}">${list.length} ${list.length === 1 ? 'Product' : 'Products'}</span>
        </div>
        <div class="grid ${gridCols} gap-6 sm:gap-8">
          ${list.map(renderCard).join('')}
        </div>
      </div>
    </section>

    <!-- 5. Where Listed & Where To Buy -->
    <div id="brand-buy">${brandWhereToBuySection(b, cfg)}</div>

    ${ctaBand()}`;
  }

  function products(filter) {
    if (filter && filter.brand && brand(filter.brand)) {
      return brandPage(filter.brand);
    }
    let baseList = S.products;
    let title = 'All Drinks';
    if (filter && cat(filter)) {
      baseList = baseList.filter((p) => p.category === filter);
      title = cat(filter).name;
    }
    const tab = (href, label, active) =>
      `<a href="${href}" class="px-4 py-2.5 rounded-full text-sm font-semibold transition ${active ? 'bg-navy-950 text-gold-400' : 'bg-slate-50 border border-slate-200 text-slate-700 hover:border-gold-500'}">${label}</a>`;

    return `
    ${pageHero('Our Products', 'Drinks for every moment.', 'Energy, honey, isotonic and vitamin drinks — all JAKIM Halal certified, many carrying the Healthier Choice logo.')}
    <section class="bg-white text-navy-950 py-16 sm:py-20">
      <div class="max-w-7xl mx-auto px-6">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div class="flex flex-wrap gap-2">
            ${tab('#/products', `All (${S.products.length})`, !filter)}
            ${S.categories.map((c) => tab(`#/products/${c.id}`, `${c.name} (${S.products.filter((p) => p.category === c.id).length})`, filter === c.id)).join('')}
          </div>
          <div class="relative w-full lg:w-72">
            <span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">${icon('search', 'w-4 h-4')}</span>
            <input id="product-search" type="search" placeholder="Search drinks or flavours…" aria-label="Search drinks"
                   class="w-full pl-10 pr-4 py-2.5 rounded-full bg-slate-50 border border-slate-200 text-sm text-navy-950 placeholder-slate-400 focus:outline-none focus:border-gold-500" />
          </div>
        </div>
        <div class="flex flex-wrap gap-2 mb-10">
          ${S.brands.map((b) => `<a href="#/products/brand/${b.id}" class="flex items-center gap-2 pl-1.5 pr-3.5 py-1.5 rounded-full text-xs font-semibold transition ${filter && filter.brand === b.id ? 'bg-gold-400 text-navy-950' : 'bg-slate-50 border border-slate-200 text-slate-600 hover:border-gold-500'}"><img src="${b.logo}" alt="" class="h-6 w-6 object-contain" />${b.name}</a>`).join('')}
        </div>
        <h2 class="font-display font-black text-3xl mb-8">${esc(title)} <span id="products-count" class="text-slate-500 font-bold text-xl">· ${baseList.length}</span></h2>
        <div id="products-grid" class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">${baseList.map(productCard).join('')}</div>
        <div id="products-empty" class="hidden text-center py-16 rounded-3xl bg-slate-50 border border-slate-200">
          <p class="font-display font-bold text-xl text-navy-950">No matching drinks found.</p>
          <p class="text-slate-500 text-sm mt-1">Try another flavour name or clear your search filter.</p>
          <button type="button" id="products-reset" class="mt-5 px-6 py-2.5 rounded-full bg-navy-950 text-gold-400 font-display font-bold text-xs uppercase tracking-wider">Reset search</button>
        </div>
      </div>
    </section>
    ${ctaBand()}`;
  }

  function product(slug) {
    const p = S.products.find((x) => x.slug === slug);
    if (!p) return null;
    const c = cat(p.category);
    const b = brand(p.brand);
    const sp = splashProfile(p);
    const cfg = BRAND_CFG[p.brand] || BRAND_CFG['big-power'];
    const heroDark = cfg.heroDark !== undefined ? cfg.heroDark : !cfg.light;
    const siblingProducts = S.products.filter((x) => x.slug !== p.slug && x.brand === p.brand);
    const moreProducts = siblingProducts.length
      ? siblingProducts.slice(0, 4)
      : S.products.filter((x) => x.slug !== p.slug && x.category === p.category).slice(0, 4);
    const moreGridCols = moreProducts.length === 1 ? 'max-w-3xl' : moreProducts.length === 2 ? 'sm:grid-cols-2 max-w-4xl' : moreProducts.length === 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4';
    const bigPowerHero = p.brand === 'big-power';
    const lightBorder = cfg.lightBorder || 'border-amber-300/60';
    document.title = `${p.name} | ${b.name} | Asia Big Power`;

    return `
    <!-- 1. Brand-Themed Product Hero + Flavor-Specific Splash + Nano Banana Backdrop -->
    <section class="${cfg.heroCls} relative pt-28 pb-24 overflow-hidden">
      <img src="${cfg.scene}" alt="" aria-hidden="true" class="brand-scene-img absolute inset-0 w-full h-full object-cover ${bigPowerHero ? 'object-right' : ''} ${cfg.sceneOpacity} pointer-events-none select-none" />
      <div class="absolute inset-0 ${bigPowerHero ? cfg.heroScrimBrand : cfg.heroScrimProduct} pointer-events-none" aria-hidden="true"></div>
      ${cfg.fxHtml}

      <div class="max-w-7xl mx-auto px-6 relative z-10">
        <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest ${!heroDark ? 'text-slate-600' : 'text-slate-200/80'} mb-8">
          <a href="#/products" class="hover:underline transition">Products</a>
          <span>/</span>
          <a href="#/products/brand/${b.id}" class="${cfg.heroKickerCls || cfg.kickerCls} hover:underline transition">${esc(b.name)}</a>
          <span>/</span>
          <span class="${!heroDark ? 'text-slate-900' : 'text-white'}">${esc(p.name)}</span>
        </nav>

        <div class="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          ${bigPowerHero ? '' : `
          <div class="lg:col-span-5 flex items-center justify-center min-h-[380px] sm:min-h-[460px] relative py-4">
            ${renderSplashArtwork(p, true)}
            <img src="${splashSrc(p)}" alt="${esc(p.name)} can" class="relative z-10 h-[360px] sm:h-[460px] w-auto object-contain ${!heroDark ? 'can-shadow-glass' : 'can-shadow'} animate-float" />
          </div>`}

          <div class="${bigPowerHero ? 'lg:col-span-6' : 'lg:col-span-7'} space-y-6">
            ${bigPowerHero ? `
            <div class="flex items-center gap-4 pt-1">
              <img src="${splashSrc(p)}" alt="${esc(p.name)} can" class="h-[190px] sm:h-[225px] w-auto object-contain can-shadow shrink-0 animate-float" />
              <div class="space-y-3">` : ''}
            <div class="flex flex-wrap items-center gap-2.5">
              <a href="#/products/brand/${b.id}" class="inline-flex items-center gap-2.5 pr-3.5 pl-1.5 py-1.5 rounded-full ${!heroDark ? `bg-white/90 border ${lightBorder} text-slate-900` : 'bg-white/12 border border-white/25 text-white'} backdrop-blur-md transition hover:scale-105">
                <img src="${b.logo}" alt="${b.name} logo" class="h-8 w-8 object-contain bg-white rounded-full p-0.5" />
                <span class="text-xs font-extrabold uppercase tracking-wider">${esc(b.name)}</span>
              </a>
              <span class="px-4 py-1.5 rounded-full ${cfg.heroChipCls || cfg.chipCls} text-xs font-bold uppercase tracking-widest">${esc(p.type)}</span>
              <span class="px-3.5 py-1.5 rounded-full ${sp.badgeCls} border text-xs font-bold tracking-wide">${sp.tag}</span>
            </div>

            <h1 class="font-display font-black text-4xl sm:text-6xl tracking-tight leading-[1.04]">${esc(p.name)}</h1>
            <p class="${!heroDark ? 'text-slate-700' : 'text-slate-100/95'} text-base sm:text-lg leading-relaxed max-w-2xl">${esc(p.description)}</p>
            ${bigPowerHero ? '</div></div>' : ''}

            <div class="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-1">
              <div class="p-4 rounded-2xl ${!heroDark ? `bg-white/85 border ${lightBorder}` : 'bg-white/[0.08] border border-white/20 backdrop-blur-md'}">
                <p class="text-[11px] uppercase tracking-wider ${!heroDark ? 'text-slate-500' : 'text-slate-200/80'}">Can size</p>
                <p class="font-display font-extrabold text-xl mt-0.5">${p.volume}</p>
              </div>
              <div class="p-4 rounded-2xl ${!heroDark ? `bg-white/85 border ${lightBorder}` : 'bg-white/[0.08] border border-white/20 backdrop-blur-md'}">
                <p class="text-[11px] uppercase tracking-wider ${!heroDark ? 'text-slate-500' : 'text-slate-200/80'}">Category</p>
                <p class="font-display font-bold mt-0.5">${c.name}</p>
              </div>
              <div class="p-4 rounded-2xl ${!heroDark ? `bg-white/85 border ${lightBorder}` : 'bg-white/[0.08] border border-white/20 backdrop-blur-md'} col-span-2 sm:col-span-1">
                <p class="text-[11px] uppercase tracking-wider ${!heroDark ? 'text-slate-500' : 'text-slate-200/80'}">Brand</p>
                <p class="font-display font-bold mt-0.5">${b.name}</p>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-3">
              ${(p.halal || p.healthierChoice) ? `<div class="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-white shadow-sm">${badges(p, 'h-10')}</div>` : ''}
              ${p.awards.map((a) => `<span class="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-gold-400 text-navy-950 text-xs font-bold shadow-sm">${icon('trophy', 'w-4 h-4')} ${esc(a)}</span>`).join('')}
            </div>

            <div class="flex flex-wrap items-center gap-3 pt-2">
              <a href="#/contact?product=${encodeURIComponent(p.name)}" class="px-7 py-4 rounded-full ${cfg.orderBtn} font-display font-bold text-xs uppercase tracking-wider shadow-lg transition hover:-translate-y-0.5">Enquire about this drink →</a>
              <a href="#product-buy" class="px-6 py-4 rounded-full ${!heroDark ? `bg-white/85 hover:bg-white text-slate-900 border ${lightBorder}` : 'bg-white/12 hover:bg-white/22 text-white border border-white/25'} font-display font-bold text-xs uppercase tracking-wider backdrop-blur-md transition">Where to buy ↓</a>
            </div>
          </div>
          ${bigPowerHero ? '<div class="hidden lg:block lg:col-span-6" aria-hidden="true"></div>' : ''}
        </div>
      </div>
    </section>

    <!-- 2. Brand Craft & Highlights -->
    <section class="${cfg.introBg} py-20">
      <div class="max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-10 items-center">
        <div class="lg:col-span-6 reveal space-y-4">
          <span class="text-xs font-extrabold uppercase tracking-[0.22em] ${cfg.kickerCls}">${esc(b.name)} Craftsmanship</span>
          <h2 class="font-display font-black text-3xl sm:text-4xl tracking-tight leading-tight">${cfg.storyTitle}</h2>
          <p class="${cfg.light ? 'text-slate-600' : 'text-slate-200/90'} text-base leading-relaxed">${cfg.storyBody}</p>
        </div>
        <div class="lg:col-span-6 grid sm:grid-cols-3 gap-4 reveal">
          ${cfg.pillars.map(([title, desc]) => `
            <div class="p-5 rounded-2xl ${cfg.light ? `bg-white border ${cfg.lightBorder || 'border-amber-200/80'} shadow-sm` : 'bg-white/[0.08] border border-white/16'}">
              <p class="font-display font-extrabold text-base ${cfg.statCls}">${title}</p>
              <p class="${cfg.light ? 'text-slate-600' : 'text-slate-200/85'} text-xs leading-relaxed mt-2">${desc}</p>
            </div>`).join('')}
        </div>
      </div>
    </section>

    <!-- 3. Halal & Healthier Choice Certifications -->
    ${brandCertSection(b, [p], cfg)}

    <!-- 4. More Drinks From This Brand -->
    ${moreProducts.length ? `
    <section class="${cfg.listBg} py-20 relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-6">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span class="text-xs font-extrabold uppercase tracking-[0.22em] ${cfg.kickerCls}">${siblingProducts.length ? `More From ${esc(b.name)}` : 'Similar Drinks'}</span>
            <h2 class="font-display font-black text-3xl sm:text-4xl mt-1">You Might Also Like</h2>
          </div>
          <a href="#/products/brand/${b.id}" class="text-xs font-bold uppercase tracking-wider ${cfg.kickerCls} hover:underline">View full ${esc(b.name)} page →</a>
        </div>
        <div class="grid ${moreGridCols} gap-6">${moreProducts.map((item) => renderBrandCard(item, item.brand)).join('')}</div>
      </div>
    </section>` : ''}

    <!-- 5. Where To Buy -->
    <div id="product-buy">${brandWhereToBuySection(b, cfg)}</div>
    ${ctaBand()}`;
  }

  function about() {
    return `
    ${pageHero('About Asia Big Power', 'From humble beginnings to a global Malaysian brand.', 'Our journey since 2000 has been defined by resilience and innovation.')}
    <section class="bg-white text-navy-950 py-20">
      <div class="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-6">
        <div class="reveal rounded-3xl bg-navy-950 text-white p-10">
          ${eyebrow('Our Vision', true)}
          <p class="font-display font-black text-3xl mt-3 leading-tight">${C.vision}</p>
        </div>
        <div class="reveal rounded-3xl bg-gold-400 text-navy-950 p-10">
          <span class="text-xs font-extrabold uppercase tracking-[0.22em] text-navy-800">Our Mission</span>
          <p class="font-display font-black text-3xl mt-3 leading-tight">${C.mission}</p>
        </div>
      </div>
    </section>

    <section class="bg-slate-50 text-navy-950 py-20">
      <div class="max-w-4xl mx-auto px-6">
        <div class="reveal text-center mb-14">${eyebrow('Our Story')}<h2 class="font-display font-black text-4xl mt-2">The Journey</h2></div>
        <ol class="relative border-l-2 border-gold-400 ml-4 space-y-10">
          ${S.timeline.map((t, i) => `
            <li class="reveal pl-10 relative">
              <span class="absolute -left-[19px] top-0 w-9 h-9 rounded-full bg-navy-950 text-gold-400 font-display font-black flex items-center justify-center">${i + 1}</span>
              <p class="text-xs font-bold uppercase tracking-wider text-gold-700">${t.label}</p>
              <h3 class="font-display font-extrabold text-2xl mt-1">${t.title}</h3>
              <p class="text-slate-600 leading-relaxed mt-2">${t.text}</p>
            </li>`).join('')}
        </ol>
      </div>
    </section>

    <section class="bg-navy-glow py-20">
      <div class="max-w-7xl mx-auto px-6">
        <div class="reveal mb-12">${eyebrow('Journey of Excellence', true)}<h2 class="font-display font-black text-4xl text-white mt-2">Awards &amp; Recognition</h2></div>
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          ${S.awards.map((a) => `
            <div class="reveal p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md">
              <span class="w-11 h-11 rounded-xl bg-gold-400 text-navy-950 flex items-center justify-center">${icon('trophy', 'w-5 h-5')}</span>
              <p class="font-display font-bold text-white text-lg mt-4">${a.title}</p>
              <p class="text-slate-400 text-sm mt-1.5 leading-relaxed">${a.text}</p>
            </div>`).join('')}
        </div>
      </div>
    </section>

    <section class="bg-white text-navy-950 py-20">
      <div class="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-8">
        <div class="reveal rounded-3xl border border-slate-200 p-8 flex gap-6 items-start">
          <img src="images/halal-malaysia.webp" alt="JAKIM Halal Malaysia" class="h-24 w-24 shrink-0" loading="lazy" />
          <div>
            <h3 class="font-display font-extrabold text-2xl">Malaysian Halal Certified</h3>
            <p class="text-slate-600 leading-relaxed mt-2">Our entire production process adheres to the strictest Shariah requirements. We are proud to be certified by JAKIM, ensuring every product meets the highest religious and hygiene standards.</p>
          </div>
        </div>
        <div class="reveal rounded-3xl border border-slate-200 p-8 flex gap-6 items-start">
          <img src="images/healthier-choice-malaysia.webp" alt="Healthier Choice Malaysia" class="h-20 w-auto shrink-0" loading="lazy" />
          <div>
            <h3 class="font-display font-extrabold text-2xl">Healthier Choice Certified</h3>
            <p class="text-slate-600 leading-relaxed mt-2">Many of our products carry the "Healthier Choice" logo from the Ministry of Health Malaysia — lower in sugar and quality tested.</p>
          </div>
        </div>
      </div>
    </section>
    ${ctaBand()}`;
  }

  function network() {
    return `
    ${pageHero('Our Network', 'Malaysian roots, international standards.', 'Fuelling accessibility across Malaysia and beyond through strong retail, distribution and export partnerships.')}
    <section class="bg-white text-navy-950 py-20">
      <div class="max-w-7xl mx-auto px-6">
        <div class="reveal mb-10">${eyebrow('Domestic Market')}<h2 class="font-display font-black text-4xl mt-2">Across Malaysia</h2></div>
        <div class="grid sm:grid-cols-3 gap-5">
          ${S.domestic.map((d) => `
            <div class="reveal rounded-3xl bg-slate-50 border border-slate-200 p-8">
              <p class="font-display font-black text-5xl text-gold-700">${d.value}</p>
              <p class="mt-2 font-semibold text-slate-700">${d.label}</p>
            </div>`).join('')}
        </div>
      </div>
    </section>
    <section class="bg-navy-glow py-20">
      <div class="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
        <div class="reveal">
          ${eyebrow('International Reach', true)}
          <h2 class="font-display font-black text-4xl text-white mt-2">Beyond the Borders</h2>
          <p class="text-slate-300 text-lg leading-relaxed mt-4">From our headquarters in Selangor, Asia Big Power drinks reach customers across Southeast Asia, South Asia, China, the Middle East and Africa.</p>
          <div class="flex flex-wrap gap-2.5 mt-8">
            ${S.countries.map((c) => `<span class="px-4 py-2 rounded-full ${c === 'Malaysia' ? 'bg-gold-400 text-navy-950' : 'bg-white/10 border border-white/15 text-white'} text-sm font-semibold">${c}</span>`).join('')}
          </div>
          <a href="#/partners" class="inline-block mt-10 px-7 py-4 rounded-full bg-gold-400 hover:bg-gold-300 text-navy-950 font-display font-bold text-sm transition">Become a partner</a>
        </div>
        <div class="reveal relative">
          <div class="absolute -inset-4 bg-blue-600/20 blur-3xl rounded-full"></div>
          <img src="images/export-map.webp" alt="Map of Asia Big Power export markets: from Malaysia to Singapore, Brunei, Indonesia, the Philippines, Vietnam, Cambodia, Myanmar, China, Sri Lanka, Dubai and Nigeria" width="2000" height="936" loading="lazy" class="relative rounded-3xl border border-white/10 w-full" />
        </div>
      </div>
    </section>
    ${ctaBand()}`;
  }

  function gallery() {
    return `
    ${pageHero('Visual Gallery', 'Behind every can.', 'The people, places and production behind Asia Big Power beverages.')}
    <section class="bg-white text-navy-950 py-20">
      <div class="max-w-7xl mx-auto px-6">
        <div class="grid md:grid-cols-2 gap-6">
          ${S.gallery.map((g) => `
            <figure class="reveal group relative rounded-3xl overflow-hidden ${g.contain ? 'bg-navy-glow' : 'bg-slate-100'} aspect-[4/3]">
              <img src="${g.image}" alt="${g.title}" loading="lazy" class="w-full h-full ${g.contain ? 'object-contain p-8 can-shadow' : 'object-cover'} group-hover:scale-105 transition duration-700" />
              <figcaption class="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-navy-950/90 to-transparent text-white">
                <p class="font-display font-bold text-xl">${g.title}</p>
                <p class="text-sm text-slate-300">${g.text}</p>
              </figcaption>
            </figure>`).join('')}
        </div>
        <h2 class="font-display font-black text-3xl mt-20 mb-8">The Range</h2>
        <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
          ${S.products.map((p) => `
            <a href="#/product/${p.slug}" class="reveal group rounded-2xl glass-product-thumb p-3 flex items-center justify-center aspect-[3/5]">
              <img src="${p.image}" alt="${esc(p.name)}" loading="lazy" class="relative z-10 max-h-full w-auto can-shadow-glass group-hover:scale-110 transition duration-500" />
            </a>`).join('')}
        </div>
      </div>
    </section>`;
  }

  function eventsPage(activeCategory = '') {
    const all = getAllEvents();
    const cats = ['All', ...new Set(all.map((p) => p.category))];
    const filtered = activeCategory && activeCategory !== 'All' ? all.filter((p) => p.category === activeCategory) : all;
    const [lead, ...rest] = filtered;
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

    // Publishing tools stay hidden from visitors; staff open #/events?upload=1
    const staffMode = /[?&]upload=1\b/.test(location.hash);
    const uploadBtn = !staffMode ? '' : `
      <button type="button" id="open-event-upload" class="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gold-400 hover:bg-gold-300 text-navy-950 font-display font-bold text-xs uppercase tracking-wider shadow-xl shadow-gold-400/20 transition hover:-translate-y-0.5">
        ${icon('camera', 'w-4 h-4')} Upload Event &amp; Photos
      </button>`;

    return `
    ${pageHero('Events & Newsletter', 'Moments, launches & community updates.', 'Sponsorships, roadshows, awards and product news from Asia Big Power.', uploadBtn)}

    <section class="bg-slate-50 text-navy-950 py-16 sm:py-20">
      <div class="max-w-7xl mx-auto px-6 space-y-10">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="flex flex-wrap gap-2" role="group" aria-label="Event categories">
            ${cats.map((c) => {
              const active = (!activeCategory && c === 'All') || activeCategory === c;
              return `<button type="button" data-event-cat="${esc(c)}" aria-pressed="${active}" class="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition ${active ? 'bg-navy-950 text-gold-400' : 'bg-white border border-slate-200 text-slate-700 hover:border-gold-500'}">${esc(c)}</button>`;
            }).join('')}
          </div>
          <p class="text-xs font-semibold text-slate-500">${filtered.length} ${filtered.length === 1 ? 'update' : 'updates'}</p>
        </div>

        ${lead ? eventCard(lead, true) : ''}
        ${rest.length ? `<div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">${rest.map((ev) => eventCard(ev, false)).join('')}</div>` : ''}
        ${newsletterBanner()}
      </div>
    </section>

    <!-- Upload Event / Newsletter Modal -->
    <div id="event-modal" class="hidden fixed inset-0 z-50 bg-navy-950/80 backdrop-blur-sm p-4 flex items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="event-modal-title">
      <div class="bg-white text-navy-950 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-slate-200 relative">
        <div class="flex items-start justify-between gap-4 mb-5">
          <div>
            <span class="text-[11px] font-extrabold uppercase tracking-[0.2em] text-gold-700">Newsletter Publisher</span>
            <h2 id="event-modal-title" class="font-display font-black text-2xl sm:text-3xl mt-1">Upload Latest Event</h2>
            <p class="text-xs text-slate-500 mt-1">Publishes immediately in this browser preview; copy the generated snippet to save permanently into <code class="px-1.5 py-0.5 rounded bg-slate-100">js/data.js</code>.</p>
          </div>
          <button type="button" id="close-event-upload" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition" aria-label="Close modal">
            ${icon('close', 'w-4 h-4')}
          </button>
        </div>

        <form id="event-upload-form" class="space-y-4">
          <div>
            <span class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Event Cover Photo &amp; Gallery</span>
            <label id="event-dropzone" class="flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border-2 border-dashed border-slate-300 hover:border-gold-500 bg-slate-50 cursor-pointer transition text-center">
              <span class="w-10 h-10 rounded-full bg-gold-400/20 text-gold-700 flex items-center justify-center">${icon('camera', 'w-5 h-5')}</span>
              <span class="text-sm font-semibold text-navy-950">Click or drop event photos here</span>
              <span class="text-xs text-slate-400">PNG, JPG or WebP · First photo is the cover, additional photos appear in the story gallery</span>
              <input id="event-photo-input" type="file" accept="image/*" multiple class="sr-only" />
            </label>
            <div id="event-photo-preview" class="hidden grid-cols-3 sm:grid-cols-4 gap-2.5 mt-3"></div>
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <label class="block"><span class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Event Title *</span>
              <input name="title" type="text" required placeholder="e.g. Penang Bridge Marathon 2026" class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-gold-500" /></label>
            <label class="block"><span class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Category</span>
              <select name="category" class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-gold-500">
                <option>Events</option>
                <option>Community</option>
                <option>Product Launch</option>
                <option>Awards</option>
                <option>Innovation</option>
                <option>Global</option>
              </select></label>
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <label class="block"><span class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Date</span>
              <input name="date" type="text" value="${esc(today)}" class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-gold-500" /></label>
            <label class="block"><span class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Location</span>
              <input name="location" type="text" placeholder="e.g. Penang, Malaysia" class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-gold-500" /></label>
          </div>

          <label class="block"><span class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Short Newsletter Summary *</span>
            <input name="excerpt" type="text" required placeholder="One-line highlight shown on the event card..." class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-gold-500" /></label>

          <label class="block"><span class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Full Event Story *</span>
            <textarea name="body" rows="4" required placeholder="Write the event recap or announcement (blank lines separate paragraphs)..." class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-gold-500"></textarea></label>

          <p id="event-upload-error" class="hidden text-xs font-semibold text-red-600"></p>

          <div class="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button type="button" id="cancel-event-upload" class="px-5 py-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-display font-bold text-xs uppercase tracking-wider transition">Cancel</button>
            <button type="submit" class="px-6 py-3 rounded-full bg-navy-950 hover:bg-navy-800 text-gold-400 font-display font-bold text-xs uppercase tracking-wider shadow-lg transition">Publish Event</button>
          </div>
        </form>
      </div>
    </div>`;
  }

  function post(slug) {
    const all = getAllEvents();
    const p = all.find((x) => x.slug === slug);
    if (!p) return null;
    document.title = `${p.title} | Asia Big Power`;
    const related = all.filter((x) => x.slug !== p.slug).slice(0, 3);
    const imgSrc = p.image || 'images/klcc-night.webp';

    return `
    <section class="bg-navy-glow pt-28 sm:pt-32 pb-16">
      <div class="max-w-4xl mx-auto px-6">
        <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400">
          <a href="#/events" class="text-gold-400 hover:text-gold-300 transition">← Events &amp; News</a>
          <span>/</span>
          <span class="text-slate-300 truncate">${esc(p.category)}</span>
        </nav>
        <div class="flex flex-wrap items-center gap-4 mt-6 text-sm text-slate-300">
          <span class="px-3 py-1 rounded-full bg-gold-400/15 border border-gold-400/35 text-gold-300 text-xs font-bold uppercase tracking-wider">${esc(p.category)}</span>
          <span class="inline-flex items-center gap-1.5">${icon('calendar', 'w-4 h-4 text-gold-400')} ${esc(p.date)}</span>
          ${p.location ? `<span class="inline-flex items-center gap-1.5">${icon('pin', 'w-4 h-4 text-gold-400')} ${esc(p.location)}</span>` : ''}
        </div>
        <h1 class="font-display font-black text-4xl sm:text-5xl text-white tracking-tight mt-4">${esc(p.title)}</h1>
      </div>
    </section>

    <article class="bg-white text-slate-700 py-14 sm:py-16">
      <div class="max-w-4xl mx-auto px-6 space-y-8">
        <div class="rounded-3xl overflow-hidden ${p.contain ? 'bg-navy-glow p-8 flex justify-center' : 'bg-slate-100'} border border-slate-200 max-h-[480px]">
          <img src="${imgSrc}" alt="${esc(p.title)}" class="${p.contain ? 'max-h-96 w-auto can-shadow' : 'w-full h-full object-cover'}" />
        </div>

        <div class="max-w-3xl mx-auto space-y-5 text-lg leading-relaxed">
          ${p.body.map((para) => `<p>${esc(para)}</p>`).join('')}
        </div>

        ${p.gallery && p.gallery.length ? `
          <div class="pt-4">
            <h2 class="font-display font-extrabold text-xl text-navy-950 mb-4">Event Photos</h2>
            <div class="grid sm:grid-cols-2 gap-4">
              ${p.gallery.map((src, idx) => `<img src="${src}" alt="${esc(p.title)} photo ${idx + 2}" class="rounded-2xl border border-slate-200 w-full h-64 object-cover" loading="lazy" />`).join('')}
            </div>
          </div>` : ''}

        ${p.custom ? `
          <div class="rounded-2xl bg-slate-50 border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
            <p class="text-sm text-slate-600">This update is saved locally in your browser preview.</p>
            <button type="button" data-copy-event="${esc(p.slug)}" class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-navy-950 text-gold-400 text-xs font-bold uppercase tracking-wider">${icon('copy', 'w-3.5 h-3.5')} Copy js/data.js Snippet</button>
          </div>` : ''}

        ${newsletterBanner()}
      </div>
    </article>

    ${related.length ? `
    <section class="bg-slate-50 text-navy-950 py-16">
      <div class="max-w-7xl mx-auto px-6">
        <h2 class="font-display font-black text-3xl mb-8">More Events &amp; Updates</h2>
        <div class="grid md:grid-cols-3 gap-6">${related.map((ev) => eventCard(ev, false)).join('')}</div>
      </div>
    </section>` : ''}`;
  }

  // ---------- Distributors & Export ----------
  function partners() {
    const T = S.trade;
    const onReq = '<span class="text-slate-500">On request</span>';
    const exportMarkets = S.countries.filter((c) => c !== 'Malaysia');
    const facts = [
      [String(new Date().getFullYear() - C.founded) + ' years', 'Manufacturing in Seri Kembangan since ' + C.founded],
      [String(S.brands.length) + ' brands', S.products.length + ' drinks across energy, honey and isotonic'],
      [String(exportMarkets.length) + ' markets', 'Exported across Asia, the Middle East and Africa'],
      ['JAKIM Halal', 'MS 1500 certified, with GMP and HACCP'],
    ];
    const steps = [
      ['Send an enquiry', 'Tell us your company, market and the brands you want to carry.'],
      ['Get pricing', 'Our sales team replies with a price list, pack details and certificates.'],
      ['Agree terms', 'We confirm order volume, labelling and delivery or shipping terms.'],
      ['First order', 'Production is scheduled and stock is delivered or shipped to you.'],
    ];
    const brandsWithCount = S.brands.map((b) => ({ ...b, n: S.products.filter((p) => p.brand === b.id).length }));
    return `
    <section class="bg-navy-glow relative pt-32 pb-16 sm:pb-20 overflow-hidden text-white">
      <div class="max-w-7xl mx-auto px-6 relative grid lg:grid-cols-12 gap-10 items-center">
        <div class="lg:col-span-7">
          ${eyebrow('Distributors & Export', true)}
          <h1 class="font-display font-black text-4xl sm:text-6xl tracking-tight mt-3">Carry Malaysia's energy, honey and isotonic drinks.</h1>
          <p class="text-slate-300 text-lg leading-relaxed mt-5 max-w-2xl">Asia Big Power supplies distributors and wholesalers across Malaysia and importers in ${exportMarkets.length} export markets. Halal-certified, made in Seri Kembangan since ${C.founded}.</p>
          <div class="flex flex-wrap gap-3 mt-8">
            <a href="#partner-enquiry" class="px-7 py-4 rounded-full bg-gold-400 hover:bg-gold-300 text-navy-950 font-display font-bold text-sm transition">Send a partner enquiry</a>
            <a href="#partner-range" class="px-7 py-4 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white font-display font-bold text-sm transition">See the range</a>
          </div>
        </div>
        <div class="lg:col-span-5 flex items-end justify-center gap-1" aria-hidden="true">
          ${['tiger-power-325', 'big-power', 'big-bee-honey', 'spoti-vitamin-c-orange'].map((slug, i) => {
            const p = S.products.find((x) => x.slug === slug);
            return p ? `<img src="${p.image}" alt="" class="${i === 1 ? 'h-56 sm:h-72' : 'h-44 sm:h-56'} w-auto object-contain can-shadow ${i === 0 ? '-rotate-6 -mr-3' : i === 3 ? 'rotate-6 -ml-3' : ''}" />` : '';
          }).join('')}
        </div>
      </div>
    </section>

    <section class="bg-white text-navy-950 py-16">
      <div class="max-w-7xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
        ${facts.map(([big, small]) => `
          <div class="border-t-4 border-gold-400 pt-5">
            <p class="font-display font-black text-3xl sm:text-4xl tracking-tight">${big}</p>
            <p class="text-slate-600 mt-2 leading-snug">${small}</p>
          </div>`).join('')}
      </div>
    </section>

    <section class="bg-slate-50 text-navy-950 py-20">
      <div class="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-6">
        <div class="rounded-3xl bg-white border border-slate-200 p-8 sm:p-10">
          <p class="font-display font-bold text-gold-700">For Malaysia</p>
          <h2 class="font-display font-black text-3xl mt-2">Distributors &amp; wholesalers</h2>
          <p class="text-slate-600 leading-relaxed mt-4">Supply sundry shops, mamak stalls, petrol stations, gyms and regional retailers with brands Malaysians already know. Stock ships from our plant in Seri Kembangan.</p>
          <ul class="mt-6 space-y-3 text-slate-700">
            <li class="flex gap-3">${icon('check', 'w-5 h-5 text-gold-700 shrink-0 mt-0.5')} Five brands across energy, honey and isotonic, so one supplier covers the chiller</li>
            <li class="flex gap-3">${icon('check', 'w-5 h-5 text-gold-700 shrink-0 mt-0.5')} JAKIM Halal on every drink; Healthier Choice on selected drinks</li>
            <li class="flex gap-3">${icon('check', 'w-5 h-5 text-gold-700 shrink-0 mt-0.5')} Direct line to our sales team for pricing and stock</li>
          </ul>
        </div>
        <div class="rounded-3xl bg-navy-950 text-white p-8 sm:p-10 relative overflow-hidden">
          <img src="images/export-map.webp" alt="" aria-hidden="true" class="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none" />
          <div class="relative">
            <p class="font-display font-bold text-gold-400">For export</p>
            <h2 class="font-display font-black text-3xl mt-2">Importers &amp; overseas distributors</h2>
            <p class="text-slate-300 leading-relaxed mt-4">Our drinks already reach ${exportMarkets.length} markets. We work with importers who want Halal-certified Malaysian beverages for their region.</p>
            <div class="flex flex-wrap gap-2 mt-6">
              ${exportMarkets.map((c) => `<span class="px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm">${esc(c)}</span>`).join('')}
            </div>
            <p class="text-slate-300 mt-6">Your country not listed? We welcome enquiries from new markets.</p>
          </div>
        </div>
      </div>
    </section>

    <section id="partner-range" class="bg-white text-navy-950 py-20">
      <div class="max-w-7xl mx-auto px-6">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 class="font-display font-black text-3xl sm:text-4xl tracking-tight">The range for trade</h2>
            <p class="text-slate-600 mt-2 max-w-2xl">${S.products.length} drinks in ${S.brands.length} brands. Pack and shelf-life details are confirmed with every price list.</p>
          </div>
          <p class="text-sm text-slate-600"><strong class="text-navy-950">Minimum order:</strong> ${T.moq ? esc(T.moq) : 'on request'}</p>
        </div>
        <div class="overflow-x-auto rounded-2xl border border-slate-200">
          <table class="trade-table w-full text-left text-sm">
            <thead class="bg-slate-50 text-slate-600">
              <tr><th class="p-4 font-semibold">Drink</th><th class="p-4 font-semibold">Brand</th><th class="p-4 font-semibold">Can size</th><th class="p-4 font-semibold">Carton</th><th class="p-4 font-semibold">Shelf life</th><th class="p-4 font-semibold">Marks</th></tr>
            </thead>
            <tbody>
              ${brandsWithCount.map((b) => S.products.filter((p) => p.brand === b.id).map((p) => `
                <tr class="border-t border-slate-200">
                  <td class="p-4"><a href="#/product/${p.slug}" class="flex items-center gap-3 font-semibold hover:text-gold-700"><img src="${p.image}" alt="" loading="lazy" class="h-12 w-auto object-contain" />${esc(p.name)}</a></td>
                  <td class="p-4" data-l="Brand">${esc(b.name)}</td>
                  <td class="p-4" data-l="Can size">${esc(p.volume)}</td>
                  <td class="p-4" data-l="Carton">${p.carton || T.cartonDefault ? esc(p.carton || T.cartonDefault) : onReq}</td>
                  <td class="p-4" data-l="Shelf life">${p.shelfLife || T.shelfLifeDefault ? esc(p.shelfLife || T.shelfLifeDefault) : onReq}</td>
                  <td class="p-4" data-l="Marks">${[p.halal ? 'Halal' : '', p.healthierChoice ? 'Healthier Choice' : ''].filter(Boolean).join(' · ') || '—'}</td>
                </tr>`).join('')).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="bg-slate-50 text-navy-950 py-20">
      <div class="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12">
        <div>
          <h2 class="font-display font-black text-3xl sm:text-4xl tracking-tight">Certificates</h2>
          <p class="text-slate-600 mt-2">Copies are sent with every price list. Tick "Certificates" in the enquiry form to receive them.</p>
          <div class="grid sm:grid-cols-2 gap-4 mt-8">
            ${T.certificates.map((c) => `
              <div class="rounded-2xl bg-white border border-slate-200 p-5 flex items-center gap-4">
                ${c.logo ? `<img src="${c.logo}" alt="" class="h-12 w-12 object-contain shrink-0" />` : `<span class="h-12 w-12 rounded-full bg-navy-950 text-gold-400 flex items-center justify-center shrink-0">${icon('check', 'w-5 h-5')}</span>`}
                <div>
                  <p class="font-display font-bold">${esc(c.name)}</p>
                  <p class="text-sm text-slate-600">${esc(c.detail)}</p>
                  ${c.pdf ? `<a href="${c.pdf}" class="text-sm font-semibold text-gold-700 hover:underline">Download PDF</a>` : ''}
                </div>
              </div>`).join('')}
          </div>
        </div>
        <div>
          <h2 class="font-display font-black text-3xl sm:text-4xl tracking-tight">How it works</h2>
          <ol class="mt-8 space-y-6">
            ${steps.map(([t, d], i) => `
              <li class="flex gap-5">
                <span class="w-10 h-10 rounded-full bg-gold-400 text-navy-950 font-display font-black flex items-center justify-center shrink-0">${i + 1}</span>
                <div><p class="font-display font-bold text-lg">${t}</p><p class="text-slate-600 mt-1">${d}</p></div>
              </li>`).join('')}
          </ol>
        </div>
      </div>
    </section>

    <section id="partner-enquiry" class="bg-navy-950 text-white py-20">
      <div class="max-w-4xl mx-auto px-6">
        <h2 class="font-display font-black text-3xl sm:text-4xl tracking-tight">Send a partner enquiry</h2>
        <p class="text-slate-300 mt-2">Our sales team replies by email or WhatsApp. This form prepares an email to ${esc(C.email)}.</p>
        <form data-form="partner" class="partner-form mt-8 grid sm:grid-cols-2 gap-5">
          <label class="block"><span class="pf-label">Company name</span><input name="company" required autocomplete="organization" class="pf-input" /></label>
          <label class="block"><span class="pf-label">Your name</span><input name="name" required autocomplete="name" class="pf-input" /></label>
          <label class="block"><span class="pf-label">Email</span><input name="email" type="email" required autocomplete="email" class="pf-input" /></label>
          <label class="block"><span class="pf-label">Phone or WhatsApp</span><input name="phone" type="tel" autocomplete="tel" class="pf-input" /></label>
          <label class="block"><span class="pf-label">Country</span><input name="country" required autocomplete="country-name" value="Malaysia" class="pf-input" /></label>
          <label class="block"><span class="pf-label">Business type</span>
            <select name="business" class="pf-input">
              <option>Distributor</option><option>Wholesaler</option><option>Importer</option><option>Retail chain</option><option>Other</option>
            </select></label>
          <fieldset class="sm:col-span-2">
            <legend class="pf-label">Brands you are interested in</legend>
            <div class="flex flex-wrap gap-2">
              ${S.brands.map((b) => `<label class="pf-chip"><input type="checkbox" name="brands" value="${esc(b.name)}" class="sr-only peer" /><span>${esc(b.name)}</span></label>`).join('')}
            </div>
          </fieldset>
          <fieldset class="sm:col-span-2">
            <legend class="pf-label">Please send me</legend>
            <div class="flex flex-wrap gap-2">
              ${['Price list', 'Certificates', 'Samples'].map((x) => `<label class="pf-chip"><input type="checkbox" name="wants" value="${x}" class="sr-only peer" ${x === 'Price list' ? 'checked' : ''} /><span>${x}</span></label>`).join('')}
            </div>
          </fieldset>
          <label class="block sm:col-span-2"><span class="pf-label">Expected monthly volume (optional)</span><input name="volume" placeholder="e.g. 500 cartons or 1 container" class="pf-input" /></label>
          <label class="block sm:col-span-2"><span class="pf-label">Message (optional)</span><textarea name="message" rows="4" class="pf-input" placeholder="Where you sell, current brands you carry, delivery location"></textarea></label>
          <div class="sm:col-span-2">
            <button type="submit" class="w-full sm:w-auto px-8 py-4 rounded-full bg-gold-400 hover:bg-gold-300 text-navy-950 font-display font-bold transition">Prepare enquiry email</button>
            <p class="form-feedback hidden mt-4 text-sm text-navy-950 bg-gold-400 rounded-2xl px-4 py-3 font-medium"></p>
          </div>
        </form>
      </div>
    </section>`;
  }

  function contact(params) {
    const pre = params.get('product') || '';
    return `
    ${pageHero('Contact Us', "Let's talk.", "Whether it's a new partnership or a simple question, we're ready to listen.")}
    <section class="bg-slate-50 text-navy-950 py-20">
      <div class="max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-10 items-start">
        <div class="lg:col-span-5 space-y-4">
          ${[
            ['pin', 'Headquarters', C.address, null],
            ['phone', 'Office line', C.phone, C.phoneHref],
            ['mail', 'Email', C.email, `mailto:${C.email}`],
          ].map(([ic, label, value, href]) => `
            <div class="p-5 rounded-2xl bg-white border border-slate-200 flex items-start gap-4">
              <div class="w-11 h-11 rounded-xl bg-navy-950 text-gold-400 flex items-center justify-center shrink-0">${icon(ic, 'w-5 h-5')}</div>
              <div>
                <p class="font-display font-bold">${label}</p>
                ${href ? `<a href="${href}" class="text-sm text-slate-600 hover:text-gold-700 mt-0.5 block">${value}</a>` : `<p class="text-sm text-slate-600 mt-0.5">${value}</p>`}
              </div>
            </div>`).join('')}
          <div id="map-slot" class="w-full h-64 rounded-2xl border border-slate-200 bg-slate-100 overflow-hidden">
            <button type="button" data-load-map class="w-full h-full flex flex-col items-center justify-center gap-2 text-navy-950 hover:bg-slate-200 transition">
              ${icon('pin', 'w-6 h-6 text-gold-700')}
              <span class="font-display font-bold">Show map</span>
              <span class="text-sm text-slate-600">Loads Google Maps</span>
            </button>
          </div>
        </div>

        <div class="lg:col-span-7 bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-xl shadow-slate-200/60">
          <h2 class="font-display font-black text-3xl">Send an enquiry</h2>
          <p class="text-slate-500 text-sm mt-1">This prepares an email addressed directly to ${C.email}.</p>
          <form data-form="contact" class="space-y-5 mt-6">
            <div class="grid sm:grid-cols-2 gap-5">
              <label class="block"><span class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Full name</span>
                <input name="name" type="text" autocomplete="name" required placeholder="Your name" class="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-gold-500" /></label>
              <label class="block"><span class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Phone (optional)</span>
                <input name="phone" type="tel" autocomplete="tel" placeholder="+60…" class="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-gold-500" /></label>
            </div>
            <label class="block"><span class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Enquiry type</span>
              <select name="topic" class="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-gold-500">
                <option>General enquiry</option>
                <option>Become a distributor</option>
                <option>Export enquiry</option>
                <option>Product enquiry</option>
              </select></label>
            <label class="block"><span class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Message</span>
              <textarea name="message" rows="5" required placeholder="Tell us how we can help…" class="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-gold-500">${pre ? esc(`I'd like to know more about ${pre}.`) : ''}</textarea></label>
            <button type="submit" class="w-full py-4 rounded-full bg-navy-950 hover:bg-navy-800 text-gold-400 font-display font-bold text-sm uppercase tracking-wider transition shadow-lg">Send Message →</button>
            <p class="form-feedback hidden text-sm text-navy-950 bg-gold-400/20 border border-gold-400/50 rounded-2xl px-4 py-3 font-medium"></p>
          </form>
        </div>
      </div>
    </section>
    <section class="bg-white text-navy-950 py-20">
      <div class="max-w-3xl mx-auto px-6">
        <h2 class="font-display font-black text-3xl mb-8 text-center">Frequently Asked Questions</h2>
        ${faqList(false)}
      </div>
    </section>`;
  }

  // ---------- Interactive Page Wiring ----------
  function wireCategoryWorlds() {
    const stage = document.getElementById('worlds-stage');
    if (!stage) return () => {};
    const tabs = [...document.querySelectorAll('[data-world-tab]')];
    const panes = [...stage.querySelectorAll('[data-world-pane]')];
    let activeId = tabs[0]?.dataset.worldTab || 'energy';

    const activateCategory = (id) => {
      if (!id || id === activeId) return;
      activeId = id;
      tabs.forEach((t) => {
        const on = t.dataset.worldTab === id;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panes.forEach((p) => p.classList.toggle('is-active', p.dataset.worldPane === id));
    };

    tabs.forEach((t) => t.addEventListener('click', () => activateCategory(t.dataset.worldTab)));

    panes.forEach((pane) => {
      const heroImg = pane.querySelector('[data-stage-hero-img]');
      const heroName = pane.querySelector('[data-stage-hero-name]');
      const heroVol = pane.querySelector('[data-stage-hero-vol]');
      const canLink = pane.querySelector('[data-stage-can-link]');
      const drinkLink = pane.querySelector('[data-stage-drink-link]');
      const drinkBtn = pane.querySelector('[data-stage-drink-btn]');
      const chips = [...pane.querySelectorAll('[data-flavor-pick]')];

      const pickFlavor = (chip) => {
        chips.forEach((c) => c.classList.toggle('is-active', c === chip));
        const { heroSrc, name, vol, href } = chip.dataset;
        if (heroImg && heroSrc) { heroImg.src = heroSrc; heroImg.alt = name; }
        if (heroName) heroName.textContent = name;
        if (heroVol) heroVol.textContent = vol;
        if (canLink) canLink.href = href;
        if (drinkLink) drinkLink.href = href;
        if (drinkBtn) drinkBtn.textContent = name;
      };

      chips.forEach((chip) => {
        chip.addEventListener('click', () => pickFlavor(chip));
        chip.addEventListener('pointerenter', (e) => {
          if (e.pointerType === 'mouse') pickFlavor(chip);
        });
      });
    });

    return () => {};
  }

  function wireProductsPage(filter) {
    const input = document.getElementById('product-search');
    const grid = document.getElementById('products-grid');
    const countEl = document.getElementById('products-count');
    const emptyEl = document.getElementById('products-empty');
    const resetBtn = document.getElementById('products-reset');
    if (!input || !grid) return;

    let baseList = S.products;
    if (filter && filter.brand) baseList = baseList.filter((p) => p.brand === filter.brand);
    else if (filter && cat(filter)) baseList = baseList.filter((p) => p.category === filter);

    const applyFilter = () => {
      const q = input.value.trim().toLowerCase();
      const matched = q
        ? baseList.filter((p) => `${p.name} ${p.type} ${p.shortDesc} ${p.description}`.toLowerCase().includes(q))
        : baseList;
      grid.innerHTML = matched.map(productCard).join('');
      if (countEl) countEl.textContent = `· ${matched.length}`;
      emptyEl?.classList.toggle('hidden', matched.length > 0);
      grid.classList.toggle('hidden', matched.length === 0);
      observeReveals();
    };

    input.addEventListener('input', applyFilter);
    resetBtn?.addEventListener('click', () => { input.value = ''; applyFilter(); input.focus(); });
  }

  function wireEventsPage(openImmediately = false) {
    const modal = document.getElementById('event-modal');
    const openBtn = document.getElementById('open-event-upload');
    const closeBtn = document.getElementById('close-event-upload');
    const cancelBtn = document.getElementById('cancel-event-upload');
    const form = document.getElementById('event-upload-form');
    const fileInput = document.getElementById('event-photo-input');
    const dropzone = document.getElementById('event-dropzone');
    const preview = document.getElementById('event-photo-preview');
    const errEl = document.getElementById('event-upload-error');

    let uploadedImages = [];

    const renderPreviews = () => {
      if (!preview) return;
      preview.classList.toggle('hidden', uploadedImages.length === 0);
      preview.classList.toggle('grid', uploadedImages.length > 0);
      preview.innerHTML = uploadedImages.map((src, i) => `
        <div class="relative rounded-xl overflow-hidden border border-slate-200 aspect-square bg-slate-100">
          <img src="${src}" alt="Upload preview ${i + 1}" class="w-full h-full object-cover" />
          ${i === 0 ? '<span class="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-navy-950/85 text-gold-400 text-[9px] font-bold uppercase">Cover</span>' : ''}
          <button type="button" data-remove-photo="${i}" class="absolute top-1 right-1 w-6 h-6 rounded-full bg-navy-950/80 text-white flex items-center justify-center text-xs hover:bg-red-600" aria-label="Remove photo">${icon('close', 'w-3 h-3')}</button>
        </div>`).join('');
    };

    const handleFiles = async (files) => {
      if (!files || !files.length) return;
      errEl?.classList.add('hidden');
      for (const file of [...files].slice(0, 5)) {
        if (!file.type.startsWith('image/')) continue;
        try {
          const dataUrl = await compressImageFile(file);
          uploadedImages.push(dataUrl);
        } catch {
          if (errEl) { errEl.textContent = 'One of the selected files could not be read as an image.'; errEl.classList.remove('hidden'); }
        }
      }
      renderPreviews();
    };

    const openModal = () => {
      if (!modal) return;
      modal.classList.remove('hidden');
      modal.querySelector('input[name="title"]')?.focus();
    };
    const closeModal = () => modal?.classList.add('hidden');

    openBtn?.addEventListener('click', openModal);
    closeBtn?.addEventListener('click', closeModal);
    cancelBtn?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    fileInput?.addEventListener('change', (e) => { handleFiles(e.target.files); e.target.value = ''; });
    dropzone?.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('border-gold-500', 'bg-gold-400/10'); });
    dropzone?.addEventListener('dragleave', () => { dropzone.classList.remove('border-gold-500', 'bg-gold-400/10'); });
    dropzone?.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('border-gold-500', 'bg-gold-400/10');
      handleFiles(e.dataTransfer?.files);
    });

    preview?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remove-photo]');
      if (!btn) return;
      uploadedImages.splice(Number(btn.dataset.removePhoto), 1);
      renderPreviews();
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      const slug = `${slugify(d.title)}-${Date.now().toString(36).slice(-4)}`;
      const paragraphs = String(d.body || '').split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
      const newEvent = {
        slug,
        title: String(d.title).trim(),
        date: String(d.date || '').trim() || new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
        category: String(d.category || 'Events'),
        location: String(d.location || '').trim(),
        image: uploadedImages[0] || 'images/klcc-night.webp',
        gallery: uploadedImages.slice(1),
        excerpt: String(d.excerpt).trim(),
        body: paragraphs.length ? paragraphs : [String(d.excerpt).trim()],
        custom: true,
      };
      const existing = readCustomEvents();
      const res = writeCustomEvents([newEvent, ...existing]);
      if (!res.ok) {
        if (errEl) { errEl.textContent = res.error; errEl.classList.remove('hidden'); }
        return;
      }
      closeModal();
      route();
    });

    document.querySelectorAll('[data-event-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.eventCat;
        app.innerHTML = `<div class="page-view">${eventsPage(chosen === 'All' ? '' : chosen)}</div>`;
        wireEventsPage(false);
        observeReveals();
      });
    });

    if (openImmediately) openModal();
  }

  // ---------- Router ----------
  let heroCleanup = null;

  function route() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, query] = raw.split('?');
    const params = new URLSearchParams(query || '');
    const parts = path.split('/').filter(Boolean);
    document.title = 'Asia Big Power Sdn Bhd | Premium Malaysian Beverages';

    let html = null;
    let nav = parts[0] || 'home';
    let pageKind = nav;
    switch (parts[0]) {
      case undefined: html = home(); break;
      case 'products':
        html = parts[1] === 'brand' ? products({ brand: parts[2] }) : products(parts[1]);
        break;
      case 'product': html = product(parts[1]); nav = 'products'; break;
      case 'about': html = about(); break;
      case 'network': html = network(); break;
      case 'gallery': html = gallery(); break;
      case 'events':
      case 'blog':
        html = parts[1] ? post(parts[1]) : eventsPage();
        nav = 'events';
        pageKind = parts[1] ? 'post' : 'events';
        break;
      case 'partners': html = partners(); break;
      case 'contact': html = contact(params); break;
    }
    if (html === null) { html = home(); nav = 'home'; pageKind = 'home'; }

    if (heroCleanup) { heroCleanup(); heroCleanup = null; }
    app.innerHTML = `<div class="page-view">${html}</div>`;
    const heroEl = document.getElementById('hero');
    if (heroEl && window.initHero) heroCleanup = window.initHero(heroEl);
    if (pageKind === 'home') wireCategoryWorlds();
    if (pageKind === 'products') wireProductsPage(parts[1] === 'brand' ? { brand: parts[2] } : parts[1]);
    if (pageKind === 'events') wireEventsPage(params.get('upload') === '1');

    document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === nav));
    document.getElementById('mobile-menu').classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'instant' });
    observeReveals();
  }

  // ---------- Behaviour ----------
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('active'); observer.unobserve(e.target); } });
  }, { threshold: 0.1 });
  function observeReveals() { document.querySelectorAll('.reveal:not(.active)').forEach((el) => observer.observe(el)); }

  // Global delegated actions for Export Snippet, Delete Uploaded Event, and Copy Email
  document.addEventListener('click', async (e) => {
    const copyBtn = e.target.closest('[data-copy-event]');
    if (copyBtn) {
      const target = getAllEvents().find((x) => x.slug === copyBtn.dataset.copyEvent);
      if (target && navigator.clipboard) {
        await navigator.clipboard.writeText(formatSnippet(target)).catch(() => {});
        const orig = copyBtn.innerHTML;
        copyBtn.innerHTML = `${icon('check', 'w-3.5 h-3.5')} Copied`;
        setTimeout(() => { copyBtn.innerHTML = orig; }, 1800);
      }
      return;
    }

    const delBtn = e.target.closest('[data-delete-event]');
    if (delBtn) {
      const slug = delBtn.dataset.deleteEvent;
      const next = readCustomEvents().filter((x) => x.slug !== slug);
      writeCustomEvents(next);
      route();
      return;
    }

    const copyEmailBtn = e.target.closest('[data-copy-email]');
    if (copyEmailBtn && navigator.clipboard) {
      await navigator.clipboard.writeText(C.email).catch(() => {});
      copyEmailBtn.textContent = 'Copied!';
      setTimeout(() => { copyEmailBtn.textContent = `Copy ${C.email}`; }, 1800);
    }
  });

  // Escape key closes Upload Event modal if open
  // Escape closes the upload modal and the mobile menu
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    document.getElementById('event-modal')?.classList.add('hidden');
    const menu = document.getElementById('mobile-menu');
    if (menu && !menu.classList.contains('hidden')) {
      menu.classList.add('hidden');
      mobileBtn.setAttribute('aria-expanded', 'false');
      mobileBtn.focus();
    }
  });

  // Contact map loads only when asked, keeping the page light
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-load-map]');
    if (!btn) return;
    btn.parentElement.innerHTML = `<iframe src="${C.mapEmbed}" title="Map to Asia Big Power headquarters" class="w-full h-full" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
  });

  // In-page links like #partner-enquiry scroll to the section instead of changing the route
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (href.startsWith('#/') || href === '#') return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });

  // Skip link: move focus to the page content without changing the hash route
  document.querySelector('[data-skip]')?.addEventListener('click', (e) => {
    e.preventDefault();
    app.focus();
  });

  // Forms give clear inline confirmation and open the visitor's email app, pre-filled.
  document.addEventListener('submit', (e) => {
    const form = e.target.closest('form[data-form]');
    if (!form) return;
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    let subject, body, feedbackMsg;
    if (form.dataset.form === 'notify') {
      subject = 'Notify me when the online store launches';
      body = `Please notify ${d.email} when the Asia Big Power online store launches.`;
      feedbackMsg = 'Your email app should open with your request ready to send.';
    } else if (form.dataset.form === 'newsletter') {
      subject = 'Newsletter Subscription — Events & Updates';
      body = `Please subscribe ${d.email} to Asia Big Power events & newsletter updates.`;
      feedbackMsg = 'Your email app should open with your subscription request ready to send.';
    } else if (form.dataset.form === 'partner') {
      const fd = new FormData(form);
      const brands = fd.getAll('brands').join(', ') || 'Not specified';
      const wants = fd.getAll('wants').join(', ') || 'Not specified';
      subject = `Partner enquiry: ${d.company} (${d.country}, ${d.business})`;
      body = [
        `Company: ${d.company}`, `Contact: ${d.name}`, `Email: ${d.email}`, d.phone ? `Phone/WhatsApp: ${d.phone}` : '',
        `Country: ${d.country}`, `Business type: ${d.business}`, `Brands: ${brands}`, `Please send: ${wants}`,
        d.volume ? `Expected monthly volume: ${d.volume}` : '', '', d.message || '',
      ].filter((l, i, a) => l !== '' || (i > 0 && a[i - 1] !== '')).join('\n');
      feedbackMsg = 'Your email app should open with your enquiry ready to send.';
    } else {
      subject = `${d.topic} — ${d.name}`;
      body = `${d.message}\n\nName: ${d.name}${d.phone ? `\nPhone: ${d.phone}` : ''}`;
      feedbackMsg = 'Your email app should open with your message ready to send.';
    }
    const fb = form.parentElement.querySelector('.form-feedback');
    if (fb) {
      fb.innerHTML = `${feedbackMsg} Nothing opened? Email us at <strong>${esc(C.email)}</strong> <button type="button" data-copy-email class="underline font-bold ml-1 hover:opacity-80">Copy address</button>`;
      fb.classList.remove('hidden');
    }
    location.href = `mailto:${C.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  const mobileBtn = document.getElementById('mobile-menu-btn');
  mobileBtn.addEventListener('click', () => {
    const menu = document.getElementById('mobile-menu');
    menu.classList.toggle('hidden');
    mobileBtn.setAttribute('aria-expanded', String(!menu.classList.contains('hidden')));
  });

  document.getElementById('footer-address').textContent = C.address;
  const fp = document.getElementById('footer-phone'); fp.textContent = C.phone; fp.href = C.phoneHref;
  const fe = document.getElementById('footer-email'); fe.textContent = C.email; fe.href = `mailto:${C.email}`;
  document.getElementById('year').textContent = new Date().getFullYear();

  window.addEventListener('hashchange', route);
  route();
})();
