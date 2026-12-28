import { useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { ball, box, merge, type Parts, Solid, tube } from "../components/solid";
import { Bus } from "./Outdoors";
import { Townsperson } from "./Townsfolk";

/** Rooms of the town: a living room, the inside of a bus (in Outdoors.tsx), and a hall where a feast is served on banana leaves. */
export type KeralaRoomSpot = "home" | "hall" | "bus";

const range = (n: number) => new Array(n).fill(0).map((_, i) => i);
const TEAK = "#7a4526";
const TEAK_DARK = "#5a301a";
const LEAF = "#3f9a45";
const LEAF_LIGHT = "#69b85a";

/** Rice, curries and payasam on a banana leaf. The top of the table is at y = 0. */
const leafMeal = (x: number, z = 0): Parts => [
  box([2.1, 0.05, 1.05], LEAF, [x, 0.03, z], undefined, 0.02),
  box([2.12, 0.03, 0.07], LEAF_LIGHT, [x, 0.065, z], undefined, 0),
  ball(0.36, "#fffaf0", [x + 0.12, 0.05, z + 0.16], true),
  ball(0.17, "#e8a21c", [x + 0.12, 0.27, z + 0.16], true),
  ...(
    [
      [-0.82, "#c8442c"],
      [-0.56, "#f0c040"],
      [-0.3, "#8f3f5a"],
      [-0.04, "#f4efe0"],
      [0.22, "#6f9a3a"],
      [0.48, "#d9782c"],
    ] as const
  ).map(([dx, color]) => ball(0.115, color, [x + dx, 0.05, z - 0.3], true)),
  tube([0.27, 0.27, 0.04], "#f3cf7a", [x - 0.58, 0.09, z + 0.2], [0.1, 0, 0.12]),
  tube([0.15, 0.12, 0.26], "#e9edf2", [x + 0.85, 0.17, z + 0.25]),
  tube([0.12, 0.12, 0.02], "#c98a4a", [x + 0.85, 0.3, z + 0.25]),
];

/** A long table with a white cloth. `meals` are the x positions of the leaves. */
export const feastTable = (length: number, meals: number[]) => {
  const top = 1.62;
  const parts: Parts = [
    box([length, 0.12, 1.5], "#fbf8f0", [0, top - 0.06, 0], undefined, 0.04),
    box([length + 0.04, 0.75, 0.06], "#fbf8f0", [0, top - 0.42, 0.74], undefined, 0.02),
    box([length + 0.05, 0.08, 0.07], "#d9a02c", [0, top - 0.72, 0.745], undefined, 0),
    ...[-1, 1].flatMap((s) =>
      [-0.55, 0.55].map((z) =>
        box([0.14, top, 0.14], "#8b8f99", [s * (length / 2 - 0.3), top / 2, z]),
      ),
    ),
  ];
  const food = meals.flatMap((x) => leafMeal(x));
  for (const g of food) g.translate(0, top, 0);
  return merge([...parts, ...food]);
};

const wallFrame = (width: number, wall: string, low: string, trim: string): Parts => [
  box([width, 11, 0.5], wall, [0, 5.5, -0.25], undefined, 0),
  box([width, 1.5, 0.12], low, [0, 0.75, 0.03], undefined, 0),
  box([width, 0.12, 0.16], trim, [0, 1.52, 0.05], undefined, 0),
  ...[-1, 1].flatMap((s) => [
    box([0.5, 11, 30], wall, [(s * width) / 2, 5.5, 14.7], undefined, 0),
    box([0.62, 1.5, 30], low, [(s * width) / 2, 0.75, 14.7], undefined, 0),
  ]),
  box([width, 0.4, 30], "#f3efe6", [0, 10.9, 14.7], undefined, 0),
];

/** Wooden window with iron bars, and light or night behind it */
const gridWindow = (x: number, y: number, dark: boolean): Parts => [
  box([2.9, 3.1, 0.1], dark ? "#24407f" : "#bfe6ff", [x, y, 0.04], undefined, 0),
  ...(dark ? [] : [ball(0.8, "#4a9e50", [x - 0.7, y - 1.1, -0.35])]),
  ...[-1.45, 0, 1.45].map((dx) => box([0.2, 3.4, 0.26], TEAK, [x + dx, y, 0.1])),
  ...[-1.6, 1.6].map((dy) => box([3.3, 0.2, 0.28], TEAK, [x, y + dy, 0.1])),
  ...range(5).map((i) => box([2.9, 0.06, 0.06], "#3b3f4a", [x, y - 1 + i * 0.5, 0.12])),
];

const Home = ({ dark }: { dark: boolean }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const { room, router } = useMemo(() => {
    const cushion = "#c9503f";
    return {
      room: merge([
        ...wallFrame(19, "#cfe3c8", "#8fb58c", TEAK),
        // Red oxide floor, as in many old houses
        box([19, 0.3, 30], "#9c3b30", [0, -0.15, 14.7], undefined, 0),
        ...range(8).flatMap((i) => [
          box([0.03, 0.02, 30], "#7f2d25", [-8 + i * 2.3, 0.005, 14.7], undefined, 0),
        ]),
        box([19, 0.02, 0.03], "#7f2d25", [0, 0.005, 3.4], undefined, 0),
        ...gridWindow(-5.6, 5.4, dark),
        // Door to the kitchen, with a curtain
        box([2.9, 6.6, 0.12], dark ? "#2a2030" : "#e9d6ac", [5.4, 3.3, 0.04], undefined, 0),
        ...[-1.5, 1.5].map((dx) => box([0.3, 6.8, 0.34], TEAK, [5.4 + dx, 3.4, 0.12])),
        box([3.5, 0.34, 0.36], TEAK, [5.4, 6.8, 0.12]),
        ...range(5).map((i) =>
          box([0.34, 5.6, 0.14], i % 2 ? "#e29a3a" : "#f0b85a", [4.25 + i * 0.32, 3.75, 0.2]),
        ),
        // Sofa of teak with red cushions
        box([5.6, 0.3, 2], TEAK, [-0.6, 1.05, 1.5]),
        box([5.6, 0.25, 0.25], TEAK_DARK, [-0.6, 3.1, 0.62]),
        ...[-3.3, 2.1].flatMap((x) => [
          box([0.28, 2.1, 0.28], TEAK_DARK, [x, 1.05, 2.4]),
          box([0.28, 3.2, 0.28], TEAK_DARK, [x, 1.6, 0.6]),
          box([0.34, 0.2, 2.1], TEAK, [x, 2.15, 1.5]),
        ]),
        ...[-2.4, -0.6, 1.2].flatMap((x) => [
          box([1.72, 0.45, 1.7], cushion, [x, 1.42, 1.5], undefined, 0.16),
          box([1.72, 1.35, 0.4], cushion, [x, 2.3, 0.85], [-0.12, 0, 0], 0.16),
        ]),
        // Television on a low cupboard
        box([3, 1.5, 1.2], TEAK, [-7.6, 0.75, 3.6], [0, 0.5, 0]),
        box([2.9, 1.75, 0.16], "#17181f", [-7.6, 2.6, 3.6], [0, 0.5, 0]),
        // Calendar and clock
        box([1.1, 1.5, 0.06], "#fffdf5", [2.2, 6.4, 0.05]),
        box([1.1, 0.4, 0.07], "#c8242c", [2.2, 6.95, 0.06]),
        ...range(12).map((i) =>
          box(
            [0.12, 0.1, 0.02],
            i % 5 ? "#3b3f4a" : "#c8242c",
            [1.85 + (i % 4) * 0.23, 6.5 - Math.floor(i / 4) * 0.22, 0.09],
            undefined,
            0,
          ),
        ),
        tube([0.62, 0.62, 0.14], TEAK_DARK, [-0.6, 7.6, 0.1], [Math.PI / 2, 0, 0], 40),
        tube([0.52, 0.52, 0.16], "#fffdf5", [-0.6, 7.6, 0.11], [Math.PI / 2, 0, 0], 40),
        box([0.05, 0.36, 0.04], "#1d1718", [-0.6, 7.74, 0.2], undefined, 0),
        box([0.28, 0.05, 0.04], "#1d1718", [-0.48, 7.6, 0.2], undefined, 0),
        // Shelf for the router
        box([1.9, 0.14, 0.8], TEAK, [2.2, 4.7, 0.4]),
      ]),
      router: merge([
        box([1.3, 0.3, 0.6], "#f4f6fa", [2.2, 4.93, 0.45], undefined, 0.08),
        ...[-0.5, 0.5].map((dx) =>
          box([0.08, 0.9, 0.08], "#f4f6fa", [2.2 + dx, 5.4, 0.3], [0, 0, -dx * 0.3]),
        ),
      ]),
    };
  }, [dark]);
  const blades = useMemo(
    () =>
      merge([
        tube([0.34, 0.34, 0.3], "#e9e4d8", [0, 0, 0]),
        ...range(3).map((i) => {
          const a = (i * Math.PI * 2) / 3;
          return box(
            [2.5, 0.06, 0.5],
            "#d8d0be",
            [Math.cos(a) * 1.5, -0.05, -Math.sin(a) * 1.5],
            [0, a, 0],
            0.03,
          );
        }),
      ]),
    [],
  );
  return (
    <>
      <Solid geometry={room} roughness={0.6} />
      <Solid geometry={router} roughness={0.35} />
      {range(4).map((i) => (
        <mesh key={i} position={[1.82 + i * 0.25, 4.93, 0.77]}>
          <boxGeometry args={[0.1, 0.08, 0.03]} />
          <meshStandardMaterial
            color="#37e07a"
            emissive="#37e07a"
            emissiveIntensity={Math.sin(t * (7 + i * 3) + i * 2) > -0.2 ? 2.2 : 0.15}
          />
        </mesh>
      ))}
      <group position={[0, 9.7, 5]}>
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 1.2, 12]} />
          <meshStandardMaterial color="#d8d0be" />
        </mesh>
        <group rotation={[0, t * 9, 0]}>
          <Solid geometry={blades} />
        </group>
      </group>
    </>
  );
};

