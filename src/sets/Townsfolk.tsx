import { useMemo } from "react";
import type { Vec3 } from "../components/Block";
import { box, merge, type Parts, Solid } from "../components/solid";

/**
 * People in the background of the town. They are simpler than BlockCharacter (five pieces each),
 * so that a crowd stays quick to draw. Do not use them close to the camera.
 */
type Kind = "man" | "tee" | "sari" | "churidar" | "student" | "police";
type Person = {
  kind: Kind;
  /** Main color, second color, skin */
  colors: [string, string, string];
  x: number;
  z: number;
  /** Direction he faces when standing. 0 looks to +z. */
  turn?: number;
  /** Walks along x with this speed. Below 0 he goes to the left. */
  walk?: number;
  /** Moves his hands while talking */
  chat?: boolean;
  size?: number;
};

const HAIR = "#1d1718";
const INK = "#2b2024";
const HIP = 1.15;
const SHOULDER = 2.4;

const buildPerson = ({ kind, colors: [main, second, skin] }: Person) => {
  const woman = kind === "sari" || kind === "churidar";
  const police = kind === "police";
  const body: Parts = [
    box([1.4, 1.45, 0.85], main, [0, 1.9, 0], undefined, 0.18),
    box([0.6, 0.4, 0.55], skin, [0, 2.7, 0]),
    box([1.7, 1.6, 1.55], skin, [0, 3.55, 0], undefined, 0.22),
    // Face
    ...[-1, 1].flatMap((s) => [
      box([0.17, 0.27, 0.06], INK, [s * 0.38, 3.62, 0.78]),
      box([0.3, 0.07, 0.06], HAIR, [s * 0.38, 3.95, 0.78]),
    ]),
    // A smile
    box([0.46, 0.11, 0.06], "#8c2f2f", [0, 3.14, 0.78]),
    ...[-1, 1].map((s) =>
      box([0.17, 0.11, 0.06], "#8c2f2f", [s * 0.27, 3.21, 0.78], [0, 0, s * 0.7]),
    ),
    // Hair
    box([1.84, 0.42, 1.68], HAIR, [0, 4.32, -0.03], undefined, 0.16),
    box([1.82, 1.05, 0.34], HAIR, [0, 3.85, -0.72], undefined, 0.12),
    ...[-1, 1].map((s) => box([0.16, 0.7, 0.95], HAIR, [s * 0.87, 3.95, -0.3])),
  ];
  if (woman)
    body.push(
      box([1.5, 0.3, 0.2], HAIR, [0, 4.15, 0.76]),
      box([0.5, 1.7, 0.34], HAIR, [0, 2.9, -0.86], undefined, 0.14),
      box([0.1, 0.1, 0.06], "#c8242c", [0, 4.0, 0.79]),
    );
  if (kind === "sari")
    body.push(
      box([1.62, 1.35, 1.15], second, [0, 0.82, 0], undefined, 0.16),
      box([1.68, 0.16, 1.2], "#f0c040", [0, 0.2, 0]),
      // The end of the sari over the shoulder
      box([0.5, 1.75, 0.98], second, [0.2, 1.95, 0], [0, 0, 0.5]),
      box([0.52, 1.5, 0.12], second, [0.5, 1.9, -0.5]),
    );
  if (kind === "churidar")
    body.push(
      box([1.55, 1.05, 1], main, [0, 0.98, 0], undefined, 0.14),
      box([1.6, 0.14, 1.05], second, [0, 0.52, 0]),
      ...[-1, 1].map((s) => box([0.26, 1.3, 0.1], second, [s * 0.36, 2, 0.45])),
      box([1.1, 0.22, 0.95], second, [0, 2.62, 0]),
    );
  if (kind === "man")
    body.push(
      box([0.12, 1.3, 0.05], "#f7f3ea", [0, 1.92, 0.43]),
      box([0.95, 0.2, 0.8], main, [0, 2.65, 0]),
      box([0.36, 0.34, 0.05], second, [0.38, 2.15, 0.43]),
    );
  if (kind === "tee") body.push(box([1.1, 0.24, 0.05], second, [0, 2.05, 0.43]));
  if (kind === "student")
    body.push(
      box([1.15, 1.25, 0.6], "#c8342f", [0, 1.95, -0.7], undefined, 0.18),
      ...[-1, 1].map((s) => box([0.18, 1.2, 0.06], "#9c2622", [s * 0.42, 2, 0.43])),
      box([0.22, 0.85, 0.06], "#28406a", [0, 2.05, 0.45]),
    );
  if (police)
    body.push(
      box([1.44, 0.2, 0.9], "#5a3825", [0, 1.35, 0]),
      box([1.95, 0.4, 1.8], "#28406a", [0, 4.55, 0], undefined, 0.14),
      box([1.7, 0.1, 0.6], "#1b2434", [0, 4.4, 0.95]),
      box([0.24, 0.22, 0.08], "#f0c040", [0, 4.58, 0.92]),
    );
  const trousers = kind === "sari" ? skin : police ? main : second;
  const leg = merge([
    box([0.52, 1.05, 0.58], trousers, [0, -0.45, 0]),
    box([0.52, 0.26, 0.85], woman ? skin : "#3a2a26", [0, -1.02, 0.1]),
  ]);
  const arm = (s: number) =>
    merge([
      box([0.4, 0.62, 0.52], main, [s * 0.16, -0.18, 0]),
      box([0.32, 0.8, 0.38], skin, [s * 0.16, -0.72, 0]),
      ...(woman ? [box([0.38, 0.12, 0.44], "#f0c040", [s * 0.16, -0.88, 0])] : []),
    ]);
  return { body: merge(body), leg, left: arm(1), right: arm(-1) };
};

