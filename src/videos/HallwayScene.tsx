import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BlockCharacter } from "../components/BlockCharacter";
import { CameraRig } from "../components/CameraRig";
import type { Tone } from "../components/Effects";
import { MOVES } from "../components/moves";
import { Stage } from "../components/Stage";
import { Sfx, WithVoice } from "../components/Voice";
import { Hallway, HALLWAY_STAGE } from "../sets/Hallway";

const WALK_SPEED = 2.17;
const RUN_SPEED = 5.6;

export const HallwayScene = ({ tone }: { tone?: Tone }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const tall = height > width;
  // The tall frame is narrower, so everyone starts further back.
  const start = tall ? -10 : -5.5;
  const push = interpolate(frame, [0, durationInFrames - 1], [0, 1]);
  const cameraZ = (tall ? 19.5 : 15.2) - push * 0.8;
  const girlZ = tall ? -3 : -0.8;
  const heroZ = start + WALK_SPEED * t;
  // Blur starts just behind whoever is furthest back in the front group.
  const subject = cameraZ - Math.min(girlZ, heroZ);
  const blurFrom = subject + 3.5;

  return (
    <AbsoluteFill style={{ backgroundColor: HALLWAY_STAGE.background }}>
      <Stage
        {...HALLWAY_STAGE}
        blur={{ from: blurFrom, to: tall ? 46 : 42, strength: 3.5 }}
        subject={subject}
        tone={tone}
      >
        <CameraRig
          position={[tall ? 0 : -0.4, 4.1, cameraZ]}
          lookAt={[tall ? 0 : 0.3, tall ? 3.1 : 3.7, -6]}
          fov={tall ? 40 : 37}
          far={100}
        />
        <Hallway />
        {/* Waving beside the open locker */}
        <group position={[-3.1, 0, girlZ]} rotation={[0, 0.45, 0]}>
          <BlockCharacter look="girl" {...MOVES.wave(t % 3)} />
        </group>
        <group position={[tall ? -0.1 : -0.6, 0, heroZ]}>
          <BlockCharacter {...MOVES.walk(t)} />
        </group>
        <group position={[2.75, 0, start - 0.5 + WALK_SPEED * 1.04 * t]}>
          <BlockCharacter look="curlyBoy" {...MOVES.walk(t + 0.5)} headTurn={-0.3} />
        </group>
        <group position={[tall ? 1.5 : 1, 0, start - 14 + RUN_SPEED * 0.9 * t]}>
          <BlockCharacter look="spikyBoy" {...MOVES.run(t)} />
        </group>
      </Stage>
      <WithVoice>
        <Sfx
          sound="schoolBell"
          volume={(s) =>
            interpolate(s, [0, 1.6, 2.8], [0.4, 0.4, 0], { extrapolateRight: "clamp" })
          }
        />
        {/* Each track starts when the first foot lands */}
        <Sfx sound="footstepsWalk" at={0.25} volume={0.8} />
        {/* Gets louder as he catches up */}
        <Sfx
          sound="footstepsRun"
          at={0.15}
          volume={(s) => interpolate(s, [0, 4], [0.12, 0.6], { extrapolateRight: "clamp" })}
        />
      </WithVoice>
    </AbsoluteFill>
  );
};
