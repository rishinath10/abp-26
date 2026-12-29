import type React from "react";
import { Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { anton, outfit } from "../fonts";

export { anton, outfit };
export const W = 1080;
export const H = 1920;
// Music: 130 BPM; the drop lands on frame 60. One beat = 13.846 frames.
export const BEAT = (60 / 130) * 30;
export const DROP = 60;
export const beat = (k: number) => Math.round(DROP + k * BEAT);
// TikTok overlays cover the bottom ~380 px and the right ~140 px, so the visual centre sits higher.
export const CY = 860;

export const K = { yellow: "#ffd400", amber: "#ff9f0a", green: "#0b7a3a", deep: "#04140b", red: "#e3171e", black: "#070707", white: "#ffffff" };

export const ip = (f: number, i: number[], o: number[], e = Easing.bezier(0.16, 1, 0.3, 1)) =>
  interpolate(f, i, o, { easing: e, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const img = (s: string) => staticFile(`tiger/${s}`);

// Decaying camera shake from impact frames.
export const shake = (f: number, hits: number[], amp = 26) => {
  let x = 0, y = 0, r = 0;
  for (const h of hits) {
    if (f < h) continue;
    const d = Math.exp(-(f - h) / 5);
    x += Math.sin((f - h) * 2.9 + h) * amp * d;
    y += Math.cos((f - h) * 3.7 + h) * amp * d;
    r += Math.sin((f - h) * 2.3) * 1.2 * d;
  }
  return `translate(${x}px, ${y}px) rotate(${r}deg)`;
};

// Big word that slams into frame, with two motion ghosts.
export const Slam = ({ text, at, size, color, y = CY, stroke, rotate = -4 }: { text: string; at: number; size: number; color: string; y?: number; stroke?: string; rotate?: number }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = ip(f, [at, at + 5], [2.6, 1], Easing.out(Easing.cubic));
  const o = ip(f, [at, at + 2], [0, 1]);
  const word = (extra: React.CSSProperties) => (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, transform: `translateY(-50%) rotate(${rotate}deg) scale(${s})`, textAlign: "center", fontFamily: anton, fontSize: size, lineHeight: 0.9, color, letterSpacing: 2, WebkitTextStroke: stroke, whiteSpace: "pre", ...extra }}>
      {text}
    </div>
  );
  return (
    <>
      {word({ opacity: o * ip(f, [at, at + 6], [0.35, 0]), scale: "1.18", filter: "blur(6px)" })}
      {word({ opacity: o * ip(f, [at, at + 5], [0.5, 0]), scale: "1.08", filter: "blur(3px)" })}
      {word({ opacity: o })}
    </>
  );
};

// Radial speed lines bursting from the centre.
export const SpeedLines = ({ at, color, count = 46, cy = CY, opacity = 0.5 }: { at: number; color: string; count?: number; cy?: number; opacity?: number }) => {
  const f = useCurrentFrame() - at;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity }}>
      {new Array(count).fill(0).map((_, i) => {
        const a = random(`a${i}`) * Math.PI * 2;
        const sp = 0.6 + random(`s${i}`);
        const r0 = 260 + ((f * 70 * sp + random(`o${i}`) * 1400) % 1400);
        const len = 180 + random(`l${i}`) * 420;
        const w = 4 + random(`w${i}`) * 14;
        return (
          <line key={i} x1={W / 2 + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={W / 2 + Math.cos(a) * (r0 + len)} y2={cy + Math.sin(a) * (r0 + len)} stroke={color} strokeWidth={w} strokeLinecap="round" />
        );
      })}
    </svg>
  );
};

// Three claw slashes drawn across the frame.
export const Claws = ({ at, color, glow, width = 34, dur = 6 }: { at: number; color: string; glow?: string; width?: number; dur?: number }) => {
  const f = useCurrentFrame();
  const p = ip(f, [at, at + dur], [0, 1], Easing.out(Easing.quad));
  if (f < at) return null;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, filter: glow ? `drop-shadow(0 0 18px ${glow}) drop-shadow(0 0 40px ${glow})` : undefined }}>
      {[0, 1, 2].map((i) => {
        const dx = (i - 1) * 150;
        return (
          <path key={i} d={`M ${180 + dx} ${380 + i * 30} Q ${520 + dx} ${860} ${900 + dx} ${1340 - i * 30}`} fill="none" stroke={color} strokeWidth={width - Math.abs(i - 1) * 8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, p * 1.15 - i * 0.08)} />
        );
      })}
    </svg>
  );
};

