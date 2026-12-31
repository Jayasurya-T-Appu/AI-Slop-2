import { useContext, useMemo } from "react";
import { random } from "remotion";
import { type BufferGeometry, Color, Vector3 } from "three";
import { blob, join, limb, paint, sheet, type V3 } from "./shapes";
import { FinishContext, Toon, type ToonTime } from "./ToonStage";
import { box, merge, tube } from "../components/solid";

/** A Kerala lane in the cartoon look: red earth, a laterite wall, a tiled house and palms. */
export const range = (n: number) => new Array(n).fill(0).map((_, i) => i);

/** A leaf along a curve: a spine, a width and how far the halves fold down */
const leaf = (points: V3[], width: (s: number) => number, fold: number, steps: number) => {
  const p = points.map((q) => new Vector3(...q));
  const at = (s: number) => {
    // Curve through three points
    const a = p[0].clone().multiplyScalar((1 - s) ** 2);
    return a.addScaledVector(p[1], 2 * s * (1 - s)).addScaledVector(p[2], s * s);
  };
  const across = p[2].clone().sub(p[0]).cross(new Vector3(0, 1, 0)).normalize();
  const half = (side: number) =>
    sheet(
      (u, w) => {
        const q = at(u);
        const wide = width(u) * w;
        return q.addScaledVector(across, side * wide).add(new Vector3(0, -wide * fold, 0));
      },
      steps,
      2,
    );
  return [half(1), half(-1)];
};

const PALM_GREENS = ["#2f8f3a", "#3fa544", "#26793a"];
const buildPalm = (seed: string, height: number, bend: number) => {
  const r = (k: string) => random(`${seed}${k}`);
  const top: V3 = [bend, height, 0];
  const trunk = limb([[0, -0.1, 0], [bend * 0.2, height * 0.45, 0], top], [0.17, 0.12, 0.1, 0.09], { steps: 30, around: 14 });
  const rings = range(16).map((i) => {
    const s = (i + 1) / 17;
    const x = bend * s * s * 0.95;
    return limb([[x - 0.001, height * s, 0], [x, height * s + 0.035, 0]], [0.125 - s * 0.025], { steps: 2, around: 14, ends: "open" });
  });
  const n = 13;
  const leaves: BufferGeometry[] = [];
  const colors: string[] = [];
  range(n).forEach((i) => {
    const a = (i / n) * Math.PI * 2 + r(`a${i}`) * 0.3;
    const up = i % 3 === 0 ? 0.95 : i % 3 === 1 ? 0.45 : 0.05;
    const long = 1.7 + r(`l${i}`) * 0.4;
    const x = Math.cos(a) * long;
    const z = Math.sin(a) * long;
    const zig = 13;
    const parts = leaf(
      [top, [top[0] + x * 0.55, top[1] + up + 0.35, z * 0.55], [top[0] + x, top[1] + up * 0.6 - 0.85, z]],
      (s) => {
        const tooth = 1 - ((s * zig) % 1) * 0.55;
        return 0.4 * Math.sin(Math.min(1, s * 1.15 + 0.12) * Math.PI * 0.86) ** 0.7 * tooth + 0.01;
      },
      0.55,
      zig * 6,
    );
    leaves.push(...parts);
    colors.push(PALM_GREENS[i % 3], PALM_GREENS[(i + 1) % 3]);
  });
  const nuts = range(6).map((i) =>
    blob([0.13, 0.15, 0.13], [top[0] + Math.cos(i * 1.05) * 0.2, top[1] - 0.14 - (i % 2) * 0.12, Math.sin(i * 1.05) * 0.2], 14),
  );
  return { trunk: join([trunk, ...rings]), leaves: join(leaves, colors), nuts: join(nuts) };
};
export const Palm = ({ seed, height, bend, position }: { seed: string; height: number; bend: number; position: V3 }) => {
  const g = useMemo(() => buildPalm(seed, height, bend), [seed, height, bend]);
  const painted = useContext(FinishContext) === "painted";
  return (
    <group position={position}>
      <Toon geometry={g.trunk} color="#9a7050" />
      <Toon geometry={g.leaves} color={painted ? "#ffeba0" : "#ffffff"} vertexColors lineColor="#ffffff" />
      <Toon geometry={g.nuts} color="#d9a336" />
    </group>
  );
};

