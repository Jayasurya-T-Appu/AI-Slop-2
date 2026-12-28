import { type ReactNode, useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BackSide,
  BoxGeometry,
  BufferAttribute,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  Euler,
  Quaternion,
  RingGeometry,
  Shape,
  ShapeGeometry,
  SphereGeometry,
} from "three";
import type { Vec3 } from "../components/Block";
import { ball, bow, box, merge, type Parts, Solid, tube } from "../components/solid";
import type { Wear } from "../components/wear";
import { Built, buildPalm, type Kit, Sign, TREES } from "./Town";
import { type Item, Many, VILLAGE_STAGES } from "./Village";

/**
 * Kerala tea shop at the side of a road, front toward +z, veranda edge at z = 0. `mood` goes from
 * 0 (cold and gray, lamps off) to 1 (rain outside, warm lamps inside).
 */

const range = (n: number) => new Array(n).fill(0).map((_, i) => i);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const blend = (a: string, b: string, k: number) =>
  `#${new Color(a).lerp(new Color(b), k).getHexString()}`;

/** Pass to <Stage>, with the same mood as the set. */
export const teaShopStage = (mood: number) => ({
  ...VILLAGE_STAGES.morning,
  background: "#8fa0ad",
  shadowArea: 26,
  haze: { color: blend("#a9b8c2", "#50628a", mood), density: 0.0085 },
  bloom: { intensity: 0.55, threshold: 0.86, radius: 0.72 },
  exposure: 1.05,
  vignette: 0.42,
  lighting: {
    keyPosition: [-11, 19, 15] as Vec3,
    keyColor: blend("#dbe8f4", "#8ea6dc", mood),
    keyLight: mix(1.9, 0.85, mood),
    skyColor: blend("#c3d6e6", "#6f8bd0", mood),
    groundColor: blend("#8c8478", "#6b5146", mood),
    skyLight: mix(1.15, 0.8, mood),
    fillLight: mix(0.45, 0.2, mood),
    fillColor: blend("#dfe8f0", "#ffc890", mood),
    intensity: 0.14,
    shadowBlur: 6,
    sunSize: 0,
  },
});

const WOOD = "#7a4a2c";
const DARK_WOOD = "#54301d";
const BRASS = "#d9a03c";
const STEEL = "#c3c8cc";
const WALL_WEAR: Wear = { stains: 0.5, ground: 0.35 };
const WOOD_WEAR: Wear = { stains: 0.42, ground: 0.15 };
const ROAD_WEAR: Wear = { stains: 0.42, cracks: 0.35 };

/** Height of the shop floor, and of the counter */
const FLOOR = 0.5;
const COUNTER = 3;
/** Where the famous tea stands */
export const TEA: Vec3 = [-1.25, COUNTER + 0.06, -1.1];

/** Leans outward by `lean` in the direction `a`, such as leaves around a stem */
const leaning = (lean: number, a: number, twist = 0): Vec3 => {
  const e = new Euler().setFromQuaternion(
    new Quaternion().setFromEuler(new Euler(lean, a, twist, "YXZ")),
  );
  return [e.x, e.y, e.z];
};

const r = (k: string) => random(`tea-${k}`);

// ---------------------------------------------------------------- building

/** Eave (y, z) and the way up the roof */
const EAVE = [7.35, 1.55];
const UP = [0.5, -0.866];
const TILE = new CylinderGeometry(0.2, 0.25, 0.98, 10, 1, false, -Math.PI / 2, Math.PI);
const TILES: Item[] = range(9).flatMap((row) =>
  range(25).map((col): Item => {
    const s = 0.4 + row * 0.8;
    const moss = r(`m${row}-${col}`);
    return {
      position: [
        -5.28 + col * 0.44,
        EAVE[0] + UP[0] * s + r(`y${row}-${col}`) * 0.05,
        EAVE[1] + UP[1] * s,
      ],
      rotation: [-Math.PI / 3 + 0.04, 0, (r(`t${row}-${col}`) - 0.5) * 0.07],
      color:
        moss > 0.93
          ? "#6f7a45"
          : ["#b5533a", "#a5482f", "#c26345", "#98432f", "#ae5a40"][Math.floor(moss * 5.3) % 5],
    };
  }),
);

const buildHouse = (kit: Kit) => {
  const roof = (s: number, drop: number): Vec3 => [
    0,
    EAVE[0] + UP[0] * s - drop * 0.866,
    EAVE[1] + UP[1] * s - drop * 0.5,
  ];
  kit.add(
    // Floor of red cement, with a step
    box([10.6, FLOOR, 8.4], "#93392c", [0, FLOOR / 2, -4.2], undefined, 0.08),
    box([10.64, 0.12, 8.44], "#5f5a56", [0, 0.06, -4.2], undefined, 0),
    box([3, 0.25, 0.9], "#9d4434", [2.6, 0.125, 0.42], undefined, 0.06),
    // Walls: green below, cream above
    box([10, 3, 0.3], "#3f8f86", [0, 2, -6.8], undefined, 0),
    box([10, 0.14, 0.36], "#e9dcb8", [0, 3.52, -6.78], undefined, 0),
    box([10, 7, 0.3], "#e6d3a4", [0, 7, -6.8], undefined, 0),
    ...[-1, 1].flatMap((s) => [
      box([0.3, 3, 4.4], "#3f8f86", [s * 4.95, 2, -4.6], undefined, 0),
      box([0.3, 6, 4.4], "#e6d3a4", [s * 4.95, 6.5, -4.6], undefined, 0),
    ]),
    // Roof boards and rafters
    box([10.9, 0.12, 7.5], "#6a4028", roof(3.6, 0.16), [Math.PI / 6, 0, 0], 0),
    box([10.9, 0.12, 6], "#6a4028", [0, 9.3, -7], [-Math.PI / 6, 0, 0], 0),
    ...range(9).map((i) =>
      box(
        [0.16, 0.26, 7.4],
        DARK_WOOD,
        [-5 + i * 1.25, ...tail(roof(3.6, 0.36))],
        [Math.PI / 6, 0, 0],
      ),
    ),
    // Ridge
    ...range(12).map((i) =>
      tube(
        [0.3, 0.3, 0.96],
        i % 3 ? "#a5482f" : "#b9603f",
        [-5 + i * 0.91, 11.05, -4.75],
        [0, 0, Math.PI / 2],
      ),
    ),
    // Posts and beam of the veranda
    ...[-4.75, 4.75].flatMap((x) => [
      box([0.42, 6.6, 0.42], WOOD, [x, 3.8, -0.45], undefined, 0.07),
      box([0.62, 0.5, 0.62], "#8d8983", [x, FLOOR + 0.25, -0.45], undefined, 0.06),
      box(
        [0.16, 1.4, 0.16],
        WOOD,
        [x - Math.sign(x) * 0.5, 6.4, -0.45],
        [0, 0, Math.sign(x) * -0.78],
      ),
    ]),
    box([10.4, 0.36, 0.36], WOOD, [0, 7.15, -0.45], undefined, 0.06),
    // Shelves on the back wall
    ...[4.35, 5.75].flatMap((y) => [
      box([5.6, 0.14, 0.9], WOOD, [-1.7, y, -6.25], undefined, 0.03),
      ...[-4.2, -1.7, 0.8].map((x) => box([0.12, 0.5, 0.6], DARK_WOOD, [x, y - 0.3, -6.35])),
    ]),
  );
};
const tail = ([, y, z]: Vec3): [number, number] => [y, z];

