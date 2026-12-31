import { useMemo } from "react";
import { random } from "remotion";
import { BackSide, Color, Float32BufferAttribute, SphereGeometry, Vector3 } from "three";
import { box, merge, tube } from "../components/solid";
import { blob, join, paint, sheet, type V3 } from "./shapes";
import { Banana, Grass, House, Palm, range } from "./ToonLane";
import { LANDS } from "./ToonBridge";
import { Toon } from "./ToonStage";

/**
 * The house that gets another floor when somebody brags (story 21). `floors` counts from 1.
 * People stand around the origin. With `end: true` they stand on the highest balcony instead.
 */
export type TowerSpot =
  /** On the ground in front of the house */
  | "yard"
  /** On the highest balcony: the world sinks while the house grows */
  | "top"
  /** On a cloud before the golden gate. `floors` is the height of the balcony above the cloud, in floors. */
  | "heaven"
  /** The earth from far away, with the house sticking out */
  | "space";
const GROUND = 2.75;
export const FLOOR = 2.35;
/** Front wall of the house in the yard */
const BACK = -3.4;
const STAND = 0.6;
export const HEAVEN_HOUSE: V3 = [-1.75, 0, -2.2];
const balcony = (floors: number) => GROUND + Math.max(0, floors - 2) * FLOOR;
/** Below one floor the house goes into the ground: at 0 only the roof is left, at -0.2 all of it is gone */
export const sinkOf = (floors: number) => Math.min(0, floors - 1) * 3.7;
export const towerEnd = (spot: TowerSpot, floors: number): V3 =>
  spot === "yard" && floors <= 1
    ? [0, sinkOf(floors), 0]
    : spot === "yard" ? [0, balcony(floors), BACK + STAND] : spot === "heaven" ? [HEAVEN_HOUSE[0], floors * FLOOR, HEAVEN_HOUSE[2] + STAND] : [0, 0, 0];

const WALLS = ["#ffd35c", "#f48fb1", "#7fd1c4", "#f7a35c", "#a99be8", "#9fd46a"];
const WOOD = "#7a4526";
const CREAM = "#fff3d6";
const windowAt = (x: number, y: number) => [
  box([0.86, 1.06, 0.1], WOOD, [x, y, 0.02], undefined, 0.02),
  box([0.7, 0.9, 0.12], "#3f5f7a", [x, y, 0.03], undefined, 0),
  ...[-0.17, 0.17].map((d) => box([0.035, 0.9, 0.15], CREAM, [x + d, y, 0.03], undefined, 0)),
  box([1, 0.08, 0.2], CREAM, [x, y - 0.56, 0.06], undefined, 0.01),
];
const doorAt = (y: number, color: string) => [
  box([1.06, 2, 0.1], WOOD, [0, y + 1, 0.02], undefined, 0.02),
  ...[-0.22, 0.22].map((x) => box([0.41, 1.86, 0.14], color, [x, y + 0.96, 0.03], undefined, 0.02)),
];

/** Front wall at z = 0, the balcony reaches to 1.2 */
const useParts = () =>
  useMemo(
    () => ({
      ground: merge([
        box([5, 0.34, 4.6], "#b9553a", [0, 0.17, -0.8], undefined, 0.03),
        box([4.5, 2.5, 2.8], "#f6e3b4", [0, 1.5, -1.4], undefined, 0),
        box([4.52, 0.46, 2.82], "#d98f5c", [0, 0.56, -1.4], undefined, 0),
        ...doorAt(0.34, "#1f7a86"),
        ...windowAt(-1.4, 1.7),
        ...windowAt(1.4, 1.7),
        ...[-2.2, -0.95, 0.95, 2.2].flatMap((x) => [tube([0.08, 0.09, 2.3], CREAM, [x, 1.5, 1.1]), box([0.3, 0.16, 0.3], WOOD, [x, 0.42, 1.1], undefined, 0.02)]),
        box([1.5, 0.17, 0.4], "#e9d9bd", [0, 0.085, 1.68], undefined, 0.02),
      ]),
      floors: WALLS.map((wall, i) =>
        merge([
          box([4.5, FLOOR, 2.8], wall, [0, FLOOR / 2, -1.4], undefined, 0),
          box([4.9, 0.14, 4.2], CREAM, [0, 0.0, -0.75], undefined, 0.02),
          ...doorAt(0.07, ["#8a4a26", "#1f7a86", "#a8323a"][i % 3]),
          ...windowAt(-1.45, 1.3),
          ...windowAt(1.45, 1.3),
          // Rail
          box([4.8, 0.07, 0.08], WOOD, [0, 0.82, 1.24], undefined, 0.01),
          ...range(17).map((k) => box([0.05, 0.76, 0.05], CREAM, [-2.32 + k * 0.29, 0.42, 1.24], undefined, 0)),
          ...[-2.36, 2.36].flatMap((x) => [box([0.07, 0.07, 1.2], WOOD, [x, 0.82, 0.64], undefined, 0), tube([0.05, 0.05, FLOOR], CREAM, [x, FLOOR / 2, 1.24])]),
        ]),
      ),
      roof: merge([
        box([5.1, 0.12, 4.4], WOOD, [0, 0.02, -0.72], undefined, 0.02),
        ...[-1, 1].map((s) => box([5.5, 0.12, 2.75], "#d2583a", [0, 0.72, -0.75 + s * 1.15], [s * 0.55, 0, 0], 0.02)),
        ...[-1, 1].flatMap((s) => range(13).map((k) => box([0.07, 0.07, 2.75], "#a83c24", [-2.6 + k * 0.433, 0.79, -0.75 + s * 1.17], [s * 0.55, 0, 0], 0))),
        box([5.6, 0.18, 0.24], "#8e3a22", [0, 1.45, -0.75], undefined, 0.04),
        ...[-1, 1].map((s) => box([0.08, 0.6, 2], "#f0c987", [s * 2.4, 0.36, -0.75], undefined, 0)),
      ]),
    }),
    [],
  );

