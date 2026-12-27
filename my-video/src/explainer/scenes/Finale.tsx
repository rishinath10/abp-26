import { Easing, Img, Interactive, staticFile, useCurrentFrame } from "remotion";
import { Corners, GlitchImg, SectionTag } from "../hud";
import { COL, MONO, ORB, RAJ, decode, ip } from "../theme";

const BADGES = [
  { logo: "halal-malaysia.webp", title: "HALAL", sub: "JAKIM MALAYSIA" },
  { logo: "healthier-choice-malaysia.webp", title: "HEALTHIER CHOICE", sub: "ON SELECTED DRINKS" },
  { logo: null, title: "GMP", sub: "GOOD MANUFACTURING PRACTICE" },
  { logo: null, title: "HACCP", sub: "FOOD SAFETY MANAGEMENT" },
];
const HIT = 72; // the end card lands on the music's last impact (41.4 s)

// 39–45 s: certifications, then the end card.
const FinaleInner = () => {
  const frame = useCurrentFrame();
  const certOut = ip(frame, [HIT - 8, HIT], [0, 1], Easing.in(Easing.cubic));
  const e = frame - HIT;
  const flash = ip(e, [0, 10], [0.9, 0]);
  return (
    <>
      {certOut < 1 ? (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - certOut, scale: String(1 - certOut * 0.1), display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 150 }}>
          <SectionTag index="05" label="QUALITY" frame={frame} start={0} />
          <Interactive.Div name="Quality headline" style={{ marginTop: 26, fontFamily: ORB, fontWeight: 800, fontSize: 80, letterSpacing: 8, color: COL.text, textShadow: "0 0 26px rgba(69,243,255,0.5)", whiteSpace: "pre", height: 100 }}>
            {decode("CERTIFIED. TRUSTED.", frame, 4, 16, "q")}
          </Interactive.Div>
          <div style={{ marginTop: 80, display: "flex", gap: 40 }}>
            {BADGES.map((b, i) => {
              const at = 12 + i * 6;
              return (
                <div key={b.title} style={{ position: "relative", width: 340, height: 360, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "linear-gradient(160deg, rgba(40,90,160,0.3), rgba(5,14,34,0.85))", border: "1px solid rgba(69,243,255,0.35)", opacity: ip(frame, [at, at + 5], [0, 1]), scale: String(ip(frame, [at, at + 10], [0.6, 1], Easing.out(Easing.back(1.6)))) }}>
                  <Corners size={22} width={3} color={i < 2 ? COL.gold : COL.cyan} />
                  <div style={{ height: 160, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {b.logo ? (
                      <Img src={staticFile(`explainer/${b.logo}`)} style={{ maxHeight: 150, maxWidth: 240, background: "white", padding: 10, borderRadius: b.logo.startsWith("halal") ? "50%" : 12 }} />
                    ) : (
                      <div style={{ width: 150, height: 150, display: "flex", alignItems: "center", justifyContent: "center", clipPath: "polygon(25% 3%, 75% 3%, 100% 50%, 75% 97%, 25% 97%, 0% 50%)", background: `linear-gradient(160deg, ${COL.cyan}, ${COL.blue})`, fontFamily: ORB, fontWeight: 900, fontSize: b.title.length > 3 ? 32 : 42, color: COL.ink }}>
                        {b.title}
                      </div>
                    )}
                  </div>
                  <div style={{ marginTop: 26, fontFamily: ORB, fontWeight: 800, fontSize: 28, letterSpacing: 3, color: COL.text, textAlign: "center" }}>{b.title}</div>
                  <div style={{ marginTop: 10, fontFamily: MONO, fontSize: 18, letterSpacing: 2, color: COL.dim, textAlign: "center", padding: "0 20px" }}>{b.sub}</div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
      {e >= 0 ? (
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", width: 1100, height: 1100, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,200,61,0.22), transparent 60%)", scale: String(ip(e, [0, 30], [0.4, 1], Easing.out(Easing.cubic))) }} />
          <GlitchImg src="explainer/preloader-lion.webp" start={HIT} dur={10} style={{ width: 250, height: 250, filter: "drop-shadow(0 0 34px rgba(255,200,61,0.6))", scale: String(ip(e, [0, 14], [1.5, 1], Easing.out(Easing.cubic))) }} />
          <Interactive.Div name="End title" style={{ marginTop: 22, fontFamily: ORB, fontWeight: 900, fontSize: 120, letterSpacing: 16, color: COL.text, textShadow: "0 0 34px rgba(69,243,255,0.55)", whiteSpace: "pre", height: 146 }}>
            {decode("ASIA BIG POWER", frame, HIT + 2, 14, "end")}
          </Interactive.Div>
          <Interactive.Div name="Vision" style={{ marginTop: 14, fontFamily: RAJ, fontWeight: 600, fontSize: 44, letterSpacing: 3, color: COL.gold, opacity: ip(e, [16, 26], [0, 1]) }}>
            Building a strong Malaysian brand, globally.
          </Interactive.Div>
          <div style={{ marginTop: 54, display: "flex", gap: 26, alignItems: "center", opacity: ip(e, [28, 38], [0, 1]), translate: `0px ${ip(e, [28, 40], [20, 0], Easing.out(Easing.cubic))}px` }}>
            <Interactive.Div name="Website" style={{ padding: "16px 44px", background: COL.cyan, color: COL.ink, fontFamily: ORB, fontWeight: 800, fontSize: 40, letterSpacing: 3, boxShadow: `0 0 40px ${COL.cyan}88` }}>
              bigpower.asia
            </Interactive.Div>
            <Interactive.Div name="CTA" style={{ padding: "16px 34px", border: `2px solid ${COL.gold}`, color: COL.gold, fontFamily: RAJ, fontWeight: 700, fontSize: 36, letterSpacing: 4 }}>
              DISTRIBUTOR & EXPORT ENQUIRIES WELCOME
            </Interactive.Div>
          </div>
          <div style={{ position: "absolute", inset: 0, background: "white", opacity: flash, mixBlendMode: "screen" }} />
        </div>
      ) : null}
    </>
  );
};

export const Finale = Interactive.create({ Component: FinaleInner, layout: "absolute-fill", schema: {} });