// White flash on hard cuts.
export const Flash = ({ at, len = 5, max = 0.85 }: { at: number; len?: number; max?: number }) => {
  const f = useCurrentFrame();
  const o = f >= at ? ip(f, [at, at + len], [max, 0], Easing.linear) : 0;
  return <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: o, pointerEvents: "none" }} />;
};

// Film grain overlay.
export const Grain = ({ opacity = 0.1 }: { opacity?: number }) => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <filter id="g">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 9} />
      </filter>
      <rect width={W} height={H} filter="url(#g)" />
    </svg>
  );
};

// Particles flying out from a point (sparks), with gravity.
export const Sparks = ({ at, x, y, color, count = 60, speed = 38 }: { at: number; x: number; y: number; color: string; count?: number; speed?: number }) => {
  const t = useCurrentFrame() - at;
  if (t < 0 || t > 40) return null;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {new Array(count).fill(0).map((_, i) => {
        const a = random(`sp${at}${i}`) * Math.PI * 2;
        const v = speed * (0.3 + random(`sv${at}${i}`));
        const px = x + Math.cos(a) * v * t * Math.exp(-t / 22);
        const py = y + Math.sin(a) * v * t * Math.exp(-t / 22) + 0.9 * t * t;
        const r = (2 + random(`sr${at}${i}`) * 6) * (1 - t / 40);
        return <circle key={i} cx={px} cy={py} r={Math.max(0, r)} fill={color} />;
      })}
    </svg>
  );
};

export const Can = ({ src, h, x, y, style }: { src: string; h: number; x: number; y: number; style?: React.CSSProperties }) => (
  <Img src={img(src)} style={{ position: "absolute", height: h, left: x, top: y, transform: "translate(-50%, -50%)", filter: "drop-shadow(0 40px 50px rgba(0,0,0,0.55))", ...style }} />
);

// Bold 3D title: thick Anton face with a deep black extruded side, a hard drop shadow, a light
// sweep across the face, and a tilt that settles as it slams in.
export const Title3D = ({ text, at, size = 170, y = CY, face = "yellow", depth = 18, rotate = -4 }: { text: string; at: number; size?: number; y?: number; face?: "yellow" | "white" | "black"; depth?: number; rotate?: number }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  const s = ip(t, [0, 7], [2.4, 1], Easing.out(Easing.back(1.4)));
  const tilt = ip(t, [0, 10], [38, 10], Easing.out(Easing.cubic));
  const turn = Math.sin(t / 16) * 5;
  const sweep = ip(t, [6, 26], [-30, 130], Easing.inOut(Easing.quad));
  const faces = {
    yellow: "linear-gradient(180deg, #fff7b0 0%, #ffd400 42%, #f5a300 100%)",
    white: "linear-gradient(180deg, #ffffff 0%, #f4f4f4 50%, #c9c9c9 100%)",
    black: "linear-gradient(180deg, #3a3a3a 0%, #111 50%, #000 100%)",
  };
  const side = face === "black" ? (i: number) => `rgb(${150 - i * 4},${110 - i * 4},0)` : (i: number) => `rgb(${Math.max(0, 34 - i * 2)},${Math.max(0, 28 - i * 2)},0)`;
  const shadow = [
    ...Array.from({ length: depth }, (_, i) => `${(i + 1) * 0.45}px ${i + 1}px 0 ${side(i)}`),
    `${depth * 0.45 + 8}px ${depth + 16}px 26px rgba(0,0,0,0.6)`,
  ].join(", ");
  const base: React.CSSProperties = { fontFamily: anton, fontSize: size, lineHeight: 1, textAlign: "center", whiteSpace: "pre", letterSpacing: 3 };
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, transform: "translateY(-50%)", display: "flex", justifyContent: "center", perspective: 1400, opacity: ip(t, [0, 2], [0, 1]) }}>
      <div style={{ position: "relative", transform: `scale(${s}) rotateX(${tilt}deg) rotateY(${turn}deg) rotate(${rotate}deg)` }}>
        <div style={{ ...base, color: face === "black" ? "#111" : "#ffd400", WebkitTextStroke: `${Math.round(size * 0.03)}px #000`, textShadow: shadow }}>{text}</div>
        <div style={{ ...base, position: "absolute", inset: 0, color: "transparent", WebkitBackgroundClip: "text", backgroundClip: "text", backgroundImage: `linear-gradient(105deg, transparent ${sweep - 8}%, rgba(255,255,255,0.85) ${sweep}%, transparent ${sweep + 8}%), ${faces[face]}` }}>{text}</div>
      </div>
    </div>
  );
};
