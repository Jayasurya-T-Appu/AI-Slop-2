import { createContext, useContext, useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { CanvasTexture, SRGBColorSpace } from "three";
import { Beam } from "../components/Atmosphere";
import { FrostContext, type Vec3 } from "../components/Block";
import { Dust } from "../components/Dust";
import { arch, ball, bow, box, merge, type Parts, Shining, Solid, tube } from "../components/solid";
import { type Wear, worn, wornKey } from "../components/wear";
import { buildCart, Townsfolk } from "./Townsfolk";
import { Rain, Sky, VILLAGE_STAGES, type VillageTime } from "./Village";

/**
 * The town of the series: a railway station and a bus terminal that face each other over a
 * roundabout, in the style of the middle of Thiruvananthapuram. The shop names are invented.
 * Signs are in English, the rule on the board is in Malayalam.
 * World: station at the back (z = -38), terminal in front (z = 62), roundabout in the middle.
 */
export const TOWN_NAME = "THIRUVANANTHAPURAM";
export type TownTime = VillageTime;
export type TownSpot = "station" | "terminal" | "board";

/** Where the characters stand. The set moves, so they always stand at the origin. */
const SPOTS: Record<TownSpot, { x: number; z: number; turn: number }> = {
  /** On the roundabout, with the railway station behind */
  station: { x: 0, z: 0, turn: 0 },
  /** On the roundabout, with the bus terminal behind */
  terminal: { x: 0, z: 8, turn: Math.PI },
  /** Under the rule board */
  board: { x: -7.6, z: 0, turn: 0 },
};

export const TOWN_STAGES = {
  morning: {
    ...VILLAGE_STAGES.morning,
    shadowArea: 48,
    haze: { color: "#f3dcc0", density: 0.0036 },
    vignette: 0.35,
  },
  night: {
    ...VILLAGE_STAGES.night,
    shadowArea: 48,
    haze: { color: "#1d3180", density: 0.0062 },
    vignette: 0.5,
  },
  storm: { ...VILLAGE_STAGES.storm, shadowArea: 48, vignette: 0.5 },
  /** For `frozen` with time="night": cold, dim and foggy, so that a warmly lit person stands out */
  frozen: {
    ...VILLAGE_STAGES.night,
    background: "#0e1f4a",
    shadowArea: 48,
    haze: { color: "#1c3f78", density: 0.013 },
    bloom: { intensity: 0.6, threshold: 0.8, radius: 0.8 },
    vignette: 0.6,
    lighting: {
      ...VILLAGE_STAGES.night.lighting,
      keyColor: "#8fc0ff",
      keyLight: 1.3,
      skyColor: "#3f78d8",
      skyLight: 0.8,
    },
  },
};

const range = (n: number) => new Array(n).fill(0).map((_, i) => i);
const pick = <T,>(list: T[], seed: string) => list[Math.floor(random(seed) * list.length)];

/** How used the surfaces look */
const WALL_WEAR: Wear = { stains: 0.28, ground: 0.18 };
const ROAD_WEAR: Wear = { stains: 0.34, cracks: 0.45 };
const TILE_WEAR: Wear = { stains: 0.3, cracks: 0.2 };
const BOARD_WEAR: Wear = { stains: 0.4, ground: 0.25 };

/** A building is made of solid pieces, and of glass that shines at night. */
export class Kit {
  solid: Parts = [];
  shine: Parts = [];
  constructor(readonly dark: boolean) {}
  add = (...parts: Parts) => {
    this.solid.push(...parts);
  };
  /** Glass: dark by day, warm at night when `lit` */
  glass(make: (color: string) => Parts[number], day = "#3d4a5c", lit = true, warm = "#ffbe62") {
    if (this.dark && lit) this.shine.push(make(warm));
    else this.solid.push(make(this.dark ? "#26304a" : day));
  }
}

/** How bright lit windows and lamps are */
export const LampContext = createContext(1);

export const Built = ({
  build,
  dark,
  roughness,
  position,
  rotation,
  wear,
}: {
  build: (kit: Kit) => void;
  dark: boolean;
  roughness?: number;
  position?: Vec3;
  rotation?: Vec3;
  wear?: Wear;
}) => {
  const lamps = useContext(LampContext);
  const { solid, shine } = useMemo(() => {
    const kit = new Kit(dark);
    build(kit);
    return {
      solid: merge(kit.solid),
      shine: kit.shine.length ? merge(kit.shine) : null,
    };
  }, [build, dark]);
  return (
    <group position={position} rotation={rotation}>
      <Solid geometry={solid} roughness={roughness} wear={wear} />
      {shine ? <Shining geometry={shine} power={lamps} /> : null}
    </group>
  );
};

/** Flat writing. Lines that are too long get smaller letters. */
export const Sign = ({
  lines,
  size: [w, h],
  position,
  rotation,
  ink,
  paper,
  glow = 0,
}: {
  lines: { text: string; size: number }[];
  size: [number, number];
  position: Vec3;
  rotation?: Vec3;
  ink: string;
  /** Leave out for letters without a background */
  paper?: string;
  /** Above 0 the sign shines by itself */
  glow?: number;
}) => {
  const key = JSON.stringify(lines);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = Math.round((1024 * h) / w);
    const c = canvas.getContext("2d");
    if (!c) throw new Error("No canvas for the signs");
    if (paper) {
      c.fillStyle = paper;
      c.fillRect(0, 0, canvas.width, canvas.height);
    }
    c.fillStyle = ink;
    c.textAlign = "center";
    c.textBaseline = "middle";
    const list = JSON.parse(key) as { text: string; size: number }[];
    const total = list.reduce((sum, l) => sum + l.size, 0);
    let y = 0;
    for (const { text, size } of list) {
      const row = (size / total) * canvas.height;
      const font = (px: number) => `900 ${px}px 'Segoe UI', 'Nirmala UI', Arial, sans-serif`;
      c.font = font(100);
      const px = Math.min(row * 0.7, (100 * canvas.width * 0.9) / c.measureText(text).width);
      c.font = font(px);
      // The outline makes the letters thicker, so they can be read from far away
      c.strokeStyle = ink;
      c.lineJoin = "round";
      c.lineWidth = px * 0.07;
      c.strokeText(text, canvas.width / 2, y + row * 0.53);
      c.fillText(text, canvas.width / 2, y + row * 0.53);
      y += row;
    }
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [key, w, h, ink, paper]);
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial
        map={texture}
        transparent={!paper}
        roughness={0.7}
        emissive="#ffffff"
        emissiveMap={texture}
        emissiveIntensity={glow}
      />
    </mesh>
  );
};

