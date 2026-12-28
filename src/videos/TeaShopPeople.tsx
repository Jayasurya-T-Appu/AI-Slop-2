import { AbsoluteFill } from "remotion";
import type { ComponentProps } from "react";
import { BlockCharacter, type LegPose, type Pose } from "../components/BlockCharacter";
import type { Vec3 } from "../components/Block";
import { CameraRig } from "../components/CameraRig";
import { Stage } from "../components/Stage";
import { TeaShop, teaShopStage } from "../sets/TeaShop";

type Person = ComponentProps<typeof BlockCharacter> & { at: Vec3; turn?: number };

const LEG: LegPose = { hip: -1.5, knee: 1.4, slide: 0.35 };
const SEATED: Pose = { leftLeg: LEG, rightLeg: LEG };
const HOLD: Pose = { rightArm: [-0.55, 0, -0.1], rightElbow: [-1.15, 0, 0.25] };
const seat = (x: number): Vec3 => [x, 0.8, 0.45];

/** The rest of the line: everybody looks at a phone */
const queue = (["appu", "aunty", "conductor", "oldMan", "girl", "uncle"] as const).map(
  (look, i): Person => ({
    look,
    at: [2.95 + i * 1.7, 0, 0.75 - i * 0.12],
    turn: -0.75,
    expression: "confused",
    blink: 0.3,
    holding: "phone",
    rightArm: [-0.95, 0, 0.2],
    rightElbow: [-0.95, 0, 0.6],
    headNod: 0.14,
    headTurn: i % 2 ? 0.1 : -0.05,
  }),
);

const SCENES: Record<
  "sip" | "together",
  { mood: number; front: "empty" | "bench"; camera: Vec3; lookAt: Vec3; people: Person[] }
> = {
  /** The policeman has tasted the tea */
  sip: {
    mood: 0,
    front: "empty",
    camera: [-8.9, 3.7, 20.4],
    lookAt: [1.05, 4.1, -0.2],
    people: [
      {
        look: "police",
        at: [-0.75, 0, 1.35],
        turn: -0.35,
        expression: "sad",
        talk: { open: 0.75, wide: 0.5 },
        holding: "tea",
        ...HOLD,
        headNod: -0.1,
        headTilt: 0.07,
        leftArm: [-0.5, 0, 0.1],
        leftElbow: [-1.5, 0, -0.5],
      },
      {
        look: "shopMan",
        at: [-1.45, 0.5, -2.5],
        turn: -0.2,
        expression: "winking",
        headTilt: -0.08,
      },
      {
        look: "unni",
        at: [1.15, 0, 0.95],
        turn: -0.55,
        expression: "surprised",
        holding: "phone",
        ...HOLD,
        headTurn: -0.15,
      },
      ...queue,
    ],
  },
  /** Phones away, rain outside, everyone on one bench */
  together: {
    mood: 1,
    front: "bench",
    camera: [0.7, 3.5, 21],
    lookAt: [0.1, 4.5, 0],
    people: [
      {
        look: "uncle",
        at: seat(-2.75),
        turn: 0.16,
        expression: "laughing",
        holding: "tea",
        ...SEATED,
        ...HOLD,
        headTilt: 0.12,
      },
      {
        look: "police",
        at: seat(-0.95),
        turn: 0.05,
        expression: "laughing",
        holding: "tea",
        ...SEATED,
        ...HOLD,
        headNod: -0.14,
        headTilt: -0.06,
      },
      {
        look: "unni",
        at: seat(1.2),
        turn: -0.08,
        expression: "happy",
        holding: "tea",
        ...SEATED,
        ...HOLD,
        headTurn: -0.25,
      },
      {
        look: "shopMan",
        at: seat(2.95),
        turn: -0.18,
        expression: "laughing",
        holding: "tea",
        ...SEATED,
        ...HOLD,
        headTilt: -0.12,
      },
    ],
  },
};

/** Pictures of the people in the tea shop, to see how a scene feels before it is animated. */
export const TeaShopPeople = ({ scene }: { scene: "sip" | "together" }) => {
  const { mood, front, camera, lookAt, people } = SCENES[scene];
  const distance = camera[2];
  return (
    <AbsoluteFill>
      <Stage {...teaShopStage(mood)} blur={{ from: distance + 3, to: distance + 40, strength: 2 }}>
        <CameraRig position={camera} lookAt={lookAt} fov={37} far={420} />
        <TeaShop mood={mood} front={front} tea={false} />
        {/* Soft light on the faces */}
        <spotLight
          position={[-4, 7, 14]}
          color={mood ? "#ffc58a" : "#eef4ff"}
          intensity={mood ? 330 : 420}
          angle={0.5}
          penumbra={1}
        />
        {people.map(({ at, turn = 0, ...person }) => (
          <group key={person.look} position={at} rotation={[0, turn, 0]}>
            <BlockCharacter {...person} />
          </group>
        ))}
      </Stage>
    </AbsoluteFill>
  );
};
