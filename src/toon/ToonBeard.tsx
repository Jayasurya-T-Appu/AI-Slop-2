import { useMemo } from "react";
import { Vector3 } from "three";
import { ball, box, merge, tube } from "../components/solid";
import { BEARD_TONES } from "./Beard";
import { join, limb, paint, sheet, type V3 } from "./shapes";
import { Label, TOON_PROPS } from "./things";
import { ToonBridge } from "./ToonBridge";
import { Banana, Clouds, Grass, House, Palm, range, Sky, ToonLane } from "./ToonLane";
import { Toon, type ToonTime } from "./ToonStage";

/** Places of story 25, where a beard grows on everybody who says "tomorrow". People stand around the origin. */
export type BeardSpot =
  /** Dining room */
  | "home"
  | "school"
  /** Open shop at the lane */
  | "tailor"
  | "barber"
  /** Along a road full of potholes, which `long` meters of beard cover from z 0.4 toward the camera */
  | "road"
  /** From left to right over the river: `long` meters of beard are the bridge. 8 m before the origin it begins. */
  | "river";

const PART = 4;
const TONES = BEARD_TONES.dark;
/** A band of hair along -z, as wide as a road */
export const HairRoad = ({ long, wide = 4.2, stripes = true }: { long: number; wide?: number; stripes?: boolean }) => {
  const g = useMemo(() => {
    const n = 15;
    const step = wide / n;
    const x = (i: number, z: number) => (i - (n - 1) / 2) * step + Math.sin((z / PART) * Math.PI * 2 + i * 1.7) * step * 0.28;
    const colors = range(n).map((i) => TONES[(i * 2) % 3]);
    return {
      part: join(
        range(n).map((i) => limb(range(9).map((k): V3 => [x(i, (k / 8) * PART), 0.02 + (i % 2) * 0.012, -(k / 8) * PART]), [step * 0.68], { flat: 0.42, ends: "open", steps: 24, around: 10 })),
        colors,
      ),
      tip: join(
        range(n).map((i) => {
          const far = 0.7 + 0.9 * Math.abs(Math.sin(i * 2.3)) + 0.5 * Math.cos(((i - (n - 1) / 2) / n) * Math.PI);
          return limb([[x(i, 0), 0.03, 0.1], [x(i, 0.4), 0.05, -far * 0.5], [x(i, 1), 0.03, -far]], [step * 0.68, step * 0.6, 0.02], { flat: 0.42, steps: 12, around: 10 });
        }),
        colors,
      ),
      dash: box([0.17, 0.02, 1.7], "#ffffff", [0, 0.155, -PART / 2], undefined, 0),
    };
  }, [wide]);
  if (long <= 0.05) return null;
  const full = Math.floor(long / PART);
  const rest = (long - full * PART) / PART;
  return (
    <group>
      {range(full + 1).map((i) => (
        <group key={i} position={[0, 0, -i * PART]} scale={[1, 1, i < full ? 1 : Math.max(0.001, rest)]}>
          <Toon geometry={g.part} vertexColors lineColor="#ffffff" />
          {stripes && i < full ? <Toon geometry={g.dash} color="#fff6e2" /> : null}
        </group>
      ))}
      <group position={[0, 0, -long]}>
        <Toon geometry={g.tip} vertexColors lineColor="#ffffff" />
      </group>
    </group>
  );
};

