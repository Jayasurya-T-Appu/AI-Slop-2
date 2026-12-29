import { useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import {
  type BufferGeometry,
  Color,
  Euler,
  IcosahedronGeometry,
  InstancedMesh,
  type Material,
  Matrix4,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
} from "three";
import type { Vec3 } from "../components/Block";
import { type Lamp, lampLine, Lamps, lampSkin, Lantern } from "../components/lights";
import { ball, box, merge, type Parts, tube } from "../components/solid";
import type { Wear } from "../components/wear";
import {
  barrierParts,
  bellParts,
  egg,
  LOOKS,
  Neon,
  officer,
  path,
  place,
  type StallKind,
  stallBuilder,
  star,
  stick,
} from "./Kanakakkunnu";
import { Built, buildPalm, type Kit, LampContext, Sign, TREES } from "./Town";
import { Crowd, type Person } from "./Townsfolk";

/**
 * Veli Ground in Fort Kochi at Christmas 2026: a rain tree of 200 years, 80 feet high, covered in
 * strings of light. The tree stands at the origin. A path leads from the entrance (z = 96) to it,
 * between stalls. Behind the ground stand old houses with tiled roofs.
 */

export type VeliSpot = "gate" | "front" | "under" | "switch" | "food" | "cricket";
export type TreeTint = "gold" | "blue";

/** Where the characters stand. They look at +z, and the sight of the spot is behind them. */
export const VELI_SPOTS: Record<VeliSpot, Vec3> = {
  gate: [0, 0, 113],
  front: [0, 0, 72],
  under: [0, 0, 25],
  switch: [-17, 0, 21],
  food: [-40, 0, 72],
  cricket: [0, 0, 60],
};

/** Pass to <Stage>. `lit` is the light of the tree (0 to 1), `power` that of everything else. */
export const veliStage = (lit: number, power = 1, day = false, tint: TreeTint = "gold") => {
  if (day)
    return {
      background: "#8fd0f5",
      shadowArea: 46,
      haze: { color: "#c5e6f5", density: 0.0022 },
      bloom: { intensity: 0.3, threshold: 0.92, radius: 0.6 },
      exposure: 1.04,
      vignette: 0.25,
      lighting: {
        keyPosition: [-14, 24, 20] as Vec3,
        keyColor: "#ffe2ae",
        keyLight: 3.1,
        skyColor: "#bfe4ff",
        groundColor: "#9a8f5c",
        skyLight: 1.5,
        fillLight: 0.5,
        fillColor: "#ffe9c8",
        intensity: 0.25,
        shadowBlur: 3,
        sunSize: 0,
      },
    };
  const glow = 0.55 * power + 0.45 * lit;
  return {
    background: "#070b22",
    shadowArea: 30,
    haze: { color: "#141b4a", density: 0.0035 },
    bloom: { intensity: 0.7, threshold: 0.8, radius: 0.7 },
    exposure: 1.06,
    vignette: 0.42,
    lighting: {
      keyPosition: [-9, 17, 15] as Vec3,
      keyColor: "#b3c3ff",
      keyLight: 0.7 + glow * 0.75,
      skyColor: tint === "gold" ? "#6a6ad0" : "#4d78e8",
      groundColor: tint === "gold" ? "#6b4c2e" : "#2c3f7a",
      skyLight: 0.55 + glow * 0.75,
      fillLight: 0.1 + glow * 0.3,
      fillColor: tint === "gold" ? "#ffd28a" : "#9cc4ff",
      intensity: 0.1,
      shadowBlur: 3,
      sunSize: 0,
    },
  };
};

const range = (n: number) => new Array(n).fill(0).map((_, i) => i);
const r = (key: string) => random(`veli-${key}`);
const WARM = "#ffc766";
const FIELD_WEAR: Wear = { stains: 0.45, cracks: 0.1 };
const WALL_WEAR: Wear = { stains: 0.35, ground: 0.3 };
/** Half of the width of the path to the tree */
const HALF = 9;

// ---------------------------------------------------------------- the tree

const [WIDE, TOP, RIM] = [45, 46, 11];
/** Point on the roof of leaves. `a` is the direction, `d` 0 at the top to 1 at the rim. */
const roof = (a: number, d: number, shell = 1): Vec3 => {
  const lobes = 1 + 0.05 * Math.sin(a * 5 + 1) + 0.035 * Math.sin(a * 9 + 2.4);
  const out = d * WIDE * lobes * (0.35 + 0.65 * shell);
  const swell = 1 + 0.05 * Math.sin(a * 6 + d * 9);
  const y = RIM + (TOP - RIM) * Math.sqrt(Math.max(0, 1 - d ** 2.1)) * shell * swell;
  return [Math.cos(a) * out, y - d ** 6 * 3.5, Math.sin(a) * out];
};

const BARK = "#6a4b38";
const LIMBS = range(12).map((i) => {
  const a = (i / 12) * Math.PI * 2 + (r(`la${i}`) - 0.5) * 0.35;
  const end = roof(a, i % 2 ? 0.86 : 0.55, 0.9);
  const at = (k: number, lift: number): Vec3 => [
    end[0] * k + Math.sin(i * 7 + k * 5) * 0.9,
    8 + (end[1] - 8) * lift,
    end[2] * k + Math.cos(i * 5 + k * 6) * 0.9,
  ];
  return [[0, 7, 0] as Vec3, at(0.22, 0.24), at(0.5, 0.55), at(0.76, 0.82), end];
});
const trunkParts = (): Parts => [
  tube([2.7, 3.7, 9], BARK, [0, 4.3, 0], undefined, 18),
  ball(3, BARK, [0, 8.4, 0]),
  // Roots
  ...range(9).flatMap((i) => {
    const a = (i / 9) * Math.PI * 2 + r(`ro${i}`) * 0.4;
    const far = 5.4 + r(`rl${i}`) * 2;
    return path(
      [
        [Math.cos(a) * 2.4, 3.2, Math.sin(a) * 2.4],
        [Math.cos(a) * 3.9, 0.9, Math.sin(a) * 3.9],
        [Math.cos(a) * far, 0, Math.sin(a) * far],
      ],
      1.15,
      0.35,
      i % 2 ? BARK : "#5e4231",
    );
  }),
  ...LIMBS.flatMap((points, i) => [
    ...path(points, 1.55, 0.35, i % 2 ? BARK : "#5e4231"),
    // Smaller branches
    ...[2, 3].flatMap((k) =>
      [-1, 1].flatMap((s) => {
        const [x, y, z] = points[k];
        const a = Math.atan2(z, x) + s * (0.3 + r(`tw${i}${k}`) * 0.2);
        const d = Math.min(0.92, Math.hypot(x, z) / WIDE + 0.24);
        return stick([x, y, z], roof(a, d, 0.9), 0.55 - k * 0.08, 0.14, BARK, 8);
      }),
    ),
  ]),
];
const LEAVES = ["#2f7a3c", "#3b8b46", "#27693a", "#4a9a4c"];
const LEAF_COUNT = 2300;
const leafParts = (): Parts =>
  range(LEAF_COUNT).map((i) => {
    // Even spread over the dome, in two layers
    const d = Math.sqrt((i + 0.5) / LEAF_COUNT);
    const a = i * 2.39996;
    const inner = i % 3 === 0;
    const [x, y, z] = roof(a, d, inner ? 0.88 : 0.95 + r(`lf${i}`) * 0.08);
    const s = 1.9 + r(`ls${i}`) * 1.5;
    return box(
      [s * 1.2, s * 0.7, s * 1.2],
      LEAVES[Math.floor(r(`lc${i}`) * LEAVES.length)],
      [x, y, z],
      [Math.sin(a) * d * 0.7, r(`lt${i}`) * 3, -Math.cos(a) * d * 0.7],
      0.4,
    );
  });

const TINTS: Record<TreeTint, { lamps: string[]; leaves: string; light: string }> = {
  gold: {
    lamps: ["#ffe04a", "#e6f250", "#ffc63a", "#fff0a0"],
    leaves: "#c9a51c",
    light: "#ffd77a",
  },
  blue: {
    lamps: ["#3f8bff", "#5fbaff", "#2f6bff", "#cfe6ff"],
    leaves: "#1c56c9",
    light: "#8fc0ff",
  },
};
/** 34,000 lamps on the leaves, and strings around trunk and branches */
const treeLamps = (tint: TreeTint, leaves: Parts): Lamp[] => {
  const colors = TINTS[tint].lamps;
  const strings = [
    ...lampSkin(leaves, 12000, colors, "veli-leaves"),
    // The outside: strings that run down over the leaves
    ...range(1700).flatMap((i) => {
      const [start, a] = [r(`sd${i}`) ** 0.3 * 0.97, r(`sa${i}`) * Math.PI * 2];
      const bend = (r(`sb${i}`) - 0.5) * 0.35;
      return range(13).map((k): Lamp => {
        const [x, y, z] = roof(a + (bend * k) / 13, start + k * 0.009, 1.055);
        return [
          [x, y + (r(`sy${i}${k}`) - 0.5) * 0.9, z],
          colors[(i + (k % 5 ? 0 : 1)) % colors.length],
        ];
      });
    }),
  ];
  const trunk = range(420).map((i): Lamp => {
    const y = 0.8 + (i / 420) * 8;
    const w = 3.75 - y * 0.11;
    return [[Math.cos(i * 0.21) * w, y, Math.sin(i * 0.21) * w], colors[i % 4]];
  });
  const limbs = LIMBS.flatMap((points, n) =>
    range(4).flatMap((k) => {
      const w = 1.65 - k * 0.32;
      return lampLine(points[k], points[k + 1], 44, colors[n % 4]).map(
        ([[x, y, z], c], i): Lamp => [
          [x + Math.cos(i * 0.9) * w, y + Math.sin(i * 0.9) * w, z + Math.sin(i * 0.9) * w * 0.6],
          c,
        ],
      );
    }),
  );
  return [...strings, ...trunk, ...limbs];
};

/** Many copies of one shape, each with its own place, turn, size and color */
type Copy = { at: Vec3; turn?: Vec3; size?: number; color?: string };
const copies = (geometry: BufferGeometry, material: Material, list: Copy[]) => {
  const mesh = new InstancedMesh(geometry, material, list.length);
  mesh.frustumCulled = false;
  const m = new Matrix4();
  list.forEach(({ at, turn = [0, 0, 0], size = 1, color = "#ffffff" }, i) => {
    const q = new Quaternion().setFromEuler(new Euler(...turn));
    mesh.setMatrixAt(i, m.compose(new Vector3(...at), q, new Vector3(size, size, size)));
    mesh.setColorAt(i, new Color(color));
  });
  return mesh;
};

const BANDS = 14;
/** 0 to 1: how much of the light has reached this part. It runs from the trunk to the tips. */
const reached = (lit: number, part: number) => Math.min(1, Math.max(0, (lit * 1.25 - part) / 0.25));

const Tree = ({
  lit,
  tint,
  t,
  bare,
  power,
}: {
  lit: number;
  power: number;
  tint: TreeTint;
  t: number;
  /** Without stars, bells and balls */
  bare: boolean;
}) => {
  const parts = useMemo(() => {
    const far = ([x, y, z]: Vec3) => Math.hypot(x, y - 6, z);
    const leaves = leafParts();
    const lamps = treeLamps(tint, leaves)
      .map((lamp) => ({ lamp, d: far(lamp[0]) }))
      .sort((a, b) => a.d - b.d)
      .map(({ lamp }) => lamp);
    const bulb = new IcosahedronGeometry(0.15, 1);
    const per = Math.ceil(lamps.length / BANDS);
    const bands = range(BANDS * 2).map((g) =>
      copies(
        bulb,
        new MeshBasicMaterial({ toneMapped: false }),
        lamps
          .slice(Math.floor(g / 2) * per, (Math.floor(g / 2) + 1) * per)
          .filter((_, i) => i % 2 === g % 2)
          .map(([at, color]) => ({ at, color })),
      ),
    );
    const starShape = merge([
      ...star([0, 0, 0], 1),
      ...egg([0.42, 0.42, 0.3], "#ffffff", [0, 0, 0]),
    ]);
    // 170 paper stars: most are red
    const stars = copies(
      starShape,
      new MeshBasicMaterial({ toneMapped: false }),
      range(170).map((i) => {
        const [a, d] = [i * 2.39996 + 0.4, Math.sqrt((i + 0.5) / 170) * 0.97];
        const at = roof(a, d, i % 4 === 0 ? 0.72 : 1.1);
        return {
          at,
          turn: [0, Math.PI / 2 - a, (r(`st${i}`) - 0.5) * 0.4] as Vec3,
          size: 1.15 + r(`ss${i}`) * 0.55,
          color: i % 7 === 0 ? "#ffffff" : i % 5 === 0 ? "#ff7a2a" : "#ff2a35",
        };
      }),
    );
    return { bands, stars, wood: merge(trunkParts()), leaves: merge(leaves) };
  }, [tint]);
  const hanging = useMemo(() => {
    const spots = (n: number, seed: string, low: number, high: number) =>
      range(n).map((i): Vec3 => {
        const a = r(`${seed}a${i}`) * Math.PI * 2;
        const d = 8 + Math.sqrt(r(`${seed}d${i}`)) * (WIDE * 0.86 - 8);
        return [Math.cos(a) * d, low + r(`${seed}y${i}`) * (high - low), Math.sin(a) * d];
      });
    const [bells, balls] = [spots(150, "be", 10.4, 15), spots(110, "bo", 10.8, 18)];
    const threads = [...bells, ...balls].map(([x, y, z]) => {
      const long = Math.max(1, roof(Math.atan2(z, x), Math.hypot(x, z) / WIDE, 0.9)[1] - y);
      return box([0.04, long, 0.04], "#3d3528", [x, y + long / 2, z], undefined, 0);
    });
    return {
      bells: copies(
        merge(bellParts()),
        new MeshStandardMaterial({ vertexColors: true, color: "#e08a5a", roughness: 0.6 }),
        bells.map((at, i) => ({ at, size: 0.42, turn: [0, i, 0] as Vec3 })),
      ),
      ballsAt: balls,
      ball: merge(
        // Mirror ball: rings of small faces
        [
          ball(0.72, "#8a90b0", [0, 0, 0]),
          ...range(7).flatMap((k) => {
            const up = (k / 6 - 0.5) * 2.5;
            const w = Math.cos(up) * 0.72;
            return range(12).map((i) => {
              const a = (i / 12) * Math.PI * 2;
              return box(
                [0.28, 0.17, 0.08],
                ["#ffffff", "#ff7ad0", "#5fe0ff", "#ffe25a"][(i + k) % 4],
                [Math.sin(a) * w, Math.sin(up) * 0.72, Math.cos(a) * w],
                [-up, a, 0],
                0,
              );
            });
          }),
        ],
      ),
      threads: merge(threads),
    };
  }, []);
  parts.bands.forEach((mesh, g) => {
    const on = reached(lit, Math.floor(g / 2) / BANDS);
    mesh.visible = on > 0;
    (mesh.material as MeshBasicMaterial).color.setScalar(
      1.45 * on * (0.86 + 0.24 * Math.sin(t * 2.4 + g * 2.1)),
    );
  });
  const starLight = reached(lit, 0.7);
  (parts.stars.material as MeshBasicMaterial).color.setScalar(
    0.09 + 0.26 * power + 0.86 * starLight,
  );
  const colors = TINTS[tint];
  return (
    <>
      <mesh geometry={parts.wood} castShadow receiveShadow>
        <meshStandardMaterial
          vertexColors
          roughness={0.9}
          emissive={colors.leaves}
          emissiveIntensity={0.03 * reached(lit, 0)}
        />
      </mesh>
      <mesh geometry={parts.leaves} receiveShadow>
        <meshStandardMaterial
          vertexColors
          color={lit > 0 ? "#8c8c8c" : "#ffffff"}
          roughness={0.85}
          emissive={colors.leaves}
          emissiveIntensity={0.05 * reached(lit, 0.5)}
        />
      </mesh>
      {parts.bands.map((mesh, i) => (
        <primitive key={i} object={mesh} />
      ))}
      {bare ? null : (
        <>
          <primitive object={parts.stars} />
          <primitive object={hanging.bells} />
          <mesh geometry={hanging.threads}>
            <meshStandardMaterial vertexColors />
          </mesh>
          {hanging.ballsAt.map((at, i) => (
            <mesh key={i} geometry={hanging.ball} position={at} rotation={[0, t * 1.1 + i, 0]}>
              <meshStandardMaterial
                vertexColors
                metalness={0.2}
                roughness={0.25}
                emissive="#ffffff"
                emissiveIntensity={0.05 * starLight}
              />
            </mesh>
          ))}
        </>
      )}
      {lit > 0 ? (
        <>
          {(
            [
              [0, 7, 56, 620, 46],
              [0, 5, 17, 190, 40],
              [-24, 10, 26, 420, 44],
              [24, 10, 26, 420, 44],
            ] as const
          ).map(([x, y, z, power, far]) => (
            <pointLight
              key={`${x}${z}`}
              position={[x, y, z]}
              color={colors.light}
              intensity={power * reached(lit, 0.3)}
              distance={far}
            />
          ))}
        </>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------- the ground and Fort Kochi

const buildGround = (kit: Kit) =>
  kit.add(
    box([460, 4, 420], "#4d6138", [0, -2.05, 0], undefined, 0),
    // Bare earth where everybody walks
    tube([44, 46, 0.1], "#8a7452", [0, 0, 0], undefined, 48),
    box([64, 0.1, 74], "#8a7452", [0, 0.005, 66], undefined, 0),
    box([112, 0.08, 34], "#83704f", [0, 0.01, 66], undefined, 0),
    // Path, and the road in front of the ground
    box([HALF * 2, 0.08, 70], "#a08a66", [0, 0.05, 64], undefined, 0),
    box([460, 0.12, 22], "#3f3f4a", [0, 0.02, 122], undefined, 0),
    ...range(30).map((i) =>
      box([5, 0.03, 0.4], "#d9d6c8", [-145 + i * 10, 0.1, 122], undefined, 0),
    ),
    ...range(90).map((i) => {
      const [x, z] = [(r(`gx${i}`) - 0.5) * 190, (r(`gz${i}`) - 0.5) * 190];
      return Math.abs(x) < 34 && z > -30
        ? box([0.5, 0.08, 0.5], "#75613f", [x, 0.07, z], [0, i, 0], 0)
        : box([1.2, 0.5, 1.2], "#5c7a40", [x, 0.1, z], [0, i, 0], 0.1);
    }),
    // Low wall with an opening for the entrance
    ...[-1, 1].flatMap((s) => [
      box([90, 2.2, 0.9], "#e9dcc0", [s * 58, 1.1, 104], undefined, 0),
      box([90, 0.35, 1.3], "#b5553a", [s * 58, 2.3, 104], undefined, 0.06),
    ]),
  );

/** Old houses of Fort Kochi: colored walls, tall shutters, tiled roofs */
const house = (kit: Kit, i: number, [x, , z]: Vec3, turn: number) => {
  const [w, d] = [15 + r(`hw${i}`) * 6, 10];
  const floors = r(`hf${i}`) > 0.35 ? 2 : 1;
  const h = floors * 6.2;
  const wall = ["#f3e3bd", "#f7f1e2", "#e8b25a", "#cfdcd2", "#e6a58a"][i % 5];
  const wood = ["#2f6b5a", "#7a3f2a", "#2f557a"][i % 3];
  const put = (parts: Parts) => place(parts, [x, 0, z], [0, turn, 0]);
  const tiles = place(
    [tube([3.4, 8.6, 4.6], "#a8492f", [0, 0, 0], [0, Math.PI / 4, 0], 4)],
    [0, h + 2.3, 0],
    undefined,
    [w / 11, 1, d / 11],
  );
  kit.add(
    ...put([
      box([w, h, d], wall, [0, h / 2, 0], undefined, 0),
      box([w + 0.6, 0.5, d + 0.6], "#fffaf0", [0, h, 0], undefined, 0),
      ...(floors > 1 ? [box([w + 0.3, 0.3, d + 0.3], "#fffaf0", [0, 6.2, 0], undefined, 0)] : []),
      ...tiles,
      box([2.4, 4.4, 0.4], wood, [0, 2.2, d / 2], undefined, 0),
    ]),
  );
  for (const f of range(floors))
    for (const k of [-1, 1])
      for (const side of [0.3, 0.68]) {
        const wx = k * side * (w / 2);
        const wy = 3.3 + f * 6.2;
        kit.glass(
          (c) => put([box([1.5, 2.8, 0.2], c, [wx, wy, d / 2 + 0.05], undefined, 0)])[0],
          "#4a5a66",
          r(`hl${i}${f}${k}${side}`) > 0.35,
        );
        kit.add(
          ...put(
            [-1, 1].map((s) =>
              box([0.75, 3, 0.2], wood, [wx + s * 1.15, wy, d / 2 + 0.14], undefined, 0),
            ),
          ),
        );
      }
};
/** White church front with a stepped gable, as the Portuguese built them */
const buildChurch = (kit: Kit) => {
  kit.add(
    box([17, 13, 26], "#efe6d2", [0, 6.5, -13], undefined, 0),
    ...range(5).map((i) => box([17 - i * 3, 2, 1.6], "#fffaf0", [0, 14 + i * 1.9, 0])),
    ...[-1, 1].flatMap((s) => [
      box([2.4, 17, 2.4], "#fffaf0", [s * 8.8, 8.5, 0.2], undefined, 0.1),
      tube([0.05, 1.5, 3.4], "#fffaf0", [s * 8.8, 18.7, 0.2], undefined, 12),
    ]),
    box([0.4, 3.2, 0.4], "#fffaf0", [0, 25, 0]),
    box([1.8, 0.4, 0.4], "#fffaf0", [0, 25.4, 0]),
    box([3.4, 6, 0.6], "#7a4a2c", [0, 3, 0.7]),
  );
  for (const x of [-5, 0, 5])
    kit.glass((c) => box([1.8, 3.6, 0.3], c, [x, 10, 0.75], undefined, 0.1), "#51606e");
};
const buildHouses = (kit: Kit) => {
  range(13).forEach((i) => house(kit, i, [-126 + i * 21, 0, -92 - r(`hz${i}`) * 6], 0));
  range(6).forEach((i) => house(kit, i + 20, [-102, 0, -62 + i * 25], Math.PI / 2));
  range(6).forEach((i) => house(kit, i + 30, [102, 0, -62 + i * 25], -Math.PI / 2));
};

/** Entrance to the ground, seen from the road */
const buildGate = (kit: Kit) => {
  for (const s of [-1, 1])
    kit.add(
      box([2.4, 13, 2.4], "#c9353a", [s * 10.6, 6.5, 0]),
      ...range(6).map((i) => box([2.5, 0.9, 2.5], "#fff6e6", [s * 10.6, 1.4 + i * 2.1, 0])),
      box([3, 0.6, 3], "#ffc93c", [s * 10.6, 13.2, 0]),
    );
  kit.add(
    box([23.6, 4.2, 1.2], "#173a7a", [0, 12.4, 0], undefined, 0.25),
    box([24.2, 0.45, 1.5], "#ffc93c", [0, 14.6, 0]),
    box([24.2, 0.45, 1.5], "#ffc93c", [0, 10.2, 0]),
  );
};

/** The board with the plugs for the whole tree */
const buildSwitch = (kit: Kit) => {
  kit.add(
    ...[-1, 1].map((s) => box([0.3, 5.6, 0.3], "#7d8597", [s * 1.5, 2.8, -0.2])),
    box([4, 3.2, 0.7], "#f2c21c", [0, 4, 0], undefined, 0.15),
    box([3.4, 1.3, 0.2], "#f4f1e8", [0, 3.4, 0.4], undefined, 0.08),
    // Sockets: the left one feeds the tree
    ...[-0.95, 0, 0.95].flatMap((x) => [
      box([0.8, 0.95, 0.12], "#ffffff", [x, 3.4, 0.5], undefined, 0.05),
      ...[
        [0, 0.2],
        [-0.17, -0.15],
        [0.17, -0.15],
      ].map(([a, b]) =>
        tube([0.07, 0.07, 0.05], "#2b2b33", [x + a, 3.4 + b, 0.57], [1.57, 0, 0], 8),
      ),
    ]),
    // Thick cable to the trunk
    ...path(
      [
        [-1.9, 3, 0],
        [-2.8, 0.6, -0.4],
        [-1.5, 0.12, -5],
        [6, 0.12, -11],
        [15, 0.2, -18],
      ],
      0.16,
      0.16,
      "#22222a",
    ),
  );
  for (const x of [-1.2, 0, 1.2])
    kit.glass((c) => ball(0.17, c, [x, 5.2, 0.38]), "#8a2020", true, x ? "#4dff7a" : "#ff4d4d");
};

/** Appu's work: his charger sits in the socket, and the big plug of the tree lies on the ground */
const buildCharger = (kit: Kit) =>
  kit.add(
    box([0.62, 0.74, 0.5], "#ffffff", [-0.95, 3.42, 0.8], undefined, 0.12),
    ...path(
      [
        [-0.95, 3.1, 1],
        [-1.25, 2.2, 1.5],
        [-2.3, 1.9, 1.9],
        [-3.6, 2.5, 2],
      ],
      0.05,
      0.05,
      "#ffffff",
    ),
    tube([0.42, 0.3, 0.8], "#d8262e", [-0.4, 0.45, 2], [Math.PI / 2, 0, 0.5], 18),
    ...[-0.16, 0, 0.16].map((x) =>
      tube([0.06, 0.06, 0.5], "#ffd76a", [-0.68 + x, 0.45, 2.5], [Math.PI / 2, 0, 0.5], 8),
    ),
    ...path(
      [
        [-0.2, 0.42, 1.65],
        [0.6, 0.15, 0.7],
        [-0.6, 0.12, -1.6],
        [-1.5, 0.12, -5],
      ],
      0.13,
      0.13,
      "#22222a",
    ),
  );

/** Three stumps and a pitch: the boys who began it all played cricket here */
const buildPitch = (kit: Kit) =>
  kit.add(
    box([6, 0.06, 34], "#c2a26a", [0, 0.12, 52], undefined, 0),
    ...[-0.5, 0, 0.5].map((x) => tube([0.09, 0.11, 2.1], "#f2d9a0", [x, 1.05, 48], undefined, 10)),
    box([1.2, 0.1, 0.14], "#f2d9a0", [0, 2.15, 48], undefined, 0),
    ball(0.24, "#d8262e", [2.2, 0.35, 53]),
  );

// ---------------------------------------------------------------- stalls, people and police

const STALLS: { kind: StallKind; name: string; color: string; at: Vec3; turn: number }[] = [
  // Along the path
  ...(
    [
      ["appam", "THATTUKADA", "#e2392f", -1, 88],
      ["appam", "ICE CREAM", "#3fa9c9", 1, 88],
      ["fish", "BAJJI", "#e08a1f", -1, 79],
      ["craft", "STARS", "#8f5bd6", 1, 79],
      ["appam", "BUN MASKA", "#c93f9a", -1, 70],
      ["biryani", "BIRYANI", "#2f9a55", 1, 70],
      ["craft", "TOYS", "#1f7fd6", -1, 61],
      ["fish", "FISH FRY", "#e2392f", 1, 61],
    ] as [StallKind, string, string, number, number][]
  ).map(([kind, name, color, s, z]) => ({
    kind,
    name,
    color,
    at: [s * 21, 0, z] as Vec3,
    turn: -s * (Math.PI / 2),
  })),
  // Food corner: they look at +z
  ...(
    [
      ["fish", "BAJJI", "#e2392f", -49],
      ["appam", "BUN MASKA", "#1f7fd6", -41.5],
      ["biryani", "THATTUKADA", "#2f9a55", -34],
    ] as [StallKind, string, string, number][]
  ).map(([kind, name, color, x]) => ({
    kind,
    name,
    color,
    at: [x, 0, 61 + Math.abs(x + 41.5) * 0.12] as Vec3,
    turn: (x + 41.5) * -0.025,
  })),
  ...(
    [
      ["craft", "BALLOONS", "#e08a1f", 34],
      ["appam", "TEA", "#c93f9a", 41.5],
      ["craft", "GIFTS", "#2f9a55", 49],
    ] as [StallKind, string, string, number][]
  ).map(([kind, name, color, x]) => ({
    kind,
    name,
    color,
    at: [x, 0, 61] as Vec3,
    turn: 0,
  })),
];
const BUILDS = STALLS.map(({ kind, color }) => stallBuilder(kind, color));

/** Fence around the trunk */
const FENCE = 13.5;
const barriers = (): Parts => [
  ...range(16).flatMap((i) => {
    const a = ((i + 0.5) / 16) * Math.PI * 2;
    return place(barrierParts(4.9), [Math.sin(a) * FENCE, 0, Math.cos(a) * FENCE], [0, a, 0]);
  }),
  // Between the two streams of people
  ...[56, 46].flatMap((z) => place(barrierParts(5), [0, 0, z], [0, Math.PI / 2, 0])),
  // At the entrance
  ...[-1, 1].flatMap((s) => place(barrierParts(4.4), [s * 6.6, 0, 100], [0, s * 0.25, 0])),
];
const POLICE = [
  officer(-4, 98.6, 0.15),
  officer(4, 98.6, -0.15),
  ...[86, 74, 46.4, 38].map((z, i) => officer(i % 2 ? 0.2 : -0.2, z, i % 2 ? 0.3 : -0.2)),
  ...range(6).map((i) => {
    const a = (i / 6) * Math.PI * 2 + 0.38;
    return officer(Math.sin(a) * 11.4, Math.cos(a) * 11.4, a);
  }),
  officer(-31, 69, 0.6),
  officer(31, 70, -0.6),
  officer(-14, 112, 0.5),
  officer(15, 113, -0.5),
];

/** Hundreds of people: most of them look at the tree, others talk, walk, buy food or film */
const THRONG = (() => {
  const people: (Person & { lane?: [number, number] })[] = [...POLICE];
  const taken = POLICE.map(({ x, z }) => ({ x, z }));
  const add = (
    seed: string,
    x: number,
    z: number,
    more: Partial<Person & { lane: [number, number] }>,
    gap = 2,
  ) => {
    if (taken.some((p) => Math.hypot(p.x - x, p.z - z) < gap)) return;
    taken.push({ x, z });
    people.push({
      ...LOOKS[Math.floor(r(`${seed}look`) * LOOKS.length)],
      x,
      z,
      chat: r(`${seed}chat`) > 0.5,
      size: r(`${seed}small`) > 0.8 ? 0.7 : 0.92 + r(`${seed}size`) * 0.18,
      ...more,
    });
  };
  STALLS.forEach(({ at: [x, , z], turn }, n) => {
    const spot = (side: number, front: number) =>
      [
        x + Math.cos(turn) * side + Math.sin(turn) * front,
        z - Math.sin(turn) * side + Math.cos(turn) * front,
      ] as const;
    add(`seller${n}`, ...spot(0.4, -0.7), { turn, chat: true, size: 1 });
    range(5).forEach((i) =>
      add(
        `buyer${n}-${i}`,
        ...spot(-2.8 + i * 1.5, 3.6 + r(`bf${n}${i}`) * 1.6),
        { turn: turn + Math.PI + (r(`bt${n}${i}`) - 0.5) * 0.9 },
        1.6,
      ),
    );
  });
  const free = (x: number, z: number) =>
    Math.hypot(x, z) > FENCE + 1.6 &&
    STALLS.every(({ at }) => Math.hypot(at[0] - x, at[2] - z) > 4.4) &&
    !(Math.abs(z - 104) < 2.4 && Math.abs(x) > 9);
  // Two streams on the path, one in each direction
  range(150).forEach((i) => {
    const out = i % 2 ? 1 : -1;
    const [x, z] = [out * (1.5 + r(`lx${i}`) * 3), 30 + r(`lz${i}`) * 84];
    if (free(x, z)) add(`lane${i}`, x, z, { stroll: out * 1.25, lane: [17, 116] }, 2.2);
  });
  const fill = (seed: string, tries: number, [x0, x1]: number[], [z0, z1]: number[]) =>
    range(tries).forEach((i) => {
      const k = (n: string) => r(`${seed}${n}${i}`);
      const [x, z] = [x0 + k("x") * (x1 - x0), z0 + k("z") * (z1 - z0)];
      if (!free(x, z) || Math.abs(x) < 5.4) return;
      const watching = k("w") > 0.3;
      add(`${seed}${i}`, x, z, {
        turn: watching ? Math.atan2(-x, -z) + (k("t") - 0.5) * 0.6 : k("t") * Math.PI * 2,
        film: watching && k("f") > 0.55,
      });
    });
  fill("left", 420, [-17.5, -5.4], [16, 98]);
  fill("right", 420, [5.4, 17.5], [16, 98]);
  fill("tree", 700, [-42, 42], [-34, 52]);
  fill("sides", 260, [-54, 54], [52, 84]);
  fill("road", 170, [-30, 30], [106, 118]);
  return people;
})();
/** Place that stays empty: the characters, and the way from them to the camera */
const clear = (spot: VeliSpot | undefined) => {
  if (!spot) return THRONG;
  const [sx, , sz] = VELI_SPOTS[spot];
  return THRONG.filter(({ x, z, stroll }) => {
    // Walkers would come between the camera and the characters
    if (stroll) return false;
    const [dx, dz] = [Math.abs(x - sx), z - sz];
    return !(dz > -7 && dz < 27 && dx < 4.8 + Math.max(0, dz) * 0.16);
  });
};
const KIDS: Person[] = [
  [-6, 47, 0.6],
  [6.4, 50, -0.8],
  [-9, 38, 0.3],
  [9, 40, -0.4],
  [-3.4, 34, 0.1],
].map(([x, z, turn], i) => ({
  ...LOOKS[(i * 9 + 2) % LOOKS.length],
  kind: "tee",
  hat: false,
  x,
  z,
  turn,
  size: 0.78,
  chat: true,
}));

const BALLOONS = ["#ff4d6a", "#ffc93c", "#4fc3ff", "#7ae07a", "#c07aff"];
const balloonParts = (): Parts =>
  (
    [
      [-13, 90],
      [13.5, 76],
      [-14, 56],
      [15, 44],
      [-30, 40],
      [32, 36],
      [-52, 74],
      [47, 74],
      [18, 112],
      [-19, 113],
    ] as const
  ).flatMap(([x, z], n) =>
    range(9).flatMap((i) => {
      const [a, d] = [i * 2.4, Math.sqrt(i) * 0.62];
      const at: Vec3 = [x + Math.cos(a) * d, 8.6 - i * 0.14 + r(`bl${n}${i}`), z + Math.sin(a) * d];
      return [
        ...egg([0.62, 0.75, 0.62], BALLOONS[(i + n) % BALLOONS.length], at),
        ...stick([x, 3, z], [at[0], at[1] - 0.7, at[2]], 0.025, 0.025, "#dfe4ff", 4),
      ];
    }),
  );

const POLES = [98, 86, 74, 62, 50];
const poleParts = (): Parts =>
  POLES.flatMap((z) =>
    [-1, 1].map((s) => tube([0.1, 0.16, 11.4], "#59608a", [s * 15.5, 5.7, z], undefined, 10)),
  );
const TREE_SPOTS: Vec3[] = [
  [-76, 0, 38],
  [-80, 0, 4],
  [-70, 0, -46],
  [-34, 0, -72],
  [18, 0, -74],
  [78, 0, 22],
  [76, 0, -20],
  [-78, 0, 88],
  [80, 0, 84],
];

export const VeliGround = ({
  spot = "front",
  lit = 1,
  power = 1,
  tint = "gold",
  day = false,
  people = true,
  everybody = false,
}: {
  spot?: VeliSpot;
  /** Light of the tree: 0 dark to 1. In between it spreads from the trunk to the tips. */
  lit?: number;
  /** Light of stalls and strings: 0 is a power cut */
  power?: number;
  tint?: TreeTint;
  /** Long ago, by day: only the tree and boys who play cricket */
  day?: boolean;
  people?: boolean;
  /** Leaves no space for the characters: for a view from above */
  everybody?: boolean;
}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const things = useMemo(
    () => ({
      barriers: merge(barriers()),
      balloons: merge(balloonParts()),
      poles: merge(poleParts()),
      sky: range(260).map((i): Lamp => {
        const a = r(`ka${i}`) * Math.PI * 2;
        return [[Math.cos(a) * 330, 46 + r(`kh${i}`) * 190, Math.sin(a) * 330], "#cfd8ff"];
      }),
      strings: [
        // Along both sides of the path, so that nothing hangs in front of the tree
        ...POLES.slice(1).flatMap((z, i) =>
          [-1, 1].flatMap((s) => [
            ...lampLine([s * 15.5, 11.2, POLES[i]], [s * 15.5, 11.2, z], 26, WARM, 1.4),
            ...lampLine([s * 15.5, 9.8, POLES[i]], [s * 15.5, 9.8, z], 26, "#ff8fb0", 1.2),
          ]),
        ),
        ...[-1, 1].flatMap((s) => [
          ...lampLine([s * 14, 2.7, 104], [s * 100, 2.7, 104], 170, WARM),
          ...lampLine([s * 16, 7.6, 91], [s * 16, 7.6, 57], 90, "#8fd0ff", 0.4),
          ...lampLine([s * 9.4, 11.65, 97.7], [0, 11.65, 97.7], 26, "#ffe28a"),
          ...lampLine([s * 9.4, 7.7, 97.7], [0, 7.7, 97.7], 26, "#ffe28a"),
        ]),
      ],
    }),
    [],
  );
  const crowd = useMemo(() => clear(everybody ? undefined : spot), [spot, everybody]);
  const phones = useMemo(
    () =>
      crowd
        .filter((p) => p.film)
        .map(({ x, z, turn = 0, size = 1 }): Lamp => [
          [x + Math.sin(turn) * 1.2, 4.3 * size, z + Math.cos(turn) * 1.2],
          "#cfe2ff",
        ]),
    [crowd],
  );
  const [sx, sy, sz] = VELI_SPOTS[spot];
  const shine = 0.05 + 0.95 * power;
  return (
    <LampContext.Provider value={shine}>
      <group position={[-sx, -sy, -sz]}>
        <Built build={buildGround} dark={!day} roughness={0.95} wear={FIELD_WEAR} />
        <Built build={buildHouses} dark={!day} wear={WALL_WEAR} />
        <Built build={buildChurch} dark={!day} position={[62, 0, -66]} rotation={[0, -0.5, 0]} />
        {TREE_SPOTS.map((at, i) => (
          <Built
            key={i}
            build={TREES[i % 3]}
            dark={!day}
            position={at}
            rotation={[0, i * 1.3, 0]}
          />
        ))}
        {(
          [
            [-62, -58, 0.5],
            [44, -76, 2.2],
            [-84, 60, 1.1],
            [86, 52, 2.9],
          ] as const
        ).map(([x, z, turn]) => (
          <Built
            key={x}
            build={buildPalm}
            dark={!day}
            position={[x, 0, z]}
            rotation={[0, turn, 0]}
          />
        ))}
        <Tree power={power} lit={day ? 0 : lit} tint={tint} t={t} bare={day} />
        {day ? (
          <>
            <Built build={buildPitch} dark={false} />
            {people ? <Crowd people={KIDS} t={t} /> : null}
          </>
        ) : (
          <>
            <Lamps lamps={things.sky} size={0.42} power={0.9} />
            <Lantern geometry={things.barriers} glow={0.05 + 0.1 * power} />
            <Lantern geometry={things.balloons} glow={0.08 + 0.4 * power} />
            <mesh geometry={things.poles}>
              <meshStandardMaterial vertexColors />
            </mesh>
            {power > 0 ? <Lamps lamps={things.strings} size={0.1} power={1.5 * power} /> : null}
            <Lamps lamps={phones} size={0.12} power={1.3} />
            <group position={[0, 0, 97]} scale={0.78}>
              <Built build={buildGate} dark roughness={0.7} />
              <Neon
                text="VELI GROUND"
                size={[20, 3]}
                position={[0, 12.4, 0.7]}
                color="#ffd23f"
                font="900 {}px 'Segoe UI', Arial, sans-serif"
              />
            </group>
            {STALLS.map(({ name, at, turn }, i) => (
              <group key={i} position={at} rotation={[0, turn, 0]}>
                <Built build={BUILDS[i]} dark roughness={0.7} />
                <Sign
                  lines={[{ text: name, size: 1 }]}
                  size={[5, 1]}
                  position={[0, 7.95, 1.1]}
                  ink="#5a2310"
                  paper="#ffe9b0"
                  glow={0.55 * power}
                />
              </group>
            ))}
            <group position={[-13.6, 0, 19.6]} rotation={[0, -0.3, 0]}>
              <Built build={buildSwitch} dark roughness={0.6} />
              {power < 0.5 ? <Built build={buildCharger} dark roughness={0.5} /> : null}
              <Sign
                lines={[{ text: "TREE LIGHTS", size: 1 }]}
                size={[3.2, 0.6]}
                position={[0, 4.55, 0.38]}
                ink="#a8181f"
                glow={0.1}
              />
            </group>
            {power > 0
              ? (
                  [
                    [-15, 5.5, 84],
                    [15, 5.5, 84],
                    [-15, 5.5, 65],
                    [15, 5.5, 65],
                    [-41.5, 6, 66],
                    [0, 8, 106],
                  ] as Vec3[]
                ).map((at) => (
                  <pointLight
                    key={at.join()}
                    position={at}
                    color="#ffbd74"
                    intensity={210 * power}
                    distance={26}
                  />
                ))
              : null}
            {people ? <Crowd people={crowd} t={t} /> : null}
          </>
        )}
      </group>
    </LampContext.Provider>
  );
};