export const Banana = ({ position, seed }: { position: V3; seed: string }) => {
  const g = useMemo(() => {
    const r = (k: string) => random(`${seed}${k}`);
    const parts: BufferGeometry[] = [limb([[0, -0.05, 0], [0.02, 0.6, 0], [0, 1.25, 0]], [0.11, 0.09, 0.06], { steps: 14, around: 12 })];
    const colors = ["#a9b85c"];
    range(8).forEach((i) => {
      const a = i * 2.4 + r("t");
      const long = 0.85 + r(`l${i}`) * 0.35;
      const up = 0.75 - (i % 4) * 0.2;
      parts.push(
        ...leaf(
          [[0, 1.15, 0], [Math.cos(a) * long * 0.4, 1.3 + up, Math.sin(a) * long * 0.4], [Math.cos(a) * long, 1.1 + up * 0.7, Math.sin(a) * long]],
          (s) => 0.2 * Math.sin(Math.min(1, s * 0.92 + 0.08) * Math.PI) ** 0.6 * (s < 0.14 ? 0.12 : 1) + 0.008,
          0.45,
          40,
        ),
      );
      colors.push(["#6fbf3f", "#5bad3a"][i % 2], ["#86cf4c", "#6fbf3f"][i % 2]);
    });
    return join(parts, colors);
  }, [seed]);
  return (
    <group position={position}>
      <Toon geometry={g} vertexColors lineColor="#ffffff" />
    </group>
  );
};

export const Grass = ({ seed, at, size = 1, blades = 16 }: { seed: string; at: V3; size?: number; blades?: number }) => {
  const g = useMemo(() => {
    const colors: string[] = [];
    const parts = range(blades).map((i) => {
      const r = (k: string) => random(`${seed}${k}${i}`);
      const a = r("a") * Math.PI * 2;
      const long = 0.18 + r("l") * 0.3;
      const out = 0.05 + r("o") * 0.2;
      const x = (r("x") - 0.5) * 0.24;
      const z = (r("z") - 0.5) * 0.14;
      colors.push(["#4fa83a", "#6cc046", "#3d9138"][i % 3]);
      return limb(
        [[x, -0.02, z], [x + Math.cos(a) * out * 0.35, long * 0.6, z + Math.sin(a) * out * 0.35], [x + Math.cos(a) * out, long, z + Math.sin(a) * out]],
        [0.013, 0.012, 0.002],
        { flat: 0.3, steps: 8, around: 6 },
      );
    });
    return join(parts, colors);
  }, [seed, blades]);
  return (
    <group position={at} scale={size}>
      <Toon geometry={g} vertexColors lineColor="#ffffff" />
    </group>
  );
};

/** Laterite blocks with holes, drawn by hand */
const paintLaterite = () =>
  paint(
    2048,
    1024,
    (c) => {
      const tones = ["#b8492a", "#c4552f", "#a94126", "#bd5030"];
      range(5).forEach((j) =>
        range(9).forEach((i) => {
          const w = 256;
          const h = 1024 / 5;
          const x = (i - (j % 2) / 2) * w;
          const k = `${i % 8}-${j}`;
          c.fillStyle = tones[Math.floor(random(`b${k}`) * 4)];
          c.fillRect(x, j * h, w + 1, h + 1);
          range(9).forEach((d) => {
            c.fillStyle = d % 3 ? "#7d2c1a" : "#e08a58";
            c.beginPath();
            c.ellipse(
              x + 26 + random(`x${k}${d}`) * (w - 52),
              j * h + 24 + random(`y${k}${d}`) * (h - 48),
              5 + random(`r${k}${d}`) * 9,
              4 + random(`q${k}${d}`) * 5,
              random(`t${k}${d}`) * 3,
              0,
              7,
            );
            c.fill();
          });
          c.strokeStyle = "#5e2015";
          c.lineWidth = 7;
          c.strokeRect(x, j * h, w, h);
        }),
      );
    },
    [1, 1],
  );