const buildCounter = (kit: Kit) => {
  kit.add(
    box([5.7, 2.2, 0.16], DARK_WOOD, [-1.65, 1.65, -0.86], undefined, 0),
    // Boards, each with its own color and height
    ...range(12).map((i) =>
      box(
        [0.45, 2.14 + r(`b${i}`) * 0.06, 0.12],
        ["#3f7f94", "#46889a", "#38748a", "#4d8d9c"][Math.floor(r(`c${i}`) * 4)],
        [-4.24 + i * 0.472, 1.64, -0.75],
        [0, 0, (r(`r${i}`) - 0.5) * 0.012],
        0.03,
      ),
    ),
    box([5.8, 0.16, 0.1], "#e0b84a", [-1.65, 2.5, -0.68], undefined, 0.03),
    box([6, 0.18, 1.75], "#a9774a", [-1.65, COUNTER - 0.09, -1.45], undefined, 0.05),
    box([6.04, 0.07, 0.08], "#d3ae7c", [-1.65, COUNTER - 0.08, -0.56], undefined, 0),
    // Table and two benches
    box([2.7, 0.14, 1.3], "#94603a", [3.1, 2.5, -3.6], undefined, 0.04),
    ...[-1.15, 1.15].flatMap((x) =>
      [-0.5, 0.5].map((z) => box([0.16, 2, 0.16], WOOD, [3.1 + x, 1.5, -3.6 + z])),
    ),
    ...[
      [3.05, -1.15, 3],
      [3.1, -5.2, 2.7],
    ].flatMap(([x, z, w]) => [
      box([w, 0.16, 0.8], "#a06a3e", [x, 1.72, z], undefined, 0.05),
      ...[-1, 1].flatMap((s) => [
        box([0.16, 1.2, 0.6], WOOD, [x + s * (w / 2 - 0.3), 1.1, z]),
        box([0.5, 0.12, 0.12], WOOD, [x + s * (w / 2 - 0.55), 1.4, z], [0, 0, s * 0.7]),
      ]),
    ]),
  );
};

// ---------------------------------------------------------------- things

const GLASS_AT: Vec3[] = [
  [-0.55, COUNTER, -1.7],
  [-0.2, COUNTER, -1.55],
  [-0.38, COUNTER, -2],
  [-0.02, COUNTER, -1.95],
  [2.5, 2.57, -3.3],
  [3.6, 2.57, -3.7],
];
const JARS: { at: Vec3; fill: string }[] = [
  ...["#d98a3a", "#f0d9a0", "#8a4a26", "#e25a4a", "#e9b84a"].map((fill, i) => ({
    at: [-3.9 + i * 0.98, 4.42, -6.2] as Vec3,
    fill,
  })),
  ...["#7fae4a", "#c9682f", "#f2e2b8", "#a04a2a"].map((fill, i) => ({
    at: [-3.5 + i * 1.15, 5.82, -6.2] as Vec3,
    fill,
  })),
];