const CREAM = "#f0dcae";
const CREAM_DARK = "#d9bf8a";
const STONE = ["#4d4c56", "#57555e", "#45454f", "#605c62"];

/** A block of the station: dark stone, cream pillars and arched windows. Front at z = 0. */
const stoneHouse = (
  kit: Kit,
  {
    x,
    width,
    height,
    depth,
    pillars,
    seed,
  }: {
    x: number;
    width: number;
    height: number;
    depth: number;
    pillars: number;
    seed: string;
  },
) => {
  const wall = height - 2.6;
  kit.add(box([width, height, depth], "#3f3e48", [x, height / 2, -depth / 2 - 0.05]));
  const rows = Math.floor(wall / 1.05);
  const cols = Math.round(width / 1.9);
  const step = width / cols;
  for (const row of range(rows))
    for (const col of range(cols)) {
      const shift = row % 2 ? step / 4 : -step / 4;
      kit.add(
        box(
          [step - 0.1, 0.95, 0.3],
          pick(STONE, `${seed}-${row}-${col}`),
          [
            Math.min(
              x + width / 2 - step / 2,
              Math.max(x - width / 2 + step / 2, x - width / 2 + (col + 0.5) * step + shift),
            ),
            0.6 + row * 1.05,
            0,
          ],
          undefined,
          0.08,
        ),
      );
    }
  // Cream bands
  kit.add(
    box([width + 0.7, 1.5, depth + 0.8], CREAM, [x, height - 1.5, -depth / 2 + 0.15]),
    box([width + 1.9, 0.65, depth + 2], CREAM_DARK, [x, height - 0.45, -depth / 2 + 0.15]),
    box([width + 0.4, 1.2, depth + 0.4], CREAM, [x, height + 0.45, -depth / 2 + 0.05]),
    box([width + 0.5, 0.9, 0.9], CREAM_DARK, [x, 0.45, 0.2]),
  );
  const gap = (width - 1.5) / (pillars - 1);
  for (const i of range(pillars)) {
    const px = x - (width - 1.5) / 2 + i * gap;
    kit.add(
      box([1.4, wall, 0.9], CREAM, [px, wall / 2, 0.35]),
      box([2, 0.8, 1.3], CREAM, [px, wall - 0.3, 0.4]),
      box([2, 1.3, 1.4], CREAM_DARK, [px, 0.65, 0.4]),
    );
  }
  return { gap, left: x - (width - 1.5) / 2 };
};

const archWindow = (kit: Kit, [x, y, z]: Vec3, w: number, h: number, lit = true) => {
  kit.add(arch([w + 0.9, h + 0.55, 0.3], CREAM, [x, y - 0.1, z]));
  kit.glass((c) => arch([w, h, 0.12], c, [x, y, z + 0.25]), "#54677c", lit);
  kit.add(
    box([0.16, h - 0.2, 0.16], CREAM, [x, y + h / 2, z + 0.4], undefined, 0.04),
    box([w, 0.16, 0.16], CREAM, [x, y + h - w / 2, z + 0.4], undefined, 0.04),
    box([w, 0.16, 0.16], CREAM, [x, y + (h - w / 2) / 2, z + 0.4], undefined, 0.04),
    box([w + 1.4, 0.4, 0.8], CREAM_DARK, [x, y - 0.1, z + 0.3]),
  );
};

const BLUE = "#2f86d6";
const buildStation = (kit: Kit) => {
  const main = stoneHouse(kit, {
    x: 0,
    width: 20,
    height: 22,
    depth: 13,
    pillars: 4,
    seed: "main",
  });
  for (const i of range(3)) {
    const x = main.left + (i + 0.5) * main.gap;
    archWindow(kit, [x, 10.8, 0.15], 2.7, 7);
    // Doorways
    kit.add(arch([4.3, 7.9, 0.3], CREAM, [x, 0, 0.15]));
    kit.glass((c) => arch([3.4, 7.3, 0.12], c, [x, 0, 0.4]), "#2a2730", true, "#ff9f45");
  }
  kit.add(box([20.3, 0.7, 0.8], CREAM, [0, 9.3, 0.2]));
  // Name board
  kit.add(
    box([17, 4.5, 0.6], CREAM, [0, 25.6, -1]),
    box([17.6, 0.35, 0.9], "#b3282d", [0, 28, -1]),
    ...[-6, 0, 6].map((x) => box([0.4, 2, 0.4], "#55505a", [x, 23.4, -1.6])),
    tube([0.08, 0.1, 7], "#6b6670", [6.5, 29, -6]),
  );
  for (const side of [-1, 1]) {
    const wing = stoneHouse(kit, {
      x: side * 17,
      width: 14,
      height: 11,
      depth: 9,
      pillars: 4,
      seed: `wing${side}`,
    });
    for (const i of range(3))
      archWindow(kit, [wing.left + (i + 0.5) * wing.gap, 2.6, 0.15], 2, 4.8, i !== 1);
    const tower = stoneHouse(kit, {
      x: side * 29.5,
      width: 11,
      height: 16,
      depth: 11,
      pillars: 3,
      seed: `end${side}`,
    });
    for (const i of range(2)) {
      const x = tower.left + (i + 0.5) * tower.gap;
      archWindow(kit, [x, 8.4, 0.15], 2, 4.4, i === 0);
      archWindow(kit, [x, 1.8, 0.15], 2, 4.4);
    }
  }
  // Blue platform roofs and trains behind
  for (const row of range(3)) {
    const z = -19 - row * 11;
    kit.add(
      box([130, 0.4, 4.2], BLUE, [0, 10.4, z + 2], [0.16, 0, 0]),
      box([130, 0.4, 4.2], "#2675c0", [0, 10.4, z - 2], [-0.16, 0, 0]),
      ...range(12).map((i) => box([0.5, 10, 0.5], "#dfe6ea", [-60 + i * 11, 5, z])),
      ...range(5).flatMap((i) => [
        box([20, 5.4, 4], row === 1 ? "#d8a13a" : "#3a62a8", [-44 + i * 21, 3.9, z - 5.6]),
        box([18.6, 1.6, 4.1], "#26304a", [-44 + i * 21, 4.9, z - 5.6], undefined, 0),
      ]),
    );
  }
  // Blue and yellow gate
  kit.add(
    ...[-1, 1].flatMap((s) => [
      box([1.7, 12, 1.7], "#3f9ad8", [-17 + s * 5.6, 6, 8]),
      box([2.2, 0.8, 2.2], "#f3efe2", [-17 + s * 5.6, 12.2, 8]),
    ]),
    bow(5.4, 0.75, "#f2bd2e", [-17, 7.6, 8]),
  );
};

