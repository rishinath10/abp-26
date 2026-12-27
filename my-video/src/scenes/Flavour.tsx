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

type Props = {
  readonly title: string;
  readonly subtitle: string;
  readonly image: string;
  readonly accent: string;
  readonly fromLeft: boolean;
};

// One flavour: the can whips in from the side, its name and a tag line follow.
const FlavourInner = ({ title, subtitle, image, accent, fromLeft }: Props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <div
        style={{
          position: "absolute",
          width: 1000,
          height: 1000,
          borderRadius: "50%",
          top: 640,
          background: `radial-gradient(circle, ${accent} 0%, transparent 65%)`,
          opacity: 0.55,
          scale: interpolate(frame, [0, 0.5 * fps], [0.4, 1.1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
            output: "perceptual-scale",
          }),
        }}
      />
      <Center top={170}>
        <Interactive.Div
          name="Flavour name"
          style={{
            width: 920,
            textAlign: "center",
            fontFamily: anton,
            fontSize: 180,
            lineHeight: 0.95,
            color: accent,
            whiteSpace: "pre-line",
            textShadow: "0 10px 30px rgba(0,0,0,0.5)",
            translate: interpolate(
              frame,
              [0.05 * fps, 0.45 * fps],
              [fromLeft ? "-900px 0px" : "900px 0px", "0px 0px"],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              },
            ),
          }}
        >
          {title}
        </Interactive.Div>
      </Center>
      <Center top={640}>
        <Img
          name="Can"
          src={staticFile(image)}
          style={{
            height: 980,
            filter: "drop-shadow(0 40px 60px rgba(0,0,0,0.55))",
            translate: interpolate(
              frame,
              [0, 0.5 * fps],
              [fromLeft ? "-1100px 0px" : "1100px 0px", "0px 0px"],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              },
            ),
            rotate: interpolate(
              frame,
              [0, 0.6 * fps, 1.5 * fps],
              [
                fromLeft ? "-25deg" : "25deg",
                "0deg",
                fromLeft ? "3deg" : "-3deg",
              ],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              },
            ),
          }}
        />
      </Center>
      <Center bottom={130}>
        <Interactive.Div
          name="Tag line"
          style={{
            padding: "16px 40px",
            borderRadius: 999,
            background: "rgba(0,0,0,0.4)",
            border: "2px solid rgba(255,255,255,0.35)",
            fontFamily: outfit,
            fontWeight: 800,
            fontSize: 46,
            letterSpacing: 10,
            color: "white",
            opacity: interpolate(frame, [0.3 * fps, 0.5 * fps], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          {subtitle}
        </Interactive.Div>
      </Center>
    </>
  );
};

export const Flavour = Interactive.create({
  Component: FlavourInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    title: { type: "string", default: "FLAVOUR", description: "Flavour name" },
    subtitle: { type: "string", default: "", description: "Tag line" },
    image: {
      type: "string",
      default: "spoti-isotonic.webp",
      description: "Can image in public/",
    },
    accent: { type: "color", default: "#2f7bff", description: "Accent colour" },
    fromLeft: {
      type: "boolean",
      default: true,
      description: "Enter from the left",
    },
  },
});
