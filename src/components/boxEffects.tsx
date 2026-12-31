import type { ReactNode } from "react";
import { random } from "remotion";

const INK = "#1d1413";
type Look = {
  box: string;
  text: string;
  /** The word that is spoken now */
  now: string;
  /** Moves the box: x and y in letter sizes, turn in degrees. `s` is seconds since the box came. */
  move?: (s: number) => { x?: number; y?: number; turn?: number; skew?: number };
};
/** What the caption box can feel. The letters stay calm: only the box acts. */
export const BOX_EFFECTS = {
  /** Threat, anger, a disaster: red, trembles, with sharp spikes */
  danger: { box: "#d8231c", text: "#fff8e6", now: "#ffe21f", move: (s) => ({ x: Math.sin(s * 52) * 0.05, y: Math.cos(s * 43) * 0.04, turn: Math.sin(s * 37) * 0.8 }) },
  /** Running, flying, throwing: shoots in from the left and trails lines */
  speed: { box: "#e6f7ff", text: INK, now: "#0a6fc2", move: (s) => ({ x: -7 * Math.exp(-s * 15) + Math.sin(s * 30) * 0.03, skew: -9 }) },
  /** Money, magic, victory: gold with sparkles and a gleam */
  gold: { box: "#ffcb2e", text: "#4a2200", now: "#c3201a", move: (s) => ({ y: Math.sin(s * 4) * 0.05 }) },
  /** Cold, fear, a frozen moment: ice, shivers */
  cold: { box: "#d3f1ff", text: "#12395c", now: "#0a7fd0", move: (s) => ({ x: Math.sin(s * 60) * 0.035 }) },
  /** Disappointment, bad luck: gray, sags to one side, and drips */
  sad: { box: "#a9b7c4", text: INK, now: "#ffffff", move: (s) => ({ y: 0.22 * Math.min(1, s * 2.5), turn: 3.2 * Math.min(1, s * 2.5) }) },
  /** The twist: a yellow burst behind the box */
  surprise: { box: "#fff8e6", text: INK, now: "#d8231c", move: (s) => ({ turn: -2.5 + Math.sin(s * 22) * 5 * Math.exp(-s * 6) }) },
} satisfies Record<string, Look>;
export type BoxEffect = keyof typeof BOX_EFFECTS;
export const lookOf = (effect: BoxEffect): Look => BOX_EFFECTS[effect];

const star = (w: number, h: number, points: number, spike: number, wave = 0) =>
  Array.from({ length: points * 2 }, (_, i) => {
    const a = (i / (points * 2)) * Math.PI * 2;
    // Around a box, not a circle, so the spikes are as long at the sides as in the corners
    const [c, d] = [Math.cos(a), Math.sin(a)];
    const edge = 1 / (Math.abs(c) ** 4 + Math.abs(d) ** 4) ** 0.25;
    const more = i % 2 ? 0 : spike * (0.7 + random(`spike${i}`) * 0.6) * (1 + Math.sin(wave + i * 1.7) * 0.18);
    return `${c * edge * w + c * more},${d * edge * h + d * more}`;
  }).join(" ");
const sparkle = (x: number, y: number, r: number) =>
  `M${x},${y - r} Q${x + r * 0.14},${y - r * 0.14} ${x + r},${y} Q${x + r * 0.14},${y + r * 0.14} ${x},${y + r} Q${x - r * 0.14},${y + r * 0.14} ${x - r},${y} Q${x - r * 0.14},${y - r * 0.14} ${x},${y - r}Z`;

/**
 * Drawn around a box that is `w` times `h` letter sizes, with 0,0 in its middle. `back` is behind the box,
 * `front` before it. The letters are never covered.
 */