const GUESTS = [
  ["man", "#7fb0dc", "#f2efe6", "#b0754a"],
  ["sari", "#8f3f9e", "#d9527f", "#c98f63"],
  ["tee", "#3f9a5a", "#f4f0e4", "#8f5a38"],
  ["man", "#f2efe6", "#4a4f63", "#b0754a"],
  ["churidar", "#f08a3c", "#fff0d2", "#c98f63"],
  ["sari", "#c9503f", "#e2a53a", "#8f5a38"],
] as const;

/** Feast hall: rows of tables, garlands, and people who eat */
const Hall = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const { room, table } = useMemo(() => {
    const garland = (x0: number, x1: number, y: number, drop: number, z: number): Parts =>
      range(23).map((i) => {
        const p = i / 22;
        return ball(0.17, i % 3 ? "#f29a1c" : "#ffd23c", [
          x0 + (x1 - x0) * p,
          y - Math.sin(p * Math.PI) * drop,
          z,
        ]);
      });
    return {
      room: merge([
        ...wallFrame(30, "#f7ead0", "#d9785a", "#b4452f"),
        ...range(16).flatMap((i) =>
          range(14).map((k) =>
            box(
              [1.96, 0.3, 1.96],
              (i + k) % 2 ? "#e6dcc8" : "#d4c6ab",
              [-15 + i * 2, -0.15, k * 2],
              undefined,
              0,
            ),
          ),
        ),
        // Red cloth with gold on the stage side
        box([12, 7.4, 0.14], "#a3202c", [0, 5.6, 0.06], undefined, 0),
        ...range(13).map((i) => box([0.3, 7.4, 0.2], "#8c1824", [-6 + i, 5.6, 0.1])),
        box([12.4, 0.5, 0.4], "#e2b13c", [0, 9.3, 0.2]),
        ...garland(-6.2, -2, 9, 1.1, 0.5),
        ...garland(-2, 2, 9, 1.1, 0.5),
        ...garland(2, 6.2, 9, 1.1, 0.5),
        ...[-6.2, 6.2].flatMap((x) =>
          range(17).map((i) => ball(0.17, i % 3 ? "#f29a1c" : "#ffd23c", [x, 9 - i * 0.3, 0.5])),
        ),
        ...[-10.5, 10.5].flatMap((x) => gridWindow(x, 5.4, false)),
        // Banana plants at both sides
        ...[-7.6, 7.6].flatMap((x) => [
          tube([0.24, 0.32, 4.6], "#8fae52", [x, 2.3, 0.9]),
          ...range(6).map((i) => {
            const a = (i / 6) * Math.PI * 2;
            return box(
              [2.3, 0.07, 0.75],
              i % 2 ? LEAF : LEAF_LIGHT,
              [x + Math.cos(a) * 0.95, 5 + (i % 2) * 0.35, 1.1 + Math.sin(a) * 0.6],
              [0, -a, 0.45],
              0.03,
            );
          }),
        ]),
      ]),
      table: feastTable(9, [-3.3, -1.1, 1.1, 3.3]),
    };
  }, []);
  return (
    <>
      <Solid geometry={room} roughness={0.75} />
      {[-7.6, 7.6].map((x, side) => (
        <group key={x}>
          <group position={[x, 0, 4.2]}>
            <Solid geometry={table} />
          </group>
          {[-3.3, -1.1, 1.1, 3.3].map((dx, i) => {
            const [kind, main, second, skin] = GUESTS[(i + side * 3) % GUESTS.length];
            return (
              <Townsperson
                key={dx}
                person={{ kind, colors: [main, second, skin], x: x + dx, z: 2.9, chat: true }}
                index={i + side * 4}
                t={t}
              />
            );
          })}
        </group>
      ))}
    </>
  );
};