const HOLES: [x: number, z: number, size: number][] = [
  [-1.1, 1.6, 1], [0.95, 2.3, 1.15], [-0.35, 3.5, 1.2], [1.25, 4.5, 0.9], [-1.3, 5.2, 1.1], [0.3, 6.2, 1.2], [1.3, 7.6, 1], [-0.9, 8.2, 1.2],
  [1.2, -1.6, 1.1], [-1.2, -2.4, 1.2], [0.4, -4, 1.2], [-0.8, -6.5, 1.2], [1.1, -8.5, 1.2], [-0.4, -11, 1.3], [0.8, -14, 1.3],
];
const Road = ({ t, time, long }: { t: number; time: ToonTime; long: number }) => {
  const g = useMemo(
    () => ({
      green: sheet((u, w) => new Vector3((u - 0.5) * 150, -0.04, 50 - w * 130), 2, 2),
      soil: sheet((u, w) => new Vector3((u - 0.5) * 6.2, -0.02, 50 - w * 110), 2, 2),
      road: sheet((u, w) => new Vector3((u - 0.5) * 4.5, 0, 50 - w * 110), 2, 2),
      hills: join(
        range(13).map((i) => limb([[-54 + i * 9, -4, -62], [-54 + i * 9, 1 + (i % 3) * 1.6, -62]], [8], { steps: 6, around: 24 })),
        range(13).map((i) => ["#5fae58", "#74bd62", "#4f9f58"][i % 3]),
      ),
    }),
    [],
  );
  return (
    <>
      <Sky time={time} />
      <Clouds t={t} time={time} />
      <Toon geometry={g.hills} vertexColors lineColor="#ffffff" shadow={false} />
      <Toon geometry={g.green} color="#8fcf4d" shadow={false} />
      <Toon geometry={g.soil} color="#d9733f" shadow={false} />
      <Toon geometry={g.road} color="#8d8b95" shadow={false} />
      {HOLES.map(([x, z, size]) => (
        <group key={z} position={[x, 0.004, z]} scale={[size, 1, size]}>
          {TOON_PROPS.pothole()}
        </group>
      ))}
      <group position={[0, 0.02, 0.4]} rotation={[0, Math.PI, 0]}>
        <HairRoad long={long} />
      </group>
      {/* The whole road is covered, also behind the people */}
      {long >= 25 ? (
        <group position={[0, 0.02, 0.5]}>
          <HairRoad long={44} />
        </group>
      ) : null}
      <House position={[-8, 0, -11]} turn={0.7} />
      <House position={[8.6, 0, -14]} turn={-0.7} wall="#bfe0c9" door="#8a4a26" />
      <House position={[-8.4, 0, -25]} turn={0.7} wall="#f2c9b4" door="#3f6f3a" />
      {([["p1", 4.5, -0.5, 4.2, -4], ["p2", 5.6, 0.7, -4.4, -5], ["p3", 8, 0.8, 4.6, -20], ["p4", 8.6, -0.5, -4.8, -18], ["p5", 5.2, 0.6, 4.4, 3], ["p6", 6.4, -0.6, -4.6, 2]] as const).map(([seed, height, bend, x, z]) => (
        <Palm key={seed} seed={seed} height={height} bend={bend} position={[x, 0, z]} />
      ))}
      <Banana seed="b1" position={[3.7, 0, -1.6]} />
      <Banana seed="b2" position={[-3.8, 0, -2.4]} />
      {range(12).map((i) => (
        <Grass key={i} seed={`g${i % 5}`} at={[(i % 2 ? 1 : -1) * 3.05, 0, 5 - i * 1.7]} size={1.1} />
      ))}
    </>
  );
};

const paintBoard = () =>
  paint(1024, 512, (c) => {
    c.fillStyle = "#2f6b4c";
    c.fillRect(0, 0, 1024, 512);
    c.fillStyle = "#f4f1e4";
    c.font = "700 118px 'Nirmala UI', sans-serif";
    c.textAlign = "center";
    c.fillText("അ  ആ  ഇ  ഈ", 512, 190);
    c.fillText("2 + 2 = 4", 512, 380);
  });