const buildThings = (kit: Kit) => {
  const [bx, by, bz] = [-3.75, COUNTER, -1.5];
  kit.add(
    // Boiler of brass
    tube([0.62, 0.68, 0.32], "#4b4541", [bx, by + 0.16, bz], undefined, 28),
    tube([0.6, 0.56, 1.5], BRASS, [bx, by + 1.05, bz], undefined, 32),
    ...[0.42, 1.02, 1.7].map((y) =>
      tube([0.63, 0.63, 0.09], "#f0c265", [bx, by + y, bz], undefined, 32),
    ),
    ball(0.58, "#c98e30", [bx, by + 1.78, bz], true),
    tube([0.17, 0.2, 0.7], "#a87426", [bx, by + 2.5, bz]),
    tube([0.27, 0.17, 0.16], "#f0c265", [bx, by + 2.9, bz]),
    tube([0.07, 0.07, 0.42], "#f0c265", [bx, by + 0.62, bz + 0.72], [Math.PI / 2, 0, 0]),
    box([0.08, 0.28, 0.1], "#8a2f22", [bx, by + 0.78, bz + 0.84]),
    ...[-1, 1].map((s) =>
      bow(0.2, 0.05, "#8a5a20", [bx + s * 0.62, by + 1.3, bz], [0, 0, s * -Math.PI * 0.5]),
    ),
    // Milk pot, ladle and strainer
    tube([0.44, 0.36, 0.55], STEEL, [1.95, 2.57 + 0.28, -3.6], undefined, 26),
    tube([0.39, 0.39, 0.04], "#fff6e2", [1.95, 2.57 + 0.55, -3.6], undefined, 26),
    tube([0.03, 0.03, 1], "#8b9094", [2.2, 2.57 + 0.75, -3.6], [0, 0, -0.5]),
    // Tea in the other glasses
    ...GLASS_AT.map(([x, y, z]) => tube([0.12, 0.1, 0.3], "#b8652c", [x, y + 0.18, z])),
    // What is in the jars, and their lids
    ...JARS.flatMap(({ at: [x, y, z], fill }, i): Parts => [
      ...range(11).map((k) =>
        ball(0.12, fill, [
          x + Math.cos(k * 2.4) * 0.16,
          y + 0.13 + (k % 4) * 0.15,
          z + Math.sin(k * 2.4) * 0.16,
        ]),
      ),
      tube([0.33, 0.33, 0.14], i % 2 ? "#c8372f" : "#2f6fb0", [x, y + 0.92, z], undefined, 24),
    ]),
    // Snacks in the cabinet: banana fritters and vada
    box([1.5, 0.08, 0.9], STEEL, [0.45, by + 0.04, -1.35], undefined, 0.02),
    box([1.4, 0.05, 0.8], STEEL, [0.45, by + 0.7, -1.35], undefined, 0.02),
    ...range(8).map((i) =>
      box(
        [0.55, 0.13, 0.17],
        i % 2 ? "#dd9330" : "#eaa83f",
        [0.05 + (i % 4) * 0.27, by + 0.15 + Math.floor(i / 4) * 0.12, -1.25 - (i % 2) * 0.12],
        [0, 1.1 + r(`f${i}`) * 0.5, 0],
        0.06,
      ),
    ),
    ...range(5).flatMap((i) => [
      bow(0.1, 0.06, "#b36a2c", [0 + i * 0.23, by + 0.78, -1.2], [Math.PI / 2, 0, 0]),
      bow(0.1, 0.06, "#b36a2c", [0 + i * 0.23, by + 0.78, -1.2], [Math.PI / 2, 0, Math.PI]),
    ]),
    ...[-0.75, 0.75].flatMap((x) =>
      [-0.43, 0.43].map((z) => box([0.05, 1.3, 0.05], WOOD, [0.45 + x, by + 0.65, -1.35 + z])),
    ),
    box([1.62, 0.07, 1], WOOD, [0.45, by + 1.32, -1.35], undefined, 0.02),
    // Radio on the cabinet
    box([0.95, 0.58, 0.34], "#7d2f24", [0.4, by + 1.66, -1.35], undefined, 0.07),
    box([0.5, 0.4, 0.04], "#e2c98f", [0.24, by + 1.66, -1.17], undefined, 0.02),
    ...range(5).map((i) =>
      box([0.44, 0.025, 0.05], "#8a6a3c", [0.24, by + 1.53 + i * 0.065, -1.16], undefined, 0),
    ),
    ...[1.76, 1.55].map((y) =>
      tube([0.07, 0.07, 0.06], "#f3e6c4", [0.7, by + y, -1.16], [Math.PI / 2, 0, 0]),
    ),
    tube([0.015, 0.015, 0.9], STEEL, [0.75, by + 2.3, -1.4], [0, 0, -0.35]),
    // Clock and calendar
    tube([0.5, 0.5, 0.1], "#5a301a", [2.2, 6, -6.6], [Math.PI / 2, 0, 0], 30),
    tube([0.42, 0.42, 0.12], "#fbf6e8", [2.2, 6, -6.59], [Math.PI / 2, 0, 0], 30),
    box([0.04, 0.3, 0.03], "#222222", [2.2, 6.12, -6.51]),
    box([0.24, 0.04, 0.03], "#222222", [2.3, 6, -6.51]),
    box([1, 1.4, 0.05], "#fbf6e8", [3.6, 5.2, -6.6], undefined, 0),
    box([1, 0.6, 0.06], "#d8453a", [3.6, 5.6, -6.59], undefined, 0),
    ...range(20).map((i) =>
      box(
        [0.1, 0.07, 0.02],
        i % 5 ? "#4b4f5c" : "#d8453a",
        [3.24 + (i % 5) * 0.18, 5.12 - Math.floor(i / 5) * 0.15, -6.56],
        undefined,
        0,
      ),
    ),
    // Water pot of clay, soda crate and firewood by the counter
    ball(0.5, "#a8573a", [1.75, FLOOR + 0.48, -0.95]),
    tube([0.26, 0.3, 0.3], "#b8664a", [1.75, FLOOR + 1.05, -0.95], undefined, 24),
    ball(0.22, STEEL, [1.75, FLOOR + 1.18, -0.95], true),
  );
};

/** Box with the phones of everybody. Its foot is at the origin. */
const buildPhoneBox = (kit: Kit) => {
  kit.add(
    box([1.5, 0.62, 0.72], "#e0a93a", [0, 0.31, 0], undefined, 0.05),
    ...[-0.72, 0.72].map((x) => box([0.1, 0.66, 0.76], "#b98025", [x, 0.32, 0], undefined, 0.03)),
    box([1.3, 0.04, 0.5], "#3a2418", [0, 0.62, 0], undefined, 0),
    ...range(5).map((i) =>
      box(
        [0.27, 0.62, 0.05],
        ["#1d2029", "#2f5fa8", "#c94a5a", "#e8e8ec", "#2c7a5a", "#1d2029"][i],
        [-0.32 + i * 0.16, 0.86 - (i % 2) * 0.08, -0.05 + (i % 3) * 0.1],
        [0.1, 0.3 - i * 0.12, (i - 2) * -0.13],
        0.03,
      ),
    ),
  );
};

const buildOutside = (kit: Kit) => {
  kit.add(
    // Plants in old oil tins
    ...[
      [-4.75, 0.95, "#c9a227", 0.9],
      [-3.75, 1.2, "#b8432f", 0.7],
      [-5.6, 0.7, "#3f7f94", 1.15],
    ].flatMap(([x, z, tin, tall], n): Parts => [
      tube([0.36, 0.34, 0.75], tin as string, [x as number, 0.38, z as number], undefined, 22),
      ...[0.15, 0.62].map((y) =>
        tube([0.375, 0.375, 0.04], "#e8dfc8", [x as number, y, z as number], undefined, 22),
      ),
      tube([0.32, 0.32, 0.03], "#4a3024", [x as number, 0.75, z as number], undefined, 22),
      ...range(30).map((i) => {
        const a = i * 2.4 + n;
        const lean = 0.15 + (i % 5) * 0.2;
        const long = (tall as number) * (0.8 + r(`p${n}${i}`) * 0.5);
        return box(
          [0.13, long, 0.04],
          ["#3f8f45", "#56a850", "#2f7a3f", "#79ba55"][i % 4],
          [
            (x as number) + Math.sin(a) * lean * long * 0.5,
            0.76 + long * 0.42,
            (z as number) + Math.cos(a) * lean * long * 0.5,
          ],
          leaning(lean, a),
          0.02,
        );
      }),
      ...range(n === 1 ? 7 : 0).map((i) =>
        ball(0.1, "#ff5f7a", [
          (x as number) + Math.sin(i * 2.1) * 0.35,
          1.35 + (i % 3) * 0.14,
          (z as number) + Math.cos(i * 2.1) * 0.35,
        ]),
      ),
    ]),
    // Red bucket
    tube([0.4, 0.3, 0.62], "#d23b34", [-2.2, 0.31, 0.75], undefined, 24),
    tube([0.35, 0.35, 0.03], "#8fb7cc", [-2.2, 0.56, 0.75], undefined, 24),
    bow(0.4, 0.025, "#d8d8d8", [-2.2, 0.62, 0.75], [0.7, 0.2, 0]),
  );
};

