import { useMemo } from "react";
import { random } from "remotion";
import { Vector3 } from "three";
import { box, merge, tube } from "../components/solid";
import { blob, join, sheet, type V3 } from "./shapes";
import { Label } from "./things";
import { ToonCar } from "./ToonCar";
import { Banana, Clouds, Grass, House, Palm, range, Sky } from "./ToonLane";
import { Toon, type ToonTime } from "./ToonStage";

/** The long way home of story 22. The road goes from left to right through the origin and moves by `way` meters. */
export type RoadSpot =
  /** Yellow fields, round trees */
  | "field"
  /** Dry land with big round stones */
  | "rocks"
  /** Green hills with wind turbines */
  | "hills"
  /** Palms, houses, red earth */
  | "kerala"
  /** A blue train on the yellow fields. Somebody at the origin, at height 1, stands in its open door. */
  | "train"
  /** Yard where used cars are sold. It does not move. */
  | "yard";
export type RoadSign = { text: string; /** The second at which it passes the car */ at?: number; color?: string };

const LAND: Record<RoadSpot, { ground: string; verge: string; hills: string[] }> = {
  field: { ground: "#f4c92f", verge: "#9ccb4a", hills: ["#cfd46a", "#b9cb5c", "#dcd97c"] },
  train: { ground: "#f4c92f", verge: "#b9a58c", hills: ["#cfd46a", "#b9cb5c", "#dcd97c"] },
  rocks: { ground: "#dfa164", verge: "#c98850", hills: ["#c77f4e", "#b66f45", "#d5925c"] },
  hills: { ground: "#7cc65a", verge: "#a6d860", hills: ["#4fa35c", "#62b565", "#43924f"] },
  kerala: { ground: "#8fcf4d", verge: "#d9733f", hills: ["#5fae58", "#74bd62", "#4f9f58"] },
  yard: { ground: "#e3c08a", verge: "#e3c08a", hills: ["#cfd46a", "#b9cb5c", "#dcd97c"] },
};
/** The things beside the road come again after so many meters */
const LOOP = 72;
const wrap = (x: number, way: number) => ((((x - way + LOOP / 2) % LOOP) + LOOP) % LOOP) - LOOP / 2;

const tree = (i: number) =>
  join([tube([0.13, 0.19, 1.7], "#8a5a34", [0, 0.85, 0]), blob([1.25, 1.05, 1.1], [0, 2.4, 0], 18), blob([0.8, 0.7, 0.8], [0.85, 2.05, 0.2], 14), blob([0.75, 0.65, 0.8], [-0.8, 2.1, 0.1], 14)], ["#8a5a34", ...(i % 2 ? ["#5fa63c", "#6fb648", "#549a36"] : ["#7ab648", "#8ac455", "#69a63d"])]);
const stones = (i: number) =>
  join([blob([1.5, 1.05, 1.1], [0, 0.7, 0], 14), blob([1, 0.85, 0.9], [1.35, 0.5, 0.35], 12), blob([0.85, 0.72, 0.75], [-0.1, 2.15 + (i % 2) * 0.1, 0], 12), blob([0.4, 0.34, 0.4], [-1.5, 0.25, 0.6], 10)], ["#b9785a", "#a86a4e", "#c78865", "#9c6148"]);
const hay = () => merge([tube([0.05, 0.85, 1.3], "#d9a43a", [0, 0.65, 0]), tube([0.9, 0.9, 0.12], "#c08c2c", [0, 0.07, 0])]);
const mast = () => merge([tube([0.09, 0.2, 7], "#f7f7f2", [0, 3.5, 0]), box([0.34, 0.34, 0.7], "#e2e6ea", [0, 7.05, 0.1], undefined, 0.06)]);
const blades = () => merge([0, 1, 2].map((i) => box([0.24, 3, 0.05], "#ffffff", [Math.sin((i * Math.PI * 2) / 3) * 1.55, Math.cos((i * Math.PI * 2) / 3) * 1.55, 0], [0, 0, (-i * Math.PI * 2) / 3], 0.02)));

