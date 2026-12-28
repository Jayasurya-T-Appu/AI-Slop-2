import { useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { BackSide, type BufferGeometry, Color, Euler, Quaternion, Vector3 } from "three";
import { Beam } from "../components/Atmosphere";
import type { Vec3 } from "../components/Block";
import { ball, bow, box, merge, type Parts, Solid, tube } from "../components/solid";
import type { Wear } from "../components/wear";
import {
  CARTON,
  CartonLabel,
  cosyFloor,
  cosyGarden,
  cosyRug,
  cosyThings,
  cosyWalls,
  cosyWood,
} from "./CosyHouse";
import { Built, buildPalm, type Kit, TREES } from "./Town";

/**
 * Living room of an old Kerala house at night, back wall at z = -5, people around z = 0 to 1.
 * `mood` goes from 0 (blue moonlight through the window, on the tin) to 1 (warm lamps).
 */

const range = (n: number) => new Array(n).fill(0).map((_, i) => i);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const blend = (a: string, b: string, k: number) =>
  `#${new Color(a).lerp(new Color(b), k).getHexString()}`;
const r = (k: string) => random(`house-${k}`);

/** Top of the table */
export const TABLE = 2;
const WINDOW: Vec3 = [-3.4, 4.6, -5];
/** From the tin to the moon, through the window */
const TO_MOON: Vec3 = [WINDOW[0], WINDOW[1] - 2.3, WINDOW[2]];

/** Pass to <Stage>, with the same mood as the set. */
export const ammaHouseStage = (mood: number) => ({
  background: "#0d1530",
  shadowArea: 14,
  haze: { color: blend("#15224a", "#4a3226", mood), density: 0.011 },
  bloom: { intensity: 0.6, threshold: 0.84, radius: 0.72 },
  exposure: 1.06,
  vignette: 0.48,
  lighting: {
    keyPosition: TO_MOON.map((v) => v * 3) as Vec3,
    keyColor: "#a9c6ff",
    keyLight: mix(5.4, 2, mood),
    skyColor: blend("#5f82d8", "#ecd2b4", mood),
    groundColor: blend("#33304a", "#80604e", mood),
    skyLight: mix(0.75, 0.95, mood),
    fillLight: mix(0.22, 0.3, mood),
    fillColor: blend("#7f9cf0", "#ffdcb4", mood),
    intensity: 0.1,
    shadowBlur: 3,
    sunSize: 0,
  },
});

const TEAK = "#7a4728";
const TEAK_DARK = "#4f2c1a";
const TEAK_LIGHT = "#9a6238";
const BRASS = "#d9a03c";
const STEEL = "#c3c8cc";
const LIME = "#d9d2b4";
const GREEN = "#4d8f80";
const WALL_WEAR: Wear = { stains: 0.5, ground: 0.4 };
const WOOD_WEAR: Wear = { stains: 0.45, ground: 0.12 };
const FLOOR_WEAR: Wear = { stains: 0.4, cracks: 0.3 };

// ---------------------------------------------------------------- building

/** A piece of the back wall between x0 and x1, y0 and y1, green below 2.6 and cream above */
const wall = (x0: number, x1: number, y0: number, y1: number): Parts => {
  const piece = (a: number, b: number, color: string) =>
    box([x1 - x0, b - a, 0.35], color, [(x0 + x1) / 2, (a + b) / 2, -5.17], undefined, 0);
  return [
    ...(y0 < 2.6 ? [piece(y0, Math.min(2.6, y1), GREEN)] : []),
    ...(y1 > 2.6 ? [piece(Math.max(2.6, y0), y1, LIME)] : []),
  ];
};

const buildWalls = (kit: Kit) => {
  kit.add(
    ...wall(-7, -4.9, 0, 8.3),
    ...wall(-4.9, -1.9, 0, 3),
    ...wall(-4.9, -1.9, 6.2, 8.3),
    ...wall(-1.9, 2.7, 0, 8.3),
    ...wall(2.7, 4.7, 6.3, 8.3),
    ...wall(4.7, 7, 0, 8.3),
    // Line where the two paints meet
    ...[
      [-7, -4.9],
      [-1.9, 2.55],
      [4.85, 7],
    ].map(([a, b]) => box([b - a, 0.1, 0.06], "#c89a4a", [(a + b) / 2, 2.6, -4.97], undefined, 0)),
    ...[-1, 1].flatMap((s) => [
      box([0.35, 2.6, 15], GREEN, [s * 7.1, 1.3, 2.4], undefined, 0),
      box([0.35, 5.8, 15], LIME, [s * 7.1, 5.5, 2.4], undefined, 0),
      box([0.08, 0.1, 15], "#c89a4a", [s * 6.9, 2.6, 2.4], undefined, 0),
      box([0.1, 0.4, 15], "#7a2f26", [s * 6.9, 0.2, 2.4], undefined, 0),
    ]),
    box([4.6, 0.4, 0.1], "#7a2f26", [0.4, 0.2, -4.96], undefined, 0),
    // Kitchen behind the door
    box([5, 9, 0.2], "#3a3436", [4, 4, -8.6], undefined, 0),
    box([0.2, 9, 3.6], "#3a3436", [2, 4, -7], undefined, 0),
    box([0.2, 9, 3.6], "#3a3436", [6, 4, -7], undefined, 0),
  );
};

const buildWood = (kit: Kit) => {
  const [wx, wy] = WINDOW;
  kit.add(
    // Ceiling of boards, on beams
    box([14.6, 0.2, 15], TEAK_DARK, [0, 8.3, 2.4], undefined, 0),
    ...range(9).map((i) =>
      box([14.4, 0.42, 0.34], i % 2 ? TEAK : "#6d3f23", [0, 8, -4 + i * 1.5], undefined, 0.05),
    ),
    // Window: frame, sill, bars, and shutters that stand open
    ...[-1.58, 1.58].map((dx) => box([0.24, 3.6, 0.5], TEAK, [wx + dx, wy, -5.05])),
    ...[-1.7, 1.7].map((dy) => box([3.5, 0.26, 0.5], TEAK, [wx, wy + dy, -5.05])),
    box([3.8, 0.14, 0.75], TEAK_LIGHT, [wx, wy - 1.84, -4.85], undefined, 0.04),
    ...range(4).map((i) =>
      tube([0.045, 0.045, 3.3], "#2f2b33", [wx - 0.96 + i * 0.64, wy, -5.05], undefined, 10),
    ),
    ...[-1, 1].flatMap((s) => {
      const [x, turn] = [wx + s * 2.05, s * -0.95];
      return [
        box([1.2, 3.3, 0.12], "#3f7f94", [x, wy, -4.55], [0, turn, 0], 0.03),
        ...[-0.8, 0.8].map((dy) =>
          box([0.86, 1.2, 0.17], "#5597a8", [x, wy + dy, -4.55], [0, turn, 0], 0.03),
        ),
      ];
    }),
    // Door to the kitchen
    ...[2.62, 4.78].map((x) => box([0.3, 6.5, 0.55], TEAK, [x, 3.25, -5.02])),
    box([2.75, 0.34, 0.6], TEAK, [3.7, 6.42, -5.02]),
    box([2.2, 0.16, 0.6], TEAK_DARK, [3.7, 0.08, -5.02]),
    // Shelf in the middle
    box([3.7, 0.16, 0.8], TEAK_LIGHT, [0.35, 4.35, -4.6], undefined, 0.03),
    ...[-1.1, 1.8].map((x) => box([0.14, 0.55, 0.6], TEAK_DARK, [x, 4.02, -4.7])),
    // Table: legs, drawer with a knob, top
    ...[-1.35, 1.35].flatMap((x) =>
      [-0.6, 0.6].flatMap((z) => [
        box([0.22, 1.8, 0.22], TEAK, [x, 0.9, z], undefined, 0.05),
        ball(0.15, TEAK_LIGHT, [x, 0.5, z]),
      ]),
    ),
    box([2.8, 0.4, 1.3], TEAK, [0, 1.62, 0], undefined, 0.04),
    box([3.3, 0.16, 1.75], TEAK_LIGHT, [0, TABLE - 0.08, 0], undefined, 0.06),
    box([1.1, 0.28, 0.06], TEAK_LIGHT, [0, 1.62, 0.66], undefined, 0.02),
    // Sewing table at the left wall
    box([1.5, 0.14, 2.9], TEAK_LIGHT, [-5.95, 2.3, -2], undefined, 0.04),
    box([1.3, 0.34, 0.7], TEAK, [-5.95, 2.06, -0.95], undefined, 0.03),
    // Low stool beside it
    box([1.1, 0.16, 1.1], TEAK_LIGHT, [-4.4, 1.25, -1.9], undefined, 0.06),
    ...[-0.38, 0.38].flatMap((x) =>
      [-0.38, 0.38].map((z) => box([0.13, 1.2, 0.13], TEAK, [-4.4 + x, 0.6, -1.9 + z])),
    ),
  );
};

const buildFloor = (kit: Kit) => {
  kit.add(
    // Red cement, polished by many feet
    box([14.6, 0.3, 15], "#83392e", [0, -0.15, 2.4], undefined, 0),
    ...range(5).map((i) =>
      box([0.035, 0.02, 15], "#6e2a22", [-5.6 + i * 2.8, 0.004, 2.4], undefined, 0),
    ),
    ...range(5).map((i) =>
      box([14.6, 0.02, 0.035], "#6e2a22", [0, 0.004, -3.6 + i * 2.8], undefined, 0),
    ),
    box([5, 0.2, 4], "#54423c", [4, -0.1, -6.9], undefined, 0),
  );
};

// ---------------------------------------------------------------- things

/** Photograph in a frame: people as simple shapes, no real faces */
const photo = (x: number, y: number, w: number, h: number, sari: string, turn = 0): Parts => {
  const z = -4.9;
  const person = (dx: number, size: number, shirt: string): Parts => [
    ball(0.12 * size, "#b0754a", [x + dx, y + 0.06 * size, z + 0.05]),
    ball(0.135 * size, "#1d1718", [x + dx, y + 0.1 * size, z + 0.01]),
    box([0.32 * size, 0.3 * size, 0.06], shirt, [x + dx, y - 0.2 * size, z + 0.07]),
  ];
  return [
    box([w, h, 0.08], TEAK_DARK, [x, y, z], [0, 0, turn], 0.02),
    box([w - 0.16, h - 0.16, 0.1], "#e9dcb8", [x, y, z], [0, 0, turn], 0),
    ...person(-w * 0.17, 1.1, "#f4efe0"),
    ...person(w * 0.17, 1, sari),
  ];
};

const buildThings = (kit: Kit) => {
  const [sx, sy, sz] = [-5.95, 2.37, -2.1];
  kit.add(
    // Old black sewing machine with a hand wheel, on iron legs
    box([0.72, 0.16, 1.9], "#17171d", [sx, sy + 0.08, sz], undefined, 0.05),
    box([0.42, 1, 0.42], "#1d1d25", [sx, sy + 0.62, sz + 0.68], undefined, 0.1),
    box([0.36, 0.36, 1.7], "#1d1d25", [sx, sy + 1.12, sz], undefined, 0.12),
    box([0.34, 0.62, 0.36], "#1d1d25", [sx, sy + 0.92, sz - 0.72], undefined, 0.08),
    tube([0.03, 0.03, 0.5], STEEL, [sx, sy + 0.42, sz - 0.72], undefined, 8),
    tube([0.36, 0.36, 0.12], STEEL, [sx, sy + 1.0, sz + 1.02], [Math.PI / 2, 0, 0], 30),
    tube([0.24, 0.24, 0.14], "#1d1d25", [sx, sy + 1.0, sz + 1.02], [Math.PI / 2, 0, 0], 30),
    box([0.03, 0.06, 1.2], BRASS, [sx + 0.19, sy + 1.12, sz], undefined, 0),
    box([0.03, 0.3, 0.06], BRASS, [sx + 0.22, sy + 0.7, sz + 0.68], undefined, 0),
    tube([0.1, 0.1, 0.26], "#c8242c", [sx, sy + 1.44, sz + 0.4]),
    // Cloth that is being sewn
    box([0.9, 0.05, 0.9], "#e9b84a", [sx + 0.36, sy + 0.2, sz - 0.62], [0, 0.2, -0.05]),
    box([0.06, 0.75, 0.8], "#e9b84a", [sx + 0.84, sy - 0.16, sz - 0.6], [0, 0.2, 0.06]),
    ...[-1.15, 1.15].flatMap((z) => [
      ...[-0.45, 0.45].map((x) =>
        box([0.09, 2.3, 0.09], "#26262e", [sx + x, 1.13, -2 + z], [0, 0, x * 0.16], 0.02),
      ),
      box([1.1, 0.1, 0.1], "#26262e", [sx, 0.6, -2 + z]),
      box([1.1, 0.1, 0.1], "#26262e", [sx, 1.5, -2 + z]),
    ]),
    tube([0.62, 0.62, 0.07], "#26262e", [sx + 0.42, 1.05, -1.5], [0, 0, Math.PI / 2], 30),
    box([0.7, 0.07, 1], "#33333c", [sx, 0.36, -2.1], [0, 0, 0.14], 0.02),

    // On the shelf: steel tins, a jar for pickles, brass lamp
    ...[
      [-1, 0.27, 0.62],
      [-0.42, 0.24, 0.52],
      [0.08, 0.2, 0.42],
    ].flatMap(([x, w, h]) => [
      tube([w, w, h], STEEL, [x, 4.43 + h / 2, -4.6], undefined, 26),
      tube([w + 0.02, w + 0.02, 0.08], "#e2e5e8", [x, 4.43 + h, -4.6], undefined, 26),
      ball(0.05, "#8b9094", [x, 4.5 + h, -4.6]),
    ]),
    tube([0.24, 0.28, 0.42], "#e9e1cc", [0.62, 4.64, -4.6], undefined, 24),
    tube([0.26, 0.24, 0.24], "#7a3f22", [0.62, 4.96, -4.6], undefined, 24),
    tube([0.34, 0.4, 0.08], BRASS, [1.55, 4.47, -4.55], undefined, 28),
    tube([0.05, 0.09, 0.8], BRASS, [1.55, 4.88, -4.55]),
    ball(0.1, "#f0c265", [1.55, 4.86, -4.55]),
    tube([0.34, 0.14, 0.1], "#f0c265", [1.55, 5.3, -4.55], undefined, 28),
    tube([0.02, 0.05, 0.3], BRASS, [1.55, 5.48, -4.55]),

    // Wall: photographs, clock, calendar
    ...photo(-0.3, 6.3, 1.25, 1, "#c8344a", 0.02),
    ...photo(0.95, 6.5, 0.95, 1.25, "#1f8f87", -0.025),
    tube([0.46, 0.46, 0.14], TEAK_DARK, [2, 6.6, -4.9], [Math.PI / 2, 0, 0], 32),
    tube([0.38, 0.38, 0.16], "#fbf6e8", [2, 6.6, -4.89], [Math.PI / 2, 0, 0], 32),
    box([0.04, 0.27, 0.03], "#222222", [2, 6.71, -4.79], undefined, 0),
    box([0.2, 0.04, 0.03], "#222222", [2.08, 6.6, -4.79], undefined, 0),
    box([1.05, 1.5, 0.05], "#fbf6e8", [5.85, 5.1, -4.95], [0, 0, 0.02], 0),
    box([1.05, 0.62, 0.07], "#d8453a", [5.85, 5.5, -4.94], [0, 0, 0.02], 0),
    ...range(20).map((i) =>
      box(
        [0.1, 0.07, 0.02],
        i % 5 ? "#4b4f5c" : "#d8453a",
        [5.48 + (i % 5) * 0.18, 5 - Math.floor(i / 5) * 0.15, -4.91],
        undefined,
        0,
      ),
    ),

    // Switch board and the wire to the lamp
    box([0.5, 0.34, 0.1], "#1e1a1c", [2.05, 3.35, -4.95], undefined, 0.03),
    ...[-0.12, 0.12].map((x) => ball(0.07, "#efe9da", [2.05 + x, 3.35, -4.88])),
    box([0.04, 4.5, 0.04], "#e8e0c8", [2.2, 5.7, -4.96], undefined, 0),

    // Kitchen: shelves with pots that catch the light
    ...[2.6, 4].flatMap((y, row) => [
      box([3.4, 0.12, 0.7], TEAK, [4, y, -8.2], undefined, 0),
      ...range(4).map((i) =>
        tube(
          [0.3 - (i % 2) * 0.05, 0.24, 0.5],
          (i + row) % 3 ? STEEL : "#b87333",
          [2.75 + i * 0.8, y + 0.32, -8.1],
          undefined,
          22,
        ),
      ),
    ]),

    // Water pot of clay on its stand, umbrella, and sandals at the wall
    tube([0.42, 0.42, 0.3], TEAK_DARK, [1.75, 0.15, -4.35], undefined, 24),
    ball(0.52, "#a8573a", [1.75, 0.75, -4.35]),
    tube([0.24, 0.3, 0.28], "#b8664a", [1.75, 1.32, -4.35], undefined, 24),
    ball(0.21, STEEL, [1.75, 1.45, -4.35], true),
    tube([0.05, 0.05, 2.7], "#1d1d25", [-1.45, 1.35, -4.7], [0.05, 0, 0.13], 10),
    tube([0.13, 0.04, 1.7], "#1d1d25", [-1.5, 1.5, -4.7], [0.05, 0, 0.13], 14),
    bow(0.14, 0.04, "#8a5a30", [-1.76, 2.72, -4.65], [0, 0, 0]),

    // Sack of rice beside the pot, onions and a coconut
    box([0.95, 1.15, 0.7], "#cbb68a", [6.35, 0.57, -4.35], [0, 0.2, 0.05], 0.3),
    box([0.6, 0.2, 0.4], "#b8a272", [6.35, 1.2, -4.35], [0, 0.2, 0], 0.1),
    ...range(4).map((i) =>
      ball(0.13, "#a8485e", [4.5 + i * 0.2, 0.12, -2.3 + (i % 2) * 0.17 - i * 0.04]),
    ),
    ball(0.26, "#6b4a30", [5.2, 0.25, -1.9]),
  );
};

/** Woven mat under the table */
const buildMat = (kit: Kit) => {
  kit.add(
    box([5.6, 0.035, 3.2], "#c8a868", [0, 0.02, 0.2], undefined, 0),
    ...range(27).map((i) =>
      box(
        [0.1, 0.02, 3.2],
        i % 3 ? "#b8955a" : "#d9be84",
        [-2.6 + i * 0.2, 0.034, 0.2],
        undefined,
        0,
      ),
    ),
    ...[-1.45, 1.85].map((z) =>
      box([5.6, 0.02, 0.2], "#a3352c", [0, 0.046, z * 0.98], undefined, 0),
    ),
  );
};

/** White cloth over the table, with a sewn border of red thread */
const buildCloth = (kit: Kit) => {
  const cross = (x: number, y: number, z: number): Parts =>
    [-0.78, 0.78].map((a) => box([0.13, 0.025, 0.02], "#c8242c", [x, y, z], [0, 0, a], 0));
  kit.add(
    box([2.3, 0.03, 1.8], "#f3ead6", [0, TABLE + 0.015, 0], undefined, 0),
    box([2.3, 0.62, 0.03], "#efe5cf", [0, TABLE - 0.28, 0.9], [-0.03, 0, 0], 0),
    box([2.32, 0.07, 0.035], "#d9a03c", [0, TABLE - 0.57, 0.912], [-0.03, 0, 0], 0),
    ...range(12).flatMap((i) => cross(-1.02 + i * 0.186, TABLE - 0.42, 0.926)),
  );
};

/** Round blue tin with gold rings. Its foot is at the origin. */
const buildTin = (kit: Kit) => {
  kit.add(
    tube([0.7, 0.7, 0.06], "#1c3f86", [0, 0.03, 0], undefined, 48),
    ...range(48).map((i) => {
      const a = (i / 48) * Math.PI * 2;
      return box(
        [0.1, 0.5, 0.035],
        "#2458b8",
        [Math.sin(a) * 0.7, 0.25, Math.cos(a) * 0.7],
        [0, a, 0],
        0,
      );
    }),
    // White wave around the side
    ...range(120).map((i) => {
      const a = (i / 120) * Math.PI * 2;
      return ball(0.022, "#f3ead6", [
        Math.sin(a) * 0.722,
        0.23 + Math.sin(a * 12) * 0.05,
        Math.cos(a) * 0.722,
      ]);
    }),
    bow(0.71, 0.028, "#e8b84a", [0, 0.05, 0], [Math.PI / 2, 0, 0]),
    bow(0.71, 0.028, "#e8b84a", [0, 0.05, 0], [-Math.PI / 2, 0, 0]),
  );
};

/** The lid, with painted biscuits. The front edge is at the origin, and it reaches back (-z). */
const buildLid = (kit: Kit) => {
  const z = -0.74;
  kit.add(
    tube([0.75, 0.75, 0.15], "#2458b8", [0, 0.04, z], undefined, 48),
    tube([0.63, 0.63, 0.02], "#f6e6bd", [0, 0.125, z], undefined, 48),
    bow(0.68, 0.035, "#e8b84a", [0, 0.115, z], [Math.PI / 2, 0, 0]),
    bow(0.68, 0.035, "#e8b84a", [0, 0.115, z], [-Math.PI / 2, 0, 0]),
    // Inside of the lid
    tube([0.7, 0.7, 0.01], "#cfd6e2", [0, -0.036, z], undefined, 48),
    ...range(6).flatMap((i): Parts => {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const [x, dz] = i === 5 ? [0, 0] : [Math.sin(a) * 0.37, Math.cos(a) * 0.37];
      return [
        tube([0.17, 0.17, 0.05], i % 2 ? "#d9953a" : "#c97f2c", [x, 0.15, z + dz], undefined, 20),
        ...range(4).map((k) =>
          ball(0.022, "#8a4f1c", [
            x + Math.sin(k * 1.6 + i) * 0.09,
            0.178,
            z + dz + Math.cos(k * 1.6 + i) * 0.09,
          ]),
        ),
      ];
    }),
  );
};

const spool = (x: number, z: number, color: string, tilt = 0): Parts => [
  tube([0.15, 0.15, 0.04], "#d9b27a", [x, 0.1, z], [tilt, 0, tilt * 0.6], 22),
  tube([0.115, 0.115, 0.26], color, [x, 0.24, z], [tilt, 0, tilt * 0.6], 22),
  ...range(4).map((i) =>
    tube(
      [0.122, 0.122, 0.016],
      blend(color, "#000000", 0.2),
      [x, 0.15 + i * 0.06, z],
      [tilt, 0, tilt * 0.6],
      22,
    ),
  ),
  tube([0.15, 0.15, 0.04], "#e2c08c", [x, 0.38, z], [tilt, 0, tilt * 0.6], 22),
  tube([0.04, 0.04, 0.045], "#5a3a20", [x, 0.382, z], [tilt, 0, tilt * 0.6], 12),
];

/** What is really in the tin. Seen from above. */
const buildSewingKit = (kit: Kit) => {
  kit.add(
    ...spool(-0.4, -0.22, "#d8242c"),
    ...spool(-0.1, -0.45, "#f0b428"),
    ...spool(0.24, -0.4, "#2f8f5a"),
    ...spool(0.48, -0.13, "#3f7fd0"),
    // Pin cushion like a tomato, with needles
    ball(0.21, "#d8342f", [-0.02, 0.2, -0.03]),
    ...range(6).map((i) =>
      box(
        [0.024, 0.025, 0.2],
        "#3f8f4a",
        [-0.02 + Math.sin(i * 1.05) * 0.08, 0.4, -0.03 + Math.cos(i * 1.05) * 0.08],
        [0, i * 1.05, 0],
        0,
      ),
    ),
    ...range(5).flatMap((i) => {
      const [x, z, a] = [
        -0.02 + Math.sin(i * 1.3) * 0.13,
        -0.03 + Math.cos(i * 1.3) * 0.13,
        i * 1.3,
      ];
      return [
        tube(
          [0.008, 0.008, 0.26],
          "#eef1f4",
          [x + Math.sin(a) * 0.04, 0.45, z + Math.cos(a) * 0.04],
          [0.35 * Math.cos(a), 0, -0.35 * Math.sin(a)],
          8,
        ),
        ball(0.028, ["#f0b428", "#ffffff", "#3f7fd0"][i % 3], [
          x + Math.sin(a) * 0.09,
          0.57,
          z + Math.cos(a) * 0.09,
        ]),
      ];
    }),
    // Scissors
    box([0.05, 0.03, 0.5], "#dfe4e8", [0.22, 0.2, 0.22], [0, 0.75, 0], 0.01),
    box([0.05, 0.03, 0.5], "#c9d0d6", [0.22, 0.23, 0.22], [0, 1.1, 0], 0.01),
    ...[
      [0.42, 0.46],
      [0.5, 0.32],
    ].flatMap(([x, z]) =>
      [1, -1].map((s) => bow(0.09, 0.028, "#e8692c", [x, 0.23, z], [(s * Math.PI) / 2, 0, 0])),
    ),
    // Buttons
    ...range(9).flatMap((i): Parts => {
      const [x, z] = [-0.42 + (i % 3) * 0.16 + r(`bx${i}`) * 0.06, 0.16 + Math.floor(i / 3) * 0.14];
      const color = ["#f4efe0", "#3f7fd0", "#d8342f", "#f0b428", "#7a4728"][i % 5];
      return [
        tube(
          [0.075, 0.075, 0.03],
          color,
          [x, 0.12 + (i % 2) * 0.03, z],
          [0.1, 0, r(`t${i}`) * 0.3],
          18,
        ),
        ...[-0.02, 0.02].map((d) =>
          tube([0.011, 0.011, 0.034], "#2b2024", [x + d, 0.125 + (i % 2) * 0.03, z], undefined, 6),
        ),
      ];
    }),
    // Loose red thread
    bow(0.2, 0.012, "#d8242c", [-0.3, 0.32, 0.05], [Math.PI / 2, 0, 0.5]),
    bow(0.13, 0.012, "#d8242c", [-0.02, 0.32, 0.2], [-Math.PI / 2, 0, 0.3]),
  );
};

/** Big steel pot for rice. Its foot is at the origin. */
const buildPot = (kit: Kit) => {
  kit.add(
    tube([0.8, 0.72, 1.35], "#8f979d", [0, 0.68, 0], undefined, 40),
    ...[0.15, 0.75, 1.28].map((y) =>
      tube([0.825, 0.825, 0.06], "#e4e8ea", [0, y, 0], undefined, 40),
    ),
    tube([0.72, 0.72, 0.02], "#f7f1e0", [0, 1.36, 0], undefined, 40),
    ...range(60).map((i) => {
      const [a, d] = [i * 2.4, Math.sqrt(i / 60) * 0.68];
      return box(
        [0.09, 0.035, 0.035],
        i % 3 ? "#fffaf0" : "#e8dfc8",
        [Math.sin(a) * d, 1.385, Math.cos(a) * d],
        [0, i, 0],
        0,
      );
    }),
    ...[-1, 1].map((s) => bow(0.17, 0.045, "#8b9094", [s * 0.86, 1.02, 0], [0, 0, s * -1.57])),
  );
};
const buildPotLid = (kit: Kit) => {
  kit.add(
    tube([0.84, 0.86, 0.07], "#a9b1b7", [0, 0, 0], undefined, 40),
    ball(0.12, "#8b9094", [0, 0.1, 0]),
  );
};

/** Round biscuits, as in the picture on the lid */
const biscuits = (at: Vec3[], size = 0.27): Parts =>
  at.flatMap(([x, y, z], i): Parts => [
    tube(
      [size, size, 0.09],
      i % 2 ? "#d9953a" : "#c97f2c",
      [x, y, z],
      [r(`q${i}`) * 0.5, 0, r(`w${i}`) * 0.6 - 0.3],
      22,
    ),
    ball(0.045, "#8a4f1c", [x + 0.06, y + 0.045, z + 0.05]),
    ball(0.045, "#8a4f1c", [x - 0.08, y + 0.045, z - 0.03]),
  ]);

/** Shirt of a small child, mended again and again with red thread. Its middle is at the origin, front toward +z. */
const buildTinyShirt = (kit: Kit) => {
  const [cloth, dark, red] = ["#8fc4ee", "#4f86c6", "#d8242c"];
  const seam = (x0: number, y0: number, x1: number, y1: number): Parts => {
    const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.085);
    return range(n + 1).flatMap((i) =>
      [-0.75, 0.75].map((a) =>
        box([0.1, 0.022, 0.02], red, [mix(x0, x1, i / n), mix(y0, y1, i / n), 0.135], [0, 0, a], 0),
      ),
    );
  };
  kit.add(
    box([0.95, 1.05, 0.2], cloth, [0, 0, 0], undefined, 0.08),
    ...[-1, 1].map((s) =>
      box([0.42, 0.4, 0.19], cloth, [s * 0.58, 0.32, 0], [0, 0, s * 0.45], 0.08),
    ),
    // Checks
    ...[-0.32, -0.12, 0.12, 0.32].map((x) =>
      box([0.025, 1.0, 0.01], dark, [x, 0, 0.102], undefined, 0),
    ),
    ...[-0.36, -0.14, 0.1, 0.32].map((y) =>
      box([0.9, 0.025, 0.01], dark, [0, y, 0.102], undefined, 0),
    ),
    // Collar, front and buttons
    ...[-1, 1].map((s) =>
      box([0.27, 0.15, 0.08], "#f7fbff", [s * 0.13, 0.5, 0.1], [0, 0, s * 0.45], 0.03),
    ),
    box([0.11, 0.95, 0.03], "#f7fbff", [0, -0.04, 0.105], undefined, 0),
    ...[0.24, 0, -0.24].map((y, i) =>
      tube(
        [0.035, 0.035, 0.03],
        ["#d8342f", "#3f7fd0", "#f0b428"][i],
        [0, y, 0.13],
        [Math.PI / 2, 0, 0],
        14,
      ),
    ),
    // Patches and the seams that hold them
    box([0.3, 0.28, 0.03], "#f0b85a", [0.26, -0.26, 0.11], [0, 0, 0.1], 0.02),
    ...seam(0.12, -0.13, 0.4, -0.1),
    ...seam(0.14, -0.41, 0.42, -0.38),
    ...seam(0.11, -0.14, 0.14, -0.4),
    ...seam(0.4, -0.12, 0.43, -0.38),
    ...seam(-0.4, 0.22, -0.14, -0.04),
    ...seam(-0.36, -0.42, -0.14, -0.36),
  );
};

