import { createContext, type ReactNode, useContext } from "react";
import {
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BoxCaptions, type BoxMoment, type BoxTalker } from "./BoxCaptions";
import { SOUNDS } from "./sounds";

/** Times are in seconds from the start of the recording. Made by `npm run captions`. */
export type Word = { text: string; start: number; end: number };
export type CaptionStyle = "big" | "box" | false;
export type Voice = {
  file: string;
  seconds: number;
  words: Word[];
  /** True when music and effects are already in the recording: then the video adds no sounds of its own. */
  mixed?: boolean;
  /** True while the voices are not made yet: the times are a guess and there is no sound. */
  guess?: boolean;
  /** 30 times per second, one digit each: how far the mouth is open, and from round (0) to wide (9) */
  mouth?: { open: string; wide: string };
};

export const loadVoice = async (name: string): Promise<Voice> => {
  const response = await fetch(staticFile(`voice/${name}.json`));
  if (!response.ok)
    throw new Error(`No word times for "${name}". Run: npm run captions -- ${name}.mp3`);
  return response.json();
};

/** How loud sound effects are while someone speaks, compared with normal. */
const DUCKED = 0.22;
const FADE_DOWN = 0.18;
const FADE_UP = 0.4;
/** Pauses shorter than this do not bring the sounds back up. */
const SHORT_PAUSE = 0.7;

type Span = { start: number; end: number };
const speechSpans = (words: Word[]) =>
  words.reduce<Span[]>((spans, { start, end }) => {
    const last = spans[spans.length - 1];
    if (last && start - last.end < SHORT_PAUSE) last.end = Math.max(last.end, end);
    else spans.push({ start, end });
    return spans;
  }, []);

/** 1 when nobody speaks, DUCKED during speech. It is already down when the first word starts. */
const duckAt = (spans: Span[], t: number) =>
  Math.min(
    1,
    ...spans.map(({ start, end }) =>
      interpolate(
        t,
        [start - FADE_DOWN, start, Math.max(end, start + 0.01), end + FADE_UP + 0.01],
        [1, DUCKED, DUCKED, 1],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        },
      ),
    ),
  );

const SpeechContext = createContext<Span[]>([]);

/** Wrap the whole video in this. It plays the voice, lowers every <Sfx> under it and shows captions. */
export const WithVoice = ({
  voice,
  strong,
  captions = "big",
  effects,
  talkers,
  children,
}: {
  voice?: Voice | null;
  /** Words that get their own big red caption */
  strong?: string[];
  /** "big" when left out. "box" is the small comic box, false hides the spoken words. */
  captions?: CaptionStyle;
  /** What the caption box does, for captions "box" */
  effects?: BoxMoment[];
  /** Who speaks when: with two or more, each has a box of another color */
  talkers?: BoxTalker[];
  children: ReactNode;
}) => (
  <SpeechContext.Provider value={voice ? speechSpans(voice.words) : []}>
    {children}
    {voice ? (
      <>
        {voice.guess ? null : <Audio src={staticFile(`voice/${voice.file}`)} />}
        {captions === "box" ? (
          <BoxCaptions words={voice.words} strong={(strong ?? []).map(bare)} effects={effects} talkers={talkers} />
        ) : captions ? (
          <Captions words={voice.words} strong={strong?.map(bare)} />
        ) : null}
      </>
    ) : null}
  </SpeechContext.Provider>
);

/**
 * A sound effect that gets softer while someone speaks. Put it at the top level of the video.
 * `at` is the start in seconds. With `seconds` it fades out after that long. `volume` can change over time, in seconds since the sound began.
 */
export const Sfx = ({
  sound,
  at = 0,
  seconds,
  volume = 1,
}: {
  sound: keyof typeof SOUNDS;
  at?: number;
  seconds?: number;
  volume?: number | ((seconds: number) => number);
}) => {
  const { fps } = useVideoConfig();
  const spans = useContext(SpeechContext);
  const item = SOUNDS[sound];
  const from = Math.round(at * fps);
  return (
    <Sequence
      from={from}
      durationInFrames={seconds ? Math.max(1, Math.round(seconds * fps)) : undefined}
      layout="none"
    >
      <Audio
        src={item.src}
        loop={"loop" in item}
        loopVolumeCurveBehavior="extend"
        volume={(f) =>
          (typeof volume === "number" ? volume : volume(f / fps)) *
          duckAt(spans, (f + from) / fps) *
          (seconds ? Math.min(1, Math.max(0, (seconds - f / fps) / 0.15)) : 1)
        }
      />
    </Sequence>
  );
};