export const drawEffect = (effect: BoxEffect, w: number, h: number, s: number): { back?: ReactNode; front?: ReactNode } => {
  const [x, y] = [w / 2, h / 2];
  const ink = { stroke: INK, strokeWidth: 0.09, strokeLinejoin: "round" as const };
  const grow = Math.min(1, s / 0.16);
  if (effect === "danger")
    return {
      back: (
        <>
          <polygon points={star(x - 0.05, y - 0.05, 19, 0.85 * grow, s * 26)} fill="#7d0f1c" {...ink} />
          <polygon points={star(x - 0.05, y - 0.05, 19, 0.48 * grow, s * 26)} fill="#ff8a1f" />
        </>
      ),
    };
  if (effect === "surprise")
    return { back: <polygon points={star(x + 0.1, y + 0.1, 17, 0.95 * grow, s * 5)} fill="#ffd91f" {...ink} /> };
  if (effect === "speed")
    return {
      back: [-0.42, -0.2, 0.02, 0.23, 0.44].map((at, i) => {
        const long = (1.6 + random(`line${i}`) * 1.7) * (0.75 + 0.25 * Math.sin(s * 24 + i * 2.1));
        const from = -x + 0.1;
        return <path key={i} d={`M${from},${at * h - 0.11} L${from - long},${at * h} L${from},${at * h + 0.11}Z`} fill={i % 2 ? "#7fd4ff" : "#ffffff"} {...ink} strokeWidth={0.065} />;
      }),
    };
  if (effect === "gold")
    return {
      front: (
        <>
          <clipPath id="gleam">
            <rect x={-x + 0.1} y={-y + 0.1} width={w - 0.2} height={h - 0.2} rx={0.34} />
          </clipPath>
          <g clipPath="url(#gleam)">
            <rect x={-x - 1.2 + ((s * 5.5) % (w + 5))} y={-y} width={0.55} height={h} fill="#ffffff" opacity={0.5} transform="skewX(-20)" />
          </g>
          {[
            [-x, -y, 0.62],
            [x, -y + 0.1, 0.8],
            [x - 0.35, y + 0.12, 0.45],
            [-x + 0.5, y + 0.1, 0.4],
          ].map(([sx, sy, r], i) => (
            <path key={i} d={sparkle(sx, sy, r * grow * (0.8 + 0.25 * Math.sin(s * 9 + i * 1.9)))} fill="#fffbe0" {...ink} strokeWidth={0.065} />
          ))}
        </>
      ),
    };
  if (effect === "cold") {
    const n = Math.max(5, Math.round(w / 0.62));
    const step = (w - 0.7) / n;
    return {
      back: Array.from({ length: n }, (_, i) => {
        const at = -x + 0.35 + i * step;
        const long = (0.35 + random(`ice${i}`) * 0.6) * grow;
        return <path key={i} d={`M${at},${y - 0.1} L${at + step / 2},${y + long} L${at + step},${y - 0.1}Z`} fill="#8fd9ff" {...ink} strokeWidth={0.065} />;
      }),
      front: (
        <path
          d={`M${-x + 0.1},${-y + 0.16} ${Array.from({ length: n }, () => `q${step / 2 + 0.25 / n},0.3 ${step + 0.5 / n},0`).join(" ")} Q${x},${-y - 0.3} ${x - 0.6},${-y - 0.26} L${-x + 0.6},${-y - 0.26} Q${-x},${-y - 0.3} ${-x + 0.1},${-y + 0.16}Z`}
          fill="#ffffff"
          {...ink}
          strokeWidth={0.065}
        />
      ),
    };
  }
  return {
    // Sad: drops that run down from the lower edge
    back: [-0.36, -0.1, 0.17, 0.4].map((at, i) => {
      const k = (s * 0.9 + i * 0.31) % 1;
      const r = 0.17 * Math.min(1, k * 5) * (1 - Math.max(0, k - 0.8) * 5);
      const [cx, cy] = [at * w, y + 0.05 + k * k * 1.5];
      return <path key={i} d={`M${cx},${cy - r * 2.1} Q${cx + r * 1.5},${cy} ${cx},${cy + r} Q${cx - r * 1.5},${cy} ${cx},${cy - r * 2.1}Z`} fill="#58b4ea" {...ink} strokeWidth={0.05} />;
    }),
  };
};
