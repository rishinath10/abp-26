import { Easing, Interactive, useCurrentFrame } from "remotion";
import { GlitchImg } from "../hud";
import { COL, MONO, ORB, RAJ, decode, ip, typed } from "../theme";

const LOG = ["> ABP SYSTEMS ONLINE", "> LOADING BRAND MATRIX ......... OK", "> SYNCING EXPORT NETWORK ....... OK", "> CHARGING ENERGY CORE ......... 100%"];

// 0–6 s: a system boots, the lion emblem glitches in and the company name decodes.
const BootInner = () => {
  const frame = useCurrentFrame();
  const load = ip(frame, [4, 64], [0, 1], Easing.bezier(0.6, 0, 0.3, 1));
  const ring = 2 * Math.PI * 130;
  const shock = ip(frame, [66, 96], [0, 1], Easing.out(Easing.cubic));
  // Camera flies through the title at the end.
  const out = ip(frame, [160, 180], [0, 1], Easing.in(Easing.cubic));
  return (
    <>
      <div style={{ position: "absolute", left: 120, bottom: 110, fontFamily: MONO, fontSize: 24, lineHeight: 1.6, color: COL.cyan, opacity: ip(frame, [100, 120], [1, 0]), textShadow: `0 0 12px ${COL.cyan}` }}>
        {LOG.map((l, i) => (
          <div key={l}>{typed(l, frame, 2 + i * 14, 70)}</div>
        ))}
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", scale: String(1 + out * 2.4), opacity: 1 - out, filter: out > 0 ? `blur(${out * 10}px)` : undefined }}>
        <div style={{ position: "relative", width: 320, height: 320 }}>
          <svg width={320} height={320} style={{ position: "absolute", inset: 0, opacity: ip(frame, [62, 72], [1, 0]) }}>
            <circle cx={160} cy={160} r={130} fill="none" stroke="rgba(69,243,255,0.15)" strokeWidth={4} />
            <circle cx={160} cy={160} r={130} fill="none" stroke={COL.cyan} strokeWidth={4} strokeDasharray={ring} strokeDashoffset={ring * (1 - load)} transform="rotate(-90 160 160)" style={{ filter: `drop-shadow(0 0 8px ${COL.cyan})` }} />
            <text x={160} y={172} textAnchor="middle" fill={COL.text} style={{ fontFamily: ORB, fontSize: 40, fontWeight: 700 }}>
              {Math.round(load * 100)}%
            </text>
          </svg>
          <div style={{ position: "absolute", left: 160 - 160 * (0.4 + shock * 1.6), top: 160 - 160 * (0.4 + shock * 1.6), width: 320 * (0.4 + shock * 1.6), height: 320 * (0.4 + shock * 1.6), borderRadius: "50%", border: `3px solid ${COL.gold}`, opacity: frame >= 66 ? 1 - shock : 0, boxShadow: `0 0 40px ${COL.gold}` }} />
          <GlitchImg src="explainer/preloader-lion.webp" start={66} dur={16} style={{ position: "absolute", inset: 10, filter: `drop-shadow(0 0 30px rgba(255,200,61,0.55))` }} />
        </div>
        <Interactive.Div
          name="Company name"
          style={{ marginTop: 26, fontFamily: ORB, fontWeight: 800, fontSize: 132, letterSpacing: 18, color: COL.text, height: 160, whiteSpace: "pre", textShadow: `0 0 30px rgba(69,243,255,0.6), 0 0 2px ${COL.text}` }}
        >
          {decode("ASIA BIG POWER", frame, 84, 26, "name")}
        </Interactive.Div>
        <div style={{ display: "flex", alignItems: "center", gap: 28, marginTop: 6, opacity: ip(frame, [114, 126], [0, 1]) }}>
          <div style={{ width: ip(frame, [114, 136], [0, 220]), height: 2, background: `linear-gradient(90deg, transparent, ${COL.gold})` }} />
          <Interactive.Div name="Subtitle" style={{ fontFamily: RAJ, fontWeight: 700, fontSize: 44, letterSpacing: 12, color: COL.gold }}>
            SDN BHD · MALAYSIA · EST. 2016
          </Interactive.Div>
          <div style={{ width: ip(frame, [114, 136], [0, 220]), height: 2, background: `linear-gradient(90deg, ${COL.gold}, transparent)` }} />
        </div>
      </div>
    </>
  );
};

export const Boot = Interactive.create({ Component: BootInner, layout: "absolute-fill", schema: {} });
