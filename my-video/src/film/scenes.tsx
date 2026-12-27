import { Img, Interactive, staticFile, useCurrentFrame } from "remotion";
import { Body, C, CanRow, Chips, Eyebrow, FONT, Lines, Product, Push, ip } from "./ui";
import world from "./worldDots.json";

const H1 = { fontWeight: 800, fontSize: 92, lineHeight: 1.06, letterSpacing: -1.5 } as const;

// 1. Opening: Kuala Lumpur at night, "Proudly made in Malaysia".
const OpeningInner = () => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", right: 120, top: 120, width: 700, height: 840, borderRadius: 28, overflow: "hidden", clipPath: `inset(${ip(f, [6, 40], [100, 0])}% 0 0 0 round 28px)` }}>
        <Push src="klcc-night.webp" from={1.18} to={1.04} origin="60% 40%" />
      </div>
      <div style={{ position: "absolute", left: 140, top: 330, width: 900 }}>
        <Eyebrow text="ASIA BIG POWER" at={14} color={C.gold} />
        <Lines lines={["Proudly made", "in Malaysia."]} at={22} color={C.white} style={{ ...H1, fontSize: 112, marginTop: 34 }} />
        <Body at={52} style={{ color: "rgba(255,255,255,0.78)", marginTop: 34, width: 720 }}>
          Drinks for every moment of your day, made in Selangor since 2016.
        </Body>
      </div>
    </>
  );
};
export const Opening = Interactive.create({ Component: OpeningInner, layout: "absolute-fill", schema: { ...Interactive.backgroundSchema } });

// 2. The factory in Seri Kembangan.
const FactoryInner = () => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: 140, top: 300, width: 760 }}>
        <Eyebrow text="OUR HOME" at={8} />
        <Lines lines={["Made in", "Seri Kembangan,", "Selangor."]} at={14} color={C.ink} style={{ ...H1, marginTop: 30 }} />
        <Body at={44} style={{ color: C.grey, marginTop: 30, width: 680 }}>
          Every can comes from our factory, where we have been making drinks since 2016.
        </Body>
      </div>
      <div style={{ position: "absolute", right: 120, top: 100, width: 880, height: 880, borderRadius: 28, overflow: "hidden", clipPath: `inset(0 0 0 ${ip(f, [0, 34], [100, 0])}% round 28px)` }}>
        <Push src="manufacturing.webp" from={1.02} to={1.12} origin="65% 55%" />
      </div>
      <div style={{ position: "absolute", right: 860, bottom: 110, padding: "26px 34px", borderRadius: 20, background: C.white, boxShadow: "0 24px 60px rgba(14,27,51,0.16)", fontFamily: FONT, opacity: ip(f, [60, 74], [0, 1]), translate: `0px ${ip(f, [60, 84], [30, 0])}px` }}>
        <div style={{ fontWeight: 800, fontSize: 64, color: C.red, lineHeight: 1 }}>2016</div>
        <div style={{ fontWeight: 600, fontSize: 24, color: C.grey, marginTop: 8, letterSpacing: 2 }}>ESTABLISHED</div>
      </div>
    </>
  );
};
export const Factory = Interactive.create({ Component: FactoryInner, layout: "absolute-fill", schema: { ...Interactive.backgroundSchema } });