const wrap = (x: number, half: number) =>
  ((((x + half) % (half * 2)) + half * 2) % (half * 2)) - half;

/** One person of the crowd, also for other places */
export const Townsperson = ({ person, index, t }: { person: Person; index: number; t: number }) => {
  const parts = useMemo(() => buildPerson(person), [person]);
  const { walk = 0, chat, x, z, turn = 0, size = 1 } = person;
  const step = walk ? Math.sin(t * Math.abs(walk) * 2.3 + index * 1.7) : 0;
  const idle = Math.sin(t * 1.4 + index * 2.1);
  const talk = chat ? Math.max(0, Math.sin(t * 2.2 + index * Math.PI)) : 0;
  const px = walk ? wrap(x + walk * t, 62) : x;
  const facing = walk ? (Math.sign(walk) * Math.PI) / 2 : turn;
  const swing = person.kind === "sari" ? 0.25 : 0.6;
  return (
    <group
      position={[px, walk ? Math.abs(step) * 0.08 : 0, z]}
      rotation={[0, facing + (walk ? 0 : idle * 0.06), walk ? step * 0.03 : 0]}
      scale={size}
    >
      <Solid geometry={parts.body} />
      {([-1, 1] as const).map((s) => (
        <group key={s} position={[s * 0.36, HIP, 0]} rotation={[s * step * swing, 0, 0]}>
          <Solid geometry={parts.leg} />
        </group>
      ))}
      <group
        position={[0.76, SHOULDER, 0]}
        rotation={[-step * 0.5 - talk * 1.1, 0, 0.1 + talk * 0.2]}
      >
        <Solid geometry={parts.left} />
      </group>
      <group position={[-0.76, SHOULDER, 0]} rotation={[step * 0.5 - talk * 0.4, 0, -0.1]}>
        <Solid geometry={parts.right} />
      </group>
    </group>
  );
};

