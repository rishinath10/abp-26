import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, random, Sequence, useCurrentFrame } from "remotion";
import { beat, BEAT, Can, Claws, CY, DROP, Flash, Grain, H, img, ip, K, outfit, anton, shake, Slam, Sparks, SpeedLines, W } from "./kit";

// Tiger Power: 15 s TikTok promo, motion graphics only. 450 frames at 30 fps.
const CRACK = beat(12.5); // can opens (music ducks)
const SLAM = beat(16); // hero can lands on the bar
const SIZES = beat(20);
const END = beat(24);

// 0-2 s: hook on black, then claws rip the frame on the drop.
const Hook = () => {
  const f = useCurrentFrame();
  const flicker = f > 8 ? (random(`fl${Math.floor(f / 2)}`) > 0.15 ? 1 : 0.3) : 0;
  return (
    <AbsoluteFill style={{ background: K.black }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: -300, height: 900, background: `radial-gradient(ellipse at 50% 100%, rgba(11,122,58,${ip(f, [0, 55], [0.05, 0.5])}) 0%, transparent 65%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: CY, transform: `translateY(-50%) translateX(${f > 42 ? Math.sin(f * 9) * 10 : 0}px) scale(${ip(f, [8, 58], [1, 1.25], Easing.linear)})`, textAlign: "center", fontFamily: anton, fontSize: 190, color: K.white, letterSpacing: 10, opacity: flicker }}>
        TIRED?
      </div>
      <Claws at={51} color={K.yellow} glow={K.amber} width={30} dur={7} />
    </AbsoluteFill>
  );
};

const Card = ({ bg, children, hit }: { bg: string; children: React.ReactNode; hit: number }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: shake(f, [0], 30) }}>{children}</AbsoluteFill>
      <Flash at={0} max={hit} />
    </AbsoluteFill>
  );
};

// Horizontal streaks for the "FASTER" card.
const Streaks = ({ color }: { color: string }) => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {new Array(22).fill(0).map((_, i) => {
        const y = 300 + random(`y${i}`) * 1200;
        const len = 200 + random(`L${i}`) * 500;
        const x = ((random(`x${i}`) * 2000 - f * (60 + random(`v${i}`) * 80)) % 2000 + 2000) % 2000 - 500;
        return <rect key={i} x={x} y={y} width={len} height={6 + random(`h${i}`) * 16} rx={8} fill={color} opacity={0.55} />;
      })}
    </svg>
  );
};

const Montage = () => {
  const b = (k: number) => Math.round(k * BEAT); // relative to the drop
  return (
    <>
      <Sequence name="WAKE UP" from={0} durationInFrames={b(2)} layout="none">
        <Card bg={K.yellow} hit={1}>
          <SpeedLines at={0} color={K.black} opacity={0.18} />
          <Claws at={-10} color="rgba(0,0,0,0.13)" width={46} />
          <Slam text={"WAKE\nUP."} at={0} size={330} color={K.black} />
        </Card>
      </Sequence>
      <Sequence name="PUSH" from={b(2)} durationInFrames={b(3) - b(2)} layout="none">
        <Card bg={K.black} hit={0.5}>
          <SpeedLines at={0} color={K.yellow} opacity={0.25} />
          <Slam text="PUSH." at={0} size={380} color={K.yellow} rotate={-6} />
        </Card>
      </Sequence>
      <Sequence name="HARDER" from={b(3)} durationInFrames={b(4) - b(3)} layout="none">
        <Card bg={K.red} hit={0.5}>
          <Slam text="HARDER." at={0} size={300} color={K.white} rotate={4} />
        </Card>
      </Sequence>
      <Sequence name="Can fly-by" from={b(4)} durationInFrames={b(6) - b(4)} layout="none">
        <CanFly />
      </Sequence>
      <Sequence name="FASTER" from={b(6)} durationInFrames={b(8) - b(6)} layout="none">
        <Card bg={K.black} hit={0.6}>
          <Streaks color={K.yellow} />
          <Slam text="FASTER." at={0} size={320} color={K.yellow} rotate={-5} />
        </Card>
      </Sequence>
      <Sequence name="Logo stamp" from={b(8)} durationInFrames={b(10) - b(8)} layout="none">
        <LogoStamp />
      </Sequence>
      <Sequence name="NO" from={b(10)} durationInFrames={b(11) - b(10)} layout="none">
        <Card bg={K.white} hit={0}>
          <Slam text="NO" at={0} size={560} color={K.black} rotate={0} />
        </Card>
      </Sequence>
      <Sequence name="LIMITS" from={b(11)} durationInFrames={beat(12) - DROP - b(11)} layout="none">
        <Card bg={K.black} hit={0.7}>
          <SpeedLines at={0} color={K.white} opacity={0.2} />
          <Slam text="LIMITS." at={0} size={300} color={K.white} rotate={-3} />
        </Card>
      </Sequence>
    </>
  );
};

// The splash can rockets toward the camera through speed lines, behind the word.
const CanFly = () => {
  const f = useCurrentFrame();
  const s = ip(f, [0, 26], [0.35, 1.25], Easing.in(Easing.quad));
  return (
    <Card bg={K.green} hit={0.6}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 45%, rgba(255,212,0,0.45) 0%, transparent 60%)" }} />
      <SpeedLines at={0} color={K.yellow} opacity={0.45} count={60} />
      <div style={{ position: "absolute", left: 0, right: 0, top: CY, transform: "translateY(-50%)", textAlign: "center", fontFamily: anton, fontSize: 420, color: "rgba(255,255,255,0.14)", letterSpacing: 4 }}>POWER</div>
      <Can src="hero-splash-tiger.webp" h={900} x={W / 2} y={CY} style={{ transform: `translate(-50%, -50%) scale(${s}) rotate(${ip(f, [0, 26], [-14, 6])}deg)` }} />
    </Card>
  );
};

const LogoStamp = () => {
  const f = useCurrentFrame();
  const s = ip(f, [0, 6], [3, 1], Easing.out(Easing.back(2)));
  return (
    <Card bg={K.yellow} hit={0.8}>
      <Claws at={0} color="rgba(0,0,0,0.16)" width={56} dur={5} />
      <div style={{ position: "absolute", left: W / 2, top: CY, width: 560, height: 560, borderRadius: "50%", background: K.white, transform: `translate(-50%, -50%) scale(${s})`, boxShadow: "0 30px 80px rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Img src={img("logo-tiger-power.webp")} style={{ height: 420 }} />
      </div>
    </Card>
  );
};

// The can, close up in the dark; it cracks open and fizz erupts. Music ducks here.
const Crack = () => {
  const f = useCurrentFrame();
  const t = CRACK - beat(12); // crack frame within this scene
  const s = ip(f, [0, 60], [1.05, 1.22], Easing.linear);
  return (
    <AbsoluteFill style={{ background: K.deep, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 42%, rgba(11,122,58,0.9) 0%, rgba(4,20,11,0) 55%)`, opacity: ip(f, [0, 20], [0.3, 1]) }} />
      <AbsoluteFill style={{ transform: `${shake(f, [t], 16)} scale(${s})` }}>
        <Can src="tiger-power-325.webp" h={900} x={W / 2} y={CY + 120} style={{ opacity: ip(f, [0, 6], [0, 1]), transform: `translate(-50%, -50%) translateY(${ip(f, [t, t + 3, t + 10], [0, 24, 0])}px)` }} />
        <div style={{ position: "absolute", left: W / 2, top: CY - 300, width: 420, height: 420, transform: `translate(-50%, -50%) scale(${ip(f, [t, t + 10], [0.2, 1.4])})`, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 65%)", opacity: f >= t ? ip(f, [t, t + 16], [1, 0]) : 0 }} />
        {/* pressure ring + fizz from the tab */}
        {f >= t ? (
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            <circle cx={W / 2} cy={CY - 300} r={ip(f, [t, t + 14], [10, 520])} fill="none" stroke="#fff" strokeWidth={ip(f, [t, t + 14], [26, 0])} opacity={0.9} />
            {new Array(140).fill(0).map((_, i) => {
              const d = f - t - random(`bd${i}`) * 12;
              if (d < 0) return null;
              const x = W / 2 + (random(`bx${i}`) - 0.5) * (60 + d * 24);
              const y = CY - 300 - d * (14 + random(`by${i}`) * 22);
              return <circle key={i} cx={x} cy={y} r={4 + random(`br${i}`) * 18} fill={i % 3 ? "none" : "rgba(255,255,255,0.35)"} stroke="rgba(255,255,255,0.9)" strokeWidth={3} opacity={ip(d, [0, 30], [1, 0])} />;
            })}
          </svg>
        ) : null}
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: outfit, fontWeight: 800, fontSize: 80, letterSpacing: 18, color: K.yellow, opacity: ip(f, [t + 4, t + 12], [0, 1]) }}>
        UNLEASH IT
      </div>
      <Flash at={t} len={4} max={0.35} />
    </AbsoluteFill>
  );
};

