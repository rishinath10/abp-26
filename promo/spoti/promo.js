// Spoti Boost promo video, 15 s, 9:16, drawn with three.js.
//
// Every frame is a pure function of time t (seconds), so the video renders frame by frame
// (render.js steps t at 30 fps and records each frame). Cuts sit on a 120 BPM beat (0.5 s).
// The cans are the website's 3D can (src/fizz3d.js) wrapped in labels unwrapped from the
// product mockups (unwrap.py). Text is HTML laid over the canvas, animated from the same t.
//
// Build: npx esbuild promo/spoti/promo.js --bundle --format=iife --outfile=promo/spoti/build/promo.js
window.__abpNoAuto = true;
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Vector2, Vector3, Object3D, Group, Mesh, PlaneGeometry,
  ShaderMaterial, SphereGeometry, InstancedMesh, DynamicDrawUsage, PMREMGenerator, AmbientLight, DirectionalLight,
  NeutralToneMapping, SRGBColorSpace, TextureLoader, MeshBasicMaterial, CustomBlending, OneFactor, ZeroFactor,
  AddEquation, BoxGeometry, BufferGeometry, Float32BufferAttribute, Points, MeshPhysicalMaterial, MeshStandardMaterial,
  CylinderGeometry, CanvasTexture, ExtrudeGeometry, Shape, DoubleSide, NoColorSpace,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { buildCan, studio, condensation, shadowTexture, bubbleMaterial, sparkMaterial } from '../../src/fizz3d.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { buildCity } from './city.js';

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const easeOutCubic = (k) => 1 - Math.pow(1 - k, 3);
const easeOutExpo = (k) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k));
const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const easeOutBack = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const R = (a, b) => a + rnd() * (b - a);

const GLOW = {
  transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation,
  blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
};

export const FLAVOURS = [
  { id: 'spoti-isotonic', name: 'ISOTONIC', sub: 'ELECTROLYTE DRINK', accent: '#2f7bff', deep: '#071a4a' },
  { id: 'spoti-mint-lemon', name: 'MINT LEMON', sub: 'SPARKLING ISOTONIC', accent: '#22d36b', deep: '#03260f' },
  { id: 'spoti-vitamin-c-orange', name: 'VITAMIN C\nORANGE', sub: 'VITAMIN 1000MG', accent: '#ff8a00', deep: '#3a1500' },
  { id: 'spoti-vitamin-c-lemon', name: 'VITAMIN C\nLEMON', sub: 'VITAMIN 1000MG', accent: '#c8f53a', deep: '#1e2a00' },
];
const LOGO_U = 0.148; // where the first logo sits round the label (from unwrap.py)
const FRONT = -LOGO_U * Math.PI * 2;

