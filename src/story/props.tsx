import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { useMemo } from "react";
import { Block } from "../components/Block";
import { BlockCharacter } from "../components/BlockCharacter";
import { ball, box, merge, type Parts, Solid, tube } from "../components/solid";
import { feastTable } from "../sets/Kerala";
import { Chair } from "../sets/Room";
import { Sign } from "../sets/Town";

const many = (n: number) => new Array(n).fill(0).map((_, i) => i);
/** A set of colored shapes that is built once */
const made = (build: () => Parts) => {
  const Made = () => <Solid geometry={useMemo(() => merge(build()), [])} roughness={0.55} />;
  return Made;
};

/** A heap: `one` makes the piece number i at a place on the slope */
const heap = (
  name: string,
  { count, wide, high }: { count: number; wide: number; high: number },
  one: (i: number, at: [number, number, number], turn: [number, number, number]) => Parts,
) =>
  many(count).flatMap((i) => {
    const r = (k: string) => random(`${name}-${i}-${k}`);
    const out = Math.sqrt(r("out"));
    const a = r("a") * Math.PI * 2;
    return one(
      i,
      [Math.cos(a) * out * wide, (1 - out) ** 0.8 * high + 0.08, Math.sin(a) * out * wide * 0.6],
      [r("x") * 0.9 - 0.45, r("y") * 6, r("z") * 0.9 - 0.45],
    );
  });

const SWEETS = ["#e2312f", "#ffc21f", "#3fae57", "#ff7ab0", "#2f8fe0", "#ff8a1f"];
const SweetHeap = made(() => [
  ball(1, "#d9527f", [0, -0.55, 0], true),
  ...heap("sweet", { count: 420, wide: 2.9, high: 2.1 }, (i, at, turn) => {
    const color = SWEETS[i % SWEETS.length];
    return [
      box([0.34, 0.24, 0.24], color, at, turn, 0.08),
      box([0.62, 0.1, 0.16], i % 2 ? "#fff6df" : color, at, turn, 0.03),
    ];
  }),
]);
const MoneyHeap = made(() => [
  ...heap("money", { count: 430, wide: 3.3, high: 2.3 }, (i, at, turn) => [
    box([0.95, 0.05, 0.46], ["#8fae7a", "#a98fc0", "#d99a5a", "#7fa6c0"][i % 4], at, turn, 0),
    box([0.3, 0.056, 0.3], "#f3ead2", at, turn, 0),
  ]),
]);
const DishHeap = made(() => [
  // Three stacks of steel plates, pots and a bucket of foam
  ...[-1.5, 0.1, 1.5].flatMap((x, s) =>
    many([15, 22, 11][s]).map((i) =>
      tube(
        [0.62, 0.44, 0.1],
        i % 4 === 3 ? "#e9d9b0" : i % 2 ? "#dfe5ec" : "#bcc5d0",
        [x + (random(`dish-${s}-${i}`) - 0.5) * 0.16, 0.08 + i * 0.115, -0.2 + s * 0.12],
        [0, 0, (random(`tilt-${s}-${i}`) - 0.5) * 0.08],
        32,
      ),
    ),
  ),
  tube([0.62, 0.55, 0.8], "#9aa3ae", [-0.75, 0.4, 0.75], undefined, 32),
  tube([0.5, 0.5, 0.7], "#c9653d", [0.85, 0.35, 0.85], undefined, 32),
  ...many(26).map((i) =>
    ball(0.12 + random(`foam-${i}`) * 0.16, "#ffffff", [
      -0.75 + (random(`foam-x${i}`) - 0.5) * 1,
      0.82,
      0.75 + (random(`foam-z${i}`) - 0.5) * 1,
    ]),
  ),
]);
const StallFrame = made(() => [
  box([5, 2, 1.6], "#2f8a7a", [0, 1, 0], undefined, 0.08),
  box([5.3, 0.16, 1.9], "#c9a06a", [0, 2.06, 0], undefined, 0.05),
  ...many(6).map((i) => box([0.7, 1.4, 0.06], "#3fa593", [-2.05 + i * 0.82, 1, 0.81])),
  ...[-2.4, 2.4].flatMap((x) => [box([0.16, 6, 0.16], "#6b4430", [x, 3, -0.7])]),
  // Striped roof
  ...many(11).map((i) =>
    box(
      [0.53, 0.12, 2.9],
      i % 2 ? "#fff6df" : "#d9483b",
      [-2.65 + i * 0.53, 6, 0.2],
      [0.22, 0, 0],
      0.03,
    ),
  ),
  // Boiler, kettle, glasses and a jar of biscuits
  tube([0.5, 0.5, 1.3], "#d8a84a", [-1.6, 2.78, -0.1], undefined, 32),
  ball(0.5, "#e2b85c", [-1.6, 3.4, -0.1], true),
  tube([0.07, 0.07, 0.4], "#8a6a2a", [-1.6, 2.45, 0.5], [Math.PI / 2, 0, 0]),
  ...many(7).flatMap((i) => [
    tube([0.13, 0.1, 0.32], "#b8713a", [-0.65 + i * 0.32, 2.3, 0.35]),
    tube([0.135, 0.13, 0.07], "#f3dfc0", [-0.65 + i * 0.32, 2.49, 0.35]),
  ]),
  tube([0.36, 0.36, 0.75], "#e9c98a", [1.95, 2.5, 0]),
  tube([0.38, 0.38, 0.14], "#d9343a", [1.95, 2.94, 0]),
]);
const BusStop = made(() => [
  box([0.2, 6.2, 0.2], "#8b8f99", [0, 3.1, 0]),
  box([1.1, 0.25, 0.9], "#5b5f6a", [0, 0.12, 0]),
  box([2.9, 1.7, 0.14], "#f4f0e4", [0, 5.3, 0.1], undefined, 0.05),
]);
const Feast = () => (
  <Solid geometry={useMemo(() => feastTable(7.6, [-2.9, 0, 2.9]), [])} roughness={0.6} />
);

