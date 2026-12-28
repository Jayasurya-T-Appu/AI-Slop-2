import { random } from "remotion";
import { ball, box, type Parts, tube } from "../components/solid";
import { type Kit, Sign } from "./Town";

/**
 * The house of the BloxTales family: walls, window, floor and furniture for `<AmmaHouse style="cosy">`.
 * Window, door, shelf and table are exactly where the Kerala house has them, so the same shots fit both.
 */

const range = (n: number) => new Array(n).fill(0).map((_, i) => i);
const r = (k: string) => random(`cosy-${k}`);
const WHITE = "#f3efe6";
const PAPER = "#8fb3c4";
const STRIPE = "#9dc0cf";
const OAK = "#b57a45";
const OAK_LIGHT = "#cc935a";
const OAK_DARK = "#8a5830";
const [WX, WY] = [-3.4, 4.6];
const TABLE = 2;

/** Back wall between x0 and x1, y0 and y1: white panels below 2.6, striped paper above */
const wall = (x0: number, x1: number, y0: number, y1: number): Parts => {
  const w = x1 - x0;
  const low = Math.min(2.6, y1);
  const high = Math.max(2.6, y0);
  return [
    ...(y0 < 2.6
      ? [
          box([w, low - y0, 0.35], WHITE, [(x0 + x1) / 2, (y0 + low) / 2, -5.17], undefined, 0),
          ...range(Math.round(w / 0.7)).map((i) => {
            const step = w / Math.round(w / 0.7);
            return box(
              [step - 0.18, 1.5, 0.05],
              "#e6e0d2",
              [x0 + (i + 0.5) * step, 1.35, -4.98],
              undefined,
              0.02,
            );
          }),
        ]
      : []),
    ...(y1 > 2.6
      ? [
          box([w, y1 - high, 0.35], PAPER, [(x0 + x1) / 2, (high + y1) / 2, -5.17], undefined, 0),
          ...range(Math.floor(w / 0.6)).map((i) =>
            box(
              [0.26, y1 - high, 0.02],
              STRIPE,
              [x0 + 0.3 + i * 0.6, (high + y1) / 2, -4.99],
              undefined,
              0,
            ),
          ),
        ]
      : []),
  ];
};

export const cosyWalls = (kit: Kit) => {
  kit.add(
    ...wall(-7, -4.9, 0, 8.3),
    ...wall(-4.9, -1.9, 0, 3),
    ...wall(-4.9, -1.9, 6.2, 8.3),
    ...wall(-1.9, 2.7, 0, 8.3),
    ...wall(2.7, 4.7, 6.3, 8.3),
    ...wall(4.7, 7, 0, 8.3),
    ...(
      [
        [-7, -5.05],
        [-1.75, 2.45],
        [4.95, 7],
      ] as const
    ).flatMap(([a, b]) => [
      box([b - a, 0.16, 0.14], WHITE, [(a + b) / 2, 2.6, -4.93], undefined, 0.03),
      box([b - a, 0.42, 0.12], WHITE, [(a + b) / 2, 0.21, -4.94], undefined, 0.03),
    ]),
    ...[-1, 1].flatMap((s) => [
      box([0.35, 2.6, 15], WHITE, [s * 7.1, 1.3, 2.4], undefined, 0),
      box([0.35, 5.8, 15], PAPER, [s * 7.1, 5.5, 2.4], undefined, 0),
      box([0.14, 0.16, 15], WHITE, [s * 6.9, 2.6, 2.4], undefined, 0),
      box([0.12, 0.42, 15], WHITE, [s * 6.88, 0.21, 2.4], undefined, 0),
    ]),
    // Kitchen behind the door
    box([5, 9, 0.2], "#e2c98a", [4, 4, -8.6], undefined, 0),
    box([0.2, 9, 3.6], "#d8bd7c", [2, 4, -7], undefined, 0),
    box([0.2, 9, 3.6], "#d8bd7c", [6, 4, -7], undefined, 0),
  );
};

