// 3D for the home page, drawn with three.js:
// - fizz and ice: rising bubbles, tumbling ice cubes and gold sparkle behind the hero and the
//   brand scene, reacting to the mouse and to scrolling;
// - a real 3D Big Power can in the hero, wrapped in the printed label, that visitors can spin.
//
// This is the source. The site loads the bundled, minified copy in js/fizz3d.js, built with:
//   npx esbuild src/fizz3d.js --bundle --minify --format=iife --target=es2018 --outfile=js/fizz3d.js
// (three@0.188.0 and esbuild installed next to it; neither is needed on the server.)
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Vector2, Vector3, Object3D, Group,
  SphereGeometry, InstancedMesh, ShaderMaterial, MeshPhysicalMaterial, Mesh,
  AmbientLight, DirectionalLight, PointLight, PMREMGenerator, BufferGeometry, Float32BufferAttribute,
  Points, ACESFilmicToneMapping, SRGBColorSpace, DynamicDrawUsage, MathUtils,
  LatheGeometry, TextureLoader, MeshStandardMaterial, CircleGeometry, NeutralToneMapping,
  CustomBlending, OneFactor, ZeroFactor, AddEquation, BackSide, MeshBasicMaterial, PlaneGeometry, BoxGeometry,
  CanvasTexture, RepeatWrapping, ExtrudeGeometry, Shape, Path, NoColorSpace,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const rand = (a, b) => a + Math.random() * (b - a);

// Light that only adds to what is behind the canvas (colour premultiplied, canvas alpha left at 0),
// so glassy edges glow over the page and never darken it.
const GLOW = {
  transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation,
  blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
};

// Bubbles: see-through in the middle, bright at the rim, with a small highlight
const bubbleMaterial = (accent) => new ShaderMaterial({
  ...GLOW,
  uniforms: { uAccent: { value: new Color(accent) }, uOpacity: { value: 0 } },
  vertexShader: `
    varying vec3 vN; varying vec3 vV;
    void main() {
      vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * mat3(instanceMatrix) * normal);
      vV = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    uniform vec3 uAccent; uniform float uOpacity;
    varying vec3 vN; varying vec3 vV;
    void main() {
      float rim = pow(1.0 - abs(dot(vN, vV)), 2.6);
      float spec = pow(max(dot(vN, normalize(vec3(-0.45, 0.6, 0.65))), 0.0), 48.0);
      vec3 col = mix(vec3(1.0), uAccent, 0.55) * rim * 1.25 + vec3(1.0) * spec * 1.4;
      float a = (rim * 0.85 + spec) * uOpacity;
      gl_FragColor = vec4(col * a, a);
    }`,
});

// Gold dust that twinkles
const sparkMaterial = (accent) => new ShaderMaterial({
  ...GLOW,
  uniforms: { uTime: { value: 0 }, uAccent: { value: new Color(accent) }, uOpacity: { value: 0 }, uScale: { value: 1 } },
  vertexShader: `
    attribute float aSeed; uniform float uTime; uniform float uScale; varying float vTw;
    void main() {
      vec3 p = position;
      p.y += sin(uTime * 0.25 + aSeed * 6.283) * 0.35;
      p.x += cos(uTime * 0.2 + aSeed * 4.0) * 0.25;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      vTw = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * (1.2 + aSeed * 2.0) + aSeed * 30.0), 3.0);
      gl_PointSize = (2.0 + aSeed * 4.0) * uScale * (12.0 / -mv.z);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    uniform vec3 uAccent; uniform float uOpacity; varying float vTw;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      float a = smoothstep(0.5, 0.0, d);
      float o = a * vTw * uOpacity;
      gl_FragColor = vec4(mix(uAccent, vec3(1.0), 0.35) * o, o);
    }`,
});

/**
 * Puts the scene into `container` (positioned; the canvas fills it).
 * opts: { lite: boolean, accent: '#FACC15', getAccent?: () => string, ice?: number, bubbles?: number, side?: 'right'|'center' }
 * Returns { destroy() }.
 */