const buildGarden = (kit: Kit) => {
  kit.add(
    box([60, 0.2, 40], "#1a2a30", [0, -0.6, -26], undefined, 0),
    ...range(16).map((i) =>
      ball(1.2 + r(`g${i}`) * 1.1, i % 2 ? "#17343a" : "#1d3d3a", [
        -24 + i * 3.1,
        0.2,
        -14 - r(`h${i}`) * 5,
      ]),
    ),
    ...range(14).map((i) =>
      box([0.28, 2.6, 0.12], "#33404f", [-10 + i * 0.75, 0.7, -10.5], undefined, 0),
    ),
    box([11, 0.14, 0.1], "#33404f", [-5, 1.5, -10.4], undefined, 0),
  );
};

const lampOf = (color: string) =>
  merge([
    tube([0.12, 0.72, 0.42], color, [0, 0, 0], undefined, 36),
    tube([0.1, 0.12, 0.2], BRASS, [0, 0.28, 0]),
  ]);
const COSY_WEAR: Wear = { stains: 0.12, ground: 0.1 };

/** Everything that differs between the two houses. Window, door and table are in the same places. */
const STYLES = {
  kerala: {
    walls: buildWalls,
    floor: buildFloor,
    wood: buildWood,
    things: buildThings,
    mat: buildMat,
    garden: buildGarden,
    lamp: lampOf("#7c3226"),
    wear: { walls: WALL_WEAR, floor: FLOOR_WEAR, wood: WOOD_WEAR },
  },
  cosy: {
    walls: cosyWalls,
    floor: cosyFloor,
    wood: cosyWood,
    things: cosyThings,
    mat: cosyRug,
    garden: cosyGarden,
    lamp: lampOf("#2a6f86"),
    wear: { walls: COSY_WEAR, floor: COSY_WEAR, wood: COSY_WEAR },
  },
};

