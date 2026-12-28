import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { HeroLight } from "../components/Atmosphere";
import type { Vec3 } from "../components/Block";
import { BlockCharacter, type HeldName } from "../components/BlockCharacter";
import { CameraRig } from "../components/CameraRig";
import type { Expression } from "../components/Faces";
import type { LookName } from "../components/looks";
import { Stage } from "../components/Stage";
import { FESTIVAL_DRONE_STAGE, flight } from "../sets/festivalFlight";
import { FESTIVAL_STAGE, type FestivalSpot, Kanakakkunnu } from "../sets/Kanakakkunnu";
import { act, type ActionName } from "../story/acting";

type View = { spot: FestivalSpot; from: Vec3; look: Vec3; fov: number };
const VIEWS: Record<string, View> = {
  gate: { spot: "gate", from: [0.6, 4, 19], look: [0, 8.6, -16], fov: 50 },
  crab: { spot: "crab", from: [1, 3.4, 16], look: [0, 6.6, -10], fov: 48 },
  sea: { spot: "sea", from: [0.8, 3.2, 14], look: [0, 8.4, -14], fov: 52 },
  food: { spot: "food", from: [0.6, 4.4, 13.5], look: [0, 5.6, -12], fov: 48 },
  palace: { spot: "palace", from: [0.6, 3.8, 14.5], look: [0, 7.4, -14], fov: 50 },
  santa: { spot: "santa", from: [0.5, 4, 17.5], look: [0, 8.8, -14], fov: 50 },
  /** The whole festival from high up */
  world: { spot: "sea", from: [52, 74, 172], look: [-9, 0, -24], fov: 46 },
};
type Actor = {
  look: LookName;
  action: ActionName;
  face: Expression;
  at: Vec3;
  turn: number;
  holding?: HeldName;
};
const CAST: Record<string, Actor[]> = {
  gate: [
    { look: "unni", action: "wave", face: "happy", at: [-1.75, 0, 1], turn: 0.15 },
    { look: "appuSwim", action: "shiver", face: "scared", at: [1.95, 0, 0.6], turn: -0.2 },
    { look: "amma", action: "idle", face: "angry", at: [0.15, 0, -4.2], turn: 0 },
  ],
  crab: [
    { look: "unni", action: "laugh", face: "laughing", at: [-1.7, 0, 1.4], turn: 0.3 },
    { look: "appuSwim", action: "cheer", face: "scared", at: [1.4, 0, -1], turn: -0.1 },
  ],
  sea: [
    { look: "unni", action: "point", face: "happy", at: [-1.4, 0, 0], turn: 0.15 },
    { look: "appuSwim", action: "idle", face: "surprised", at: [1.55, 0, 0], turn: -0.15 },
  ],
  food: [
    { look: "appuSwim", action: "think", face: "inLove", at: [1.4, 0, 0.6], turn: -0.2 },
    { look: "unni", action: "talk", face: "happy", at: [-1.5, 0, 0.4], turn: 0.25 },
  ],
  palace: [
    { look: "unni", action: "show", face: "happy", at: [-1.6, 0, 0], turn: 0.2 },
    { look: "appuSwim", action: "idle", face: "surprised", at: [1.6, 0, 0], turn: -0.2 },
  ],
  santa: [
    { look: "unni", action: "cheer", face: "happy", at: [-1.5, 0, 0], turn: 0.1 },
    { look: "appuSwim", action: "wave", face: "happy", at: [1.6, 0, 0], turn: -0.1 },
  ],
  world: [],
};

/** Kanakakkunnu during the festival of lights, empty or with Unni, Appu and Amma */
export const KanakakkunnuView = ({ spot, cast }: { spot: string; cast: boolean }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const { spot: where, from, look, fov } = VIEWS[spot];
  const world = spot === "world";
  const distance = from[2];
  return (
    <AbsoluteFill>
      <Stage
        {...FESTIVAL_STAGE}
        haze={world ? { ...FESTIVAL_STAGE.haze, density: 0.002 } : FESTIVAL_STAGE.haze}
        blur={world ? undefined : { from: distance + 22, to: distance + 110, strength: 1.6 }}
      >
        <CameraRig
          position={[from[0] - t * 0.12, from[1], from[2] - t * 0.3]}
          lookAt={look}
          fov={fov}
          far={600}
        />
        {world ? null : <HeroLight edge="#9ab0ff" edgePower={420} warm="#ffd2a4" warmPower={620} />}
        <Kanakakkunnu spot={where} everybody={world} />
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

/** Flies over the whole festival: 2027, castle, crab, whale, stalls, palace */
export const KanakakkunnuDrone = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const { position, lookAt } = flight(t);
  return (
    <AbsoluteFill>
      <Stage {...FESTIVAL_DRONE_STAGE}>
        <CameraRig position={position} lookAt={lookAt} fov={62} far={700} />
        <Kanakakkunnu spot="sea" everybody />
      </Stage>
    </AbsoluteFill>
  );
};