const paintGround = () =>
  paint(
    1024,
    1024,
    (c) => {
      c.fillStyle = "#d9733f";
      c.fillRect(0, 0, 1024, 1024);
      range(70).forEach((i) => {
        c.fillStyle = i % 3 ? "#c9622f" : "#e58b54";
        c.beginPath();
        c.ellipse(60 + random(`gx${i}`) * 904, 40 + random(`gy${i}`) * 944, 10 + random(`gr${i}`) * 36, 4 + random(`gs${i}`) * 9, 0, 0, 7);
        c.fill();
      });
    },
    [9, 9],
  );

const paintTiles = () =>
  paint(
    512,
    512,
    (c) => {
      const tones = ["#cf5a34", "#d9663b", "#c24f2d"];
      range(4).forEach((j) =>
        range(5).forEach((i) => {
          const x = (i - (j % 2) / 2) * 128;
          const y = j * 128;
          c.fillStyle = tones[(i * 2 + j) % 3];
          c.fillRect(x, y, 128, 128);
          c.strokeStyle = "#7c2a18";
          c.lineWidth = 9;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x, y + 92);
          c.quadraticCurveTo(x + 64, y + 150, x + 128, y + 92);
          c.lineTo(x + 128, y);
          c.stroke();
        }),
      );
    },
    [7, 3],
  );

export const House = ({ position, turn = 0, wall = "#f6e3b4", door = "#1f7a86", lit = false }: { position: V3; turn?: number; wall?: string; door?: string; lit?: boolean }) => {
  const g = useMemo(() => {
    const wood = "#7a4526";
    const roof = (z0: number, y0: number, z1: number, y1: number, x0: number, x1: number) =>
      sheet((u, w) => new Vector3((u - 0.5) * 2 * (x0 + (x1 - x0) * w), y0 + (y1 - y0) * w, z0 + (z1 - z0) * w), 20, 10);
    return {
      solid: merge([
        box([6.4, 0.45, 4.6], "#b9553a", [0, 0.22, 0], undefined, 0.03),
        box([6.44, 0.08, 4.64], "#e9d9bd", [0, 0.47, 0], undefined, 0.02),
        box([5.6, 2.6, 2.6], wall, [0, 1.75, -0.7], undefined, 0.02),
        box([5.62, 0.5, 2.62], "#d98f5c", [0, 0.72, -0.7], undefined, 0.02),
        ...[-2.9, -1.1, 1.1, 2.9].flatMap((x) => [
          tube([0.09, 0.1, 2.1], "#fff6e2", [x, 1.6, 2.02]),
          box([0.34, 0.16, 0.34], wood, [x, 0.6, 2.02], undefined, 0.02),
          box([0.32, 0.12, 0.32], wood, [x, 2.62, 2.02], undefined, 0.02),
        ]),
        box([6.2, 0.14, 0.16], wood, [0, 2.74, 2.02], undefined, 0.02),
        box([1.16, 2, 0.12], wood, [0, 1.48, 0.62], undefined, 0.02),
        ...[-0.24, 0.24].map((x) => box([0.45, 1.8, 0.16], door, [x, 1.44, 0.63], undefined, 0.02)),
        ...[-0.24, 0.24].flatMap((x) => [0.98, 1.84].map((y) => box([0.29, 0.62, 0.2], `#${new Color(door).lerp(new Color("#ffffff"), 0.16).getHexString()}`, [x, y, 0.63], undefined, 0.02))),
        ...[-1.95, 1.95].flatMap((x) => [
          box([1.14, 1.14, 0.12], wood, [x, 1.75, 0.62], undefined, 0.02),
          ...range(4).map((i) => box([0.035, 0.94, 0.18], "#f2e6cd", [x - 0.3 + i * 0.2, 1.75, 0.63], undefined, 0)),
        ]),
        box([1.6, 0.22, 0.5], "#e9d9bd", [0, 0.11, 2.5], undefined, 0.03),
        box([6.9, 0.16, 0.2], "#8e3a22", [0, 4.42, -0.5], undefined, 0.04),
      ]),
      glass: merge([-1.95, 1.95].map((x) => box([0.94, 0.94, 0.14], "#ffffff", [x, 1.75, 0.62], undefined, 0))),
      roof: join([roof(2.75, 2.62, -0.5, 4.4, 3.6, 2.9), roof(-3, 2.62, -0.5, 4.4, 3.6, 2.9)]),
      gable: join(
        [-1, 1].map((s) =>
          sheet((u, w) => new Vector3(s * (3.55 - 0.66 * w), 2.64 + 1.72 * w, -0.5 + (u - 0.5) * 5.5 * (1 - w) - 0.0), 8, 8),
        ),
      ),
    };
  }, [wall, door]);
  const tiles = useMemo(paintTiles, []);
  return (
    <group position={position} rotation={[0, turn, 0]}>
      <Toon geometry={g.solid} vertexColors lineColor="#ffffff" />
      {lit ? (
        <mesh geometry={g.glass}>
          <meshBasicMaterial color="#ffc861" />
        </mesh>
      ) : (
        <Toon geometry={g.glass} color="#3a4a5c" />
      )}
      <Toon geometry={g.roof} map={tiles} lineColor="#cf5a34" />
      <Toon geometry={g.gable} color="#a8462a" />
    </group>
  );
};

