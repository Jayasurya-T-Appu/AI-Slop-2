import { AbsoluteFill, Freeze, Img } from "remotion";
import { CoverTitle } from "./CoverTitle";
import { Picture } from "./Story";
import type { CoverPlan, ToonCoverPlan } from "./plan";
import { ToonPicture } from "./toon";

export type CoverProps = {
  name: string;
  /** The painted picture as a data URL. Without it, the 3D scene is drawn, which is what gets painted. */
  art?: string;
  cover?: CoverPlan | ToonCoverPlan | null;
};

/** The moment of the scene that is shown: past the start, when moves such as waving are at their peak. */
const MOMENT = 45;
const SILENT = { file: "", seconds: 3, words: [] };

export const Cover = ({ art, cover }: CoverProps) => {
  if (!cover) return null;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0c1c52" }}>
      {art ? (
        <Img src={art} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <Freeze frame={MOMENT}>
          {cover.style === "cartoon" ? (
            // A cover has one frame, and <Freeze> cannot go past it. So the shot began earlier.
            <ToonPicture finish={cover.finish} shots={[{ ...cover.shot, start: -MOMENT / 30, index: 0, length: 3 }]} voice={SILENT} />
          ) : (
            <Picture shots={[{ ...cover.shot, start: 0, index: 0, length: 3 }]} voice={SILENT} />
          )}
        </Freeze>
      )}
      {art ? cover.titleStyle ? <CoverTitle lines={cover.title.filter(Boolean)} look={cover.titleStyle} /> : <Title {...cover} /> : null}
    </AbsoluteFill>
  );
};

/** Profile pages cut off the top and bottom, so all words stay between 240 and 1680 of 1920. */
const Title = ({ title, part }: Pick<CoverPlan, "title" | "part">) => {
  const lines = title.filter(Boolean);
  // Malayalam letters are wider than Latin ones
  const wide = (text: string) =>
    [...text].reduce(
      (sum, c) => sum + (/\p{M}/u.test(c) ? 0.45 : c.charCodeAt(0) > 0x900 ? 1.05 : 0.68),
      0,
    );
  // The guess is too small for some words, so the real width decides when a line would touch the edges
  const real = (text: string) => {
    const c = document.createElement("canvas").getContext("2d");
    if (!c) return 0;
    c.font = "900 100px 'Segoe UI', 'Nirmala UI', Arial, sans-serif";
    return c.measureText(text).width / 100 + 0.17;
  };
  const size = (text: string) => Math.min(190, 960 / Math.max(1, wide(text)), 1000 / Math.max(1, real(text)));
  const text = (color: string, fontSize: number) =>
    ({
      color,
      fontSize,
      lineHeight: 1.25,
      whiteSpace: "nowrap",
      WebkitTextStroke: `${fontSize * 0.17}px #14101a`,
      paintOrder: "stroke fill",
      strokeLinejoin: "round",
    }) as const;
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        fontFamily: "'Segoe UI', 'Nirmala UI', Arial, sans-serif",
        fontWeight: 900,
      }}
    >
      <AbsoluteFill
        style={{ background: "linear-gradient(#000000b0, #00000060 28%, transparent 42%)" }}
      />
      <div style={{ position: "absolute", top: 260, textAlign: "center" }}>
        {lines.map((line, i) => (
          <div
            key={i}
            style={text(i === lines.length - 1 && i > 0 ? "#ffe21f" : "#ffffff", size(line))}
          >
            {line}
          </div>
        ))}
      </div>
      {part ? (
        <div style={{ position: "absolute", top: 1560, ...text("#a5ffd9", 84) }}>{part}</div>
      ) : null}
    </AbsoluteFill>
  );
};
