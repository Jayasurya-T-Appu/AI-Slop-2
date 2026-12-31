import { type ReactNode, useEffect, useState } from "react";
import { continueRender, delayRender, random } from "remotion";
import { drawEffect } from "../components/boxEffects";
import { loadFont, widthOf } from "../components/BoxCaptions";

const INK = "#1d1413";
/** How the title of a cover looks, in the comic boxes of the captions. Left out means the big letters without a box. */
export const TITLE_STYLES = {
  /** Two tilted boxes that overlap: blue like the narrator, then yellow */
  boxes: 1,
  /** A blue box, and the last line in a red burst */
  burst: 1,
  /** Like a page of a comic: a frame around the picture and a yellow banner with dots */
  page: 1,
};
export type TitleStyle = keyof typeof TITLE_STYLES;

type Paint = { box: string; text: string; rim?: string };
/** `x` and `y` are the middle of the box in pixels of 1080 x 1920 */
const Box = ({ text, x, y, size, turn, paint, back, front }: { text: string; x: number; y: number; size: number; turn: number; paint: Paint; back?: ReactNode; front?: ReactNode }) => {
  const [w, h] = [widthOf(text) + 1.1, 1.62];
  const layer = (children: ReactNode) => (
    <svg viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} style={{ position: "absolute", inset: 0, width: w * size, height: h * size, overflow: "visible" }}>
      {children}
    </svg>
  );
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w * size, height: h * size, transform: `translate(-50%, -50%) rotate(${turn}deg)` }}>
      {layer(back)}
      <div
        style={{
          position: "absolute", inset: 0, boxSizing: "border-box", background: paint.box, border: `${size * 0.075}px solid ${INK}`, borderRadius: size * 0.26,
          boxShadow: `${size * 0.1}px ${size * 0.13}px 0 ${INK}${paint.rim ? `, inset 0 0 0 ${size * 0.06}px ${paint.rim}` : ""}`,
        }}
      />
      {/* The letters of this font sit high in their line */}
      <div style={{ position: "absolute", left: 0, right: 0, top: size * 0.2, textAlign: "center", whiteSpace: "nowrap", font: `700 ${size}px/1.3 "Manjari Story"`, color: paint.text, WebkitTextStroke: `${size * 0.045}px currentColor` }}>{text}</div>
      {layer(front)}
    </div>
  );
};
const fit = (text: string, most: number, wide: number) => Math.min(most, wide / (widthOf(text) + 1.2));
const BLUE: Paint = { box: "#232c78", text: "#ffffff" };
const YELLOW: Paint = { box: "#ffd91f", text: "#d8231c" };
const RED: Paint = { box: "#d8231c", text: "#fff8e6", rim: "#ffd91f" };

/** Profile pages cut off the top and bottom, so all words stay between 240 and 1680 of 1920. */
export const CoverTitle = ({ lines, look }: { lines: string[]; look: TitleStyle }) => {
  const [handle] = useState(() => delayRender("Cover font"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    loadFont().then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  if (!ready) return null;
  const last = lines[lines.length - 1];
  const first = lines.length > 1 ? lines[0] : undefined;
  const [a, b] = [first ? fit(first, 150, 760) : 0, fit(last, look === "burst" ? 170 : 190, look === "burst" ? 900 : 1000)];
  const top = 255;
  // The second box covers the lower edge of the first one a little
  const second = first ? top + a * 1.62 + b * 0.72 : top + b;
  if (look === "page")
    return (
      <>
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <clipPath id="banner">
              <path d={`M0 0 H1080 V${second + b * 0.62} L0 ${second + b * 1.05}Z`} />
            </clipPath>
          </defs>
          <g clipPath="url(#banner)">
            <rect width={1080} height={1920} fill="#ffd91f" />
            {Array.from({ length: 24 * 26 }, (_, i) => {
              const [cx, cy] = [(i % 24) * 48 + (Math.floor(i / 24) % 2) * 24, Math.floor(i / 24) * 34];
              return <circle key={i} cx={cx} cy={cy} r={Math.max(0, 15 - cy * 0.018)} fill="#ffb21f" />;
            })}
          </g>
          <path d={`M0 ${second + b * 1.05} L1080 ${second + b * 0.62}`} stroke={INK} strokeWidth={16} />
          <rect x={14} y={14} width={1052} height={1892} fill="none" stroke="#fff8e6" strokeWidth={36} />
          <rect x={33} y={33} width={1014} height={1854} rx={18} fill="none" stroke={INK} strokeWidth={10} />
        </svg>
        {first ? <Box text={first} x={500} y={top + a * 0.8} size={a} turn={-4} paint={BLUE} /> : null}
        <Box text={last} x={540} y={second} size={fit(last, 180, 930)} turn={-2.5} paint={RED} />
      </>
    );
  const burst = (() => {
    const [w, h] = [widthOf(last) + 1.1, 1.62];
    const n = 21;
    const star = (more: number, seed: string) =>
      Array.from({ length: n * 2 }, (_, i) => {
        const angle = (i / (n * 2)) * Math.PI * 2;
        const [c, s] = [Math.cos(angle), Math.sin(angle)];
        const edge = 1 / (Math.abs(c) ** 4 + Math.abs(s) ** 4) ** 0.25;
        const out = i % 2 ? 0 : more * (0.75 + random(`${seed}${i}`) * 0.5);
        return `${c * edge * (w / 2) + c * out},${s * edge * (h / 2) + s * out}`;
      }).join(" ");
    return (
      <>
        <polygon points={star(0.95, "a")} fill="#ffd91f" stroke={INK} strokeWidth={0.075} strokeLinejoin="round" />
        <polygon points={star(0.5, "b")} fill="#ff8a1f" />
      </>
    );
  })();
  return (
    <>
      {first && look === "boxes" ? <Box text={first} x={450} y={top + a * 0.81} size={a} turn={-4} paint={BLUE} /> : null}
      <Box text={last} x={540} y={look === "burst" ? second + b * 0.42 : second} size={b} turn={look === "burst" ? -2 : 2} paint={look === "burst" ? RED : YELLOW} back={look === "burst" ? burst : undefined} front={look === "boxes" ? drawEffect("gold", widthOf(last) + 1.1, 1.62, (widthOf(last) + 3.6) / 5.5).front : undefined} />
      {first && look === "burst" ? <Box text={first} x={470} y={top + a * 0.81} size={a} turn={-5} paint={BLUE} /> : null}
    </>
  );
};
