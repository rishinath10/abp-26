import type React from "react";
import { Img, random, staticFile, useCurrentFrame } from "remotion";
import { COL, MONO, ip } from "./theme";

// L-shaped corner brackets around a box.
export const Corners = ({ size = 28, color = COL.cyan, width = 3, inset = 0, opacity = 1 }: { size?: number; color?: string; width?: number; inset?: number; opacity?: number }) => {
  const b = `${width}px solid ${color}`;
  const base: React.CSSProperties = { position: "absolute", width: size, height: size, opacity, filter: `drop-shadow(0 0 6px ${color})` };
  return (
    <>
      <div style={{ ...base, top: inset, left: inset, borderTop: b, borderLeft: b }} />
      <div style={{ ...base, top: inset, right: inset, borderTop: b, borderRight: b }} />
      <div style={{ ...base, bottom: inset, left: inset, borderBottom: b, borderLeft: b }} />
      <div style={{ ...base, bottom: inset, right: inset, borderBottom: b, borderRight: b }} />
    </>
  );
};

// Small section label, e.g. "01 // MANUFACTURING".
export const SectionTag = ({ index, label, frame, start = 0 }: { index: string; label: string; frame: number; start?: number }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: MONO, fontSize: 26, letterSpacing: 6, color: COL.cyan, opacity: ip(frame, [start, start + 8], [0, 1]) }}>
    <div style={{ width: ip(frame, [start, start + 14], [0, 70]), height: 2, background: COL.cyan, boxShadow: `0 0 10px ${COL.cyan}` }} />
    <span style={{ color: COL.gold }}>{index}</span>
    <span>{"//"}</span>
    <span>{label}</span>
  </div>
);

// An image that glitches in: RGB-split copies and sliced jitter during [start, start + dur].
export const GlitchImg = ({ src, start, dur = 14, style }: { src: string; start: number; dur?: number; style: React.CSSProperties }) => {
  const frame = useCurrentFrame();
  const t = frame - start;
  if (t < 0) return null;
  const on = t < dur;
  const amt = on ? (1 - t / dur) * 26 : 0;
  const jx = on ? (random(`gx${frame}`) - 0.5) * amt : 0;
  const flick = on && random(`gf${frame}`) < 0.25 ? 0.35 : 1;
  const cut = on ? Math.floor(random(`gc${frame}`) * 70) + 10 : 0;
  return (
    <div style={{ position: "relative", ...style, opacity: flick }}>
      {on ? (
        <>
          <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", translate: `${amt}px 0px`, opacity: 0.7, filter: "sepia(1) saturate(8) hue-rotate(-50deg)", mixBlendMode: "screen" }} />
          <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", translate: `${-amt}px 0px`, opacity: 0.7, filter: "sepia(1) saturate(8) hue-rotate(150deg)", mixBlendMode: "screen" }} />
        </>
      ) : null}
      <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", translate: `${jx}px 0px`, clipPath: on ? `inset(0 0 ${100 - cut}% 0)` : undefined }} />
      {on ? <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", translate: `${-jx * 1.6}px 0px`, clipPath: `inset(${cut}% 0 0 0)` }} /> : null}
    </div>
  );
};