const WHITE = "#f0eee7";
const WHITE_DARK = "#d6d4cd";
const SLATE = "#47535f";
const buildTerminal = (kit: Kit) => {
  // Two towers
  for (const s of [-1, 1]) {
    const x = s * 17.6;
    kit.add(box([7, 34, 9], WHITE, [x, 17, 0], undefined, 0.25));
    for (const k of [-1, 1])
      kit.add(box([1.7, 25, 0.3], SLATE, [x + k * 1.65, 16.6, 4.5], undefined, 0.06));
    for (const k of [-1, 0, 1])
      kit.glass((c) => box([1.4, 1.8, 0.3], c, [x + k * 2.05, 31.6, 4.5], undefined, 0.06));
    // Balconies on the inner side
    for (const i of range(9))
      kit.add(box([1.4, 0.8, 6], WHITE_DARK, [x - s * 4, 11 + i * 2.4, -0.4], undefined, 0.08));
    kit.add(
      box([8.6, 9.5, 10.5], WHITE_DARK, [x, 4.75, 0.6], undefined, 0.3),
      box([9, 0.8, 11], WHITE, [x, 9.6, 0.6]),
    );
    kit.glass((c) => box([5.6, 4.6, 0.3], c, [x, 4.6, 5.8], undefined, 0.06), SLATE);
    // The curved wall with square holes
    const R = 18;
    const at = (deg: number, y: number, out = 0): Vec3 => {
      const a = (deg * Math.PI) / 180;
      return [s * (R - out) * Math.sin(a), y, 7 - (R - out) * Math.cos(a)];
    };
    const turn = (deg: number): Vec3 => [0, (-s * deg * Math.PI) / 180, 0];
    const from = 13;
    const to = 57;
    const cols = 14;
    const step = (to - from) / cols;
    const wide = (R * step * Math.PI) / 180 + 0.06;
    const floors = 9;
    for (const i of range(cols + 1)) {
      const edge = from + i * step;
      kit.add(box([0.32, 14.4, 0.7], WHITE, at(edge, 18), turn(edge), 0.05));
      if (i === cols) continue;
      const deg = edge + step / 2;
      kit.add(
        box([wide, 27, 0.4], "#8a929a", at(deg, 13.5, -0.8), turn(deg), 0),
        box([wide, 2.4, 1], WHITE, at(deg, 26.4), turn(deg), 0),
        box([wide, 1.6, 1], WHITE, at(deg, 10.4), turn(deg), 0),
        ...range(floors).map((f) =>
          box([wide, 0.32, 0.6], WHITE, at(deg, 11.6 + f * 1.62), turn(deg), 0),
        ),
      );
      if (i % 2 === 0)
        kit.glass((c) => box([wide * 1.1, 0.8, 0.2], c, at(deg, 26.4, 0.5), turn(deg), 0), SLATE);
      // A few offices are still working
      for (const f of range(floors - 1))
        if (kit.dark && random(`office-${s}-${i}-${f}`) < 0.16)
          kit.shine.push(
            box([wide, 1.2, 0.2], "#ffd48a", at(deg, 12.4 + f * 1.62, -0.45), turn(deg), 0),
          );
    }
  }
  // Middle tower
  kit.add(box([8.6, 30, 6], WHITE, [0, 15, -10.5], undefined, 0.25));
  for (const k of [-1, 0, 1]) {
    kit.add(box([1.8, 11, 0.3], SLATE, [k * 2.5, 20.5, -7.5], undefined, 0.06));
    kit.glass((c) => box([1.8, 1.7, 0.3], c, [k * 2.5, 28, -7.5], undefined, 0.06));
  }
  kit.add(
    box([18, 5.3, 0.6], WHITE, [0, 33.2, -8]),
    box([18.6, 0.35, 0.9], "#b3282d", [0, 36, -8]),
  );
  // Ground floor
  kit.add(
    box([28, 8.6, 11], WHITE_DARK, [0, 4.3, -3]),
    box([28.4, 1.1, 12], WHITE, [0, 8.9, -2.9]),
  );
  for (const i of range(6)) {
    const x = (i - 2.5) * 4.5;
    if (Math.abs(x) < 7) continue;
    kit.glass((c) => box([3.4, 5.6, 0.3], c, [x, 4, 2.6], undefined, 0.06), SLATE);
    kit.add(box([0.8, 8.4, 0.9], WHITE, [x + (x > 0 ? -2.3 : 2.3), 4.2, 2.7]));
  }
  // The big round entrance
  const R = 7.4;
  kit.add(
    ...[-1, 1].map((s) => box([1.9, 9, 5], WHITE, [s * (R + 0.1), 4.5, 3.4])),
    box([R * 2 + 1, 1.4, 4.6], WHITE, [0, 8.6, 3.2]),
    ball(R, "#59636f", [0, 9, -3.4], true),
    bow(R + 0.15, 0.95, WHITE, [0, 9, 5]),
    arch([8.4, 8, 0.4], WHITE, [0, 0, 5.4]),
  );
  kit.glass((c) => arch([R * 2, R, 0.2], c, [0, 9, 4.2]), "#3c4651", true, "#f2a64e");
  kit.glass((c) => arch([6.8, 7.2, 0.2], c, [0, 0, 5.7]), "#d9a441", true, "#ffc873");
  for (const k of range(9)) {
    const x = (k - 4) * 1.6;
    const h = Math.sqrt(R * R - x * x);
    kit.add(box([0.18, h, 0.2], "#aeb6bd", [x, 9 + h / 2, 4.6], undefined, 0));
  }
  for (const k of range(4)) {
    const y = 1 + k * 1.6;
    kit.add(
      box([2 * Math.sqrt(R * R - y * y), 0.18, 0.2], "#aeb6bd", [0, 9 + y, 4.6], undefined, 0),
    );
  }
};

