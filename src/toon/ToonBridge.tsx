import { type ReactNode, useMemo } from "react";
import { DoubleSide, Shape, ShapeGeometry, Vector3 } from "three";
import { box, merge, tube } from "../components/solid";
import { blob, join, limb, paint, sheet, type V3 } from "./shapes";
import { Banana, Clouds, Grass, House, Palm, range, Sky, ToonLane } from "./ToonLane";
import { Label } from "./things";
import { Toon, type ToonTime } from "./ToonStage";

/**
 * The bridge that grows when somebody lies on it (story 17). People stand on it, around the origin, at height 0.
 * `long` is its length in meters. It begins on land 8 m before the origin, so 16 just reaches the other bank.
 */
export type BridgeSpot =
  /** Looking along the bridge to the other bank of the river */
  | "deck"
  /** The bridge goes from left to right */
  | "side"
  /** Along the bridge, with only the open sea ahead */
  | "sea"
  /** From left to right, over the open sea */
  | "seaSide"
  /** On the beach of an island: the end of the bridge arrives from the sea */
  | "island"
  /** Map of Kerala and the sea. 1 m is one degree, Kochi is the origin, `long` is in degrees. */
  | "map";
const START = 8;
const PART = 4;
const WATER = -1.7;
/** On the island the bridge comes from here */
const FAR = -80;
const ISLAND_X = -0.75;
const sideways = (spot: BridgeSpot) => spot === "side" || spot === "seaSide";

/** Where the end of the bridge is. People and things with `end: true` ride on it. */
export const bridgeEnd = (spot: BridgeSpot, long: number): V3 =>
  sideways(spot) ? [long - START, 0, 0] : spot === "island" ? [ISLAND_X, 0, FAR + long] : [0, 0, START - long];

const Bridge = ({ long }: { long: number }) => {
  const g = useMemo(() => {
    const white = "#fff6e2";
    const red = "#d8433c";
    return {
      part: merge([
        box([3.5, 0.3, PART], "#a9a7ad", [0, -0.15, -PART / 2], undefined, 0),
        box([0.12, 0.004, 1.5], white, [0, 0.003, -PART / 2], undefined, 0),
        ...[-1.72, 1.72].flatMap((x) => [
          box([0.22, 0.5, PART], "#d9cdb8", [x, -0.12, -PART / 2], undefined, 0),
          ...[0.5, 0.86].map((y) => box([0.07, 0.07, PART], white, [x, y, -PART / 2], undefined, 0)),
          ...range(4).map((i) => box([0.13, 0.85, 0.13], i % 2 ? white : red, [x, 0.5, -0.5 - i], undefined, 0.02)),
        ]),
      ]),
      pier: merge([
        box([3.1, 0.3, 0.6], "#c9bda8", [0, -0.45, 0], undefined, 0.04),
        ...[-1, 1].map((x) => tube([0.26, 0.3, 3.4], "#c9bda8", [x, -2.2, 0])),
      ]),
      // Broken edge with iron rods, and a hazard stripe
      end: merge([
        box([3.5, 0.32, 0.14], "#ffd23c", [0, -0.15, -0.03], undefined, 0.02),
        ...range(5).map((i) => box([0.34, 0.33, 0.15], "#2a2326", [-1.4 + i * 0.7, -0.15, -0.04], undefined, 0)),
      ]),
    };
  }, []);
  const full = Math.floor(long / PART);
  const rest = (long - full * PART) / PART;
  return (
    <group>
      {range(full + 1).map((i) => (
        <group key={i} position={[0, 0, -i * PART]} scale={[1, 1, i < full ? 1 : Math.max(0.001, rest)]}>
          <Toon geometry={g.part} vertexColors lineColor="#ffffff" />
        </group>
      ))}
      {range(full + 1).map((i) => (
        <group key={i} position={[0, 0, -i * PART - 0.4]}>
          <Toon geometry={g.pier} vertexColors lineColor="#ffffff" />
        </group>
      ))}
      <group position={[0, 0, -long]}>
        <Toon geometry={g.end} vertexColors lineColor="#ffffff" />
      </group>
    </group>
  );
};