const Scenery = ({ spot, way, t }: { spot: RoadSpot; way: number; t: number }) => {
  const g = useMemo(() => ({ trees: [tree(0), tree(1)], stones: [stones(0), stones(1)], hay: hay(), mast: mast(), blades: blades() }), []);
  const Plain = (geometry: ReturnType<typeof merge>) => <Toon geometry={geometry} vertexColors lineColor="#ffffff" />;
  const row = (n: number, z: number, deep: number, seed: string) =>
    range(n).map((i) => ({ i, x: wrap((i + random(`${seed}x${i}`) * 0.6) * (LOOP / n), way), z: z - random(`${seed}z${i}`) * deep, turn: random(`${seed}t${i}`) * 6, size: 0.8 + random(`${seed}s${i}`) * 0.5 }));
  if (spot === "kerala")
    return (
      <>
        {row(12, -5, 7, "palm").map(({ i, x, z }) => <Palm key={i} seed={`p${(i % 6) + 1}`} height={5 + (i % 4)} bend={i % 2 ? 0.6 : -0.5} position={[x, 0, z]} />)}
        {row(9, -3.4, 0.8, "ban").map(({ i, x, z }) => <Banana key={i} seed={`b${(i % 2) + 1}`} position={[x, 0, z]} />)}
        {row(3, -11, 2, "house").map(({ i, x, z }) => <House key={i} position={[x, 0, z]} turn={0} wall={["#f6e3b4", "#bfe0c9", "#f2c9b4"][i]} />)}
      </>
    );
  return (
    <>
      {spot === "rocks"
        ? row(13, -4.6, 13, "stone").map(({ i, x, z, size, turn }) => <group key={i} position={[x, 0, z]} rotation={[0, (turn % 1) - 0.5, 0]} scale={size * 1.15}>{Plain(g.stones[i % 2])}</group>)
        : row(spot === "yard" ? 8 : 11, spot === "yard" ? -9 : -5, 12, "tree").map(({ i, x, z, size }) => <group key={i} position={[x, 0, z]} scale={size}>{Plain(g.trees[i % 2])}</group>)}
      {spot === "field" || spot === "train" ? row(7, -4, 5, "hay").map(({ i, x, z, size }) => <group key={i} position={[x, 0, z]} scale={size}>{Plain(g.hay)}</group>) : null}
      {spot === "hills"
        ? row(6, -12, 7, "mill").map(({ i, x, z }) => (
            <group key={i} position={[x, 0, z]}>
              {Plain(g.mast)}
              <group position={[0, 7.05, 0.5]} rotation={[0, 0, -t * 1.7 - i]}>{Plain(g.blades)}</group>
            </group>
          ))
        : null}
      {spot === "yard" ? null : row(22, -2.75, 0.5, "grass").map(({ i, x, z, size }) => <Grass key={i} seed={`g${i % 5}`} at={[x, 0, z]} size={size * 0.9} blades={12} />)}
    </>
  );
};

const makeCoach = () => {
  const [blue, light, dark] = ["#2f6fb5", "#8fc4ea", "#26324a"];
  const part = (x: number, w: number) => [
    box([w, 1.15, 0.12], blue, [x, 1.5, -0.5], undefined, 0),
    box([w, 0.2, 0.14], light, [x, 2.05, -0.5], undefined, 0),
    box([w, 0.42, 0.12], blue, [x, 3.2, -0.5], undefined, 0),
    ...range(Math.round(w / 1.25)).flatMap((i) => {
      const at = x - w / 2 + 0.62 + i * 1.25;
      return [...(i < Math.round(w / 1.25) - 1 ? [box([0.36, 0.95, 0.12], blue, [at + 0.62, 2.55, -0.5], undefined, 0)] : []), ...[0, 1, 2].map((k) => box([0.85, 0.03, 0.04], "#dfe6ec", [at, 2.32 + k * 0.24, -0.47], undefined, 0))];
    }),
  ];
  return merge([
    ...part(-4.35, 7.5),
    ...part(4.35, 7.5),
    box([1.4, 0.42, 0.14], blue, [0, 3.2, -0.5], undefined, 0),
    ...[-0.64, 0.64].map((x) => box([0.12, 2.4, 0.14], light, [x, 2.1, -0.5], undefined, 0)),
    box([16.4, 0.16, 2.4], "#c3ccd4", [0, 3.48, -1.55], undefined, 0.05),
    box([16.2, 2.6, 0.1], dark, [0, 2.15, -1.7], undefined, 0),
    box([16.2, 0.14, 1.5], "#5a6170", [0, 0.92, -1.1], undefined, 0),
    ...[-0.62, 0.62].map((x) => tube([0.025, 0.025, 1.3], "#ffd23c", [x, 1.75, -0.38])),
    box([1.15, 0.05, 0.3], "#8a8f99", [0, 0.72, -0.32], undefined, 0),
    ...[-6.4, -4.9, 4.9, 6.4].map((x) => tube([0.4, 0.4, 0.14], "#4a4652", [x, 0.42, -0.6], [Math.PI / 2, 0, 0])),
  ]);
};
const makeFlags = () =>
  merge([-1, 1].flatMap((s) => [
    tube([0.05, 0.06, 4.6], "#d8dde2", [s * 4.4, 2.3, -3]),
    ...range(15).map((i) => {
      const k = i / 14;
      return box([0.3, 0.3, 0.02], ["#e8302c", "#ffd23c", "#2f8fe0", "#4fa83a"][i % 4], [s * 4.4 * (1 - k), 4.4 - Math.sin(k * Math.PI) * 0.75 + k * 0.5, -3], [0, 0, Math.PI / 4], 0);
    }),
  ]).concat(tube([0.05, 0.06, 5.1], "#d8dde2", [0, 2.55, -4.75])));