export const KeralaRoom = ({ spot, dark }: { spot: KeralaRoomSpot; dark: boolean }) => (
  <>
    {/* The roof keeps the sun out, so people get light from the side of the camera */}
    {dark ? null : (
      <pointLight
        position={[-2.5, 5.5, 10]}
        color="#fff0d8"
        intensity={spot === "bus" ? 330 : 260}
        distance={40}
      />
    )}
    <group position={[0, 0, { hall: -9.5, home: -4.6, bus: 0 }[spot]]}>
      {spot === "hall" ? <Hall /> : spot === "bus" ? <Bus dark={dark} /> : <Home dark={dark} />}
    </group>
  </>
);

/** Pass to <Stage>. */
export const MOON_STAGE = {
  background: "#04050d",
  shadowArea: 26,
  bloom: { intensity: 0.45, threshold: 0.85, radius: 0.7 },
  exposure: 1.1,
  vignette: 0.4,
  lighting: {
    keyPosition: [-14, 12, 14] as [number, number, number],
    keyColor: "#fff6e6",
    keyLight: 3.4,
    skyLight: 0.35,
    skyColor: "#8fb2ff",
    groundColor: "#4a4c58",
    fillLight: 0.35,
    fillColor: "#9fc0ff",
    intensity: 0.08,
    shadowBlur: 2,
    sunSize: 0,
  },
};