export type HomePlan = {
  /** "cosy" is the house of the BloxTales family, for English stories. "kerala" when left out. */
  style?: keyof typeof STYLES;
  /** 0 is moonlight, 1 is warm lamps. Two numbers change it during the shot. */
  mood?: number | [number, number];
  /** How far the lid of the tin is open. Two numbers move it during the shot. It opens toward the camera and hides what is inside. */
  lid?: number | [number, number];
  /** The tin stands on the table when left out. [x, height, z] puts it into somebody's arms, false takes it away. */
  tin?: [number, number, number] | false;
  /** Leans the tin toward the camera, in radians */
  tilt?: number;
  /** Shows the needles and threads: the lid lies beside the tin */
  contents?: boolean;
  /** The little mended shirt, in front of whoever holds it */
  shirt?: [number, number, number];
  /** The rice pot, or the broccoli box of the cosy house, is open and full of biscuits */
  biscuits?: boolean;
};

/** Where the rice pot stands */
const POT: Vec3 = [5.75, 0, -2.9];

const Pot = ({ found, cookies }: { found: boolean; cookies: BufferGeometry }) => (
  <>
    <Built build={buildPot} dark={false} roughness={0.3} position={POT} />
    {found ? (
      <>
        <group position={POT}>
          <Solid geometry={cookies} roughness={0.7} />
        </group>
        <Built
          build={buildPotLid}
          dark={false}
          roughness={0.3}
          position={[POT[0] + 0.75, 0.78, POT[2] + 0.75]}
          rotation={[1.15, 0.5, 0]}
        />
      </>
    ) : (
      <Built build={buildPotLid} dark={false} roughness={0.3} position={[POT[0], 1.44, POT[2]]} />
    )}
  </>
);

