import {
  Easing,
  Img,
  interpolate,
  Interactive,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Center } from "../layout";
import { anton } from "../fonts";

// Opening: the Spoti Boost logo pops in, then "THIRSTY?" slams down.
const IntroInner = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <Center top={420}>
        <Img
          name="Spoti Boost logo"
          src={staticFile("spoti-boost.webp")}
          style={{
            width: 520,
            scale: interpolate(frame, [0, 0.6 * fps], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 12 }),
              output: "perceptual-scale",
            }),
            rotate: interpolate(frame, [0, 0.6 * fps], ["-12deg", "0deg"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 12 }),
            }),
          }}
        />
      </Center>
      <Center top={1080}>
        <Interactive.Div
          name="Headline"
          style={{
            fontFamily: anton,
            fontSize: 230,
            color: "white",
            letterSpacing: 4,
            textShadow: "0 12px 40px rgba(0,0,0,0.45)",
            opacity: interpolate(frame, [0.7 * fps, 0.85 * fps], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            scale: interpolate(frame, [0.7 * fps, 1.1 * fps], [2.2, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
              output: "perceptual-scale",
            }),
          }}
        >
          THIRSTY?
        </Interactive.Div>
      </Center>
    </>
  );
};

export const Intro = Interactive.create({
  Component: IntroInner,
  layout: "absolute-fill",
  schema: { ...Interactive.backgroundSchema },
});
