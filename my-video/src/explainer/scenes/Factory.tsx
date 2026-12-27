import { Easing, Img, Interactive, staticFile, useCurrentFrame } from "remotion";
import { Corners, SectionTag } from "../hud";
import { COL, MONO, ORB, RAJ, decode, ip } from "../theme";

// Cans the "vision system" locks onto, in the photo's own 1024 px coordinates.
const TARGETS = [
  { x: 643, y: 357, w: 86, h: 170, id: "UNIT 0417", at: 34 },
  { x: 731, y: 667, w: 170, h: 306, id: "UNIT 0418", at: 52 },
  { x: 531, y: 593, w: 120, h: 234, id: "UNIT 0419", at: 66 },
  { x: 848, y: 451, w: 68, h: 66, id: "UNIT 0420", at: 80 },
];
const PANEL = 860;
const K = PANEL / 1024;

const Row = ({ k, v, at, frame }: { k: string; v: string; at: number; frame: number }) => (
  <div style={{ display: "flex", gap: 22, alignItems: "baseline", opacity: ip(frame, [at, at + 6], [0, 1]), translate: `${ip(frame, [at, at + 10], [-30, 0], Easing.out(Easing.cubic))}px 0px` }}>
    <span style={{ width: 210, fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: COL.dim }}>{k}</span>
    <span style={{ fontFamily: RAJ, fontWeight: 700, fontSize: 40, letterSpacing: 2, color: COL.text }}>{decode(v, frame, at, 14, k)}</span>
  </div>
);

// 6–13 s: the factory in Seri Kembangan, scanned by a HUD.
const FactoryInner = () => {
  const frame = useCurrentFrame();
  const open = ip(frame, [0, 16], [0, 1], Easing.out(Easing.cubic));
  const scan = (frame * 9) % (PANEL + 200) - 100;
  const years = Math.round(ip(frame, [70, 120], [0, 10], Easing.out(Easing.cubic)));
  const exit = ip(frame, [200, 210], [0, 1]);
  return (
    <>
      <div style={{ position: "absolute", left: 120, top: 190, width: 760, opacity: 1 - exit }}>
        <SectionTag index="01" label="MANUFACTURING" frame={frame} start={2} />
        <Interactive.Div name="Made in" style={{ marginTop: 34, fontFamily: ORB, fontWeight: 700, fontSize: 64, letterSpacing: 8, color: COL.text, opacity: ip(frame, [6, 14], [0, 1]) }}>
          MADE IN
        </Interactive.Div>
        <Interactive.Div
          name="Malaysia"
          style={{
            fontFamily: ORB,
            fontWeight: 900,
            fontSize: 118,
            letterSpacing: 6,
            lineHeight: 1.05,
            backgroundImage: `linear-gradient(180deg, #fff3c4 0%, ${COL.gold} 55%, #ff8a1f 100%)`,
            backgroundClip: "text",
            color: "transparent",
            filter: "drop-shadow(0 0 24px rgba(255,200,61,0.45))",
            clipPath: `inset(0 ${100 - ip(frame, [10, 26], [0, 100], Easing.out(Easing.cubic))}% 0 0)`,
          }}
        >
          MALAYSIA
        </Interactive.Div>
        <div style={{ marginTop: 44, display: "flex", flexDirection: "column", gap: 16 }}>
          <Row k="LOCATION" v="SERI KEMBANGAN, SELANGOR" at={28} frame={frame} />
          <Row k="FOUNDED" v="2016" at={40} frame={frame} />
          <Row k="STANDARDS" v="HALAL · GMP · HACCP" at={52} frame={frame} />
        </div>
        <div style={{ marginTop: 50, display: "flex", alignItems: "center", gap: 26, opacity: ip(frame, [68, 76], [0, 1]) }}>
          <div style={{ fontFamily: ORB, fontWeight: 900, fontSize: 130, color: COL.cyan, textShadow: `0 0 30px ${COL.cyan}`, width: 190, textAlign: "right" }}>{years}</div>
          <div style={{ fontFamily: RAJ, fontWeight: 700, fontSize: 40, lineHeight: 1.1, letterSpacing: 4, color: COL.text }}>
            YEARS OF
            <br />
            MANUFACTURING
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", right: 90, top: 110, width: PANEL, height: PANEL, opacity: 1 - exit, clipPath: `inset(${(1 - open) * 50}% 0 ${(1 - open) * 50}% 0)` }}>
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#000" }}>
          <div style={{ position: "absolute", inset: 0, scale: String(ip(frame, [0, 210], [1.04, 1.16])), transformOrigin: "62% 58%" }}>
            <Img src={staticFile("explainer/manufacturing.webp")} style={{ width: PANEL, height: PANEL, filter: "saturate(1.1) contrast(1.06)" }} />
            {TARGETS.map((t) => {
              const s = ip(frame, [t.at, t.at + 8], [1.8, 1], Easing.out(Easing.cubic));
              const o = ip(frame, [t.at, t.at + 3], [0, 1]);
              return (
                <div key={t.id} style={{ position: "absolute", left: t.x * K, top: t.y * K, width: t.w * K, height: t.h * K, opacity: o, scale: String(s) }}>
                  <Corners size={16} width={3} color={COL.cyan} />
                  <div style={{ position: "absolute", inset: 0, background: "rgba(69,243,255,0.08)", border: "1px solid rgba(69,243,255,0.35)" }} />
                  <div style={{ position: "absolute", left: 0, top: -34, whiteSpace: "nowrap", fontFamily: MONO, fontSize: 18, color: COL.ink, background: COL.cyan, padding: "3px 8px" }}>
                    {t.id} · QC {frame > t.at + 12 ? "✓ PASS" : "…"}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: scan, height: 120, background: "linear-gradient(180deg, transparent, rgba(69,243,255,0.22) 85%, rgba(160,250,255,0.9) 100%)", mixBlendMode: "screen" }} />
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 50%, transparent 55%, rgba(2,6,15,0.65) 100%)" }} />
        </div>
        <Corners size={46} width={4} inset={-14} />
        <div style={{ position: "absolute", left: 0, top: -52, display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontSize: 22, letterSpacing: 4, color: COL.cyan }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, background: COL.red, opacity: Math.floor(frame / 12) % 2 ? 1 : 0.25, boxShadow: `0 0 10px ${COL.red}` }} />
          CAM 03 · CANNING LINE
        </div>
        <div style={{ position: "absolute", right: 0, bottom: -46, fontFamily: MONO, fontSize: 22, letterSpacing: 4, color: COL.dim }}>
          SCANNED {String(Math.min(4, TARGETS.filter((t) => frame > t.at + 12).length)).padStart(2, "0")}/04 · ALL PASS
        </div>
      </div>
    </>
  );
};

export const Factory = Interactive.create({ Component: FactoryInner, layout: "absolute-fill", schema: {} });