const wheel = (r: number, w: number, p: Vec3): Parts => [
  tube([r, r, w], "#24222a", p, [Math.PI / 2, 0, 0]),
  tube([r * 0.5, r * 0.5, w + 0.08], "#b9b6b0", p, [Math.PI / 2, 0, 0]),
];

/** Red and yellow bus that drives toward +x. Both long sides look the same. */
const buildBus = (kit: Kit) => {
  const red = "#c8242c";
  const yellow = "#f6c12f";
  kit.add(
    box([17, 3.7, 5], red, [0, 3, 0], undefined, 0.35),
    box([16.6, 2.4, 4.7], "#29303d", [0, 5.8, 0], undefined, 0.15),
    box([17, 1, 5], red, [0, 7.4, 0], undefined, 0.35),
    box([17.1, 0.35, 5.1], yellow, [0, 6.95, 0], undefined, 0.05),
    box([17.3, 0.5, 5.2], "#33303a", [0, 1.2, 0]),
    box([0.3, 2.6, 4.4], "#7fb0cc", [8.4, 5.7, 0]),
    box([0.4, 1, 4.6], yellow, [8.5, 2.6, 0]),
  );
  for (const s of [-1, 1]) {
    kit.add(
      ...range(9).map((i) => box([0.28, 2.6, 0.3], yellow, [-7.6 + i * 1.85, 5.8, s * 2.4])),
      // The yellow wave
      ...range(12).map((i) =>
        box(
          [0.86, 0.5 + 2.5 * Math.sin(((i + 0.5) / 12) * Math.PI * 0.5) ** 2, 0.12],
          yellow,
          [-8 + i * 0.8, 1.6 + 1.2 * Math.sin(((i + 0.5) / 12) * Math.PI * 0.5) ** 2, s * 2.52],
          undefined,
          0,
        ),
      ),
      ...wheel(1.25, 0.6, [-5, 1.25, s * 2.35]),
      ...wheel(1.25, 0.6, [5.2, 1.25, s * 2.35]),
    );
    // Passengers at the windows
    for (const i of range(8))
      if (random(`seat-${s}-${i}`) < 0.7) {
        const at = -6.67 + i * 1.85;
        kit.add(
          box([0.8, 0.85, 0.2], pick(["#c98f63", "#b0754a", "#8f5a38"], `face-${s}-${i}`), [
            at,
            5.75,
            s * 2.4,
          ]),
          box([0.86, 0.3, 0.24], "#1d1718", [at, 6.2, s * 2.4]),
          box(
            [1.1, 0.5, 0.18],
            pick(["#f2efe6", "#3f9a5a", "#d9527f", "#7fb0dc"], `cloth-${s}-${i}`),
            [at, 5, s * 2.4],
          ),
        );
      }
    kit.glass((c) => box([0.2, 0.7, 0.8], c, [8.65, 1.9, s * 1.8]), "#fff3cf", true, "#fff0b8");
    if (kit.dark)
      for (const i of range(8))
        kit.shine.push(
          box([1.4, 1.5, 0.1], "#ffdf9a", [-6.7 + i * 1.85, 5.9, s * 2.38], undefined, 0),
        );
  }
};

/** Three wheels, green below and yellow above. Drives toward +x. */
const buildAuto = (kit: Kit) => {
  const green = "#1f7a48";
  const yellow = "#f5b921";
  kit.add(
    box([5.6, 1.7, 3], green, [-0.2, 1.9, 0], undefined, 0.3),
    box([1.5, 2.2, 2.2], green, [2.3, 2, 0], undefined, 0.4),
    box([1.2, 3, 3], green, [-2.4, 3, 0], undefined, 0.3),
    box([4.9, 1, 3.2], yellow, [-0.5, 5.1, 0], undefined, 0.4),
    box([1.3, 1.6, 3.15], yellow, [-2.35, 4.4, 0], undefined, 0.3),
    box([0.2, 1.9, 2.6], "#a9cfdf", [1.75, 3.9, 0], [0, 0, 0.18]),
    box([1.5, 1.3, 2.6], "#2b2630", [-1.3, 3, 0]),
    // The driver, in his khaki shirt
    box([0.8, 1.2, 1.1], "#c2a26c", [0.5, 3.1, 0]),
    box([0.75, 0.85, 0.85], "#a4683f", [0.55, 4.1, 0]),
    box([0.8, 0.25, 0.9], "#1d1718", [0.5, 4.5, 0]),
    ...wheel(0.75, 0.4, [2.4, 0.75, 0]),
    ...[-1, 1].flatMap((s) => [
      box([0.16, 2.2, 0.16], "#2b2630", [0.6, 3.8, s * 1.4]),
      ...wheel(0.8, 0.4, [-1.9, 0.8, s * 1.4]),
    ]),
  );
  kit.glass((c) => ball(0.38, c, [3.05, 2.4, 0]), "#fff3cf", true, "#fff0b8");
};

export const carBuilder = (color: string) => (kit: Kit) => {
  kit.add(
    box([8, 1.7, 3.5], color, [0, 1.7, 0], undefined, 0.45),
    box([4.6, 1.5, 3.1], "#2c3542", [-0.3, 3.1, 0], undefined, 0.35),
    box([3.6, 0.4, 3.15], color, [-0.4, 3.85, 0], undefined, 0.15),
    ...[-2.5, 2.5].flatMap((x) => [-1, 1].flatMap((s) => wheel(0.8, 0.5, [x, 0.8, s * 1.6]))),
  );
  for (const s of [-1, 1])
    kit.glass((c) => box([0.2, 0.45, 0.8], c, [3.95, 1.9, s * 1.2]), "#fff3cf", true, "#fff0b8");
};
const buildWhiteCar = carBuilder("#eef0f0");
const buildBlueCar = carBuilder("#3f78b5");