const buildStool = (kit: Kit) => {
  kit.add(
    // Stool
    box([0.85, 0.12, 0.7], "#a8713f", [0.55, 1.15, 0.95], [0, 0.3, 0], 0.04),
    ...[-0.3, 0.3].flatMap((x) =>
      [-0.22, 0.22].map((z) => box([0.1, 1.1, 0.1], WOOD, [0.55 + x, 0.56, 0.95 + z])),
    ),
  );
};
/** Long bench in front of the counter, under the edge of the roof. Its seat is at y = 1.3. */
const buildLongBench = (kit: Kit) => {
  kit.add(
    ...[0, 1, 2].map((i) =>
      box([7.6, 0.14, 0.34], ["#a8713f", "#9a6436", "#b07a48"][i], [0.1, 1.23, 0.25 + i * 0.36]),
    ),
    ...[-3.3, 0.1, 3.5].flatMap((x) => [
      box([0.2, 1.16, 0.2], WOOD, [x, 0.58, 0.28]),
      box([0.2, 1.16, 0.2], WOOD, [x, 0.58, 0.94]),
      box([0.14, 0.14, 0.8], WOOD, [x, 0.5, 0.6]),
    ]),
  );
};

const wheel = (x: number): Parts => [
  bow(0.98, 0.065, "#25262b", [x, 1.05, 0]),
  bow(0.98, 0.065, "#25262b", [x, 1.05, 0], [0, 0, Math.PI]),
  bow(0.9, 0.03, STEEL, [x, 1.05, 0]),
  bow(0.9, 0.03, STEEL, [x, 1.05, 0], [0, 0, Math.PI]),
  tube([0.09, 0.09, 0.2], STEEL, [x, 1.05, 0], [Math.PI / 2, 0, 0]),
  ...range(9).map((i) =>
    tube([0.012, 0.012, 1.8], "#aeb4b8", [x, 1.05, 0], [0, 0, (i * Math.PI) / 9], 5),
  ),
];
/** A bar between two points, seen from the side */
const bar = (a: [number, number], b: [number, number], color: string, thick = 0.05) =>
  tube(
    [thick, thick, Math.hypot(b[0] - a[0], b[1] - a[1])],
    color,
    [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0],
    [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2],
    10,
  );
const buildBicycle = (kit: Kit) => {
  const green = "#1f5a48";
  kit.add(
    ...wheel(-1.3),
    ...wheel(1.3),
    bar([-1.3, 1.05], [-0.15, 0.95], green),
    bar([-1.3, 1.05], [-0.5, 2.2], green),
    bar([-0.15, 0.95], [-0.55, 2.45], green),
    bar([-0.5, 2.2], [0.85, 2.3], green),
    bar([-0.15, 0.95], [0.9, 2.1], green),
    bar([0.8, 2.75], [1.3, 1.05], green),
    box([0.65, 0.16, 0.34], "#5a3420", [-0.62, 2.55, 0], undefined, 0.07),
    tube([0.035, 0.035, 1], STEEL, [0.78, 2.8, 0], [Math.PI / 2, 0, 0]),
    ...[-0.5, 0.5].map((z) =>
      tube([0.055, 0.055, 0.3], "#25262b", [0.66, 2.8, z], [0, 0, Math.PI / 2]),
    ),
    box([0.85, 0.05, 0.42], STEEL, [-1.35, 2.2, 0], undefined, 0.02),
    bow(1.1, 0.03, green, [-1.3, 1.05, 0]),
    bow(1.1, 0.03, green, [1.3, 1.05, 0]),
    ball(0.13, "#f4efdc", [1.02, 2.5, 0]),
    tube([0.17, 0.17, 0.05], "#8d9296", [-0.15, 0.95, 0.08], [Math.PI / 2, 0, 0]),
    box([0.24, 0.06, 0.18], "#25262b", [0.1, 0.72, 0.2]),
  );
};

const CAT = merge([
  ball(0.42, "#e59a45", [0, 0.02, 0], true),
  ball(0.33, "#e59a45", [0.32, 0.02, 0.05], true),
  ball(0.25, "#eba655", [-0.43, 0.2, 0.18]),
  ...[-1, 1].map((s) =>
    tube([0, 0.09, 0.17], "#d98a35", [-0.45 + s * 0.13, 0.46, 0.17], [0, 0, s * -0.2], 4),
  ),
  ball(0.09, "#fff1dc", [-0.49, 0.15, 0.4]),
  ...[-1, 1].map((s) => box([0.09, 0.02, 0.02], "#5a3018", [-0.46 + s * 0.11, 0.24, 0.42])),
  ...range(4).map((i) =>
    box([0.05, 0.02, 0.5], "#b86a24", [-0.1 + i * 0.17, 0.41 - Math.abs(i - 1) * 0.05, 0]),
  ),
  bow(0.42, 0.075, "#d98a35", [0.05, 0.08, 0.12], [Math.PI / 2, 0, 0]),
]);

const BANANAS = merge([
  tube([0.05, 0.06, 1.7], "#5f7a35", [0, -0.75, 0]),
  ...range(6).flatMap((row) =>
    range(9).map((i) => {
      const a = (i / 9) * Math.PI * 2 + row * 0.35;
      const w = 0.3 - row * 0.02;
      return box(
        [0.13, 0.5, 0.14],
        ["#f2c62f", "#e8b52a", "#f7d650", "#c9b83a"][(i + row) % 4],
        [Math.sin(a) * w, -0.4 - row * 0.27, Math.cos(a) * w],
        leaning(-0.75, a),
        0.06,
      );
    }),
  ),
]);

