import { AbsoluteFill } from "remotion";
import { Block } from "../components/Block";
import { BlockCharacter, type Pose } from "../components/BlockCharacter";
import { CameraRig } from "../components/CameraRig";
import type { LookName } from "../components/looks";
import { MOVES } from "../components/moves";
import { Stage } from "../components/Stage";

const SKY = "#9fd3ea";

const GROUP: { look: LookName; x: number; pose: Pose }[] = [
  { look: "girl", x: -4.35, pose: { ...MOVES.wave(1.5), headTurn: 0.1 } },
  { look: "hero", x: -1.4, pose: { headTurn: 0.05 } },
  { look: "curlyBoy", x: 1.5, pose: { headTilt: -0.05 } },
  {
    look: "spikyBoy",
    x: 4.35,
    pose: { expression: "laughing", headTilt: 0.06, headTurn: -0.1 },
  },
];

/** `view` is the camera angle in radians: 0 is the front, Math.PI the back. */
const KERALA: typeof GROUP = [
  { look: "unni", x: -1.5, pose: MOVES.wave(1.5) },
  { look: "appu", x: 1.5, pose: { expression: "laughing", headTilt: 0.06 } },
];

export const Friends = ({ view, kerala = false }: { view: number; kerala?: boolean }) => (
  <AbsoluteFill style={{ backgroundColor: SKY }}>
    <Stage background={SKY} shadowArea={9}>
      <CameraRig
        position={[Math.sin(view) * 24, 6, Math.cos(view) * 24]}
        lookAt={[0, 2.05, 0]}
        fov={kerala ? 15 : 19.5}
      />
      <Block size={[12.6, 0.5, 4.6]} color="#6dbb4a" position={[0, -0.25, 0]} radius={0.14} />
      <Block size={[12.2, 0.8, 4.3]} color="#9a6a42" position={[0, -0.85, 0]} radius={0.14} />
      {(kerala ? KERALA : GROUP).map(({ look, x, pose }) => (
        <group key={look} position={[x, 0, 0]}>
          <BlockCharacter look={look} {...pose} />
        </group>
      ))}
    </Stage>
  </AbsoluteFill>
);
