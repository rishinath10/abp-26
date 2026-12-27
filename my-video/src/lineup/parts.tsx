import { Easing, Img, interpolate, random, staticFile, useCurrentFrame, type EasingFunction } from "remotion";
import { anton } from "../fonts";

export const ip = (frame: number, input: number[], output: number[], easing?: EasingFunction) =>
  interpolate(frame, input, output, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });
export const springy = Easing.bezier(0.34, 1.56, 0.64, 1); // overshoots a little, then settles
export const smooth = Easing.bezier(0.16, 1, 0.3, 1);

// New background colour bursting out as a circle from (x, y) over the previous colour.
export const ColourBurst = ({ from, to, x = 1320, y = 540, dur = 10 }: { from: string; to: string; x?: number; y?: number; dur?: number }) => {
  const frame = useCurrentFrame();
  const r = ip(frame, [0, dur], [0, 2300], Easing.in(Easing.quad));
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: from }} />
      <div style={{ position: "absolute", inset: 0, background: to, clipPath: `circle(${r}px at ${x}px ${y}px)` }} />
    </>
  );
};

// Giant word scrolling slowly behind the product.
export const BigWord = ({ text, color, top = 250, opacity = 0.16 }: { text: string; color: string; top?: number; opacity?: number }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, top, whiteSpace: "nowrap", fontFamily: anton, fontSize: 560, lineHeight: 1, color, opacity, translate: `${80 - frame * 6}px 0px` }}>
      {`${text} ${text} ${text}`}
    </div>
  );
};

// Soft bubbles rising, for a fresh fizzy feel.
export const Bubbles = ({ seed, color = "white", count = 14 }: { seed: string; color?: string; count?: number }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const r = 10 + random(`${seed}r${i}`) * 34;
        const x = random(`${seed}x${i}`) * 1920;
        const speed = 3 + random(`${seed}s${i}`) * 5;
        const y = 1120 - ((random(`${seed}y${i}`) * 1300 + frame * speed) % 1300);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: "50%", border: `3px solid ${color}`, opacity: 0.35 }} />;
      })}
    </>
  );
};

// A can with a soft floor shadow.
export const Can = ({ src, height, style }: { src: string; height: number; style?: React.CSSProperties }) => (
  <div style={{ position: "relative", height, display: "flex", justifyContent: "center", ...style }}>
    <div style={{ position: "absolute", bottom: -height * 0.03, width: height * 0.42, height: height * 0.07, borderRadius: "50%", background: "rgba(0,0,0,0.35)", filter: `blur(${height * 0.025}px)` }} />
    <Img src={staticFile(`lineup/${src}`)} style={{ position: "relative", height, filter: "drop-shadow(0 18px 28px rgba(0,0,0,0.28))" }} />
  </div>
);