const Board = () => {
  const map = useMemo(paintBoard, []);
  return (
    <mesh position={[0, 1.75, -2.04]}>
      <planeGeometry args={[2.7, 1.25]} />
      <meshBasicMaterial map={map} />
    </mesh>
  );
};
const ROOMS = { home: { wall: "#f6dfa6", low: "#d98f5c", floor: "#b9573f" }, school: { wall: "#cfe6ee", low: "#6fa9bd", floor: "#c98d5c" } };
const Room = ({ kind }: { kind: "home" | "school" }) => {
  const { wall, low, floor } = ROOMS[kind];
  const g = useMemo(() => {
    const wood = "#7a4526";
    const shell = [
      box([9, 0.1, 9], floor, [0, -0.05, 2.2], undefined, 0),
      box([9, 3.8, 0.1], wall, [0, 1.9, -2.2], undefined, 0),
      box([9, 0.9, 0.12], low, [0, 0.45, -2.19], undefined, 0),
      box([9, 0.06, 0.15], wood, [0, 0.92, -2.18], undefined, 0),
      ...[-4, 4].map((x) => box([0.1, 3.8, 9], wall, [x, 1.9, 2.2], undefined, 0)),
    ];
    const pane = (x: number) => [
      box([1.25, 1.35, 0.1], wood, [x, 1.95, -2.14], undefined, 0.02),
      box([1.05, 1.15, 0.12], "#8fd4f5", [x, 1.95, -2.13], undefined, 0),
      ...range(4).map((i) => box([0.035, 1.15, 0.14], "#f2e6cd", [x - 0.33 + i * 0.22, 1.95, -2.12], undefined, 0)),
    ];
    return merge(
      kind === "home"
        ? [
            ...shell,
            ...pane(-1.7),
            // Shelf with steel pots
            box([1.9, 0.06, 0.36], wood, [1.65, 1.55, -1.98], undefined, 0),
            box([1.9, 0.06, 0.36], wood, [1.65, 2.15, -1.98], undefined, 0),
            ...range(4).map((i) => tube([0.16, 0.14, 0.24], i % 2 ? "#d5dbe2" : "#e0a93a", [0.98 + i * 0.44, 1.7, -1.96])),
            ...range(5).map((i) => tube([0.1, 0.1, 0.22], ["#d8433c", "#4f9f58", "#f2c36b", "#3f8fd0", "#7a3fb0"][i], [0.93 + i * 0.36, 2.29, -1.96])),
          ]
        : [
            ...shell,
            box([2.9, 1.45, 0.08], wood, [0, 1.75, -2.12], undefined, 0.02),
            ...pane(-2.5),
            ...pane(2.5),
            // Benches at the sides
            ...[-1.9, 1.9].flatMap((x) => [
              box([1.2, 0.05, 0.4], "#a8693a", [x, 0.72, -0.9], undefined, 0.01),
              ...[-0.5, 0.5].map((d) => box([0.06, 0.7, 0.34], wood, [x + d, 0.35, -0.9], undefined, 0)),
            ]),
          ],
    );
  }, [kind, wall, low, floor]);
  return (
    <>
      <Toon geometry={g} vertexColors lineColor="#ffffff" />
      {kind === "school" ? <Board /> : null}
    </>
  );
};