const LaundryHeap = made(() => [
  ...heap("laundry", { count: 90, wide: 2.9, high: 1.5 }, (i, at, turn) => [
    box(
      [1.15, 0.2, 0.8],
      ["#5fa8e0", "#f4efe6", "#e2492f", "#ffc21f", "#3fa593", "#8f5bd6"][i % 6],
      at,
      turn,
      0.08,
    ),
  ]),
]);
const Podium = made(() => [
  box([2.3, 2.3, 1.1], "#7a4a2a", [0, 1.15, 0], undefined, 0.08),
  box([2.6, 0.2, 1.4], "#a56a3c", [0, 2.35, 0], undefined, 0.06),
  box([1.7, 1.4, 0.08], "#f0c040", [0, 1.2, 0.56], undefined, 0.05),
  box([1.5, 1.2, 0.1], "#1f8f87", [0, 1.2, 0.58], undefined, 0.05),
  ...[-0.55, 0, 0.55].flatMap((x, i) => [
    tube([0.035, 0.035, 0.7], "#2b2f3a", [x, 2.7, 0.1], [0.25, 0, 0]),
    ball(0.15, ["#e2312f", "#2b2f3a", "#2f8fe0"][i], [x, 3.08, 0.2]),
  ]),
]);
/** Broken asphalt around muddy water, with a rubber duck on it */
const Pothole = made(() => [
  tube([1.95, 2.1, 0.12], "#4a4039", [0, 0.05, 0], undefined, 11),
  tube([1.6, 1.6, 0.06], "#7d5a3a", [0, 0.1, 0], undefined, 32),
  ...many(13).map((i) => {
    const a = (i / 13) * Math.PI * 2;
    return box(
      [0.5, 0.2, 0.36],
      "#5b5049",
      [Math.cos(a) * 1.85, 0.14, Math.sin(a) * 1.85],
      [0, i * 1.3, 0.2],
      0.06,
    );
  }),
  ball(0.42, "#ffd02e", [0.2, 0.36, 0.3]),
  ball(0.27, "#ffd02e", [0.36, 0.84, 0.42]),
  box([0.26, 0.1, 0.24], "#ff8a1f", [0.5, 0.8, 0.66], [0, 0.6, 0], 0.03),
  ball(0.05, "#17181f", [0.32, 0.92, 0.68]),
]);
/** Two rows of policemen who search the washing for a sock */
const PoliceLine = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return [-4.2, -2.1, 0, 2.1, 4.2, -3.1, -1, 1, 3.1].map((x, i) => {
    const s = Math.sin(t * (5 + (i % 3)) + i * 2);
    return (
      <group key={x} position={[x, 0, i < 5 ? 0 : -2.2]}>
        <BlockCharacter
          look="police"
          expression={(["confused", "scared", "surprised"] as const)[i % 3]}
          holding={i % 2 ? undefined : "sock"}
          headTurn={s * 0.35}
          headNod={0.12}
          lean={0.08}
          rightArm={[-0.75, 0, -0.12]}
          rightElbow={[-0.75 + s * 0.15, 0, 0]}
          leftArm={[-0.75 + s * 0.25, 0, 0.1]}
          leftElbow={[-0.8, 0, 0]}
        />
      </group>
    );
  });
};