const SEA: Record<ToonTime, [string, string, string]> = {
  morning: ["#2fa7c9", "#53c1da", "#c8f1f5"],
  evening: ["#4c7fae", "#d98f8c", "#ffd9a0"],
  night: ["#1c3a74", "#2c539a", "#8fa9e0"],
};
/** Water up to the horizon, with small painted waves that drift */
const Water = ({ t, time }: { t: number; time: ToonTime }) => {
  const map = useMemo(
    () =>
      paint(
        1024,
        1024,
        (c) => {
          c.fillStyle = SEA[time][0];
          c.fillRect(0, 0, 1024, 1024);
          range(26).forEach((i) => {
            const x = ((i * 397) % 860) + 20;
            const y = i * 39 + 12;
            const w = 60 + ((i * 53) % 90);
            c.strokeStyle = SEA[time][i % 4 ? 1 : 2];
            c.lineWidth = i % 4 ? 11 : 7;
            c.beginPath();
            c.moveTo(x, y);
            c.quadraticCurveTo(x + w / 4, y - 14, x + w / 2, y);
            c.quadraticCurveTo(x + w * 0.75, y + 14, x + w, y);
            c.stroke();
          });
        },
        [44, 30],
      ),
    [time],
  );
  const g = useMemo(() => sheet((u, w) => new Vector3((u - 0.5) * 260, WATER, 60 - w * 154), 1, 1), []);
  return (
    <mesh geometry={g} position={[(t * 0.35) % 5.9, 0, 0]}>
      <meshBasicMaterial map={map} side={DoubleSide} key={time} />
    </mesh>
  );
};

/** Land with a stone edge along the water, from z = 0 toward +z */
const Bank = ({ deep, green = "#8fcf4d" }: { deep: number; green?: string }) => {
  const g = useMemo(
    () => ({
      top: sheet((u, w) => new Vector3((u - 0.5) * 150, -0.04, deep * (1 - w)), 2, 2),
      road: sheet((u, w) => new Vector3((u - 0.5) * 3.7, -0.03, deep * (1 - w)), 2, 2),
      edge: sheet((u, w) => new Vector3((u - 0.5) * 150, -2.4 + w * 2.36, -0.5 * (1 - w)), 2, 2),
    }),
    [deep],
  );
  return (
    <>
      <Toon geometry={g.top} color={green} shadow={false} />
      <Toon geometry={g.road} color="#e08a55" shadow={false} />
      <Toon geometry={g.edge} color="#b9694a" shadow={false} />
    </>
  );
};