export const cosyWood = (kit: Kit) => {
  kit.add(
    box([14.6, 0.2, 15], "#d8d2c4", [0, 8.3, 2.4], undefined, 0),
    ...range(5).map((i) => box([14.4, 0.4, 0.42], OAK, [0, 8.05, -3.6 + i * 2.6], undefined, 0.05)),
    box([14.4, 0.3, 0.3], WHITE, [0, 8.1, -4.85], undefined, 0.06),
    // Window with a white frame and thin bars
    ...[-1.58, 1.58].map((dx) => box([0.3, 3.7, 0.5], WHITE, [WX + dx, WY, -5.05])),
    ...[-1.7, 1.7].map((dy) => box([3.5, 0.3, 0.5], WHITE, [WX, WY + dy, -5.05])),
    box([3.9, 0.16, 0.8], WHITE, [WX, WY - 1.86, -4.85], undefined, 0.04),
    ...range(4).map((i) =>
      box([0.08, 3.3, 0.08], WHITE, [WX - 0.96 + i * 0.64, WY, -5.05], undefined, 0.02),
    ),
    // Curtains on a rail
    tube([0.06, 0.06, 5.2], OAK_DARK, [WX, 6.75, -4.55], [0, 0, Math.PI / 2], 14),
    ...[-1, 1].flatMap((s) => [
      ball(0.13, OAK_DARK, [WX + s * 2.65, 6.75, -4.55]),
      ...range(5).map((i) =>
        box(
          [0.22, 4.4, 0.16 + (i % 2) * 0.1],
          i % 2 ? "#e2604a" : "#ee7560",
          [WX + s * (1.72 + i * 0.18), 4.5, -4.55],
          undefined,
          0.07,
        ),
      ),
    ]),
    // Door to the kitchen
    ...[2.62, 4.78].map((x) => box([0.36, 6.5, 0.5], WHITE, [x, 3.25, -5])),
    box([2.8, 0.4, 0.56], WHITE, [3.7, 6.42, -5]),
    // Shelf in the middle
    box([3.7, 0.16, 0.8], OAK_LIGHT, [0.35, 4.35, -4.6], undefined, 0.03),
    ...[-1.1, 1.8].map((x) => box([0.14, 0.5, 0.6], WHITE, [x, 4.05, -4.7])),
    // Table
    ...[-1.35, 1.35].flatMap((x) =>
      [-0.6, 0.6].map((z) => box([0.24, 1.8, 0.24], WHITE, [x, 0.9, z], undefined, 0.05)),
    ),
    box([2.8, 0.4, 1.3], WHITE, [0, 1.62, 0], undefined, 0.04),
    box([3.3, 0.16, 1.75], OAK_LIGHT, [0, TABLE - 0.08, 0], undefined, 0.06),
    // Small table with a lamp beside the armchair
    tube([0.55, 0.55, 0.12], OAK_LIGHT, [-4.1, 1.5, -3.7], undefined, 30),
    tube([0.08, 0.08, 1.4], OAK_DARK, [-4.1, 0.75, -3.7]),
    tube([0.35, 0.4, 0.1], OAK_DARK, [-4.1, 0.06, -3.7], undefined, 26),
  );
};

export const cosyFloor = (kit: Kit) => {
  kit.add(
    box([14.6, 0.3, 15], OAK_DARK, [0, -0.17, 2.4], undefined, 0),
    // Boards of different lengths and shades
    ...range(26).flatMap((i) => {
      const x = -7 + i * 0.56;
      const cut = -4.5 + r(`cut${i}`) * 9;
      const shade = (k: number) => ["#a96f3e", "#b57a45", "#9f6636", "#bd834d"][(i * 3 + k) % 4];
      return [
        box([0.54, 0.03, cut + 5], shade(0), [x, -0.01, (cut - 5) / 2], undefined, 0),
        box([0.54, 0.03, 9.86 - cut], shade(1), [x, -0.01, (cut + 0.02 + 9.88) / 2], undefined, 0),
      ];
    }),
    box([5, 0.2, 4], "#c9c2b2", [4, -0.1, -6.9], undefined, 0),
  );
};

/** Photograph in a frame: people as simple shapes, no real faces */
const photo = (x: number, y: number, w: number, h: number, who: string[][], turn = 0): Parts => [
  box([w, h, 0.08], OAK_DARK, [x, y, -4.9], [0, 0, turn], 0.02),
  box([w - 0.16, h - 0.16, 0.1], "#eaf2f4", [x, y, -4.9], [0, 0, turn], 0),
  ...who.flatMap(([skin, hair, shirt], i) => {
    const px = x + (i - (who.length - 1) / 2) * 0.4;
    return [
      box([0.24, 0.24, 0.06], skin, [px, y + 0.08, -4.84], undefined, 0.03),
      box([0.28, 0.12, 0.08], hair, [px, y + 0.22, -4.84], undefined, 0.03),
      box([0.32, 0.28, 0.06], shirt, [px, y - 0.2, -4.84], undefined, 0.03),
    ];
  }),
];