export const AmmaHouse = ({
  style = "kerala",
  mood,
  lid,
  tin = [0, TABLE + 0.03, 0.05],
  tilt = 0,
  contents = false,
  shirt,
  biscuits: found = false,
}: Omit<HomePlan, "mood" | "lid"> & { mood: number; lid: number }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const cosy = style === "cosy";
  const look = STYLES[style];
  // The lamp flickers once when it comes on
  const lamps = mood * (mood > 0.2 && mood < 0.36 ? 0.4 : 1);
  const breeze = (speed: number, shift = 0) => Math.sin(t * speed + shift);
  const { beam, cookies } = useMemo(() => {
    const turn = new Euler().setFromQuaternion(
      new Quaternion().setFromUnitVectors(
        new Vector3(0, 1, 0),
        new Vector3(...TO_MOON).normalize(),
      ),
    );
    return {
      beam: [turn.x, turn.y, turn.z] as Vec3,
      cookies: merge(
        biscuits(
          range(13).map((i) => [
            Math.sin(i * 2.4) * Math.sqrt(i / 13) * 0.5,
            1.42 + (13 - i) * 0.022,
            Math.cos(i * 2.4) * Math.sqrt(i / 13) * 0.5,
          ]),
        ),
      ),
    };
  }, []);
  return (
    <>
      {/* Night outside */}
      <mesh position={[-12, 14, -46]}>
        <planeGeometry args={[140, 70]} />
        <meshBasicMaterial color="#1d3270" fog={false} />
      </mesh>
      <mesh position={[-8.3, 6.3, -24]}>
        <sphereGeometry args={[1.15, 32, 20]} />
        <meshBasicMaterial color="#f4f0d8" fog={false} />
      </mesh>
      <mesh position={[-8.3, 6.3, -24]}>
        <sphereGeometry args={[2.1, 32, 20]} />
        <meshBasicMaterial color="#9fb8f0" transparent opacity={0.16} fog={false} side={BackSide} />
      </mesh>
      {range(26).map((i) => (
        <mesh key={i} position={[-22 + r(`sx${i}`) * 26, 2.5 + r(`sy${i}`) * 9, -40]}>
          <sphereGeometry args={[0.05 + r(`ss${i}`) * 0.06, 8, 6]} />
          <meshBasicMaterial color="#dfe8ff" fog={false} />
        </mesh>
      ))}
      <Built build={look.garden} dark={false} />
      {(
        [
          [-12.5, -19, 0.4],
          [-5.1, -20, 2.4],
        ] as const
      ).map(([x, z, turn]) => (
        <group key={x} rotation={[0, 0, breeze(1.1, x) * 0.01]}>
          <Built
            build={cosy ? TREES[0] : buildPalm}
            dark={false}
            position={[x, -4.5, z]}
            rotation={[0, turn, 0]}
          />
        </group>
      ))}

      <Built build={look.walls} dark={false} wear={look.wear.walls} />
      <Built build={look.floor} dark={false} roughness={0.42} wear={look.wear.floor} />
      <Built build={look.wood} dark={false} roughness={0.55} wear={look.wear.wood} />
      <Built build={look.things} dark={false} roughness={cosy ? 0.7 : 0.4} />
      <Built build={look.mat} dark={false} roughness={0.95} />
      <Built build={buildCloth} dark={false} roughness={0.95} />

      {/* Curtain in the kitchen door, moved by the wind */}
      {range(cosy ? 0 : 7).map((i) => (
        <mesh
          key={i}
          castShadow
          receiveShadow
          position={[
            2.9 + i * 0.13 + breeze(1.2, i * 0.5) * 0.03,
            3.7,
            -4.85 + breeze(1.5, i * 0.8) * 0.05,
          ]}
        >
          <boxGeometry args={[0.17, 5.1, 0.1]} />
          <meshStandardMaterial color={i % 2 ? "#c9783a" : "#dd9350"} roughness={0.95} />
        </mesh>
      ))}

      {tin ? (
        <group position={tin} rotation={[tilt, 0, 0]}>
          <Built build={buildTin} dark={false} roughness={0.32} />
          {contents ? (
            <>
              <pointLight position={[0.3, 2.4, 1]} color="#fff0d8" intensity={13} distance={7} />
              <Built build={buildSewingKit} dark={false} roughness={0.5} />
              <Built
                build={buildLid}
                dark={false}
                roughness={0.32}
                position={[1.35, 0.05, 1]}
                rotation={[0, 0.5, 0]}
              />
            </>
          ) : (
            <group position={[0, 0.5, 0.74]} rotation={[lid * 1.12, 0, 0]}>
              <Built build={buildLid} dark={false} roughness={0.32} />
            </group>
          )}
          {/* The secret glows on the face of whoever looks in */}
          <pointLight
            position={[0, 0.75, -0.25]}
            color="#ffc65a"
            intensity={contents ? 0 : lid * 16}
            distance={6}
          />
        </group>
      ) : null}

      {shirt ? (
        <group position={shirt} rotation={[-0.12, 0, breeze(1.4) * 0.02]}>
          <Built build={buildTinyShirt} dark={false} roughness={0.95} />
        </group>
      ) : null}

      {cosy ? (
        found && (
          <group position={POT} rotation={[0, -0.22, 0]}>
            <Built build={CARTON.base} dark={false} roughness={0.8} />
            <Built build={CARTON.open} dark={false} roughness={0.8} />
            <CartonLabel />
            <Solid geometry={cookies} roughness={0.7} />
          </group>
        )
      ) : (
        <Pot found={found} cookies={cookies} />
      )}

      {/* Moonlight in the air, from the window to the tin */}
      <Beam
        position={[2.2, 0.8, 3.2]}
        height={9.9}
        top={1.35}
        bottom={1.7}
        tilt={beam}
        color="#8fb0ff"
        strength={0.42 * (1 - mood * 0.85)}
      />

      {/* Lamp over the table */}
      <group position={[0, 8, -1]} rotation={[breeze(1.1) * 0.02, 0, breeze(1.4) * 0.025]}>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.9, 8]} />
          <meshStandardMaterial color="#1d1a1c" />
        </mesh>
        <group position={[0, -1.1, 0]}>
          <Solid geometry={look.lamp} roughness={0.4} shadow={false} />
          <mesh position={[0, -0.22, 0]}>
            <sphereGeometry args={[0.19, 20, 14]} />
            <meshBasicMaterial color={blend("#6f7590", "#ffe6b0", lamps)} />
          </mesh>
        </group>
        <pointLight
          position={[0, -2.3, 0.6]}
          color="#ffcf98"
          intensity={78 * lamps}
          distance={24}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-normalBias={0.05}
          shadow-radius={5}
        />
      </group>
      {/* Moonlight on a face at the window */}
      <pointLight
        position={[WINDOW[0] - 0.6, 5.2, -4]}
        color="#b4c8ff"
        intensity={9 * (1 - mood * 0.7)}
        distance={5}
      />
      {/* Small flame of the brass lamp, always on, and the light from the kitchen */}
      <mesh position={[1.72, 5.42, -4.4]} scale={[1, 1.7 + breeze(11) * 0.16, 1]}>
        <sphereGeometry args={[0.06, 12, 10]} />
        <meshBasicMaterial color="#ffc860" />
      </mesh>
      <pointLight
        position={[1.7, 5.6, -4]}
        color="#ff9d42"
        intensity={5 + breeze(9) * 0.5 + lamps * 7}
        distance={8}
      />
      <pointLight
        position={[4.2, 5, -6.8]}
        color="#ff9a4a"
        intensity={9 + lamps * 16}
        distance={9}
      />
      <pointLight position={[4.6, 5.4, 1]} color="#ffb870" intensity={13 * lamps} distance={13} />
    </>
  );
};
