import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, random, useVideoConfig } from "remotion";

const STYLES = {
  /** A hit, a fall, an explosion */
  boom: { fill: "#ffe21f", deep: "#b3161b", turn: -8 },
  /** Something small appears, a coin, a slap */
  pop: { fill: "#ffffff", deep: "#1769c2", turn: 7 },
  /** Fast movement */
  whoosh: { fill: "#c9f4ff", deep: "#15618f", turn: -6 },
  /** Gold, magic, a good idea */
  shine: { fill: "#fff3b0", deep: "#c46a00", turn: -4 },
};
export const SOUND_WORDS = STYLES;
export type SoundWordPlan = {
  /** The sound as a word, such as "ധും!" */
  text: string;
  style?: keyof typeof STYLES;
  /** The middle, as parts of the picture */
  x?: number;
  y?: number;
  /** Seconds after the start of the shot, and how long it stays */
  from?: number;
  stay?: number;
  size?: number;
  /** In degrees */
  turn?: number;
};
const INK = "#1d1413";

const star = (points: number, w: number, h: number, inner: number, seed: string) =>
  Array.from({ length: points * 2 }, (_, i) => {
    const a = (i / (points * 2)) * Math.PI * 2;
    const r = (i % 2 ? inner : 1) * (0.86 + random(`${seed}${i}`) * 0.28);
    return `${(Math.cos(a) * w * r).toFixed(1)},${(Math.sin(a) * h * r).toFixed(1)}`;
  }).join(" ");
const sparkle = (x: number, y: number, r: number) => {
  const k = r * 0.16;
  return `M${x},${y - r} Q${x + k},${y - k} ${x + r},${y} Q${x + k},${y + k} ${x},${y + r} Q${x - k},${y + k} ${x - r},${y} Q${x - k},${y - k} ${x},${y - r}Z`;
};

/** A sound drawn as in a comic: it jumps out, trembles and is gone. `t` is in seconds since the shot began. */
export const SoundWord = ({ text, style = "boom", x = 0.5, y = 0.25, from = 0.2, stay = 0.8, size = 1, turn, t }: SoundWordPlan & { t: number }) => {
  const { width, height } = useVideoConfig();
  const s = t - from;
  if (s < 0 || s > stay) return null;
  const look = STYLES[style];
  const pop = interpolate(s, [0, 0.14], [0.3, 1], { easing: Easing.out(Easing.back(3)), extrapolateRight: "clamp" });
  const gone = interpolate(s, [stay - 0.12, stay], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shake = Math.sin(s * 70) * Math.exp(-s * 7) * 5;
  const letters = [...text].reduce((sum, c) => sum + (/\p{M}/u.test(c) ? 0.45 : /[!.]/.test(c) ? 0.35 : 0.95), 0);
  const font = Math.min(230, 640 / letters);
  const half = (letters * font) / 2;
  const unit = (Math.min(width, height) / 1080) * size;
  const grow = Math.min(1, s / 0.22);

  const behind: Record<keyof typeof STYLES, ReactNode> = {
    boom: (
      <>
        {[-1, 1].flatMap((side) =>
          [0, 1, 2].map((i) => (
            <circle key={`${side}${i}`} cx={side * (half * 0.75 + 70 + i * 42 * grow)} cy={120 - i * 26} r={(46 - i * 9) * grow} fill="#f4e4cc" stroke={INK} strokeWidth={8} />
          )),
        )}
        <polygon points={star(15, half + 175, 235, 0.68, text)} fill="#e3262b" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
        <polygon points={star(13, half + 105, 172, 0.72, `${text}b`)} fill="#ff8a1f" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </>
    ),
    pop: Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2 + 0.2;
      const [c, d] = [Math.cos(a), Math.sin(a)];
      const [w, h] = [half + 45 + 30 * grow, 125 + 20 * grow];
      const more = 1 + (i % 2 ? 0.22 : 0.4) * grow;
      return (
        <g key={i} strokeLinecap="round">
          <line x1={c * w} y1={d * h} x2={c * w * more} y2={d * h * more} stroke={INK} strokeWidth={26} />
          <line x1={c * w} y1={d * h} x2={c * w * more} y2={d * h * more} stroke="#ffd91f" strokeWidth={12} />
        </g>
      );
    }),
    whoosh: [-88, -40, 12, 60, 104].map((ly, i) => {
      const long = (190 + random(`w${i}`) * 170) * grow;
      const start = -half - 10 + Math.abs(ly) * 0.3;
      return <path key={ly} d={`M${start},${ly - 13} L${start - long},${ly} L${start},${ly + 13}Z`} fill="#ffffff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />;
    }),
    shine: (
      <>
        {[
          [-half - 60, -95, 62],
          [half + 65, -70, 78],
          [-half - 25, 105, 44],
          [half + 20, 110, 50],
          [-half * 0.2, -165, 46],
        ].map(([sx, sy, r], i) => (
          <path key={i} d={sparkle(sx, sy, r * grow * (0.85 + Math.sin(s * 14 + i * 2) * 0.15))} fill="#ffd91f" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        ))}
      </>
    ),
  };
  const word = (dx: number, dy: number, fill: string, stroke: string, strokeWidth: number) => (
    <text x={dx} y={dy + font * 0.32} textAnchor="middle" fontSize={font} fontWeight={900} fontFamily="'Nirmala UI', 'Segoe UI', sans-serif" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" paintOrder="stroke">
      {text}
    </text>
  );
  return (
    <AbsoluteFill>
      <svg
        viewBox="-700 -400 1400 800"
        style={{
          position: "absolute",
          left: x * width - 700 * unit + shake,
          top: y * height - 400 * unit - shake,
          width: 1400 * unit,
          height: 800 * unit,
          overflow: "visible",
          opacity: gone,
          transform: `rotate(${turn ?? look.turn}deg) scale(${pop}) ${style === "whoosh" ? "skewX(-14deg)" : ""}`,
        }}
      >
        {behind[style]}
        {/* The letters are thick: a dark side below, then ink, then the color */}
        {word(9, 13, INK, INK, 44)}
        {word(5, 8, look.deep, look.deep, 26)}
        {word(0, 0, look.fill, INK, 15)}
      </svg>
    </AbsoluteFill>
  );
};
