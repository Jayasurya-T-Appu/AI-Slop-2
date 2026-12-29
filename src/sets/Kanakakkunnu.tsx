import { useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { CanvasTexture, Euler, Matrix4, Quaternion, Shape, SRGBColorSpace, Vector3 } from "three";
import type { Vec3 } from "../components/Block";
import { type Lamp, lampLine, Lamps, lampSkin, Lantern } from "../components/lights";
import { arch, ball, bow, box, lock, merge, type Parts, slab, tube } from "../components/solid";
import type { Wear } from "../components/wear";
import { Built, buildPalm, type Kit, Sign, TREES } from "./Town";
import { Crowd, type Person, Townsperson } from "./Townsfolk";

/**
 * Kanakakkunnu in Thiruvananthapuram during Varnolsavam, the festival of lights at Christmas 2026.
 * One small world along z: street and stairs (z = 112 to 80), castle (75), crab (44), sea (30 to
 * -45), stalls (-75) and palace (-120). A side path leads to the Christmas corner at x = -62.
 * The garden is at y = 0 and the street in front of it at y = -4.
 */

export type FestivalSpot = "gate" | "ticket" | "crab" | "sea" | "food" | "palace" | "santa";

/** Where the characters stand. They look at +z, and the sight of the spot is behind them. */
const SPOTS: Record<FestivalSpot, Vec3> = {
  gate: [0, -4, 112],
  ticket: [-15, -4, 118],
  crab: [0, 0, 66],
  sea: [0, 0, 18],
  food: [0, 0, -56],
  palace: [-3, 0, -90],
  santa: [-62, 0, -44],
};
/** The entrance is built around z = 40 and stands this much further forward */
const ENTRANCE = 40;
/** Half of the width of the main path */
const HALF = 10;

/** Pass to <Stage>. */
export const FESTIVAL_STAGE = {
  background: "#070a24",
  shadowArea: 26,
  haze: { color: "#1a1f66", density: 0.006 },
  bloom: { intensity: 0.75, threshold: 0.8, radius: 0.72 },
  exposure: 1.08,
  vignette: 0.42,
  lighting: {
    keyPosition: [-9, 17, 15] as Vec3,
    keyColor: "#b9c6ff",
    keyLight: 1.15,
    skyColor: "#4d63e0",
    groundColor: "#4a2c6e",
    skyLight: 1.05,
    fillLight: 0.3,
    fillColor: "#ff9ad0",
    intensity: 0.1,
    shadowBlur: 3,
    sunSize: 0,
  },
};

const range = (n: number) => new Array(n).fill(0).map((_, i) => i);
const r = (key: string) => random(`festival-${key}`);
const WARM = "#ffc766";
const BRICK_WEAR: Wear = { stains: 0.3, ground: 0.25 };
const PATH_WEAR: Wear = { stains: 0.35, cracks: 0.25 };

/** Moves, turns and scales pieces that were made around the origin */
export const place = (
  parts: Parts,
  at: Vec3,
  turn: Vec3 = [0, 0, 0],
  size: Vec3 = [1, 1, 1],
): Parts => {
  const m = new Matrix4().compose(
    new Vector3(...at),
    new Quaternion().setFromEuler(new Euler(...turn)),
    new Vector3(...size),
  );
  return parts.map((g) => g.applyMatrix4(m));
};
export const egg = (size: Vec3, color: string, at: Vec3, turn?: Vec3): Parts =>
  place([ball(1, color, [0, 0, 0])], at, turn, size);
/** Round stick between two points */
export const stick = (
  a: Vec3,
  b: Vec3,
  from: number,
  to: number,
  color: string,
  sides = 12,
): Parts => {
  const way = new Vector3(...b).sub(new Vector3(...a));
  const turn = new Euler().setFromQuaternion(
    new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), way.clone().normalize()),
  );
  return [
    tube(
      [to, from, way.length()],
      color,
      a.map((v, i) => (v + b[i]) / 2) as Vec3,
      [turn.x, turn.y, turn.z],
      sides,
    ),
  ];
};
export const path = (points: Vec3[], from: number, to: number, color: string): Parts =>
  range(points.length - 1).flatMap((i) => {
    const w = (k: number) => from + ((to - from) * k) / (points.length - 1);
    return [
      ...stick(points[i], points[i + 1], w(i), w(i + 1), color),
      ball(w(i + 1), color, points[i + 1]),
    ];
  });

// ---------------------------------------------------------------- ground

const buildGround = (kit: Kit) => {
  const [stone, line] = ["#8d7f7a", "#6b5f60"];
  kit.add(
    // Garden on the hill, and the street below
    box([320, 4, 270], "#27502f", [-10, -2.02, -55], undefined, 0),
    box([320, 1, 130], "#3b3a4a", [-10, -4.5, 145], undefined, 0),
    // Main path, square with the stalls, side path and Christmas square
    box([HALF * 2, 0.08, 188], stone, [0, 0, -14], undefined, 0),
    box([54, 0.07, 26], stone, [0, 0, -76], undefined, 0),
    box([48, 0.07, 16], stone, [0, 0, -112], undefined, 0),
    box([40, 0.07, 9], stone, [-28, 0, -46], undefined, 0),
    box([32, 0.08, 52], stone, [-62, 0, -52], undefined, 0),
    box([52, 0.08, 46], "#7d7280", [0, -3.99, 114], undefined, 0),
    // Lines between the stones
    ...range(47).map((i) =>
      box([HALF * 2, 0.02, 0.08], line, [0, 0.045, 78 - i * 4], undefined, 0),
    ),
    ...[-5, 0, 5].map((x) => box([0.08, 0.02, 188], line, [x, 0.045, -14], undefined, 0)),
    ...range(13).map((i) =>
      box([52, 0.02, 0.08], "#5f5668", [0, -3.945, 93 + i * 3.5], undefined, 0),
    ),
    ...range(13).map((i) => box([32, 0.02, 0.08], line, [-62, 0.045, -28 - i * 4], undefined, 0)),
    // Low borders of the path
    ...[-1, 1].flatMap((s) => [
      box([0.5, 0.45, 118], "#c9b9a8", [s * (HALF + 0.2), 0.2, 18], undefined, 0.08),
      box([0.5, 0.45, 52], "#c9b9a8", [-62 + s * 16.2, 0.2, s > 0 ? -76 : -52], undefined, 0.08),
    ]),
    // Houses of the city behind the trees
    ...range(46).map((i) => {
      const h = 7 + r(`ch${i}`) * 17;
      return box(
        [7 + r(`cw${i}`) * 6, h, 5],
        i % 2 ? "#1b2454" : "#222c63",
        [-160 + i * 7, h / 2, -178 - r(`cz${i}`) * 8],
        undefined,
        0,
      );
    }),
  );
};

const STEPS = 10;
/** Stairs up to the garden, with brick walls and lamp posts */
const buildStairs = (kit: Kit) => {
  kit.add(
    ...range(STEPS).map((i) =>
      box(
        [22, 0.4, 13 - i * 1.2],
        i % 2 ? "#57505f" : "#655d6b",
        [0, -3.8 + i * 0.4, 40 + (12 - i * 1.2) / 2],
        undefined,
        0.05,
      ),
    ),
    ...[-1, 1].flatMap((s) => [
      box([140, 4.4, 0.8], "#7d3f34", [s * 81.5, -2, 40.2], undefined, 0),
      box([140, 0.35, 1.2], "#d8c9b4", [s * 81.5, 0.3, 40.2], undefined, 0.06),
      box([1, 2.6, 7], "#8a463a", [s * 11.6, -2.9, 48.5], undefined, 0.05),
      box([1, 4.6, 5], "#8a463a", [s * 11.6, -1.9, 42.5], undefined, 0.05),
      box([1.3, 0.3, 7.2], "#d8c9b4", [s * 11.6, -1.5, 48.6], undefined, 0.06),
      box([1.3, 0.3, 5.2], "#d8c9b4", [s * 11.6, 0.5, 42.6], undefined, 0.06),
      ...range(6).map((i) =>
        box([0.06, 0.05, 11.6], "#5d2c25", [s * 11.08, -3.7 + i * 0.5, 46], undefined, 0),
      ),
    ]),
  );
};

// ---------------------------------------------------------------- entrance

const NIGHT_BLUE = "#33488f";
/** Three towers and a wall of cloth and wire, covered in lights. Its foot is at the origin. */
const castleParts = (): Parts => [
  ...[-11, 0, 11].flatMap((x): Parts => {
    const [z, h] = x ? [0, 12] : [-1.5, 13];
    return [
      tube([1.75, 1.9, h], NIGHT_BLUE, [x, h / 2, z], undefined, 28),
      tube([2.15, 1.8, 0.8], "#5d78d0", [x, h, z], undefined, 28),
      ...range(9).map((i) => {
        const a = (i / 9) * Math.PI * 2;
        return box(
          [0.7, 0.8, 0.4],
          "#5d78d0",
          [x + Math.sin(a) * 2, h + 0.7, z + Math.cos(a) * 2],
          [0, a, 0],
        );
      }),
      tube([0.05, 1.95, 5.2], "#1f45ff", [x, h + 3.2, z], undefined, 28),
      tube([0.05, 0.05, 1.4], "#cfe0ff", [x, h + 6.2, z], undefined, 8),
      ball(0.16, "#ffffff", [x, h + 6.9, z]),
    ];
  }),
  ...[-1, 1].flatMap((s) => [
    box([8, 8, 0.8], NIGHT_BLUE, [s * 5.9, 4, -0.7], undefined, 0),
    box([14, 7.4, 0.8], NIGHT_BLUE, [s * 19, 3.7, -1.4], [0, s * -0.16, 0], 0),
    ...range(7).map((i) => box([0.75, 0.8, 0.8], "#5d78d0", [s * (2.4 + i * 1.15), 8.3, -0.7])),
    ...range(11).map((i) =>
      box([0.75, 0.8, 0.8], "#5d78d0", [s * (13.2 + i * 1.2), 7.7, -0.9 - i * 0.2]),
    ),
  ]),
];

/** Pointed arch as a line of points */
const pointed = (w: number, h: number, count: number): [number, number][] =>
  range(count).map((i) => {
    const k = (i / (count - 1)) * 2 - 1;
    const u = Math.abs(k);
    if (u > 0.55) return [Math.sign(k) * w, (h * 0.62 * (1 - u)) / 0.45];
    const v = u / 0.55;
    return [
      Math.sign(k) * w * Math.sin((v * Math.PI) / 2),
      h - h * 0.38 * (1 - Math.cos((v * Math.PI) / 2)) ** 0.8,
    ];
  });

