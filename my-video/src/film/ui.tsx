import { loadFont } from "@remotion/fonts";
import type React from "react";
import { Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// One typeface, a calm palette and one easing curve keep the whole film consistent.
export const FONT = "Plus Jakarta Sans";
loadFont({ family: FONT, url: staticFile("film/PlusJakartaSans.woff2"), weight: "400 800" });

export const C = {
  navy: "#0e1b33",
  ink: "#16233d",
  grey: "#5b6478",
  paper: "#f7f5f0",
  white: "#ffffff",
  red: "#d71920",
  gold: "#f2b705",
};

export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const ip = (f: number, i: number[], o: number[], easing = EASE) =>
  interpolate(f, i, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

// Text lines that rise into place from behind a mask, one after another.
export const Lines = ({ lines, at, style, stagger = 5, color }: { lines: string[]; at: number; style: React.CSSProperties; stagger?: number; color?: string }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontFamily: FONT, color, ...style }}>
      {lines.map((l, i) => (
        <div key={l} style={{ overflow: "hidden", paddingBottom: "0.08em" }}>
          <div style={{ translate: `0px ${ip(f, [at + i * stagger, at + i * stagger + 24], [110, 0])}%` }}>{l}</div>
        </div>
      ))}
    </div>
  );
};

// Small uppercase label with an accent rule that draws in.
export const Eyebrow = ({ text, at, color = C.red, textColor }: { text: string; at: number; color?: string; textColor?: string }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT, fontWeight: 700, fontSize: 24, letterSpacing: 6, color: textColor ?? color, opacity: ip(f, [at, at + 12], [0, 1]) }}>
      <div style={{ width: ip(f, [at, at + 20], [0, 56]), height: 3, background: color }} />
      {text}
    </div>
  );
};

// Body copy that fades up gently.
export const Body = ({ children, at, style }: { children: React.ReactNode; at: number; style?: React.CSSProperties }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 36, lineHeight: 1.45, opacity: ip(f, [at, at + 18], [0, 1]), translate: `0px ${ip(f, [at, at + 24], [18, 0])}px`, ...style }}>
      {children}
    </div>
  );
};

// A still image with a slow, steady camera push (Ken Burns).
export const Push = ({ src, from = 1.04, to = 1.12, origin = "50% 50%", style }: { src: string; from?: number; to?: number; origin?: string; style?: React.CSSProperties }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", ...style }}>
      <Img src={staticFile(`film/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", scale: String(interpolate(f, [0, durationInFrames], [from, to])), transformOrigin: origin }} />
    </div>
  );
};

// Product shot that rises in softly, then floats.
export const Product = ({ src, at, height, style }: { src: string; at: number; height: number; style?: React.CSSProperties }) => {
  const f = useCurrentFrame();
  return (
    <Img
      src={staticFile(`film/${src}`)}
      style={{
        position: "absolute",
        height,
        opacity: ip(f, [at, at + 14], [0, 1]),
        translate: `0px ${ip(f, [at, at + 30], [70, 0]) + Math.sin((f - at) / 28) * 6}px`,
        scale: String(ip(f, [at, at + 30], [0.94, 1])),
        filter: "drop-shadow(0 40px 50px rgba(0,0,0,0.35))",
        ...style,
      }}
    />
  );
};

// Row of small cans that appear one by one.
export const CanRow = ({ cans, at, height = 150, gap = 14 }: { cans: string[]; at: number; height?: number; gap?: number }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", gap, alignItems: "flex-end" }}>
      {cans.map((c, i) => (
        <Img key={c} src={staticFile(`film/can-${c}.webp`)} style={{ height, opacity: ip(f, [at + i * 3, at + i * 3 + 12], [0, 1]), translate: `0px ${ip(f, [at + i * 3, at + i * 3 + 20], [24, 0])}px`, filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.22))" }} />
      ))}
    </div>
  );
};

// Pill tags, e.g. the range of a brand.
export const Chips = ({ items, at, dark }: { items: string[]; at: number; dark?: boolean }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", gap: 14 }}>
      {items.map((t, i) => (
        <div key={t} style={{ padding: "10px 24px", borderRadius: 999, border: `2px solid ${dark ? "rgba(22,35,61,0.35)" : "rgba(255,255,255,0.55)"}`, color: dark ? C.ink : C.white, fontFamily: FONT, fontWeight: 600, fontSize: 26, opacity: ip(f, [at + i * 4, at + i * 4 + 12], [0, 1]) }}>
          {t}
        </div>
      ))}
    </div>
  );
};