const Wall = ({ from, to, z, map }: { from: number; to: number; z: number; map: ReturnType<typeof paintLaterite> }) => {
  const painted = useContext(FinishContext) === "painted";
  const g = useMemo(() => {
    const h = 1.12;
    const face = sheet((u, w) => new Vector3(from + (to - from) * u, h * w, z + 0.16), 2, 2);
    const ends = [from, to].map((x) => sheet((u, w) => new Vector3(x, h * w, z + (u - 0.5) * 0.32), 2, 2));
    const all = join([face, ...ends]);
    const p = all.getAttribute("position");
    const uv = all.getAttribute("uv");
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) / 2.6, p.getY(i) / h);
    const n = Math.round((to - from) * 9);
    const edge = sheet(
      (u, w) => {
        const drip = 0.04 + 0.06 * Math.abs(Math.sin(u * n * 1.7)) + 0.05 * random(`d${from}${Math.round(u * n * 4)}`);
        const x = from - 0.05 + (to - from + 0.1) * u;
        if (w < 0.34) return new Vector3(x, h + 0.02 - drip, z + 0.2);
        const a = ((w - 0.34) / 0.66) * Math.PI;
        return new Vector3(x, h + 0.02 + Math.sin(a) * 0.09, z + Math.cos(a) * 0.2);
      },
      n * 4,
      12,
    );
    return { all, edge };
  }, [from, to, z]);
  return (
    <>
      <Toon geometry={g.all} map={map} lineColor="#b8492a" />
      <Toon geometry={g.edge} color={painted ? "#83a848" : "#6cbb3c"} />
    </>
  );
};

const SKIES: Record<ToonTime, [string, string, string]> = {
  morning: ["#2f8fe0", "#74c1f2", "#d8f0fb"],
  evening: ["#5b4fa0", "#f08a6a", "#ffd58a"],
  night: ["#0d1540", "#1f2f6e", "#3c5296"],
};
const CLOUDS: Record<ToonTime, string[]> = {
  morning: ["#ffffff", "#f3faff", "#e4f3fd"],
  evening: ["#ffc9a8", "#f7a98f", "#ffdcae"],
  night: ["#31427f", "#2a3a75", "#3a4c8c"],
};

/** The painted finish has a warm, pale morning */
const PAINTED_SKY: [string, string, string] = ["#efe3b0", "#f6efcb", "#fbf6e0"];
const PAINTED_CLOUDS = ["#fffbea", "#fdf6dc", "#f7efcf"];

