// Hero Product Showcase controller:
// - Official high-res Can Splash Mockups with pointer depth parallax & gentle float
// - Dynamic softbox specular sweep tracking the pointer
// - Interactive flagship product switcher with category ambient lighting & subtle bokeh mist
// window.initHero(section) returns a cleanup function called on route change.
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function hexToRgb(hex) {
    const n = parseInt(hex.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  window.initHero = function initHero(section) {
    const stage = section.querySelector('#hero-stage');
    const aura = section.querySelector('#hero-aura');
    const honeycomb = section.querySelector('#hero-honeycomb');
    const canLayer = section.querySelector('#hero-can-layer');
    const mistCanvas = section.querySelector('#hero-mist');

    const canItems = [...section.querySelectorAll('.hero-product-card')];
    const pickBtns = [...section.querySelectorAll('.hero-pick')];

    const dot = section.querySelector('#hero-caption-dot');
    const titleEl = section.querySelector('#hero-caption-title');
    const subEl = section.querySelector('#hero-caption-sub');
    const linkEl = section.querySelector('#hero-caption-link');
    const prevBtn = section.querySelector('#hero-prev');
    const nextBtn = section.querySelector('#hero-next');

    if (!stage || !canLayer || !canItems.length) return () => {};

    const cleanups = [];
    const on = (el, ev, fn, opts) => {
      el.addEventListener(ev, fn, opts);
      cleanups.push(() => el.removeEventListener(ev, fn, opts));
    };

    // ---------- Deferred images: only the first can loads up front ----------
    const loadDeferred = () => {
      section.querySelectorAll('img[data-src]').forEach((img) => { img.src = img.dataset.src; img.removeAttribute('data-src'); });
      section.querySelectorAll('[data-mask]').forEach((el) => {
        const url = `url('${el.dataset.mask}')`;
        el.style.maskImage = url; el.style.webkitMaskImage = url; el.removeAttribute('data-mask');
      });
    };
    if (document.readyState === 'complete') setTimeout(loadDeferred, 400);
    else on(window, 'load', () => setTimeout(loadDeferred, 400), { once: true });

    // ---------- Active Product Switcher ----------
    let activeIdx = 0;
    let activeRgb = hexToRgb(canItems[0]?.dataset.accent || '#FF7A1A');
    let targetRgb = [...activeRgb];
    let pauseUntil = 0;
    let hoveringStage = false;

    const ambientMap = {
      energy: 'rgba(255, 138, 28, 0.16)',
      honey: 'rgba(251, 191, 36, 0.16)',
      isotonic: 'rgba(56, 189, 248, 0.18)',
    };

    function selectProduct(idx, userTriggered = false) {
      const next = ((idx % canItems.length) + canItems.length) % canItems.length;
      if (userTriggered) pauseUntil = performance.now() + 12000;
      if (next === activeIdx) return;
      activeIdx = next;
      loadDeferred();

      canItems.forEach((el, i) => el.classList.toggle('is-active', i === next));
      pickBtns.forEach((btn, i) => {
        const onThis = i === next;
        btn.classList.toggle('is-active', onThis);
        btn.setAttribute('aria-selected', String(onThis));
      });

      const meta = canItems[next];
      if (meta) {
        const accent = meta.dataset.accent || '#FBBF24';
        targetRgb = hexToRgb(accent);
        stage.style.setProperty('--hero-glow', meta.dataset.glow || 'rgba(251, 191, 36, 0.34)');
        section.style.setProperty('--hero-ambient', ambientMap[meta.dataset.cat] || ambientMap.energy);
        stage.classList.toggle('is-honey', meta.dataset.cat === 'honey');
        if (dot) dot.style.backgroundColor = accent;
        if (titleEl) titleEl.textContent = meta.dataset.name || '';
        if (subEl) subEl.textContent = meta.dataset.sub || '';
        if (linkEl && meta.dataset.slug) linkEl.href = `#/product/${meta.dataset.slug}`;
      }
    }

    pickBtns.forEach((btn, idx) => {
      on(btn, 'click', () => selectProduct(idx, true));
      on(btn, 'keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          const next = (idx + 1) % pickBtns.length;
          pickBtns[next].focus();
          selectProduct(next, true);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const prev = (idx - 1 + pickBtns.length) % pickBtns.length;
          pickBtns[prev].focus();
          selectProduct(prev, true);
        }
      });
    });

    if (prevBtn) on(prevBtn, 'click', () => selectProduct(activeIdx - 1, true));
    if (nextBtn) on(nextBtn, 'click', () => selectProduct(activeIdx + 1, true));

    on(stage, 'pointerenter', () => { hoveringStage = true; });
    on(stage, 'pointerleave', () => { hoveringStage = false; });

    // ---------- Pointer Parallax & Specular Sweep ----------
    let tx = 0, ty = 0, cx = 0, cy = 0;
    if (!reduceMotion) {
      on(section, 'pointermove', (e) => {
        const r = stage.getBoundingClientRect();
        tx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width * 0.65), -1, 1);
        ty = clamp((e.clientY - (r.top + r.height / 2)) / (r.height * 0.65), -1, 1);
      });
      on(section, 'pointerleave', () => { tx = 0; ty = 0; });
    }

    // ---------- Subtle Bokeh & Chilled Mist Overlay ----------
    const ctx = mistCanvas ? mistCanvas.getContext('2d') : null;
    let W = 0, H = 0, dpr = 1;
    function resize() {
      if (!mistCanvas || !ctx) return;
      const r = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, r.width);
      H = Math.max(1, r.height);
      mistCanvas.width = W * dpr;
      mistCanvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    if (mistCanvas) {
      const ro = new ResizeObserver(resize);
      ro.observe(stage);
      cleanups.push(() => ro.disconnect());
    }

    const specks = Array.from({ length: 20 }, (_, i) => ({
      x: rand(0.14, 0.86),
      y: rand(0.1, 0.85),
      r: rand(1.4, 4.2),
      vy: rand(0.015, 0.04),
      wob: rand(0, Math.PI * 2),
      alpha: rand(0.18, 0.45),
      tinted: i % 2 === 0,
    }));

    // ---------- Animation Loop ----------
    let raf = 0, visible = true, prev = performance.now(), lastCycle = performance.now();
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible && !raf) { prev = performance.now(); raf = requestAnimationFrame(frame); }
    });
    io.observe(section);
    cleanups.push(() => io.disconnect());

    function frame(now) {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;

      if (!reduceMotion) {
        if (!hoveringStage && now > pauseUntil && now - lastCycle > 6500) {
          lastCycle = now;
          selectProduct(activeIdx + 1, false);
        }

        const ease = Math.min(1, dt * 6);
        cx = lerp(cx, tx, ease);
        cy = lerp(cy, ty, ease);

        activeRgb[0] = lerp(activeRgb[0], targetRgb[0], ease * 0.7);
        activeRgb[1] = lerp(activeRgb[1], targetRgb[1], ease * 0.7);
        activeRgb[2] = lerp(activeRgb[2], targetRgb[2], ease * 0.7);

        const t = now * 0.001;
        const breathY = Math.sin(t * 1.15) * 5;
        const breathRot = Math.cos(t * 0.85) * 0.7;

        if (aura) aura.style.transform = `translate(calc(-50% + ${cx * -12}px), calc(-50% + ${cy * -8}px))`;
        if (honeycomb) honeycomb.style.transform = `translate(calc(-50% + ${cx * -8}px), calc(-50% + ${cy * -5}px))`;
        canLayer.style.transform = `translate3d(${cx * 16}px, ${cy * 11 + breathY}px, 0) rotate(${cx * 1.8 + breathRot}deg)`;
        stage.style.setProperty('--spec-x', `${(34 + cx * 24).toFixed(2)}%`);

        if (ctx && W > 0 && H > 0) {
          ctx.clearRect(0, 0, W, H);
          const rr = Math.round(activeRgb[0]);
          const gg = Math.round(activeRgb[1]);
          const bb = Math.round(activeRgb[2]);

          for (const s of specks) {
            s.y -= s.vy * dt;
            s.wob += dt * 1.1;
            if (s.y < 0.05) { s.y = 0.88; s.x = rand(0.14, 0.86); }
            const px = (s.x + cx * 0.03) * W + Math.sin(s.wob) * 8;
            const py = (s.y + cy * 0.02) * H;
            const edgeFade = Math.sin(clamp((s.y - 0.05) / 0.83, 0, 1) * Math.PI);
            const a = s.alpha * edgeFade;
            if (a <= 0.01) continue;

            const grad = ctx.createRadialGradient(px, py, 0, px, py, s.r * 2.2);
            const col = s.tinted ? `${rr},${gg},${bb}` : '226,232,240';
            grad.addColorStop(0, `rgba(255,255,255,${a * 0.85})`);
            grad.addColorStop(0.38, `rgba(${col},${a * 0.55})`);
            grad.addColorStop(1, `rgba(${col},0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(px, py, s.r * 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      raf = requestAnimationFrame(frame);
    }

    if (!reduceMotion) raf = requestAnimationFrame(frame);
    const onVis = () => { if (!document.hidden && !raf && !reduceMotion) { prev = performance.now(); raf = requestAnimationFrame(frame); } };
    on(document, 'visibilitychange', onVis);
    cleanups.push(() => cancelAnimationFrame(raf));

    return () => cleanups.forEach((fn) => fn());
  };
})();