/** The moon, with the earth in the sky */
export const Moon = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const { ground, stars, earth } = useMemo(() => {
    const r = (key: string) => random(`moon-${key}`);
    const crater = (x: number, z: number, size: number): Parts => [
      tube([size, size * 1.18, 0.34], "#a9abb5", [x, 0.02, z], undefined, 36),
      tube([size * 0.82, size * 0.82, 0.36], "#6d6f7b", [x, 0.02, z], undefined, 36),
    ];
    return {
      ground: merge([
        box([300, 1, 300], "#8d8f9b", [0, -0.5, -90], undefined, 0),
        ...crater(-7, -6, 2.6),
        ...crater(8.5, -10, 3.6),
        ...crater(-15, -22, 5.5),
        ...crater(5, -30, 4.5),
        ...crater(-4.2, 2.6, 0.8),
        ...crater(5, 3.4, 1.1),
        ...range(70).map((i) => {
          const s = 0.15 + r(`s${i}`) ** 3 * 1.3;
          const x = (r(`x${i}`) - 0.5) * 70;
          return ball(
            s,
            i % 2 ? "#a3a5b0" : "#787a86",
            [Math.abs(x) < 4 ? x + 9 : x, s * 0.2, -4 - r(`z${i}`) * 50],
            true,
          );
        }),
        ...range(9).map((i) =>
          ball(9 + r(`h${i}`) * 9, "#747682", [-72 + i * 18, -5, -88 - r(`d${i}`) * 14], true),
        ),
      ]),
      stars: merge(
        range(420).map((i) => {
          const a = (r(`a${i}`) - 0.5) * 2.6;
          const s = 0.18 + r(`q${i}`) ** 4 * 0.7;
          return box(
            [s, s, s],
            i % 5 ? "#ffffff" : "#ffe2a8",
            [Math.sin(a) * 210, 4 + r(`y${i}`) * 150, -Math.cos(a) * 210],
            [0.6, 0.6, 0],
            0,
          );
        }),
      ),
      earth: merge([
        ball(15, "#2f7fd6", [0, 0, 0]),
        ...range(26).map((i) => {
          const a = r(`e${i}`) * Math.PI;
          const b = (r(`f${i}`) - 0.5) * 2.3;
          const land = i % 3;
          return ball(
            land ? 3 + r(`g${i}`) * 2.6 : 2 + r(`g${i}`) * 1.8,
            land ? "#4fae57" : "#f7fbff",
            [
              Math.cos(a) * Math.cos(b) * (land ? 12.4 : 13.6),
              Math.sin(b) * (land ? 12.4 : 13.6),
              Math.sin(a) * Math.cos(b) * (land ? 12.4 : 13.6),
            ],
          );
        }),
      ]),
    };
  }, []);
  return (
    <>
      <Solid geometry={ground} roughness={0.95} wear={MOON_WEAR} />
      <mesh geometry={stars}>
        <meshBasicMaterial vertexColors fog={false} />
      </mesh>
      <group position={[-17, 33, -100]} rotation={[0.25, t * 0.05, 0.3]}>
        <Solid geometry={earth} roughness={0.7} />
      </group>
    </>
  );
};
const MOON_WEAR = { stains: 0.35 };