/** `from` and `to` limit what is drawn, in meters above the ground: a hundred floors are not all in the picture */
export const Tower = ({ floors, from = -99, to = 999 }: { floors: number; from?: number; to?: number }) => {
  const g = useParts();
  const above = Math.max(0, floors - 1);
  const full = Math.floor(above + 1e-6);
  const rest = above - full;
  return (
    <>
      {from < GROUND ? <Toon geometry={g.ground} vertexColors lineColor="#ffffff" /> : null}
      {/* Counted from the top, so that the new floor pushes out of the ground floor and all others keep their color */}
      {range(full + (rest > 0.02 ? 1 : 0)).map((k) => {
        const y = GROUND + (above - k - 1) * FLOOR;
        if (y + FLOOR < from || y > to) return null;
        const part = k === full;
        return (
          <group key={k} position={[0, part ? GROUND : y, 0]} scale={[1, part ? rest : 1, 1]}>
            <Toon geometry={g.floors[k % WALLS.length]} vertexColors lineColor="#ffffff" />
          </group>
        );
      })}
      <group position={[0, GROUND + above * FLOOR, 0]}>
        <Toon geometry={g.roof} vertexColors lineColor="#ffffff" />
      </group>
    </>
  );
};

/** Dark hole with a rim of soil, where the house goes into the ground */
export const Hole = ({ color = "#b9693f" }: { color?: string }) => {
  const g = useMemo(
    () => ({
      dark: tube([3.1, 3.1, 0.03], "#2c1512", [0, 0, 0], undefined, 36),
      rim: join(range(30).map((i) => {
        const a = (i / 30) * Math.PI * 2;
        const r = 0.3 + random(`rim${i}`) * 0.25;
        return blob([r * 1.3, r * 0.75, r], [Math.cos(a) * 3.15, 0, Math.sin(a) * 3.15], 12);
      })),
    }),
    [],
  );
  return (
    <group position={[0, 0.03, BACK - 0.7]} scale={[1, 1, 0.86]}>
      <Toon geometry={g.dark} color="#2c1512" shadow={false} />
      <Toon geometry={g.rim} color={color} shadow={false} />
    </group>
  );
};