const LEAF = ["#3b8b46", "#4a9e50", "#347d41", "#5aae58"];
const treeBuilder = (seed: string) => (kit: Kit) => {
  const r = (k: string | number) => random(`town-${seed}-${k}`);
  kit.add(
    box([1.1, 7, 1.1], "#6e4c36", [0, 3.5, 0], undefined, 0.2),
    box([0.6, 4, 0.6], "#6e4c36", [1.2, 7.4, 0], [0, 0, -0.7]),
    box([0.6, 4, 0.6], "#6e4c36", [-1.2, 7.2, 0.3], [0.2, 0, 0.7]),
    ...range(15).map((i) => {
      const a = i * 2.4;
      const out = i < 9 ? 2.2 + r(`o${i}`) * 1.7 : r(`o${i}`) * 1.6;
      const s = 2.3 + r(`s${i}`) * 1.4;
      return box(
        [s * 1.25, s * 0.8, s * 1.25],
        pick(LEAF, `${seed}-c${i}`),
        [Math.cos(a) * out, (i < 9 ? 8.6 : 10.4) + r(`y${i}`) * 1.4, Math.sin(a) * out],
        [0, r(`t${i}`) * 3, 0],
        0.45,
      );
    }),
  );
};
export const TREES = ["a", "b", "c"].map(treeBuilder);

export const buildPalm = (kit: Kit) => {
  const lean = (h: number) => 0.012 * h * h;
  for (const i of range(14)) {
    const y = i * 0.95;
    kit.add(
      box([0.95 - i * 0.025, 1, 0.95 - i * 0.025], i % 2 ? "#8c7257" : "#7d654c", [
        lean(y),
        y + 0.5,
        0,
      ]),
    );
  }
  const top = 13.6;
  const x = lean(top);
  for (const i of range(11)) {
    const a = (i / 11) * Math.PI * 2;
    const droop = i % 2 ? 0.16 : 0.11;
    for (const k of range(7)) {
      const d = 0.6 + k * 0.85;
      const y = top + 0.5 + d * (i % 2 ? 0.25 : 0.55) - droop * d * d;
      const slope = (i % 2 ? 0.25 : 0.55) - 2 * droop * d;
      kit.add(
        box(
          [1.3, 0.2, 1.75 - Math.abs(k - 2.5) * 0.3],
          k % 2 ? "#3f9548" : "#52a94f",
          [x + Math.cos(a) * d, y, -Math.sin(a) * d],
          [0, a, Math.atan(slope)],
          0.06,
        ),
      );
    }
  }
  for (const i of range(5))
    kit.add(
      ball(0.45, i % 2 ? "#c98b2e" : "#6da03f", [
        x + Math.cos(i * 1.26) * 0.7,
        top - 0.1,
        Math.sin(i * 1.26) * 0.7,
      ]),
    );
};

const buildLamp = (kit: Kit) => {
  kit.add(
    box([1, 1, 1], "#8b8d92", [0, 0.5, 0]),
    tube([0.16, 0.26, 17], "#a7abb0", [0, 8.5, 0]),
    ...[-1, 1].map((s) => box([3.2, 0.2, 0.2], "#a7abb0", [s * 1.5, 17.3, 0], [0, 0, s * 0.2])),
    ...[-1, 1].map((s) => box([1.7, 0.35, 0.8], "#7d8187", [s * 3.4, 17.7, 0])),
  );
  for (const s of [-1, 1])
    kit.glass((c) => box([1.4, 0.18, 0.6], c, [s * 3.4, 17.5, 0]), "#f5f1e2", true, "#ffe2a0");
};

const ISLAND = { half: 14, r: 8, z: 4 };
/** Points around the roundabout, a rectangle with round ends */
const aroundIsland = (n: number, grow = 0) => {
  const r = ISLAND.r + grow;
  const straight = ISLAND.half * 2;
  const bend = Math.PI * r;
  const total = 2 * (straight + bend);
  return range(n).map((i) => {
    let d = ((i + 0.5) / n) * total;
    if (d < straight) return { x: -ISLAND.half + d, z: ISLAND.z + r, a: 0 };
    d -= straight;
    if (d < bend) {
      const a = Math.PI / 2 - d / r;
      return {
        x: ISLAND.half + Math.cos(a) * r,
        z: ISLAND.z + Math.sin(a) * r,
        a: Math.PI / 2 - a,
      };
    }
    d -= bend;
    if (d < straight) return { x: ISLAND.half - d, z: ISLAND.z - r, a: 0 };
    d -= straight;
    const a = -Math.PI / 2 - d / r;
    return {
      x: -ISLAND.half + Math.cos(a) * r,
      z: ISLAND.z + Math.sin(a) * r,
      a: Math.PI / 2 - a,
    };
  });
};
const onIsland = (x: number, z: number, margin: number) =>
  Math.hypot(Math.max(0, Math.abs(x) - ISLAND.half), z - ISLAND.z) < ISLAND.r - margin;

