import { Easing, Interactive, useCurrentFrame } from "remotion";
import { SectionTag } from "../hud";
import { COL, MONO, ORB, RAJ, ip } from "../theme";
import world from "../worldDots.json";

// Positions are in the source map's 1400 x 655 pixel space.
const MY = { x: 1082, y: 455 };
type Market = { name: string; x: number; y: number; at: number; dx: number; dy: number; anchor: "start" | "end" };
const MARKETS: Market[] = [
  { name: "SINGAPORE", x: 1104, y: 474, at: 22, dx: -10, dy: 24, anchor: "end" },
  { name: "INDONESIA", x: 1136, y: 563, at: 30, dx: 12, dy: 14, anchor: "start" },
  { name: "BRUNEI", x: 1220, y: 433, at: 38, dx: 12, dy: 5, anchor: "start" },
  { name: "CAMBODIA", x: 1116, y: 343, at: 46, dx: 12, dy: 14, anchor: "start" },
  { name: "VIETNAM", x: 1146, y: 304, at: 54, dx: 12, dy: -4, anchor: "start" },
  { name: "PHILIPPINES", x: 1292, y: 339, at: 62, dx: 12, dy: 5, anchor: "start" },
  { name: "MYANMAR", x: 1024, y: 260, at: 70, dx: -12, dy: -2, anchor: "end" },
  { name: "CHINA", x: 1214, y: 133, at: 78, dx: 12, dy: -2, anchor: "start" },
  { name: "SRI LANKA", x: 863, y: 398, at: 140, dx: -12, dy: 22, anchor: "end" },
  { name: "DUBAI (UAE)", x: 598, y: 195, at: 154, dx: 12, dy: -8, anchor: "start" },
  { name: "NIGERIA", x: 97, y: 384, at: 168, dx: 12, dy: 22, anchor: "start" },
];
const ctrl = (m: Market) => {
  const mx = (MY.x + m.x) / 2;
  const my = (MY.y + m.y) / 2;
  const d = Math.hypot(m.x - MY.x, m.y - MY.y);
  return { x: mx, y: my - d * 0.32 - 8 };
};
const bez = (m: Market, t: number) => {
  const c = ctrl(m);
  const u = 1 - t;
  return { x: u * u * MY.x + 2 * u * t * c.x + t * t * m.x, y: u * u * MY.y + 2 * u * t * c.y + t * t * m.y };
};
const S = 1920 / 1400; // map units to pixels at zoom 1
const TOP = (1080 - 655 * S) / 2;

