import { Easing, Img, Interactive, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Corners, SectionTag } from "../hud";
import { COL, MONO, ORB, RAJ, ip } from "../theme";

type Card = { readonly logo: string; readonly name: string; readonly cat: string; readonly accent: string };
const CARDS: Card[] = [
  { logo: "big-power.webp", name: "BIG POWER", cat: "ENERGY", accent: "#ff4d3d" },
  { logo: "tiger-power.webp", name: "TIGER POWER", cat: "ENERGY", accent: "#ff9d1f" },
  { logo: "all-wiins.webp", name: "ALL WIINS", cat: "ENERGY", accent: "#45f3ff" },
  { logo: "big-bee.webp", name: "BIG BEE", cat: "HONEY", accent: "#ffc83d" },
  { logo: "spoti-boost.webp", name: "SPOTI BOOST", cat: "ISOTONIC & VITAMIN", accent: "#3ef07f" },
];
const CATS = [
  { label: "ENERGY", n: 6 },
  { label: "HONEY", n: 6 },
  { label: "ISOTONIC & VITAMIN", n: 4 },
];

// 21–30 s: one maker, five brands, three categories.
const BrandsInner = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sway = Math.sin(frame / 45) * 5;
  const products = Math.round(ip(frame, [150, 190], [0, 16], Easing.out(Easing.cubic)));
  const exit = ip(frame, [258, 270], [0, 1]);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - exit, scale: String(1 + exit * 0.08) }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 90, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <SectionTag index="03" label="BRAND PORTFOLIO" frame={frame} start={2} />
        <Interactive.Div name="Headline" style={{ marginTop: 22, fontFamily: ORB, fontWeight: 800, fontSize: 76, letterSpacing: 8, color: COL.text, textShadow: "0 0 26px rgba(69,243,255,0.5)", opacity: ip(frame, [6, 14], [0, 1]), scale: String(ip(frame, [6, 18], [1.3, 1], Easing.out(Easing.cubic))) }}>
          ONE MAKER. FIVE BRANDS.
        </Interactive.Div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, height: 470, perspective: 1600, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", width: 1, height: 470, transformStyle: "preserve-3d", rotate: `y ${sway}deg` }}>
          {CARDS.map((c, i) => {
            const at = 14 + i * 7;
            const t = ip(frame, [at, at + 0.7 * fps], [0, 1], Easing.out(Easing.back(1.4)));
            const k = i - 2;
            const glint = ip((frame - at - 30 - i * 4) % 120, [0, 24], [-60, 160]);
            return (
              <div
                key={c.name}
                style={{
                  position: "absolute",
                  left: -150,
                  top: 0,
                  width: 300,
                  height: 440,
                  transform: `rotateY(${-k * 14}deg) translateZ(${-1600 + t * 1600 + Math.abs(k) * -40}px) translateX(${k * 312}px)`,
                  opacity: ip(frame, [at, at + 5], [0, 1]),
                  background: "linear-gradient(160deg, rgba(40,90,160,0.38), rgba(5,14,34,0.82))",
                  border: `1px solid ${c.accent}88`,
                  boxShadow: `0 0 40px ${c.accent}33, inset 0 0 40px ${c.accent}22`,
                  overflow: "hidden",
                }}
              >
                <Corners size={22} width={3} color={c.accent} />
                <div style={{ position: "absolute", top: 18, left: 20, fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: c.accent }}>{`B-0${i + 1}`}</div>
                <div style={{ position: "absolute", top: 60, left: 0, right: 0, height: 230, display: "flex", justifyContent: "center", alignItems: "center" }}>
                  <div style={{ position: "absolute", width: 210, height: 210, borderRadius: "50%", background: `radial-gradient(circle, ${c.accent}55, transparent 70%)` }} />
                  <Img src={staticFile(`explainer/${c.logo}`)} style={{ position: "relative", maxHeight: 200, maxWidth: 230, filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.6))" }} />
                </div>
                <div style={{ position: "absolute", left: 0, right: 0, top: 316, textAlign: "center", fontFamily: ORB, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: COL.text }}>{c.name}</div>
                <div style={{ position: "absolute", left: 0, right: 0, top: 364, textAlign: "center", fontFamily: RAJ, fontWeight: 700, fontSize: 24, letterSpacing: 5, color: c.accent }}>{c.cat}</div>
                <div style={{ position: "absolute", top: 0, bottom: 0, left: `${glint}%`, width: 70, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)", rotate: "12deg", scale: "1 1.4" }} />
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 110, display: "flex", justifyContent: "center", alignItems: "center", gap: 26 }}>
        {CATS.map((c, i) => {
          const at = 120 + i * 9;
          return (
            <div key={c.label} style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 30px", border: `1px solid ${COL.cyan}66`, background: "rgba(8,30,60,0.6)", opacity: ip(frame, [at, at + 8], [0, 1]), translate: `0px ${ip(frame, [at, at + 12], [30, 0], Easing.out(Easing.cubic))}px` }}>
              <span style={{ fontFamily: ORB, fontWeight: 800, fontSize: 40, color: COL.gold }}>{String(c.n).padStart(2, "0")}</span>
              <span style={{ fontFamily: RAJ, fontWeight: 700, fontSize: 32, letterSpacing: 4, color: COL.text }}>{c.label}</span>
            </div>
          );
        })}
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 30px", background: COL.cyan, opacity: ip(frame, [150, 158], [0, 1]), boxShadow: `0 0 30px ${COL.cyan}88` }}>
          <span style={{ fontFamily: ORB, fontWeight: 900, fontSize: 40, color: COL.ink }}>{products}</span>
          <span style={{ fontFamily: RAJ, fontWeight: 700, fontSize: 32, letterSpacing: 4, color: COL.ink }}>PRODUCTS</span>
        </div>
      </div>
    </div>
  );
};

export const Brands = Interactive.create({ Component: BrandsInner, layout: "absolute-fill", schema: {} });