export const cosyThings = (kit: Kit) => {
  const [ax, az] = [-5.7, -2.2];
  kit.add(
    // Green armchair with a yellow cushion
    box([1.9, 0.75, 1.9], "#3f8f6a", [ax, 0.75, az], undefined, 0.18),
    box([0.55, 2.3, 1.9], "#3a8562", [ax - 0.8, 1.6, az], [0, 0, 0.08], 0.2),
    ...[-0.95, 0.95].map((z) =>
      box([1.8, 1, 0.42], "#3a8562", [ax + 0.05, 1.1, az + z], undefined, 0.16),
    ),
    box([0.4, 0.9, 0.95], "#ffc93c", [ax - 0.35, 1.6, az], [0.2, 0, 0.25], 0.16),
    ...[-0.75, 0.75].flatMap((x) =>
      [-0.75, 0.75].map((z) => box([0.18, 0.4, 0.18], OAK_DARK, [ax + x, 0.2, az + z])),
    ),
    // Lamp on the small table
    tube([0.12, 0.24, 0.7], "#e2604a", [-4.1, 1.9, -3.7], undefined, 24),
    tube([0.28, 0.48, 0.55], "#fff0cf", [-4.1, 2.5, -3.7], undefined, 30),

    // Shelf: books, a jar, a candle
    ...["#e2604a", "#3f7fd0", "#ffc93c", "#3f8f6a", "#8f5bd6", "#e2604a"].map((color, i) =>
      box(
        [0.19, 0.78 + (i % 3) * 0.1, 0.5],
        color,
        [-1.25 + i * 0.21, 4.82 + (i % 3) * 0.05, -4.6],
        [0, 0, i === 5 ? -0.14 : 0],
        0.02,
      ),
    ),
    tube([0.26, 0.26, 0.56], "#dfeef2", [0.62, 4.71, -4.6], undefined, 26),
    tube([0.28, 0.28, 0.12], "#3f7fd0", [0.62, 5.04, -4.6], undefined, 26),
    tube([0.3, 0.36, 0.1], "#d9a03c", [1.6, 4.48, -4.5], undefined, 28),
    tube([0.14, 0.14, 0.86], "#fbf3df", [1.66, 4.95, -4.42], undefined, 22),

    // Wall: family photographs, clock, calendar
    ...photo(
      -0.3,
      6.3,
      1.3,
      1,
      [
        ["#f0b793", "#7a3d1c", "#b48cf0"],
        ["#f2b48c", "#2f9a4a", "#ffc21f"],
      ],
      0.02,
    ),
    ...photo(0.95, 6.5, 0.9, 1.2, [["#f0bf9d", "#e4e6ee", "#3f8f8a"]], -0.025),
    tube([0.46, 0.46, 0.14], "#e2604a", [2, 6.6, -4.9], [Math.PI / 2, 0, 0], 32),
    tube([0.38, 0.38, 0.16], "#fffaf0", [2, 6.6, -4.89], [Math.PI / 2, 0, 0], 32),
    box([0.04, 0.27, 0.03], "#222222", [2, 6.71, -4.79], undefined, 0),
    box([0.2, 0.04, 0.03], "#222222", [2.08, 6.6, -4.79], undefined, 0),
    box([1.05, 1.5, 0.05], "#fffaf0", [5.85, 5.1, -4.95], [0, 0, 0.02], 0),
    box([1.05, 0.62, 0.07], "#3f7fd0", [5.85, 5.5, -4.94], [0, 0, 0.02], 0),
    ...range(20).map((i) =>
      box(
        [0.1, 0.07, 0.02],
        i % 5 ? "#4b4f5c" : "#d8453a",
        [5.48 + (i % 5) * 0.18, 5 - Math.floor(i / 5) * 0.15, -4.91],
        undefined,
        0,
      ),
    ),
    box([0.32, 0.46, 0.08], WHITE, [2.1, 3.4, -4.95], undefined, 0.03),
    box([0.1, 0.18, 0.12], "#d8d2c4", [2.1, 3.4, -4.93], undefined, 0.02),

    // Kitchen: refrigerator with magnets, and a cupboard
    box([1.7, 5.4, 1.2], "#f2f4f4", [3.5, 2.7, -7.8], undefined, 0.12),
    box([1.72, 0.05, 1.22], "#b9c2c6", [3.5, 3.7, -7.8], undefined, 0),
    ...[2.7, 4.6].map((y) => box([0.09, 0.9, 0.12], "#9aa4a9", [4.15, y, -7.15])),
    ...["#e2604a", "#ffc93c", "#3f7fd0", "#3f8f6a"].map((color, i) =>
      box([0.17, 0.17, 0.05], color, [3 + (i % 2) * 0.42, 4.3 + i * 0.22, -7.17], [0, 0, i]),
    ),
    box([1.5, 2.6, 1.2], "#5f9fb0", [5.2, 1.3, -7.8]),
    box([1.6, 0.14, 1.3], OAK_LIGHT, [5.2, 2.68, -7.8]),

    // Plant in the corner
    tube([0.42, 0.3, 0.7], "#e2604a", [1.75, 0.35, -4.3], undefined, 26),
    tube([0.45, 0.45, 0.12], "#c94f3b", [1.75, 0.7, -4.3], undefined, 26),
    ...range(11).map((i) =>
      box(
        [0.2, 1.1 + r(`leaf${i}`) * 0.5, 0.07],
        i % 2 ? "#3f9a55" : "#57b56a",
        [1.75 + Math.sin(i * 2.4) * 0.24, 1.35, -4.3 + Math.cos(i * 2.4) * 0.2],
        [Math.cos(i * 2.4) * 0.35, i, -Math.sin(i * 2.4) * 0.35],
        0.05,
      ),
    ),
  );
};