const castleLamps = (): Lamp[] => [
  ...[-11, 0, 11].flatMap((x) => {
    const [z, h] = x ? [0, 12] : [-1.5, 13];
    return [
      ...range(11).flatMap((i) => {
        const a = (i / 10 - 0.5) * Math.PI * 1.05;
        const at = (d: number, y: number): Vec3 => [x + Math.sin(a) * d, y, z + Math.cos(a) * d];
        return [
          ...lampLine(at(1.95, 0.4), at(1.85, h - 0.6), 26, i % 2 ? "#ffffff" : "#cfe0ff"),
          ...lampLine(at(1.98, h + 0.8), at(0.12, h + 5.7), 15, "#4f7dff"),
        ];
      }),
      ...range(22).map((i): Lamp => {
        const a = (i / 21 - 0.5) * Math.PI;
        return [[x + Math.sin(a) * 2.25, h + 0.1, z + Math.cos(a) * 2.25], "#ffffff"];
      }),
    ];
  }),
  ...[-1, 1].flatMap((s) => [
    ...range(11).flatMap((i) =>
      lampLine([s * (2.7 + i * 0.6), 0.4, -0.2], [s * (2.7 + i * 0.6), 7.8, -0.2], 16, "#b9ccff"),
    ),
    ...range(19).flatMap((i) =>
      lampLine(
        [s * (13 + i * 0.7), 0.4, -0.5 - i * 0.1],
        [s * (13 + i * 0.7), 7.2, -0.5 - i * 0.1],
        15,
        "#b9ccff",
      ),
    ),
  ]),
  ...[1.9, 2.25, 2.6].flatMap((w, i) =>
    pointed(w, 6.4 + i * 0.5, 54).map(([x, y]): Lamp => [[x, y, 0.62], i === 1 ? WARM : "#eaffd8"]),
  ),
];

/** Big numbers made of one glowing line */
export const Neon = ({
  text,
  size: [w, h],
  position,
  color,
  font = "900 {}px Georgia, 'Times New Roman', serif",
}: {
  text: string;
  size: [number, number];
  position: Vec3;
  color: string;
  font?: string;
}) => {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1536;
    canvas.height = Math.round((1536 * h) / w);
    const c = canvas.getContext("2d");
    if (!c) throw new Error("No canvas for the lights");
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = font.replace("{}", "100");
    const px = Math.min(
      canvas.height * 1.12,
      (100 * canvas.width * 0.94) / c.measureText(text).width,
    );
    c.font = font.replace("{}", `${px}`);
    c.lineJoin = "round";
    for (const [width, ink] of [
      [px * 0.075, "#7a3a08"],
      [px * 0.05, color],
      [px * 0.02, "#fff6d0"],
    ] as const) {
      c.lineWidth = width;
      c.strokeStyle = ink;
      c.strokeText(text, canvas.width / 2, canvas.height * 0.54);
    }
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [text, w, h, color, font]);
  return (
    <mesh position={position}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={texture} transparent alphaTest={0.05} color={[1.35, 1.35, 1.35]} />
    </mesh>
  );
};

/** Deer of white lights with a red scarf, looking to +x */
const deerParts = (): Parts => [
  ...egg([1.75, 0.95, 0.8], "#dfe8ff", [0, 3.2, 0]),
  ...[
    [1.15, 0.4],
    [1.15, -0.4],
    [-1.2, 0.4],
    [-1.2, -0.4],
  ].flatMap(([x, z]) => stick([x, 3, z], [x * 1.08, 0, z], 0.32, 0.15, "#dfe8ff")),
  ...stick([1.2, 3.5, 0], [2, 5.4, 0], 0.62, 0.4, "#dfe8ff"),
  ...egg([0.85, 0.48, 0.45], "#dfe8ff", [2.35, 5.7, 0], [0, 0, -0.2]),
  ...[-1, 1].flatMap((s) => [
    ...path(
      [
        [1.95, 6, s * 0.2],
        [1.6, 7.1, s * 0.8],
        [1.9, 8.2, s * 1.5],
      ],
      0.13,
      0.06,
      "#ffffff",
    ),
    ...stick([1.6, 7.1, s * 0.8], [2.4, 7.7, s * 0.7], 0.09, 0.05, "#ffffff"),
    ...stick([1.7, 7.6, s * 1.1], [1.1, 8.4, s * 1.2], 0.08, 0.05, "#ffffff"),
  ]),
];
const DEER_SCARF = merge([tube([0.62, 0.72, 0.4], "#d8202c", [1.55, 4.3, 0], [0, 0, -0.4])]);

// ---------------------------------------------------------------- sea

const CRAB = "#ff5426";
const CRAB_LIGHT = "#ff9a4d";
/** Everybody walks into the garden under this crab. The opening is 6 wide. */
const crabParts = (): Parts => [
  ...egg([6, 2.5, 2.4], CRAB, [0, 8.6, 0]),
  ...egg([5, 1.5, 2.2], CRAB_LIGHT, [0, 7.5, 0.55]),
  ...range(5).flatMap((i) =>
    egg([0.42, 0.42, 0.2], "#ffd08a", [-2.8 + i * 1.4, 10.2 - Math.abs(i - 2) * 0.2, 1.8]),
  ),
  ...[-1, 1].flatMap((s) => [
    // Eyes on stalks
    ...stick([s * 1.7, 10.4, 0.8], [s * 1.9, 12.2, 1], 0.34, 0.28, CRAB),
    ...egg([1.12, 1.2, 1.05], "#fff9ea", [s * 1.95, 12.9, 1.05]),
    ...egg([0.56, 0.66, 0.4], "#17131f", [s * 1.85, 12.85, 1.9]),
    ...egg([0.2, 0.22, 0.1], "#ffffff", [s * 1.62, 13.15, 2.26]),
    // Red cheeks
    ...egg([0.62, 0.42, 0.2], "#ff2f55", [s * 3.3, 8.6, 2.12]),
    // Three legs on each side
    ...[-1.1, 0.1, 1.3].flatMap((z, i) =>
      path(
        [
          [s * 5, 8.2, z],
          [s * (7.2 + i * 0.3), 6.9, z * 1.3],
          [s * (6.4 + i * 0.5), 3.4, z * 1.5],
          [s * (5.4 + i * 0.6), 0, z * 1.6],
        ],
        0.72,
        0.24,
        i % 2 ? CRAB_LIGHT : CRAB,
      ),
    ),
    // Claw
    ...path(
      [
        [s * 5, 9.4, 0.8],
        [s * 7.4, 10, 1.6],
        [s * 7.9, 12, 1.8],
      ],
      0.8,
      0.62,
      CRAB,
    ),
    ...egg([1.5, 1.7, 0.9], CRAB, [s * 8, 13.2, 1.8]),
    ...egg([0.62, 1.5, 0.6], CRAB, [s * 7.05, 15, 1.8], [0, 0, s * 0.18]),
    ...egg([0.72, 1.7, 0.66], CRAB_LIGHT, [s * 8.9, 15.1, 1.8], [0, 0, s * 0.28]),
  ]),
  // Smile
  place([bow(1.5, 0.17, "#6b1410", [0, 0, 0])], [0, 8.75, 2.75], [0.12, 0, Math.PI])[0],
];

const WHALE = "#2f86f5";
/** Blue whale, 17 long, head at +x */
const whaleParts = (): Parts => [
  ...egg([7, 3.1, 3], WHALE, [0, 0, 0]),
  ...egg([6.3, 2.3, 2.75], "#cfeaff", [0.6, -1.05, 0]),
  ...range(6)
    .map((i) =>
      place(
        [bow(2.72 - Math.abs(i - 1) * 0.12, 0.05, "#8fc4f5", [0, 0, 0])],
        [4.6 - i * 1.1, -0.95, 0],
        [Math.PI, Math.PI / 2, 0],
      ),
    )
    .flat(),
  ...path(
    [
      [-5.4, 0.3, 0],
      [-7.6, 1.4, 0],
      [-9.2, 3.2, 0],
    ],
    1.7,
    0.55,
    WHALE,
  ),
  ...[-1, 1].flatMap((s) => [
    ...egg([1, 0.3, 2.1], "#5aa8ff", [-9.7, 3.9, s * 1.7], [s * -0.35, s * 0.5, 0.5]),
    ...egg([1, 0.3, 2.3], "#1f6cd8", [1.6, -1.9, s * 3.4], [s * 0.6, s * -0.5, 0]),
    ...egg([0.42, 0.46, 0.2], "#ffffff", [5.1, 0.55, s * 2.05], [0, s * 0.75, 0]),
    ...egg([0.26, 0.3, 0.16], "#10131f", [5.2, 0.5, s * 2.2], [0, s * 0.75, 0]),
    ...stick([6.4, -0.35, s * 1.25], [4, -0.75, s * 2.52], 0.09, 0.09, "#123c80"),
  ]),
];
const spoutLamps = (): Lamp[] =>
  [-1, -0.5, 0, 0.5, 1].flatMap((s) =>
    range(16).map((i): Lamp => {
      const k = i / 15;
      return [
        [2.4 + s * k * 2.6, 3 + Math.sin(k * 2.5) * (4.1 - Math.abs(s)), s * k * 0.8],
        i % 2 ? "#d8f4ff" : "#6fc8ff",
      ];
    }),
  );

const SHARK = "#7f9fd0";
/** Shark, 11 long, mouth open at +x */
const sharkParts = (): Parts => [
  ...egg([4.6, 1.5, 1.4], SHARK, [0, 0, 0]),
  ...egg([4, 1, 1.25], "#eef4ff", [0.2, -0.62, 0]),
  ...egg([1.15, 0.62, 0.95], "#c02a3f", [3.1, -0.55, 0]),
  ...[-1, 1].flatMap((s) => [
    ...range(6).map((i) =>
      tube(
        [0.02, 0.13, 0.36],
        "#ffffff",
        [3 + i * 0.22, -0.2 + i * 0.02, s * (0.92 - i * 0.12)],
        [Math.PI, 0, 0],
        5,
      ),
    ),
    ...egg([0.24, 0.26, 0.14], "#ffffff", [2.7, 0.42, s * 1.08]),
    ...egg([0.14, 0.17, 0.12], "#10131f", [2.78, 0.4, s * 1.17]),
    ...egg([0.65, 0.16, 1.7], "#5f80b8", [0.9, -0.8, s * 1.9], [s * 0.45, s * -0.6, 0]),
  ]),
  ...egg([0.85, 1.4, 0.18], "#5f80b8", [-0.3, 1.8, 0], [0, 0, 0.5]),
  ...egg([0.6, 1.9, 0.17], "#5f80b8", [-4.9, 0.9, 0], [0, 0, 0.6]),
  ...egg([0.45, 1.15, 0.17], "#5f80b8", [-4.7, -0.7, 0], [0, 0, -0.6]),
];

