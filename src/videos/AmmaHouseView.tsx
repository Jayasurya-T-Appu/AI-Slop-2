import { AbsoluteFill } from "remotion";
import { BlockCharacter } from "../components/BlockCharacter";
import type { Expression } from "../components/Faces";
import type { LookName } from "../components/looks";
import { act, type ActionName } from "../story/acting";
import type { Vec3 } from "../components/Block";
import { CameraRig } from "../components/CameraRig";
import { Stage } from "../components/Stage";
import { AmmaHouse, ammaHouseStage } from "../sets/AmmaHouse";

const VIEWS: Record<string, { from: Vec3; look: Vec3; fov: number }> = {
  room: { from: [1.2, 4.6, 17.5], look: [0, 4.3, -1], fov: 40 },
  tin: { from: [0.6, 3.9, 5.2], look: [0, 2.6, 0], fov: 37 },
  inside: { from: [0.1, 6.2, 2.6], look: [0, 2.2, 0.05], fov: 36 },
  shirt: { from: [0.2, 3.6, 5.5], look: [0, 3.5, 1], fov: 34 },
  person: { from: [1, 3.7, 15.2], look: [0, 3.35, 1.6], fov: 32 },
  pot: { from: [3.4, 4.4, 4.6], look: [5.5, 1.9, -3], fov: 38 },
};

/** The house, empty or with one person */
export const AmmaHouseView = ({
  mood = 0,
  view = "room",
  look: who,
  action = "idle",
  face = "happy",
  style,
}: {
  mood?: number;
  view?: string;
  look?: LookName;
  action?: ActionName;
  face?: Expression;
  style?: "kerala" | "cosy";
}) => {
  const { from, look, fov } = VIEWS[view];
  const distance = Math.hypot(...from.map((v, i) => v - look[i]));
  return (
    <AbsoluteFill>
      <Stage
        {...ammaHouseStage(mood)}
        blur={{ from: distance + 3, to: distance + 40, strength: 2 }}
      >
        <CameraRig position={from} lookAt={look} fov={fov} far={420} />
        <spotLight
          position={[-4, 7, 14]}
          color={mood > 0.5 ? "#ffddb8" : "#bccfff"}
          intensity={560 - mood * 210}
          angle={0.62}
          penumbra={1}
        />
        {who ? (
          <group position={[0, 0, 1.6]} rotation={[0, 0.06, 0]}>
            <BlockCharacter
              look={who}
              {...act(action, { t: 1, offset: 1, beat: 0, speech: 1 })}
              expression={face}
            />
          </group>
        ) : null}
        <AmmaHouse
          style={style}
          mood={mood}
          lid={0}
          contents={view === "inside"}
          shirt={view === "shirt" ? [0, 3.5, 1] : undefined}
          biscuits={view === "pot"}
        />
      </Stage>
    </AbsoluteFill>
  );
};
