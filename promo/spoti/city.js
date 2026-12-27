// A digital night-time KLCC: Petronas Twin Towers, KL Tower, a grid of lit skyscrapers,
// long-exposure traffic trails on the streets, and neon ribbons that swirl round the can.
// Everything is generated (no photos), and animated as a pure function of time t.
import {
  Group, Mesh, InstancedMesh, BoxGeometry, PlaneGeometry, CylinderGeometry, LatheGeometry, ExtrudeGeometry, TubeGeometry,
  Shape, ShaderMaterial, Color, Vector2, Vector3, Object3D, Matrix4, CatmullRomCurve3, DynamicDrawUsage,
  CustomBlending, OneFactor, ZeroFactor, AddEquation,
} from 'three';

const GLOW = {
  transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation,
  blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
};
const FOG = new Color('#0b1430');
const GROUND = -45;           // street level, well below the cans
const U = 1 / 3;              // world units per metre (1 unit = 3 m)

let seed = 11;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const R = (a, b) => a + rnd() * (b - a);

// Facades: windows on a floor grid worked out from world position, random lights per building, distance fog.
function facadeMaterial({ base = '#0b1020', tint = '#ffd9a0', density = 0.45, floorH = 1.25, colW = 1.5, glow = '#000000', bright = 1.4, mullion = 0 } = {}) {
  return new ShaderMaterial({
    uniforms: {
      uBase: { value: new Color(base) }, uTint: { value: new Color(tint) }, uDensity: { value: density },
      uFloor: { value: floorH }, uCol: { value: colW }, uGlow: { value: new Color(glow) }, uBright: { value: bright },
      uMull: { value: mullion }, uFog: { value: FOG },
    },
    vertexShader: `
      varying vec3 vW; varying vec3 vN; varying vec2 vSeed; varying float vDist;
      void main(){
        mat4 m = modelMatrix;
        #ifdef USE_INSTANCING
          m = m * instanceMatrix;
          vSeed = instanceMatrix[3].xz;
        #else
          vSeed = modelMatrix[3].xz;
        #endif
        vec4 wp = m * vec4(position, 1.0);
        vW = wp.xyz; vN = normalize(mat3(m) * normal);
        vec4 mv = viewMatrix * wp; vDist = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uBase; uniform vec3 uTint; uniform float uDensity; uniform float uFloor; uniform float uCol;
      uniform vec3 uGlow; uniform float uBright; uniform float uMull; uniform vec3 uFog;
      varying vec3 vW; varying vec3 vN; varying vec2 vSeed; varying float vDist;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){
        vec3 col = uBase * (0.75 + 0.25 * vN.y) + uGlow;
        if (abs(vN.y) < 0.6) {
          vec2 tg = normalize(vec2(-vN.z, vN.x));
          float h = dot(vW.xz, tg);
          vec2 g = vec2(h / uCol, vW.y / uFloor);
          vec2 cell = floor(g), f = fract(g);
          float win = step(0.16, f.x) * step(f.x, 0.84) * step(0.22, f.y) * step(f.y, 0.82);
          float r = hash(cell + vSeed * 0.37);
          float lit = step(1.0 - uDensity, r);
          float warm = hash(cell.yx + vSeed);
          vec3 wc = mix(uTint, vec3(0.75, 0.88, 1.0), step(0.8, warm)) * (0.55 + 0.9 * hash(cell * 1.7 + 3.1));
          col += win * lit * wc * uBright * 1.6;
          col += uMull * uTint * (1.0 - smoothstep(0.0, 0.08, abs(f.x - 0.5) - 0.42)) * 0.35; // bright vertical fins
        }
        col = mix(col, uFog, smoothstep(140.0, 720.0, vDist) * 0.85);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

// 8-pointed star with filled inner corners: the Petronas floor plan (two squares + arcs)
function petronasPlan(r) {
  const s = new Shape();
  const N = 16;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2 + Math.PI / 8;
    const rr = i % 2 === 0 ? r : r * 0.8;
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
    if (i === 0) s.moveTo(x, y);
    else if (i % 2 === 1) { // round the inner corner a little, like the lobes on the real towers
      const am = a, rr2 = r * 0.86;
      s.quadraticCurveTo(Math.cos(am) * rr2, Math.sin(am) * rr2, x, y);
    } else s.lineTo(x, y);
  }
  return s;
}

function petronasTower(mat, crownMat) {
  const g = new Group();
  const H = 452 * U, Rb = 23 * U;
  // [from, to, radius] in fractions of the height: shaft, then the stepped setbacks
  const tiers = [[0, 0.585, 1], [0.585, 0.665, 0.93], [0.665, 0.735, 0.85], [0.735, 0.79, 0.76], [0.79, 0.83, 0.66], [0.83, 0.86, 0.55]];
  tiers.forEach(([a, b, r]) => {
    const geo = new ExtrudeGeometry(petronasPlan(Rb * r), { depth: (b - a) * H, bevelEnabled: false, curveSegments: 6 });
    geo.rotateX(-Math.PI / 2);
    const m = new Mesh(geo, mat); m.position.y = a * H; g.add(m);
    // a thin bright ring at each setback
    const ring = new Mesh(new CylinderGeometry(Rb * r * 1.01, Rb * r * 1.01, 0.35, 32, 1, true), crownMat);
    ring.position.y = b * H; g.add(ring);
  });
  // pinnacle: stacked rings tapering to the spire
  const prof = [];
  const p = (r, y) => prof.push(new Vector2(r * Rb, y * H));
  p(0.5, 0.86); p(0.46, 0.875); p(0.48, 0.88); p(0.4, 0.895); p(0.42, 0.9); p(0.33, 0.915); p(0.35, 0.92); p(0.25, 0.935);
  p(0.26, 0.94); p(0.16, 0.955); p(0.1, 0.965); p(0.05, 0.975); p(0.025, 1.0); p(0.0, 1.0);
  const crown = new Mesh(new LatheGeometry(prof, 32), crownMat); g.add(crown);
  return g;
}

export function buildCity(scene, { W, H }) {
  // built at 1 unit = 3 m, then shrunk and pushed back so the whole skyline sits behind the cans
  const SC = 0.68;
  const city = new Group(); city.scale.setScalar(SC); city.position.set(0, GROUND * (1 - SC), -150); scene.add(city);
  const dummy = new Object3D();

  // ---- ground with glowing streets
  const roadsX = [-112, -168, -262, -372, -480]; // streets running along x (at these z)
  const roadsZ = [-212, -128, -48, 48, 120, 205, 300]; // streets running along z (at these x)
  const groundMat = new ShaderMaterial({
    uniforms: { uFog: { value: FOG } },
    vertexShader: 'varying vec3 vW; varying float vDist; void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vW = wp.xyz; vec4 mv = viewMatrix * wp; vDist = -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: `
      uniform vec3 uFog; varying vec3 vW; varying float vDist;
      float road(float v, float c){ return 1.0 - smoothstep(4.0, 7.0, abs(v - c)); }
      void main(){
        float r = 0.0;
        ${roadsX.map((z) => `r = max(r, road(vW.z, ${z.toFixed(1)}));`).join(' ')}
        ${roadsZ.map((x) => `r = max(r, road(vW.x, ${x.toFixed(1)}));`).join(' ')}
        vec3 col = vec3(0.012, 0.016, 0.035) + r * vec3(0.09, 0.06, 0.035);
        col = mix(col, uFog * 0.45, smoothstep(160.0, 800.0, vDist) * 0.6);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const ground = new Mesh(new PlaneGeometry(1800, 1600), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, GROUND, -200); city.add(ground);

  // ---- Petronas Twin Towers, centre stage behind the cans
  const ptMat = facadeMaterial({ base: '#1a1a22', tint: '#ffe9c2', density: 0.7, floorH: 1.05, colW: 0.75, glow: '#0a0a10', bright: 1.25, mullion: 0.5 });
  const crownMat = facadeMaterial({ base: '#6d6658', tint: '#fff6e0', density: 0.9, floorH: 0.6, colW: 0.5, glow: '#8a7d62', bright: 1.8, mullion: 0.6 });
  const TZ = -205, gap = 58 * U / 2 + 23 * U; // tower centres 58 m apart edge to edge in the plan
  const twins = [-1, 1].map((sd) => { const t = petronasTower(ptMat, crownMat); t.position.set(sd * gap, GROUND, TZ); city.add(t); return t; });
  // skybridge on the 41st/42nd floors, with its V legs
  const bridgeY = GROUND + 170 * U;
  const bridge = new Mesh(new BoxGeometry(gap * 2 - 2 * 23 * U * 0.8, 9 * U, 8 * U), crownMat);
  bridge.position.set(0, bridgeY, TZ); city.add(bridge);
  [-1, 1].forEach((sd) => {
    const leg = new Mesh(new BoxGeometry(0.8, 60 * U, 0.8), crownMat);
    leg.position.set(sd * gap * 0.42, bridgeY - 28 * U, TZ); leg.rotation.z = sd * 0.42; city.add(leg);
  });

  // ---- KL Tower, off to the right
  const klx = 175, klz = -360;
  const shaftMat = facadeMaterial({ base: '#1a1d2c', tint: '#a8c4ff', density: 0, glow: '#3a4466' });
  const podMat = facadeMaterial({ base: '#2a1640', tint: '#e2b5ff', density: 0.95, floorH: 0.9, colW: 0.8, glow: '#7b3cff', bright: 2 });
  const kl = new Group(); kl.position.set(klx, GROUND, klz); city.add(kl);
  const shaft = new Mesh(new CylinderGeometry(2.2, 3.6, 92, 24), shaftMat); shaft.position.y = 46; kl.add(shaft);
  const pod = new Mesh(new LatheGeometry([new Vector2(2.2, 0), new Vector2(5, 2), new Vector2(8.5, 5.5), new Vector2(9, 8), new Vector2(7.5, 10.5),
    new Vector2(4, 12.5), new Vector2(2, 13)], 32), podMat); pod.position.y = 90; kl.add(pod);
  const ant = new Mesh(new CylinderGeometry(0.25, 0.7, 34, 8), crownMat); ant.position.y = 120; kl.add(ant);

  // ---- the rest of the skyline: instanced boxes on the street grid
  const boxes = [];
  const clearOf = (x, z, w, d) => {
    if (Math.hypot(x, z - TZ) < 52 || Math.hypot(x - klx, z - klz) < 18) return false;
    if (roadsX.some((rz) => Math.abs(z - rz) < d / 2 + 6)) return false;
    if (roadsZ.some((rx) => Math.abs(x - rx) < w / 2 + 6)) return false;
    return !boxes.some((b) => Math.abs(b.x - x) < (b.w + w) / 2 + 2 && Math.abs(b.z - z) < (b.d + d) / 2 + 2);
  };
  for (let tries = 0; tries < 9000 && boxes.length < 340; tries++) {
    const x = R(-520, 520), z = R(-640, -100), w = R(9, 24), d = R(9, 24);
    if (!clearOf(x, z, w, d)) continue;
    const near = Math.exp(-Math.pow(Math.hypot(x, z - TZ) / 170, 2));
    let h = R(14, 46) + near * R(20, 70);
    if (rnd() < 0.07) h += R(40, 75);
    if (z > -150) h *= 0.55; // keep the front rows low so the towers read
    boxes.push({ x, z, w, d, h });
  }
  const bMat = facadeMaterial({ base: '#080c18', tint: '#ffd7a0', density: 0.3, bright: 1.2 });
  const blds = new InstancedMesh(new BoxGeometry(1, 1, 1), bMat, boxes.length);
  boxes.forEach((b, i) => {
    dummy.position.set(b.x, GROUND + b.h / 2, b.z); dummy.scale.set(b.w, b.h, b.d); dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix(); blds.setMatrixAt(i, dummy.matrix);
  });
  city.add(blds);
  // red aviation lights on the tall roofs
  const tall = boxes.filter((b) => b.h > 70);
  const beaconMat = new ShaderMaterial({ ...GLOW, uniforms: { uT: { value: 0 } },
    vertexShader: 'varying float vP; void main(){ vP = instanceMatrix[3].x * 0.37; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform float uT; varying float vP; void main(){ float b = 0.35 + 0.65 * step(0.5, fract(uT * 0.8 + vP)); gl_FragColor = vec4(vec3(2.4, 0.25, 0.2) * b, b); }' });
  const beacons = new InstancedMesh(new BoxGeometry(0.9, 0.9, 0.9), beaconMat, Math.max(1, tall.length));
  tall.forEach((b, i) => { dummy.position.set(b.x, GROUND + b.h + 0.6, b.z); dummy.scale.setScalar(1); dummy.updateMatrix(); beacons.setMatrixAt(i, dummy.matrix); });
  city.add(beacons);

  // ---- traffic: long-exposure head- and tail-light trails flowing along the streets
  const trailMat = (c) => new ShaderMaterial({ ...GLOW, uniforms: { uC: { value: new Color(c) } },
    vertexShader: 'varying float vX; void main(){ vX = position.x + 0.5; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 uC; varying float vX; void main(){ float a = smoothstep(0.0, 0.25, vX) * smoothstep(1.0, 0.75, vX); gl_FragColor = vec4(uC * a * 2.4, a); }' });
  const roads = [...roadsX.map((z) => ({ along: 'x', c: z, len: 1100 })), ...roadsZ.map((x) => ({ along: 'z', c: x, len: 640 }))];
  const N_TR = 520;
  const trails = [trailMat('#fff1c9'), trailMat('#ff2a1f')].map((mat, side) => {
    const im = new InstancedMesh(new BoxGeometry(1, 0.32, 0.32), mat, N_TR);
    im.instanceMatrix.setUsage(DynamicDrawUsage); im.frustumCulled = false; city.add(im);
    const P = Array.from({ length: N_TR }, () => {
      const r = roads[Math.floor(rnd() * roads.length)];
      return { r, lane: (side ? 1 : -1) * R(1.2, 3.8), p0: rnd(), sp: R(0.05, 0.11) * (side ? 1 : -1) * (r.along === 'x' ? 1 : 0.9), len: R(14, 34) };
    });
    return { im, P };
  });
  function trafficAt(t) {
    trails.forEach(({ im, P }) => {
      P.forEach((q, i) => {
        const u = ((q.p0 + t * q.sp) % 1 + 1) % 1 - 0.5;
        if (q.r.along === 'x') { dummy.position.set(u * q.r.len, GROUND + 0.6, q.r.c + q.lane); dummy.rotation.set(0, 0, 0); }
        else { dummy.position.set(q.r.c + q.lane, GROUND + 0.6, -100 - (u + 0.5) * q.r.len * 0.85); dummy.rotation.set(0, Math.PI / 2, 0); }
        dummy.scale.set(q.len, 1, 1); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
      });
      im.instanceMatrix.needsUpdate = true;
    });
  }

  // ---- neon ribbons that swirl round the can
  const ribbonMat = (phase) => new ShaderMaterial({ ...GLOW, side: 2,
    uniforms: { uT: { value: 0 }, uC: { value: new Color('#2f7bff') }, uPhase: { value: phase }, uOp: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      uniform float uT; uniform vec3 uC; uniform float uPhase; uniform float uOp; varying vec2 vUv;
      void main(){
        float head = fract(uT * 0.55 + uPhase);
        float d = fract(head - vUv.x);              // distance behind the head, wrapping round
        float a = exp(-d * 4.5) * smoothstep(0.0, 0.02, d + 0.001);
        a *= smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
        vec3 c = mix(uC, vec3(1.0), exp(-d * 40.0) * 0.8) * 3.6;
        gl_FragColor = vec4(c * a * uOp, a * uOp);
      }`,
  });
  const ribbons = new Group(); scene.add(ribbons);
  const ribbonMats = [];
  [[0, 5.4, 1, 2.2], [0.37, 6.2, -1, 1.7], [0.7, 4.9, 1, 2.6]].forEach(([ph, rad, dir, turns]) => {
    const pts = [];
    for (let k = 0; k <= 200; k++) {
      const s = k / 200, a = dir * (s * Math.PI * 2 * turns + ph * 6.283);
      pts.push(new Vector3(Math.cos(a) * (rad + Math.sin(s * 9 + ph * 5) * 0.5), -10 + s * 20, Math.sin(a) * (rad + Math.sin(s * 9 + ph * 5) * 0.5)));
    }
    const m = ribbonMat(ph); ribbonMats.push(m);
    ribbons.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(pts), 500, 0.07, 8, false), m));
  });

  return {
    city, ribbons,
    update(t, accent) {
      trafficAt(t);
      beaconMat.uniforms.uT.value = t;
      ribbonMats.forEach((m) => { m.uniforms.uT.value = t; m.uniforms.uC.value.copy(accent); });
    },
    setRibbons(on, op = 1) { ribbons.visible = on; ribbonMats.forEach((m) => { m.uniforms.uOp.value = op; }); },
  };
}