const octopusParts = (): Parts => [
  ...egg([2.1, 2.6, 2], "#b44dff", [0, 5.4, 0]),
  ...[-1, 1].flatMap((s) => [
    ...egg([0.55, 0.62, 0.3], "#ffffff", [s * 0.8, 4.9, 1.75]),
    ...egg([0.28, 0.34, 0.2], "#17131f", [s * 0.75, 4.85, 2.02]),
  ]),
  place([bow(0.5, 0.09, "#4b1277", [0, 0, 0])], [0, 4.1, 1.9], [0, 0, Math.PI])[0],
  ...range(8).flatMap((i) => {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    const at = (d: number, y: number): Vec3 => [Math.sin(a) * d, y, Math.cos(a) * d];
    return path(
      [at(1.2, 3.8), at(2.2, 2.2), at(3, 0.7), at(4.1, 0.5), at(4.8, 1.5)],
      0.68,
      0.2,
      i % 2 ? "#d07bff" : "#a63df5",
    );
  }),
];

const turtleParts = (): Parts => [
  place([ball(1, "#1f9f63", [0, 0, 0], true)], [0, 0, 0], undefined, [2.1, 1.35, 1.7])[0],
  ...egg([2, 0.4, 1.6], "#f2dd8a", [0, -0.1, 0]),
  ...range(7).flatMap((i) => {
    const a = i * 1.05;
    const d = i === 6 ? 0 : 1;
    return egg(
      [0.42, 0.12, 0.36],
      "#8fe07a",
      [Math.sin(a) * d * 1.15, 1.3 - d * 0.32, Math.cos(a) * d * 0.95],
      [Math.cos(a) * d * 0.5, 0, -Math.sin(a) * d * 0.5],
    );
  }),
  ...egg([0.75, 0.58, 0.55], "#8fe07a", [2.55, 0.25, 0]),
  ...[-1, 1].flatMap((s) => [
    ...egg([0.13, 0.17, 0.1], "#17131f", [2.95, 0.42, s * 0.4]),
    ...egg([0.6, 0.14, 1.35], "#6fcf7a", [1.2, -0.2, s * 2], [s * 0.3, s * -0.5, 0]),
    ...egg([0.45, 0.13, 0.8], "#6fcf7a", [-1.5, -0.2, s * 1.5], [s * 0.2, s * 0.5, 0]),
  ]),
];

const fishParts = (color: string): Parts => [
  ...egg([0.95, 0.6, 0.32], color, [0, 0, 0]),
  ...egg([0.2, 0.55, 0.1], "#ffe08a", [-1.05, 0.3, 0], [0, 0, 0.6]),
  ...egg([0.2, 0.55, 0.1], "#ffe08a", [-1.05, -0.3, 0], [0, 0, -0.6]),
  ...egg([0.35, 0.35, 0.08], "#ffe08a", [-0.1, 0.62, 0]),
  ...[-1, 1].flatMap((s) => [
    ...egg([0.13, 0.13, 0.06], "#ffffff", [0.55, 0.12, s * 0.26]),
    ...egg([0.07, 0.08, 0.06], "#17131f", [0.58, 0.12, s * 0.3]),
  ]),
];

/** Neon coral: a fan of fingers that grows from the ground */
const coralParts = (color: string, seed: string, size: number): Parts =>
  range(8).flatMap((i) => {
    const a = (i / 8) * Math.PI * 2 + r(`${seed}a${i}`);
    const lean = 0.25 + r(`${seed}l${i}`) * 0.6;
    const h = (1.8 + r(`${seed}h${i}`) * 1.8) * size;
    const top: Vec3 = [Math.sin(a) * lean * h * 0.6, h, Math.cos(a) * lean * h * 0.4];
    const middle = top.map((v, k) => v * (k === 1 ? 0.5 : 0.38)) as Vec3;
    return [
      ...path([[0, 0, 0], middle, top], 0.24 * size, 0.15 * size, color),
      ...stick(
        middle,
        [middle[0] + (i % 2 ? 0.7 : -0.7) * size, h * 0.8, middle[2]],
        0.16 * size,
        0.1 * size,
        color,
      ),
    ];
  });

const seaweedParts = (color: string, seed: string): Parts =>
  range(6).map((i) =>
    lock(
      [0.5, 2.6 + r(`${seed}${i}`) * 2.2, 0.16],
      color,
      [(i - 2.5) * 0.42, 0, r(`${seed}z${i}`) * 0.5],
      [Math.PI, i, 0],
      [Math.sin(i * 2) * 0.7, 0],
    ),
  );

const NEON = ["#ff3f8f", "#ffd21f", "#2fe08a", "#ff6a3d", "#38c8ff", "#c05bff"];
const seaBedParts = (): Parts =>
  [-1, 1].flatMap((s) =>
    range(9).flatMap((i) => {
      const z = 32 - i * 8.8;
      const x = s * (13.5 + r(`c${s}${i}`) * 4);
      const color = NEON[(i * 2 + (s > 0 ? 1 : 0)) % NEON.length];
      return [
        ...place(coralParts(color, `k${s}${i}`, 1.1 + r(`s${s}${i}`) * 0.7), [x, 0, z]),
        ...place(seaweedParts(i % 2 ? "#1fd07a" : "#3fe0c0", `w${s}${i}`), [
          x + s * 3.4,
          0,
          z - 3.4,
        ]),
        ...egg([0.8, 0.42, 0.6], "#5b63b8", [x + s * 0.6, 0.2, z + 1.5]),
      ];
    }),
  );

/** One jellyfish lantern, hanging from the point y = 0 */
const jellyParts = (color: string, seed: string): Parts => [
  place([ball(1, color, [0, 0, 0], true)], [0, -1.3, 0], undefined, [1.35, 1.3, 1.35])[0],
  ...range(8).map(
    (i) =>
      place([bow(1.33, 0.03, "#fff0d8", [0, 0, 0])], [0, -1.3, 0], [0, (i / 8) * Math.PI, 0])[0],
  ),
  tube([1.35, 1.3, 0.14], "#ffe6c0", [0, -1.34, 0], undefined, 30),
  ...range(16).map((i) => {
    const a = i * 2.4;
    const d = 0.25 + (i % 4) * 0.3;
    return lock(
      [0.17, 2.4 + r(`${seed}${i}`) * 2, 0.05],
      i % 3 ? "#e9ddff" : color,
      [Math.sin(a) * d, -1.35, Math.cos(a) * d],
      [0, a, 0],
      [Math.sin(i * 3) * 0.7, Math.cos(i * 2) * 0.5],
    );
  }),
];
const JELLIES: { at: Vec3; color: number; size: number }[] = [
  { at: [-8, 18, 3], color: 0, size: 1.5 },
  { at: [8.6, 20.5, -1], color: 1, size: 1.35 },
  { at: [2.4, 25, -14], color: 2, size: 1.5 },
  { at: [-15, 22, -15], color: 3, size: 1.4 },
  { at: [16, 19, -22], color: 0, size: 1.3 },
  { at: [-7, 24, -36], color: 1, size: 1.4 },
  { at: [11, 25, -40], color: 3, size: 1.5 },
  { at: [-17, 18, -42], color: 2, size: 1.4 },
  { at: [-15, 19, 40], color: 1, size: 1.3 },
  { at: [16, 21, 36], color: 2, size: 1.3 },
];

// ---------------------------------------------------------------- palace

const RED = "#b23a28";
/** The palace of red brick: round hall with arched windows, tiled roof, white porch, slim tower */
const buildPalace = (kit: Kit) => {
  const curve = (radius: number, deg: number, y: number): Vec3 => {
    const a = (deg * Math.PI) / 180;
    return [-5 + Math.sin(a) * radius, y, Math.cos(a) * radius];
  };
  const window = (at: Vec3, turn: number) => {
    const [x, y, z] = at;
    const out = (d: number, side = 0): Vec3 => [
      x + Math.sin(turn) * d + Math.cos(turn) * side,
      y,
      z + Math.cos(turn) * d - Math.sin(turn) * side,
    ];
    kit.add(arch([3.3, 6, 0.1], "#e9dcc4", out(-0.02), [0, turn, 0]));
    kit.glass(
      (c) => arch([2.8, 5.6, 0.12], c, out(0.05), [0, turn, 0]),
      "#3d4a5c",
      true,
      "#ffb84a",
    );
    kit.add(
      ...[-0.7, 0, 0.7].map((s) => {
        const [bx, , bz] = out(0.2, s);
        return box([0.1, 5.2, 0.08], "#7a3a1c", [bx, y + 2.6, bz], [0, turn, 0], 0);
      }),
      ...[0.1, 1.7, 4.1].map((h) => {
        const [bx, , bz] = out(0.2);
        return box(
          [2.8, h < 1 ? 1.6 : 0.12, 0.08],
          "#7a3a1c",
          [bx, y + h + (h < 1 ? 0.7 : 0), bz],
          [0, turn, 0],
          0,
        );
      }),
    );
  };
  kit.add(
    tube([12, 12, 9], RED, [-5, 4.5, 0], undefined, 64),
    tube([12.5, 12.5, 0.9], "#d9c8b0", [-5, 0.45, 0], undefined, 64),
    tube([12.7, 12.2, 0.6], "#e6d6bc", [-5, 8.4, 0], undefined, 64),
    tube([12.5, 12.5, 1.2], "#8e2c1f", [-5, 9.3, 0], undefined, 64),
    tube([12.9, 12.7, 0.3], "#e6d6bc", [-5, 10, 0], undefined, 64),
    tube([1.4, 12.6, 7.5], "#7d4630", [-5, 13.8, -1], undefined, 40),
    ...range(5).map((i) =>
      tube(
        [12.6 - i * 2.24 - 1.0, 12.75 - i * 2.24, 0.75],
        i % 2 ? "#8a5038" : "#6f3c29",
        [-5, 10.5 + i * 1.5, -1],
        undefined,
        40,
      ),
    ),
    tube([0.05, 0.3, 2.2], "#2f2530", [-5, 18.4, -1]),
    // Long wing behind the porch
    box([17, 9, 11], RED, [13, 4.5, -4], undefined, 0.1),
    box([17.6, 0.7, 11.6], "#e6d6bc", [13, 8.8, -4]),
    ...[-1, 1].map((s) =>
      box([18, 0.5, 7.4], "#7d4630", [13, 11, -4 + s * 2.9], [s * 0.72, 0, 0], 0),
    ),
    // White porch
    box([10, 0.8, 7], "#d9c8b0", [13.5, 0.4, 4.6]),
    ...range(4).flatMap((i) => [
      tube([0.5, 0.58, 6.4], "#fbf3e6", [9.7 + i * 2.55, 4, 7.5], undefined, 22),
      box([1.4, 0.35, 1.4], "#fffaf0", [9.7 + i * 2.55, 7.2, 7.5]),
      box([1.4, 0.35, 1.4], "#fffaf0", [9.7 + i * 2.55, 0.95, 7.5]),
    ]),
    box([10.4, 1, 7.4], "#fbf3e6", [13.5, 7.9, 4.6]),
    ...place(
      [tube([5.6, 5.6, 7], "#f1e6d4", [0, 0, 0], [Math.PI / 2, 0, 0], 3)],
      [13.5, 9.2, 4.6],
      undefined,
      [1.05, 0.38, 1],
    ),
    // Tower with red and white bricks
    tube([2.1, 2.3, 16], "#f0e2cc", [-20, 8, -9], undefined, 24),
    ...range(14).flatMap((row) =>
      range(8).map((i) => {
        const a = ((i + (row % 2) / 2) / 8) * Math.PI * 2;
        return box(
          [0.95, 0.95, 0.3],
          RED,
          [-20 + Math.sin(a) * 2.15, 1.5 + row * 1.05, -9 + Math.cos(a) * 2.15],
          [0, a, 0],
          0,
        );
      }),
    ),
    tube([2.7, 2.3, 0.8], "#e6d6bc", [-20, 16.3, -9], undefined, 24),
    tube([0.1, 2.7, 5], "#a82c22", [-20, 19.2, -9], undefined, 24),
    tube([0.04, 0.08, 3], "#2f2530", [-20, 23, -9]),
  );
  for (const deg of [-70, -45, -20, 5, 30, 55])
    window(curve(12.05, deg, 1.2), (deg * Math.PI) / 180);
};
const palaceLamps = (): Lamp[] => [
  ...range(90).flatMap((i): Lamp[] => {
    const a = (i / 89 - 0.5) * Math.PI * 1.15;
    const at = (d: number, y: number): Vec3 => [-5 + Math.sin(a) * d, y, Math.cos(a) * d];
    return [
      [at(12.95, 8.7), WARM],
      [at(13.05, 10.2), WARM],
    ];
  }),
  ...lampLine([4.5, 9.2, 1.9], [21.7, 9.2, 1.9], 40, WARM),
  ...lampLine([8, 8.6, 8.45], [19, 8.6, 8.45], 26, "#ffe7b0"),
  ...lampLine([8.2, 9, 8.3], [13.5, 11.4, 8.3], 16, "#ffe7b0"),
  ...lampLine([18.8, 9, 8.3], [13.5, 11.4, 8.3], 16, "#ffe7b0"),
  ...range(8).flatMap((i) => {
    const a = (i / 7 - 0.5) * 2.4;
    return lampLine(
      [-5 + Math.sin(a) * 12, 10.7, -1 + Math.cos(a) * 12],
      [-5 + Math.sin(a) * 1.3, 17.6, -1 + Math.cos(a) * 1.3],
      22,
      "#ffb347",
    );
  }),
  ...range(24).map((i): Lamp => {
    const a = (i / 24) * Math.PI * 2;
    return [[-20 + Math.sin(a) * 2.8, 16.8, -9 + Math.cos(a) * 2.8], WARM];
  }),
];