/** A word without its punctuation */
export const bare = (text: string) => text.replace(/[.!?,;:…"'”’]/g, "").toLowerCase();

/** Splits speech into short lines: up to 3 words, ending at punctuation or a pause. A strong word stands alone. */
export const captionLines = (words: Word[], strong: string[], most = 14) => {
  const lines: Word[][] = [];
  for (const word of words) {
    const line = lines[lines.length - 1];
    const last = line?.[line.length - 1];
    const full =
      !line ||
      !last ||
      line.length >= 3 ||
      strong.includes(bare(word.text)) ||
      strong.includes(bare(last.text)) ||
      [...line, word].map((w) => w.text).join(" ").length > most ||
      /[.!?,;:…]["'”’]*$/.test(last.text) ||
      word.start - last.end > 0.45;
    if (full) lines.push([word]);
    else line.push(word);
  }
  return lines;
};

// Nirmala UI has the Malayalam and Tamil letters
const CAPTION_FONT = "'Segoe UI', 'Nirmala UI', Arial, sans-serif";

let ruler: CanvasRenderingContext2D | null = null;
/** Width of the widest word at a font size of 1 pixel */
const widestWord = (words: Word[]) => {
  ruler ??= document.createElement("canvas").getContext("2d");
  if (!ruler) return 0;
  ruler.font = `900 100px ${CAPTION_FONT}`;
  return Math.max(...words.map(({ text }) => ruler!.measureText(text.toUpperCase()).width / 100));
};

/** Big captions near the top, clear of faces and app buttons. The spoken word lights up. */
const Captions = ({ words, strong = [] }: { words: Word[]; strong?: string[] }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = (frame + 0.5) / fps;
  const lines = captionLines(words, strong);
  const index = lines.filter((words) => words[0].start <= t).length - 1;
  const line = lines[index];
  if (!line) return null;
  const nextStart = lines[index + 1]?.[0].start ?? Infinity;
  if (t > Math.min(line[line.length - 1].end + 0.5, nextStart)) return null;

  // A long word gets smaller letters, with room for the outline and the pop (1.12), so it is never cut off
  const loud = strong.includes(bare(line[0].text));
  const size = Math.min(
    width * (loud ? 0.17 : 0.12),
    height * 0.115,
    (width * 0.94) / (1.12 * (widestWord(line) + (loud ? 0.6 : 0.16))),
  );
  const appear = loud
    ? interpolate(t - line[0].start, [0, 0.09, 0.2], [1.6, 0.94, 1], { extrapolateRight: "clamp" })
    : interpolate(t - line[0].start, [0, 0.1], [0.85, 1], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top: height > width ? "15%" : "5%",
        left: "6%",
        right: "6%",
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        columnGap: size * 0.3,
        fontFamily: CAPTION_FONT,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.12,
        textTransform: "uppercase",
        scale: String(appear),
      }}
    >
      {line.map((word, i) => {
        const active = t >= word.start && t < (line[i + 1]?.start ?? word.end + 0.5);
        const pop = active
          ? interpolate(t - word.start, [0, 0.07, 0.18], [1, 1.12, 1.05], {
              extrapolateRight: "clamp",
            })
          : 1;
        return (
          <span
            key={i}
            style={{
              color: loud ? "#ffffff" : active ? "#ffd21f" : "#ffffff",
              scale: String(loud ? 1 : pop),
              ...(loud
                ? {
                    backgroundColor: "#e0202e",
                    padding: `${size * 0.04}px ${size * 0.22}px`,
                    borderRadius: size * 0.16,
                    rotate: "-3deg",
                    boxShadow: `0 ${size * 0.07}px 0 #7d0f1c`,
                  }
                : {}),
              WebkitTextStroke: `${size * 0.16}px #1b1420`,
              paintOrder: "stroke fill",
              textShadow: `0 ${size * 0.06}px ${size * 0.08}px rgba(0,0,0,0.35)`,
            }}
          >
            {word.text}
          </span>
        );
      })}
    </div>
  );
};
