import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { BlockCharacter } from "../components/BlockCharacter";
import { CameraRig } from "../components/CameraRig";
import type { Expression } from "../components/Faces";
import { Studio } from "../components/Studio";

const SHEET: { face: Expression; label: string; background: string }[] = [
  { face: "happy", label: "Happy", background: "#a9d3e0" },
  { face: "scared", label: "Scared", background: "#c3bbdf" },
  { face: "surprised", label: "Surprised", background: "#f3c7a2" },
  { face: "sad", label: "Sad", background: "#a5bbd6" },
  { face: "angry", label: "Angry", background: "#eeaa9c" },
  { face: "sleepy", label: "Sleepy", background: "#8b9cc7" },
  { face: "laughing", label: "Laughing", background: "#b9dcb4" },
  { face: "winking", label: "Winking", background: "#a5d8cf" },
  { face: "confused", label: "Confused", background: "#d9cfb4" },
  { face: "inLove", label: "In love", background: "#f2bccb" },
];

const COLUMNS = 5;
const MARGIN = 40;
const GAP = 24;
const LABEL = 64;

export const FaceSheet = () => {
  const { width, height } = useVideoConfig();
  const rows = Math.ceil(SHEET.length / COLUMNS);
  const w = Math.floor((width - MARGIN * 2 - GAP * (COLUMNS - 1)) / COLUMNS);
  const h = Math.floor((height - MARGIN * 2 - GAP * (rows - 1)) / rows) - LABEL;

  return (
    <AbsoluteFill style={{ backgroundColor: "#fffdf8" }}>
      {SHEET.map(({ face, label, background }, i) => (
        <div
          key={face}
          style={{
            position: "absolute",
            left: MARGIN + (i % COLUMNS) * (w + GAP),
            top: MARGIN + Math.floor(i / COLUMNS) * (h + LABEL + GAP),
            width: w,
          }}
        >
          <div
            style={{
              width: w,
              height: h,
              borderRadius: 20,
              overflow: "hidden",
              position: "relative",
            }}
          >
            <ThreeCanvas width={w} height={h} shadows>
              <color attach="background" args={[background]} />
              <CameraRig position={[1.5, 4.1, 10]} lookAt={[0.05, 3.66, 0]} fov={20} />
              <Studio intensity={0.4} keyLight={2.4} />
              <BlockCharacter expression={face} />
            </ThreeCanvas>
          </div>
          <div
            style={{
              height: LABEL,
              lineHeight: `${LABEL}px`,
              textAlign: "center",
              fontFamily: "Segoe UI, Helvetica, Arial, sans-serif",
              fontSize: 32,
              fontWeight: 700,
              color: "#2b2024",
            }}
          >
            {label}
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
