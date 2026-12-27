import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, Track } from "remotion";
import { BrandSection } from "./BrandSection";
import { EndCard, Finale, Intro } from "./Scenes";
import { BRANDS, END, FINALE, FINALE_START, INTRO, TOTAL, brandFrames, brandStarts } from "./timeline";

const lastBg = (i: number) => {
  const b = BRANDS[i];
  return b.family ? b.bg : b.drinks[b.drinks.length - 1].bg;
};

// 45 s product line-up: intro, a section per brand, all 16 drinks, end card.
export const LineupShowcase = () => (
  <AbsoluteFill style={{ background: "#fff7e6", overflow: "hidden" }}>
    <Track name="Scenes">
      <Intro name="Intro" durationInFrames={INTRO} />
      {BRANDS.map((b, i) => (
        <Sequence key={b.id} name={b.name} from={brandStarts[i]} durationInFrames={brandFrames(b)}>
          <BrandSection brand={b} prevBg={i === 0 ? "#fff7e6" : lastBg(i - 1)} />
        </Sequence>
      ))}
      <Finale name="All 16 drinks" from={FINALE_START} durationInFrames={FINALE} prevBg={lastBg(BRANDS.length - 1)} />
      <EndCard name="End card" from={FINALE_START + FINALE} durationInFrames={END} />
    </Track>
    <Audio name="Soundtrack" src={staticFile("lineup/music.wav")} durationInFrames={TOTAL} />
  </AbsoluteFill>
);