const [FAIR, BROWN, DARK] = ["#c98f63", "#b0754a", "#8f5a38"];
/** Nobody stands on the left behind the rule board, or between the camera and the characters. */
const STATION_SIDE: Person[] = [
  // On the footpath of the station
  {
    kind: "man",
    colors: ["#f2efe6", "#4a4f63", BROWN],
    x: -6,
    z: -34.6,
    walk: 2.2,
    size: 1.12,
  },
  {
    kind: "sari",
    colors: ["#d9527f", "#8f3f9e", FAIR],
    x: 5,
    z: -33.4,
    walk: -1.7,
    size: 1.05,
  },
  {
    kind: "tee",
    colors: ["#3f9a5a", "#f4f0e4", DARK],
    x: -22,
    z: -33.6,
    walk: 2.5,
    size: 1.1,
  },
  {
    kind: "churidar",
    colors: ["#f08a3c", "#fff0d2", BROWN],
    x: 24,
    z: -34.8,
    walk: -2,
    size: 1.02,
  },
  {
    kind: "man",
    colors: ["#7fb0dc", "#54483f", FAIR],
    x: 38,
    z: -34,
    walk: -2.4,
    size: 1.12,
  },
  {
    kind: "student",
    colors: ["#f7f7f2", "#28406a", BROWN],
    x: -34,
    z: -34.9,
    walk: 2.8,
    size: 0.85,
  },
  {
    kind: "student",
    colors: ["#f7f7f2", "#28406a", DARK],
    x: -36.4,
    z: -33.9,
    walk: 2.8,
    size: 0.88,
  },
  {
    kind: "police",
    colors: ["#c2a26c", "#c2a26c", BROWN],
    x: -4.6,
    z: -31.6,
    turn: 0.25,
    size: 1.15,
  },
  // Beside the tea cart
  {
    kind: "man",
    colors: ["#c9503f", "#3b3f52", DARK],
    x: 4.6,
    z: -31.9,
    turn: 1.1,
    chat: true,
    size: 1.1,
  },
  {
    kind: "tee",
    colors: ["#f0c040", "#d9483b", BROWN],
    x: 10.2,
    z: -31.6,
    turn: -0.9,
    chat: true,
    size: 1.08,
  },
  // Waiting at the crossing
  {
    kind: "churidar",
    colors: ["#2fa39a", "#f7d9e4", FAIR],
    x: -1.4,
    z: -30.9,
    turn: 0.1,
    size: 1,
  },
  {
    kind: "student",
    colors: ["#f7f7f2", "#28406a", BROWN],
    x: 4.1,
    z: -5.4,
    turn: -2.7,
    size: 0.84,
  },
  // On the roundabout
  {
    kind: "sari",
    colors: ["#f0c040", "#2f8f4e", BROWN],
    x: 5.4,
    z: -2.4,
    turn: 0.9,
    chat: true,
    size: 1,
  },
  {
    kind: "man",
    colors: ["#b9a6dc", "#4a4238", FAIR],
    x: 7.8,
    z: -1.8,
    turn: -1.1,
    chat: true,
    size: 1.1,
  },
];
const TERMINAL_SIDE: Person[] = [
  // In front of the big entrance
  {
    kind: "man",
    colors: ["#f2efe6", "#4a4f63", BROWN],
    x: -4.2,
    z: 51,
    turn: 2.4,
    chat: true,
    size: 1.12,
  },
  {
    kind: "sari",
    colors: ["#3f7fb8", "#c8344a", FAIR],
    x: -2,
    z: 50.4,
    turn: -2.6,
    chat: true,
    size: 1.05,
  },
  {
    kind: "tee",
    colors: ["#e8744a", "#fff0d2", DARK],
    x: 4.4,
    z: 50.6,
    turn: 3.1,
    size: 1.1,
  },
  {
    kind: "man",
    colors: ["#8fc7b5", "#3b3f52", FAIR],
    x: -20,
    z: 41,
    walk: 2.3,
    size: 1.12,
  },
  {
    kind: "churidar",
    colors: ["#e76a9b", "#fff3e4", BROWN],
    x: 14,
    z: 41.4,
    walk: -1.9,
    size: 1.02,
  },
  {
    kind: "student",
    colors: ["#f7f7f2", "#28406a", DARK],
    x: -9,
    z: 40.6,
    walk: 2.7,
    size: 0.86,
  },
  {
    kind: "tee",
    colors: ["#4f7fb8", "#f0c040", BROWN],
    x: 34,
    z: 40.8,
    walk: -2.5,
    size: 1.1,
  },
  {
    kind: "man",
    colors: ["#d9b38a", "#54483f", DARK],
    x: -40,
    z: 41.6,
    walk: 2.1,
    size: 1.12,
  },
  // Waiting at the crossing
  {
    kind: "man",
    colors: ["#c9503f", "#3b3f52", FAIR],
    x: -4.3,
    z: 14.2,
    turn: 0.35,
    size: 1.1,
  },
  {
    kind: "churidar",
    colors: ["#7a5bc4", "#f4e2ff", BROWN],
    x: 4,
    z: 13.8,
    turn: -0.3,
    size: 1,
  },
  // On the roundabout
  {
    kind: "police",
    colors: ["#c2a26c", "#c2a26c", BROWN],
    x: -5.4,
    z: 10.6,
    turn: 2.6,
    size: 1.12,
  },
  {
    kind: "sari",
    colors: ["#f08a3c", "#1f8f87", FAIR],
    x: 5.6,
    z: 10.4,
    turn: -2.2,
    chat: true,
    size: 1,
  },
  {
    kind: "tee",
    colors: ["#e9e6da", "#3f7fb8", DARK],
    x: 8,
    z: 9.8,
    turn: 2.3,
    chat: true,
    size: 1.08,
  },
];

