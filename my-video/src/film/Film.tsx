import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { Chapter, End, EnergyDuo, Factory, Opening, Portfolio, Quality, Reach } from "./scenes";
import { C } from "./ui";

// Asia Big Power brand film, 48.4 s. The music is 120 BPM with its first beat at 0.4 s,
// so every transition is centred on a bar line (frame 12 + 60n). Transitions are 16 frames.
const T = linearTiming({ durationInFrames: 16 });

export const Film = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    <TransitionSeries>
      <TransitionSeries.Sequence name="Opening" durationInFrames={140}>
        <Opening name="Opening" style={{ background: C.navy }} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={T} />
      <TransitionSeries.Sequence name="Factory" durationInFrames={196}>
        <Factory name="Factory" style={{ background: C.paper }} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={T} />
      <TransitionSeries.Sequence name="Portfolio" durationInFrames={136}>
        <Portfolio name="Portfolio" style={{ background: C.paper }} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={T} />
      <TransitionSeries.Sequence name="Big Power" durationInFrames={196}>
        <Chapter
          name="Big Power"
          scene="scene-big-power.webp"
          product="hero-splash-big-power.webp"
          productHeight={860}
          eyebrow="ENERGY"
          title="Big Power"
          body="Our flagship energy drink, with Taurine, Inositol and Vitamin B Complex."
          dark={false}
          accent={C.gold}
          chips={["Original", "Coffee", "Tongkat Ali"]}
        />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={T} />
      <TransitionSeries.Sequence name="Tiger Power and All Wiins" durationInFrames={136}>
        <EnergyDuo name="Tiger Power and All Wiins" />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={T} />
      <TransitionSeries.Sequence name="Big Bee" durationInFrames={136}>
        <Chapter
          name="Big Bee"
          scene="scene-big-bee.webp"
          product="hero-splash-big-bee.webp"
          productHeight={840}
          eyebrow="HONEY DRINKS"
          title="Big Bee"
          body="Six refreshing honey drinks, from sparkling honey to bird's nest."
          dark
          accent={C.gold}
          cans={["big-bee-honey", "big-bee-pineapple", "big-bee-aloe-vera", "big-bee-grass-jelly", "big-bee-birds-nest", "big-bee-honey-lemon-tea"]}
        />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={T} />
      <TransitionSeries.Sequence name="Spoti Boost" durationInFrames={196}>
        <Chapter
          name="Spoti Boost"
          scene="scene-spoti-boost.webp"
          product="hero-splash-spoti-orange.webp"
          productHeight={840}
          eyebrow="ISOTONIC & VITAMIN"
          title="Spoti Boost"
          body="Isotonic hydration and Vitamin C drinks for active days."
          dark
          accent="#1f6fe8"
          cans={["spoti-isotonic", "spoti-mint-lemon", "spoti-vitamin-c-orange", "spoti-vitamin-c-lemon"]}
        />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={T} />
      <TransitionSeries.Sequence name="Quality" durationInFrames={136}>
        <Quality name="Quality" style={{ background: C.paper }} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={T} />
      <TransitionSeries.Sequence name="Reach" durationInFrames={136}>
        <Reach name="Reach" style={{ background: C.navy }} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={T} />
      <TransitionSeries.Sequence name="End card" durationInFrames={188}>
        <End name="End card" style={{ background: C.paper }} />
      </TransitionSeries.Sequence>
    </TransitionSeries>
    <Audio
      name="Music"
      src={staticFile("film/music-inspiring-corporate.mp3")}
      durationInFrames={1452}
      volume={(f) => interpolate(f, [0, 6, 1392, 1452], [0, 0.85, 0.85, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
    />
  </AbsoluteFill>
);