// ---------------------------------------------------------------- flowers and stalls

const BLOOMS = ["#ffd21f", "#ff7a1f", "#e83f8f", "#c04be0", "#ff3140", "#fff1f7"];
const buildFlowers = (kit: Kit) => {
  const bloom = (x: number, y: number, z: number, color: string, k: string) => {
    const s = 0.2 + r(k) * 0.12;
    kit.add(
      tube([s, s * 0.6, 0.2], color, [x, y, z], [r(`${k}a`) - 0.5, 0, r(`${k}b`) - 0.5], 7),
      box([s * 0.7, 0.1, s * 0.7], "#ffe9a0", [x, y + 0.11, z], undefined, 0),
    );
  };
  // Beds in front of the palace, and pots along the path to it
  for (const s of [-1, 1])
    for (const row of range(4)) {
      const color = BLOOMS[(row + (s > 0 ? 2 : 0)) % BLOOMS.length];
      kit.add(box([14, 0.7 + row * 0.35, 1.2], "#2f6b35", [s * 17.5, 0.3, -106 - row * 1.25]));
      for (const i of range(26))
        bloom(
          s * (10.8 + i * 0.53),
          0.82 + row * 0.18 + r(`y${s}${row}${i}`) * 0.18,
          -106 - row * 1.25 + (r(`z${s}${row}${i}`) - 0.5) * 0.9,
          color,
          `f${s}${row}${i}`,
        );
    }
  for (const s of [-1, 1])
    for (const i of range(7)) {
      const [x, z] = [s * 9, -58 - i * 7];
      kit.add(
        tube([0.55, 0.4, 0.75], "#b8583a", [x, 0.4, z], undefined, 16),
        ball(0.68, "#3a8142", [x, 1.02, z]),
      );
      for (const k of range(11))
        bloom(
          x + Math.sin(k * 2.4) * 0.55 * Math.sqrt(k / 11),
          1.62 - (k / 11) * 0.42,
          z + Math.cos(k * 2.4) * 0.55 * Math.sqrt(k / 11),
          BLOOMS[(i + (s > 0 ? 3 : 0)) % BLOOMS.length],
          `p${s}${i}${k}`,
        );
    }
};

export type StallKind = "tickets" | "fish" | "biryani" | "appam" | "craft";
const STALLS: { kind: StallKind; name: string; color: string; at: Vec3; turn: number }[] = [
  { kind: "fish", name: "SEAFOOD", color: "#1f7fd6", at: [7.2, 0, -76], turn: -0.25 },
  { kind: "biryani", name: "BIRYANI", color: "#e2392f", at: [-7.2, 0, -76.5], turn: 0.25 },
  { kind: "appam", name: "APPAM & PUTTU", color: "#2f9a55", at: [-17.5, 0, -71], turn: 0.7 },
  { kind: "craft", name: "HANDICRAFTS", color: "#e08a1f", at: [17.5, 0, -70.5], turn: -0.7 },
];
const friedFish = (at: Vec3, turn: Vec3 = [0, 0, 0], size = 1): Parts =>
  place(
    [
      ...egg([0.75, 0.36, 0.17], "#c8641f", [0, 0, 0]),
      ...egg([0.16, 0.36, 0.08], "#a84a14", [-0.82, 0.12, 0], [0, 0, 0.6]),
      ...egg([0.16, 0.36, 0.08], "#a84a14", [-0.82, -0.12, 0], [0, 0, -0.6]),
      ball(0.06, "#ffffff", [0.5, 0.08, 0.15]),
      ...[-0.2, 0.05, 0.3].map((x) =>
        box([0.06, 0.4, 0.05], "#7a3210", [x, 0, 0.16], [0, 0, 0.3], 0),
      ),
    ],
    at,
    turn,
    [size, size, size],
  );
export const stallBuilder = (kind: StallKind, color: string) => (kit: Kit) => {
  const [w, top] = [6.2, 2.1];
  kit.add(
    box([w, top, 1.7], color, [0, top / 2, 0.8]),
    ...range(6).map((i) =>
      box([0.45, top - 0.5, 0.06], "#fff3dc", [-2.5 + i, top / 2, 1.67], undefined, 0),
    ),
    box([w + 0.4, 0.18, 2.1], "#d8b27a", [0, top + 0.08, 0.8]),
    box([w, 6.2, 0.25], "#f3dfb8", [0, 3.1, -1.7], undefined, 0),
    ...[-1, 1].flatMap((s) => [
      box([0.24, 6.6, 0.24], "#8a5a34", [s * 3.05, 3.3, 1.5]),
      box([0.24, 6.8, 0.24], "#8a5a34", [s * 3.05, 3.4, -1.6]),
    ]),
    // Striped awning
    ...range(9).flatMap((i) => [
      box(
        [0.78, 0.14, 4.6],
        i % 2 ? "#fff6e6" : color,
        [-3.12 + i * 0.78, 6.9, 0.5],
        [0.2, 0, 0],
        0,
      ),
      tube(
        [0.39, 0.39, 0.14],
        i % 2 ? "#fff6e6" : color,
        [-3.12 + i * 0.78, 6.4, 2.74],
        [Math.PI / 2, 0, 0],
        16,
      ),
    ]),
    // Shelf behind the seller
    box([5.4, 0.14, 0.7], "#b0763f", [0, 4, -1.3]),
    ...range(6).map((i) =>
      tube(
        [0.3, 0.26, 0.7],
        ["#e84a3a", "#ffd21f", "#4fb0e8", "#7ac46a"][i % 4],
        [-2.2 + i * 0.88, 4.42, -1.3],
        undefined,
        16,
      ),
    ),
  );
  const counter = top + 0.2;
  if (kind === "fish")
    kit.add(
      tube([1.05, 0.9, 0.2], "#33343c", [-1.7, counter + 0.1, 0.9], undefined, 26),
      ...friedFish([-1.9, counter + 0.3, 1.1], [-1.2, 0.4, 0], 0.8),
      ...friedFish([-1.5, counter + 0.34, 0.7], [-1.2, -0.5, 0], 0.8),
      box([2.9, 0.14, 1.5], "#dfe9ee", [1.3, counter + 0.07, 0.9]),
      ...range(4).flatMap((i) =>
        friedFish([0.35 + i * 0.64, counter + 0.3, 0.95], [-1.1, 1.3, 0], 0.72),
      ),
      ...range(4).flatMap((i) => [
        box([0.03, 0.7, 0.03], "#e8e0c8", [-1.8 + i * 1.2, 5.75, 1.9], undefined, 0),
        ...friedFish([-1.8 + i * 1.2, 4.75, 1.9], [0, 0, 1.35], 0.95),
      ]),
    );
  if (kind === "biryani")
    kit.add(
      tube([1.15, 0.95, 1.1], "#c9853a", [-1.3, counter + 0.55, 0.9], undefined, 30),
      place(
        [ball(1, "#ffc93c", [0, 0, 0], true)],
        [-1.3, counter + 1.08, 0.9],
        undefined,
        [1.05, 0.6, 1.05],
      )[0],
      ...range(12).map((i) =>
        ball(0.09, i % 2 ? "#b5531c" : "#4fa04a", [
          -1.3 + Math.sin(i * 2.4) * 0.7,
          counter + 1.52 - (i / 12) * 0.2,
          0.9 + Math.cos(i * 2.4) * 0.6,
        ]),
      ),
      ...range(3).flatMap((i) => [
        tube([0.55, 0.4, 0.12], "#3f9a4a", [0.7 + i * 0.95, counter + 0.06, 1], undefined, 22),
        place(
          [ball(1, "#ffd45a", [0, 0, 0], true)],
          [0.7 + i * 0.95, counter + 0.1, 1],
          undefined,
          [0.42, 0.34, 0.42],
        )[0],
      ]),
    );
  if (kind === "appam")
    kit.add(
      ...range(4).flatMap((i) => [
        tube([0.62, 0.35, 0.2], "#fffaf0", [-2.2 + i * 0.95, counter + 0.12, 1], undefined, 24),
        ball(0.25, "#fff3d8", [-2.2 + i * 0.95, counter + 0.18, 1]),
      ]),
      ...range(3).map((i) =>
        tube([0.24, 0.24, 1.5], "#fff4e0", [1.5 + i * 0.6, counter + 0.8, 0.8], undefined, 20),
      ),
    );
  if (kind === "craft")
    kit.add(
      ...range(5).flatMap((i) => [
        ball(0.4, ["#e84a3a", "#2fa39a", "#ffc21f", "#8f5bd6", "#3f7fd0"][i], [
          -2.2 + i * 1.1,
          counter + 0.42,
          0.9,
        ]),
        tube([0.16, 0.22, 0.4], "#d9a03c", [-2.2 + i * 1.1, counter + 0.95, 0.9]),
        box([0.62, 1.5, 0.08], ["#ffd21f", "#e83f8f", "#2f9a55", "#e84a3a", "#3f7fd0"][i], [
          -2.2 + i * 1.1,
          5.1,
          1.9,
        ]),
      ]),
    );
  for (const x of [-2, 0, 2])
    kit.glass((c) => ball(0.2, c, [x, 5.9, 1.2]), "#fff1cf", true, "#ffe0a0");
};
const STALL_BUILDS = STALLS.map(({ kind, color }) => stallBuilder(kind, color));