const TILES = ["#c9b8a2", "#d6c6b0", "#bfae99", "#cfa48e"];
const buildGround = (kit: Kit) => {
  // Roundabout: tiles in the middle, gardens at both ends, red and white kerb
  const tile = 1.6;
  for (const i of range(28))
    for (const j of range(10)) {
      const x = (i - 13.5) * tile;
      const z = ISLAND.z + (j - 4.5) * tile;
      if (!onIsland(x, z, 0.7)) continue;
      kit.add(
        box(
          [tile - 0.06, 0.4, tile - 0.06],
          (i + j) % 5 ? pick(TILES, `tile-${i}-${j}`) : TILES[3],
          [x, -0.2, z],
          undefined,
          0.05,
        ),
      );
    }
  for (const s of [-1, 1]) {
    kit.add(
      tube([5.4, 5.6, 0.9], "#58a24b", [s * 16.4, 0.05, ISLAND.z], undefined, 40),
      ...range(26).map((i) => {
        const a = (i / 26) * Math.PI * 2;
        return box(
          [1.25, 0.9, 0.5],
          "#b0533f",
          [s * 16.4 + Math.cos(a) * 5.5, 0.25, ISLAND.z + Math.sin(a) * 5.5],
          [0, -a + Math.PI / 2, 0],
        );
      }),
      // Flowers
      ...range(34).map((i) => {
        const a = random(`fl-a-${i}-${s}`) * Math.PI * 2;
        const d = 1.6 + random(`fl-d-${i}-${s}`) * 3;
        return box(
          [0.6, 0.8 + random(`fl-h-${i}`) * 0.5, 0.6],
          pick(["#e8574a", "#f4b52e", "#ef7fa4", "#3f8f45", "#4a9e50"], `fl-c-${i}-${s}`),
          [s * 16.4 + Math.cos(a) * d, 0.8, ISLAND.z + Math.sin(a) * d],
        );
      }),
    );
  }
  aroundIsland(76, 0.1).forEach(({ x, z, a }, i) => {
    kit.add(box([1.42, 0.85, 0.7], i % 2 ? "#f1ede4" : "#cf2f33", [x, -0.12, z], [0, a, 0], 0.1));
  });
  // Footpaths in front of both buildings, with black and white kerbs
  for (const [z, s] of [
    [-34, 1],
    [57, -1],
  ]) {
    kit.add(box([170, 0.5, 9], "#b9aa98", [0, -0.35, z - s * 1.4], undefined, 0));
    kit.add(
      ...range(100).map((i) =>
        box([1.64, 0.7, 0.6], i % 2 ? "#f1ede4" : "#34323a", [-82 + i * 1.66, -0.3, z + s * 3.3]),
      ),
    );
  }
  // Road marks
  for (const z of [-18, 32])
    kit.add(
      ...range(28).map((i) =>
        box([3.4, 0.06, 0.35], "#e9e6da", [-84 + i * 6.2, -0.5, z], undefined, 0),
      ),
    );
  kit.add(
    ...range(10).map((i) =>
      box([7, 0.06, 1.15], "#e9e6da", [0, -0.49, -29 + i * 2.4], undefined, 0),
    ),
    ...range(15).map((i) =>
      box([7, 0.06, 1.15], "#e9e6da", [0, -0.49, 15 + i * 2.5], undefined, 0),
    ),
  );
};

const FLATS = ["#ece7dc", "#e2d3c0", "#d7dee4", "#f0d9c0", "#cfd8cc", "#e8c9b8"];
const ROOFS = ["#b9473c", "#a8443f", "#3f7fb8", "#c96a4c"];
const buildCity = (kit: Kit) => {
  const flat = (x: number, z: number, seed: string, tall: boolean) => {
    const r = (k: string) => random(`flat-${seed}-${k}`);
    const w = 10 + r("w") * 7;
    const d = 10 + r("d") * 5;
    const floors = tall ? 8 + Math.floor(r("f") * 9) : 2 + Math.floor(r("f") * 3);
    const h = floors * 3;
    const color = pick(FLATS, `flat-${seed}-c`);
    kit.add(box([w, h, d], color, [x, h / 2, z], undefined, 0.2));
    for (const f of range(floors)) {
      kit.add(
        box([w + 0.12, 1.3, d + 0.12], "#5a6a7c", [x, f * 3 + 1.7, z], undefined, 0),
        box(
          [w * 0.36, 0.7, d + 1.8],
          "#fbf8f0",
          [x + (r("b") - 0.5) * w * 0.5, f * 3 + 0.9, z],
          undefined,
          0,
        ),
      );
      for (const k of range(4))
        kit.add(
          box(
            [0.7, 1.4, d + 0.3],
            color,
            [x + (k - 1.5) * (w / 3.6), f * 3 + 1.7, z],
            undefined,
            0,
          ),
        );
      if (kit.dark)
        for (const k of range(3))
          if (r(`l${f}-${k}`) < 0.36)
            kit.shine.push(
              box(
                [w / 5, 1.1, d + 0.24],
                pick(["#ffca7a", "#ffe0a8", "#cfe4ff"], `${seed}${f}${k}`),
                [x + (k - 1) * (w / 3.6), f * 3 + 1.7, z],
                undefined,
                0,
              ),
            );
    }
    kit.add(
      tall
        ? box([3, 2.4, 3], "#3b3f49", [x + w * 0.2, h + 1.2, z])
        : box([w + 1.2, 0.8, d + 1.2], pick(ROOFS, `roof-${seed}`), [x, h + 0.4, z]),
    );
  };
  for (const i of range(13)) {
    const j = (k: string) => (random(`city-${i}-${k}`) - 0.5) * 7;
    flat(-104 + i * 17.4 + j("a"), -96 + j("b"), `n1-${i}`, i % 3 !== 1);
    flat(-100 + i * 17 + j("c"), -124 + j("d"), `n2-${i}`, i % 4 !== 0);
    flat(-104 + i * 17.4 + j("e"), 104 + j("f"), `s1-${i}`, i % 3 !== 0);
    flat(-100 + i * 17 + j("g"), 130 + j("h"), `s2-${i}`, i % 4 !== 1);
  }
  for (const s of [-1, 1])
    for (const i of range(5)) {
      flat(s * (96 + (i % 2) * 14), -52 + i * 28, `e-${s}-${i}`, i % 2 === 0);
      if (i < 3) flat(s * (54 + i * 17), 78, `t-${s}-${i}`, i === 1);
    }
};

const SHOPS = [
  { name: "TEA SHOP", wall: "#f2c14e", sign: "#b3282d", x: -46 },
  { name: "BAKERY", wall: "#8fc7b5", sign: "#7a3f8f", x: -34 },
  { name: "TEXTILES", wall: "#ef9a86", sign: "#1f6f8b", x: 34 },
  { name: "MOBILES", wall: "#a9b8e6", sign: "#d0532b", x: 46 },
];
const buildShops = (kit: Kit) => {
  SHOPS.forEach(({ wall, sign, x }, n) => {
    kit.add(
      box([11.4, 15, 9], wall, [x, 7.5, -4.6]),
      box([12, 0.7, 10], "#f6f1e4", [x, 15.2, -4.6]),
      box([11.4, 0.6, 2.6], "#f6f1e4", [x, 8.9, 1]),
      box([10.6, 2.2, 0.4], sign, [x, 7.5, 1.6]),
      box([10.4, 0.8, 1.6], "#a99a88", [x, 0.3, 0.6]),
      box([10.4, 1.2, 1], "#7a5a40", [x, 1.4, 0.2]),
      // Things for sale
      ...range(8).map((i) =>
        box(
          [0.9, 0.7 + random(`sale-${n}-${i}`) * 0.8, 0.8],
          pick(["#e8574a", "#f4b52e", "#4a9e50", "#3f7fb8", "#f6f1e4"], `sale-c-${n}-${i}`),
          [x - 4.4 + i * 1.25, 2.5, 0.2],
        ),
      ),
    );
    kit.glass(
      (c) => box([10, 4.6, 0.2], c, [x, 4.2, -0.05], undefined, 0),
      "#54443c",
      true,
      "#ffbf6b",
    );
    for (const k of [-1, 1])
      kit.glass(
        (c) => box([2.6, 3, 0.3], c, [x + k * 2.6, 12, 0], undefined, 0.06),
        "#54677c",
        k > 0,
      );
  });
};