// Hero: the splash can slams onto the arena stage.
const Hero = () => {
  const f = useCurrentFrame();
  const land = 4;
  const y = ip(f, [0, land], [-700, CY + 60], Easing.in(Easing.quad));
  return (
    <AbsoluteFill style={{ background: K.black, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: shake(f, [land], 34) }}>
        <Img src={img("scene-tiger-power.webp")} style={{ position: "absolute", height: H, left: "50%", top: 0, transform: `translateX(-50%) scale(${ip(f, [0, 110], [1.15, 1.05], Easing.linear)})` }} />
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

// Both can sizes.
const Sizes = () => {
  const f = useCurrentFrame();
  const side = (src: string, label: string, dir: number, h: number, delay: number) => {
    const x = ip(f, [delay, delay + 8], [W / 2 + dir * 900, W / 2 + (dir < 0 ? -245 : 230)], Easing.out(Easing.back(1.4)));
    return (
      <>
        <Can src={src} h={h} x={x} y={CY - 20} style={{ transform: `translate(-50%, -50%) rotate(${dir * 4}deg)` }} />
        <div style={{ position: "absolute", left: x, top: CY + 400, transform: "translateX(-50%)", fontFamily: anton, fontSize: 110, color: K.yellow, opacity: ip(f, [delay + 6, delay + 10], [0, 1]) }}>{label}</div>
      </>
    );
  };
  return (
    <AbsoluteFill style={{ background: K.green, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 45%, rgba(255,212,0,0.35) 0%, transparent 60%)" }} />
      <SpeedLines at={0} color="rgba(255,255,255,0.5)" opacity={0.25} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", fontFamily: anton, fontSize: 130, color: K.white, letterSpacing: 2, opacity: ip(f, [0, 4], [0, 1]) }}>PICK YOUR POWER</div>
      {side("tiger-power-250.webp", "250ML", -1, 560, 0)}
      {side("tiger-power-325.webp", "325ML", 1, 700, 4)}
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
        <div style={{ position: "absolute", left: W / 2, top: 560, transform: `translate(-50%, -50%) scale(${ip(f, [0, 6], [2.2, 1], Easing.out(Easing.back(1.8)))})`, width: 380, height: 380, borderRadius: "50%", background: K.white, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 24px 60px rgba(0,0,0,0.25)" }}>
          <Img src={img("logo-tiger-power.webp")} style={{ height: 290 }} />
        </div>
        <Slam text="GRAB YOURS." at={4} size={190} color={K.black} y={940} rotate={-3} />
        <div style={{ position: "absolute", left: W / 2, top: 1150, transform: `translateX(-50%) translateY(${ip(f, [12, 22], [30, 0])}px)`, opacity: ip(f, [12, 18], [0, 1]), padding: "22px 54px", borderRadius: 999, background: K.black, color: K.yellow, fontFamily: outfit, fontWeight: 800, fontSize: 56, letterSpacing: 2, whiteSpace: "nowrap" }}>
          bigpower.asia
        </div>
        <div style={{ position: "absolute", left: W / 2, top: 1320, transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 22, opacity: ip(f, [18, 26], [0, 1]), fontFamily: outfit, fontWeight: 800, fontSize: 40, color: K.black, whiteSpace: "nowrap" }}>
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
    <Sequence name="Montage" from={DROP} durationInFrames={beat(12) - DROP}>
      <Montage />
    </Sequence>
    <Sequence name="Can crack" from={beat(12)} durationInFrames={SLAM - beat(12)}>
      <Crack />
    </Sequence>
    <Sequence name="Hero" from={SLAM - 4} durationInFrames={SIZES - SLAM + 4}>
      <Hero />
    </Sequence>
    <Sequence name="Sizes" from={SIZES} durationInFrames={END - SIZES}>
      <Sizes />
    </Sequence>
    <Sequence name="End card" from={END} durationInFrames={450 - END}>
      <EndCard />
    </Sequence>
    <Grain opacity={0.12} />

    <Audio
      name="Music"
      src={img("music.wav")}
      volume={(f) => {
        const preDrop = f >= 44 && f < DROP ? ip(f, [44, 48, 58, DROP], [1, 0.4, 0.4, 1], (x) => x) : 1;
        const duck = f >= beat(12) && f < SLAM - 4 ? ip(f, [beat(12), beat(12) + 4, SLAM - 8, SLAM - 4], [1, 0.28, 0.28, 1], (x) => x) : 1;
        return preDrop * duck * ip(f, [0, 3, 436, 450], [0, 0.75, 0.75, 0], (x) => x);
      }}
    />
    <Sequence name="Whoosh (claws)" from={46} layout="none">
      <Audio src={img("whoosh.wav")} volume={0.5} />
    </Sequence>
    <Sequence name="Can crack SFX" from={CRACK - 1} layout="none">
      <Audio src={img("crack.wav")} volume={0.85} />
    </Sequence>
    <Sequence name="Whoosh (slam)" from={SLAM - 12} layout="none">
      <Audio src={img("whoosh.wav")} volume={0.8} />
    </Sequence>
  </AbsoluteFill>
);