/** Long comments get two lines of about the same length */
const inTwo = (text: string) => {
  const words = text.split(" ");
  if (text.length < 13 || words.length < 2) return [text];
  const cut = Math.ceil(words.length / 2);
  return [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
};

/** Things that stand on the floor in a shot. Add new ones here. */
export const PROPS = {
  /** A comment card that floats in front of someone. Needs `text`. */
  comment: ({ text = "" }: { text?: string }) => (
    <group position={[0, 1.75, 0]}>
      <Block size={[3.5, 1.05, 0.14]} color="#ffffff" radius={0.07} />
      <mesh position={[-1.32, 0, 0.08]}>
        <circleGeometry args={[0.32, 40]} />
        <meshStandardMaterial color="#8f5bd6" />
      </mesh>
      <mesh position={[-1.32, 0.09, 0.085]}>
        <circleGeometry args={[0.12, 32]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[-1.32, -0.16, 0.085]}>
        <circleGeometry args={[0.2, 32, 0, Math.PI]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <Sign
        lines={inTwo(text).map((line) => ({ text: line, size: 1 }))}
        size={[2.5, 0.9]}
        position={[0.36, 0, 0.085]}
        ink="#17181f"
        paper="#ffffff"
      />
    </group>
  ),
  /** Long table with three banana leaves, for the room spot "hall". People stand behind it: about z 1.3 */
  feast: Feast,
  sweets: SweetHeap,
  money: MoneyHeap,
  dishes: DishHeap,
  laundry: LaundryHeap,
  /** Speaker's stand with microphones. The speaker stands behind it: about z 1.2 */
  podium: Podium,
  pothole: Pothole,
  policeLine: PoliceLine,
  teaStall: () => (
    <>
      <StallFrame />
      <Sign
        lines={[{ text: "ചായ  TEA", size: 1 }]}
        size={[3.8, 0.9]}
        position={[0, 5.35, 1.62]}
        ink="#fff6df"
        paper="#a3202c"
        glow={0.12}
      />
    </>
  ),
  busStop: () => (
    <>
      <BusStop />
      <Sign
        lines={[{ text: "BUS STOP", size: 1 }]}
        size={[2.6, 1.4]}
        position={[0, 5.3, 0.18]}
        ink="#ffffff"
        paper="#1f5fae"
        glow={0.1}
      />
    </>
  ),
  /** Washing on a line between two posts */
  clothesline: () => (
    <group>
      {[-3.3, 3.3].map((x) => (
        <Block
          key={x}
          size={[0.22, 5.4, 0.22]}
          color="#8a5a32"
          position={[x, 2.7, 0]}
          radius={0.06}
        />
      ))}
      <Block size={[6.6, 0.06, 0.06]} color="#f4efe6" position={[0, 5.1, 0]} radius={0.02} />
      {(
        [
          [-2.35, 1.3, 1.7, "#f2efe6"],
          [-0.85, 1.35, 2.2, "#d9527f"],
          [0.75, 1.4, 1.5, "#ffc21f"],
          [2.3, 1.25, 2, "#3f7fb8"],
        ] as const
      ).map(([x, w, h, color], i) => (
        <group key={x} position={[x, 5.1, 0]} rotation={[i % 2 ? 0.05 : -0.04, 0, 0]}>
          <Block size={[w, h, 0.1]} color={color} fabric position={[0, -h / 2, 0]} />
          <Block
            size={[w + 0.02, 0.14, 0.12]}
            color="#fff6df"
            fabric
            position={[0, -h + 0.25, 0]}
          />
          {[-0.42, 0.42].map((p) => (
            <Block key={p} size={[0.1, 0.3, 0.2]} color="#d9343a" position={[p, 0.02, 0]} />
          ))}
        </group>
      ))}
    </group>
  ),
  /** Big poster of a missing sock. Looks best alone, in the camera "wide". */
  sockPoster: () => (
    <group>
      {[-1.5, 1.5].map((x) => (
        <Block key={x} size={[0.2, 5.4, 0.2]} color="#6b4430" position={[x, 2.7, -0.15]} />
      ))}
      <Block size={[3.7, 4.3, 0.16]} color="#fff3d6" position={[0, 3.3, 0]} radius={0.06} />
      <Sign
        lines={[{ text: "കാണാനില്ല!", size: 1 }]}
        size={[3.4, 0.95]}
        position={[0, 4.85, 0.1]}
        ink="#ffffff"
        paper="#e0202e"
        glow={0.12}
      />
      <group position={[-0.15, 2.55, 0.2]} scale={1.35}>
        <Block size={[0.62, 1.35, 0.3]} color="#f4efe6" fabric position={[0, 0.72, 0]} />
        <Block size={[1.1, 0.52, 0.3]} color="#e2312f" fabric position={[0.24, 0.02, 0]} />
        {[0.6, 0.93, 1.26].map((y) => (
          <Block key={y} size={[0.65, 0.16, 0.33]} color="#e2312f" fabric position={[0, y, 0]} />
        ))}
      </group>
      <Sign
        lines={[{ text: "1 SOCK", size: 1 }]}
        size={[2.6, 0.6]}
        position={[0, 1.62, 0.1]}
        ink="#17181f"
        paper="#fff3d6"
      />
    </group>
  ),
  chair: Chair,
  backpack: () => (
    <group rotation={[-1.25, 0, 0]} position={[0, 0.4, 0.4]}>
      <Block size={[1.5, 1.7, 0.7]} color="#ff8a1f" fabric position={[0, 0.8, 0]} radius={0.25} />
      <Block
        size={[1.1, 0.8, 0.3]}
        color="#d96a08"
        fabric
        position={[0, 0.55, 0.42]}
        radius={0.1}
      />
      <Block size={[0.5, 0.18, 0.12]} color="#ffd35c" position={[0, 0.85, 0.58]} radius={0.05} />
      <Block size={[0.5, 0.3, 0.16]} color="#d96a08" position={[0, 1.7, 0]} radius={0.07} />
    </group>
  ),
};
export type PropName = keyof typeof PROPS;
/** Every prop takes the same words, though most have none */
export const drawProp = (name: PropName, text?: string) => {
  const Prop = PROPS[name] as (props: { text?: string }) => React.ReactNode;
  return <Prop text={text} />;
};

/** Drops that fall from a soaked coat, and the puddle around the shoes. */
export const Drips = ({ t, puddle }: { t: number; puddle: boolean }) => (
  <>
    {new Array(22).fill(0).map((_, i) => {
      const r = (k: string) => random(`drip-${i}-${k}`);
      const fall = (t * (1.1 + r("v") * 0.5) + r("p")) % 1;
      const a = r("a") * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 1.05, 2 - fall * fall * 1.95, Math.sin(a) * 0.85]}>
          <boxGeometry args={[0.07, 0.17, 0.07]} />
          <meshStandardMaterial color="#a8dcff" emissive="#5aa8e8" emissiveIntensity={0.35} />
        </mesh>
      );
    })}
    {puddle ? (
      <mesh position={[0, 0.07, 0.15]} scale={[1, 0.03, 0.75]}>
        <sphereGeometry args={[1.75, 48, 16]} />
        <meshStandardMaterial color="#3d74b8" roughness={0.08} transparent opacity={0.7} />
      </mesh>
    ) : null}
  </>
);
