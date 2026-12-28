import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BlockCharacter, type Pose } from "../components/BlockCharacter";
import { CameraRig } from "../components/CameraRig";
import { Dust } from "../components/Dust";
import type { LookName } from "../components/looks";
import { MOVES } from "../components/moves";
import { Stage } from "../components/Stage";
import { Sfx, type Voice, WithVoice } from "../components/Voice";
import { Hallway, HALLWAY_NIGHT_STAGE, HALLWAY_STAGE, type TimeOfDay } from "../sets/Hallway";

type Person = { look: LookName; x: number; z: number; turn: number; pose: (t: number) => Pose };

/** Standing still, but breathing and glancing around. */
const idle =
  (offset: number) =>
  (t: number): Pose => ({
    sway: Math.sin(t * 1.6 + offset) * 0.012,
    headTurn: Math.sin(t * 0.8 + offset) * 0.1,
    headTilt: Math.sin(t * 1.1 + offset * 2) * 0.035,
    leftArm: [Math.sin(t * 1.6 + offset) * 0.05, 0, 0.14],
    rightArm: [-Math.sin(t * 1.6 + offset) * 0.05, 0, -0.14],
    scarfSwing: Math.sin(t * 1.6 + offset) * 0.04,
  });

const WIDE: Person[] = [
  { look: "girl", x: -4, z: 0.9, turn: 0.16, pose: (t) => MOVES.wave(t % 3) },
  { look: "hero", x: -1.3, z: 0.2, turn: 0.05, pose: idle(0) },
  { look: "curlyBoy", x: 1.55, z: 0, turn: -0.05, pose: idle(2) },
  { look: "spikyBoy", x: 4.2, z: 0.2, turn: -0.16, pose: idle(4) },
];
const TALL: Person[] = [
  { look: "girl", x: -1.42, z: 0, turn: 0.08, pose: idle(1) },
  { look: "hero", x: 1.42, z: 0, turn: -0.08, pose: idle(3) },
];

/** Low, close shot with a long lens: sharp friends, melted hallway. */
export const HallwayPortrait = ({
  time,
  voice,
}: {
  time: TimeOfDay;
  voiceName?: string;
  voice?: Voice | null;
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const tall = height > width;
  const night = time === "night";
  const stage = night ? HALLWAY_NIGHT_STAGE : HALLWAY_STAGE;
  const distance = interpolate(frame, [0, durationInFrames - 1], tall ? [16.8, 15.6] : [14, 13]);

  return (
    <AbsoluteFill style={{ backgroundColor: stage.background }}>
      <Stage
        {...stage}
        blur={{ from: distance + 1.6, to: distance + 15, strength: 6 }}
        subject={distance}
      >
        <CameraRig
          position={[0, 2.9, distance]}
          lookAt={[0, tall ? 3.5 : 3, 0]}
          fov={tall ? 38 : 32}
          far={100}
        />
        <Hallway time={time} />
        {night ? (
          // Warm light on the friends, against the blue hall
          <spotLight
            position={[-6, 9, 13]}
            color="#ffc58a"
            intensity={900}
            angle={0.42}
            penumbra={1}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-normalBias={0.03}
            shadow-radius={6}
          />
        ) : null}
        {(tall ? TALL : WIDE).map(({ look, x, z, turn, pose }) => (
          <group key={look} position={[x, 0, z]} rotation={[0, turn, 0]}>
            <BlockCharacter look={look} {...pose(t)} />
          </group>
        ))}
        <Dust center={[0, 3.2, 1]} size={[11, 6, 5]} color={night ? "#bcd0ff" : "#fff3d8"} />
      </Stage>
      <WithVoice voice={voice}>
        {night ? (
          <>
            <Sfx
              sound="wind"
              volume={(s) => interpolate(s, [0, 0.4], [0, 0.8], { extrapolateRight: "clamp" })}
            />
            <Sfx sound="lampBuzz" volume={0.07} />
          </>
        ) : (
          <Sfx
            sound="schoolBell"
            volume={(s) =>
              interpolate(s, [0, 2, 3.8], [0.35, 0.35, 0], { extrapolateRight: "clamp" })
            }
          />
        )}
      </WithVoice>
    </AbsoluteFill>
  );
};