const DOMES = { day: ["#d8f0fb", "#74c1f2", "#2f8fe0"], high: ["#8fb4f5", "#5a4fc0", "#1b1650"], heaven: ["#fff1b8", "#ffc9a0", "#f59ac0"], space: ["#1a1546", "#120f38", "#0b0928"] };
/** Sky all around. `high` 0 to 1 goes from the blue day to the edge of space. */
export const Dome = ({ kind, high = 0 }: { kind: keyof typeof DOMES; high?: number }) => {
  const step = Math.round(high * 24) / 24;
  const g = useMemo(() => {
    const s = new SphereGeometry(200, 32, 48);
    const p = s.getAttribute("position");
    const [low, mid, top] = DOMES[kind].map((c, i) => new Color(c).lerp(new Color(DOMES.high[i]), step));
    const colors: number[] = [];
    for (let i = 0; i < p.count; i++) {
      const y = Math.max(0, p.getY(i) / 200);
      const c = y < 0.3 ? low.clone().lerp(mid, y / 0.3) : mid.clone().lerp(top, (y - 0.3) / 0.7);
      colors.push(c.r, c.g, c.b);
    }
    s.setAttribute("color", new Float32BufferAttribute(colors, 3));
    return s;
  }, [kind, step]);
  return (
    <mesh geometry={g}>
      <meshBasicMaterial vertexColors side={BackSide} depthWrite={false} />
    </mesh>
  );
};
const Stars = () => {
  const g = useMemo(
    () =>
      join(
        range(520).map((i) => {
          const a = random(`ta${i}`) * Math.PI * 2;
          const up = random(`tu${i}`) * 1.9 - 0.5;
          const r = 0.16 + random(`tr${i}`) * 0.4;
          const flat = Math.sqrt(Math.max(0.05, 1 - Math.min(0.95, up * up)));
          return blob([r, r, r], [Math.cos(a) * flat * 170, up * 170, Math.sin(a) * flat * 170], 6);
        }),
      ),
    [],
  );
  return (
    <mesh geometry={g}>
      <meshBasicMaterial color="#fff6d8" />
    </mesh>
  );
};

const cloudShape = (seed: string, r = 1) =>
  join(range(8).map((i) => {
    const s = (0.75 + random(`${seed}${i}`) * 0.6) * r;
    return blob([s * 1.2, s * 0.85, s * 0.8], [(i - 3.5) * 0.85 * r, (random(`${seed}y${i}`) * 0.7 - Math.abs(i - 3.5) * 0.14) * r, random(`${seed}z${i}`) * 0.5 * r], 20);
  }));
/** Clouds around the house at every height above `LOW`, without ink lines */
const LOW = 24;
const Banks = ({ t, base, reach = 45 }: { t: number; base: number; reach?: number }) => {
  const g = useMemo(() => range(3).map((k) => cloudShape(`bank${k}`, 1.9)), []);
  const step = 2.6;
  const first = Math.max(0, Math.floor((base - reach - LOW) / step));
  return (
    <>
      {range(Math.ceil((reach * 2) / step)).map((n) => {
        const i = first + n;
        const r = (k: string) => random(`b${k}${i}`);
        const side = i % 2 ? 1 : -1;
        return (
          <mesh key={i} geometry={g[i % 3]} position={[side * (6.5 + r("x") * 9) + Math.sin(t * 0.3 + i) * 0.4, LOW + i * step, -3 - r("z") * 16]} scale={0.8 + r("s") * 0.8}>
            <meshBasicMaterial color={["#ffffff", "#f1f8ff", "#e2f0fc"][i % 3]} />
          </mesh>
        );
      })}
    </>
  );
};

const Yard = () => {
  const g = useMemo(
    () => ({
      grass: sheet((u, w) => new Vector3((u - 0.5) * 300, 0, 60 - w * 220), 2, 2),
      soil: sheet((u, w) => new Vector3((u - 0.5) * (2 + 3.4 * (1 - w)), 0.012, 14 - w * 15.8), 2, 12),
      hills: join(range(15).map((i) => blob([10, 4.5 + (i % 3) * 1.8, 3], [-70 + i * 10, 0, -52], 24)), range(15).map((i) => ["#5fae58", "#74bd62", "#4f9f58"][i % 3])),
    }),
    [],
  );
  return (
    <>
      <Toon geometry={g.grass} color="#8fcf4d" shadow={false} />
      <Toon geometry={g.soil} color="#e08a55" shadow={false} />
      <Toon geometry={g.hills} vertexColors lineColor="#ffffff" shadow={false} />
      <Palm seed="p3" height={8} bend={0.8} position={[3.9, 0, -5.6]} />
      <Palm seed="p4" height={8.6} bend={-0.6} position={[-4.1, 0, -6]} />
      <Palm seed="p1" height={4.5} bend={0.5} position={[4.6, 0, -2.6]} />
      <Palm seed="p2" height={5.6} bend={-0.7} position={[-7, 0, -3.6]} />
      <Palm seed="p5" height={5.2} bend={0.6} position={[9.5, 0, -9]} />
      <Banana seed="b1" position={[-3.4, 0, -2.6]} />
      <Banana seed="b2" position={[3.2, 0, -2.3]} />
      <House position={[-12, 0, -17]} turn={0.4} wall="#bfe0c9" door="#8a4a26" />
      <House position={[13, 0, -20]} turn={-0.4} wall="#f2c9b4" door="#3f6f3a" />
      {range(16).map((i) => (
        <Grass key={i} seed={`g${i % 5}`} at={[(i % 2 ? 1 : -1) * (2.1 + random(`yx${i}`) * 3.4), 0, -2 + (i >> 1) * 0.55]} size={0.7 + random(`ys${i}`) * 0.5} />
      ))}
    </>
  );
};