// 3. The portfolio: five brands.
const LOGOS = [
  { id: "big-power", name: "Big Power" },
  { id: "tiger-power", name: "Tiger Power" },
  { id: "all-wiins", name: "All Wiins" },
  { id: "big-bee", name: "Big Bee" },
  { id: "spoti-boost", name: "Spoti Boost" },
];
const PortfolioInner = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 170 }}>
      <Eyebrow text="OUR BRANDS" at={6} />
      <Lines lines={["Five brands. Sixteen drinks."]} at={12} color={C.ink} style={{ ...H1, marginTop: 30, textAlign: "center" }} />
      <Body at={34} style={{ color: C.grey, marginTop: 18, textAlign: "center" }}>
        Energy, honey, isotonic and vitamin drinks, for every moment.
      </Body>
      <div style={{ marginTop: 90, display: "flex", gap: 46 }}>
        {LOGOS.map((l, i) => (
          <div key={l.id} style={{ width: 250, height: 290, borderRadius: 24, background: C.white, boxShadow: "0 20px 50px rgba(14,27,51,0.10)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: ip(f, [40 + i * 5, 54 + i * 5], [0, 1]), translate: `0px ${ip(f, [40 + i * 5, 66 + i * 5], [40, 0])}px` }}>
            <Img src={staticFile(`film/logo-${l.id}.webp`)} style={{ height: 170, maxWidth: 200, objectFit: "contain" }} />
            <div style={{ marginTop: 18, fontFamily: FONT, fontWeight: 700, fontSize: 24, color: C.ink }}>{l.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
export const Portfolio = Interactive.create({ Component: PortfolioInner, layout: "absolute-fill", schema: { ...Interactive.backgroundSchema } });

// A brand chapter: its own scene image, the hero can, and copy on the left.
type ChapterProps = {
  readonly scene: string;
  readonly product: string;
  readonly productHeight: number;
  readonly eyebrow: string;
  readonly title: string;
  readonly body: string;
  readonly dark: boolean; // dark text on a light scene
  readonly accent: string;
  readonly chips?: string[];
  readonly cans?: string[];
};
const ChapterInner = ({ scene, product, productHeight, eyebrow, title, body, dark, accent, chips, cans }: ChapterProps) => {
  const text = dark ? C.ink : C.white;
  return (
    <>
      <Push src={scene} from={1.08} to={1.16} origin="70% 50%" />
      <div style={{ position: "absolute", inset: 0, background: dark ? "linear-gradient(90deg, rgba(247,245,240,0.92) 0%, rgba(247,245,240,0.7) 38%, transparent 62%)" : "linear-gradient(90deg, rgba(8,14,30,0.82) 0%, rgba(8,14,30,0.55) 38%, transparent 62%)" }} />
      <Product src={product} at={4} height={productHeight} style={{ right: 230, top: (1080 - productHeight) / 2 + 20 }} />
      <div style={{ position: "absolute", left: 140, top: cans ? 210 : 290, width: 820 }}>
        <Eyebrow text={eyebrow} at={8} color={accent} textColor={dark ? C.ink : C.white} />
        <Lines lines={[title]} at={14} color={text} style={{ ...H1, fontSize: 120, marginTop: 28 }} />
        <Body at={34} style={{ color: dark ? C.grey : "rgba(255,255,255,0.82)", marginTop: 22, width: 700 }}>
          {body}
        </Body>
        {chips ? <div style={{ marginTop: 40 }}><Chips items={chips} at={50} dark={dark} /></div> : null}
        {cans ? <div style={{ marginTop: 50 }}><CanRow cans={cans} at={50} height={cans.length > 4 ? 170 : 190} /></div> : null}
      </div>
    </>
  );
};
export const Chapter = Interactive.create({
  Component: ChapterInner,
  layout: "absolute-fill",
  schema: {
    title: { type: "string", default: "Brand", description: "Brand name" },
    eyebrow: { type: "string", default: "CATEGORY", description: "Category label" },
    body: { type: "string", default: "", description: "Description" },
    accent: { type: "color", default: "#d71920", description: "Accent colour" },
    dark: { type: "boolean", default: false, description: "Dark text (for light scenes)" },
  },
});

// 5. Tiger Power and All Wiins, side by side.
const Half = ({ scene, product, h, name, line, delay, fromTop }: { scene: string; product: string; h: number; name: string; line: string; delay: number; fromTop: boolean }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "relative", width: 960, height: 1080, overflow: "hidden", clipPath: fromTop ? `inset(0 0 ${ip(f, [delay, delay + 26], [100, 0])}% 0)` : `inset(${ip(f, [delay, delay + 26], [100, 0])}% 0 0 0)` }}>
      <Push src={scene} from={1.5} to={1.6} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(0deg, rgba(8,14,30,0.85) 0%, transparent 45%)" }} />
      <Product src={product} at={delay + 8} height={h} style={{ left: (960 - h * 0.6) / 2, top: 120 }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 110, textAlign: "center" }}>
        <Lines lines={[name]} at={delay + 16} color={C.white} style={{ fontWeight: 800, fontSize: 76, letterSpacing: -1 }} />
        <Body at={delay + 26} style={{ color: "rgba(255,255,255,0.82)", fontSize: 32, marginTop: 6 }}>{line}</Body>
      </div>
    </div>
  );
};
const EnergyDuoInner = () => (
  <div style={{ position: "absolute", inset: 0, display: "flex" }}>
    <Half scene="scene-tiger-power.webp" product="hero-splash-tiger.webp" h={640} name="Tiger Power" line="Energy for all, in 250ml and 325ml" delay={0} fromTop />
    <Half scene="scene-all-wiins.webp" product="splash-all-wiins.webp" h={620} name="All Wiins" line="Mixed fruit flavoured energy" delay={8} fromTop={false} />
  </div>
);
export const EnergyDuo = Interactive.create({ Component: EnergyDuoInner, layout: "absolute-fill", schema: {} });

// 8. Quality and certification.
const QualityInner = () => {
  const f = useCurrentFrame();
  const card = (i: number, logo: string, title: string, sub: string, round: boolean) => (
    <div style={{ width: 400, padding: "46px 30px", borderRadius: 26, background: C.white, boxShadow: "0 24px 60px rgba(14,27,51,0.12)", display: "flex", flexDirection: "column", alignItems: "center", opacity: ip(f, [26 + i * 8, 40 + i * 8], [0, 1]), translate: `0px ${ip(f, [26 + i * 8, 52 + i * 8], [40, 0])}px` }}>
      <Img src={staticFile(`film/${logo}`)} style={{ height: 170, borderRadius: round ? "50%" : 12 }} />
      <div style={{ marginTop: 30, fontFamily: FONT, fontWeight: 800, fontSize: 34, color: C.ink }}>{title}</div>
      <div style={{ marginTop: 8, fontFamily: FONT, fontWeight: 500, fontSize: 24, color: C.grey }}>{sub}</div>
    </div>
  );
  return (
    <>
      <div style={{ position: "absolute", left: 140, top: 330, width: 760 }}>
        <Eyebrow text="QUALITY" at={4} />
        <Lines lines={["Made to standards", "you can trust."]} at={10} color={C.ink} style={{ ...H1, marginTop: 30 }} />
        <Body at={34} style={{ color: C.grey, marginTop: 28 }}>
          Halal certified, and produced under GMP and HACCP food safety practices.
        </Body>
      </div>
      <div style={{ position: "absolute", right: 140, top: 300, display: "flex", gap: 40 }}>
        {card(0, "halal-malaysia.webp", "Halal", "JAKIM Malaysia", true)}
        {card(1, "healthier-choice-malaysia.webp", "Healthier Choice", "On selected drinks", false)}
      </div>
    </>
  );
};
export const Quality = Interactive.create({ Component: QualityInner, layout: "absolute-fill", schema: { ...Interactive.backgroundSchema } });

// 9. Reach: Malaysia and 11 export markets, on a dotted map.
const MY = { x: 1082, y: 455 };
const MARKETS = [[1104, 474], [1136, 563], [1220, 433], [1116, 343], [1146, 304], [1292, 339], [1024, 260], [1214, 133], [863, 398], [598, 195], [97, 384]];
const S = 1920 / 1400;
const TOP = 1080 - 655 * S - 10;
const ReachInner = () => {
  const f = useCurrentFrame();
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(0 ${TOP}) scale(${S})`}>
          {world.dots.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={1.5} fill="#8fa3c7" opacity={ip(f, [0, 24], [0, 0.32])} />
          ))}
          {MARKETS.map(([x, y], i) => {
            const at = 24 + i * 4;
            const p = ip(f, [at, at + 24], [0, 1]);
            const d = Math.hypot(x - MY.x, y - MY.y);
            const cx = (x + MY.x) / 2;
            const cy = (y + MY.y) / 2 - d * 0.28;
            return (
              <g key={i}>
                <path d={`M ${MY.x} ${MY.y} Q ${cx} ${cy} ${x} ${y}`} fill="none" stroke={C.gold} strokeWidth={1.4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={0.85} />
                <circle cx={x} cy={y} r={3.2} fill={C.white} opacity={ip(f, [at + 20, at + 26], [0, 1])} />
              </g>
            );
          })}
          <circle cx={MY.x} cy={MY.y} r={5.5} fill={C.gold} />
          <circle cx={MY.x} cy={MY.y} r={5 + ((f % 45) / 45) * 18} fill="none" stroke={C.gold} strokeWidth={1.2} opacity={1 - (f % 45) / 45} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 140, top: 110, width: 1100 }}>
        <Eyebrow text="AROUND THE REGION" at={4} color={C.gold} textColor={C.white} />
        <Lines lines={["Enjoyed across Malaysia", "and in 11 export markets."]} at={10} color={C.white} style={{ ...H1, fontSize: 80, marginTop: 26 }} />
      </div>
    </>
  );
};
export const Reach = Interactive.create({ Component: ReachInner, layout: "absolute-fill", schema: { ...Interactive.backgroundSchema } });

// 10. End card.
const EndInner = () => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingBottom: 40 }}>
        <Img src={staticFile("film/preloader-lion.webp")} style={{ height: 190, opacity: ip(f, [4, 20], [0, 1]), scale: String(ip(f, [4, 34], [0.9, 1])) }} />
        <Lines lines={["Asia Big Power"]} at={14} color={C.ink} style={{ ...H1, fontSize: 104, marginTop: 26, textAlign: "center" }} />
        <Body at={30} style={{ color: C.grey, marginTop: 10, textAlign: "center" }}>
          Proudly Malaysian since 2016
        </Body>
        <div style={{ marginTop: 50, padding: "16px 44px", borderRadius: 999, background: C.red, color: C.white, fontFamily: FONT, fontWeight: 700, fontSize: 36, letterSpacing: 1, opacity: ip(f, [44, 58], [0, 1]), translate: `0px ${ip(f, [44, 68], [20, 0])}px` }}>
          bigpower.asia
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, textAlign: "center", fontFamily: FONT, fontWeight: 500, fontSize: 18, color: "#9aa1ae", opacity: ip(f, [50, 64], [0, 1]) }}>
        Music: “Inspiring Corporate” by Music for Creators, licensed under CC BY 4.0
      </div>
    </>
  );
};
export const End = Interactive.create({ Component: EndInner, layout: "absolute-fill", schema: { ...Interactive.backgroundSchema } });
