import { Audio, Video } from "@remotion/media";
import { AbsoluteFill, Easing, Img, Sequence, useCurrentFrame } from "remotion";
import { anton, beat, Can, Claws, CY, DROP, Flash, Grain, H, img, ip, K, outfit, shake, Slam, Sparks, SpeedLines, W } from "./kit";

// Tiger Power: 15 s TikTok ad. Action footage from Mixkit (free licence), cut on the beat of a
// 130 BPM CC0 track whose drop lands on frame 60. 450 frames at 30 fps.
const BURST = beat(12); // can bursts through the claws
const HERO = beat(16);
const SIZES = beat(20);
const END = beat(24);

// Action cuts after the drop: [clip, start frame]. Each runs until the next one starts.
const CUTS: [string, number][] = [
  ["punch", DROP],
  ["wheelie", beat(3)],
  ["dunk", beat(5)],
  ["spar", beat(7)],
  ["kick", beat(8)],
  ["rider", beat(9)],
  ["bag", beat(10)],
  ["pads", beat(11)],
];
const CLAW_CUTS = new Set(["wheelie", "spar", "rider", "pads"]);

// Full-frame footage with a subtle push-in and a hit of shake on the cut.
const Shot = ({ clip, rate = 1, hit = 22 }: { clip: string; rate?: number; hit?: number }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: K.black }}>
      <AbsoluteFill style={{ transform: `${shake(f, [0], hit)} scale(${ip(f, [0, 45], [1.12, 1.04], Easing.out(Easing.quad))})` }}>
        <Video src={img(`clips/${clip}.mp4`)} muted playbackRate={rate} style={{ width: W, height: H, objectFit: "cover" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Two-line caption over footage, with a dark scrim behind it for legibility.
const Caption = ({ lines, at, color = K.white, size = 170, y = CY }: { lines: string; at: number; color?: string; size?: number; y?: number }) => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: y - 420, height: 840, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 65%)" }} />
    <AbsoluteFill style={{ filter: "drop-shadow(0 10px 30px rgba(0,0,0,0.6))" }}>
      <Slam text={lines} at={at} size={size} color={color} rotate={-3} y={y} />
    </AbsoluteFill>
  </>
);