function mount(container, opts = {}) {
  const lite = !!opts.lite;
  const canvas = document.createElement('canvas');
  canvas.className = 'fizz3d';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: !lite, powerPreference: 'high-performance' });
  } catch (e) { canvas.remove(); return { destroy() {} }; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 14);

  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envTex = pmrem.fromScene(room, 0.04).texture;
  scene.environment = envTex;

  scene.add(new AmbientLight(0xffffff, 0.35));
  const key = new DirectionalLight(0xfff1c9, 2.2); key.position.set(-4, 6, 8); scene.add(key);
  const glow = new PointLight(0xfacc15, 30, 18, 2); glow.position.set(3, 1, 5); scene.add(glow);

  const world = new Group();
  scene.add(world);
  const accent = new Color(opts.accent || '#FACC15');
  const targetAccent = accent.clone();

  // Field size at z = 0 (recomputed on resize)
  const view = { w: 10, h: 6 };
  const sideX = () => (opts.side === 'center' ? 0 : view.w * 0.18);

  // ----- Ice cubes -----
  const iceCount = opts.ice != null ? opts.ice : (lite ? 4 : 7);
  const iceGeo = new RoundedBoxGeometry(1, 1, 1, lite ? 2 : 4, 0.16);
  // Ice: clear in the middle, bright at the edges and where the light hits, tinted by the brand colour
  const iceMat = new ShaderMaterial({
    ...GLOW,
    uniforms: { uAccent: { value: new Color(accent) }, uOpacity: { value: 0 } },
    vertexShader: `
      varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vP = position;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uAccent; uniform float uOpacity;
      varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main() {
        float f = pow(1.0 - abs(dot(vN, vV)), 2.2);
        float spec = pow(max(dot(reflect(-vV, vN), normalize(vec3(-0.4, 0.7, 0.6))), 0.0), 40.0);
        vec3 a = abs(vP) * 2.0;
        float edge = smoothstep(0.82, 0.98, max(max(min(a.x, a.y), min(a.y, a.z)), min(a.x, a.z)));
        vec3 ice = vec3(0.78, 0.9, 1.0);
        float frost = 0.5 + 0.5 * sin(vP.x * 9.0 + vP.y * 7.0) * sin(vP.z * 8.0 - vP.y * 5.0);
        float fill = 0.08 + frost * 0.06 + (vP.y + 0.5) * 0.06;
        vec3 col = ice * fill + mix(ice, uAccent, 0.3) * (f * 0.95 + edge * 0.7) + vec3(1.0) * spec * 1.4;
        float o = uOpacity;
        gl_FragColor = vec4(col * o, o);
      }`,
  });
  const ice = [];
  for (let i = 0; i < iceCount; i++) {
    const m = new Mesh(iceGeo, iceMat);
    const s = rand(0.4, 0.8);
    m.scale.setScalar(s);
    m.userData = {
      home: new Vector3(), drift: rand(0, Math.PI * 2), spin: new Vector3(rand(-0.3, 0.3), rand(-0.4, 0.4), rand(-0.2, 0.2)),
      depth: rand(-3, 2.5), push: new Vector3(),
    };
    m.rotation.set(rand(0, 6), rand(0, 6), rand(0, 6));
    world.add(m); ice.push(m);
  }
  function placeIce() {
    ice.forEach((m, i) => {
      const t = (i + 0.5) / ice.length;
      const angle = t * Math.PI * 2 + 0.4;
      m.userData.home.set(
        sideX() + Math.cos(angle) * view.w * rand(0.1, 0.25),
        Math.sin(angle) * view.h * rand(0.25, 0.4),
        m.userData.depth,
      );
      m.position.copy(m.userData.home);
    });
  }

  // ----- Bubbles -----
  const bubbleCount = opts.bubbles != null ? opts.bubbles : (lite ? 55 : 140);
  const bubbleGeo = new SphereGeometry(1, lite ? 14 : 22, lite ? 10 : 16);
  const bMat = bubbleMaterial(accent);
  const bubbles = new InstancedMesh(bubbleGeo, bMat, bubbleCount);
  bubbles.instanceMatrix.setUsage(DynamicDrawUsage);
  world.add(bubbles);
  const B = [];
  const dummy = new Object3D();
  function spawn(b, anywhere) {
    b.x = sideX() + rand(-view.w * 0.55, view.w * 0.55);
    b.y = anywhere ? rand(-view.h * 0.6, view.h * 0.6) : -view.h * 0.62 - rand(0, 1.5);
    b.z = rand(-4, 3);
    b.r = Math.pow(Math.random(), 2.2) * 0.17 + 0.025;
    b.speed = rand(0.35, 0.9) * (0.6 + b.r * 3);
    b.phase = rand(0, 6.28); b.wob = rand(0.15, 0.45);
    b.vx = 0; b.vy = 0;
  }
  for (let i = 0; i < bubbleCount; i++) { const b = {}; B.push(b); }

  // ----- Sparkle -----
  const sparkCount = lite ? 120 : 320;
  const sGeo = new BufferGeometry();
  const sp = new Float32Array(sparkCount * 3), seed = new Float32Array(sparkCount);
  for (let i = 0; i < sparkCount; i++) { seed[i] = Math.random(); }
  sGeo.setAttribute('position', new Float32BufferAttribute(sp, 3));
  sGeo.setAttribute('aSeed', new Float32BufferAttribute(seed, 1));
  const sMat = sparkMaterial(accent);
  const sparks = new Points(sGeo, sMat);
  world.add(sparks);
  function placeSparks() {
    for (let i = 0; i < sparkCount; i++) {
      sp[i * 3] = rand(-view.w * 0.6, view.w * 0.6);
      sp[i * 3 + 1] = rand(-view.h * 0.6, view.h * 0.6);
      sp[i * 3 + 2] = rand(-6, 3);
    }
    sGeo.attributes.position.needsUpdate = true;
  }

  // ----- Size -----
  function resize() {
    const w = container.clientWidth || 1, h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    view.h = 2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    view.w = view.h * camera.aspect;
    sMat.uniforms.uScale.value = renderer.getPixelRatio() * (h / 800);
    placeIce(); placeSparks();
    B.forEach((b) => spawn(b, true));
  }
  const ro = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(container); else window.addEventListener('resize', resize);
  resize();

  // ----- Input -----
  const mouse = new Vector2(0, 0), mouseSmooth = new Vector2(0, 0);
  const mouseWorld = new Vector3(999, 999, 0);
  let lastScroll = window.scrollY, scrollVel = 0;
  function onMove(e) {
    const r = container.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    mouse.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    mouseWorld.set(mouse.x * view.w / 2, mouse.y * view.h / 2, 0);
  }
  window.addEventListener('pointermove', onMove, { passive: true });

  // ----- Run only while on screen -----
  let visible = false, raf = 0, last = performance.now(), time = 0, fade = 0;
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }, { rootMargin: '100px' });
  io.observe(container);
  function onVis() { if (!document.hidden && visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  document.addEventListener('visibilitychange', onVis);

  function tick(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
    fade = Math.min(1, fade + dt * 0.8);

    // scroll speed makes the fizz rush upward
    const sy = window.scrollY; scrollVel = MathUtils.lerp(scrollVel, (sy - lastScroll) / Math.max(dt, 0.001), 0.1); lastScroll = sy;
    const rush = MathUtils.clamp(scrollVel / 900, -1.5, 3);

    // accent follows the brand on show
    if (opts.getAccent) { const a = opts.getAccent(); if (a) targetAccent.set(a); }
    accent.lerp(targetAccent, Math.min(1, dt * 3));
    bMat.uniforms.uAccent.value.copy(accent); sMat.uniforms.uAccent.value.copy(accent); glow.color.copy(accent);
    bMat.uniforms.uOpacity.value = fade; sMat.uniforms.uOpacity.value = fade * 0.9; sMat.uniforms.uTime.value = time;
    iceMat.uniforms.uOpacity.value = fade * 0.85; iceMat.uniforms.uAccent.value.copy(accent);

    // camera leans with the mouse for depth
    mouseSmooth.lerp(mouse, Math.min(1, dt * 2.5));
    camera.position.x = mouseSmooth.x * 0.9; camera.position.y = mouseSmooth.y * 0.55;
    camera.lookAt(0, 0, 0);
    glow.position.set(mouseWorld.x * 0.8, mouseWorld.y * 0.8, 5);

    // ice: float, tumble, get nudged by the pointer
    ice.forEach((m) => {
      const u = m.userData;
      const dx = m.position.x - mouseWorld.x, dy = m.position.y - mouseWorld.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 6) { const f = (6 - d2) / 6 * 1.8 * dt; u.push.x += dx * f; u.push.y += dy * f; }
      u.push.multiplyScalar(1 - Math.min(1, dt * 1.6));
      m.position.set(
        u.home.x + Math.sin(time * 0.35 + u.drift) * 0.35 + u.push.x,
        u.home.y + Math.cos(time * 0.45 + u.drift) * 0.45 + u.push.y - rush * 0.15,
        u.home.z,
      );
      m.rotation.x += u.spin.x * dt * (1 + Math.abs(rush));
      m.rotation.y += u.spin.y * dt * (1 + Math.abs(rush));
      m.rotation.z += u.spin.z * dt;
    });

    // bubbles: rise, wobble, part around the pointer
    for (let i = 0; i < B.length; i++) {
      const b = B[i];
      b.y += (b.speed + Math.max(0, rush) * 1.6) * dt;
      const dx = b.x - mouseWorld.x, dy = b.y - mouseWorld.y, d2 = dx * dx + dy * dy;
      if (d2 < 2.2) { const f = (2.2 - d2) * 3 * dt; b.vx += dx * f; b.vy += dy * f; }
      b.vx *= 1 - Math.min(1, dt * 2.5); b.vy *= 1 - Math.min(1, dt * 2.5);
      b.x += b.vx * dt * 3; b.y += b.vy * dt * 3;
      if (b.y > view.h * 0.62) spawn(b, false);
      dummy.position.set(b.x + Math.sin(time * 1.6 + b.phase) * b.wob * 0.3, b.y, b.z);
      const squish = 1 + Math.sin(time * 3 + b.phase) * 0.06;
      dummy.scale.set(b.r * squish, b.r / squish, b.r);
      dummy.updateMatrix();
      bubbles.setMatrixAt(i, dummy.matrix);
    }
    bubbles.instanceMatrix.needsUpdate = true;

    world.rotation.y = mouseSmooth.x * 0.06;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  }

  return {
    destroy() {
      if (raf) cancelAnimationFrame(raf);
      visible = false;
      io.disconnect(); if (ro) ro.disconnect(); else window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      iceGeo.dispose(); iceMat.dispose(); bubbleGeo.dispose(); bMat.dispose(); sGeo.dispose(); sMat.dispose();
      envTex.dispose(); pmrem.dispose(); room.dispose && room.dispose();
      renderer.dispose(); canvas.remove();
    },
  };
}

