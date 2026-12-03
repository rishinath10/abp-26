// Asia Big Power — single-page site with hash routes (#/products, #/product/big-bee-honey, ...).
(function () {
  const S = window.SITE;
  const C = S.company;
  const app = document.getElementById('app');

  const cat = (id) => S.categories.find((c) => c.id === id);
  const brand = (id) => S.brands.find((b) => b.id === id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  // ---------- Shared building blocks ----------

  const eyebrow = (text, dark) =>
    `<span class="text-xs font-extrabold uppercase tracking-[0.22em] ${dark ? 'text-gold-400' : 'text-gold-600'}">${text}</span>`;

  const pageHero = (kicker, title, text) => `
    <section class="bg-navy-glow relative pt-36 pb-20 overflow-hidden">
      <div class="absolute top-10 right-10 w-96 h-96 bg-gold-400/10 rounded-full blur-[120px] animate-pulse-glow pointer-events-none"></div>
      <div class="max-w-7xl mx-auto px-6 relative">
        ${eyebrow(kicker, true)}
        <h1 class="font-display font-black text-4xl sm:text-6xl text-white tracking-tight mt-3 max-w-3xl">${title}</h1>
        ${text ? `<p class="text-slate-300 text-lg leading-relaxed mt-5 max-w-2xl">${text}</p>` : ''}
      </div>
    </section>`;

  const badges = (p, size = 'h-9') => `
    ${p.halal ? `<img src="images/halal-malaysia.webp" alt="JAKIM Halal" title="JAKIM Halal certified" class="${size} w-auto bg-white rounded-full p-0.5" />` : ''}
    ${p.healthierChoice ? `<img src="images/healthier-choice-malaysia.webp" alt="Healthier Choice" title="Healthier Choice Malaysia" class="${size} w-auto bg-white rounded-lg p-0.5" />` : ''}`;

  const productCard = (p) => {
    const c = cat(p.category);
    return `
    <a href="#/product/${p.slug}" class="lift reveal group bg-white rounded-3xl p-5 border border-slate-200 flex flex-col">
      <div class="h-64 rounded-2xl bg-gradient-to-br ${c.tile} relative overflow-hidden flex items-center justify-center">
        <div class="absolute inset-0" style="background:radial-gradient(circle at 50% 55%, ${c.glow}, transparent 65%)"></div>
        <img src="${p.image}" alt="${esc(p.name)} can" loading="lazy" class="relative h-56 w-auto object-contain can-shadow group-hover:scale-110 group-hover:-rotate-3 transition duration-500" />
        <span class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/40 text-white text-[10px] font-bold uppercase tracking-wider backdrop-blur">${p.volume}</span>
      </div>
      <div class="pt-5 flex-1 flex flex-col">
        <span class="self-start px-2.5 py-1 rounded-full ${c.chip} text-[10px] font-bold uppercase tracking-wider">${p.type}</span>
        <h3 class="font-display font-extrabold text-xl text-navy-950 mt-3">${esc(p.name)}</h3>
        <p class="text-slate-600 text-sm leading-relaxed mt-1.5 flex-1">${esc(p.shortDesc)}</p>
        <div class="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-navy-950 group-hover:text-gold-600 transition">View details</span>
          <span class="w-8 h-8 rounded-full bg-navy-950 text-gold-400 flex items-center justify-center group-hover:bg-gold-400 group-hover:text-navy-950 transition">→</span>
        </div>
      </div>
    </a>`;
  };

  const faqList = (dark) => `
    <div class="space-y-3">
      ${S.faqs.map((f) => `
        <details class="reveal group rounded-2xl ${dark ? 'bg-white/5 border border-white/10' : 'bg-white border border-slate-200'} p-5">
          <summary class="flex items-center justify-between gap-4 font-display font-bold ${dark ? 'text-white' : 'text-navy-950'}">
            ${f.q}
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
        <a href="#/contact" class="px-7 py-4 rounded-full bg-navy-950 hover:bg-navy-800 text-gold-400 font-display font-bold text-sm uppercase tracking-wider shadow-xl transition hover:-translate-y-0.5">Get in Touch →</a>
      </div>
    </section>`;

  // ---------- Pages ----------

  function home() {
    const featured = S.products.filter((p) => p.featured);
    const heroCans = ['spoti-isotonic', 'big-power', 'big-bee-honey'].map((s) => S.products.find((p) => p.slug === s));
    const marquee = ['Big Power Energy', 'Tiger Power', 'All Wiins', 'Big Bee Honey Drinks', 'Spoti Boost Isotonic', 'JAKIM Halal Certified', 'Healthier Choice', 'Crafted in Malaysia since 2000'];

    return `
    <section id="hero" class="bg-navy-glow relative min-h-screen flex items-center pt-28 pb-20 overflow-hidden">
      <canvas id="splash-canvas" class="absolute inset-0 w-full h-full pointer-events-none z-30" aria-hidden="true"></canvas>
      <div class="absolute top-20 left-10 w-80 h-80 bg-blue-600/25 rounded-full blur-[110px] animate-pulse-glow pointer-events-none"></div>
      <div class="absolute bottom-10 right-10 w-96 h-96 bg-gold-400/15 rounded-full blur-[120px] animate-pulse-glow pointer-events-none"></div>

      <div class="max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-12 items-center relative z-10">
        <div class="lg:col-span-6 space-y-7">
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
          <div class="flex flex-wrap items-center gap-4 pt-2">
            <a href="#/products" class="px-7 py-4 rounded-full bg-gold-400 hover:bg-gold-300 text-navy-950 font-display font-bold text-sm uppercase tracking-wider shadow-xl shadow-gold-400/25 transition hover:-translate-y-0.5">Explore Our Drinks</a>
            <a href="#/contact" class="px-7 py-4 rounded-full bg-white/5 hover:bg-white/10 text-white border border-white/15 font-display font-semibold text-sm uppercase tracking-wider backdrop-blur-md transition hover:-translate-y-0.5">Contact Us</a>
          </div>
          <div class="grid grid-cols-4 gap-4 pt-6 border-t border-white/10 max-w-lg">
            <div><p class="font-display font-extrabold text-2xl sm:text-3xl text-gold-400">2000</p><p class="text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">Established</p></div>
            <div><p class="font-display font-extrabold text-2xl sm:text-3xl text-white">${S.brands.length}</p><p class="text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">Brands</p></div>
            <div><p class="font-display font-extrabold text-2xl sm:text-3xl text-white">${S.products.length}</p><p class="text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">Drinks</p></div>
            <div><p class="font-display font-extrabold text-2xl sm:text-3xl text-white">100%</p><p class="text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">Halal</p></div>
          </div>
        </div>

        <div class="lg:col-span-6">
          <div id="hero-stage" class="hero-stage relative h-[420px] sm:h-[520px] select-none">
            <div id="hero-blob" class="hero-blob" aria-hidden="true"></div>
            ${heroCans.map((p, i) => `
              <div class="hero-can" data-slot="${i}" data-liquid="${cat(p.category).liquid}" role="button" tabindex="0" aria-label="${esc(p.name)} — tap to splash">
                <div class="hero-drop">
                  <div class="hero-tilt">
                    <div class="hero-float" style="animation-delay:${i * -2}s">
                      <img src="${p.image}" alt="${esc(p.name)}" draggable="false" class="hero-img can-shadow" />
                    </div>
                  </div>
                </div>
                <a href="#/product/${p.slug}" class="hero-label">${esc(brand(p.brand).name)} <span class="text-gold-400">→</span></a>
              </div>`).join('')}
            <p class="absolute bottom-0 inset-x-0 text-center text-[11px] uppercase tracking-[0.2em] text-slate-500">Tap a can · move to tilt</p>
          </div>
        </div>
      </div>
    </section>

    <div class="bg-gold-400 text-navy-950 py-3.5 overflow-hidden border-y border-gold-300">
      <div class="flex whitespace-nowrap animate-marquee font-display font-extrabold text-sm tracking-widest uppercase w-max">
        ${[...marquee, ...marquee].map((m) => `<span class="mx-8">★ ${m}</span>`).join('')}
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

    <!-- Categories -->
    <section class="bg-slate-50 text-navy-950 py-24">
      <div class="max-w-7xl mx-auto px-6">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 reveal">
          <div>
            ${eyebrow('Our Drinks')}
            <h2 class="font-display font-black text-4xl sm:text-5xl tracking-tight mt-2">Engineered for performance,<br class="hidden sm:block" /> taste and vitality.</h2>
          </div>
          <a href="#/products" class="text-sm font-bold uppercase tracking-wider text-navy-950 hover:text-gold-600">View all ${S.products.length} drinks →</a>
        </div>
        <div class="grid md:grid-cols-3 gap-8">
          ${S.categories.map((c) => {
            const items = S.products.filter((p) => p.category === c.id);
            return `
            <a href="#/products/${c.id}" class="lift reveal group bg-white rounded-3xl p-7 border border-slate-200 flex flex-col">
              <div class="h-64 rounded-2xl bg-gradient-to-br ${c.tile} relative overflow-hidden flex items-end justify-center pb-4">
                <div class="absolute inset-0" style="background:radial-gradient(circle at 50% 60%, ${c.glow}, transparent 70%)"></div>
                ${items.slice(0, 3).map((p, i) => `<img src="${p.image}" alt="" loading="lazy" class="relative ${i === 1 ? 'h-52 z-10' : 'h-40 opacity-90'} w-auto can-shadow -mx-3 group-hover:scale-105 transition duration-500" />`).join('')}
              </div>
              <h3 class="font-display font-extrabold text-2xl mt-6">${c.name}</h3>
              <p class="text-slate-600 text-sm leading-relaxed mt-2 flex-1">${c.blurb}</p>
              <p class="mt-5 text-xs font-bold uppercase tracking-wider group-hover:text-gold-600 transition">${items.length} drinks →</p>
            </a>`;
          }).join('')}
        </div>
      </div>
    </section>

    <!-- Featured -->
    <section class="bg-white text-navy-950 py-24">
      <div class="max-w-7xl mx-auto px-6">
        <div class="reveal mb-12">
          ${eyebrow('Best Sellers')}
          <h2 class="font-display font-black text-4xl sm:text-5xl tracking-tight mt-2">Fan Favourites</h2>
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
              <input name="email" type="email" required placeholder="Your email" class="flex-1 px-5 py-3.5 rounded-full bg-white/10 border border-white/15 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-gold-400" />
              <button type="submit" class="px-6 py-3.5 rounded-full bg-gold-400 hover:bg-gold-300 text-navy-950 font-display font-bold text-xs uppercase tracking-wider transition">Notify Me</button>
            </form>
          </div>
        </div>
      </div>
    </section>
    ${ctaBand()}`;
  }

  function products(filter) {
    // filter: undefined | category id | {brand}
    let list = S.products;
    let title = 'All Drinks';
    if (filter && filter.brand) {
      list = list.filter((p) => p.brand === filter.brand);
      title = brand(filter.brand) ? brand(filter.brand).name : title;
    } else if (filter && cat(filter)) {
      list = list.filter((p) => p.category === filter);
      title = cat(filter).name;
    }
    const tab = (href, label, active) =>
      `<a href="${href}" class="px-4 py-2 rounded-full text-sm font-semibold transition ${active ? 'bg-navy-950 text-gold-400' : 'bg-white border border-slate-200 text-slate-700 hover:border-gold-500'}">${label}</a>`;

    return `
    ${pageHero('Our Products', 'Drinks for every moment.', 'Energy, honey, isotonic and vitamin drinks — all JAKIM Halal certified, many carrying the Healthier Choice logo.')}
    <section class="bg-slate-50 text-navy-950 py-16 sm:py-20">
      <div class="max-w-7xl mx-auto px-6">
        <div class="flex flex-wrap gap-2 mb-4">
          ${tab('#/products', `All (${S.products.length})`, !filter)}
          ${S.categories.map((c) => tab(`#/products/${c.id}`, `${c.name} (${S.products.filter((p) => p.category === c.id).length})`, filter === c.id)).join('')}
        </div>
        <div class="flex flex-wrap gap-2 mb-10">
          ${S.brands.map((b) => `<a href="#/products/brand/${b.id}" class="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full text-xs font-semibold transition ${filter && filter.brand === b.id ? 'bg-gold-400 text-navy-950' : 'bg-white border border-slate-200 text-slate-600 hover:border-gold-500'}"><img src="${b.logo}" alt="" class="h-6 w-6 object-contain" />${b.name}</a>`).join('')}
        </div>
        <h2 class="font-display font-black text-3xl mb-8">${esc(title)} <span class="text-slate-400 font-bold text-xl">· ${list.length}</span></h2>
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">${list.map(productCard).join('')}</div>
      </div>
    </section>
    ${ctaBand()}`;
  }

  function product(slug) {
    const p = S.products.find((x) => x.slug === slug);
    if (!p) return null;
    const c = cat(p.category);
    const b = brand(p.brand);
    const related = S.products.filter((x) => x.slug !== p.slug && (x.brand === p.brand || x.category === p.category)).slice(0, 4);
    document.title = `${p.name} | Asia Big Power`;

    return `
    <section class="bg-navy-glow pt-32 pb-20 relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-6">
        <a href="#/products/${c.id}" class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold-400 hover:text-gold-300 mb-10 transition">← ${c.name}</a>
        <div class="grid lg:grid-cols-12 gap-12 items-center">
          <div class="lg:col-span-5 flex items-center justify-center relative py-6">
            <div class="absolute w-80 h-80 rounded-full blur-3xl animate-pulse-glow" style="background:${c.glow}"></div>
            <img src="${p.image}" alt="${esc(p.name)} can" class="relative z-10 h-[420px] sm:h-[500px] w-auto can-shadow animate-float" />
          </div>
          <div class="lg:col-span-7 space-y-6">
            <div class="flex items-center gap-4">
              <img src="${b.logo}" alt="${b.name} logo" class="h-16 w-auto bg-white rounded-2xl p-2" />
              <span class="px-4 py-1.5 rounded-full bg-gold-400/15 border border-gold-400/35 text-gold-300 text-xs font-bold uppercase tracking-widest">${p.type}</span>
            </div>
            <h1 class="font-display font-black text-4xl sm:text-6xl text-white tracking-tight">${esc(p.name)}</h1>
            <p class="text-slate-300 text-base sm:text-lg leading-relaxed">${esc(p.description)}</p>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
              <div class="p-4 rounded-2xl bg-white/5 border border-white/10"><p class="text-[11px] uppercase tracking-wider text-slate-400">Can size</p><p class="font-display font-bold text-xl text-white mt-0.5">${p.volume}</p></div>
              <div class="p-4 rounded-2xl bg-white/5 border border-white/10"><p class="text-[11px] uppercase tracking-wider text-slate-400">Category</p><p class="font-display font-bold text-white mt-0.5">${c.name}</p></div>
              <div class="p-4 rounded-2xl bg-white/5 border border-white/10 col-span-2 sm:col-span-1"><p class="text-[11px] uppercase tracking-wider text-slate-400">Brand</p><p class="font-display font-bold text-white mt-0.5">${b.name}</p></div>
            </div>
            <div class="flex flex-wrap items-center gap-3">
              ${badges(p, 'h-14')}
              ${p.awards.map((a) => `<span class="px-3.5 py-2 rounded-full bg-gold-400 text-navy-950 text-xs font-bold">🏆 ${esc(a)}</span>`).join('')}
            </div>
            <div class="flex flex-wrap items-center gap-4 pt-2">
              <a href="#/contact?product=${encodeURIComponent(p.name)}" class="px-7 py-4 rounded-full bg-gold-400 hover:bg-gold-300 text-navy-950 font-display font-bold text-xs uppercase tracking-wider shadow-lg shadow-gold-400/25 transition">Enquire about this drink</a>
              <span class="px-5 py-3.5 rounded-full bg-white/5 border border-white/15 text-slate-300 text-xs font-semibold">🛒 Online ordering coming soon</span>
            </div>
          </div>
        </div>
      </div>
    </section>
    ${related.length ? `
    <section class="bg-slate-50 text-navy-950 py-20">
      <div class="max-w-7xl mx-auto px-6">
        <h2 class="font-display font-black text-3xl mb-8">You might also like</h2>
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">${related.map(productCard).join('')}</div>
      </div>
    </section>` : ''}`;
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
              <p class="text-xs font-bold uppercase tracking-wider text-gold-600">${t.label}</p>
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
              <span class="w-11 h-11 rounded-xl bg-gold-400 text-navy-950 flex items-center justify-center text-xl">🏆</span>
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
              <p class="font-display font-black text-5xl text-gold-600">${d.value}</p>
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
          <a href="#/contact" class="inline-block mt-10 px-7 py-4 rounded-full bg-gold-400 hover:bg-gold-300 text-navy-950 font-display font-bold text-sm uppercase tracking-wider transition">Become a Partner</a>
        </div>
        <div class="reveal relative">
          <div class="absolute -inset-4 bg-blue-600/20 blur-3xl rounded-full"></div>
          <img src="images/world-map.webp" alt="World distribution map" loading="lazy" class="relative rounded-3xl border border-white/10 w-full" />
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
            <a href="#/product/${p.slug}" class="reveal group rounded-2xl bg-gradient-to-b ${cat(p.category).tile} p-3 flex items-center justify-center aspect-[3/5]">
              <img src="${p.image}" alt="${esc(p.name)}" loading="lazy" class="max-h-full w-auto can-shadow group-hover:scale-110 transition duration-500" />
            </a>`).join('')}
        </div>
      </div>
    </section>`;
  }

  function blog() {
    return `
    ${pageHero('Latest Insights', 'News & Stories', 'Updates from Asia Big Power on new flavours, events, and health tips.')}
    <section class="bg-slate-50 text-navy-950 py-20">
      <div class="max-w-7xl mx-auto px-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        ${S.posts.map((p) => `
          <a href="#/blog/${p.slug}" class="lift reveal group bg-white rounded-3xl p-7 border border-slate-200 flex flex-col">
            <div class="flex items-center justify-between text-xs">
              <span class="px-3 py-1 rounded-full bg-gold-400/20 text-gold-600 font-bold uppercase tracking-wider">${p.category}</span>
              <span class="text-slate-400 font-semibold">${p.date}</span>
            </div>
            <h3 class="font-display font-extrabold text-2xl mt-5 group-hover:text-gold-600 transition">${p.title}</h3>
            <p class="text-slate-600 text-sm leading-relaxed mt-3 flex-1">${p.excerpt}</p>
            <p class="mt-6 text-xs font-bold uppercase tracking-wider">Read more →</p>
          </a>`).join('')}
      </div>
    </section>`;
  }

  function post(slug) {
    const p = S.posts.find((x) => x.slug === slug);
    if (!p) return null;
    document.title = `${p.title} | Asia Big Power`;
    return `
    <section class="bg-navy-glow pt-36 pb-16">
      <div class="max-w-3xl mx-auto px-6">
        <a href="#/blog" class="text-xs font-bold uppercase tracking-widest text-gold-400 hover:text-gold-300">← All posts</a>
        <p class="mt-8 text-sm text-slate-400"><span class="text-gold-400 font-bold uppercase tracking-wider">${p.category}</span> · ${p.date}</p>
        <h1 class="font-display font-black text-4xl sm:text-5xl text-white tracking-tight mt-3">${p.title}</h1>
      </div>
    </section>
    <article class="bg-white text-slate-700 py-16">
      <div class="max-w-3xl mx-auto px-6 space-y-5 text-lg leading-relaxed">
        ${p.body.map((para) => `<p>${para}</p>`).join('')}
      </div>
    </article>`;
  }

  function contact(params) {
    const pre = params.get('product') || '';
    return `
    ${pageHero('Contact Us', "Let's talk.", "Whether it's a new partnership or a simple question, we're ready to listen.")}
    <section class="bg-slate-50 text-navy-950 py-20">
      <div class="max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-10 items-start">
        <div class="lg:col-span-5 space-y-4">
          ${[
            ['📍', 'Headquarters', C.address, null],
            ['📞', 'Office line', C.phone, C.phoneHref],
            ['✉️', 'Email', C.email, `mailto:${C.email}`],
          ].map(([icon, label, value, href]) => `
            <div class="p-5 rounded-2xl bg-white border border-slate-200 flex items-start gap-4">
              <div class="w-11 h-11 rounded-xl bg-navy-950 text-gold-400 flex items-center justify-center shrink-0">${icon}</div>
              <div>
                <p class="font-display font-bold">${label}</p>
                ${href ? `<a href="${href}" class="text-sm text-slate-600 hover:text-gold-600 mt-0.5 block">${value}</a>` : `<p class="text-sm text-slate-600 mt-0.5">${value}</p>`}
              </div>
            </div>`).join('')}
          <iframe src="${C.mapEmbed}" title="Map to Asia Big Power headquarters" class="w-full h-64 rounded-2xl border border-slate-200" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
        </div>

        <div class="lg:col-span-7 bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-xl shadow-slate-200/60">
          <h2 class="font-display font-black text-3xl">Send an enquiry</h2>
          <p class="text-slate-500 text-sm mt-1">This opens your email app with the message ready to send to ${C.email}.</p>
          <form data-form="contact" class="space-y-5 mt-6">
            <div class="grid sm:grid-cols-2 gap-5">
              <label class="block"><span class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Full name</span>
                <input name="name" type="text" required placeholder="Your name" class="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-gold-500" /></label>
              <label class="block"><span class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Phone (optional)</span>
                <input name="phone" type="tel" placeholder="+60…" class="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-gold-500" /></label>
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
    switch (parts[0]) {
      case undefined: html = home(); break;
      case 'products':
        html = parts[1] === 'brand' ? products({ brand: parts[2] }) : products(parts[1]);
        break;
      case 'product': html = product(parts[1]); nav = 'products'; break;
      case 'about': html = about(); break;
      case 'network': html = network(); break;
      case 'gallery': html = gallery(); break;
      case 'blog': html = parts[1] ? post(parts[1]) : blog(); break;
      case 'contact': html = contact(params); break;
    }
    if (html === null) { html = home(); nav = 'home'; }

    if (heroCleanup) { heroCleanup(); heroCleanup = null; }
    app.innerHTML = `<div class="page-view">${html}</div>`;
    const heroEl = document.getElementById('hero');
    if (heroEl && window.initHero) heroCleanup = window.initHero(heroEl);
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

  // Forms open the visitor's email app, pre-filled and addressed to the company.
  document.addEventListener('submit', (e) => {
    const form = e.target.closest('form[data-form]');
    if (!form) return;
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    let subject, body;
    if (form.dataset.form === 'notify') {
      subject = 'Notify me when the online store launches';
      body = `Please notify ${d.email} when the Asia Big Power online store launches.`;
    } else {
      subject = `${d.topic} — ${d.name}`;
      body = `${d.message}\n\nName: ${d.name}${d.phone ? `\nPhone: ${d.phone}` : ''}`;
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