/** Golden gate. `open` 0 to 1. */
const Gate = ({ open }: { open: number }) => {
  const g = useMemo(() => {
    const [gold, deep] = ["#ffce3a", "#e59a1c"];
    const leaf = merge([
      ...range(6).map((i) => box([0.07, 2.5 + i * 0.09, 0.07], gold, [0.1 + i * 0.2, 1.3 + i * 0.045, 0], undefined, 0.01)),
      ...[0.35, 1.3, 2.3].map((y) => box([1.18, 0.09, 0.09], deep, [0.6, y, 0], undefined, 0.01)),
      tube([0.22, 0.22, 0.05], gold, [0.6, 1.8, 0.04], [Math.PI / 2, 0, 0]),
    ]);
    return {
      leaf,
      posts: merge([
        ...[-1.45, 1.45].flatMap((x) => [
          tube([0.22, 0.25, 3], "#fffaf0", [x, 1.5, 0]),
          box([0.7, 0.3, 0.7], gold, [x, 0.15, 0], undefined, 0.03),
          box([0.66, 0.2, 0.66], gold, [x, 3.05, 0], undefined, 0.03),
          tube([0.24, 0.24, 0.24], gold, [x, 3.3, 0]),
        ]),
        ...range(15).map((i) => {
          const a = (i / 14) * Math.PI;
          return box([0.36, 0.2, 0.2], i % 2 ? gold : deep, [Math.cos(a) * 1.45, 3.15 + Math.sin(a) * 0.85, 0], [0, 0, a + Math.PI / 2], 0.02);
        }),
      ]),
    };
  }, []);
  return (
    <>
      <Toon geometry={g.posts} vertexColors lineColor="#ffffff" />
      {[1, -1].map((s) => (
        <group key={s} position={[-1.22 * s, 0.05, 0]} scale={[s, 1, 1]} rotation={[0, -s * open * 1.75, 0]}>
          <Toon geometry={g.leaf} vertexColors lineColor="#ffffff" />
        </group>
      ))}
    </>
  );
};
const Heaven = ({ t, floors, gate }: { t: number; floors: number; gate: number }) => {
  const g = useMemo(
    () => ({
      floor: join([
        // Heaps before the house hide where it comes out of the cloud
        ...[-3.7, -2.3, -0.9].map((x) => blob([1.25, 0.42, 0.55], [x, -0.12, -0.75], 22)),
        ...range(130).map((i) => {
          const r = 0.9 + random(`hf${i}`) * 1.2;
          // The surface is at 0. Around the house it is a little lower.
          return blob([r * 1.5, r * 0.5, r], [(random(`hx${i}`) - 0.5) * 19, -r * 0.5, 9 - random(`hz${i}`) * 17.5], 22);
        }),
      ]),
      heaps: range(3).map((k) => cloudShape(`heap${k}`, 1)),
    }),
    [],
  );
  const drop = floors * FLOOR - GROUND - 6 * FLOOR;
  return (
    <>
      <Dome kind="heaven" />
      <Toon geometry={g.floor} color="#ffffff" shadow={false} />
      {([[4.8, 0.4, -5, 1.1], [-6, 0.5, -6.5, 1.5], [0, 0.4, -9, 1.6], [6.5, 1, -10, 2], [-4, 6.5, -20, 1.6], [6, 9, -24, 2.1]] as const).map(([x, y, z, s], i) => (
        <group key={i} position={[x + Math.sin(t * 0.4 + i) * 0.15, y, z]} scale={s}>
          <Toon geometry={g.heaps[i % 3]} color={["#ffffff", "#fff0f4", "#fff7e0"][i % 3]} shadow={false} />
        </group>
      ))}
      <group position={[3, 0, -2.6]}>
        <Gate open={gate} />
      </group>
      {/* The house comes up through the cloud: eight floors are enough here */}
      <group position={[HEAVEN_HOUSE[0], drop, HEAVEN_HOUSE[2]]}>
        <Tower floors={8} from={-drop - FLOOR * 1.5} />
      </group>
    </>
  );
};