// ---------------------------------------------------------------------------
// A real drinks can: the printed label (from the print dieline) wrapped round a
// lathe-turned can body, with an aluminium lid and base. Drag to spin it.
// opts: { label: url, lite: boolean, front: 0..1 (where on the label faces forward), onReady() }
// ---------------------------------------------------------------------------
// A dark photo studio with softboxes, used only for reflections
function studio() {
  const s = new Scene();
  const room = new Mesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial({ color: 0x06080f, side: BackSide }));
  room.scale.set(44, 30, 44); s.add(room);
  const box = (w, h, x, y, z, color, power) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: 2 }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  box(2.2, 26, -10, 0, 7, 0xffffff, 12);     // main strip, front left
  box(1, 26, 8, 0, 10, 0xfff4e0, 8);         // thin strip, front right
  box(4, 26, 12, 0, -7, 0xffc04a, 9);        // warm gold rim behind right
  box(2.5, 22, -12, 0, -9, 0x9ec5ff, 1.6);   // cool rim behind left
  box(12, 8, 0, 14, 0, 0xffffff, 1.4);       // soft top light
  box(30, 4, 0, -13, 6, 0x1b2236, 1);        // faint floor bounce
  return s;
}

// Condensation on a cold can: a height field of droplets and mist turned into a normal map,
// plus a gloss map (droplets glossy, misted film satin). Wraps seamlessly around the can.
function condensation(W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const k = W / 2048;
  const drop = (x, y, r, a) => {
    for (const dx of [-W, 0, W]) {
      const gr = g.createRadialGradient(x + dx - r * 0.25, y - r * 0.3, r * 0.1, x + dx, y, r);
      gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.6, `rgba(255,255,255,${a * 0.75})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x + dx, y, r, r * 1.08, 0, 0, Math.PI * 2); g.fill();
    }
  };
  for (let i = 0; i < 7000 * k; i++) drop(Math.random() * W, Math.random() * H, (0.7 + Math.random() * 1.2) * k, 0.18); // mist
  // droplets gather in patches, as condensation does
  const patches = Array.from({ length: 14 }, () => [Math.random() * W, Math.random() * H, (180 + Math.random() * 380) * k]);
  for (let i = 0; i < 700 * Math.max(k, 0.7); i++) {
    const pc = patches[i % patches.length], a = Math.random() * 6.283, d = Math.pow(Math.random(), 0.7) * pc[2];
    drop(pc[0] + Math.cos(a) * d, pc[1] + Math.sin(a) * d * 0.7, (2.5 + Math.pow(Math.random(), 2.5) * 10) * k, 0.95);
  }
  for (let i = 0; i < 26; i++) { // a few drops running down
    let x = Math.random() * W, y = Math.random() * H * 0.6; const len = (60 + Math.random() * 220) * k, r = (3 + Math.random() * 3) * k;
    for (let t = 0; t < len; t += r * 0.6) { drop(x, y + t, r * (0.75 + 0.25 * Math.sin(t * 0.05)), 0.7); x += (Math.random() - 0.5) * k; }
    drop(x, y + len, r * 1.6, 1);
  }
  const src = g.getImageData(0, 0, W, H).data;
  const h = (x, y) => src[(((y + H) % H) * W + ((x + W) % W)) * 4] / 255;
  const nC = document.createElement('canvas'); nC.width = W; nC.height = H;
  const rC = document.createElement('canvas'); rC.width = W; rC.height = H;
  const nI = nC.getContext('2d').createImageData(W, H), rI = rC.getContext('2d').createImageData(W, H);
  const st = 5.5 / k;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = (h(x + 1, y) - h(x - 1, y)) * st, dy = (h(x, y + 1) - h(x, y - 1)) * st;
      const l = Math.sqrt(dx * dx + dy * dy + 1), i = (y * W + x) * 4;
      nI.data[i] = (-dx / l * 0.5 + 0.5) * 255; nI.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; nI.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; nI.data[i + 3] = 255;
      const v = h(x, y), rough = v > 0.45 ? 0.05 : 0.17 - v * 0.2;  // wet drops shine, misted lacquer slightly less
      rI.data[i] = rI.data[i + 1] = rI.data[i + 2] = rough * 255; rI.data[i + 3] = 255;
    }
  }
  nC.getContext('2d').putImageData(nI, 0, 0); rC.getContext('2d').putImageData(rI, 0, 0);
  const mk = (cv) => { const t = new CanvasTexture(cv); t.wrapS = RepeatWrapping; t.colorSpace = NoColorSpace; return t; };
  return { normal: mk(nC), rough: mk(rC) };
}

function shadowTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 96;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 48, 4, 128, 48, 120);
  gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(0.35, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.save(); g.scale(1, 0.4); g.translate(0, 72); g.fillStyle = gr; g.fillRect(0, -72, 256, 312); g.restore();
  return new CanvasTexture(c);
}

// A drinks can built at real size (cm), base at y = 0: printed body (texture v 0..1 = base..neck),
// rolled rim, recessed lid with a stay-on tab, domed base. Used by the website and the promo video.
// opts: { lite, wet (shared condensation maps) }. Returns { group, labelMat, wet, R, H, dispose() }.
function buildCan(opts = {}) {
  const lite = !!opts.lite;
  // Can sizes in cm: 199 mm round (r = 3.17), 108 mm tall
  const R = 3.17, H = 10.8, SEG = lite ? 96 : 160;
  const can = new Group();
  const P = (x, y) => new Vector2(x, y);

  // Printed body: straight wall, then a rounded shoulder up to the neck
  const bodyPts = [P(2.98, 0.42), P(3.1, 0.52), P(3.16, 0.7), P(R, 1.0), P(R, 4), P(R, 7), P(R, 8.85), P(3.165, 9.05), P(3.14, 9.25),
    P(3.09, 9.45), P(3.01, 9.65), P(2.91, 9.86), P(2.81, 10.05), P(2.73, 10.22), P(2.68, 10.36)];
  const bodyGeo = new LatheGeometry(bodyPts, SEG);
  const y0 = 0.0, y1 = 10.55;
  const pos = bodyGeo.attributes.position, uv = bodyGeo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, (pos.getY(i) - y0) / (y1 - y0));
  uv.needsUpdate = true;

  // Bare aluminium: rolled rim, recessed lid, domed base
  const alu = new MeshPhysicalMaterial({ side: 2, color: 0xe8ebef, metalness: 1, roughness: 0.24, envMapIntensity: 1.5, clearcoat: 0.3, clearcoatRoughness: 0.2 });
  const lidMat = new MeshPhysicalMaterial({ side: 2, color: 0xeef0f3, metalness: 1, roughness: 0.42, envMapIntensity: 2.1, clearcoat: 0.25, clearcoatRoughness: 0.3 });
  const aluDull = new MeshPhysicalMaterial({ side: 2, color: 0xe2e5e9, metalness: 1, roughness: 0.4, envMapIntensity: 1.8 });
  const lidGeo = new LatheGeometry([
    // rolled rim (double seam), then the deep groove inside it, then the recessed lid panel with a raised ring
    P(2.68, 10.36), P(2.672, 10.41), P(2.683, 10.46), P(2.703, 10.5), P(2.712, 10.54), P(2.703, 10.575),
    P(2.67, 10.595), P(2.627, 10.59), P(2.597, 10.56), P(2.578, 10.49), P(2.563, 10.4), P(2.545, 10.32), P(2.52, 10.27),
    P(2.485, 10.235), P(2.445, 10.255), P(2.42, 10.33), P(2.385, 10.4), P(2.3, 10.435), P(2.08, 10.45), P(2.02, 10.475), P(1.96, 10.45), P(1.3, 10.46),
    P(0.6, 10.468), P(0.001, 10.47)], SEG);
  const baseGeo = new LatheGeometry([P(0.001, 0.62), P(0.9, 0.58), P(1.7, 0.45), P(2.2, 0.3), P(2.45, 0.14), P(2.6, 0.03), P(2.72, 0),
    P(2.84, 0.04), P(2.93, 0.18), P(2.98, 0.42)], SEG);
  const LID_Y = 10.47;
  const flat = (shape, depth, bevel, mat, y) => {
    const g = new ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 28 });
    g.rotateX(-Math.PI / 2); // shape lies on the lid; depth points up
    const m = new Mesh(g, mat); m.position.y = y; return m;
  };
  const rrect = (path, x0, y0, x1, y1, r, cw) => { // rounded rectangle, as outline or hole
    if (!cw) {
      path.moveTo(x0 + r, y0); path.lineTo(x1 - r, y0); path.quadraticCurveTo(x1, y0, x1, y0 + r); path.lineTo(x1, y1 - r);
      path.quadraticCurveTo(x1, y1, x1 - r, y1); path.lineTo(x0 + r, y1); path.quadraticCurveTo(x0, y1, x0, y1 - r); path.lineTo(x0, y0 + r); path.quadraticCurveTo(x0, y0, x0 + r, y0);
    } else {
      path.moveTo(x0 + r, y0); path.quadraticCurveTo(x0, y0, x0, y0 + r); path.lineTo(x0, y1 - r); path.quadraticCurveTo(x0, y1, x0 + r, y1);
      path.lineTo(x1 - r, y1); path.quadraticCurveTo(x1, y1, x1, y1 - r); path.lineTo(x1, y0 + r); path.quadraticCurveTo(x1, y0, x1 - r, y0); path.lineTo(x0 + r, y0);
    }
    return path;
  };

  // Stay-on pull tab: a long rounded plate with two holes (the "8"), riveted at the centre of the lid
  // (shape y runs toward the rim; it maps to -z once laid flat)
  const tabShape = rrect(new Shape(), -0.56, -0.62, 0.56, 1.72, 0.52);
  tabShape.holes.push(rrect(new Path(), -0.3, -0.36, 0.3, 0.3, 0.26, true));   // slot round the rivet
  tabShape.holes.push(rrect(new Path(), -0.36, 0.52, 0.36, 1.46, 0.33, true));  // finger hole
  const tab = flat(tabShape, 0.035, 0.03, null, LID_Y + 0.045);
  const tabTongue = flat(rrect(new Shape(), -0.17, -0.3, 0.17, 0.05, 0.16), 0.03, 0.015, null, LID_Y + 0.03);
  const rivetGeo = new SphereGeometry(0.15, 24, 12); const rivet = new Mesh(rivetGeo, null); rivet.scale.y = 0.35; rivet.position.set(0, LID_Y + 0.07, 0);

  // Opening: the raised teardrop panel on the other side, pointing at the rivet
  const tear = new Shape();
  tear.moveTo(0, 0.42); tear.quadraticCurveTo(0.42, 0.5, 0.62, 1.0); tear.absarc(0, 1.05, 0.62, 0, Math.PI, false);
  tear.quadraticCurveTo(-0.42, 0.5, 0, 0.42);
  const opening = flat(tear, 0.012, 0.018, null, LID_Y - 0.005);
  opening.rotation.y = Math.PI; // shape y → +z, away from the tab
  // a faint raised bead round the tab's nest
  const nest = new Shape(); nest.absellipse(0, 0.55, 0.78, 1.42, 0, Math.PI * 2, false);
  const nestIn = new Path(); nestIn.absellipse(0, 0.55, 0.72, 1.36, 0, Math.PI * 2, true); nest.holes.push(nestIn);
  const nestRing = flat(nest, 0.006, 0.01, null, LID_Y - 0.004);

  // Cold condensation (normal + gloss maps), shared between cans when given
  const wet = opts.wet || condensation(lite ? 1024 : 2048, lite ? 512 : 1024);
  const labelMat = new MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0.08, roughness: 1, roughnessMap: wet.rough,
    normalMap: wet.normal, normalScale: new Vector2(0.9, 0.9),
    clearcoat: 1, clearcoatRoughness: 0.06, clearcoatNormalMap: wet.normal, clearcoatNormalScale: new Vector2(1.1, 1.1),
    envMapIntensity: 1, specularIntensity: 0.8,
  });
  const body = new Mesh(bodyGeo, labelMat);


  const tabMat = new MeshPhysicalMaterial({ side: 2, color: 0xeceff2, metalness: 1, roughness: 0.32, envMapIntensity: 2, clearcoat: 0.5, clearcoatRoughness: 0.15 });
  [tab, tabTongue, rivet].forEach((m) => { m.material = tabMat; });
  [opening, nestRing].forEach((m) => { m.material = lidMat; });
  can.add(body, new Mesh(lidGeo, lidMat), new Mesh(baseGeo, aluDull), tab, tabTongue, rivet, opening, nestRing);


  const geos = [bodyGeo, baseGeo, lidGeo, rivetGeo, tab.geometry, tabTongue.geometry, opening.geometry, nestRing.geometry];
  return {
    group: can, labelMat, wet, R, H,
    dispose() {
      geos.forEach((g) => g.dispose()); [alu, lidMat, aluDull, tabMat, labelMat].forEach((m) => m.dispose());
      if (!opts.wet) { wet.normal.dispose(); wet.rough.dispose(); }
    },
  };
}

function mountCan(container, opts = {}) {
  const lite = !!opts.lite;
  const canvas = document.createElement('canvas');
  canvas.className = 'can3d';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { canvas.remove(); return { destroy() {} }; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.75 : 2));
  renderer.toneMapping = NeutralToneMapping;   // keeps the print colours true
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.1, 100);
  camera.position.set(0, 0.6, 29);
  camera.lookAt(0, 0, 0);

  // Photo-studio lighting: tall softboxes give the long vertical highlights of real aluminium
  const pmrem = new PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(studio(), 0.015).texture;
  scene.environment = envTex;
  scene.add(new AmbientLight(0xffffff, 0.08));
  const key = new DirectionalLight(0xffffff, 2.2); key.position.set(-7, 9, 9); scene.add(key);
  const rim = new DirectionalLight(0xffc24d, 2.0); rim.position.set(8, 3, -6); scene.add(rim);

  const built = buildCan({ lite });
  const can = built.group, labelMat = built.labelMat, H = built.H, R = built.R;
  const tilt = new Group(); tilt.add(can); scene.add(tilt);
  can.position.y = -H / 2;

  // Soft shadow underneath grounds the floating can
  const shTex = shadowTexture();
  const shadow = new Mesh(new PlaneGeometry(9, 3.2), new MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, opacity: 0.75 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -H / 2 - 0.9; scene.add(shadow);

  // Face the brand logo forward (u = front)
  const front = opts.front != null ? opts.front : 0.19;
  const baseAngle = -front * Math.PI * 2;
  let angle = baseAngle - 0.9, vel = 0, dragging = false, lastX = 0, moved = 0, ready = false;

  const tex = new TextureLoader().load(opts.label, (t) => {
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    t.needsUpdate = true;
    labelMat.map = t; labelMat.needsUpdate = true;
    ready = true;
    renderer.render(scene, camera);
    if (opts.onReady) opts.onReady();
  });

  function resize() {
    const w = container.clientWidth || 1, h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the whole can in frame with some room for the tilt
    const fitH = H * 1.22, fitW = R * 2 * 2.1;
    const dist = Math.max(fitH / (2 * Math.tan(MathUtils.degToRad(camera.fov / 2))), fitW / (2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.aspect));
    camera.position.set(0, 0.6, dist);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }
  const ro = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(container); else window.addEventListener('resize', resize);
  resize();

  // ----- Drag to spin (horizontal drags only, so the page still scrolls on phones) -----
  function down(e) { if (e.pointerType === 'mouse') e.preventDefault(); dragging = true; lastX = e.clientX; moved = 0; vel = 0; canvas.classList.add('is-grabbing'); }
  function move(e) {
    if (!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
    const d = dx * 0.012; angle += d; vel = d * 60;
  }
  function up() { dragging = false; canvas.classList.remove('is-grabbing'); }
  // a drag is not a click on the link the can sits in
  function click(e) { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } moved = 0; }
  canvas.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  canvas.addEventListener('click', click, true);

  const mouse = new Vector2(), ms = new Vector2();
  function onMove(e) { mouse.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1); }
  window.addEventListener('pointermove', onMove, { passive: true });

  let visible = false, raf = 0, last = performance.now(), time = 0, lastScroll = window.scrollY;
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } });
  io.observe(container);
  function onVis() { if (!document.hidden && visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  document.addEventListener('visibilitychange', onVis);

  function tick(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
    const sy = window.scrollY, ds = sy - lastScroll; lastScroll = sy;
    if (!dragging) {
      vel += ds * 0.004;                       // scrolling gives it a spin
      vel *= Math.pow(0.12, dt);               // inertia fades
      angle += (0.32 + vel) * dt;              // slow turn of its own
    }
    can.rotation.y = angle;
    ms.lerp(mouse, Math.min(1, dt * 3));
    tilt.rotation.x = (opts.pitch != null ? opts.pitch : 0.2) + ms.y * 0.1;
    tilt.rotation.z = -0.05 - ms.x * 0.08;
    tilt.position.y = Math.sin(time * 1.1) * 0.18;
    shadow.material.opacity = 0.7 - tilt.position.y * 0.6;
    shadow.scale.setScalar(1 - tilt.position.y * 0.15);
    rim.position.x = 8 + ms.x * 4;
    if (ready) renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  }

  return {
    canvas,
    destroy() {
      if (raf) cancelAnimationFrame(raf);
      visible = false;
      io.disconnect(); if (ro) ro.disconnect(); else window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up); window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      built.dispose(); shadow.geometry.dispose(); shadow.material.dispose();
      tex.dispose(); shTex.dispose(); envTex.dispose(); pmrem.dispose();
      renderer.dispose(); canvas.remove();
    },
  };
}

export { buildCan, studio, condensation, shadowTexture, bubbleMaterial, sparkMaterial };

if (typeof window !== 'undefined' && !window.__abpNoAuto) {
  window.abpFizz = { mount, mountCan };
  document.dispatchEvent(new CustomEvent('abp:fizz-ready'));
}