/** [longitude, latitude] */
type Place = [number, number];
const KOCHI: Place = [76.24, 9.97];
const WEST: Place[] = [
  [77.54, 8.08], [76.95, 8.48], [76.6, 8.89], [76.32, 9.49], [76.24, 9.97], [76.05, 10.5], [75.92, 10.77], [75.77, 11.25],
  [75.37, 11.87], [74.99, 12.5], [74.86, 12.87],
];
export const LANDS: { color: string; edge: Place[] }[] = [
  {
    color: "#e9cf8f",
    edge: [
      ...WEST, [74.4, 14.5], [73.4, 16.5], [72.8, 19], [72.7, 21], [71, 20.8], [69, 22.2], [70.3, 22.9], [68, 23.8], [66.6, 25.3], [61.6, 25.1],
      [57.3, 25.8], [56.5, 27.1], [54, 26.6], [51, 28], [49, 30.4], [49, 45], [100, 45], [100, 22], [91, 22.5], [87, 21.4], [82.3, 16.6],
      [80.2, 15.5], [80.3, 13], [79.8, 10.3], [79, 9.3], [78.2, 8.9],
    ],
  },
  {
    color: "#efdca6",
    edge: [
      [43.3, 12.7], [45, 12.8], [48.7, 14], [52.2, 15.6], [55, 17], [57.8, 19], [59.8, 22.5], [56.4, 24.8], [56.2, 26.2], [54, 24.1], [51.5, 25.8],
      [50, 26.7], [48, 30], [35, 30], [39, 21], [42.6, 16.5],
    ],
  },
  {
    color: "#c9d98a",
    edge: [
      [43.2, 11.6], [47, 11.1], [51.2, 11.9], [50.8, 9.3], [48, 4.5], [44, 1], [41.5, -1.8], [39.3, -5], [39.5, -9], [40.6, -14.8], [35, -20],
      [33, -26], [5, -30], [5, 30], [33, 28], [37.3, 20.5], [39.8, 15],
    ],
  },
  { color: "#cfe08f", edge: [[79.8, 8], [80.2, 9.7], [81.3, 8.5], [81.8, 7], [80.6, 5.95], [80, 6.3]] },
];
const KERALA: Place[] = [
  ...WEST.slice(1), [75.4, 12.3], [75.8, 11.95], [76.4, 11.7], [76.2, 11.4], [76.7, 11.1], [76.9, 10.7], [76.85, 10.3], [77.2, 10.2], [77.3, 9.6],
  [77.2, 9], [77.2, 8.7], [77.1, 8.3],
];
const ISLANDS: Place[] = [[72.64, 10.57], [72.2, 10.85], [73.65, 10.08], [73.68, 10.82], [72.3, 11.6], [73, 11.1], [73.05, 8.28]];
/** Kochi, Lakshadweep, Somalia, and on through Africa */
const WAY: Place[] = [KOCHI, [72.75, 10.55], [50.9, 9.6], [30, 6]];
const onMap = ([x, y]: Place): [number, number] => [x - KOCHI[0], y - KOCHI[1]];

const FlatMap = ({ long, far }: { long: number; far: number }) => {
  const g = useMemo(() => {
    const flat = (edge: Place[], z: number) => {
      const s = new Shape();
      edge.map(onMap).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
      return new ShapeGeometry(s).translate(0, 0, z);
    };
    return {
      lands: LANDS.map(({ edge }) => flat(edge, 0)),
      kerala: flat(KERALA, 0.03),
      islands: join(ISLANDS.map(onMap).map(([x, y]) => blob([0.13, 0.1, 0.03], [x, y, 0], 16))),
    };
  }, []);
  const thick = Math.max(0.05, far * 0.0036);
  const points: V3[] = [];
  let left = long;
  WAY.map(onMap).forEach(([x, y], i, all) => {
    if (i === 0) points.push([x, y, 0.1]);
    else if (left > 0.001) {
      const [a, b] = all[i - 1];
      const step = Math.hypot(x - a, y - b);
      const k = Math.min(1, left / step);
      points.push([a + (x - a) * k, b + (y - b) * k, 0.1]);
      left -= step;
    }
  });
  const key = JSON.stringify(points);
  const road = useMemo(() => {
    const p: V3[] = JSON.parse(key);
    if (p.length < 2) return null;
    const strips = p.slice(1).map((b, i) => limb([p[i], b], [thick], { steps: 2, around: 8, flat: 0.3 }));
    return { red: join(strips), head: blob([thick * 2, thick * 2, thick], p[p.length - 1], 20) };
  }, [key, thick]);
  const start = useMemo(() => blob([thick * 1.7, thick * 1.7, thick], [0, 0, 0.1], 20), [thick]);
  const close = far < 45;
  const label = (text: string, [x, y]: Place, size: number, color: string) => {
    const [a, b] = onMap([x, y]);
    return <Label key={text} text={text} position={[a, b, 0.3]} height={size} color={color} />;
  };
  return (
    <>
      <mesh position={[0, 0, -0.1]}>
        <planeGeometry args={[400, 400]} />
        <meshBasicMaterial color="#58bfe0" />
      </mesh>
      {g.lands.map((land, i) => (
        <Toon key={i} geometry={land} color={LANDS[i].color} shadow={false} />
      ))}
      <Toon geometry={g.kerala} color="#5fb04a" shadow={false} />
      <Toon geometry={g.islands} color="#f4e2a4" shadow={false} />
      {road ? (
        <>
          <Toon geometry={road.red} color="#d8332c" shadow={false} />
          <Toon geometry={road.head} color="#ffd23c" shadow={false} />
        </>
      ) : null}
      <Toon geometry={start} color="#ffffff" shadow={false} />
      {close
        ? [
            label("കേരളം", [76.3, 9.3], 0.62, "#ffffff"),
            label("അറബിക്കടൽ", [74.1, 8.7], 0.62, "#0d4f74"),
            label("ലക്ഷദ്വീപ്", [73.35, 11.75], 0.62, "#ffffff"),
          ]
        : [
            label("ഇന്ത്യ", [78.5, 17], 3.6, "#7a3f16"),
            label("അറബിക്കടൽ", [63, 14.5], 2.7, "#0d4f74"),
            label("ആഫ്രിക്ക", [45.2, 4.8], 3.2, "#3d5a18"),
          ]}
    </>
  );
};

