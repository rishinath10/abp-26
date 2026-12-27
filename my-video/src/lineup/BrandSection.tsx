import { Img, Interactive, Sequence, staticFile, useCurrentFrame } from "remotion";
import { anton, outfit } from "../fonts";
import { BigWord, Bubbles, Can, ColourBurst, ip, smooth, springy } from "./parts";
import { BRAND_INTRO, type Brand, type Drink } from "./timeline";

// The brand's logo bursts in on its colour.
const BrandIntro = ({ brand, prevBg }: { brand: Brand; prevBg: string }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <ColourBurst from={prevBg} to={brand.bg} x={960} y={540} dur={9} />
      <Bubbles seed={brand.id} />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <Img src={staticFile(`lineup/logo-${brand.id}.webp`)} style={{ height: 330, filter: "drop-shadow(0 16px 30px rgba(0,0,0,0.3))", scale: String(ip(frame, [2, 14], [0.2, 1], springy)), rotate: `${ip(frame, [2, 14], [-14, 0], springy)}deg` }} />
        <div style={{ marginTop: 26, fontFamily: anton, fontSize: 110, letterSpacing: 4, color: brand.ink, lineHeight: 1, translate: `0px ${ip(frame, [6, 16], [60, 0], smooth)}px`, opacity: ip(frame, [6, 12], [0, 1]) }}>{brand.name}</div>
        <div style={{ marginTop: 14, fontFamily: outfit, fontWeight: 800, fontSize: 40, letterSpacing: 10, color: brand.ink, opacity: ip(frame, [10, 16], [0, 0.8]) }}>{brand.category}</div>
      </div>
    </>
  );
};

// One drink: colour burst, giant word, can swinging in, name and claim.
const Spotlight = ({ brand, drink, prevBg, dur, index }: { brand: Brand; drink: Drink; prevBg: string; dur: number; index: number }) => {
  const frame = useCurrentFrame();
  const from = index % 2 ? -1 : 1;
  const out = ip(frame, [dur - 5, dur], [0, 1], smooth);
  return (
    <>
      <ColourBurst from={prevBg} to={drink.bg} />
      <BigWord text={drink.word} color={drink.ink} />
      <Bubbles seed={drink.img} />
      <Can
        src={drink.img}
        height={820}
        style={{
          position: "absolute",
          left: 1320 - 300,
          width: 600,
          top: 140,
          translate: `${ip(frame, [0, 10], [from * 900, 0], springy) - out * 260}px ${Math.sin(frame / 9) * 8}px`,
          rotate: `${ip(frame, [0, 12], [from * 22, 0], springy) + Math.sin(frame / 12) * 2}deg`,
        }}
      />
      <div style={{ position: "absolute", left: 140, top: 0, bottom: 0, width: 860, display: "flex", flexDirection: "column", justifyContent: "center", opacity: 1 - out }}>
        <Img src={staticFile(`lineup/logo-${brand.id}.webp`)} style={{ height: 110, alignSelf: "flex-start", opacity: ip(frame, [2, 6], [0, 1]), scale: String(ip(frame, [2, 9], [0.5, 1], springy)) }} />
        <Interactive.Div name="Drink name" style={{ marginTop: 26, fontFamily: anton, fontSize: drink.name.length > 14 ? 104 : 136, lineHeight: 1, color: drink.ink, translate: `${ip(frame, [3, 12], [-80, 0], smooth)}px 0px`, opacity: ip(frame, [3, 8], [0, 1]) }}>
          {drink.name}
        </Interactive.Div>
        <div style={{ marginTop: 26, alignSelf: "flex-start", padding: "10px 26px", borderRadius: 999, background: drink.ink, color: drink.bg, fontFamily: outfit, fontWeight: 800, fontSize: 34, letterSpacing: 4, opacity: ip(frame, [6, 10], [0, 1]), scale: String(ip(frame, [6, 13], [0.6, 1], springy)) }}>
          {drink.info}
        </div>
        <div style={{ marginTop: 26, fontFamily: outfit, fontWeight: 600, fontSize: 46, lineHeight: 1.2, color: drink.ink, opacity: ip(frame, [9, 15], [0, 1]), translate: `0px ${ip(frame, [9, 16], [24, 0], smooth)}px` }}>{drink.line}</div>
      </div>
    </>
  );
};

// The whole brand family side by side.
const Family = ({ brand, prevBg }: { brand: Brand; prevBg: string }) => {
  const frame = useCurrentFrame();
  const h = brand.drinks.length > 4 ? 500 : 560;
  return (
    <>
      <ColourBurst from={prevBg} to={brand.bg} x={960} y={600} dur={8} />
      <Bubbles seed={`${brand.id}-fam`} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 90, display: "flex", justifyContent: "center", alignItems: "center", gap: 30 }}>
        <Img src={staticFile(`lineup/logo-${brand.id}.webp`)} style={{ height: 150, scale: String(ip(frame, [2, 10], [0.4, 1], springy)) }} />
        <div style={{ fontFamily: anton, fontSize: 96, color: brand.ink, opacity: ip(frame, [4, 9], [0, 1]) }}>
          {brand.drinks.length} {brand.drinks.length > 1 ? "FLAVOURS" : "FLAVOUR"}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 110, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 10 }}>
        {brand.drinks.map((d, i) => (
          <Can key={d.img} src={d.img} height={h} style={{ translate: `0px ${ip(frame, [i * 3, i * 3 + 10], [700, 0], springy)}px`, rotate: `${Math.sin((frame + i * 7) / 10) * 1.5}deg` }} />
        ))}
      </div>
    </>
  );
};

const BrandSectionInner = ({ brand, prevBg }: { brand: Brand; prevBg: string }) => {
  let t = BRAND_INTRO;
  let bg = brand.bg;
  return (
    <>
      <Sequence name="Logo" durationInFrames={BRAND_INTRO}>
        <BrandIntro brand={brand} prevBg={prevBg} />
      </Sequence>
      {brand.drinks.map((d, i) => {
        const from = t;
        const prev = bg;
        t += brand.spot;
        bg = d.bg;
        return (
          <Sequence key={d.img} name={d.name} from={from} durationInFrames={brand.spot}>
            <Spotlight brand={brand} drink={d} prevBg={prev} dur={brand.spot} index={i} />
          </Sequence>
        );
      })}
      {brand.family ? (
        <Sequence name="Family" from={t} durationInFrames={brand.family}>
          <Family brand={brand} prevBg={bg} />
        </Sequence>
      ) : null}
    </>
  );
};

// A brand's whole section. The drinks come from timeline.ts, so they are edited there, not one by one in the Studio.
export const BrandSection = BrandSectionInner;