/** Clouds have no ink lines. They drift with `t` in seconds. */
export const Clouds = ({ t, time }: { t: number; time: ToonTime }) => {
  const colors = useContext(FinishContext) === "painted" && time === "morning" ? PAINTED_CLOUDS : CLOUDS[time];
  const g = useMemo(
    () =>
      range(3).map((k) =>
        join(
          range(9).map((i) => {
            const r = 2.2 + random(`c${k}${i}`) * 2.6;
            return blob([r * 1.25, r, r * 0.6], [(i - 4) * 2.4, random(`d${k}${i}`) * 2.4 - Math.abs(i - 4) * 0.55, 0], 22);
          }),
        ),
      ),
    [],
  );
  return (
    <>
      {(
        [
          [-15, 21, -62],
          [17, 31, -70],
          [4, 11, -80],
        ] as V3[]
      ).map(([x, y, z], i) => (
        <mesh key={i} geometry={g[i]} position={[x + t * 0.25, y, z]}>
          <meshBasicMaterial color={colors[i]} fog={false} />
        </mesh>
      ))}
    </>
  );
};

export const Sky = ({ time }: { time: ToonTime }) => {
  const painted = useContext(FinishContext) === "painted" && time === "morning";
  const colors = painted ? PAINTED_SKY : SKIES[time];
  const map = useMemo(
    () =>
      paint(8, 512, (c) => {
        const g = c.createLinearGradient(0, 0, 0, 512);
        colors.forEach((color, i) => g.addColorStop([0, 0.6, 1][i], color));
        c.fillStyle = g;
        c.fillRect(0, 0, 8, 512);
      }),
    [colors],
  );
  const stars = useMemo(
    () =>
      join(
        range(90).map((i) => {
          const r = 0.09 + random(`star${i}`) * 0.16;
          return blob([r, r, r], [(random(`sx${i}`) - 0.5) * 120, 16 + random(`sy${i}`) * 44, -93], 6);
        }),
      ),
    [],
  );
  const moon = useMemo(() => blob([3, 3, 0.4], [-11, 27, -92], 40), []);
  return (
    <>
      {painted ? <fog attach="fog" args={["#f3ecc6", 9, 75]} /> : null}
      {/* The picture ends at 64 m. Above it the last color goes on, a little in front to hide the edge */}
      <mesh position={[0, 24, -95]}>
        <planeGeometry args={[240, 80]} />
        <meshBasicMaterial map={map} key={`${time}-${painted}`} fog={false} />
      </mesh>
      <mesh position={[0, 128, -94.9]}>
        <planeGeometry args={[240, 130]} />
        <meshBasicMaterial color={colors[0]} fog={false} />
      </mesh>
      {time === "night" ? (
        <>
          <mesh geometry={stars}>
            <meshBasicMaterial color="#fff6d8" />
          </mesh>
          <mesh geometry={moon}>
            <meshBasicMaterial color="#fff3c8" />
          </mesh>
        </>
      ) : null}
    </>
  );
};

/** The big house. In front of its steps is the spot "yard". */
const HOME: { position: V3; turn: number } = { position: [-1.5, 0.02, -15], turn: 0.3 };
const YARD = new Vector3(0, 0, 4.9).applyAxisAngle(new Vector3(0, 1, 0), HOME.turn).add(new Vector3(...HOME.position));
const PALMS: [seed: string, height: number, bend: number, x: number, z: number][] = [
  ["p1", 4.5, -0.5, 2.5, -6],
  ["p2", 5.6, 0.7, -3.6, -9],
  ["p3", 8, 0.8, 3.6, -11],
  ["p4", 8.6, -0.5, -5.8, -13],
  ["p5", 5.2, 0.6, 7.4, -5],
  ["p6", 6.4, -0.6, 11.5, -7],
  ["p1", 4.5, -0.5, 16.5, -5.5],
  ["p2", 5.6, 0.7, -9.5, -6],
  ["p5", 5.2, 0.6, -14.5, -5],
  ["p3", 8, 0.8, -12, -16],
  ["p4", 8.6, -0.5, 14, -16],
];
const TUFTS: [x: number, z: number, size: number][] = [
  [-1, 2, 1.2],
  [1.02, 1.75, 1.15],
  [0.72, 2.25, 0.9],
  [-0.62, 1.5, 0.7],
  [0.75, -1.95, 0.9],
  [-1.35, -1.9, 0.9],
  [1.45, -1.92, 0.7],
  // Along the lane, for people who walk
  ...range(22).map((i): [number, number, number] => {
    const x = (i < 11 ? -2.6 - i * 1.15 : 2.6 + (i - 11) * 1.15) + random(`tx${i}`) * 0.6;
    return [x, i % 2 ? -1.93 : 1.5 + random(`tz${i}`), 0.7 + random(`ts${i}`) * 0.5];
  }),
];

