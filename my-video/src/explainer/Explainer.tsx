import { Audio } from "@remotion/media";
import { AbsoluteFill, random, staticFile, Track, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop3D } from "./Backdrop3D";
import { Corners } from "./hud";
import { Boot } from "./scenes/Boot";
import { Brands } from "./scenes/Brands";
import { Export } from "./scenes/Export";
import { Factory } from "./scenes/Factory";
import { Finale } from "./scenes/Finale";
import { Flagship } from "./scenes/Flagship";
import { COL, MONO, ip } from "./theme";

// Scene changes, in frames; each one lands on an impact in the soundtrack.
const CUTS = [180, 390, 630, 900, 1170];
const SECTIONS = ["MANUFACTURING", "FLAGSHIP", "BRANDS", "EXPORT", "QUALITY"];

// Flash, glitch bars and a camera kick on every cut.
const CutFX = () => {
  const frame = useCurrentFrame();
  const c = CUTS.find((x) => frame >= x && frame < x + 12);
  if (c === undefined) return null;
  const t = frame - c;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "white", opacity: ip(t, [0, 7], [0.75, 0]), mixBlendMode: "screen" }} />
      {t < 6
        ? Array.from({ length: 7 }, (_, i) => (
            <div key={i} style={{ position: "absolute", left: 0, right: 0, top: random(`bar${c}-${t}-${i}`) * 1080, height: 4 + random(`bh${c}-${t}-${i}`) * 34, background: i % 2 ? COL.cyan : COL.gold, opacity: 0.55, translate: `${(random(`bx${c}-${t}-${i}`) - 0.5) * 400}px 0px`, mixBlendMode: "screen" }} />
          ))
        : null}
    </AbsoluteFill>
  );
};

const Hud = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const sec = CUTS.filter((x) => frame >= x).length;
  const s = frame / fps;
  const tc = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}:${String(frame % fps).padStart(2, "0")}`;
  return (
    <AbsoluteFill style={{ opacity: ip(frame, [170, 186], [0, 1]) * ip(frame, [1236, 1250], [1, 0.0]), fontFamily: MONO, fontSize: 20, letterSpacing: 4, color: COL.dim }}>
      <div style={{ position: "absolute", inset: 44 }}>
        <Corners size={34} width={2} color="rgba(69,243,255,0.55)" />
      </div>
      <div style={{ position: "absolute", left: 80, top: 62 }}>ASIA BIG POWER // CORPORATE BRIEF</div>
      <div style={{ position: "absolute", right: 80, top: 62, color: COL.cyan }}>
        {sec > 0 ? `SEC 0${sec}/05 · ${SECTIONS[sec - 1]}` : ""} <span style={{ color: COL.dim, marginLeft: 18 }}>{tc}</span>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, bottom: 62, height: 2, background: "rgba(69,243,255,0.15)" }}>
        <div style={{ width: `${(frame / durationInFrames) * 100}%`, height: 2, background: COL.cyan, boxShadow: `0 0 8px ${COL.cyan}` }} />
      </div>
    </AbsoluteFill>
  );
};

// Film finish: scanlines, vignette and moving grain.
const Finish = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(180deg, transparent 0px, transparent 3px, rgba(0,0,0,0.16) 3px, rgba(0,0,0,0.16) 4px)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.6) 100%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "screen" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={frame % 24} />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

export const Explainer = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = CUTS.find((x) => frame >= x && frame < x + 10);
  const kick = c === undefined ? 0 : 1 - (frame - c) / 10;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, #0a1c3c 0%, #030915 55%, #010308 100%)", overflow: "hidden" }}>
      <Backdrop3D />
      <AbsoluteFill style={{ translate: `${(random(`kx${frame}`) - 0.5) * 22 * kick}px ${(random(`ky${frame}`) - 0.5) * 22 * kick}px`, scale: String(1 + kick * 0.025) }}>
        <Track name="Scenes">
          <Boot name="Boot-up" durationInFrames={6 * fps} />
          <Factory name="Factory" from={6 * fps} durationInFrames={7 * fps} />
          <Flagship name="Flagship can" from={13 * fps} durationInFrames={8 * fps} />
          <Brands name="Brands" from={21 * fps} durationInFrames={9 * fps} />
          <Export name="Export network" from={30 * fps} durationInFrames={9 * fps} />
          <Finale name="Quality and end card" from={39 * fps} durationInFrames={6 * fps} />
        </Track>
      </AbsoluteFill>
      <Hud />
      <CutFX />
      <Finish />
      <Audio name="Soundtrack" src={staticFile("explainer/music.wav")} durationInFrames={45 * fps} />
    </AbsoluteFill>
  );
};