export const cosyRug = (kit: Kit) => {
  kit.add(
    ...["#3f6fb0", "#f3efe6", "#e2604a", "#f3efe6", "#5b8fd0"].map((color, i) =>
      box([6 - i * 0.55, 0.03 + i * 0.006, 3.6 - i * 0.55], color, [0, 0.02, 0.2], undefined, 0.01),
    ),
  );
};

/** Clump of broccoli */
const broccoli = (x: number, y: number, z: number, size: number): Parts => [
  tube([0.09 * size, 0.12 * size, 0.4 * size], "#b5d47a", [x, y, z], undefined, 12),
  ...range(8).map((i) =>
    ball(0.15 * size, i % 2 ? "#2f8f3f" : "#43a852", [
      x + Math.sin(i * 0.9) * (i ? 0.19 : 0) * size,
      y + (0.3 + (i ? 0 : 0.1)) * size,
      z + Math.cos(i * 0.9) * (i ? 0.19 : 0) * size,
    ]),
  ),
];

/** Big green carton. Nobody looks in there. */
const buildCarton = (kit: Kit) => {
  const [G, W] = ["#3f9a4c", 1.62];
  kit.add(
    box([W, 0.06, 1.3], G, [0, 0.03, 0], undefined, 0),
    ...[-1, 1].flatMap((s) => [
      box([W, 1.4, 0.06], G, [0, 0.7, s * 0.63], undefined, 0),
      box([0.06, 1.4, 1.3], "#358641", [s * 0.79, 0.7, 0], undefined, 0),
    ]),
  );
};
const buildFlaps = (kit: Kit) => {
  const F = "#58b565";
  kit.add(
    box([0.6, 0.05, 1.26], F, [1.02, 1.24, 0], [0, 0, -0.75], 0),
    box([0.6, 0.05, 1.26], F, [-1.02, 1.24, 0], [0, 0, 0.75], 0),
    // Broccoli that had to make room
    ...broccoli(-0.5, 0.2, 1.35, 1),
    ...broccoli(0.35, 0.18, 1.6, 0.85),
    ...broccoli(1.05, 0.2, 1.2, 0.9),
  );
};
export const CARTON = {
  base: buildCarton,
  open: buildFlaps,
};
export const CartonLabel = () => (
  <Sign
    lines={[
      { text: "BROCCOLI", size: 1.1 },
      { text: "100% GREEN", size: 0.6 },
    ]}
    size={[1.5, 0.72]}
    position={[0, 0.78, 0.67]}
    ink="#1f5f2c"
    paper="#fff6d8"
  />
);

/** Outside the window */
export const cosyGarden = (kit: Kit) => {
  kit.add(
    box([60, 0.2, 40], "#1a2a30", [0, -0.6, -26], undefined, 0),
    ...range(14).map((i) =>
      box([0.4, 2.4, 0.12], "#5a6a86", [-10 + i * 0.75, 0.7, -10.5], undefined, 0),
    ),
    box([11, 0.18, 0.1], "#5a6a86", [-5, 1.3, -10.4], undefined, 0),
    // Neighbours who are still awake
    box([7, 5, 4], "#2f4270", [-13, 2, -27], undefined, 0),
    ...[-1, 1].map((s) =>
      box([4.9, 0.3, 4.6], "#22315a", [-13 + s * 1.9, 5.6, -27], [0, 0, s * -0.6], 0),
    ),
    ...[-14.5, -11.6].map((x) => box([1.1, 1.3, 0.1], "#ffcf6b", [x, 2.8, -24.9], undefined, 0)),
  );
};