export const [KOCHI_LON, KOCHI_LAT, TILT] = [(76.24 * Math.PI) / 180, (9.97 * Math.PI) / 180, 0.62];
/** Coasts around the Arabian Sea from the map of the bridge story, the rest is only hinted at */
export const paintEarth = () =>
  paint(2048, 1024, (c) => {
    c.fillStyle = "#3fa9e0";
    c.fillRect(0, 0, 2048, 1024);
    const at = (lon: number, lat: number): [number, number] => [((lon + 180) / 360) * 2048, ((90 - lat) / 180) * 1024];
    const far: [number, number][][] = [
      [[100, 45], [100, 14], [104, 2], [109, 12], [122, 30], [140, 50], [170, 62], [100, 74], [20, 70], [-8, 42], [30, 38], [49, 45]],
      [[115, -20], [130, -12], [143, -12], [152, -28], [138, -37], [116, -34]],
    ];
    [...far, ...LANDS.map((l) => l.edge)].forEach((edge) => {
      c.beginPath();
      edge.forEach(([lon, lat], i) => (i ? c.lineTo(...at(lon, lat)) : c.moveTo(...at(lon, lat))));
      c.closePath();
      c.fillStyle = "#7cc653";
      c.strokeStyle = "#1d1413";
      c.lineWidth = 5;
      c.lineJoin = "round";
      c.fill();
      c.stroke();
    });
  });
/** The earth has a radius of 3 m, its middle is the origin. `floors` is the length of the house in tenths of a meter. */
const Space = ({ t, floors }: { t: number; floors: number }) => {
  const g = useMemo(() => {
    const on = (lat: number, lon: number, r: number): V3 => {
      const [a, b] = [(lat * Math.PI) / 180, (lon * Math.PI) / 180];
      return [Math.cos(a) * Math.sin(b) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(b) * r];
    };
    return {
      globe: new SphereGeometry(3, 64, 48),
      clouds: range(5).map((k) => cloudShape(`earth${k}`, 0.2)),
      on,
    };
  }, []);
  const map = useMemo(paintEarth, []);
  const long = floors / 10;
  const parts = Math.max(1, Math.round(long / 0.16));
  const tower = useMemo(
    () => merge([...range(parts).map((i) => box([0.36, 0.13, 0.28], WALLS[i % 6], [0, i * 0.16 + 0.065, 0], undefined, 0)), ...range(parts).map((i) => box([0.42, 0.035, 0.36], CREAM, [0, i * 0.16 + 0.145, 0], undefined, 0)),
      ...[-1, 1].map((s) => box([0.36, 0.05, 0.42], "#d2583a", [s * 0.13, parts * 0.16 + 0.09, 0], [0, 0, -s * 0.7], 0))]),
    [parts],
  );
  return (
    <>
      <Dome kind="space" />
      <Stars />
      {/* The house stands at Kochi, which leans a little toward the camera */}
      <group rotation={[TILT - (Math.PI / 2 - KOCHI_LAT), 0, 0]}>
        <group rotation={[0, -Math.PI / 2 - KOCHI_LON, 0]}>
          <Toon geometry={g.globe} map={map} lineColor="#3fa9e0" shadow={false} />
        </group>
      </group>
      {([[60, -38], [20, 28], [-6, -8], [-30, 8], [44, 34]] as const).map(([lat, lon], i) => (
        <group key={i} position={g.on(lat, lon + t * 2, 3.25)}>
          <Toon geometry={g.clouds[i]} color="#ffffff" shadow={false} />
        </group>
      ))}
      <group rotation={[TILT, 0, 0]}>
        <group position={[0, 2.95, 0]}>
        <Toon geometry={tower} vertexColors lineColor="#ffffff" shadow={false} />
        </group>
      </group>
    </>
  );
};

export const ToonTower = ({ t, spot = "yard", floors = 1, gate = 0 }: { t: number; spot?: TowerSpot; floors?: number; gate?: number }) => {
  if (spot === "heaven") return <Heaven t={t} floors={floors} gate={gate} />;
  if (spot === "space") return <Space t={t} floors={floors} />;
  const y = spot === "top" ? balcony(floors) : 0;
  const high = Math.min(1, Math.max(0, (y - 60) / 180));
  return (
    <>
      <Dome kind="day" high={high} />
      {high > 0.55 ? <Stars /> : null}
      <group position={spot === "top" ? [0, -y, -STAND] : [0, 0, 0]}>
        {y < 150 ? (
          <group position={[0, 0, spot === "top" ? -BACK : 0]}>
            <Yard />
          </group>
        ) : null}
        {spot === "yard" && floors < 0.97 ? <Hole /> : null}
        <group position={[0, spot === "yard" ? sinkOf(floors) : 0, spot === "top" ? 0 : BACK]}>
          <Tower floors={Math.max(1, floors)} from={y - 30} to={y + 150} />
        </group>
        <Banks t={t} base={spot === "top" ? y : 40} />
      </group>
    </>
  );
};
