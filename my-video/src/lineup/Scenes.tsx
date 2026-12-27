import { Img, Interactive, staticFile, useCurrentFrame } from "remotion";
import { anton, outfit } from "../fonts";
import { Bubbles, Can, ColourBurst, ip, smooth, springy } from "./parts";
import { BRANDS } from "./timeline";

const STRIPES = BRANDS.map((b) => b.bg);

// 0–3 s: brand-colour stripes sweep in, then "THE LINE-UP".
const IntroInner = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "#fff7e6" }} />
      {STRIPES.map((c, i) => (
        <div key={c} style={{ position: "absolute", top: 0, bottom: 0, left: `${i * 20}%`, width: "20.2%", background: c, translate: `0px ${ip(frame, [i * 3, i * 3 + 12], [-1100, 0], smooth) + ip(frame, [62 + i * 2, 74 + i * 2], [0, 1100], Easing_in)}px` }} />
      ))}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: ip(frame, [64, 72], [1, 0]) }}>
        <div style={{ padding: "18px 40px", background: "white", borderRadius: 24, boxShadow: "0 20px 50px rgba(0,0,0,0.25)", scale: String(ip(frame, [16, 28], [0.3, 1], springy)) }}>
          <Img src={staticFile("lineup/logo.webp")} style={{ height: 119, display: "block" }} />
        </div>
        <Interactive.Div name="Title" style={{ marginTop: 30, fontFamily: anton, fontSize: 190, lineHeight: 1, color: "white", textShadow: "0 10px 0 rgba(0,0,0,0.18)", scale: String(ip(frame, [24, 36], [1.8, 1], smooth)), opacity: ip(frame, [24, 30], [0, 1]) }}>
          THE LINE-UP
        </Interactive.Div>
        <Interactive.Div name="Subtitle" style={{ marginTop: 16, padding: "10px 34px", background: "white", borderRadius: 999, fontFamily: outfit, fontWeight: 800, fontSize: 44, letterSpacing: 8, color: "#1d2a44", opacity: ip(frame, [34, 40], [0, 1]), translate: `0px ${ip(frame, [34, 42], [30, 0], smooth)}px` }}>
          5 BRANDS · 16 DRINKS
        </Interactive.Div>
      </div>
    </>
  );
};
const Easing_in = (t: number) => t * t;
export const Intro = Interactive.create({ Component: IntroInner, layout: "absolute-fill", schema: {} });

// All 16 drinks in two rows over a turning sunburst.
const SunBurst = ({ frame }: { frame: number }) => (
  <div style={{ position: "absolute", left: 960 - 1400, top: 540 - 1400, width: 2800, height: 2800, borderRadius: "50%", rotate: `${frame * 0.25}deg`, background: "repeating-conic-gradient(from 0deg, rgba(255,255,255,0.13) 0deg 9deg, transparent 9deg 18deg)" }} />
);
const ALL = BRANDS.flatMap((b) => b.drinks);
const ROWS = [ALL.slice(0, 8), ALL.slice(8)];

const FinaleInner = ({ prevBg }: { prevBg: string }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <ColourBurst from={prevBg} to="#1c74f0" x={960} y={540} dur={10} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 45%, rgba(110,200,255,0.55), transparent 65%)" }} />
      <SunBurst frame={frame} />
      <Bubbles seed="finale" />
      <Interactive.Div name="Finale headline" style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: anton, fontSize: 104, lineHeight: 1, color: "white", textShadow: "0 8px 0 rgba(0,0,0,0.18)", scale: String(ip(frame, [8, 20], [1.6, 1], smooth)), opacity: ip(frame, [8, 14], [0, 1]) }}>
        ONE MAKER. 16 DRINKS.
      </Interactive.Div>
      {ROWS.map((row, r) => (
        <div key={r} style={{ position: "absolute", left: 0, right: 0, top: r === 0 ? 200 : 585, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 14 }}>
          {row.map((d, i) => {
            const at = 12 + (r === 0 ? i : row.length - 1 - i) * 3 + r * 6;
            return <Can key={d.img} src={d.img} height={350} style={{ translate: `${ip(frame, [at, at + 12], [r === 0 ? -1400 : 1400, 0], smooth)}px ${Math.sin((frame + i * 9 + r * 20) / 11) * 6}px` }} />;
          })}
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 36, display: "flex", justifyContent: "center", gap: 18, opacity: ip(frame, [60, 70], [0, 1]) }}>
        {BRANDS.map((b) => (
          <div key={b.id} style={{ padding: "8px 22px", borderRadius: 999, background: b.bg, color: b.ink, fontFamily: outfit, fontWeight: 800, fontSize: 28, letterSpacing: 3, border: "3px solid white" }}>{b.name}</div>
        ))}
      </div>
    </>
  );
};
export const Finale = Interactive.create({ Component: FinaleInner, layout: "absolute-fill", schema: { prevBg: { type: "color", default: "#d5ee3a", description: "Colour before the burst" } } });

// End card.
const EndCardInner = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "#1c74f0" }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 45%, rgba(110,200,255,0.55), transparent 65%)" }} />
      <SunBurst frame={frame + 210} />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ padding: "20px 44px", background: "white", borderRadius: 28, boxShadow: "0 24px 60px rgba(0,0,0,0.3)", scale: String(ip(frame, [0, 12], [0.4, 1], springy)) }}>
          <Img src={staticFile("lineup/logo.webp")} style={{ height: 119, display: "block" }} />
        </div>
        <Interactive.Div name="Company" style={{ marginTop: 34, fontFamily: anton, fontSize: 120, lineHeight: 1, color: "white", textShadow: "0 8px 0 rgba(0,0,0,0.18)", opacity: ip(frame, [6, 12], [0, 1]), translate: `0px ${ip(frame, [6, 16], [40, 0], smooth)}px` }}>
          ASIA BIG POWER
        </Interactive.Div>
        <Interactive.Div name="Made in Malaysia" style={{ marginTop: 16, fontFamily: outfit, fontWeight: 800, fontSize: 46, letterSpacing: 6, color: "#ffd21a", opacity: ip(frame, [12, 18], [0, 1]) }}>
          PROUDLY MADE IN MALAYSIA SINCE 2016
        </Interactive.Div>
        <div style={{ marginTop: 44, display: "flex", alignItems: "center", gap: 28, opacity: ip(frame, [18, 26], [0, 1]), scale: String(ip(frame, [18, 28], [0.7, 1], springy)) }}>
          <Img src={staticFile("lineup/halal-malaysia.webp")} style={{ height: 110, background: "white", borderRadius: "50%", padding: 8 }} />
          <Interactive.Div name="Website" style={{ padding: "16px 48px", borderRadius: 999, background: "#ffd21a", color: "#d71920", fontFamily: anton, fontSize: 64, letterSpacing: 2 }}>
            bigpower.asia
          </Interactive.Div>
        </div>
      </div>
    </>
  );
};
export const EndCard = Interactive.create({ Component: EndCardInner, layout: "absolute-fill", schema: {} });
