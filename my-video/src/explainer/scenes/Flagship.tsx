import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useEffect, useMemo, useState } from "react";
import { cancelRender, continueRender, delayRender, Easing, Interactive, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AdditiveBlending, CanvasTexture, Color, DoubleSide, Group, NeutralToneMapping, PMREMGenerator, ShaderMaterial, SRGBColorSpace, TextureLoader,
} from "three";
import { buildCan, studio } from "../fizz3d";
import { SectionTag } from "../hud";
import { COL, MONO, ORB, RAJ, decode, ip, withSeed } from "../theme";

const CAN_X = 9;

// Soft round glow, drawn once into a texture.
const glowTexture = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.35, "rgba(255,255,255,0.35)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  return new CanvasTexture(c);
};

// Light column rising from the platform, fading upward.
const beamMaterial = () =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: AdditiveBlending,
    uniforms: { uColor: { value: new Color(COL.cyan) }, uAmt: { value: 0 }, uT: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uColor; uniform float uAmt; uniform float uT; varying vec2 vUv;
      void main(){ float a = pow(1.0 - vUv.y, 2.2) * 0.32; a *= 0.75 + 0.25 * sin(vUv.x * 62.83 + uT); a += smoothstep(0.02, 0.0, abs(fract(vUv.y * 3.0 - uT * 0.12) - 0.5) - 0.48) * 0.15 * (1.0 - vUv.y);
        gl_FragColor = vec4(uColor * a * uAmt, a * uAmt); }`,
  });

const Stage = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { gl, scene, camera, invalidate } = useThree();
  const built = useMemo(() => withSeed(7, () => buildCan({})), []);
  const pivot = useMemo(() => {
    const p = new Group();
    built.group.position.y = -built.H / 2;
    p.add(built.group);
    return p;
  }, [built]);
  const glow = useMemo(glowTexture, []);
  const beam = useMemo(beamMaterial, []);
  const [handle] = useState(() => delayRender("Big Power label and studio lighting"));

  useEffect(() => {
    gl.toneMapping = NeutralToneMapping;
    gl.toneMappingExposure = 1.05;
    const pm = new PMREMGenerator(gl);
    const env = pm.fromScene(studio(), 0.015).texture;
    scene.environment = env;
    new TextureLoader().load(
      staticFile("explainer/big-power-label.webp"),
      (t) => {
        t.colorSpace = SRGBColorSpace;
        t.anisotropy = 8;
        built.labelMat.map = t;
        built.labelMat.needsUpdate = true;
        invalidate(); // redraw now that the label is on, before the frame is captured
        requestAnimationFrame(() => continueRender(handle));
      },
      undefined,
      (e) => cancelRender(e),
    );
    return () => {
      env.dispose();
      pm.dispose();
    };
  }, [built, gl, handle, scene, invalidate]);

  // The can rises out of the platform spinning fast, then settles facing the camera.
  const rise = ip(frame, [0, 1.4 * fps], [0, 1], Easing.out(Easing.cubic));
  const settle = ip(frame, [0, 2.4 * fps], [0, 1], Easing.out(Easing.poly(4)));
  const front = -0.19 * Math.PI * 2;
  pivot.rotation.set(0.1 + Math.sin(frame / 50) * 0.03, front - (1 - settle) * Math.PI * 5 + Math.sin(frame / 45) * 0.32, -0.04);
  pivot.position.set(CAN_X, -9 + rise * 9 + Math.sin(frame / 22) * 0.12, 0);
  const s = 0.7 + rise * 0.3;
  pivot.scale.set(s, s, s);
  const platAmt = ip(frame, [0, 10], [0, 1]);
  beam.uniforms.uAmt.value = platAmt;
  beam.uniforms.uT.value = frame * 0.2;
  const z = ip(frame, [0, 240], [36, 30], Easing.inOut(Easing.sin));
  camera.position.set(1.6 + Math.sin(frame / 80) * 0.8, 1.2, z);
  camera.lookAt(1.6, 0.2, 0);

  const py = -built.H / 2 - 0.35;
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[-6, 8, 12]} intensity={1.6} />
      <pointLight position={[CAN_X + 7, 2, -4]} intensity={160} color={COL.cyan} />
      <pointLight position={[CAN_X - 7, 4, -5]} intensity={130} color={COL.gold} />
      <primitive object={pivot} />
      <group position={[CAN_X, py, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[16, 16]} />
          <meshBasicMaterial map={glow} color={COL.cyan} transparent opacity={0.55 * platAmt} blending={AdditiveBlending} depthWrite={false} />
        </mesh>
        {[4.2, 5.0, 5.9].map((r, i) => (
          <mesh key={r} rotation={[-Math.PI / 2, 0, frame * (i % 2 ? -0.02 : 0.03)]}>
            <ringGeometry args={[r, r + (i === 0 ? 0.12 : 0.05), 128, 1, 0, i === 1 ? Math.PI * 1.4 : Math.PI * 2]} />
            <meshBasicMaterial color={i === 2 ? COL.gold : COL.cyan} transparent opacity={platAmt * (i === 0 ? 1 : 0.7)} blending={AdditiveBlending} side={DoubleSide} depthWrite={false} />
          </mesh>
        ))}
        <mesh position={[0, 7, 0]} material={beam}>
          <cylinderGeometry args={[4.2, 4.2, 14, 96, 1, true]} />
        </mesh>
      </group>
    </>
  );
};

const SPECS = ["TAURINE", "INOSITOL", "VITAMIN B COMPLEX"];

// 13–21 s: the flagship Big Power can as a hologram product reveal.
const FlagshipInner = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const exit = ip(frame, [230, 240], [0, 1]);
  return (
    <>
      <ThreeCanvas width={width} height={height} camera={{ fov: 30, near: 0.5, far: 200 }} style={{ position: "absolute", inset: 0, opacity: 1 - exit }}>
        <Stage />
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 120, top: 200, width: 820, opacity: 1 - exit }}>
        <SectionTag index="02" label="FLAGSHIP" frame={frame} start={10} />
        <Interactive.Div
          name="Brand"
          style={{ marginTop: 30, fontFamily: ORB, fontWeight: 900, fontSize: 132, lineHeight: 1, letterSpacing: 4, color: COL.text, whiteSpace: "pre", textShadow: "0 0 34px rgba(255,61,61,0.55)", height: 140 }}
        >
          {decode("BIG POWER", frame, 22, 18, "bp")}
        </Interactive.Div>
        <Interactive.Div name="Category" style={{ marginTop: 14, fontFamily: ORB, fontWeight: 700, fontSize: 44, letterSpacing: 16, color: COL.gold, opacity: ip(frame, [40, 50], [0, 1]) }}>
          ENERGY DRINK
        </Interactive.Div>
        <div style={{ marginTop: 52, display: "flex", flexDirection: "column", gap: 20 }}>
          {SPECS.map((sp, i) => {
            const at = 62 + i * 14;
            return (
              <div key={sp} style={{ display: "flex", alignItems: "center", gap: 20, opacity: ip(frame, [at, at + 6], [0, 1]) }}>
                <div style={{ width: 16, height: 16, rotate: "45deg", border: `2px solid ${COL.cyan}`, boxShadow: `0 0 10px ${COL.cyan}` }} />
                <span style={{ fontFamily: RAJ, fontWeight: 700, fontSize: 48, letterSpacing: 5, color: COL.text }}>{decode(sp, frame, at, 12, sp)}</span>
                <div style={{ flex: 1, height: 2, maxWidth: ip(frame, [at + 6, at + 30], [0, 340], Easing.out(Easing.cubic)), background: `linear-gradient(90deg, ${COL.cyan}, transparent)` }} />
              </div>
            );
          })}
        </div>
        <Interactive.Div name="Range" style={{ marginTop: 52, fontFamily: MONO, fontSize: 24, letterSpacing: 3, whiteSpace: "nowrap", color: COL.dim, opacity: ip(frame, [120, 132], [0, 1]) }}>
          CLASSIC 300ML · COFFEE 300ML · TONGKAT ALI 250ML
        </Interactive.Div>
      </div>
    </>
  );
};

export const Flagship = Interactive.create({ Component: FlagshipInner, layout: "absolute-fill", schema: {} });