const PAPERS = merge(
  range(3).flatMap((i): Parts => {
    const x = -0.95 + i * 0.95;
    return [
      box([0.8, 1.05, 0.03], "#efe8d4", [x, -0.52, 0], [0.06, 0, (i - 1) * 0.03], 0),
      box([0.68, 0.14, 0.04], "#2f2c2a", [x, -0.14, 0.01], [0.06, 0, (i - 1) * 0.03], 0),
      box(
        [0.32, 0.34, 0.04],
        ["#c96a4a", "#4a7f9c", "#7a9a52"][i],
        [x - 0.18, -0.45, 0.03],
        [0.06, 0, 0],
        0,
      ),
      ...range(6).map((k) =>
        box(
          [k < 3 ? 0.3 : 0.68, 0.035, 0.04],
          "#8d877a",
          [k < 3 ? x + 0.18 : x, -0.32 - k * 0.12, 0.03],
          [0.06, 0, 0],
          0,
        ),
      ),
      box([0.07, 0.15, 0.08], "#c8372f", [x, 0, 0]),
    ];
  }),
);

// ---------------------------------------------------------------- surroundings

const GROUND = merge([
  box([260, 1, 300], "#5f8f4c", [0, -0.6, -70], undefined, 0),
  // Road in front, and red earth up to the shop
  box([120, 1, 11], "#5b5f66", [0, -0.56, 12.5], undefined, 0),
  box([120, 1, 9], "#a5684a", [0, -0.5, 2.6], undefined, 0),
  ...range(12).map((i) =>
    box([2.4, 0.02, 0.22], "#d9d4c4", [-26 + i * 4.6, -0.05, 12.2], undefined, 0),
  ),
  ...range(70).map((i) =>
    ball(
      0.025 + r(`s${i}`) ** 2 * 0.07,
      i % 3 ? "#8a6a58" : "#b59a86",
      [(r(`sx${i}`) - 0.5) * 22, 0, 0.6 + r(`sz${i}`) * 6],
      true,
    ),
  ),
  ...range(170).map((i) => {
    const s = i % 2 ? 1 : -1;
    return box(
      [0.16, 0.45 + r(`g${i}`) * 0.7, 0.06],
      ["#4f8f42", "#6fae4f", "#3f7d3c"][i % 3],
      [s * (5.7 + r(`gx${i}`) * 5), 0.22, 0.4 - r(`gz${i}`) * 9],
      [(r(`ga${i}`) - 0.5) * 0.5, r(`gt${i}`) * 3, (r(`gb${i}`) - 0.5) * 0.6],
      0,
    );
  }),
  ...range(9).map((i) =>
    ball(24 + r(`h${i}`) * 14, i % 2 ? "#4f7f62" : "#456f5a", [-120 + i * 30, -12, -140], true),
  ),
]);

/** Banana plant with long torn leaves */
const buildBananaPlant = (kit: Kit) => {
  kit.add(
    tube([0.28, 0.4, 4.2], "#8fa055", [0, 2.1, 0]),
    ...range(8).flatMap((i): Parts => {
      const a = i * 2.4;
      return range(7).map((k) => {
        const u = k / 6;
        const out = 0.3 + u * 2.7;
        return box(
          [1.05 * Math.sin((0.16 + u * 0.8) * Math.PI) + 0.12, 0.05, 0.5],
          k % 2 ? "#5aa548" : "#4b9441",
          [Math.sin(a) * out, 4.2 + Math.sin(u * 2.5) * 1.6 - u * 0.9, Math.cos(a) * out],
          leaning(1.1 * (u - 0.35), a, (r(`l${i}${k}`) - 0.5) * 0.25),
          0,
        );
      });
    }),
  );
};
const buildLaneWall = (kit: Kit) => {
  kit.add(
    ...range(8).flatMap((i) =>
      range(3).map((k) =>
        box(
          [1.16, 0.56, 0.6],
          ["#a8553c", "#99492f", "#b5644a"][(i * 2 + k) % 3],
          [-4.2 + i * 1.2 + (k % 2) * 0.3, 0.28 + k * 0.58, 0],
          undefined,
          0.05,
        ),
      ),
    ),
    box([10, 0.18, 0.8], "#c9bca2", [0, 1.85, 0]),
    ...range(14).map((i) =>
      ball(0.3 + r(`w${i}`) * 0.3, i % 2 ? "#4f8f42" : "#5fa04c", [-4.6 + i * 0.7, 1.95, -0.2]),
    ),
  );
};

// ---------------------------------------------------------------- weather and light

const DROP = new BoxGeometry(0.013, 0.95, 0.013);
const RIPPLE = new RingGeometry(0.75, 1, 20).rotateX(-Math.PI / 2);

const ShopRain = ({ t, mood }: { t: number; mood: number }) => {
  const { drops, ripples } = useMemo(() => {
    const drops: Item[] = [];
    range(1100).forEach((i) => {
      const y = 22 - ((r(`ry${i}`) * 23 + t * (26 + r(`rv${i}`) * 8)) % 23);
      const x = (r(`rx${i}`) - 0.5) * 34 + y * 0.08;
      const z = 15 - r(`rz${i}`) * 34;
      // It stays dry under the roof
      if (Math.abs(x) < 5.7 && z < 1.8 && z > -11 && y < 11.5) return;
      // Only a little in front of the shop, so that signs and faces stay clear
      if (Math.abs(x) < 6 && z >= 1.8 && y < 11.5 && i % 4) return;
      drops.push({ position: [x, y, z], rotation: [0, 0, -0.08], color: "#d4e4ff" });
    });
    // Water that runs off the edge of the roof
    range(25).forEach((i) =>
      range(i % 3 ? 1 : 3).forEach((k) => {
        const u = (r(`d${i}${k}`) + t * 1.5) % 1;
        drops.push({
          position: [-5.28 + i * 0.44, 7.25 - 7.2 * u * u, 1.72],
          scale: [1.7, 0.35 + u * 0.4, 1.7],
          color: "#eef6ff",
        });
      }),
    );
    const ripples = range(150).map((i): Item => {
      const life = t * 1.9 + r(`q${i}`);
      const n = Math.floor(life);
      const u = life - n;
      const edge = i < 50;
      return {
        position: [
          (r(`qx${i}-${n}`) - 0.5) * (edge ? 11 : 24),
          0.03,
          edge ? 1.6 + r(`qz${i}-${n}`) * 0.3 : 2 + r(`qz${i}-${n}`) * 11,
        ],
        scale: [0.05 + u * 0.32, 1, 0.05 + u * 0.32],
        color: blend("#ffffff", "#5b6470", u),
      };
    });
    return { drops, ripples };
  }, [t]);
  return mood > 0.01 ? (
    <>
      <Many geometry={DROP} items={drops} opacity={0.3 * mood} />
      <Many geometry={RIPPLE} items={ripples} opacity={0.22 * mood} />
    </>
  ) : null;
};