const Hills = () => {
  const g = useMemo(
    () =>
      join(
        range(15).map((i) => blob([10, 5 + (i % 3) * 2, 3], [-70 + i * 10, -1, -70], 24)),
        range(15).map((i) => ["#5fae58", "#74bd62", "#4f9f58"][i % 3]),
      ),
    [],
  );
  return <Toon geometry={g} vertexColors lineColor="#ffffff" shadow={false} />;
};

const Island = ({ long }: { long: number }) => {
  const sand = useMemo(() => blob([13, 1.75, 7], [0, -1.78, 1.2], 60), []);
  return (
    <>
      <Toon geometry={sand} color="#f6e0a2" shadow={false} />
      <Palm seed="p1" height={4.5} bend={-0.6} position={[3.1, -0.15, -1.6]} />
      <Palm seed="p2" height={5.6} bend={0.7} position={[-4.4, -0.2, -1.4]} />
      <Palm seed="p5" height={5.2} bend={0.6} position={[6.2, -0.3, -0.6]} />
      <Grass seed="g1" at={[1.9, -0.05, -0.9]} />
      <Grass seed="g2" at={[-3, -0.1, 0]} />
      <group position={[ISLAND_X, 0, FAR]} rotation={[0, Math.PI, 0]}>
        <Bridge long={long} />
      </group>
    </>
  );
};

export const ToonBridge = ({ t, spot = "deck", time = "morning", long = 16, far = 20, hair }: { t: number; spot?: BridgeSpot; time?: ToonTime; long?: number; far?: number; /** Instead of the bridge, along -z */ hair?: ReactNode }) => {
  if (spot === "map") return <FlatMap long={long} far={far} />;
  const river = spot === "deck" || spot === "side";
  const turned = sideways(spot);
  return (
    <>
      <Sky time={time} />
      <Clouds t={t} time={time} />
      <Water t={t} time={time} />
      {river ? <Hills /> : null}
      {spot === "island" ? (
        <Island long={long} />
      ) : (
        <group rotation={[0, turned ? -Math.PI / 2 : 0, 0]}>
          <group position={[0, 0, START]}>
            {hair ?? <Bridge long={long} />}
          </group>
          {spot !== "seaSide" ? (
            <group position={[0, 0, 6.8]}>
              <Bank deep={50} />
              <Palm seed="p2" height={5.6} bend={0.7} position={[spot === "sea" ? -8 : -4.4, 0, 1.6]} />
              {hair ? null : <Palm seed="p1" height={4.5} bend={-0.5} position={[spot === "sea" ? 7.5 : 4.2, 0, 1.4]} />}
            </group>
          ) : null}
          {river ? (
            <group position={[0, 0, -6.8]} rotation={[0, Math.PI, 0]}>
              <Bank deep={62} />
              <Palm seed="p3" height={8} bend={0.8} position={[4.6, 0, 3]} />
              <Palm seed="p5" height={5.2} bend={0.6} position={[8.5, 0, 2]} />
              <Banana seed="b2" position={[3.3, 0, 1.6]} />
              <Grass seed="g1" at={[2.4, 0, 0.6]} size={1.3} />
              {/* From the side these would stand between the camera and the people */}
              {turned ? null : (
                <>
                  <Palm seed="p4" height={8.6} bend={-0.5} position={[-5.2, 0, 4]} />
                  <Banana seed="b1" position={[-3.1, 0, 1.2]} />
                  <Grass seed="g3" at={[-2.4, 0, 0.7]} size={1.2} />
                </>
              )}
            </group>
          ) : null}
          {river ? <House position={[-7.5, 0, -17]} turn={turned ? 1.2 : 0.3} /> : null}
          {river ? <House position={[8, 0, -18]} turn={turned ? 1.4 : -0.3} wall="#bfe0c9" door="#8a4a26" /> : null}
        </group>
      )}
    </>
  );
};

