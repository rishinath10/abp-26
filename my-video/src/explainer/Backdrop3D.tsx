import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { AdditiveBlending, BufferGeometry, Color, Float32BufferAttribute, ShaderMaterial } from "three";
import { ip } from "./theme";

// Neon grid floor: world-space lines that scroll toward the camera and fade into the distance.
const gridMaterial = () =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uT: { value: 0 }, uColor: { value: new Color("#45f3ff") }, uGold: { value: new Color("#ffc83d") }, uAmt: { value: 1 } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform float uT; uniform vec3 uColor; uniform vec3 uGold; uniform float uAmt; varying vec3 vW;
      float grid(vec2 p, float cell, float w){ vec2 q = p / cell; vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q); return 1.0 - min(min(g.x, g.y) / w, 1.0); }
      void main(){
        vec2 p = vec2(vW.x, vW.z - uT);
        float minor = grid(p, 2.0, 1.0) * 0.35;
        float major = grid(p, 10.0, 1.6);
        float d = length(vW.xz - cameraPosition.xz);
        float fade = exp(-d * 0.022) * smoothstep(0.0, 6.0, d);
        float pulse = smoothstep(3.0, 0.0, abs(fract((vW.z - uT * 1.6) / 60.0) - 0.5) * 60.0); // light pulse rushing along the floor
        vec3 col = uColor * (minor + major) + uGold * major * pulse * 1.4;
        gl_FragColor = vec4(col * fade * uAmt, 1.0);
      }`,
  });

// Dust motes drifting toward the camera, positions computed on the GPU from the frame.
const dustMaterial = () =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uT: { value: 0 }, uAmt: { value: 1 } },
    vertexShader: `
      attribute float aSeed; uniform float uT; varying float vA; varying float vGold;
      void main(){
        vec3 p = position;
        p.z = mod(p.z + uT * (0.6 + aSeed), 140.0) - 120.0;
        p.y += sin(uT * 0.05 + aSeed * 40.0) * 0.6;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = (1.5 + aSeed * 4.5) * (60.0 / -mv.z);
        vA = smoothstep(-120.0, -90.0, p.z) * smoothstep(20.0, 5.0, p.z);
        vGold = step(0.86, fract(aSeed * 13.7));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uAmt; varying float vA; varying float vGold;
      void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d) * vA * uAmt;
        vec3 c = mix(vec3(0.45, 0.9, 1.0), vec3(1.0, 0.8, 0.3), vGold); gl_FragColor = vec4(c * a, a); }`,
  });

const Rig = () => {
  const frame = useCurrentFrame();
  const { camera } = useThree();
  const grid = useMemo(gridMaterial, []);
  const dust = useMemo(dustMaterial, []);
  const dustGeo = useMemo(() => {
    const n = 1400;
    const pos: number[] = [];
    const seed: number[] = [];
    for (let i = 0; i < n; i++) {
      pos.push((random(`x${i}`) - 0.5) * 90, random(`y${i}`) * 30 - 2, random(`z${i}`) * 140);
      seed.push(random(`s${i}`));
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new Float32BufferAttribute(seed, 1));
    return g;
  }, []);
  // Speed surges in the boot-up, then a steady cruise.
  const travel = frame * 0.35 + ip(frame, [0, 180], [0, 60]);
  grid.uniforms.uT.value = travel;
  dust.uniforms.uT.value = travel;
  const fadeIn = ip(frame, [8, 50], [0, 1]);
  grid.uniforms.uAmt.value = fadeIn;
  dust.uniforms.uAmt.value = fadeIn;
  camera.position.set(Math.sin(frame / 90) * 1.2, 3.2 + Math.sin(frame / 70) * 0.25, 10);
  camera.lookAt(Math.sin(frame / 120) * 2, 2.4, -40);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -60]} material={grid}>
        <planeGeometry args={[400, 220]} />
      </mesh>
      <points geometry={dustGeo} material={dust} frustumCulled={false} />
    </>
  );
};

export const Backdrop3D = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: 50, near: 0.1, far: 400 }} style={{ position: "absolute", inset: 0 }}>
      <Rig />
    </ThreeCanvas>
  );
};