const SKY = (() => {
  const g = new SphereGeometry(220, 32, 24);
  const p = g.getAttribute("position");
  const colors = new Float32Array(p.count * 3);
  const c = new Color();
  for (let i = 0; i < p.count; i++) {
    c.set("#f2f4f2").lerp(new Color("#8b9db0"), Math.min(1, Math.max(0, p.getY(i) / 120)));
    c.toArray(colors, i * 3);
  }
  g.setAttribute("color", new BufferAttribute(colors, 3));
  return g;
})();

const softDot = () => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const c = canvas.getContext("2d");
  if (!c) throw new Error("No canvas for the steam");
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,0.85)");
  g.addColorStop(0.45, "rgba(255,255,255,0.3)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  return new CanvasTexture(canvas);
};

const Steam = ({
  at: [x, y, z],
  size,
  height,
  t,
  strength,
}: {
  at: Vec3;
  size: number;
  height: number;
  t: number;
  strength: number;
}) => {
  const dot = useMemo(softDot, []);
  return (
    <>
      {range(9).map((i) => {
        const u = (t * 0.42 + i / 9) % 1;
        const s = size * (0.5 + u * 1.7);
        return (
          <mesh
            key={i}
            position={[
              x + Math.sin(u * 5 + i * 1.7) * size * 0.45 * u + u * size * 0.4,
              y + u * height,
              z + i * 0.004,
            ]}
            rotation={[0, 0, i + u]}
            renderOrder={4}
          >
            <planeGeometry args={[s, s]} />
            <meshBasicMaterial
              map={dot}
              transparent
              depthWrite={false}
              opacity={strength * Math.sin(Math.PI * u) * (1 - u * 0.35)}
            />
          </mesh>
        );
      })}
    </>
  );
};

/** Clear glass: only its shine and its edge are visible */
const Clear = ({ children, opacity = 0.22 }: { children: ReactNode; opacity?: number }) => (
  <mesh renderOrder={3}>
    {children}
    <meshStandardMaterial
      color="#e6f4f5"
      transparent
      opacity={opacity}
      roughness={0.06}
      metalness={0.1}
      envMapIntensity={5}
      side={DoubleSide}
      depthWrite={false}
    />
  </mesh>
);

const SAUCER = merge([
  tube([0.42, 0.28, 0.07], "#f6f1e4", [0, -0.025, 0], undefined, 72),
  tube([0.44, 0.42, 0.03], "#c8372f", [0, 0.015, 0], undefined, 72),
]);

const FamousTea = ({ glow }: { glow: number }) => (
  <group position={TEA}>
    <Solid geometry={SAUCER} roughness={0.38} />
    <mesh position={[0, 0.36, 0]}>
      <cylinderGeometry args={[0.2, 0.155, 0.56, 36]} />
      <meshStandardMaterial
        color="#b86518"
        emissive="#e87a10"
        emissiveIntensity={0.16 + glow * 0.3}
        roughness={0.25}
      />
    </mesh>
    {/* Foam of a tea that was poured from high up */}
    <mesh position={[0, 0.66, 0]} castShadow>
      <cylinderGeometry args={[0.206, 0.2, 0.07, 36]} />
      <meshStandardMaterial color="#f3d3a0" roughness={0.9} />
    </mesh>
    {range(60).map((i) => {
      const a = i * 2.4;
      const d = 0.185 * Math.sqrt((i + 0.5) / 60);
      return (
        <mesh key={i} position={[Math.sin(a) * d, 0.692, Math.cos(a) * d]} scale={[1, 0.45, 1]}>
          <sphereGeometry args={[0.009 + r(`foam${i}`) ** 2 * 0.026, 12, 8]} />
          <meshStandardMaterial color={i % 3 ? "#fbe6c2" : "#eec38a"} roughness={0.7} />
        </mesh>
      );
    })}
    <group position={[0, 0.42, 0]}>
      <Clear opacity={0.12}>
        <cylinderGeometry args={[0.245, 0.185, 0.8, 36, 1, true]} />
      </Clear>
    </group>
    {/* Flat sides of the glass */}
    {range(10).map((i) => (
      <group key={i} rotation={[0, (i / 10) * Math.PI * 2, 0]}>
        <mesh position={[0, 0.27, 0.205]} rotation={[0.075, 0, 0]}>
          <boxGeometry args={[0.018, 0.42, 0.012]} />
          <meshStandardMaterial
            color="#ffffff"
            transparent
            opacity={0.35}
            roughness={0.05}
            depthWrite={false}
          />
        </mesh>
      </group>
    ))}
    <mesh position={[0, 0.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.246, 0.011, 8, 40]} />
      <meshStandardMaterial color="#ffffff" transparent opacity={0.75} roughness={0.05} />
    </mesh>
  </group>
);

const Bulb = ({ at, mood, swing }: { at: Vec3; mood: number; swing: number }) => (
  <group position={at} rotation={[0, 0, swing]}>
    <mesh position={[0, -0.7, 0]}>
      <cylinderGeometry args={[0.018, 0.018, 1.4, 6]} />
      <meshStandardMaterial color="#25201c" />
    </mesh>
    <mesh position={[0, -1.42, 0]} castShadow>
      <cylinderGeometry args={[0.12, 0.62, 0.34, 28, 1, true]} />
      <meshStandardMaterial color="#2f6f62" side={DoubleSide} roughness={0.45} />
    </mesh>
    <mesh position={[0, -1.6, 0]}>
      <sphereGeometry args={[0.17, 20, 14]} />
      <meshBasicMaterial color={blend("#8d8a80", "#ffe2a0", mood)} />
    </mesh>
  </group>
);