/** Tea stall at the lane, or on the bridge over the sea, for people around the origin */
export const ToonTeaShop = ({ t, time, spot = "lane" }: { t: number; time: ToonTime; spot?: "lane" | "bridge" }) => {
  const g = useMemo(
    () => ({
      hut: merge([
        box([3.9, 2.5, 0.1], "#7fc3b4", [0, 1.25, -2.1], undefined, 0),
        ...[-1.9, 1.9].flatMap((x) => [box([0.1, 2.5, 1.3], "#6fb3a4", [x, 1.25, -1.5], undefined, 0), box([0.12, 2.6, 0.12], "#7a4526", [x, 1.3, -0.62], undefined, 0.02)]),
        // Counter
        box([3.5, 0.9, 0.5], "#c9763f", [0, 0.45, -0.95], undefined, 0.02),
        box([3.7, 0.07, 0.62], "#f0dcb0", [0, 0.93, -0.95], undefined, 0.02),
        ...range(6).map((i) => box([0.03, 0.8, 0.02], "#8a4a26", [-1.45 + i * 0.58, 0.45, -0.69], undefined, 0)),
        // Shelf
        box([3.4, 0.05, 0.3], "#7a4526", [0, 1.62, -1.92], undefined, 0),
        // Samovar
        tube([0.17, 0.17, 0.42], "#e0a93a", [-1.3, 1.2, -1]),
        tube([0.08, 0.17, 0.12], "#c98a24", [-1.3, 1.46, -1]),
        tube([0.03, 0.03, 0.14], "#8a4a26", [-1.3, 1.1, -0.8], [Math.PI / 2, 0, 0]),
        // Jars with biscuits and banana fritters
        ...[0.75, 1.1, 1.45].flatMap((x, i) => [tube([0.13, 0.13, 0.27], ["#f2c36b", "#d9874a", "#f4e3c8"][i], [x, 1.1, -0.95]), tube([0.135, 0.135, 0.05], "#d8433c", [x, 1.26, -0.95])]),
        ...range(7).map((i) => tube([0.09, 0.09, 0.26], ["#e8a020", "#c0452f", "#4f9f58"][i % 3], [-1.35 + i * 0.45, 1.78, -1.92])),
      ]),
      roof: merge([box([4.7, 0.09, 2.5], "#c9502f", [0, 2.72, -1.15], [0.16, 0, 0], 0.02), ...range(12).map((i) => box([0.06, 0.05, 2.5], "#9a3a20", [-2.2 + i * 0.4, 2.78, -1.15], [0.16, 0, 0], 0))]),
    }),
    [],
  );
  return (
    <>
      {spot === "bridge" ? <ToonBridge t={t} time={time} spot="seaSide" long={90} /> : <ToonLane t={t} time={time} />}
      <group position={[0, 0, 0.1]}>
        <Toon geometry={g.hut} vertexColors lineColor="#ffffff" />
        <Toon geometry={g.roof} vertexColors lineColor="#ffffff" />
        <Label text="ചായക്കട" position={[0, 2.18, -0.52]} height={0.4} color="#fff3c8" back="#8a2f2a" />
      </group>
    </>
  );
};