// ---------- scene ----------
export async function init(canvas, { base = '' } = {}) {
  const W = canvas.width, H = canvas.height;
  const renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, alpha: false });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(24, W / H, 0.1, 1500);
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studio(), 0.015).texture;
  scene.add(new AmbientLight(0xffffff, 0.06));
  const key = new DirectionalLight(0xffffff, 2.2); key.position.set(-7, 9, 9); scene.add(key);
  const rim = new DirectionalLight(0xffffff, 3); rim.position.set(8, 3, -6); scene.add(rim);
  const rim2 = new DirectionalLight(0xffffff, 1.5); rim2.position.set(-9, 1, -5); scene.add(rim2);

  // Backdrop: deep colour, a glow behind the can, stadium light beams from above, vignette
  const bg = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({
    depthWrite: false,
    uniforms: { uA: { value: new Color('#02040c') }, uB: { value: new Color('#071a4a') }, uC: { value: new Color('#2f7bff') }, uT: { value: 0 }, uBeam: { value: 1 }, uFlash: { value: 0 }, uAspect: { value: W / H } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.999, 1.0); }',
    fragmentShader: `
      uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform float uT; uniform float uBeam; uniform float uFlash; uniform float uAspect;
      varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      void main(){
        // night sky: deep navy overhead, a city-lit violet haze toward the horizon
        vec3 col = mix(uB, uA, smoothstep(0.0, 0.85, vUv.y));
        col += uC * 0.12 * exp(-pow((vUv.y - 0.3) * 3.0, 2.0));
        vec2 sp = floor(vUv * vec2(700.0 * uAspect, 700.0));
        float st = step(0.9975, hash(sp)) * smoothstep(0.35, 0.8, vUv.y) * (0.5 + 0.5 * sin(uT * 3.0 + hash(sp + 1.0) * 30.0));
        col += vec3(0.8, 0.85, 1.0) * st * 0.7;
        // searchlights sweeping up from the city
        vec2 q = vUv - vec2(0.5, -0.1); q.x *= uAspect;
        float ang = atan(q.x, q.y), beams = 0.0;
        for (int i = 0; i < 4; i++) {
          float fi = float(i);
          float a0 = (fi - 1.5) * 0.32 + 0.18 * sin(uT * 0.5 + fi * 2.1);
          beams += smoothstep(0.02, 0.0, abs(ang - a0));
        }
        col += vec3(0.6, 0.75, 1.0) * beams * 0.07 * uBeam * smoothstep(1.3, 0.2, length(q));
        col += (hash(vUv * 900.0 + uT) - 0.5) * 0.012;
        col = mix(col, vec3(1.0), uFlash * 0.5);
        gl_FragColor = vec4(col, 1.0);
      }`,
  }));
  bg.frustumCulled = false; bg.renderOrder = -10;
  scene.add(bg);
  const BG = bg.material.uniforms;

  // ---------- the four cans ----------
  const wet = condensation(2048, 1024);
  const loader = new TextureLoader();
  const cans = await Promise.all(FLAVOURS.map((f) => new Promise((res) => {
    loader.load(`${base}/images/cans3d/${f.id}-label.webp`, (t) => {
      t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
      const built = buildCan({ wet });
      built.labelMat.map = t; built.labelMat.needsUpdate = true;
      const pivot = new Group(); built.group.position.y = -built.H / 2; pivot.add(built.group);
      pivot.scale.set(1, 1.06, 1); // 315 ml and 325 ml cans are a little taller
      pivot.visible = false; scene.add(pivot);
      res({ ...f, pivot, spin: built.group });
    });
  })));
  const shadowTex = shadowTexture();

  // ---------- the KLCC night city, glow ----------
  const kl = buildCity(scene, { W, H });
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new Vector2(W / 2, H / 2), 0.6, 0.35, 1.75));
  composer.addPass(new OutputPass());

  // ---------- particles ----------
  const dummy = new Object3D();
  // splash: water droplets thrown up with the can, rim-lit like the bubbles
  const N_SPLASH = 420;
  const dropMat = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, metalness: 0, transmission: 1, thickness: 0.6, ior: 1.33, attenuationColor: new Color('#e9f8ff'), attenuationDistance: 1.5, envMapIntensity: 1.8, specularIntensity: 1 });
  const drops = new InstancedMesh(new SphereGeometry(1, 16, 12), dropMat, N_SPLASH);
  drops.instanceMatrix.setUsage(DynamicDrawUsage); drops.frustumCulled = false; scene.add(drops);
  const splashP = Array.from({ length: N_SPLASH }, () => {
    const a = R(0, Math.PI * 2), up = R(0.35, 1), sp = R(8, 26);
    return { v: new Vector3(Math.cos(a) * sp * R(0.25, 0.75), sp * up, Math.sin(a) * sp * R(0.2, 0.6)), r: Math.pow(rnd(), 2.4) * 0.32 + 0.04, d: R(0, 0.12) };
  });
  // bubbles rising all the time
  const N_BUB = 160;
  const bubMat = bubbleMaterial('#ffffff');
  const bubs = new InstancedMesh(new SphereGeometry(1, 16, 12), bubMat, N_BUB);
  bubs.instanceMatrix.setUsage(DynamicDrawUsage); bubs.frustumCulled = false; scene.add(bubs);
  const bubP = Array.from({ length: N_BUB }, () => ({ x: R(-11, 11), y: R(-20, 20), z: R(-12, 4), r: Math.pow(rnd(), 2) * 0.2 + 0.03, s: R(1.5, 4.5), ph: R(0, 6.3) }));
  // ice cubes
  const iceMat = new MeshPhysicalMaterial({ color: 0xeef9ff, roughness: 0.12, metalness: 0, transmission: 1, thickness: 1.2, ior: 1.31, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.6 });
  const iceGeo = new RoundedBoxGeometry(1, 1, 1, 4, 0.16);
  const ice = Array.from({ length: 7 }, (_, i) => {
    const m = new Mesh(iceGeo, iceMat); m.frustumCulled = false; scene.add(m);
    const a = (i / 7) * Math.PI * 2 + R(-0.3, 0.3);
    return { m, v: new Vector3(Math.cos(a) * R(4, 8), R(9, 17), Math.sin(a) * R(2, 4) + 2), s: R(0.9, 1.6), spin: new Vector3(R(-3, 3), R(-3, 3), R(-3, 3)) };
  });
  // speed lines rushing toward the camera
  const N_LINES = 140;
  const lineMat = new ShaderMaterial({
    ...GLOW,
    uniforms: { uOpacity: { value: 0 }, uC: { value: new Color('#ffffff') } },
    vertexShader: 'varying float vZ; void main(){ vZ = position.z + 0.5; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform float uOpacity; uniform vec3 uC; varying float vZ; void main(){ float o = uOpacity * vZ; gl_FragColor = vec4(mix(uC, vec3(1.0), 0.5) * o, o); }',
  });
  const lines = new InstancedMesh(new BoxGeometry(0.04, 0.04, 1), lineMat, N_LINES);
  lines.instanceMatrix.setUsage(DynamicDrawUsage); lines.frustumCulled = false; scene.add(lines);
  const lineP = Array.from({ length: N_LINES }, () => { const a = R(0, 6.283), r = R(3, 16); return { x: Math.cos(a) * r, y: Math.sin(a) * r, z0: R(0, 1), len: R(3, 10), sp: R(0.8, 1.6) }; });
  // sparks that burst at each cut
  const N_SP = 500;
  const spMat = sparkMaterial('#ffffff');
  const spGeoPos = new Float32Array(N_SP * 3), spSeed = new Float32Array(N_SP);
  const spGeo = new BufferGeometry();
  spGeo.setAttribute('position', new Float32BufferAttribute(spGeoPos, 3));
  for (let i = 0; i < N_SP; i++) spSeed[i] = rnd();
  spGeo.setAttribute('aSeed', new Float32BufferAttribute(spSeed, 1));
  const sparks = new Points(spGeo, spMat); sparks.frustumCulled = false; scene.add(sparks);
  spMat.uniforms.uScale.value = H / 700;
  const spDir = Array.from({ length: N_SP }, () => new Vector3(R(-1, 1), R(-1, 1), R(-0.6, 0.6)).normalize().multiplyScalar(R(4, 18)));

  // ---------- one frame ----------
  const accent = new Color(), deep = new Color(), tmp = new Color();
  function setAccent(i, j = i, k = 0) {
    accent.set(FLAVOURS[i].accent).lerp(tmp.set(FLAVOURS[j].accent), k);
    deep.set(FLAVOURS[i].deep).lerp(tmp.set(FLAVOURS[j].deep), k);
  }
  const look = new Vector3();
  function shoot(pos, lookAt, fov = 24, roll = 0) {
    camera.position.copy(pos); camera.fov = fov; camera.updateProjectionMatrix();
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.lookAt(look.copy(lookAt));
  }
  const show = (list) => cans.forEach((c, i) => { c.pivot.visible = list.includes(i); });

  // ---------- fruit: citrus slices and mint leaves for each flavour's splash ----------
  function citrusTex(rind, zest, pith, flesh, dark) {
    const S = 1024, C = S / 2, mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
    const col = mk(), bmp = mk(), g = col.getContext('2d'), b = bmp.getContext('2d');
    b.fillStyle = '#808080'; b.fillRect(0, 0, S, S);
    const disc = (ctx, r, f) => { ctx.fillStyle = f; ctx.beginPath(); ctx.arc(C, C, r, 0, 7); ctx.fill(); };
    disc(g, 510, zest); disc(g, 496, rind);
    for (let k = 0; k < 2500; k++) { const a = rnd() * 6.283, r = 497 + rnd() * 12; g.fillStyle = `rgba(0,0,0,${rnd() * 0.18})`; g.fillRect(C + Math.cos(a) * r, C + Math.sin(a) * r, 2, 2); } // zest pores
    const pg = g.createRadialGradient(C, C, 380, C, C, 470); pg.addColorStop(0, pith); pg.addColorStop(1, '#fffdf3');
    disc(g, 470, pg); disc(b, 470, '#9a9a9a');
    const N = 11, RIN = 26, ROUT = 432;
    for (let k = 0; k < N; k++) {
      const w = 0.032, a0 = (k / N) * 6.283 + w, a1 = ((k + 1) / N) * 6.283 - w, am = (a0 + a1) / 2;
      const path = (ctx) => { ctx.beginPath(); ctx.moveTo(C + Math.cos(am) * RIN, C + Math.sin(am) * RIN);
        ctx.quadraticCurveTo(C + Math.cos(a0) * ROUT * 0.6, C + Math.sin(a0) * ROUT * 0.6, C + Math.cos(a0 + 0.02) * ROUT, C + Math.sin(a0 + 0.02) * ROUT);
        ctx.arc(C, C, ROUT, a0 + 0.02, a1 - 0.02);
        ctx.quadraticCurveTo(C + Math.cos(a1) * ROUT * 0.6, C + Math.sin(a1) * ROUT * 0.6, C + Math.cos(am) * RIN, C + Math.sin(am) * RIN); ctx.closePath(); };
      const gr = g.createRadialGradient(C, C, RIN, C, C, ROUT); gr.addColorStop(0, dark); gr.addColorStop(0.25, flesh); gr.addColorStop(0.85, flesh); gr.addColorStop(1, dark);
      g.save(); path(g); g.fillStyle = gr; g.fill(); g.clip();
      b.save(); path(b); b.fillStyle = '#6a6a6a'; b.fill(); b.clip();
      for (let v = 0; v < 520; v++) { // juice cells: teardrops pointing at the centre
        const a = a0 + rnd() * (a1 - a0), r = RIN + 10 + Math.sqrt(rnd()) * (ROUT - RIN - 10), len = 14 + rnd() * 26, wid = 4 + rnd() * 6;
        const x = C + Math.cos(a) * r, y = C + Math.sin(a) * r;
        g.fillStyle = `rgba(255,250,225,${0.04 + rnd() * 0.14})`; g.beginPath(); g.ellipse(x, y, len, wid, a, 0, 7); g.fill();
        g.strokeStyle = `rgba(120,60,0,${0.06 + rnd() * 0.08})`; g.lineWidth = 1.5; g.stroke();
        b.fillStyle = `rgba(255,255,255,${0.25 + rnd() * 0.35})`; b.beginPath(); b.ellipse(x, y, len, wid, a, 0, 7); b.fill();
      }
      g.restore(); b.restore();
    }
    disc(g, RIN + 6, pith); disc(b, RIN + 6, '#9a9a9a');
    const map = new CanvasTexture(col); map.colorSpace = SRGBColorSpace; map.anisotropy = 8;
    const bump = new CanvasTexture(bmp); bump.colorSpace = NoColorSpace;
    return { map, bump };
  }
  const sliceGeo = new CylinderGeometry(1, 1, 0.13, 72);
  const sliceMats = (rind, tex) => {
    // wet cut face: bumpy juice cells under a thin glossy film of juice
    const face = new MeshPhysicalMaterial({ map: tex.map, bumpMap: tex.bump, bumpScale: 2.5, roughness: 0.45, clearcoat: 0.7, clearcoatRoughness: 0.08, sheen: 0.12, sheenColor: new Color('#ffe6b0'), envMapIntensity: 0.9 });
    return [new MeshStandardMaterial({ color: rind, roughness: 0.6, bumpMap: tex.bump, bumpScale: 0.6 }), face, face];
  };
  const ORANGE = sliceMats('#e8700c', citrusTex('#f08214', '#d65d00', '#fff1d2', '#ff9214', '#e25f00'));
  const LEMON = sliceMats('#ecd012', citrusTex('#f3d41a', '#d9b800', '#fffbe6', '#fff07a', '#f0cf2c'));
  const leafShape = new Shape();
  leafShape.moveTo(0, -1); leafShape.bezierCurveTo(0.75, -0.55, 0.62, 0.55, 0, 1.15); leafShape.bezierCurveTo(-0.62, 0.55, -0.75, -0.55, 0, -1);
  const leafGeo = new ExtrudeGeometry(leafShape, { depth: 0.015, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 24 });
  { // cup the leaf and wrinkle it slightly
    const lp = leafGeo.attributes.position;
    for (let k = 0; k < lp.count; k++) { const x = lp.getX(k), y = lp.getY(k); lp.setZ(k, lp.getZ(k) + 0.32 * x * x - 0.06 * y * y + 0.02 * Math.sin(y * 9) * Math.abs(x)); }
    leafGeo.computeVertexNormals();
  }
  const leafTex = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 740; const g = c.getContext('2d');
    const X = (x) => ((x + 0.75) / 1.5) * 512, Y = (y) => 740 - ((y + 1) / 2.15) * 740;
    const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, '#1d7a35'); gr.addColorStop(0.5, '#3fb454'); gr.addColorStop(1, '#1d7a35');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 740);
    g.strokeStyle = 'rgba(200,255,200,0.55)'; g.lineWidth = 7; g.beginPath(); g.moveTo(X(0), Y(-1)); g.lineTo(X(0), Y(1.1)); g.stroke();
    g.lineWidth = 3;
    for (let k = 0; k < 7; k++) { const y = -0.8 + k * 0.28; [-1, 1].forEach((sd) => { g.beginPath(); g.moveTo(X(0), Y(y)); g.quadraticCurveTo(X(sd * 0.3), Y(y + 0.12), X(sd * 0.55), Y(y + 0.32)); g.stroke(); }); }
    for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(0,40,0,${rnd() * 0.08})`; g.fillRect(rnd() * 512, rnd() * 740, 3, 3); }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.repeat.set(1 / 1.5, 1 / 2.15); t.offset.set(0.5, 1 / 2.15); return t;
  })();
  const leafMat = new MeshPhysicalMaterial({ map: leafTex, bumpMap: leafTex, bumpScale: 1.2, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.25, sheen: 0.5, sheenColor: new Color('#bfffc8'), side: DoubleSide, envMapIntensity: 1.1 });
  // the juice colour and opacity for each flavour's splash
  const JUICE = [['#eef9ff', 2.5], ['#e8f8b4', 1.2], ['#ffb347', 0.55], ['#fff07a', 0.7]]; // tint, how far light goes before taking the colour
  const FRUIT = [[], [['lemon', 5], ['leaf', 9]], [['orange', 8]], [['lemon', 8]]];
  const fruit = FRUIT.map((list) => {
    const out = [];
    list.forEach(([kind, n]) => {
      for (let k = 0; k < n; k++) {
        const m = kind === 'leaf' ? new Mesh(leafGeo, leafMat) : new Mesh(sliceGeo, kind === 'orange' ? ORANGE : LEMON);
        m.visible = false; m.frustumCulled = false; scene.add(m);
        // fan outward around the can; pieces in front stay clear of the logo
        let a = (k / n) * Math.PI * 2 + R(-0.3, 0.3), z = R(-5, 5), dist = R(5.5, 10);
        if (z > 1.5 && Math.abs(Math.cos(a)) * dist < 5) a = (Math.cos(a) >= 0 ? 0 : Math.PI) + R(-0.5, 0.5);
        const size = kind === 'leaf' ? R(0.9, 1.4) : R(1.3, 2.1);
        out.push({ m, dir: new Vector3(Math.cos(a) * dist, Math.sin(a) * dist * 0.9 + 1, z), size, spin: new Vector3(R(-2, 2), R(-2, 2), R(-2, 2)), rot0: new Vector3(R(0, 6), R(0, 6), R(0, 6)), d: R(0, 0.08) });
      }
    });
    return out;
  });
  function fruitAt(t, t0, which) {
    fruit.forEach((list, i) => list.forEach((f) => {
      const k = t - t0 - f.d;
      f.m.visible = i === which && k >= 0 && k <= 1.1;
      if (!f.m.visible) return;
      const e = 1 - Math.exp(-k * 6); // burst out fast, then drift (slow motion)
      f.m.position.set(f.dir.x * e, f.dir.y * e - 2 * k * k, f.dir.z * e - 1);
      f.m.scale.setScalar(f.size * Math.min(1, k * 8));
      f.m.rotation.set(f.rot0.x + f.spin.x * (e * 2 + k), f.rot0.y + f.spin.y * (e * 2 + k), f.rot0.z + f.spin.z * (e * 2 + k));
    }));
  }
  // juice: droplets bursting out radially from behind the can
  const tmpV = new Vector3();
  function juiceAt(t, t0, origin) {
    const k = t - t0;
    for (let i = 0; i < N_SPLASH; i++) {
      const p = splashP[i], d = spDir[i % N_SP], kk = k - p.d * 0.5;
      if (kk < 0 || kk > 1.1 || i % 3 === 0) dummy.scale.setScalar(0);
      else {
        const e = 1 - Math.exp(-kk * 5), sp = 5 * Math.exp(-kk * 5);
        dummy.position.set(origin.x + d.x * e * 0.75, origin.y + d.y * e * 0.75 - 3 * kk * kk, origin.z + d.z * e * 0.6);
        // stretch each drop along its motion so it reads as flying liquid
        tmpV.set(d.x * sp * 0.75, d.y * sp * 0.75 - 6 * kk, d.z * sp * 0.6);
        const v = tmpV.length(), r = (p.r * 0.5 + 0.025) * (1 - kk / 1.4);
        dummy.lookAt(tmpV.add(dummy.position));
        dummy.scale.set(r, r, r * (1 + Math.min(v * 0.08, 1.4)));
      }
      dummy.updateMatrix(); drops.setMatrixAt(i, dummy.matrix);
    }
    drops.instanceMatrix.needsUpdate = true;
  }
  function splashAt(t, t0, origin, scale = 1) {
    const k = t - t0;
    for (let i = 0; i < N_SPLASH; i++) {
      const p = splashP[i], kk = k - p.d;
      dummy.rotation.set(0, 0, 0);
      if (kk < 0 || kk > 1.6) { dummy.scale.setScalar(0); }
      else {
        dummy.position.set(origin.x + p.v.x * kk * scale, origin.y + (p.v.y * kk - 15 * kk * kk) * scale, origin.z + p.v.z * kk * scale);
        dummy.scale.setScalar(p.r * scale * (1 - kk / 1.8));
      }
      dummy.updateMatrix(); drops.setMatrixAt(i, dummy.matrix);
    }
    drops.instanceMatrix.needsUpdate = true;
  }
  function burstSparks(t, t0, origin, dur = 1) {
    const k = clamp((t - t0) / dur);
    for (let i = 0; i < N_SP; i++) {
      const d = spDir[i], e = easeOutExpo(k);
      spGeoPos[i * 3] = origin.x + d.x * e; spGeoPos[i * 3 + 1] = origin.y + d.y * e - k * k * 2; spGeoPos[i * 3 + 2] = origin.z + d.z * e;
    }
    spGeo.attributes.position.needsUpdate = true;
    spMat.uniforms.uOpacity.value = t >= t0 ? (1 - k) * 1.3 : 0;
  }
  function iceAt(t, t0, on) {
    ice.forEach((c) => {
      const k = t - t0;
      c.m.visible = on && k >= 0;
      if (!c.m.visible) return;
      const kk = k < 0.8 ? k : 0.8 + (k - 0.8) * 0.15; // thrown fast, then hang in slow motion
      c.m.position.set(c.v.x * kk * 0.6, -6 + (c.v.y * kk - 9 * kk * kk) * 0.6, c.v.z * kk * 0.4);
      c.m.scale.setScalar(c.s);
      c.m.rotation.set(c.spin.x * kk, c.spin.y * kk, c.spin.z * kk);
    });
  }
  function bubblesAt(t, speed = 1, op = 1) {
    for (let i = 0; i < N_BUB; i++) {
      const b = bubP[i];
      const y = ((b.y + t * b.s * speed + 20) % 40) - 20;
      dummy.position.set(b.x + Math.sin(t * 2 + b.ph) * 0.2, y, b.z);
      dummy.scale.setScalar(b.r); dummy.updateMatrix(); bubs.setMatrixAt(i, dummy.matrix);
    }
    bubs.instanceMatrix.needsUpdate = true;
    bubMat.uniforms.uOpacity.value = op;
  }
  function linesAt(t, op) {
    lineMat.uniforms.uOpacity.value = op;
    lineMat.uniforms.uC.value.copy(accent);
    if (op <= 0) return;
    for (let i = 0; i < N_LINES; i++) {
      const l = lineP[i];
      const z = -60 + (((l.z0 + t * l.sp) % 1) * 80);
      dummy.position.set(l.x + camera.position.x, l.y + camera.position.y * 0.3, z);
      dummy.scale.set(1, 1, l.len); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); lines.setMatrixAt(i, dummy.matrix);
    }
    lines.instanceMatrix.needsUpdate = true;
  }
  const BEAT = 0.5;
  const pulse = (t) => { const b = (t % BEAT) / BEAT; return Math.exp(-b * 9); }; // kick envelope

  function frame(t) {
    BG.uT.value = t; BG.uFlash.value = 0; BG.uBeam.value = 1;
    dropMat.color.set('#ffffff'); dropMat.attenuationColor.set('#e9f8ff'); dropMat.attenuationDistance = 2.5;
    fruitAt(t, -10, -1);
    splashAt(t, -10, new Vector3()); burstSparks(t, -10, new Vector3());
    iceAt(t, 0, false); linesAt(t, 0); bubblesAt(t, 1, 0.8);
    kl.setRibbons(false); kl.ribbons.position.set(0, 0, 0); kl.ribbons.scale.setScalar(1);
    cans.forEach((c) => { c.pivot.position.set(0, 0, 0); c.pivot.rotation.set(0, 0, 0); c.spin.rotation.set(0, 0, 0); c.pivot.scale.set(1, 1.06, 1); });
    let scene_ = 0;

    if (t < 2) {
      // ---- 1. THIRSTY? The can bursts up through a splash of water and ice
      scene_ = 1;
      setAccent(0);
      show([0]);
      const c = cans[0];
      const k = easeOutBack(seg(t, 0.25, 1.05));
      c.pivot.position.y = lerp(-17, 0.4, k);
      c.spin.rotation.y = FRONT - (1 - easeOutCubic(seg(t, 0.25, 1.7))) * Math.PI * 6;
      c.pivot.rotation.z = (1 - easeOutCubic(seg(t, 0.25, 1.4))) * 0.5;
      c.pivot.rotation.x = 0.08;
      burstSparks(t, 0.3, new Vector3(0, -2, 0), 1.2);
      kl.setRibbons(true, seg(t, 0.3, 0.9)); kl.ribbons.position.copy(c.pivot.position);
      if (t > 0.25) linesAt(t, Math.exp(-(t - 0.25) * 3) * 0.9);
      const push = easeOutCubic(seg(t, 0, 2));
      shoot(new Vector3(Math.sin(t * 0.6) * 2, lerp(0.5, 2.2, push), lerp(66, 54, push)), new Vector3(0, 2.6, 0), 24, -0.06 + 0.03 * t);
      BG.uFlash.value = Math.max(0, 1 - Math.abs(t - 0.25) * 10) * 0.6;
      bubblesAt(t, 1.6, 1);
    } else if (t < 5) {
      // ---- 2. REHYDRATE. Close-ups: condensation down the label, then the lid and tab
      scene_ = 2;
      setAccent(0);
      show([0]);
      const c = cans[0];
      c.pivot.rotation.x = 0;
      if (t < 3.5) {
        const k = seg(t, 2, 3.5);
        c.spin.rotation.y = FRONT + 0.55 - k * 0.6;
        shoot(new Vector3(lerp(3.4, 1.4, k), lerp(-3.4, 1.8, easeInOut(k)), 13.5), new Vector3(lerp(0.3, 0, k), lerp(-2.6, 2.4, easeInOut(k)), 0), 30, 0.05);
      } else {
        // the camera swings round the whole can, light sliding across the wet label
        const k = seg(t, 3.5, 5), e = easeInOut(k);
        c.spin.rotation.y = FRONT + 0.5 - k * 0.7;
        const a = lerp(-0.55, 0.45, e);
        kl.setRibbons(true, seg(t, 3.5, 3.8));
        shoot(new Vector3(Math.sin(a) * 25, lerp(-0.5, 2.5, e), Math.cos(a) * 25), new Vector3(0, lerp(0.8, 1.6, e), 0), 30, lerp(0.07, -0.05, e));
      }
      BG.uFlash.value = Math.max(0, 1 - (t - 2) * 12) * 0.8 + Math.max(0, 1 - Math.abs(t - 3.5) * 14) * 0.6;
      bubblesAt(t, 0.6, 0.9);
    } else if (t < 9) {
      // ---- 3. Each flavour, one per second, whipping in on the beat
      scene_ = 3;
      const i = Math.min(3, Math.floor(t - 5)), t0 = 5 + i;
      setAccent(i);
      show([i]);
      const c = cans[i];
      const k = easeOutExpo(seg(t, t0, t0 + 0.45));
      c.pivot.position.set(lerp(i % 2 ? -18 : 18, 0, k), lerp(-1.5, -0.4, k), 0);
      c.spin.rotation.y = FRONT - (1 - easeOutCubic(seg(t, t0, t0 + 0.7))) * Math.PI * 4 * (i % 2 ? -1 : 1) + (t - t0) * 0.4;
      c.pivot.rotation.z = (1 - k) * (i % 2 ? 0.6 : -0.6);
      const s = 1 + pulse(t) * 0.025;
      c.pivot.scale.set(s, 1.06 * s, s);
      burstSparks(t, t0 + 0.05, new Vector3(0, 0, -1), 0.9);
      kl.setRibbons(true); kl.ribbons.position.copy(c.pivot.position);
      linesAt(t, Math.exp(-(t - t0) * 5) * 0.9);
      shoot(new Vector3(0, 1.8, lerp(50, 54, seg(t, t0, t0 + 1))), new Vector3(0, 2.6, 0), 24, (i % 2 ? 1 : -1) * 0.03);
      BG.uFlash.value = Math.max(0, 1 - (t - t0) * 12) * 0.7;
      bubblesAt(t, 1.2, 1);
    } else if (t < 12) {
      // ---- 4. RECHARGE. All four orbit, speed lines rushing past
      scene_ = 4;
      const k = seg(t, 9, 12);
      const ci = Math.floor((t - 9) * 2) % 4;
      setAccent(ci, (ci + 1) % 4, ((t - 9) * 2) % 1);
      show([0, 1, 2, 3]);
      const orbit = (t - 9) * lerp(1.4, 3.2, k) + 0.4;
      cans.forEach((c, i) => {
        const a = orbit + (i / 4) * Math.PI * 2;
        c.pivot.position.set(Math.sin(a) * 5.2, Math.sin(a * 2 + i) * 0.7 - 0.6, Math.cos(a) * 5.2);
        c.spin.rotation.y = FRONT - a * 0.15 + (t - 9) * (i % 2 ? 2 : -2);
        c.pivot.rotation.z = Math.cos(a) * 0.12;
        const s = 1 + pulse(t) * 0.05;
        c.pivot.scale.set(s, 1.06 * s, s);
      });
      linesAt(t, 0.55 + 0.35 * pulse(t));
      kl.setRibbons(true, 0.85); kl.ribbons.scale.set(1.9, 1.1, 1.9);
      shoot(new Vector3(Math.sin(t * 0.8) * 3, lerp(9, 6, k), lerp(82, 74, k)), new Vector3(0, 3.2, 0), 26, Math.sin(t * 1.3) * 0.04);
      BG.uFlash.value = Math.max(0, 1 - (t - 9) * 12) * 0.7 + pulse(t) * 0.04;
      bubblesAt(t, 2.4, 1);
    } else {
      // ---- 5. SPOTI BOOST. JOM! The line-up
      scene_ = 5;
      setAccent(0);
      accent.set('#4fc3ff');
      show([0, 1, 2, 3]);
      // a clean row: same size, clear gaps, each can turned to face the camera, dropping in on the beat
      const k = easeOutCubic(seg(t, 12, 15));
      const camZ = lerp(146, 140, k), camY = 12;
      const xs = [-10.5, -3.5, 3.5, 10.5];
      cans.forEach((c, i) => {
        const t0 = 12 + i * 0.12, d = easeOutBack(seg(t, t0, t0 + 0.55));
        c.pivot.position.set(xs[i], lerp(34, 0, d), 0);
        c.pivot.visible = t >= t0 - 0.02;
        c.spin.rotation.y = FRONT - Math.atan2(xs[i], camZ) - (1 - easeOutCubic(seg(t, t0, t0 + 0.8))) * Math.PI * 2;
        c.pivot.rotation.z = 0;
        const s = 1 + Math.exp(-((t - t0 - 0.5) ** 2) * 60) * 0.04; // little bounce as it lands
        c.pivot.scale.set(s, 1.06 / s, s);
      });
      burstSparks(t, 12.5, new Vector3(0, -2, -2), 1.6);
      linesAt(t, Math.exp(-(t - 12) * 5) * 0.9);
      shoot(new Vector3(0, camY, camZ), new Vector3(0, 0, 0), 24, 0);
      BG.uFlash.value = Math.max(0, 1 - (t - 12) * 8) * 0.9;
      BG.uBeam.value = 1.3;
      bubblesAt(t, 1, 0.9);
    }

    BG.uA.value.set('#03061a'); BG.uB.value.set('#1d1f4e'); BG.uC.value.copy(accent);
    kl.update(t, accent);
    rim.color.copy(accent); rim2.color.copy(accent).lerp(tmp.set('#ffffff'), 0.5);
    spMat.uniforms.uAccent.value.copy(accent); spMat.uniforms.uTime.value = t;
    composer.render();
    return scene_;
  }

  return { frame, FLAVOURS };
}