/** Uneven edge, like water that found its own way */
const puddle = (seed: number) => {
  const shape = new Shape();
  range(72).forEach((i) => {
    const a = (i / 72) * Math.PI * 2;
    const d =
      0.8 +
      0.13 * Math.sin(a * 2 + seed) +
      0.1 * Math.sin(a * 3 + seed * 2.3) +
      0.05 * Math.sin(a * 7 + seed * 1.7);
    if (i) shape.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    else shape.moveTo(Math.cos(a) * d, Math.sin(a) * d);
  });
  return new ShapeGeometry(shape);
};
const PUDDLES: [number, number, number, number][] = [
  [-1.8, 3.4, 2.1, 0.7],
  [2.6, 4.6, 1.6, 0.6],
  [-4.6, 5.4, 1.5, 0.5],
  [0.4, 8.4, 2.6, 0.6],
];
const PHONES: Record<"table" | "bench" | "counter", { at: Vec3; size: number }> = {
  table: { at: [3.05, 2.57, -3.55], size: 0.85 },
  bench: { at: [0.15, 0, 1.42], size: 1.22 },
  counter: { at: [-0.85, COUNTER, -1], size: 0.8 },
};
const PUDDLE_SHAPES = PUDDLES.map((_, i) => puddle(i * 1.9 + 0.6));

