// Motion for the browser: smooth scrolling, headline reveals, the pinned brand scene,
// the scroll-lit manifesto, counters, magnetic buttons and the cursor ring.
// Everything here is decoration: the page works and reads the same without it.
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!reduce) root.classList.add('motion');

  // ---------- Smooth scrolling (desktop mouse and trackpad; phones keep native scrolling) ----------
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, anchors: true, prevent: function (n) { return n.closest && n.closest('.leo-panel, #mobile-menu, [data-lenis-prevent]'); } });
    window.abpLenis = lenis;
    root.classList.remove('scroll-smooth'); // CSS smooth scrolling fights Lenis
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  }

  // ---------- Scroll work, done once per frame ----------
  var scrollers = [];
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; for (var i = 0; i < scrollers.length; i++) scrollers[i](); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  // ---------- Headlines: words rise into place ----------
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' }) : null;

  function splitWords(el) {
    if (el.dataset.splitDone) return;
    el.dataset.splitDone = '1';
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var parts = c.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
            var o = document.createElement('span'); o.className = 'w';
            var inner = document.createElement('span'); inner.className = 'wi'; inner.style.setProperty('--i', i++); inner.textContent = w;
            o.appendChild(inner); frag.appendChild(o);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      });
    })(el);
  }

  // ---------- Pinned brand scene ----------
  function brandReel(sec) {
    var bgs = sec.querySelectorAll('.br-bg'), texts = sec.querySelectorAll('.br-text'), cans = sec.querySelectorAll('.br-can'), dots = sec.querySelectorAll('.br-dots span');
    var bar = sec.querySelector('.br-progress span');
    var n = texts.length, current = 0;
    function set(list, idx) { for (var k = 0; k < list.length; k++) { list[k].classList.toggle('is-active', k === idx); list[k].classList.toggle('is-past', k < idx); } }
    return function () {
      var r = sec.getBoundingClientRect();
      var travel = sec.offsetHeight - window.innerHeight;
      if (travel <= 0) return;
      var p = Math.min(1, Math.max(0, -r.top / travel));
      if (bar) bar.style.transform = 'scaleX(' + p + ')';
      sec.style.setProperty('--p', p.toFixed(4));
      var idx = Math.min(n - 1, Math.floor(p * n * 0.999));
      var local = p * n - idx; // 0..1 inside the current brand
      sec.style.setProperty('--lp', local.toFixed(4));
      if (idx !== current) { current = idx; set(bgs, idx); set(texts, idx); set(cans, idx); set(dots, idx); }
    };
  }

  // ---------- Manifesto: each word lights up as the text passes the middle of the screen ----------
  function scrub(el) {
    splitWords(el);
    el.classList.add('scrub-ready');
    var words = el.querySelectorAll('.wi');
    return function () {
      var r = el.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      var lit = Math.round(p * words.length);
      for (var k = 0; k < words.length; k++) words[k].classList.toggle('lit', k < lit);
    };
  }

  // ---------- Counters ----------
  function countUp(el) {
    var end = +el.dataset.count, suffix = el.dataset.suffix || '', t0 = null;
    el.textContent = '0' + suffix;
    function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(end * e) + suffix;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // ---------- Sideways scroll while pinned (desktop) ----------
  var wide = window.matchMedia('(min-width: 1024px)');
  function hscroll(sec) {
    var track = sec.querySelector('.hscroll-track'), bar = sec.querySelector('.hscroll-bar span');
    var travel = 0;
    function size() {
      if (!wide.matches) { sec.style.height = ''; track.style.transform = ''; sec.classList.remove('is-pinned'); travel = 0; return; }
      sec.classList.add('is-pinned');
      travel = Math.max(0, track.scrollWidth - window.innerWidth + 48);
      sec.style.height = (travel + window.innerHeight) + 'px';
    }
    size();
    window.addEventListener('resize', size);
    return function () {
      if (!travel) return;
      var r = sec.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, -r.top / travel));
      track.style.transform = 'translate3d(' + (-p * travel).toFixed(1) + 'px,0,0)';
      if (bar) bar.style.transform = 'scaleX(' + p + ')';
    };
  }

  // ---------- Parallax: background scenes drift slower than the page ----------
  function parallax(el, speed) {
    var box = el.parentElement;
    return function () {
      var r = box.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      el.style.translate = '0 ' + (-r.top * speed).toFixed(1) + 'px';
    };
  }

  // ---------- Set up each page ----------
  document.addEventListener('abp:page', function () {
    scrollers = [];
    var app = document.getElementById('app');
    if (!app) return;
    if (reduce) return;
    app.querySelectorAll('h1 .line-mask').forEach(function (m) { m.closest('h1').classList.add('is-in'); });
    // Page titles and section headings rise in word by word (not ones with gradient text)
    app.querySelectorAll('h1, h2').forEach(function (h) {
      if (h.querySelector('.line-mask, .bg-clip-text, img, svg') || h.closest('form')) return;
      h.setAttribute('data-split', '');
    });
    app.querySelectorAll('[data-split]').forEach(function (h) { splitWords(h); if (io) io.observe(h); else h.classList.add('is-in'); });
    // Large photos open like a curtain
    app.querySelectorAll('img.object-cover, figure img').forEach(function (img) {
      if (img.closest('.brand-reel, .hero-stage, header') || img.classList.contains('brand-scene-img') || img.getAttribute('aria-hidden') === 'true') return;
      if ((img.getAttribute('class') || '').indexOf('absolute') !== -1) return;
      img.classList.add('img-reveal');
      if (io) io.observe(img); else img.classList.add('is-in');
    });
    // Buttons that pull toward the pointer
    app.querySelectorAll('a.rounded-full, button.rounded-full').forEach(function (a) {
      if (/\bpy-(3|4)\b/.test(a.className) && /\bpx-(6|7|8)\b/.test(a.className)) a.setAttribute('data-magnetic', '');
    });
    // Stat numbers count up (15+, 11, 50+, 100%)
    app.querySelectorAll('.font-display, .font-black').forEach(function (el) {
      if (el.children.length || el.hasAttribute('data-count')) return;
      var m = /^(\d{1,3})([+%]?)$/.exec(el.textContent.trim());
      if (m && m[1].charAt(0) !== '0' && +m[1] >= 5) { el.setAttribute('data-count', m[1]); if (m[2]) el.setAttribute('data-suffix', m[2]); }
    });
    app.querySelectorAll('.hscroll').forEach(function (s) { scrollers.push(hscroll(s)); });
    app.querySelectorAll('.brand-scene-img').forEach(function (img) { scrollers.push(parallax(img, 0.22)); });
    app.querySelectorAll('.brand-reel').forEach(function (s) { scrollers.push(brandReel(s)); });
    app.querySelectorAll('[data-scrub]').forEach(function (s) { scrollers.push(scrub(s)); });
    if (io) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } });
      }, { threshold: 0.6 });
      app.querySelectorAll('[data-count]').forEach(function (c) { cio.observe(c); });
    }
    onScroll();
    if (lenis) lenis.resize();
  });

  if (!finePointer || reduce) return;

  // ---------- Magnetic buttons ----------
  document.addEventListener('pointermove', function (e) {
    var m = e.target.closest && e.target.closest('[data-magnetic]');
    if (!m) return;
    var r = m.getBoundingClientRect();
    var x = (e.clientX - r.left - r.width / 2) * 0.28, y = (e.clientY - r.top - r.height / 2) * 0.35;
    m.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
  });
  document.addEventListener('pointerout', function (e) {
    var m = e.target.closest && e.target.closest('[data-magnetic]');
    if (m && !m.contains(e.relatedTarget)) m.style.transform = '';
  });

  // ---------- Cursor ring ----------
  var ring = document.createElement('div');
  ring.className = 'cursor-ring';
  ring.setAttribute('aria-hidden', 'true');
  ring.innerHTML = '<span class="cursor-label"></span>';
  var dot = document.createElement('div');
  dot.className = 'cursor-dot';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(ring);
  document.body.appendChild(dot);
  root.classList.add('has-cursor');
  var label = ring.firstChild;
  var mx = -100, my = -100, rx = -100, ry = -100, shown = false;
  document.addEventListener('pointermove', function (e) {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
    if (!shown) { shown = true; rx = mx; ry = my; root.classList.add('cursor-on'); }
    var t = e.target.closest ? e.target.closest('a, button, summary, label, [data-cursor], input, textarea, select') : null;
    var text = t ? (t.getAttribute('data-cursor') || (t.matches('a[href^="/product/"], .lift') ? 'View' : '')) : '';
    ring.classList.toggle('is-link', !!t && !t.matches('input, textarea, select'));
    ring.classList.toggle('is-text', !!text);
    if (label.textContent !== text) label.textContent = text;
  });
  document.addEventListener('pointerleave', function () { shown = false; root.classList.remove('cursor-on'); });
  document.addEventListener('pointerdown', function () { ring.classList.add('is-down'); });
  document.addEventListener('pointerup', function () { ring.classList.remove('is-down'); });
  (function loop() {
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    ring.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px)';
    requestAnimationFrame(loop);
  })();
})();
