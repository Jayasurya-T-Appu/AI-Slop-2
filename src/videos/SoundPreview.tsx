import { AbsoluteFill, Audio, Sequence, useVideoConfig } from "remotion";
import { SOUNDS } from "../components/sounds";

const LIST = Object.values(SOUNDS);
const slot = (seconds: number) => Math.min(4, Math.max(1.2, seconds + 0.5));
export const SOUND_PREVIEW_SECONDS = LIST.reduce((sum, s) => sum + slot(s.seconds), 0);

/** Plays every sound effect in turn, with its name on screen. */
export const SoundPreview = () => {
  const { fps } = useVideoConfig();
  let at = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#10256b" }}>
      {LIST.map(({ src, label, seconds }, i) => {
        const from = Math.round(at * fps);
        at += slot(seconds);
        return (
          <Sequence key={label} from={from} durationInFrames={Math.round(at * fps) - from}>
            <Audio src={src} />
            <AbsoluteFill
              style={{
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontFamily: "Segoe UI, Arial, sans-serif",
                fontSize: 84,
                fontWeight: 700,
              }}
            >
              <div style={{ fontSize: 40, opacity: 0.7 }}>
                {i + 1} / {LIST.length}
              </div>
              {label}
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