export const TeaShop = ({
  mood,
  front = "things",
  tea = true,
  phones = front === "bench" ? "bench" : "table",
  board = ["ചായ", "₹ 1,00,00,000"],
}: {
  mood: number;
  /** In front of the counter: the bicycle and a stool, nothing, or a long bench for four */
  front?: "things" | "empty" | "bench";
  /** The famous glass on the counter. Turn it off when somebody holds it. */
  tea?: boolean;
  /** Where the box for the phones stands */
  phones?: "table" | "bench" | "counter";
  /** What the black board says. An empty list takes it down, for close shots where it would be behind the captions. */
  board?: string[];
}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const shimmer = useMemo(softDot, []);
  // Lamps flicker once when they come on
  const lamps = mood * (mood > 0.25 && mood < 0.4 ? 0.45 : 1);
  const breeze = (speed: number, shift = 0) => Math.sin(t * speed + shift);
  return (
    <>
      <mesh geometry={SKY}>
        <meshBasicMaterial
          vertexColors
          side={BackSide}
          fog={false}
          depthWrite={false}
          color={blend("#ffffff", "#5d6fa6", mood)}
        />
      </mesh>
      <Solid geometry={GROUND} roughness={mix(0.9, 0.42, mood)} wear={ROAD_WEAR} />
      {PUDDLES.map(([x, z, w, d], i) => (
        <mesh
          geometry={PUDDLE_SHAPES[i]}
          key={x}
          position={[x, 0.012, z]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[w, d, 1]}
          receiveShadow
        >
          <meshStandardMaterial
            color={blend("#9fb0ba", "#8fa9d8", mood)}
            roughness={0.08}
            metalness={0.35}
            envMapIntensity={4}
            transparent
            opacity={0.4 + mood * 0.08}
          />
        </mesh>
      ))}

      {/* Lamp light that the wet ground throws back */}
      {(
        [
          [-1.6, 3.2, 3.4],
          [2.9, 3, 2.8],
          [0.6, 6.4, 5],
        ] as const
      ).map(([x, z, w]) => (
        <mesh key={x} position={[x, 0.02, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w, 6]} />
          <meshBasicMaterial
            map={shimmer}
            color="#ffb060"
            transparent
            depthWrite={false}
            opacity={0.42 * lamps}
          />
        </mesh>
      ))}

      <Built build={buildHouse} dark={false} wear={WALL_WEAR} />
      <Many geometry={TILE} items={TILES} roughness={mix(0.85, 0.5, mood)} />
      <Built build={buildCounter} dark={false} roughness={0.62} wear={WOOD_WEAR} />
      <Built build={buildThings} dark={false} roughness={0.38} />
      <Built build={buildOutside} dark={false} roughness={0.6} />
      {front === "things" ? (
        <>
          <Built build={buildStool} dark={false} roughness={0.6} />
          <Built
            build={buildBicycle}
            dark={false}
            roughness={0.4}
            position={[4.7, 0, 1.15]}
            rotation={[-0.12, 0.22, 0]}
          />
        </>
      ) : null}
      {front === "bench" ? (
        <Built build={buildLongBench} dark={false} roughness={0.55} wear={WOOD_WEAR} />
      ) : null}

      {tea ? <FamousTea glow={lamps} /> : null}
      {GLASS_AT.map(([x, y, z], i) => (
        <group key={i} position={[x, y + 0.22, z]}>
          <Clear opacity={0.3}>
            <cylinderGeometry args={[0.15, 0.12, 0.44, 20, 1, true]} />
          </Clear>
        </group>
      ))}
      {JARS.map(({ at: [x, y, z] }, i) => (
        <group key={i} position={[x, y + 0.43, z]}>
          <Clear>
            <cylinderGeometry args={[0.34, 0.34, 0.84, 24, 1, true]} />
          </Clear>
        </group>
      ))}
      <group position={[0.45, COUNTER + 0.66, -1.35]}>
        <Clear opacity={0.13}>
          <boxGeometry args={[1.48, 1.26, 0.84]} />
        </Clear>
      </group>

      {/* Things that move in the wind */}
      <group position={[1.55, 6.95, -0.4]} rotation={[0, 0, breeze(1.7) * 0.035]}>
        <Solid geometry={BANANAS} roughness={0.6} />
      </group>
      <group position={[3.3, 6.1, -0.5]} rotation={[breeze(2.1, 1) * 0.06, 0, 0]}>
        <mesh>
          <boxGeometry args={[2.9, 0.025, 0.025]} />
          <meshStandardMaterial color="#d8cdb4" />
        </mesh>
        <Solid geometry={PAPERS} roughness={0.95} />
      </group>
      <group
        position={[3.4, 1.8, -1.15]}
        scale={[1.15, 1.15 * (1 + breeze(2.4) * 0.025), 1.15]}
        rotation={[0, 0.15, 0]}
      >
        <Solid geometry={CAT} roughness={0.95} />
      </group>

      {/* Signs */}
      <group position={[-0.6, 8.32, 2.0]} rotation={[-0.04, 0, 0]}>
        <mesh castShadow position={[0, 0, -0.07]}>
          <boxGeometry args={[5.5, 1.36, 0.12]} />
          <meshStandardMaterial color="#5a301a" />
        </mesh>
        <Sign
          lines={[{ text: "ചേട്ടന്റെ ചായക്കട", size: 1 }]}
          size={[5.3, 1.16]}
          position={[0, 0, 0]}
          ink="#fff1c4"
          paper="#b5322a"
          glow={0.05 + lamps * 0.1}
        />
      </group>
      {board.length ? (
        <group position={[-1.55, 6.98, -0.2]} rotation={[breeze(1.5, 2) * 0.03, 0, 0]}>
          {[-1.2, 1.2].map((x) => (
            <mesh key={x} position={[x, -0.2, 0]}>
              <boxGeometry args={[0.03, 0.5, 0.03]} />
              <meshStandardMaterial color="#3b2a1e" />
            </mesh>
          ))}
          <mesh position={[0, -0.98, -0.05]} castShadow>
            <boxGeometry args={[3.2, 1.3, 0.09]} />
            <meshStandardMaterial color={WOOD} />
          </mesh>
          <Sign
            lines={board.map((text, i) => ({ text, size: 1 + i * 0.15 }))}
            size={[3, 1.12]}
            position={[0, -0.98, 0.01]}
            ink="#fdf6dc"
            paper="#23302b"
            glow={0.06 + lamps * 0.04}
          />
        </group>
      ) : null}
      <group position={PHONES[phones].at} scale={PHONES[phones].size}>
        <Built build={buildPhoneBox} dark={false} roughness={0.45} />
        <Sign
          lines={[{ text: "PHONE", size: 1 }]}
          size={[1.2, 0.44]}
          position={[0, 0.31, 0.375]}
          ink="#3a2418"
          paper="#f6e3b0"
        />
      </group>

      {/* Lamps */}
      <Bulb at={[-1.6, 7.9, -2.5]} mood={lamps} swing={breeze(1.4) * 0.05} />
      <Bulb at={[2.9, 7.9, -2.9]} mood={lamps} swing={breeze(1.4, 0.8) * 0.05} />
      {range(17).map((i) => (
        <mesh key={i} position={[-5 + i * 0.625, 6.93 - Math.abs(Math.sin(i * 0.785)) * 0.2, 1.5]}>
          <sphereGeometry args={[0.075, 12, 10]} />
          <meshBasicMaterial
            color={blend("#8a8478", ["#ffd890", "#ffc46a", "#ffe8b8"][i % 3], lamps)}
          />
        </mesh>
      ))}
      <pointLight
        position={[-1.6, 5.9, -2.2]}
        color="#ffc27a"
        intensity={52 * lamps}
        distance={22}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.05}
        shadow-radius={5}
      />
      <pointLight
        position={[2.9, 5.9, -2.6]}
        color="#ffc27a"
        intensity={38 * lamps}
        distance={18}
      />
      <pointLight position={[-0.5, 6, 2.6]} color="#ffbb72" intensity={20 * lamps} distance={17} />
      <pointLight
        position={[TEA[0], TEA[1] + 1.1, TEA[2] + 0.9]}
        color="#ff9a3c"
        intensity={0.35 + 1.4 * lamps}
        distance={5}
      />
      {/* Embers under the boiler */}
      <mesh position={[-3.75, COUNTER + 0.15, -0.83]}>
        <boxGeometry args={[0.5, 0.12, 0.03]} />
        <meshBasicMaterial color={blend("#c2421a", "#ff8a30", 0.5 + breeze(9) * 0.3)} />
      </mesh>

      <Steam at={[-3.75, 5.95, -1.5]} size={0.8} height={2.2} t={t} strength={0.3} />
      <Steam at={[1.95, 3.2, -3.55]} size={0.5} height={1.5} t={t + 3} strength={0.22} />
      {tea ? (
        <Steam at={[TEA[0], 3.8, TEA[2]]} size={0.24} height={0.95} t={t + 7} strength={0.38} />
      ) : null}
      <ShopRain t={t} mood={mood} />

      {/* Around the shop */}
      {(
        [
          [-10.6, -1, 0],
          [11.2, -1.4, 0],
          [-20.6, -1, 0],
          [21.2, -1.4, 0],
        ] as const
      ).map(([x, z, turn]) => (
        <Built
          key={x}
          build={buildLaneWall}
          dark={false}
          wear={WALL_WEAR}
          position={[x, 0, z]}
          rotation={[0, turn, 0]}
        />
      ))}
      {(
        [
          [-8.7, -4, 0.3],
          [8.9, -3.6, 1.4],
          [-9.6, -7, 2],
          [9.4, -8, 0.7],
          [6.6, -10, 2.8],
        ] as const
      ).map(([x, z, turn]) => (
        <group key={x} rotation={[breeze(1.3, x) * 0.012, 0, breeze(1.6, z) * 0.02]}>
          <Built
            build={buildBananaPlant}
            dark={false}
            roughness={0.55}
            position={[x, 0, z]}
            rotation={[0, turn, 0]}
          />
        </group>
      ))}
      {(
        [
          [-9, -13, 0.4],
          [7.5, -16, 2.7],
          [-3, -21, 1.2],
          [14, -20, 3.6],
          [-16, -19, 0.2],
        ] as const
      ).map(([x, z, turn]) => (
        <Built
          key={x}
          build={buildPalm}
          dark={false}
          position={[x, -0.2, z]}
          rotation={[0, turn, breeze(1.2, x) * 0.012]}
        />
      ))}
      {range(6).map((i) => (
        <Built
          key={i}
          build={TREES[i % 3]}
          dark={false}
          position={[(i % 2 ? 1 : -1) * (13 + i * 4), -0.2, -26 - i * 5]}
        />
      ))}
    </>
  );
};
