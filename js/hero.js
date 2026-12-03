// Interactive hero: cans drop in with a liquid splash, tilt in 3D with the pointer,
// swap places when tapped, and burst with a splash from the centre can.
// window.initHero(section) returns a cleanup function, called when leaving the home page.
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);

  window.initHero = function initHero(section) {
    const stage = section.querySelector('#hero-stage');
    const canvas = section.querySelector('#splash-canvas');
    const blob = section.querySelector('#hero-blob');
    const cans = [...stage.querySelectorAll('.hero-can')];
    if (!stage || !canvas) return () => {};

    const ctx = canvas.getContext('2d');
    const cleanups = [];
    const on = (el, ev, fn, opts) => { el.addEventListener(ev, fn, opts); cleanups.push(() => el.removeEventListener(ev, fn, opts)); };

    // ---------- Canvas sizing ----------
    let W = 0, H = 0, dpr = 1;
    function resize() {
      const r = section.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    const ro = new ResizeObserver(resize); ro.observe(section);
    cleanups.push(() => ro.disconnect());

    // ---------- Particles ----------
    const drops = [];   // splash droplets
    const rings = [];   // ripple rings at the splash base
    const bubbles = []; // ambient rising bubbles

    function hexToRgb(hex) {
      const n = parseInt(hex.replace('#', ''), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }

    // Splash from point (x, y). dir = 'up' for a fountain (can opening), 'crown' for a landing splash.
    function splash(x, y, color, power = 1, dir = 'crown') {
      if (reduceMotion) return;
      const rgb = hexToRgb(color);
      const big = Math.round(26 * power), small = Math.round(46 * power);
      const spread = dir === 'up' ? 0.55 : 1.15;
      for (let i = 0; i < big; i++) {
        const a = -Math.PI / 2 + rand(-spread, spread) * (Math.PI / 2);
        const s = rand(4, 10.5) * power;
        drops.push({ x: x + rand(-10, 10), y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rand(3, 7.5) * Math.sqrt(power), life: 1, decay: rand(0.008, 0.014), rgb });
      }
      for (let i = 0; i < small; i++) {
        const a = -Math.PI / 2 + rand(-spread * 1.2, spread * 1.2) * (Math.PI / 2);
        const s = rand(6, 14) * power;
        drops.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rand(1, 2.6), life: 1, decay: rand(0.012, 0.022), rgb });
      }
      if (dir === 'crown') {
        rings.push({ x, y, rx: 12, ry: 4, life: 1, rgb, grow: 4.2 * power });
        rings.push({ x, y, rx: 6, ry: 2, life: 1.15, rgb, grow: 2.6 * power });
      }
    }

    for (let i = 0; i < 26; i++) {
      bubbles.push({ x: rand(0, 1), y: rand(0, 1), r: rand(1.5, 4.5), v: rand(0.0006, 0.0018), wob: rand(0, Math.PI * 2), gold: Math.random() < 0.5 });
    }

    function drawDrop(d) {
      const speed = Math.hypot(d.vx, d.vy);
      const ang = Math.atan2(d.vy, d.vx);
      const stretch = 1 + Math.min(speed * 0.09, 1.4);
      const a = Math.max(d.life, 0);
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(ang);
      ctx.fillStyle = `rgba(${d.rgb[0]},${d.rgb[1]},${d.rgb[2]},${0.92 * a})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, d.r * stretch, d.r, 0, 0, Math.PI * 2);
      ctx.fill();
      if (d.r > 2.5) { // glossy highlight
        ctx.fillStyle = `rgba(255,255,255,${0.55 * a})`;
        ctx.beginPath();
        ctx.ellipse(d.r * 0.25, -d.r * 0.35, d.r * 0.35, d.r * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // ---------- Pointer tilt ----------
    let tx = 0, ty = 0, cx = 0, cy = 0;
    let lastInteraction = performance.now();
    if (!reduceMotion) {
      on(section, 'pointermove', (e) => {
        const r = stage.getBoundingClientRect();
        tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 0.75)));
        ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height * 0.75)));
        lastInteraction = performance.now();
      });
      on(section, 'pointerleave', () => { tx = 0; ty = 0; });
    }

    // ---------- Can positions ----------
    const slotOf = (el) => Number(el.dataset.slot);
    const canAt = (slot) => cans.find((c) => slotOf(c) === slot);

    function basePoint(can, where = 'base') {
      const img = can.querySelector('img').getBoundingClientRect();
      const s = section.getBoundingClientRect();
      const x = img.left + img.width / 2 - s.left;
      const y = where === 'top' ? img.top + img.height * 0.06 - s.top : img.bottom - img.height * 0.03 - s.top;
      return { x, y };
    }

    function setBlob(can) {
      if (blob) blob.style.setProperty('--liquid', can.dataset.liquid);
    }

    // ---------- Intro: cans drop in and splash ----------
    const timers = [];
    const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); };
    cleanups.push(() => timers.forEach(clearTimeout));

    const landings = [];
    setBlob(canAt(1));
    if (!reduceMotion) {
      const order = [0, 2, 1]; // left, right, then the hero centre can
      order.forEach((slot, i) => {
        const can = canAt(slot);
        const drop = can.querySelector('.hero-drop');
        const delay = 250 + i * 320;
        const dur = 1000;
        const anim = drop.animate([
          { transform: 'translateY(-115vh) rotate(-14deg)', easing: 'cubic-bezier(.55,0,1,.45)' },
          { transform: 'translateY(0) rotate(0)', offset: 0.62, easing: 'ease-out' },
          { transform: 'translateY(0) scale(1.07, .9)', offset: 0.72, easing: 'ease-out' },
          { transform: 'translateY(-18px) scale(.97, 1.04)', offset: 0.86, easing: 'ease-in' },
          { transform: 'translateY(0) scale(1)' },
        ], { duration: dur, delay, fill: 'backwards' });
        // Splash when the can actually touches down (checked in the animation loop).
        landings.push({ anim, at: delay + dur * 0.62, can, power: slot === 1 ? 1.25 : 0.85 });
      });
    }

    // ---------- Interactions ----------
    const lastHover = new Map();

    function wiggle(can) {
      can.querySelector('.hero-drop').animate([
        { transform: 'rotate(0) scale(1)' },
        { transform: 'rotate(-7deg) scale(1.06)' },
        { transform: 'rotate(6deg) scale(1.04)' },
        { transform: 'rotate(-3deg) scale(1.02)' },
        { transform: 'rotate(0) scale(1)' },
      ], { duration: 650, easing: 'ease-out' });
    }

    cans.forEach((can) => {
      on(can, 'click', (e) => {
        if (e.target.closest('a')) return; // the label link navigates to the product page
        lastInteraction = performance.now();
        const slot = slotOf(can);
        if (slot === 1) {
          wiggle(can);
          const p = basePoint(can, 'top');
          splash(p.x, p.y, can.dataset.liquid, 1.35, 'up');
          return;
        }
        // Swap the tapped can into the centre.
        const centre = canAt(1);
        centre.dataset.slot = String(slot);
        can.dataset.slot = '1';
        setBlob(can);
        later(() => {
          const p = basePoint(can);
          splash(p.x, p.y, can.dataset.liquid, 1.1, 'crown');
        }, 520);
      });

      on(can, 'keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('a')) { e.preventDefault(); can.click(); }
      });

      on(can, 'pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        const now = performance.now();
        if (now - (lastHover.get(can) || 0) < 1600) return;
        lastHover.set(can, now);
        const p = basePoint(can);
        splash(p.x, p.y, can.dataset.liquid, 0.45, 'crown');
      });
    });

    // ---------- Animation loop ----------
    let raf = 0, visible = true, lastIdle = performance.now();
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); });
    io.observe(section);
    cleanups.push(() => io.disconnect());

    function frame(now) {
      raf = 0;
      if (!visible || document.hidden) return;

      // Ease the tilt towards the pointer.
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      cans.forEach((can) => {
        const slot = slotOf(can);
        const depth = slot === 1 ? 14 : 26;
        can.querySelector('.hero-tilt').style.transform =
          `translate3d(${cx * depth}px, ${cy * depth * 0.5}px, 0) rotateY(${cx * 20}deg) rotateX(${-cy * 12}deg)`;
      });
      if (blob) blob.style.translate = `${-cx * 22}px ${-cy * 14}px`;

      for (let i = landings.length - 1; i >= 0; i--) {
        const l = landings[i];
        const t = l.anim.currentTime;
        if (t === null || l.anim.playState === 'finished' || t >= l.at) {
          landings.splice(i, 1);
          const p = basePoint(l.can);
          splash(p.x, p.y, l.can.dataset.liquid, l.power, 'crown');
        }
      }

      // Occasional idle splash so the hero keeps moving.
      if (!reduceMotion && now - lastInteraction > 4000 && now - lastIdle > 4200) {
        lastIdle = now;
        const can = cans[Math.floor(Math.random() * cans.length)];
        const p = basePoint(can);
        splash(p.x, p.y, can.dataset.liquid, 0.5, 'crown');
      }

      ctx.clearRect(0, 0, W, H);

      // Ambient bubbles.
      if (!reduceMotion) {
        for (const b of bubbles) {
          b.y -= b.v; b.wob += 0.02;
          if (b.y < -0.05) { b.y = 1.05; b.x = rand(0, 1); }
          const x = b.x * W + Math.sin(b.wob) * 8, y = b.y * H;
          ctx.strokeStyle = b.gold ? 'rgba(250,204,21,0.35)' : 'rgba(147,197,253,0.35)';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(x, y, b.r, 0, Math.PI * 2); ctx.stroke();
        }
      }

      // Ripple rings.
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.rx += r.grow; r.ry += r.grow * 0.3; r.life -= 0.022;
        if (r.life <= 0) { rings.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(${r.rgb[0]},${r.rgb[1]},${r.rgb[2]},${Math.min(r.life, 1) * 0.7})`;
        ctx.lineWidth = 2.5 * r.life;
        ctx.beginPath(); ctx.ellipse(r.x, r.y, r.rx, r.ry, 0, 0, Math.PI * 2); ctx.stroke();
      }

      // Droplets.
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.vy += 0.32; d.vx *= 0.992;
        d.x += d.vx; d.y += d.vy;
        d.life -= d.decay;
        if (d.life <= 0 || d.y > H + 20) { drops.splice(i, 1); continue; }
        drawDrop(d);
      }

      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    const onVis = () => { if (!document.hidden && !raf) raf = requestAnimationFrame(frame); };
    on(document, 'visibilitychange', onVis);
    cleanups.push(() => cancelAnimationFrame(raf));

    return () => cleanups.forEach((fn) => fn());
  };
})();