const buildTickets = stallBuilder("tickets", "#e2392f");
/** The seller of the tickets */
const TICKET_MAN: Person = {
  kind: "man",
  colors: ["#f2efe6", "#4a4f63", "#b0754a"],
  x: -1.7,
  z: -0.5,
  chat: true,
};

/** More stalls, only for the view from the drone: beside the path, on the street, at the shoe */
const MORE_STALLS: typeof STALLS = (
  [
    ["appam", "TEA & SNACKS", "#e2392f", -13.4, 0, 66],
    ["craft", "TOYS", "#1f7fd6", 13.4, 0, 66],
    ["craft", "BANGLES", "#c93f9a", -13.4, 0, 57],
    ["appam", "DOSA", "#e08a1f", 13.4, 0, 57],
    ["appam", "ICE CREAM", "#3fa9c9", 13.4, 0, -46],
    ["fish", "FISH FRY", "#2f9a55", 13.4, 0, -55],
    ["craft", "GIFTS", "#8f5bd6", -13.4, 0, -57],
    ["biryani", "KAPPA", "#2f9a55", -13.4, 0, -88],
    ["craft", "HANDLOOM", "#e2392f", 13.4, 0, -88],
    ["appam", "HALWA", "#c93f9a", -13.4, 0, -97],
    ["appam", "JUICE", "#e08a1f", 13.4, 0, -97],
    ["craft", "BALLOONS", "#e2392f", -22.5, -4, 97],
    ["appam", "TEA & SNACKS", "#2f9a55", 22.5, -4, 97],
    ["biryani", "BIRYANI", "#e08a1f", -22.5, -4, 107],
    ["craft", "GIFTS", "#1f7fd6", 22.5, -4, 107],
    ["craft", "TOYS", "#8f5bd6", -22.5, -4, 117],
    ["fish", "FISH FRY", "#e2392f", 22.5, -4, 117],
    ["appam", "CAKES", "#c93f9a", -75.5, 0, -34],
    ["craft", "STARS", "#1f7fd6", -75.5, 0, -43],
    ["appam", "CHOCOLATE", "#e08a1f", -48.5, 0, -35],
  ] as [StallKind, string, string, number, number, number][]
).map(([kind, name, color, x, y, z]) => ({
  kind,
  name,
  color,
  at: [x, y, z],
  turn: (x < -60 || (x > -40 && x < 0) ? 1 : -1) * (Math.PI / 2),
}));
const MORE_BUILDS = MORE_STALLS.map(({ kind, color }) => stallBuilder(kind, color));

// ---------------------------------------------------------------- Christmas corner

/**
 * Santa's shoe, 14 high, seen from its side: the toe points to +x. It is made of separate parts
 * (boot, sole, straps, fur, door), and the lamps follow its outline.
 */
const SHOE = {
  boot: () => {
    const s = new Shape();
    s.moveTo(-4.9, 1.4);
    s.bezierCurveTo(-5.5, 3.6, -4.5, 5.2, -4.6, 7);
    s.lineTo(-5, 12.2);
    s.lineTo(3, 12.2);
    s.lineTo(2.9, 7.8);
    s.bezierCurveTo(3, 6.4, 4.4, 6.1, 6.2, 6);
    s.bezierCurveTo(9.4, 5.9, 11.3, 4.4, 11.1, 1.4);
    s.closePath();
    return s;
  },
  sole: () => {
    const s = new Shape();
    s.moveTo(-5.5, 0);
    s.lineTo(-0.8, 0);
    s.lineTo(-0.3, 0.95);
    s.lineTo(2, 0.95);
    s.quadraticCurveTo(2.6, 0, 3.6, 0);
    s.lineTo(10, 0);
    s.quadraticCurveTo(11.9, 0.3, 11.8, 2);
    s.lineTo(-5.5, 2);
    s.closePath();
    return s;
  },
};
/** Half of the thickness of the boot */
const SHOE_SIDE = 3.4;
const shoeUpper = (): Parts => [slab(SHOE.boot(), SHOE_SIDE * 2, 1.5, "#e0212e")];
const shoeSole = (): Parts => [slab(SHOE.sole(), SHOE_SIDE * 2 + 0.9, 0.3, "#2a2230")];
/** One black strap around the ankle and one over the foot, with gold buckles */
const shoeStraps = (): Parts => [
  box([8.3, 1.2, SHOE_SIDE * 2 + 0.35], "#2a2230", [-0.8, 8.6, 0], undefined, 0.5),
  ...place(
    [box([1.2, 5.6, SHOE_SIDE * 2 + 0.35], "#2a2230", [0, 0, 0], undefined, 0.5)],
    [5.1, 3.7, 0],
    [0, 0, 0.12],
  ),
  ...[
    [-0.8, 8.6, 1],
    [5.1, 3.7, 0.8],
  ].flatMap(([x, y, k]) => [
    box([2.4 * k, 2.1 * k, 0.4], "#ffc93c", [x, y, SHOE_SIDE + 0.3], undefined, 0.15),
    box([1.4 * k, 1.1 * k, 0.5], "#2a2230", [x, y, SHOE_SIDE + 0.32]),
  ]),
];
const shoeFur = (): Parts =>
  range(24).map((i) => {
    const a = (i / 24) * Math.PI * 2;
    return ball(1.25, i % 2 ? "#ffffff" : "#e6ecff", [
      -1 + Math.cos(a) * 4.3,
      12.6 + (i % 2) * 0.15,
      Math.sin(a) * 3.3,
    ]);
  });
/** Small lit door in the heel: people walk into the shoe */
const shoeDoor = (): Parts => [
  arch([3, 4.9, 0.25], "#ffc93c", [-1.6, 1.9, SHOE_SIDE - 0.05]),
  arch([2.3, 4.4, 0.35], "#fff0b0", [-1.6, 1.9, SHOE_SIDE - 0.02]),
];
const shoeParts = (): Parts => [
  ...shoeUpper(),
  ...shoeSole(),
  ...shoeStraps(),
  ...shoeFur(),
  ...shoeDoor(),
];
const shoeLamps = (): Lamp[] => {
  const line = (shape: Shape, count: number, z: number, color: string, grow: number): Lamp[] =>
    shape
      .getSpacedPoints(count)
      .map(({ x, y }): Lamp => [[1.5 + (x - 1.5) * grow, 6 + (y - 6) * grow, z], color]);
  return [
    // The outline shows the shoe from far away
    ...[-1, 1].flatMap((s) => [
      ...line(SHOE.boot(), 110, s * (SHOE_SIDE - 0.25), "#fff0c4", 0.9),
      ...line(SHOE.sole(), 100, s * (SHOE_SIDE + 0.5), "#ffc04a", 1),
    ]),
    ...lampSkin(shoeUpper(), 260, ["#ffd9a0", "#ffffff"], "shoe"),
    ...lampSkin(shoeFur(), 120, ["#cfe0ff", "#ffffff"], "shoefur"),
  ];
};
/** The shoe stands on a giant present, so that it is seen above the people */
const PRESENT: Vec3 = [22, 4.6, 11];
const presentParts = (): Parts => {
  const [w, h, d] = PRESENT;
  return [
    box([w, h, d], "#1f8a4c", [0, h / 2, 0], undefined, 0.3),
    box([w + 0.6, 0.9, d + 0.6], "#27a35b", [0, h - 0.4, 0], undefined, 0.2),
    ...[-7.5, 7.5].map((x) => box([1.5, h + 0.12, d + 0.75], "#ffc93c", [x, h / 2, 0])),
    // Stairs to the door
    ...range(6).map((i) =>
      box([4, h * (1 - i / 6), 0.8], "#c98a5a", [
        -2.6,
        (h * (1 - i / 6)) / 2,
        d / 2 + 0.4 + i * 0.7,
      ]),
    ),
  ];
};
const treeParts = (): Parts => [
  tube([0.5, 0.6, 2], "#7a4a2c", [0, 1, 0]),
  ...range(5).map((i) =>
    tube(
      [0.4 + (4 - i) * 0.28, 3.1 - i * 0.52, 2.5],
      i % 2 ? "#1f8f4a" : "#26a356",
      [0, 2.7 + i * 1.7, 0],
      undefined,
      26,
    ),
  ),
];
export const star = (at: Vec3, size: number): Parts =>
  range(5).flatMap((i) => {
    const a = (i / 5) * Math.PI * 2;
    return stick(
      at,
      [at[0] + Math.sin(a) * size, at[1] + Math.cos(a) * size, at[2]],
      size * 0.38,
      0.02,
      "#ffe45a",
      4,
    );
  });
export const bellParts = (): Parts => [
  tube([0.55, 1.3, 1.7], "#ffc021", [0, -1.4, 0], undefined, 30),
  ball(0.56, "#ffc021", [0, -0.56, 0]),
  tube([1.32, 1.5, 0.3], "#ffdd6a", [0, -2.3, 0], undefined, 30),
  ball(0.32, "#d8202c", [0, -2.6, 0]),
  ...[-1, 1].flatMap((s) =>
    egg([0.75, 0.42, 0.25], "#e0212e", [s * 0.7, 0, 0.3], [0, 0, s * 0.35]),
  ),
  ball(0.25, "#f03844", [0, 0, 0.45]),
];

