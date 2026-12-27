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
import { anton, outfit } from "../fonts";

// End card: the four cans line up under "SPOTI BOOST. JOM!", with Halal and the website.
const EndCardInner = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <Center top={140}>
        <Img
          name="Logo"
          src={staticFile("spoti-boost.webp")}
          style={{
            width: 300,
            scale: interpolate(frame, [0, 0.5 * fps], [0.5, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 12 }),
              output: "perceptual-scale",
            }),
          }}
        />
      </Center>
      <Center top={470}>
        <Interactive.Div
          name="Slogan"
          style={{
            fontFamily: anton,
            fontSize: 170,
            color: "#ffcf1a",
            textShadow: "0 10px 30px rgba(0,0,0,0.5)",
            scale: interpolate(frame, [0.3 * fps, 0.7 * fps], [2, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
              output: "perceptual-scale",
            }),
            opacity: interpolate(frame, [0.3 * fps, 0.45 * fps], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          JOM!
        </Interactive.Div>
      </Center>
      <Center top={800}>
        <div style={{ display: "flex", gap: 10 }}>
          <Img
            name="Isotonic can"
            src={staticFile("spoti-isotonic.webp")}
            style={{
              height: 460,
              translate: interpolate(
                frame,
                [0, 0.5 * fps],
                ["0px 900px", "0px 0px"],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.spring({ damping: 14 }),
                },
              ),
            }}
          />
          <Img
            name="Mint Lemon can"
            src={staticFile("spoti-mint-lemon.webp")}
            style={{
              height: 460,
              translate: interpolate(
                frame,
                [0.1 * fps, 0.6 * fps],
                ["0px 900px", "0px 0px"],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.spring({ damping: 14 }),
                },
              ),
            }}
          />
          <Img
            name="Vitamin C Orange can"
            src={staticFile("spoti-vitamin-c-orange.webp")}
            style={{
              height: 460,
              translate: interpolate(
                frame,
                [0.2 * fps, 0.7 * fps],
                ["0px 900px", "0px 0px"],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.spring({ damping: 14 }),
                },
              ),
            }}
          />
          <Img
            name="Vitamin C Lemon can"
            src={staticFile("spoti-vitamin-c-lemon.webp")}
            style={{
              height: 460,
              translate: interpolate(
                frame,
                [0.3 * fps, 0.8 * fps],
                ["0px 900px", "0px 0px"],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.spring({ damping: 14 }),
                },
              ),
            }}
          />
        </div>
      </Center>
      <Center bottom={250}>
        <Interactive.Div
          name="Badges"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
            fontFamily: outfit,
            fontWeight: 800,
            fontSize: 44,
            letterSpacing: 4,
            color: "white",
            opacity: interpolate(frame, [0.9 * fps, 1.2 * fps], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <Img
            src={staticFile("halal-malaysia.webp")}
            style={{
              height: 100,
              background: "white",
              borderRadius: "50%",
              padding: 8,
            }}
          />
          HALAL · MADE IN MALAYSIA
        </Interactive.Div>
      </Center>
      <Center bottom={130}>
        <Interactive.Div
          name="Website"
          style={{
            padding: "12px 40px",
            borderRadius: 999,
            background: "#ffcf1a",
            color: "#0b2a5b",
            fontFamily: outfit,
            fontWeight: 800,
            fontSize: 48,
            opacity: interpolate(frame, [1.1 * fps, 1.4 * fps], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          bigpower.asia
        </Interactive.Div>
      </Center>
    </>
  );
};

export const EndCard = Interactive.create({
  Component: EndCardInner,
  layout: "absolute-fill",
  schema: { ...Interactive.backgroundSchema },
});