const makeOffice = () =>
  merge([
    box([4.2, 2.3, 2], "#f6d9a8", [0, 1.15, -6], undefined, 0.02),
    box([4.7, 0.16, 2.7], "#c0452f", [0, 2.38, -5.8], undefined, 0.03),
    box([0.9, 1.8, 0.06], "#2f6f8a", [1.2, 0.9, -4.98], undefined, 0),
    box([1.5, 0.9, 0.06], "#8fc4ea", [-0.8, 1.35, -4.98], undefined, 0),
  ]);
const makePosts = () => merge([-1.15, 1.15].flatMap((x) => range(7).map((i) => tube([0.07, 0.07, 0.34], i % 2 ? "#ffffff" : "#d8332c", [x, 0.17 + i * 0.34, -0.1]))));

export const ToonRoad = ({ t, spot = "field", time, way, sign, signWay = 0, since }: { t: number; spot?: RoadSpot; time: ToonTime; way: number; sign?: RoadSign; signWay?: number; since: number }) => {
  const land = LAND[spot];
  const g = useMemo(
    () => ({
      ground: sheet((u, w) => new Vector3((u - 0.5) * 160, -0.02, 16 - w * 76), 2, 2),
      road: sheet((u, w) => new Vector3((u - 0.5) * 120, 0, 2.1 - w * 4.2), 2, 2),
      verge: sheet((u, w) => new Vector3((u - 0.5) * 120, -0.01, 2.75 - w * 5.5), 2, 2),
      dashes: merge(range(25).map((i) => box([1.5, 0.006, 0.1], "#fff6e2", [(i - 12) * 3.6, 0.004, 1.25], undefined, 0))),
      sleepers: merge(range(60).map((i) => box([0.24, 0.08, 2.2], "#7a5236", [(i - 30) * 0.72, 0.04, -0.9], undefined, 0))),
      rails: merge([-0.25, -1.5].map((z) => box([60, 0.1, 0.09], "#9aa2ac", [0, 0.12, z], undefined, 0))),
      hills: join(range(13).map((i) => blob([11, 3.4 + (i % 3) * 1.7, 3], [-60 + i * 10, 0, -48], 22)), range(13).map((i) => land.hills[i % 3])),
      coach: makeCoach(), flags: makeFlags(), office: makeOffice(), posts: makePosts(),
    }),
    [land],
  );
  const Plain = (geometry: ReturnType<typeof merge>, shadow = true) => <Toon geometry={geometry} vertexColors lineColor="#ffffff" shadow={shadow} />;
  const train = spot === "train";
  const yard = spot === "yard";
  const moved = train ? since * 13 : way;
  return (
    <>
      <Sky time={time} />
      <Clouds t={t} time={time} />
      {Plain(g.hills, false)}
      <Toon geometry={g.ground} color={land.ground} shadow={false} />
      <Toon geometry={g.verge} color={land.verge} shadow={false} />
      <Scenery spot={spot} way={moved} t={t} />
      {yard ? (
        <>
          {Plain(g.office)}
          {Plain(g.flags)}
          <Label text="आधी कीमत!" position={[0, 3.05, -4.5]} height={0.85} color="#ffffff" back="#c0302a" />
          <ToonCar plan={{ x: -3.4, z: -2.6, turn: -0.9, color: "#2f8fe0" }} t={0} now={0} />
          <ToonCar plan={{ x: 3.5, z: -2.7, turn: -2.2, color: "#ffc21f" }} t={0} now={0} />
        </>
      ) : train ? (
        <>
          <group position={[-(moved % 0.72), 0, 0]}>{Plain(g.sleepers, false)}</group>
          {Plain(g.rails, false)}
          <group position={[0, Math.sin(t * 17) * 0.012, 0]}>{Plain(g.coach)}</group>
        </>
      ) : (
        <>
          <Toon geometry={g.road} color="#7b7785" shadow={false} />
          <group position={[-(moved % 3.6), 0, 0]}>{Plain(g.dashes, false)}</group>
        </>
      )}
      {sign ? (
        <group position={[signWay - way, 0, -2.6]}>
          {Plain(g.posts)}
          <Label text={sign.text} position={[0, 2.35, 0]} height={0.5} color="#ffffff" back={sign.color ?? "#1f5fa8"} />
        </group>
      ) : null}
    </>
  );
};

/** Rain that falls around the origin */
export const Rain = ({ t }: { t: number }) => {
  const g = useMemo(
    () => merge(range(520).map((i) => box([0.012, 0.34 + random(`rl${i}`) * 0.3, 0.012], "#ffffff", [(random(`rx${i}`) - 0.5) * 13, (i / 520) * 14 - 1, 4.5 - random(`rz${i}`) * 11], [0, 0, 0.09], 0))),
    [],
  );
  return (
    <mesh geometry={g} position={[0, -((t * 13) % 7), 0]}>
      <meshBasicMaterial color="#dff1ff" transparent opacity={0.62} depthWrite={false} />
    </mesh>
  );
};