// ---------------------------------------------------------------- everything together

const SKINS = ["#c98f63", "#b0754a", "#8f5a38"];
const CLOTHES: [string, string][] = [
  ["#ff5a5f", "#2f3f63"],
  ["#ffc93c", "#7a3f9e"],
  ["#38b6a0", "#f4e8d0"],
  ["#ff8a3c", "#3b3f52"],
  ["#5b8ff0", "#ffe28a"],
  ["#e25aa0", "#4a2f6e"],
  ["#f4efe6", "#4a4f63"],
  ["#7ac46a", "#28406a"],
];
const KINDS: Person["kind"][] = ["man", "sari", "tee", "churidar", "tee", "man", "churidar"];
/** Happy people: some look at the lights and film them, some come toward us */
const crowd = (
  seed: string,
  count: number,
  [x0, x1]: number[],
  [z0, z1]: number[],
  middle = 0,
): Person[] => {
  const people: Person[] = [];
  for (let i = 0; people.length < count && i < count * 14; i++) {
    const k = (n: string) => r(`${seed}-${n}${i}`);
    const [x, z] = [x0 + k("x") * (x1 - x0), z0 + k("z") * (z1 - z0)];
    if (people.some((p) => Math.hypot(p.x - x, p.z - z) < 2.9)) continue;
    const [main, second] = CLOTHES[Math.floor(k("c") * CLOTHES.length)];
    const child = k("a") > 0.76;
    const away = k("t") > 0.5;
    const walks = Math.abs(x - middle) > 3.4 && k("w") > 0.42;
    people.push({
      kind: child ? "tee" : KINDS[people.length % KINDS.length],
      colors: [main, second, SKINS[Math.floor(k("s") * SKINS.length)]],
      x,
      z,
      turn: (away ? Math.PI : 0) + (k("d") - 0.5) * 1.5,
      stroll: walks ? (away ? -1 : 1) * (1.1 + k("v") * 0.8) : 0,
      film: !walks && away && !child && k("f") > 0.4,
      chat: k("h") > 0.55,
      hat: k("n") > 0.74,
      size: child ? 0.7 : 0.94 + k("z2") * 0.16,
    });
  }
  return people;
};
const CROWDS: Record<FestivalSpot, Person[]> = {
  gate: [...crowd("g1", 7, [-15, -4.4], [93.5, 106]), ...crowd("g2", 7, [4.4, 15], [93.5, 106])],
  ticket: [
    ...crowd("t1", 5, [-24, -18.5], [97, 108], -21),
    ...crowd("t2", 5, [-5, 3], [96, 108], 0),
  ],
  crab: [
    ...crowd("c1", 4, [-9, -4], [48, 60]),
    ...crowd("c2", 4, [4, 9], [48, 60]),
    ...crowd("c3", 7, [-5, 5], [18, 38]),
  ],
  sea: [
    ...crowd("s1", 6, [-9, -3.8], [-16, 8]),
    ...crowd("s2", 6, [3.8, 9], [-16, 8]),
    ...crowd("s3", 8, [-8, 8], [-48, -20]),
  ],
  food: [
    ...crowd("f1", 4, [-8, -3.4], [-71, -64.5]),
    ...crowd("f2", 4, [3.4, 8], [-71, -64.5]),
    ...crowd("f3", 6, [-2.6, 2.6], [-98, -74]),
  ],
  palace: [
    ...crowd("p1", 6, [-15, -7], [-117, -99], -3),
    ...crowd("p2", 6, [1, 9], [-117, -99], -3),
  ],
  santa: [
    ...crowd("x1", 5, [-75, -66.5], [-64, -51], -62),
    ...crowd("x2", 5, [-57.5, -49], [-64, -51], -62),
  ],
};

const KHAKI: Person["colors"] = ["#c2a26c", "#c2a26c", "#b0754a"];
export const officer = (x: number, z: number, turn = 0, y = 0): Person & { y: number } => ({
  kind: "police",
  colors: KHAKI,
  x,
  y,
  z,
  turn,
  direct: true,
  size: 1.1,
});
/** Police who keep the crowd in order, also when `people` is off */
const POLICE: Record<FestivalSpot, (Person & { y: number })[]> = {
  gate: [officer(-4.8, 93.6, 0.15, -4), officer(4.8, 93.6, -0.15, -4)],
  ticket: [officer(-15.9, 110.5, 0.1, -4)],
  crab: [officer(-3.6, 42, 0.2), officer(3.2, 40, -0.1)],
  sea: [officer(-3.4, 5, 0.25)],
  food: [officer(10.8, -73, -0.4)],
  palace: [officer(-2.8, -99.5)],
  santa: [officer(-56.6, -57, -0.25)],
};
/** For the drone: in the middle of the path, between the two streams of people */
const PATROL = [
  ...[66, 34, 12, -12, -36, -60, -92].map((z, i) => officer(0, z, i % 2 ? Math.PI : 0)),
  officer(-5.4, 93.6, 0, -4),
  officer(5.4, 93.6, 0, -4),
  officer(-13, 112, 0.6, -4),
  officer(13, 104, -0.6, -4),
  officer(-26, -46, 1.2),
  officer(-62, -61.5),
  officer(-52, -44, -1),
];
/** Yellow barriers that part the two streams, and hold back the queue at the tickets */
export const barrierParts = (length: number): Parts => [
  ...[0.55, 1.45].map((y) => box([length, 0.3, 0.12], "#ffc21f", [0, y, 0], undefined, 0.05)),
  ...range(Math.round(length / 1.2)).map((i) =>
    box([0.4, 0.32, 0.14], "#26222c", [-length / 2 + 0.7 + i * 1.2, 1.45, 0], undefined, 0),
  ),
  ...[-1, 1].flatMap((s) => [
    box([0.16, 1.8, 0.16], "#e8b01a", [s * (length / 2 - 0.2), 0.9, 0], undefined, 0),
    box([0.2, 0.12, 1.1], "#26222c", [s * (length / 2 - 0.2), 0.06, 0], undefined, 0),
  ]),
];
const barriersInSpot = (): Parts => [
  ...place(barrierParts(4.6), [-7.4, -4, 92.9]),
  ...place(barrierParts(4.6), [7.4, -4, 92.9]),
  ...place(barrierParts(4.4), [-18.7, -4, 110.6], [0, 0.1, 0]),
  ...place(barrierParts(4), [-6.2, 0, 49.6], [0, 0.2, 0]),
];
const barriersOnPath = (): Parts =>
  [66, 34, 12, -12, -36, -60, -92].flatMap((z) =>
    [-1, 1].flatMap((s) => place(barrierParts(5), [0, 0, z + s * 4], [0, Math.PI / 2, 0])),
  );

/** Clothes of the big crowd. Few looks, because each of them is drawn separately. */
export const LOOKS = range(44).map((i) => ({
  kind: KINDS[i % KINDS.length],
  colors: [
    ...CLOTHES[(i * 5) % CLOTHES.length].slice(0, 2),
    SKINS[i % SKINS.length],
  ] as Person["colors"],
  hat: i % 7 === 0,
}));
/** Several hundred people, only for the view from the drone. They leave free what stands there. */
const THRONG = (() => {
  const people: (Person & { y?: number })[] = [...PATROL];
  const stalls = [...STALLS, ...MORE_STALLS];
  const taken = [...Object.values(CROWDS).flat(), ...PATROL].map(({ x, z }) => ({ x, z }));
  const add = (
    seed: string,
    x: number,
    z: number,
    more: Partial<Person & { y: number }>,
    gap = 1.9,
  ) => {
    if (taken.some((p) => Math.hypot(p.x - x, p.z - z) < gap)) return;
    taken.push({ x, z });
    const small = r(`${seed}small`) > 0.8;
    people.push({
      ...LOOKS[Math.floor(r(`${seed}look`) * LOOKS.length)],
      x,
      z,
      chat: r(`${seed}chat`) > 0.4,
      size: small ? 0.7 : 0.92 + r(`${seed}size`) * 0.18,
      ...more,
    });
  };
  // A seller in each stall and customers in front of it
  stalls.forEach(({ at: [x, y, z], turn }, n) => {
    const spot = (side: number, front: number) =>
      [
        x + Math.cos(turn) * side + Math.sin(turn) * front,
        z - Math.sin(turn) * side + Math.cos(turn) * front,
      ] as const;
    add(`seller${n}`, ...spot(0.4, -0.7), { turn, y, chat: true, size: 1 });
    range(5).forEach((i) =>
      add(
        `buyer${n}-${i}`,
        ...spot(-3.2 + i * 1.6, 3.4 + r(`bf${n}${i}`) * 1.6),
        { turn: turn + Math.PI + (r(`bt${n}${i}`) - 0.5) * 0.9, y },
        1.5,
      ),
    );
  });
  const free = (x: number, z: number, room = 4) =>
    stalls.every(({ at }) => Math.hypot(at[0] - x, at[2] - z) > room);
  // Two streams of people on the main path, one in each direction
  range(260).forEach((i) => {
    const out = i % 2 ? 1 : -1;
    const x = out * (-0.9 - r(`lx${i}`) * 3.4);
    const z = (out > 0 ? -98 : -80) + r(`lz${i}`) * 146;
    if (free(x, z, 4.4) && !(z < -68 && z > -84 && Math.abs(x) > 2.6))
      add(`lane${i}`, x, z, { stroll: out * (1.35 + r(`lv${i}`) * 0.15) }, 1.8);
  });
  /** People who stand and look, talk or film. `at` gives the direction they look in. */
  const fill = (
    seed: string,
    tries: number,
    [x0, x1]: number[],
    [z0, z1]: number[],
    ok: (x: number, z: number) => boolean = () => true,
    y?: (z: number) => number,
    look?: (x: number, z: number) => number,
  ) =>
    range(tries).forEach((i) => {
      const k = (n: string) => r(`${seed}${n}${i}`);
      const [x, z] = [x0 + k("x") * (x1 - x0), z0 + k("z") * (z1 - z0)];
      if (!free(x, z) || !ok(x, z)) return;
      const watching = look && k("w") > 0.35;
      add(`${seed}${i}`, x, z, {
        y: y?.(z) ?? 0,
        turn: watching ? look(x, z) + (k("t") - 0.5) * 0.6 : k("t") * Math.PI * 2,
        film: k("f") > 0.75,
      });
    });
  const crab = (x: number, z: number) => Math.abs(z - 44) > 4 || Math.abs(x) < 4.5;
  fill("left", 420, [-9.6, -5], [-103, 72], crab);
  fill("right", 420, [5, 9.6], [-103, 72], crab);
  fill("food", 130, [-26, 26], [-87, -64], (x) => Math.abs(x) > 5);
  fill(
    "palace",
    90,
    [-22, 22],
    [-117, -103],
    (_, z) => z > -116,
    undefined,
    () => Math.PI,
  );
  fill("side", 70, [-46, -11], [-49.5, -42.5]);
  const shoe = (x: number, z: number) => Math.atan2(-62 - x, -71 - z);
  fill("shoe", 260, [-76, -48], [-63, -28], undefined, undefined, shoe);
  const deer = (x: number, z: number) => Math.hypot(Math.abs(x) - 9.4, z - 95.5) > 4;
  const sign = (x: number, z: number) => Math.atan2(-x, 80 - z);
  // Not where the drone flies low
  const low = (x: number, z: number) => deer(x, z) && !(Math.abs(x - 2) < 3.6 && z > 98 && z < 122);
  fill("street", 420, [-24, 24], [93.5, 135], low, () => -4, sign);
  const step = (z: number) => -3.6 + 0.4 * Math.floor((92 - z) / 1.2);
  fill(
    "stairs",
    40,
    [-10, 10],
    [87.4, 91.6],
    (x) => Math.abs(x) > 6,
    step,
    () => Math.PI,
  );
  return people;
})();
/** Bunches of balloons above the crowd */
const balloonParts = (): Parts =>
  (
    [
      [-7, -4, 101],
      [16, -4, 112],
      [-15, -4, 122],
      [-8, 0, 60],
      [8.6, 0, 29],
      [-8.4, 0, 12],
      [8.4, 0, -34],
      [-8.6, 0, -62],
      [9, 0, -100],
      [-54, 0, -50],
      [-70, 0, -56],
    ] as Vec3[]
  ).flatMap(([x, y, z], n) =>
    range(9).flatMap((i) => {
      const [a, d] = [i * 2.4, Math.sqrt(i) * 0.62];
      const at: Vec3 = [
        x + Math.cos(a) * d,
        y + 8.6 - i * 0.14 + r(`bl${n}${i}`),
        z + Math.sin(a) * d,
      ];
      return [
        ...egg([0.62, 0.75, 0.62], NEON[(i + n) % NEON.length], at),
        ...stick([x, y + 3, z], [at[0], at[1] - 0.7, at[2]], 0.025, 0.025, "#dfe4ff", 4),
      ];
    }),
  );

