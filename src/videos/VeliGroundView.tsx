import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { HeroLight } from "../components/Atmosphere";
import type { Vec3 } from "../components/Block";
import { BlockCharacter, type HeldName } from "../components/BlockCharacter";
import { CameraRig } from "../components/CameraRig";
import type { Expression } from "../components/Faces";
import type { LookName } from "../components/looks";
import { Stage } from "../components/Stage";
import { veliFlight } from "../sets/veliFlight";
import { type TreeTint, VeliGround, type VeliSpot, veliStage } from "../sets/VeliGround";
import { act, type ActionName } from "../story/acting";

type View = { spot: VeliSpot; from: Vec3; look: Vec3; fov: number };
const VIEWS: Record<string, View> = {
  gate: { spot: "gate", from: [0.6, 4, 19], look: [0, 9.6, -16], fov: 52 },
  front: { spot: "front", from: [0.6, 3.6, 19], look: [0, 21.5, -72], fov: 54 },
  under: { spot: "under", from: [0.8, 3, 15], look: [0, 9.6, -14], fov: 56 },
  switch: { spot: "switch", from: [1.4, 3.6, 13], look: [0.8, 5.4, -8], fov: 46 },
  food: { spot: "food", from: [0.8, 4.2, 15], look: [0, 6.4, -12], fov: 48 },
  cricket: { spot: "cricket", from: [0.6, 3.6, 19], look: [0, 19, -62], fov: 54 },
  /** The whole ground from high up */
  world: { spot: "front", from: [44, 66, 142], look: [0, 6, -42], fov: 46 },
};
type Actor = {
  look: LookName;
  action: ActionName;
  face: Expression;
  at: Vec3;
  turn: number;
  holding?: HeldName;
};
const PAIR = (action: ActionName, face: Expression, second: ActionName, other: Expression) =>
  [
    { look: "unni", action, face, at: [-1.6, 0, 0], turn: 0.2 },
    { look: "appu", action: second, face: other, at: [1.6, 0, 0], turn: -0.2 },
  ] as Actor[];
const CAST: Record<string, Actor[]> = {
  gate: PAIR("wave", "happy", "cheer", "happy"),
  front: PAIR("cheer", "surprised", "point", "laughing"),
  under: PAIR("point", "happy", "idle", "surprised"),
  switch: PAIR("shiver", "scared", "idle", "happy"),
  food: PAIR("talk", "happy", "think", "inLove"),
  cricket: [],
  world: [],
};

/** Veli Ground with the big tree. `lit` and `power` are the lights of the tree and of the rest. */
export const VeliGroundView = ({
  spot,
  cast,
  lit,
  power,
  tint,
}: {
  spot: string;
  cast: boolean;
  lit: number;
  power: number;
  tint: TreeTint;
}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const { spot: where, from, look, fov } = VIEWS[spot];
  const world = spot === "world";
  const day = spot === "cricket";
  const stage = veliStage(lit, power, day, tint);
  return (
    <AbsoluteFill>
      <Stage
        {...stage}
        haze={world ? { ...stage.haze, density: 0.0014 } : stage.haze}
        blur={world ? undefined : { from: from[2] + 40, to: from[2] + 170, strength: 1.2 }}
      >
        <CameraRig
          position={[from[0] - t * 0.12, from[1], from[2] - t * 0.3]}
          lookAt={look}
          fov={fov}
          far={800}
        />
        {world || day ? null : (
          <HeroLight
            edge={lit > 0.5 && tint === "gold" ? "#ffe0a0" : "#9ab0ff"}
            edgePower={420}
            warm="#ffd2a4"
            warmPower={120 + 480 * Math.max(power * 0.7, lit)}
          />
        )}
        <VeliGround spot={where} everybody={world} lit={lit} power={power} tint={tint} day={day} />
        {(cast ? CAST[spot] : []).map((a, i) => (
          <group key={i} position={a.at} rotation={[0, a.turn, 0]}>
            <BlockCharacter
              look={a.look}
              holding={a.holding}
              {...act(a.action, { t: t + 0.8, offset: i, beat: 0, speech: 0 })}
              expression={a.face}
            />
          </group>
        ))}
      </Stage>
    </AbsoluteFill>
  );
};

/** Flies to the dark tree, which lights up on the way, and around it */
export const VeliGroundDrone = ({ tint }: { tint: TreeTint }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const lit = interpolate(t, [3.4, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stage = veliStage(lit, 1, false, tint);
  return (
    <AbsoluteFill>
      <Stage {...stage} haze={{ ...stage.haze, density: 0.002 }}>
        <CameraRig {...veliFlight(t)} fov={60} far={800} />
        <VeliGround spot="front" everybody lit={lit} tint={tint} />
      </Stage>
    </AbsoluteFill>
  );
};