/** The writing hangs above the heads of the characters */
const BOARD_AT: Vec3 = [-7.6, 0, -2.4];
const buildBoard = (kit: Kit) => {
  kit.add(
    box([9, 0.7, 2.2], "#8f8a84", [0, 0.3, 0]),
    box([8.4, 0.6, 1.7], "#a39d95", [0, 0.8, 0]),
    ...[-1, 1].map((s) => box([0.6, 12, 0.6], "#5e4331", [s * 3.85, 6.3, 0])),
    box([7.4, 4.9, 0.5], "#6b4a34", [0, 9, 0]),
    // A little tiled roof
    ...[-1, 1].flatMap((s) =>
      range(7).map((i) =>
        box(
          [1.24, 0.28, 1.7],
          i % 2 ? "#b5533c" : "#c4613f",
          [(i - 3) * 1.26, 12.55, s * 0.68],
          [s * 0.6, 0, 0],
          0.1,
        ),
      ),
    ),
    box([9, 0.4, 0.5], "#9c4433", [0, 13.1, 0]),
  );
  for (const s of [-1, 1])
    kit.glass((c) => box([2.4, 0.14, 0.24], c, [0, 11.75, s * 0.75]), "#f5f1e2", true, "#ffe2a0");
};

/** Vehicle, where it starts, lane, speed. Lanes keep clear of parked cars and of people. */
const TRAFFIC: Record<"station" | "terminal", [(kit: Kit) => void, number, number, number][]> = {
  station: [
    [buildBus, 30, -24, -7],
    [buildAuto, -30, -18.2, 9],
    [buildBlueCar, -62, -18.2, 9],
    [buildAuto, 62, -24, -7],
    [buildBus, -96, -18.2, 9],
    [buildWhiteCar, 92, -24, -7],
  ],
  terminal: [
    [buildBus, -34, 36, 7],
    [buildAuto, 26, 31, -9],
    [buildWhiteCar, 58, 31, -9],
    [buildAuto, -64, 36, 7],
    [buildBus, 92, 31, -9],
    [buildBlueCar, -88, 36, 7],
  ],
};

/** The road plane lies on its back, so its pattern is laid out in x and y */
const ROAD_SHADER = {
  onBeforeCompile: worn(ROAD_WEAR),
  customProgramCacheKey: wornKey(ROAD_WEAR),
};

/** Splits a long rule at the space nearest to its middle */
const twoLines = (text: string) => {
  if (text.length < 13) return [text];
  const spaces = [...text.matchAll(/ /g)].map((m) => m.index);
  if (!spaces.length) return [text];
  const middle = spaces.reduce((a, b) =>
    Math.abs(b - text.length / 2) < Math.abs(a - text.length / 2) ? b : a,
  );
  return [text.slice(0, middle), text.slice(middle + 1)];
};