const Jelly = ({ at, color, size, t, i }: (typeof JELLIES)[number] & { t: number; i: number }) => {
  const geometry = useMemo(
    () => merge(jellyParts(["#ff8a1f", "#ff5fa8", "#2fe0d8", "#b06bff"][color], `j${i}`)),
    [color, i],
  );
  return (
    <group
      position={[at[0], at[1] + Math.sin(t * 1.3 + i * 1.7) * 0.25, at[2]]}
      rotation={[Math.sin(t * 1.1 + i) * 0.05, i, Math.sin(t * 0.9 + i * 2) * 0.07]}
      scale={size}
    >
      <Lantern geometry={geometry} glow={0.85} />
      <mesh position={[0, 6, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 12, 6]} />
        <meshBasicMaterial color="#20285a" />
      </mesh>
    </group>
  );
};

/** Trees at the edge of the garden, with lamps wound around them */
const TREE_SPOTS: Vec3[] = [
  [-27, 0, 60],
  [28, 0, 52],
  [-31, 0, 26],
  [32, 0, 14],
  [-30, 0, -12],
  [33, 0, -24],
  [30, 0, -52],
  [-32, 0, -98],
  [36, 0, -104],
  [-84, 0, -52],
  [-36, 0, -30],
  [-82, 0, -80],
  [-45, 0, -86],
];

