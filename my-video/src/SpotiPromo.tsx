import { Audio } from "@remotion/media";
import { staticFile, Track, useVideoConfig } from "remotion";
import { EndCard } from "./scenes/EndCard";
import { Flavour } from "./scenes/Flavour";
import { Intro } from "./scenes/Intro";

// 12-second vertical promo: intro, the four flavours on the beat, end card.
export const SpotiPromo = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Track name="Scenes">
        <Intro
          name="Intro"
          durationInFrames={2.5 * fps}
          style={{
            background:
              "radial-gradient(circle at 50% 45%, #1d4ed8 0%, #071a4a 60%, #02040c 100%)",
            justifyContent: "flex-start",
            alignItems: "center",
          }}
        />
        <Flavour
          name="Isotonic"
          from={2.5 * fps}
          durationInFrames={1.5 * fps}
          title="ISOTONIC"
          subtitle="ELECTROLYTE DRINK"
          image="spoti-isotonic.webp"
          accent="#5b9bff"
          fromLeft
          style={{
            background:
              "radial-gradient(circle at 50% 60%, #0b2d7a 0%, #02040c 85%)",
            justifyContent: "flex-start",
            alignItems: "center",
          }}
        />
        <Flavour
          name="Mint Lemon"
          from={4 * fps}
          durationInFrames={1.5 * fps}
          title={"MINT\nLEMON"}
          subtitle="SPARKLING ISOTONIC"
          image="spoti-mint-lemon.webp"
          accent="#3ef07f"
          fromLeft={false}
          style={{
            background:
              "radial-gradient(circle at 50% 60%, #06401b 0%, #02040c 85%)",
            justifyContent: "flex-start",
            alignItems: "center",
          }}
        />
        <Flavour
          name="Vitamin C Orange"
          from={5.5 * fps}
          durationInFrames={1.5 * fps}
          title={"VITAMIN C\nORANGE"}
          subtitle="VITAMIN 1000MG"
          image="spoti-vitamin-c-orange.webp"
          accent="#ff9d1f"
          fromLeft
          style={{
            background:
              "radial-gradient(circle at 50% 60%, #5a2200 0%, #02040c 85%)",
            justifyContent: "flex-start",
            alignItems: "center",
          }}
        />
        <Flavour
          name="Vitamin C Lemon"
          from={7 * fps}
          durationInFrames={1.5 * fps}
          title={"VITAMIN C\nLEMON"}
          subtitle="VITAMIN 1000MG"
          image="spoti-vitamin-c-lemon.webp"
          accent="#d4ff4a"
          fromLeft={false}
          style={{
            background:
              "radial-gradient(circle at 50% 60%, #344500 0%, #02040c 85%)",
            justifyContent: "flex-start",
            alignItems: "center",
          }}
        />
        <EndCard
          name="End card"
          from={8.5 * fps}
          durationInFrames={3.5 * fps}
          style={{
            background:
              "radial-gradient(circle at 50% 55%, #1d3f8f 0%, #050b24 70%)",
            justifyContent: "flex-start",
            alignItems: "center",
          }}
        />
      </Track>
      <Audio
        name="Music"
        src={staticFile("music.wav")}
        durationInFrames={12 * fps}
      />
    </>
  );
};