export const Town = ({
  time = "morning",
  spot = "station",
  rule = "ഇവിടെ ഒരു നിയമമുണ്ട്",
  people = true,
  frozen = false,
}: {
  time?: TownTime;
  spot?: TownSpot;
  /** What the rule board says. Changes with every story. */
  rule?: string;
  /** People and moving traffic. Without them the town is empty. */
  people?: boolean;
  /** Everybody and all traffic stop in the middle of a step */
  frozen?: boolean;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frozen ? 2.4 : frame / fps;
  const side = spot === "terminal" ? "terminal" : "station";
  const { x, z, turn } = SPOTS[spot];
  const dark = time !== "morning";
  const wet = time === "storm";
  // The warm lamps go out when time stops
  const lampPower = frozen ? 0.12 : 1;
  const lampColor = frozen ? "#7fb8ff" : "#ffb260";
  const signGlow = dark ? (frozen ? 0.3 : 0.55) : 0.05;
  return (
    <>
      <Sky time={time} />
      <LampContext.Provider value={frozen ? 0.16 : 1}>
        <group rotation={[0, turn, 0]}>
          <group position={[-x, 0, -z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.55, 0]} receiveShadow>
              <planeGeometry args={[460, 460]} />
              <meshStandardMaterial
                color={dark ? "#4a4c5c" : "#6d6b70"}
                roughness={wet ? 0.25 : dark ? 0.42 : 0.85}
                {...ROAD_SHADER}
              />
            </mesh>
            <Built
              build={buildGround}
              dark={dark}
              roughness={wet ? 0.3 : dark ? 0.5 : 0.85}
              wear={TILE_WEAR}
            />
            <Built build={buildCity} dark={dark} wear={WALL_WEAR} />
            <group position={[0, -0.1, -38]}>
              <Built build={buildStation} dark={dark} wear={WALL_WEAR} />
              <Sign
                lines={[
                  { text: TOWN_NAME, size: 1.15 },
                  { text: "RAILWAY STATION", size: 1 },
                ]}
                size={[16.4, 4]}
                position={[0, 25.6, -0.66]}
                ink="#a3121c"
                paper="#f3e3bd"
                glow={signGlow}
              />
            </group>
            <group position={[0, -0.1, 62]} rotation={[0, Math.PI, 0]}>
              <Built build={buildTerminal} dark={dark} wear={WALL_WEAR} />
              <Sign
                lines={[
                  { text: TOWN_NAME, size: 1.1 },
                  { text: "CENTRAL", size: 1.2 },
                ]}
                size={[17.4, 4.8]}
                position={[0, 33.2, -7.66]}
                ink="#a3121c"
                paper="#f6f3ea"
                glow={signGlow}
              />
              <Built build={buildShops} dark={dark} wear={WALL_WEAR} />
              {SHOPS.map((s) => (
                <Sign
                  key={s.name}
                  lines={[{ text: s.name, size: 1 }]}
                  size={[10, 2]}
                  position={[s.x, 7.5, 1.83]}
                  ink="#fff6df"
                  paper={s.sign}
                  glow={signGlow}
                />
              ))}
            </group>
            <group position={BOARD_AT}>
              <Built build={buildBoard} dark={dark} wear={BOARD_WEAR} />
              {[0, Math.PI].map((r) => (
                <group key={r} rotation={[0, r, 0]}>
                  <Sign
                    lines={[
                      { text: TOWN_NAME, size: 0.7 },
                      ...twoLines(rule).map((text) => ({ text, size: 1.35 })),
                    ]}
                    size={[6.7, 4.2]}
                    position={[0, 9, 0.27]}
                    ink="#fff6df"
                    paper="#1f5b45"
                    glow={dark ? 0.4 : 0.04}
                  />
                </group>
              ))}
            </group>
            <FrostContext.Provider value={frozen}>
              {(
                [
                  // Between the station and the roundabout
                  [buildAuto, [-7.5, -0.5, -13], 0],
                  [buildWhiteCar, [6.5, -0.5, -14], 0],
                  [buildAuto, [-24, -0.5, -29], Math.PI],
                  // Between the roundabout and the terminal
                  [buildBus, [-14.5, -0.5, 45], 0],
                  [buildBus, [15.5, -0.5, 47], Math.PI],
                  [buildAuto, [7.5, -0.5, 25], Math.PI],
                  [buildBlueCar, [-8.5, -0.5, 27], 0],
                ] as [(kit: Kit) => void, Vec3, number][]
              ).map(([build, position, r], i) => (
                <Built
                  key={i}
                  build={build}
                  dark={dark}
                  roughness={0.45}
                  position={position}
                  rotation={[0, r, 0]}
                />
              ))}
            </FrostContext.Provider>
            {people ? (
              <FrostContext.Provider value={frozen}>
                <group position={[0, -0.1, 0]}>
                  <Townsfolk side={side} t={t} />
                </group>
                <Built build={buildCart} dark={dark} position={[7.4, -0.1, -33]} />
                {TRAFFIC[side].map(([build, start, z, speed], i) => (
                  <Built
                    key={`${side}-${i}`}
                    build={build}
                    dark={dark}
                    roughness={0.45}
                    position={[((((start + speed * t + 110) % 220) + 220) % 220) - 110, -0.5, z]}
                    rotation={[0, speed > 0 ? 0 : Math.PI, 0]}
                  />
                ))}
              </FrostContext.Provider>
            ) : null}
            {(
              [
                [0, 16.4, 4],
                [1, -17.5, 3.6],
                [2, -29, -31.5],
                [1, 24, -31.5],
                [0, 40, -32],
                [2, -42, -32],
                [0, -27, 54],
                [1, 27.5, 54],
                [2, 58, 54],
                [0, -58, 54],
              ] as Vec3[]
            ).map(([kind, tx, tz], i) => (
              <Built
                key={i}
                build={TREES[kind]}
                dark={dark}
                position={[tx, -0.1, tz]}
                rotation={[0, i * 1.3, 0]}
              />
            ))}
            {(
              [
                [-12.4, -31.5, 0],
                [12.6, -31.5, 2.4],
                [19.5, 1.5, 1],
                [-11.8, 55, 2.8],
                [11.8, 55, 0.4],
                [48, -31, 1.7],
                [-50, -31, 2.9],
              ] as Vec3[]
            ).map(([px, pz, r], i) => (
              <Built
                key={i}
                build={buildPalm}
                dark={dark}
                position={[px, -0.2, pz]}
                rotation={[0, r, 0]}
              />
            ))}
            {[-19.4, 9.5].map((lx) => (
              <Built
                key={lx}
                build={buildLamp}
                dark={dark}
                position={[lx, 0, lx > 0 ? 9.6 : 8.4]}
              />
            ))}
            {[-34, 34].flatMap((lx) =>
              [-30, 53].map((lz) => (
                <Built key={`${lx}${lz}`} build={buildLamp} dark={dark} position={[lx, -0.2, lz]} />
              )),
            )}
            {/* Warm light on the buildings, the road and the board */}
            {dark
              ? (
                  [
                    [-5, 8, -24, 420, 36],
                    [5, 8, -24, 420, 36],
                    [-13, 9, 46, 480, 38],
                    [13, 9, 46, 480, 38],
                    [0, 16, 8, 300, 34],
                    [BOARD_AT[0], 10, BOARD_AT[2] + 4.5, 45, 12],
                  ] as [number, number, number, number, number][]
                ).map(([lx, ly, lz, power, reach], i) => (
                  <pointLight
                    key={i}
                    position={[lx, ly, lz]}
                    color={lampColor}
                    intensity={power * lampPower}
                    distance={reach}
                    decay={2}
                  />
                ))
              : null}
          </group>
        </group>
      </LampContext.Provider>
      {/* Light that shows in the air */}
      {dark && !wet
        ? (
            [
              [-9, -17, 0.2],
              [3, -24, 0.16],
              [12, -19, 0.2],
            ] as Vec3[]
          ).map(([bx, bz, strength]) => (
            <Beam
              key={bx}
              position={[bx, -0.5, bz]}
              height={44}
              top={1.4}
              bottom={5.5}
              tilt={[0, 0, -0.28]}
              color={frozen ? "#9fd0ff" : "#8fa8ff"}
              strength={frozen ? strength * 5 : strength * 1.6}
            />
          ))
        : null}
      {wet ? null : (
        <Dust
          center={[0, 4.5, 2]}
          size={[13, 10, 9]}
          count={frozen ? 150 : 60}
          scale={frozen ? 1.35 : 1}
          still={frozen}
          color={dark ? "#cfe2ff" : "#fff3d8"}
        />
      )}
      {wet ? <Rain /> : null}
    </>
  );
};
