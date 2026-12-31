import { Color } from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { CameraRig } from "../components/CameraRig";
import type { ToonActionName } from "../toon/actions";
import { Hen } from "../toon/Hen";
import type { PersonName } from "../toon/people";
import { ToonLane } from "../toon/ToonLane";
import { ToonPerson } from "../toon/ToonPerson";
import { ToonStage } from "../toon/ToonStage";

/** Test of the cartoon look: a boy is proud of the hen on his head. */
export const ToonTest = () => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  return (
    <ToonStage background="#9fd6f5">
      <CameraRig position={[0.1, 1.15, 6]} lookAt={[0, 1.22, 0]} fov={35} far={200} />
      <ToonLane t={t} />
      <ToonPerson who="omana" action="shocked" t={t} position={[-0.6, 0, -0.28]} turn={0.5} mood={{ look: [0.5, -0.3] }} />
      <ToonPerson who="shashi" action="laugh" t={t} position={[0.63, 0, -0.32]} turn={-0.42} />
      <ToonPerson
        who="kuttan"
        action="proud"
        t={t}
        position={[0, 0, 0.35]}
        onHead={<Hen peck={Math.max(0, Math.sin(t * 3.1)) ** 6} turn={0.75} />}
      />
    </ToonStage>
  );
};

const STEP = { line: new Color("#d98a5a") };
const CAST: [PersonName, ToonActionName, number][] = [
  ["muthachan", "walk", 0.5],
  ["maya", "talk", -0.2],
  ["ravi", "run", 0.7],
  ["muthashi", "holdNose", 0],
  ["shashi", "dance", 0],
  ["omana", "walk", 0.6],
  ["ammu", "wave", 0],
  ["kuttan", "run", -0.6],
];
/** Everybody, each with another action. Look here after a change of a body, a cloth or an action. */
export const ToonPeople = () => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  return (
    <ToonStage background="#f7e6c4" shadowArea={4}>
      <CameraRig position={[0, 2.5, 10]} lookAt={[0, 1.62, 0]} fov={36} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshToonMaterial color="#f0cf95" />
      </mesh>
      {CAST.map(([who, action, turn], i) => {
        const back = i < 4;
        return (
          <ToonPerson
            key={who}
            who={who}
            action={action}
            t={t}
            talk={action === "talk" ? Math.abs(Math.sin(t * 11)) : undefined}
            turn={turn}
            position={[((i % 4) - 1.5) * 0.82, back ? 1.75 : 0, back ? -0.6 : 0.6]}
          />
        );
      })}
      {/* The step for the back row */}
      <mesh position={[0, 0.875, -1.1]} receiveShadow castShadow userData={STEP}>
        <boxGeometry args={[6, 1.75, 1.9]} />
        <meshToonMaterial color="#d98a5a" />
      </mesh>
    </ToonStage>
  );
};