// 30–39 s: arcs fire from Malaysia to 11 export markets as the map pulls back.
const ExportInner = () => {
  const frame = useCurrentFrame();
  const sweep = ip(frame, [0, 70], [0, 1500], Easing.out(Easing.quad));
  // Zoomed on South-East Asia, then pull out to the whole network.
  const z = ip(frame, [96, 150], [0, 1], Easing.inOut(Easing.cubic));
  const zoom = 2.1 + (1 - 2.1) * z;
  const myPx = { x: MY.x * S, y: TOP + MY.y * S };
  const target = { x: 1040 + (myPx.x - 1040) * z, y: 640 + (myPx.y - 640) * z };
  const tx = target.x - myPx.x * zoom;
  const ty = target.y - myPx.y * zoom;
  const arrived = MARKETS.filter((m) => frame >= m.at + (m.at > 100 ? 24 : 16)).length;
  const exit = ip(frame, [258, 270], [0, 1]);
  const lbl = 17 / Math.sqrt(zoom);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - exit }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="arc" x1="0" x2="1">
            <stop offset="0" stopColor={COL.gold} />
            <stop offset="1" stopColor={COL.cyan} />
          </linearGradient>
        </defs>
        <g transform={`translate(${tx} ${ty}) scale(${zoom}) translate(0 ${TOP}) scale(${S})`}>
          {world.dots.map(([x, y], i) => {
            const d = Math.hypot(x - MY.x, y - MY.y);
            const front = sweep - d;
            if (front < 0) return null;
            const flash = front < 60 ? 1 - front / 60 : 0;
            return <circle key={i} cx={x} cy={y} r={1.55 + flash * 0.8} fill={flash > 0 ? "#bff8ff" : "#3d6fb8"} opacity={0.55 + flash * 0.45} />;
          })}
          {MARKETS.map((m) => {
            const dur = m.at > 100 ? 24 : 16;
            const p = ip(frame, [m.at, m.at + dur], [0, 1], Easing.inOut(Easing.cubic));
            if (p <= 0) return null;
            const c = ctrl(m);
            const head = bez(m, p);
            const ping = ip(frame, [m.at + dur, m.at + dur + 22], [0, 1]);
            const landed = frame >= m.at + dur;
            return (
              <g key={m.name}>
                <path d={`M ${MY.x} ${MY.y} Q ${c.x} ${c.y} ${m.x} ${m.y}`} fill="none" stroke="url(#arc)" strokeWidth={1.6 / Math.sqrt(zoom)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} filter="url(#glow)" opacity={0.9} />
                {!landed ? <circle cx={head.x} cy={head.y} r={3.2 / Math.sqrt(zoom)} fill="#fff" filter="url(#glow)" /> : null}
                {landed ? (
                  <>
                    <circle cx={m.x} cy={m.y} r={2 + ping * 16} fill="none" stroke={COL.cyan} strokeWidth={1.2} opacity={1 - ping} />
                    <circle cx={m.x} cy={m.y} r={3} fill={COL.cyan} filter="url(#glow)" />
                    <text x={m.x + m.dx / zoom} y={m.y + m.dy / zoom} textAnchor={m.anchor} fill={COL.text} opacity={ip(frame, [m.at + dur, m.at + dur + 6], [0, 1])} style={{ fontFamily: RAJ, fontWeight: 700, fontSize: lbl, letterSpacing: 1.5 / zoom }}>
                      {m.name}
                    </text>
                  </>
                ) : null}
              </g>
            );
          })}
          <circle cx={MY.x} cy={MY.y} r={4 + Math.sin(frame / 4) * 1} fill={COL.gold} filter="url(#glow)" />
          <circle cx={MY.x} cy={MY.y} r={((frame % 30) / 30) * 24} fill="none" stroke={COL.gold} strokeWidth={1.2} opacity={1 - (frame % 30) / 30} />
          <text x={MY.x - 10 / zoom} y={MY.y - 10 / zoom} textAnchor="end" fill={COL.gold} style={{ fontFamily: ORB, fontWeight: 800, fontSize: lbl * 1.05, letterSpacing: 1 / zoom }}>
            MALAYSIA HQ
          </text>
        </g>
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1100, height: 420, background: "radial-gradient(ellipse at 0% 0%, rgba(2,6,15,0.92) 0%, rgba(2,6,15,0.55) 50%, transparent 75%)" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 900, height: 380, background: "radial-gradient(ellipse at 0% 100%, rgba(2,6,15,0.9) 0%, rgba(2,6,15,0.5) 50%, transparent 75%)" }} />
      <div style={{ position: "absolute", left: 120, top: 120 }}>
        <SectionTag index="04" label="EXPORT NETWORK" frame={frame} start={2} />
        <Interactive.Div name="Headline" style={{ marginTop: 24, fontFamily: ORB, fontWeight: 800, fontSize: 64, lineHeight: 1.12, letterSpacing: 4, color: COL.text, opacity: ip(frame, [6, 16], [0, 1]), textShadow: "0 0 20px rgba(2,6,15,0.9)" }}>
          FROM MALAYSIA
          <br />
          TO THE WORLD
        </Interactive.Div>
      </div>
      <div style={{ position: "absolute", left: 120, bottom: 100, display: "flex", alignItems: "baseline", gap: 22 }}>
        <span style={{ fontFamily: ORB, fontWeight: 900, fontSize: 170, lineHeight: 1, color: COL.cyan, textShadow: `0 0 40px ${COL.cyan}`, width: 300 }}>{String(arrived).padStart(2, "0")}</span>
        <span style={{ fontFamily: RAJ, fontWeight: 700, fontSize: 42, lineHeight: 1.1, letterSpacing: 5, color: COL.text }}>
          EXPORT
          <br />
          MARKETS
        </span>
      </div>
      <div style={{ position: "absolute", left: 760, bottom: 110, display: "flex", gap: 44 }}>
        {[
          { v: "50+", l: "DISTRIBUTORS\nNATIONWIDE", at: 196 },
          { v: "15+", l: "MAJOR RETAIL\nCHAINS", at: 208 },
        ].map((st) => (
          <div key={st.v} style={{ borderLeft: `3px solid ${COL.gold}`, paddingLeft: 20, opacity: ip(frame, [st.at, st.at + 8], [0, 1]), translate: `0px ${ip(frame, [st.at, st.at + 12], [24, 0], Easing.out(Easing.cubic))}px` }}>
            <div style={{ fontFamily: ORB, fontWeight: 800, fontSize: 60, color: COL.gold }}>{st.v}</div>
            <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 3, color: COL.dim, whiteSpace: "pre-line" }}>{st.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const Export = Interactive.create({ Component: ExportInner, layout: "absolute-fill", schema: {} });