const blouse = (x: number, color: string) => [
  box([0.36, 0.3, 0.07], color, [x, 1.72, -1.9], undefined, 0.03),
  ...[-1, 1].map((s) => box([0.17, 0.16, 0.07], color, [x + s * 0.22, 1.78, -1.9], [0, 0, s * -0.5], 0.03)),
  box([0.14, 0.08, 0.08], "#fff1cf", [x, 1.85, -1.89], undefined, 0),
  tube([0.008, 0.008, 0.16], "#5a5a66", [x, 1.95, -1.9]),
];
const SHOPS = { tailor: { text: "തയ്യൽക്കട", wall: "#f3b7c6", side: "#e39db0", sign: "#5b2a86", roof: "#3f8fd0" }, barber: { text: "ബാർബർ ഷോപ്പ്", wall: "#bfe3f2", side: "#a5d0e3", sign: "#c22f2f", roof: "#c9502f" } };
const Shop = ({ kind }: { kind: "tailor" | "barber" }) => {
  const { text, wall, side, sign, roof } = SHOPS[kind];
  const g = useMemo(() => {
    const wood = "#7a4526";
    return merge([
      box([4.1, 2.8, 0.1], wall, [0, 1.4, -2.1], undefined, 0),
      box([4.1, 0.06, 2.1], "#c9b79a", [0, 0.0, -1.1], undefined, 0),
      ...[-2, 2].flatMap((x) => [box([0.1, 2.8, 1.9], side, [x, 1.4, -1.2], undefined, 0), box([0.14, 2.9, 0.14], wood, [x, 1.45, -0.22], undefined, 0.02)]),
      box([4.9, 0.1, 2.7], roof, [0, 3.05, -1.05], [0.13, 0, 0], 0.02),
      ...range(12).map((i) => box([0.06, 0.05, 2.7], sign, [-2.3 + i * 0.42, 3.11, -1.05], [0.13, 0, 0], 0)),
      ...(kind === "tailor"
        ? [
            box([3.6, 0.04, 0.04], "#5a5a66", [0, 2.04, -1.9], undefined, 0),
            ...["#e5322d", "#138a86", "#f2c230", "#7a3fb0", "#4fa83a"].flatMap((c, i) => blouse(-1.45 + i * 0.72, c)),
            // Sewing machine
            box([1.05, 0.05, 0.5], "#a8693a", [1.32, 0.76, -1.25], undefined, 0.01),
            ...[0.88, 1.76].map((x) => box([0.05, 0.75, 0.42], "#2b2a33", [x, 0.38, -1.25], undefined, 0)),
            box([0.42, 0.07, 0.17], "#23262e", [1.32, 0.82, -1.25], undefined, 0.02),
            box([0.1, 0.27, 0.13], "#23262e", [1.48, 0.95, -1.25], undefined, 0.02),
            box([0.4, 0.1, 0.13], "#23262e", [1.33, 1.1, -1.25], undefined, 0.03),
            box([0.07, 0.17, 0.09], "#f0b429", [1.16, 0.97, -1.25], undefined, 0.01),
            tube([0.11, 0.11, 0.04], "#f0b429", [1.58, 1.06, -1.25], [0, 0, Math.PI / 2]),
            // Rolls of cloth
            ...range(4).map((i) => tube([0.09, 0.09, 0.8], ["#ff8fb0", "#4fb8d8", "#ffd23c", "#6cc046"][i], [-1.75 + i * 0.2, 0.42, -1.75])),
          ]
        : [
            // Mirrors
            ...[-0.95, 0.95].flatMap((x) => [box([1.15, 1.15, 0.08], "#f0b429", [x, 1.72, -2.03], undefined, 0.03), box([0.99, 0.99, 0.1], "#e3f5fb", [x, 1.72, -2.02], undefined, 0), box([0.1, 0.9, 0.11], "#ffffff", [x - 0.2, 1.72, -2.015], [0, 0, -0.5], 0)]),
            box([3.4, 0.06, 0.4], wood, [0, 1.02, -1.88], undefined, 0),
            ...range(7).map((i) => tube([0.05, 0.05, 0.2], ["#4fb8d8", "#d8433c", "#4fa83a", "#ffd23c"][i % 4], [-1.4 + i * 0.46, 1.15, -1.88])),
            // Pole
            ...range(7).map((i) => tube([0.1, 0.1, 0.13], ["#d8332c", "#ffffff", "#2f6fb5"][i % 3], [2.02, 1.3 + i * 0.13, -0.02])),
            ball(0.12, "#f0b429", [2.02, 2.26, -0.02]),
            // Chair
            box([0.6, 0.14, 0.56], "#c22f2f", [1.25, 0.6, -1.1], undefined, 0.05),
            box([0.58, 0.72, 0.13], "#c22f2f", [1.25, 1.02, -1.4], [-0.1, 0, 0], 0.05),
            ...[-0.34, 0.34].map((d) => box([0.09, 0.08, 0.5], "#23262e", [1.25 + d, 0.84, -1.1], undefined, 0.02)),
            tube([0.07, 0.07, 0.5], "#b8bec8", [1.25, 0.28, -1.1]),
            tube([0.27, 0.3, 0.06], "#b8bec8", [1.25, 0.05, -1.1]),
          ]),
    ]);
  }, [kind, wall, side, sign, roof]);
  return (
    <group position={[0, 0, 0.2]}>
      <Toon geometry={g} vertexColors lineColor="#ffffff" />
      <Label text={text} position={[0, 2.58, -0.1]} height={kind === "barber" ? 0.29 : 0.4} color="#ffffff" back={sign} />
    </group>
  );
};

export const ToonBeard = ({ t, spot = "home", time = "morning", long = 0, far }: { t: number; spot?: BeardSpot; time?: ToonTime; long?: number; far?: number }) => {
  if (spot === "home" || spot === "school") return <Room kind={spot} />;
  if (spot === "road") return <Road t={t} time={time} long={long} />;
  if (spot === "river") return <ToonBridge t={t} spot="side" time={time} long={long} far={far} hair={<HairRoad long={long} wide={3.4} />} />;
  return (
    <>
      <ToonLane t={t} time={time} />
      <Shop kind={spot} />
    </>
  );
};