export const Townsfolk = ({ side, t }: { side: "station" | "terminal"; t: number }) => (
  <>
    {(side === "station" ? STATION_SIDE : TERMINAL_SIDE).map((person, i) => (
      <Townsperson key={i} person={person} index={i} t={t} />
    ))}
  </>
);

/** Tea cart with a big umbrella, front at +z */
export const buildCart = ({ add }: { add: (...parts: Parts) => void }) => {
  const cups: Vec3[] = [-1.7, -1.1, -0.5].map((x) => [x, 3.15, 0.6]);
  add(
    box([4.6, 1.7, 2.2], "#2f86d6", [0, 1.9, 0]),
    box([4.9, 0.25, 2.5], "#d9dde0", [0, 2.85, 0]),
    box([4.64, 0.3, 2.24], "#f6c12f", [0, 2.2, 0]),
    box([0.2, 5.4, 0.2], "#8b8d92", [0, 5, -0.6]),
    // Kettle, glasses and snacks
    box([0.95, 0.85, 0.9], "#c9ccd0", [1.5, 3.4, 0], undefined, 0.25),
    box([0.5, 0.16, 0.16], "#c9ccd0", [2.1, 3.55, 0], [0, 0, 0.5]),
    box([1.3, 0.9, 0.9], "#e8b45a", [0.3, 3.4, 0], undefined, 0.2),
    ...cups.map((at) => box([0.3, 0.42, 0.3], "#b5703a", at)),
    ...[-1.6, 1.6].flatMap((x) => [
      box([0.5, 1, 0.5], "#24222a", [x, 0.5, 0.9]),
      box([0.5, 1, 0.5], "#24222a", [x, 0.5, -0.9]),
    ]),
    // Umbrella in steps
    ...[0, 1, 2].map((i) =>
      box(
        [6.2 - i * 1.9, 0.5, 5 - i * 1.5],
        i % 2 ? "#f7f3ea" : "#d9343a",
        [0, 7 + i * 0.45, -0.3],
        undefined,
        0.18,
      ),
    ),
  );
};
