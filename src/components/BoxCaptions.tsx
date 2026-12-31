import { type ReactNode, useEffect, useState } from "react";
import { continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { type BoxEffect, drawEffect, lookOf } from "./boxEffects";
import { captionLines, type Word } from "./Voice";

const FONT = "Manjari Story";
const [PAPER, INK, RED] = ["#fff8e6", "#1d1413", "#d8231c"];

let loading: Promise<unknown> | null = null;
/** The font is in the project, so every PC draws the same letters */
export const loadFont = () =>
  (loading ??= new FontFace(FONT, `url(${staticFile("fonts/manjari/Manjari-Bold.ttf")})`, { weight: "700" }).load().then((face) => document.fonts.add(face)));

let ruler: CanvasRenderingContext2D | null = null;
export const widthOf = (text: string) => {
  ruler ??= document.createElement("canvas").getContext("2d");
  if (!ruler) return 0;
  ruler.font = `700 100px "${FONT}"`;
  return ruler.measureText(text).width / 100;
};

/** Who speaks from this second on. Without a name it is the narrator. */
export type BoxTalker = { start: number; by?: string };
type Paint = { box: string; text: string; now: string };
/** The narrator is dark and bold. Everybody else gets a light color, in the order in which they first speak. */
const NARRATOR: Paint = { box: "#232c78", text: "#ffffff", now: "#ffdf2b" };
const TALKERS: Paint[] = [
  { box: "#ffe071", text: INK, now: RED },
  { box: "#bff0c4", text: INK, now: RED },
  { box: "#ffd0e2", text: INK, now: "#a3123c" },
  { box: "#cfe8ff", text: INK, now: RED },
  { box: "#ffcf9e", text: INK, now: "#a3123c" },
  { box: "#e2d3ff", text: INK, now: RED },
];

/** From this second on, the box has this effect. `quiet` leaves the place at the top to something else. */
export type BoxMoment = { start: number; effect?: BoxEffect; quiet?: boolean };
/**
 * Small captions in a comic box at the top: up to three words on one line, the spoken word is red.
 * A `strong` word gets a red box of its own. `effects` lets the box act, from `start` seconds on.
 * With two or more `talkers` the color of the box says who speaks, and an effect only colors its rim and what is around it.
 */
export const BoxCaptions = ({ words, strong, effects = [], talkers = [] }: { words: Word[]; strong: string[]; effects?: BoxMoment[]; talkers?: BoxTalker[] }) => {
  const [handle] = useState(() => delayRender("Caption font"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    loadFont().then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  if (!ready) return null;
  const t = (frame + 0.5) / fps;
  const lines = captionLines(words, strong, 24);
  const index = lines.filter(([first]) => first.start <= t).length - 1;
  const line = lines[index];
  if (!line) return null;
  if (effects.filter(({ start }) => start <= t).at(-1)?.quiet) return null;
  const last = line[line.length - 1];
  if (t > Math.min(last.end + 0.4, lines[index + 1]?.[0].start ?? Infinity)) return null;

  const loud = strong.includes(line[0].text.replace(/[.!?,;:…"'”’]/g, ""));
  const text = line.map((w) => w.text).join(" ");
  const names = [...new Set(talkers.map(({ by }) => by || ""))];
  const by = talkers.filter(({ start }) => start <= line[0].start + 0.05).at(-1)?.by || "";
  const paint = names.length < 2 ? undefined : by ? TALKERS[names.filter(Boolean).indexOf(by) % TALKERS.length] : NARRATOR;
  const bold = paint === NARRATOR;
  const size = Math.min(Math.min(width, height) * (loud ? 0.076 : bold ? 0.067 : 0.062), (width * 0.88) / (widthOf(text) + 1.2));
  // One effect for the whole line, so the box does not change while somebody reads: the one whose shot covers most of it
  const shared = effects
    .map(({ start, effect }, i) => ({ effect, time: Math.min(last.end, effects[i + 1]?.start ?? Infinity) - Math.max(line[0].start, start) }))
    .filter(({ effect, time }) => effect && time > 0.35 * (last.end - line[0].start))
    .sort((a, b) => b.time - a.time);
  const effect = shared[0]?.effect;
  const since = t - line[0].start;
  const own = effect ? lookOf(effect) : { box: loud ? RED : PAPER, text: loud ? PAPER : INK, now: loud ? PAPER : RED, move: undefined };
  const look = paint ? { ...paint, move: own.move } : own;
  const rim = paint && (effect || loud) ? own.box : undefined;
  const { x = 0, y = 0, turn = 0, skew = 0 } = look.move?.(since) ?? {};
  const [w, h] = [widthOf(text) + 1.4, 1.94];
  const art = effect ? drawEffect(effect, w, h, since) : {};
  const layer = (children: ReactNode) =>
    children ? (
      <svg viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0, width: w * size, height: h * size, overflow: "visible" }}>
        {children}
      </svg>
    ) : null;
  const pop = interpolate(t - line[0].start, [0, 0.07, 0.15], [0.88, 1.03, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: height > width ? "14%" : "5%", left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", transform: `translate(${x * size}px, ${y * size}px) rotate(${turn}deg) skewX(${skew}deg) scale(${pop})` }}>
      {layer(art.back)}
      <div
        style={{
          position: "relative",
          fontFamily: `"${FONT}"`,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.3,
          whiteSpace: "nowrap",
          color: look.text,
          backgroundColor: look.box,
          WebkitTextStroke: bold ? `${size * 0.03}px currentColor` : undefined,
          border: `${size * (bold ? 0.13 : 0.1)}px solid ${INK}`,
          borderRadius: size * 0.42,
          // The letters of this font sit high in their line
          padding: `${size * 0.32}px ${size * 0.6}px ${size * 0.12}px`,
          boxShadow: `${size * 0.11}px ${size * 0.14}px 0 ${INK}${rim ? `, inset 0 0 0 ${size * 0.11}px ${rim}` : ""}`,
          boxSizing: "border-box",
          width: w * size,
          height: h * size,
          textAlign: "center",
        }}
      >
        {line.map((word, i) => (
          <span key={i} style={{ color: t >= word.start && t < (line[i + 1]?.start ?? word.end + 0.4) ? look.now : undefined }}>
            {i ? " " : ""}
            {word.text}
          </span>
        ))}
      </div>
      {layer(art.front)}
      </div>
    </div>
  );
};