const Hook = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Shot clip="hook" hit={0} />
      <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${ip(f, [0, 12], [1, 0.25])})` }} />
      <Caption lines={"THE GRIND\nNEVER STOPS."} at={10} y={1180} />
      <Claws at={52} color={K.yellow} glow={K.amber} width={30} dur={7} />
    </AbsoluteFill>
  );
};

const Montage = () => (
  <>
    {CUTS.map(([clip, start], i) => {
      const end = i + 1 < CUTS.length ? CUTS[i + 1][1] : BURST;
      return (
        <Sequence key={clip} name={clip} from={start - DROP} durationInFrames={end - start}>
          <Shot clip={clip} rate={clip === "punch" ? 0.75 : 1} hit={clip === "punch" ? 40 : 22} />
          {clip === "punch" ? <Caption lines={"NEITHER\nDO YOU."} at={0} color={K.yellow} /> : null}
          {CLAW_CUTS.has(clip) ? <ClawFlash /> : null}
          <Flash at={0} len={4} max={clip === "punch" ? 0.95 : 0.35} />
        </Sequence>
      );
    })}
  </>
);

// Claw marks that rip across a cut and fade within a few frames.
const ClawFlash = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: ip(f, [5, 11], [1, 0]) }}>
      <Claws at={-3} color={K.yellow} glow={K.amber} width={26} dur={4} />
    </AbsoluteFill>
  );
};

// The can bursts out of the claw marks.
const Burst = () => {
  const f = useCurrentFrame();
  const s = ip(f, [0, 10], [0.4, 1], Easing.out(Easing.back(1.6)));
  return (
    <AbsoluteFill style={{ background: K.deep, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 50%, rgba(11,122,58,0.95) 0%, rgba(4,20,11,0) 60%)" }} />
      <SpeedLines at={0} color={K.yellow} opacity={0.35} count={60} />
      <AbsoluteFill style={{ transform: shake(f, [0], 30) }}>
        <Claws at={-6} color="rgba(255,212,0,0.22)" width={70} />
        <Sparks at={0} x={W / 2} y={CY} color={K.yellow} count={90} speed={44} />
        <Can src="hero-splash-tiger.webp" h={860} x={W / 2} y={CY + 170} style={{ transform: `translate(-50%, -50%) scale(${s}) rotate(${ip(f, [0, 20], [-10, 0])}deg)` }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ filter: "drop-shadow(0 10px 30px rgba(0,0,0,0.7))" }}>
        <Slam text={"FUEL THE\nFIGHT."} at={12} size={170} color={K.white} y={300} rotate={-3} />
      </AbsoluteFill>
      <Flash at={0} len={6} max={1} />
    </AbsoluteFill>
  );
};

// Hero: the splash can lands on the arena stage.
const Hero = () => {
  const f = useCurrentFrame();
  const land = 4;
  const y = ip(f, [0, land], [-700, CY + 60], Easing.in(Easing.quad));
  return (
    <AbsoluteFill style={{ background: K.black, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: shake(f, [land], 34) }}>
        <Img src={img("scene-tiger-power.webp")} style={{ position: "absolute", height: H, left: "50%", top: 0, transform: `translateX(-50%) scale(${ip(f, [0, 60], [1.15, 1.05], Easing.linear)})` }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, transparent 30%, transparent 70%, rgba(0,0,0,0.6) 100%)" }} />
        {[0, 1].map((i) => (
          <div key={i} style={{ position: "absolute", left: W / 2, top: CY + 380, width: 900, height: 200, borderRadius: "50%", border: `8px solid ${K.yellow}`, transform: `translate(-50%, -50%) scale(${ip(f, [land + i * 4, land + 22 + i * 4], [0.2, 1.6])})`, opacity: ip(f, [land + i * 4, land + 22 + i * 4], [0.9, 0]) }} />
        ))}
        <Sparks at={land} x={W / 2} y={CY + 380} color={K.yellow} count={80} />
        <Can src="hero-splash-tiger.webp" h={980} x={W / 2} y={y} />
      </AbsoluteFill>
      <Slam text="TIGER POWER" at={land + 6} size={170} color={K.yellow} y={250} rotate={-2} stroke="4px #000" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1440, textAlign: "center", fontFamily: outfit, fontWeight: 800, fontSize: 70, letterSpacing: 14, color: K.white, opacity: ip(f, [land + 16, land + 24], [0, 1]), transform: `translateY(${ip(f, [land + 16, land + 28], [30, 0])}px)` }}>
        ENERGY FOR ALL
      </div>
      <Flash at={land} len={6} max={0.9} />
    </AbsoluteFill>
  );
};

// Both can sizes: 250 ml and 315 ml.
const Sizes = () => {
  const f = useCurrentFrame();
  const side = (src: string, label: string, dir: number, h: number, delay: number) => {
    const x = ip(f, [delay, delay + 8], [W / 2 + dir * 900, W / 2 + (dir < 0 ? -245 : 230)], Easing.out(Easing.back(1.4)));
    return (
      <>
        <Can src={src} h={h} x={x} y={CY - 20} style={{ transform: `translate(-50%, -50%) rotate(${dir * 4}deg)` }} />
        <div style={{ position: "absolute", left: x, top: CY + 400, transform: "translateX(-50%)", fontFamily: anton, fontSize: 120, color: K.yellow, opacity: ip(f, [delay + 6, delay + 10], [0, 1]) }}>{label}</div>
      </>
    );
  };
  return (
    <AbsoluteFill style={{ background: K.green, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 45%, rgba(255,212,0,0.35) 0%, transparent 60%)" }} />
      <SpeedLines at={0} color="rgba(255,255,255,0.5)" opacity={0.25} />
      {side("tiger-power-250.webp", "250ML", -1, 560, 0)}
      {side("tiger-power-315.webp", "315ML", 1, 700, 4)}
      <Flash at={0} max={0.5} />
    </AbsoluteFill>
  );
};

const EndCard = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: K.yellow, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: shake(f, [0], 24) }}>
        <Claws at={-20} color="rgba(0,0,0,0.12)" width={60} />
        <div style={{ position: "absolute", left: W / 2, top: 500, transform: `translate(-50%, -50%) scale(${ip(f, [0, 6], [2.2, 1], Easing.out(Easing.back(1.8)))})`, width: 360, height: 360, borderRadius: "50%", background: K.white, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 24px 60px rgba(0,0,0,0.25)" }}>
          <Img src={img("logo-tiger-power.webp")} style={{ height: 270 }} />
        </div>
        <Slam text={"UNLEASH\nYOUR TIGER."} at={4} size={170} color={K.black} y={920} rotate={-3} />
        <div style={{ position: "absolute", left: W / 2, top: 1170, transform: `translateX(-50%) translateY(${ip(f, [12, 22], [30, 0])}px)`, opacity: ip(f, [12, 18], [0, 1]), padding: "22px 54px", borderRadius: 999, background: K.black, color: K.yellow, fontFamily: outfit, fontWeight: 800, fontSize: 56, letterSpacing: 2, whiteSpace: "nowrap" }}>
          bigpower.asia
        </div>
        <div style={{ position: "absolute", left: W / 2, top: 1330, transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 22, opacity: ip(f, [18, 26], [0, 1]), fontFamily: outfit, fontWeight: 800, fontSize: 40, color: K.black, whiteSpace: "nowrap" }}>
          <Img src={img("halal-malaysia.webp")} style={{ height: 130, borderRadius: "50%", background: "#fff" }} />
          HALAL · PROUDLY MALAYSIAN
        </div>
      </AbsoluteFill>
      <Flash at={0} max={0.7} />
    </AbsoluteFill>
  );
};

export const TigerPromo = () => (
  <AbsoluteFill style={{ background: K.black }}>
    <Sequence name="Hook" durationInFrames={DROP}>
      <Hook />
    </Sequence>
    <Sequence name="Action montage" from={DROP} durationInFrames={BURST - DROP}>
      <Montage />
    </Sequence>
    <Sequence name="Can burst" from={BURST} durationInFrames={HERO - 4 - BURST}>
      <Burst />
    </Sequence>
    <Sequence name="Hero" from={HERO - 4} durationInFrames={SIZES - HERO + 4}>
      <Hero />
    </Sequence>
    <Sequence name="Sizes" from={SIZES} durationInFrames={END - SIZES}>
      <Sizes />
    </Sequence>
    <Sequence name="End card" from={END} durationInFrames={450 - END}>
      <EndCard />
    </Sequence>
    <Grain opacity={0.1} />

    <Audio
      name="Music"
      src={img("music.wav")}
      volume={(f) => {
        const preDrop = f >= 44 && f < DROP ? ip(f, [44, 48, 58, DROP], [1, 0.4, 0.4, 1], (x) => x) : 1;
        return preDrop * ip(f, [0, 3, 436, 450], [0, 0.75, 0.75, 0], (x) => x);
      }}
    />
    <Sequence name="Whoosh (claws)" from={47} layout="none">
      <Audio src={img("whoosh.wav")} volume={0.5} />
    </Sequence>
    <Sequence name="Whoosh (burst)" from={BURST - 10} layout="none">
      <Audio src={img("whoosh.wav")} volume={0.25} />
    </Sequence>
    <Sequence name="Whoosh (slam)" from={HERO - 12} layout="none">
      <Audio src={img("whoosh.wav")} volume={0.25} />
    </Sequence>
  </AbsoluteFill>
);