/** Between the camera and the people in the yard */
const between = (x: number, z: number) => Math.abs(x) < 4 && z > -8;

export type ToonSpot = "lane" | "yard";
/** The set moves, so that people always stand around the origin and look toward +z. */
export const ToonLane = ({ t, spot = "lane", time = "morning" }: { t: number; spot?: ToonSpot; time?: ToonTime }) => {
  const painted = useContext(FinishContext) === "painted";
  const laterite = useMemo(paintLaterite, []);
  const soil = useMemo(paintGround, []);
  const g = useMemo(
    () => ({
      ground: sheet((u, w) => new Vector3((u - 0.5) * 80, 0, 12 - w * 14.2), 2, 2),
      verge: sheet(
        (u, w) => {
          const x = (u - 0.5) * 60;
          return new Vector3(x, 0.03 * Math.sin(w * Math.PI), 1.02 + 0.1 * Math.sin(x * 2.1) + 0.06 * Math.sin(x * 5.3) + (1 - w) * 8);
        },
        420,
        6,
      ),
      yard: sheet((u, w) => new Vector3((u - 0.5) * 120, 0.012, -2.2 - w * 60), 2, 2),
      path: sheet((u, w) => new Vector3(-0.35 + (u - 0.5) * 1.5 + w * 0.05, 0.02, -2.1 - w * 8.6), 2, 2),
      hills: join(
        range(13).map((i) => blob([9, 4.5 + (i % 3) * 1.6, 3], [-54 + i * 9, 0, -46], 26)),
        range(13).map((i) => ["#5fae58", "#74bd62", "#4f9f58"][i % 3]),
      ),
    }),
    [],
  );
  const lit = time === "night";
  const yard = spot === "yard";
  return (
    <>
      <Sky time={time} />
      <Clouds t={t} time={time} />
      <group rotation={[0, yard ? -HOME.turn : 0, 0]}>
        <group position={yard ? [-YARD.x, 0, -YARD.z] : [0, 0, 0]}>
          <Toon geometry={g.hills} vertexColors lineColor="#ffffff" shadow={false} />
          <Toon geometry={g.ground} map={soil} lineColor="#d9733f" shadow={false} />
          <Toon geometry={g.yard} color={painted ? "#a3bd62" : "#8fcf4d"} shadow={false} />
          <Toon geometry={g.path} color="#e39a63" shadow={false} />
          <Toon geometry={g.verge} color={painted ? "#a5bd5c" : "#9bd651"} shadow={false} />
          <House {...HOME} lit={lit} />
          <House position={[12.5, 0.02, -13]} turn={-0.25} wall="#bfe0c9" door="#8a4a26" lit={lit} />
          <House position={[-15, 0.02, -12]} turn={0.35} wall="#f2c9b4" door="#3f6f3a" lit={lit} />
          <Wall from={0.62} to={26} z={-2.2} map={laterite} />
          <Wall from={-26} to={-1.25} z={-2.2} map={laterite} />
          {PALMS.filter(([, , , x, z]) => !yard || !between(x, z)).map(([seed, height, bend, x, z]) => (
            <Palm key={x} seed={seed} height={height} bend={bend} position={[x, 0, z]} />
          ))}
          {[
            [1.25, -3.1],
            [-1.95, -3.3],
            [5.2, -3.2],
            [-6.4, -3.2],
            [9.6, -3.1],
            [-11.2, -3.3],
          ].filter(([x, z]) => !yard || !between(x, z)).map(([x, z], i) => (
            <Banana key={x} seed={`b${(i % 2) + 1}`} position={[x, 0, z]} />
          ))}
          {TUFTS.filter(([, z]) => !yard || z < 0).map(([x, z, size], i) => (
            <Grass key={i} seed={`g${i % 5}`} at={[x, 0, z]} size={size} blades={i < 2 ? 22 : 16} />
          ))}
        </group>
      </group>
    </>
  );
};
