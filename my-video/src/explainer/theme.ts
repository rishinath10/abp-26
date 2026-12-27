import { loadFont } from "@remotion/fonts";
import { interpolate, random, staticFile, type EasingFunction } from "remotion";

// Fonts live in public/explainer so renders never need the internet.
export const ORB = "Orbitron";
export const RAJ = "Rajdhani";
export const MONO = "Share Tech Mono";
loadFont({ family: ORB, url: staticFile("explainer/Orbitron-500-900.woff2"), weight: "500 900" });
loadFont({ family: RAJ, url: staticFile("explainer/Rajdhani-600.woff2"), weight: "600" });
loadFont({ family: RAJ, url: staticFile("explainer/Rajdhani-700.woff2"), weight: "700" });
loadFont({ family: MONO, url: staticFile("explainer/ShareTechMono.woff2"), weight: "400" });

export const COL = {
  ink: "#02060f",
  cyan: "#45f3ff",
  blue: "#2f7dff",
  gold: "#ffc83d",
  red: "#ff3d3d",
  text: "#eaf6ff",
  dim: "rgba(190,225,255,0.62)",
};

// Clamped interpolate: the shape used for nearly every animation in this video.
export const ip = (frame: number, input: number[], output: number[], easing?: EasingFunction) =>
  interpolate(frame, input, output, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

// Text that "decodes": unrevealed letters flicker through random glyphs, deterministically per frame.
const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#/<>*+=";
export const decode = (text: string, frame: number, start: number, dur: number, seed = "d") => {
  if (frame < start) return "";
  const shown = ((frame - start) / dur) * text.length;
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === " " || i < shown) out += ch;
    else if (i < shown + 6) out += GLYPHS[Math.floor(random(`${seed}-${i}-${Math.floor(frame / 2)}`) * GLYPHS.length)];
  }
  return out;
};

// Typewriter: reveals the text left to right.
export const typed = (text: string, frame: number, start: number, cps = 40, fps = 30) =>
  frame < start ? "" : text.slice(0, Math.floor(((frame - start) / fps) * cps));

// Runs `fn` with a seeded Math.random, so things built with randomness come out the same in every render tab.
export const withSeed = <T,>(seed: number, fn: () => T): T => {
  const orig = Math.random;
  let a = seed >>> 0;
  Math.random = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try {
    return fn();
  } finally {
    Math.random = orig;
  }
};
