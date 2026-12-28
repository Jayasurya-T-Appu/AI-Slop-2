import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, random, Series, useCurrentFrame, useVideoConfig } from "remotion";
import { BlockCharacter } from "../components/BlockCharacter";
import { Block } from "../components/Block";
import { CameraRig } from "../components/CameraRig";
import { MOVES, type MoveName } from "../components/moves";
import { Studio } from "../components/Studio";

type Clip = {
  id: string;
  move: MoveName;
  label: string;
  background: string;
  /** Camera direction around him in degrees: 0 is the front, 90 his left side */
  view: number;
  /** Ground speed in units per second */
  speed?: number;
  z?: number;
};

const SLAB_GAP = 1.3;

// Speeds move a whole number of slabs in 3 seconds, so walk and run loop.
export const MOVE_CLIPS: Clip[] = [
  {
    id: "Walk",
    move: "walk",
    label: "Walk",
    background: "#a9d3e0",
    view: 48,
    speed: (5 * SLAB_GAP) / 3,
  },
  {
    id: "Run",
    move: "run",
    label: "Run",
    background: "#f3c7a2",
    view: 55,
    speed: (13 * SLAB_GAP) / 3,
  },
  { id: "Wave", move: "wave", label: "Wave", background: "#b9dcb4", view: 12 },
  { id: "SitDown", move: "sitDown", label: "Sit down", background: "#c3bbdf", view: 56, z: 0.8 },
  { id: "LookBehind", move: "lookBehind", label: "Look behind", background: "#f2bccb", view: 58 },
];

const Path = ({ travelled }: { travelled: number }) => {
  const offset = travelled % SLAB_GAP;
  const passed = Math.floor(travelled / SLAB_GAP);
  return (
    <>
      {new Array(34).fill(0).map((_, i) => {
        // Repeats every 65 slabs so tints stay attached to a moving slab.
        const n = (((i - passed) % 65) + 65) % 65;
        return (
          <Block
            key={i}
            size={[2.3, 0.04, 1.1]}
            color={random(`slab-${n}`) > 0.5 ? "#fff6e6" : "#f3e6cf"}
            position={[0, -0.02, 12 - i * SLAB_GAP - offset]}
          />
        );
      })}
    </>
  );
};

export const MoveClip = ({ id }: { id: string }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const clip = MOVE_CLIPS.find((c) => c.id === id);
  if (!clip) throw new Error(`Unknown move: ${id}`);
  const t = frame / fps;
  const angle = (clip.view * Math.PI) / 180;

  return (
    <AbsoluteFill style={{ backgroundColor: clip.background }}>
      <ThreeCanvas width={width} height={height} shadows>
        <color attach="background" args={[clip.background]} />
        <fog attach="fog" args={[clip.background, 19, 34]} />
        <CameraRig
          position={[Math.sin(angle) * 16, 5, Math.cos(angle) * 16]}
          lookAt={[0, 2.85, 0]}
          fov={30}
        />
        <Studio intensity={0.4} keyLight={2.4} />
        <group position={[0, 0, clip.z ?? 0]}>
          <BlockCharacter {...MOVES[clip.move](t)} />
        </group>
        {clip.speed ? <Path travelled={clip.speed * t} /> : null}
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
          <planeGeometry args={[60, 60]} />
          <shadowMaterial opacity={0.22} />
        </mesh>
      </ThreeCanvas>
      <AbsoluteFill
        style={{
          alignItems: "center",
          paddingTop: height * 0.11,
          fontFamily: "Segoe UI, Helvetica, Arial, sans-serif",
          fontSize: 110,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          color: "#2b2024",
        }}
      >
        {clip.label}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Moves = () => {
  const { fps } = useVideoConfig();
  return (
    <Series>
      {MOVE_CLIPS.map(({ id }) => (
        <Series.Sequence key={id} durationInFrames={3 * fps}>
          <MoveClip id={id} />
        </Series.Sequence>
      ))}
    </Series>
  );
};