export const Kanakakkunnu = ({
  spot = "gate",
  people = true,
  everybody = false,
}: {
  spot?: FestivalSpot;
  /** The happy crowd */
  people?: boolean;
  /** Fills all spots with people, for a view from high up */
  everybody?: boolean;
}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const wave = (speed: number, shift = 0) => Math.sin(t * speed + shift);
  const shapes = useMemo(
    () => ({
      castle: merge(castleParts()),
      deer: merge(deerParts()),
      crab: merge(crabParts()),
      whale: merge(whaleParts()),
      shark: merge(sharkParts()),
      octopus: merge(octopusParts()),
      turtle: merge(turtleParts()),
      fish: ["#ff8a1f", "#ffb31f"].map((c) => merge(fishParts(c))),
      seaBed: merge(seaBedParts()),
      shoe: merge(shoeParts()),
      present: merge(presentParts()),
      tree: merge(treeParts()),
      bell: merge(bellParts()),
      star: merge(star([0, 0, 0], 1.3)),
      balloons: merge(balloonParts()),
      barriers: merge(barriersInSpot()),
      pathBarriers: merge(barriersOnPath()),
    }),
    [],
  );
  const lamps = useMemo(
    () => ({
      castle: castleLamps(),
      deer: lampSkin(deerParts(), 620, ["#ffffff", "#dbe6ff"], "deer"),
      crab: lampSkin(crabParts(), 700, ["#ffb347", "#ffe0a0"], "crab"),
      whale: lampSkin(whaleParts(), 420, ["#a8dcff", "#ffffff"], "whale"),
      spout: spoutLamps(),
      palace: palaceLamps(),
      shoe: shoeLamps(),
      tree: lampSkin(treeParts(), 360, ["#ffd21f", "#ff5a5f", "#5fd0ff", "#ffffff"], "tree"),
      // Orange carpet of lights on the stairs, wider at the foot
      stairs: range(800).map((i): Lamp => {
        const step = i % STEPS;
        const half = 1.8 + (STEPS - step) * 0.5;
        return [
          [
            (r(`stx${i}`) * 2 - 1) * half,
            -3.55 + step * 0.4,
            40 + 12 - step * 1.2 - 0.1 + r(`stz${i}`) * 0.55,
          ],
          i % 5 ? "#ff7a1f" : "#ffb347",
        ];
      }),
      // Lawns like water
      water: range(4200).map((i): Lamp => {
        const s = i % 2 ? 1 : -1;
        return [
          [s * (HALF + 1 + r(`wx${i}`) * 34), 0.12, 72 - r(`wz${i}`) * (s > 0 ? 124 : 110)],
          ["#2f6bff", "#38c8ff", "#5a5bff"][i % 3],
        ];
      }),
      // Fairy lights on the other lawns, next to the paths and squares
      lawn: range(5200)
        .map((i): Lamp => {
          const at: Vec3 = [-104 + r(`ax${i}`) * 160, 0.12, 70 - r(`az${i}`) * 180];
          return [at, ["#ffb347", "#ff7fb0", "#ffe0a0", "#9a7bff"][Math.floor(r(`ac${i}`) * 4)]];
        })
        .filter(([[x, , z]]) => {
          const inside = (cx: number, cz: number, w: number, d: number) =>
            Math.abs(x - cx) < w / 2 && Math.abs(z - cz) < d / 2;
          const sea = x > -45 && x < 45 && z > (x > 0 ? -52 : -38);
          return !(
            sea ||
            inside(0, -14, 22, 188) ||
            inside(0, -76, 56, 28) ||
            inside(0, -112, 50, 18) ||
            inside(-28, -46, 42, 11) ||
            inside(-62, -52, 34, 54)
          );
        }),
      strings: [
        ...range(6).flatMap((i) => {
          const z = 68 - i * 30;
          return [
            ...lampLine([-HALF - 0.6, 11, z], [HALF + 0.6, 11, z - 8], 44, WARM, 1.8),
            ...lampLine([HALF + 0.6, 11, z - 8], [-HALF - 0.6, 11, z - 30], 56, WARM, 2.2),
          ];
        }),
        ...range(4).flatMap((i) => [
          ...lampLine([-78, 11, -48 - i * 9], [-46, 11, -52 - i * 9], 60, WARM, 1.8),
          ...lampLine([-46, 11, -52 - i * 9], [-78, 11, -57 - i * 9], 60, "#ff8fb0", 1.8),
        ]),
        // Lit windows of the city
        ...range(420).map((i): Lamp => {
          const h = r(`lh${i}`);
          return [
            [-150 + r(`lx${i}`) * 300, 1.5 + h * h * 15, -174.5],
            i % 4 ? "#c98f4a" : "#8fa8e0",
          ];
        }),
        ...[-1, 1].flatMap((s) => lampLine([s * 11.6, 1, 82], [s * 11.6, 1, 90], 20, WARM)),
        ...[-1, 1].flatMap((s) => lampLine([s * 12, 0.8, 80.8], [s * 90, 0.8, 80.8], 150, WARM, 0)),
      ],
      trees: TREE_SPOTS.flatMap(([x, , z], n) =>
        range(110).map((i): Lamp => {
          if (i < 50)
            return [
              [x + Math.sin(i * 0.8) * 0.72, 0.4 + i * 0.13, z + Math.cos(i * 0.8) * 0.72],
              n > 8 ? WARM : "#4f8dff",
            ];
          const a = i * 2.4;
          const d = 2 + r(`t${n}${i}`) * 3;
          return [
            [x + Math.cos(a) * d, 7.4 + r(`u${n}${i}`) * 5, z + Math.sin(a) * d],
            n > 8 ? "#ffd9a0" : "#6fb4ff",
          ];
        }),
      ),
    }),
    [],
  );
  const [sx, sy, sz] = SPOTS[spot];
  const here = (list: FestivalSpot[]) => everybody || list.includes(spot);
  return (
    <group position={[-sx, -sy, -sz]}>
      {/* Night sky with stars */}
      {range(170).map((i) => (
        <mesh
          key={i}
          position={[
            sx - 170 + r(`sky${i}`) * 340,
            30 + r(`skh${i}`) * 150,
            -235 + r(`skz${i}`) * 10,
          ]}
        >
          <sphereGeometry args={[0.16 + r(`sks${i}`) * 0.24, 6, 5]} />
          <meshBasicMaterial color="#cfd8ff" fog={false} />
        </mesh>
      ))}

      <Built build={buildGround} dark roughness={0.6} wear={PATH_WEAR} />
      <group position={[0, 0, ENTRANCE]}>
        <Built build={buildStairs} dark roughness={0.8} wear={BRICK_WEAR} />
        <Lamps lamps={lamps.stairs} size={everybody ? 0.1 : 0.08} power={1.3} />
      </group>
      <Built build={buildPalace} dark position={[0, 0, -132]} wear={BRICK_WEAR} />
      <Built build={buildFlowers} dark roughness={0.9} />
      {TREE_SPOTS.map((at, i) => (
        <Built key={i} build={TREES[i % 3]} dark position={at} rotation={[0, i * 1.3, 0]} />
      ))}
      {(
        [
          [-44, -106, 0.5],
          [46, -76, 2.2],
          [-46, 42, 1.1],
          [48, 34, 2.9],
        ] as const
      ).map(([x, z, turn]) => (
        <Built key={x} build={buildPalm} dark position={[x, 0, z]} rotation={[0, turn, 0]} />
      ))}
      {/* Poles that carry the strings of lights */}
      {range(6).flatMap((i) =>
        [-1, 1].map((s) => (
          <mesh key={`${i}${s}`} position={[s * (HALF + 0.6), 5.5, 68 - i * 30 - (s > 0 ? 8 : 0)]}>
            <cylinderGeometry args={[0.1, 0.15, 11.2, 10]} />
            <meshStandardMaterial color="#59608a" />
          </mesh>
        )),
      )}

      {/* Entrance */}
      {/* The camera of the next spot stands where the castle is */}
      {here(["gate", "ticket"]) ? (
        <group position={[0, 0, 75]}>
          <Lantern geometry={shapes.castle} glow={0.42} />
          <Lamps lamps={lamps.castle} size={0.085} />
        </group>
      ) : null}
      <Neon text="2027" size={[14.5, 6]} position={[0, 3.6, 84.5]} color="#ffb81f" />
      <Neon
        text="KANAKAKKUNNU"
        size={[12.5, 2]}
        position={[0, 7.7, 84.5]}
        color="#ffd23f"
        font="900 {}px 'Segoe UI', Arial, sans-serif"
      />
      {[-1, 1].map((s) => (
        <group
          key={s}
          position={[s * 9.4, -4, 95.5]}
          rotation={[0, s > 0 ? Math.PI + 0.75 : -0.75, 0]}
          scale={1.15}
        >
          <Lantern geometry={shapes.deer} glow={0.55} />
          <Lantern geometry={DEER_SCARF} glow={0.5} />
          <Lamps lamps={lamps.deer} size={0.06} />
        </group>
      ))}

      {/* The sea */}
      {here(["crab", "gate", "ticket"]) ? (
        <group position={[0, 0, 44]}>
          <Lantern geometry={shapes.crab} glow={0.5} />
          <Lamps lamps={lamps.crab} size={0.06} power={1.3} />
        </group>
      ) : null}
      {here(["crab", "sea"]) ? (
        <>
          <group
            position={[-1, 15.4 + wave(0.8) * 0.3, -20]}
            scale={1.25}
            rotation={[0, -0.75, 0.08 + wave(0.7, 1) * 0.03]}
          >
            <Lantern geometry={shapes.whale} glow={0.66} />
            <Lamps lamps={lamps.whale} size={0.07} />
            <Lamps lamps={lamps.spout} size={0.13} />
          </group>
          <group
            position={[13.5, 8.6 + wave(1, 2) * 0.25, -8]}
            rotation={[0, Math.PI + 0.95, wave(0.9) * 0.05]}
            scale={1.3}
          >
            <Lantern geometry={shapes.shark} glow={0.6} />
          </group>
          <group position={[-16.5, 0, -4]} rotation={[0, 0.5, 0]} scale={1.35}>
            <Lantern geometry={shapes.octopus} glow={0.66} />
          </group>
          <group position={[-11.5, 11 + wave(0.9, 3) * 0.3, -9]} rotation={[0.35, -0.6, 0.15]}>
            <Lantern geometry={shapes.turtle} glow={0.66} />
          </group>
          {range(24).map((i) => (
            <group
              key={i}
              position={[
                -13 + r(`fx${i}`) * 26 + wave(0.5, i) * 0.5,
                9 + r(`fy${i}`) * 10 + wave(1.2, i * 2) * 0.2,
                2 - r(`fz${i}`) * 42,
              ]}
              rotation={[0, i % 2 ? 0.4 : Math.PI - 0.4, 0]}
              scale={0.95}
            >
              <Lantern geometry={shapes.fish[i % 2]} glow={0.9} />
            </group>
          ))}
        </>
      ) : null}
      <Lantern geometry={shapes.seaBed} glow={0.72} />
      {JELLIES.map((jelly, i) => (
        <Jelly key={i} {...jelly} i={i} t={t} />
      ))}
      <Lamps lamps={lamps.water} size={everybody ? 0.17 : 0.085} power={1.2} />

      <Lamps lamps={lamps.lawn} size={everybody ? 0.17 : 0.085} power={1.1} />

      {/* Palace, food and flowers */}
      <group position={[0, 0, -132]}>
        <Lamps lamps={lamps.palace} size={0.12} />
      </group>
      {/* The camera of the spot "palace" stands between the stalls */}
      {(spot === "palace" ? [] : STALLS).map(({ name, at, turn }, i) => (
        <group key={name} position={at} rotation={[0, turn, 0]}>
          <Built build={STALL_BUILDS[i]} dark roughness={0.7} />
          <Sign
            lines={[{ text: name, size: 1 }]}
            size={[5, 1]}
            position={[0, 7.95, 1.1]}
            ink="#5a2310"
            paper="#ffe9b0"
            glow={0.55}
          />
          {here(["food"]) ? (
            <pointLight position={[0, 5, 2.4]} color="#ffb765" intensity={46} distance={13} />
          ) : null}
        </group>
      ))}

      {/* Police and barriers */}
      <Lantern geometry={shapes.barriers} glow={0.15} />
      {everybody
        ? null
        : POLICE[spot].map((person, i) => (
            <group key={i} position={[0, person.y, 0]}>
              <Townsperson person={person} index={i} t={t} />
            </group>
          ))}

      {/* Ticket counter in front of the stairs */}
      {spot === "ticket" && !everybody ? (
        <group position={[-11.6, -4, 112.5]} rotation={[0, -0.35, 0]}>
          <Built build={buildTickets} dark roughness={0.7} />
          <Sign
            lines={[{ text: "TICKETS", size: 1 }]}
            size={[5.6, 1.3]}
            position={[0, 8.1, 1.1]}
            ink="#5a2310"
            paper="#ffe9b0"
            glow={0.3}
          />
          <Sign
            lines={[
              { text: "ADULT ₹50", size: 1 },
              { text: "CHILD ₹30", size: 1 },
            ]}
            size={[3.1, 1.75]}
            position={[1.35, 5.2, 2.1]}
            ink="#a8181f"
            paper="#fff8e2"
            glow={0.22}
          />
          <Townsperson person={TICKET_MAN} index={3} t={t} />
          <pointLight position={[0, 5, 3]} color="#ffb765" intensity={16} distance={13} />
        </group>
      ) : null}

      {/* Only for the drone: more stalls, hundreds of people and balloons */}
      {everybody ? (
        <>
          {MORE_STALLS.map(({ name, at, turn }, i) => (
            <group key={i} position={at} rotation={[0, turn, 0]}>
              <Built build={MORE_BUILDS[i]} dark roughness={0.7} />
              <Sign
                lines={[{ text: name, size: 1 }]}
                size={[5, 1]}
                position={[0, 7.95, 1.1]}
                ink="#5a2310"
                paper="#ffe9b0"
                glow={0.55}
              />
            </group>
          ))}
          <Lantern geometry={shapes.balloons} glow={0.5} />
          <Lantern geometry={shapes.pathBarriers} glow={0.15} />
          {people ? <Crowd people={THRONG} t={t} /> : null}
          {(
            [
              [-19, 4, 107],
              [19, 4, 107],
              [0, 8, 61],
              [0, 8, 26],
              [0, 8, -48],
              [0, 8, -92],
              [-62, 8, -40],
            ] as Vec3[]
          ).map((at) => (
            <pointLight
              key={at.join()}
              position={at}
              color="#ffc98a"
              intensity={330}
              distance={30}
            />
          ))}
        </>
      ) : null}

      {/* Christmas corner */}
      <group position={[-62, 0, -71]}>
        <Lantern geometry={shapes.present} glow={0.3} />
        <group position={[-2, PRESENT[1], 0.6]} rotation={[0, -0.22, 0]}>
          <Lantern geometry={shapes.shoe} glow={0.34} />
          <Lamps lamps={lamps.shoe} size={everybody ? 0.14 : 0.1} />
        </group>
      </group>
      {[-1, 1].map((s) => (
        <group key={s} position={[-62 + s * 14, 0, -69]}>
          <Lantern geometry={shapes.tree} glow={0.4} />
          <Lamps lamps={lamps.tree} size={0.12} />
          <group position={[0, 12.2, 0]}>
            <Lantern geometry={shapes.star} glow={1.1} />
          </group>
        </group>
      ))}
      {[-3.4, 0, 3.4].map((x, i) => (
        <group
          key={x}
          position={[-62 + x * 1.5, 25.5 - Math.abs(i - 1) * 1.8, -68]}
          rotation={[0, 0, wave(2.2, i) * 0.16]}
        >
          <Lantern geometry={shapes.bell} glow={0.7} />
        </group>
      ))}

      <Lamps lamps={lamps.strings} size={everybody ? 0.14 : 0.085} />
      <Lamps lamps={lamps.trees} size={0.09} />

      {/* Colored light of all this on people and ground */}
      {everybody ? null : (
        <pointLight
          position={[sx, sy + 8.5, sz - 3.5]}
          color="#ffd9b0"
          intensity={260}
          distance={26}
        />
      )}
      {here(["gate", "ticket"]) ? (
        <>
          <pointLight position={[0, 1.5, 91]} color="#ffa23c" intensity={190} distance={24} />
          <pointLight position={[0, 10, 84]} color="#7f9fff" intensity={420} distance={40} />
        </>
      ) : null}
      {here(["crab", "sea"]) ? (
        <>
          <pointLight position={[0, 5, 59]} color="#ff8a4c" intensity={55} distance={22} />
          <pointLight position={[-10, 8, 0]} color="#5a6bff" intensity={420} distance={40} />
          <pointLight position={[10, 8, -14]} color="#2fb4ff" intensity={420} distance={40} />
        </>
      ) : null}
      {here(["sea", "food", "palace"]) ? (
        <>
          <pointLight position={[-6, 4, -111]} color="#ff9a4a" intensity={380} distance={34} />
          <pointLight position={[13.5, 4, -121]} color="#c08aff" intensity={320} distance={16} />
        </>
      ) : null}
      {here(["santa"]) ? (
        <>
          <pointLight position={[-62, 6, -56]} color="#ffa884" intensity={160} distance={24} />
          <pointLight position={[-62, 13, -60]} color="#ffd08a" intensity={230} distance={26} />
        </>
      ) : null}

      {people
        ? (Object.keys(CROWDS) as FestivalSpot[]).flatMap((name) =>
            here([name])
              ? CROWDS[name].map((person, i) => (
                  <group
                    key={`${name}${i}`}
                    position={[0, name === "gate" || name === "ticket" ? -4 : 0, 0]}
                  >
                    <Townsperson person={person} index={i} t={t} />
                  </group>
                ))
              : [],
          )
        : null}
    </group>
  );
};
