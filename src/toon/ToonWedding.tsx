import { useMemo } from "react";
import { random } from "remotion";
import { Vector3 } from "three";
import { ball, box, merge, tube } from "../components/solid";
import { blob, join, limb, sheet, type V3 } from "./shapes";
import { Banana, Clouds, House, Palm, range, Sky } from "./ToonLane";
import { Toon, type ToonTime } from "./ToonStage";

/**
 * A Kerala wedding with a Sadya (story 24). What somebody complains about disappears.
 * "table": guests sit at z = 0 behind the long table, with `seat` and the prop "chair". "stage": people stand on the stage.
 */
export type WeddingSpot = "table" | "stage";
/** Dishes on a leaf. "curries" is all of the small ones, "leaf" the leaf with everything on it. */
export type Dish = "sambar" | "curries" | "pappadam" | "rice" | "banana" | "leaf";
export type SadyaLeaf = {
  x: number;
  /** The second at which a dish disappears. Below 0 it was gone before the shot. */
  gone?: Partial<Record<Dish, number>>;
  /** The second at which it comes back */
  back?: Partial<Record<Dish, number>>;
  /** Payasam: 0 is none, 1 a heap as high as a person. Two numbers let it grow during the shot. */
  payasam?: number | [number, number];
};
export type SadyaPlan = {
  leaves?: SadyaLeaf[];
  /** The second at which the roof flies away. Below 0 it was gone before. */
  roof?: number;
  /** Without the table */
  noTable?: boolean;
};

const TOP = 0.76;
const TABLE_Z = 0.64;
const RED = "#c22a35";
const GOLD = "#f3bd34";
const CREAM = "#fff3d6";
const ORANGE = "#ff8a1f";
const JASMINE = "#fffbe8";
const CURRIES = ["#f3dc7c", "#7fbf3f", "#fbf7e2", "#f5b920", "#d43f7f", "#6e3418", "#e8762a"];

/** A flower string hanging between two points */
const garland = (a: V3, b: V3, sag: number, n: number, colors: string[], r = 0.055) =>
  range(n + 1).map((i) => {
    const k = i / n;
    return ball(r, colors[i % colors.length], [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * sag, a[2] + (b[2] - a[2]) * k]);
  });

/** A little cloud and sparks where something disappeared */
export const Pop = ({ since, size = 1 }: { since: number; size?: number }) => {
  const g = useMemo(() => ({ puff: blob([0.05, 0.05, 0.05], [0, 0, 0], 14), spark: box([0.028, 0.028, 0.028], GOLD, [0, 0, 0], [0.6, 0.6, 0], 0) }), []);
  if (since < 0 || since > 0.5) return null;
  const k = since / 0.5;
  return (
    <group scale={size}>
      {range(12).map((i) => {
        const a = (i / 12) * Math.PI * 2 + random(`pop${i}`);
        const far = (0.05 + 0.2 * Math.sqrt(k)) * (0.7 + random(`pof${i}`) * 0.6);
        return (
          <group key={i} position={[Math.cos(a) * far, 0.04 + Math.abs(Math.sin(a * 1.7)) * 0.2 * Math.sqrt(k), Math.sin(a) * far * 0.8]} scale={Math.max(0.001, (1 - k) * (0.8 + random(`pos${i}`) * 0.7))}>
            {i % 3 ? <Toon geometry={g.puff} color="#ffffff" shadow={false} /> : <Toon geometry={g.spark} color="#ffd23c" shadow={false} />}
          </group>
        );
      })}
    </group>
  );
};

/** How big a dish is now: it swells a little and is gone, and jumps back in */
const sizeOf = (t: number, gone?: number, back?: number) => {
  if (back !== undefined && t >= back) return Math.min(1, (t - back) / 0.15) * (1 + 0.25 * Math.exp(-(t - back) * 8));
  if (gone === undefined || t < gone) return 1;
  if (gone < 0) return 0;
  const k = (t - gone) / 0.13;
  return k > 1 ? 0 : k < 0.4 ? 1 + k * 0.6 : 1.24 * (1 - (k - 0.4) / 0.6);
};

/** Outline of the payasam: a soft mountain with drips at its foot */
const heapR = (w: number, a: number) => {
  const drip = Math.max(0, 1 - w * 1.6) * (0.05 * Math.sin(a * 7) + 0.035 * Math.sin(a * 11 + 1));
  return w > 0.999 ? 0.001 : 0.5 * Math.sqrt(1 - w) * (1 - 0.28 * Math.sin(w * Math.PI)) + drip * 0.9 + 0.012 * Math.sin(w * 19 + Math.sin(a * 2)) * (1 - w);
};

const useFood = () =>
  useMemo(() => {
    const half = (u: number) => 0.18 * Math.sqrt(Math.max(0, 1 - Math.abs(u * 2 - 1) ** 3.4));
    return {
      leaf: sheet((u, w) => new Vector3((u - 0.5) * 0.76, 0.012 + Math.abs(w - 0.5) * 0.03 + Math.sin(u * 40) * 0.0015, (w - 0.5) * 2 * half(u)), 40, 8),
      rib: limb([[-0.38, 0.018, 0], [0, 0.014, 0], [0.38, 0.018, 0]], [0.007, 0.007, 0.004]),
      rice: join([blob([0.115, 0.07, 0.085], [0, 0.035, -0.055]), blob([0.07, 0.05, 0.06], [0.06, 0.035, -0.03]), blob([0.06, 0.05, 0.05], [-0.065, 0.03, -0.04])]),
      sambar: merge([
        ball(0.001, "#b5521b", [0, 0, 0]),
        ...([[0, 0.098, -0.05, 0.07], [0.055, 0.075, 0.0, 0.045], [-0.05, 0.07, -0.005, 0.045], [0.0, 0.045, 0.035, 0.06]] as const).map(([x, y, z, r]) => tube([r, r * 1.12, 0.022], "#c9621c", [x, y, z], [z > 0 ? 0.5 : 0.15, 0, x * -2])),
        ...([[0.02, 0.116, -0.04], [-0.035, 0.114, -0.06], [0.03, 0.07, 0.04]] as const).map(([x, y, z], i) => box([0.028, 0.02, 0.024], ["#e8a03a", "#6fa83a", "#d8433c"][i], [x, y, z], [0, i, 0.2], 0.006)),
      ]),
      curries: CURRIES.map((c, i) => merge([ball(0.034, c, [0, 0.004, 0], true), ball(0.02, c, [0.024, 0.008, 0.01], true), ball(0.02, c, [-0.022, 0.008, 0.008], true), ball(0.006, i % 2 ? "#3d6b22" : "#5a2a12", [0.006, 0.038, 0.008])])),
      pappadam: merge([tube([0.088, 0.084, 0.012], "#f6c65a", [0, 0, 0]), ...range(7).map((i) => ball(0.014, "#ffdf8a", [Math.cos(i * 0.9) * 0.05 * (i ? 1 : 0), 0.004, Math.sin(i * 0.9) * 0.05]))]),
      banana: limb([[-0.055, 0.03, 0.01], [0, 0.03, -0.015], [0.06, 0.035, 0.01]], [0.012, 0.024, 0.01]),
      tumbler: merge([tube([0.036, 0.03, 0.1], "#cfdbe3", [0, 0.05, 0]), tube([0.031, 0.031, 0.004], "#8fd4f5", [0, 0.1, 0])]),
      // One unit high and about one wide
      heap: join(
        [
          sheet((u, w) => { const a = u * Math.PI * 2; const r = heapR(w, a); return new Vector3(Math.sin(a) * r, w * w * (3 - 2 * w) * 0.35 + w * 0.65, Math.cos(a) * r); }, 72, 30, true),
          ...range(46).map((i) => {
            const w = 0.1 + random(`cy${i}`) * 0.78;
            const a = random(`ca${i}`) * Math.PI * 2;
            const r = heapR(w, a);
            const at: V3 = [Math.sin(a) * r, w * w * (3 - 2 * w) * 0.35 + w * 0.65, Math.cos(a) * r];
            return i % 3 ? blob([0.046, 0.022, 0.026], at, 10) : blob([0.026, 0.022, 0.026], at, 10);
          }),
          blob([0.045, 0.02, 0.03], [0, 1, 0.01], 10),
        ],
        ["#ffe0ae", ...range(46).map((i) => (i % 3 ? "#e08a2a" : "#6e2417")), "#e08a2a"],
      ),
    };
  }, []);

const Leaf = ({ plan, t, length, food }: { plan: SadyaLeaf; t: number; length: number; food: ReturnType<typeof useFood> }) => {
  const { gone = {}, back = {}, payasam = 0 } = plan;
  const leaf = sizeOf(t, gone.leaf, back.leaf);
  const of = (d: Dish) => sizeOf(t, gone[d], back[d]);
  const k = Math.min(1, Math.max(0, t / Math.max(0.3, length - 0.15)));
  const heap = Array.isArray(payasam) ? payasam[0] + (payasam[1] - payasam[0]) * (1 - (1 - k) ** 2) : payasam;
  const wobble = Array.isArray(payasam) ? 1 + Math.sin(t * 17) * 0.025 : 1;
  const dish = (d: Dish, at: V3, size = 1) => <group position={at}>{[gone[d], back[d]].map((s, i) => (s === undefined ? null : <Pop key={i} since={t - s} size={size} />))}</group>;
  return (
    <group position={[plan.x, TOP, TABLE_Z]}>
      <group position={[0.42, 0, -0.12]}>
        <Toon geometry={food.tumbler} vertexColors lineColor="#ffffff" />
      </group>
      {dish("leaf", [0, 0.02, 0], 1.8)}
      {leaf > 0.01 ? (
        <group scale={leaf}>
          <Toon geometry={food.leaf} color="#3f9b3c" />
          <Toon geometry={food.rib} color="#a9d86a" />
          {heap < 0.12 && of("rice") > 0.01 ? (
            <group scale={of("rice")}>
              <Toon geometry={food.rice} color="#fffdf4" />
            </group>
          ) : null}
          {heap < 0.12 && of("sambar") > 0.01 ? (
            <group scale={of("sambar")}>
              <Toon geometry={food.sambar} vertexColors lineColor="#ffffff" />
            </group>
          ) : null}
          {food.curries.map((g, i) => {
            const s = sizeOf(t, gone.curries === undefined ? undefined : gone.curries < 0 ? -1 : gone.curries + i * 0.09, back.curries);
            const at: V3 = [-0.27 + i * 0.09, 0.022, 0.095 - Math.abs(i - 3) * 0.006];
            return (
              <group key={i} position={at}>
                {s > 0.01 ? (
                  <group scale={s}>
                    <Toon geometry={g} vertexColors lineColor="#ffffff" />
                  </group>
                ) : null}
                {gone.curries !== undefined && gone.curries >= 0 ? <Pop since={t - gone.curries - i * 0.09} size={0.45} /> : null}
              </group>
            );
          })}
          <group position={[-0.225, 0.05, -0.06]} rotation={[0.35, 0, 0.25]} scale={Math.max(0.001, of("pappadam"))}>
            <Toon geometry={food.pappadam} vertexColors lineColor="#ffffff" />
          </group>
          <group position={[0.235, 0.0, -0.06]} rotation={[0, 0.4, 0]} scale={Math.max(0.001, of("banana"))}>
            <Toon geometry={food.banana} color="#ffd83a" />
          </group>
        </group>
      ) : null}
      {dish("sambar", [0, 0.08, 0])}
      {dish("pappadam", [-0.225, 0.05, -0.06], 0.8)}
      {dish("rice", [0, 0.05, 0])}
      {heap > 0.005 ? (
        <group position={[0, 0.015, -0.01]} scale={[(0.2 + heap * 0.62) * wobble, (0.09 + heap * 1.02) / wobble, (0.17 + heap * 0.4) * wobble]}>
          <Toon geometry={food.heap} vertexColors lineColor="#ffffff" />
        </group>
      ) : null}
    </group>
  );
};

/** Long table with a white cloth. `from` and `to` are its ends. */
const Table = ({ from, to, z = TABLE_Z }: { from: number; to: number; z?: number }) => {
  const g = useMemo(() => {
    const [w, x] = [to - from, (from + to) / 2];
    return merge([
      box([w, 0.04, 0.56], "#fffdf6", [x, TOP - 0.02, z], undefined, 0.012),
      box([w - 0.02, TOP - 0.05, 0.5], "#fdf3dc", [x, (TOP - 0.05) / 2, z], undefined, 0),
      box([w, 0.07, 0.565], RED, [x, TOP - 0.09, z], undefined, 0),
      box([w, 0.02, 0.57], GOLD, [x, TOP - 0.14, z], undefined, 0),
      ...range(Math.round(w / 0.62)).flatMap((i) => {
        const a = from + (i / Math.round(w / 0.62)) * w;
        return garland([a, TOP - 0.14, z + 0.29], [a + w / Math.round(w / 0.62), TOP - 0.14, z + 0.29], 0.16, 9, [ORANGE, GOLD], 0.026);
      }),
    ]);
  }, [from, to, z]);
  return <Toon geometry={g} vertexColors lineColor="#ffffff" />;
};

const STAGE_Z = -4.6;
const STAGE_Y = 0.34;
const useHall = () =>
  useMemo(
    () => ({
      grass: sheet((u, w) => new Vector3((u - 0.5) * 160, -0.01, 30 - w * 110), 2, 2),
      carpet: sheet((u, w) => new Vector3((u - 0.5) * 11.5, 0.012, 6 - w * 13), 2, 2),
      runner: sheet((u, w) => new Vector3((u - 0.5) * 1.5, 0.02, 0.2 - w * 4), 2, 2),
      hills: join(range(13).map((i) => blob([9, 4.5 + (i % 3) * 1.6, 3], [-54 + i * 9, 0, -46], 24)), range(13).map((i) => ["#5fae58", "#74bd62", "#4f9f58"][i % 3])),
      stage: merge([
        box([4.6, STAGE_Y, 2.7], "#a8323a", [0, STAGE_Y / 2, STAGE_Z], undefined, 0.02),
        box([4.64, 0.06, 2.74], GOLD, [0, STAGE_Y - 0.05, STAGE_Z], undefined, 0.01),
        box([1.5, 0.17, 0.4], "#a8323a", [0, 0.085, STAGE_Z + 1.5], undefined, 0.02),
        // Backdrop
        box([4.3, 2.65, 0.1], "#8e1f4d", [0, STAGE_Y + 1.32, STAGE_Z - 1.2], undefined, 0.02),
        ...range(9).map((i) => box([0.24, 2.6, 0.06], i % 2 ? "#b32c62" : "#d6487c", [-1.92 + i * 0.48, STAGE_Y + 1.3, STAGE_Z - 1.14], undefined, 0.02)),
        ...[-2.15, 2.15].flatMap((x) => [tube([0.1, 0.12, 2.8], GOLD, [x, STAGE_Y + 1.4, STAGE_Z - 1]), ball(0.16, ORANGE, [x, STAGE_Y + 2.85, STAGE_Z - 1]), tube([0.17, 0.17, 0.12], RED, [x, STAGE_Y + 0.1, STAGE_Z - 1])]),
        box([4.7, 0.2, 0.2], GOLD, [0, STAGE_Y + 2.7, STAGE_Z - 1], undefined, 0.03),
        ...range(6).flatMap((i) => garland([-2.1 + i * 0.7, STAGE_Y + 2.62, STAGE_Z - 0.88], [-1.4 + i * 0.7, STAGE_Y + 2.62, STAGE_Z - 0.88], 0.3, 10, [ORANGE, GOLD], 0.05)),
        ...range(7).flatMap((i) => garland([-1.8 + i * 0.6, STAGE_Y + 2.3 + (i % 2) * 0.1, STAGE_Z - 1.02], [-1.8 + i * 0.6, STAGE_Y + 1.35, STAGE_Z - 1.02], 0, 9, [JASMINE, JASMINE, ORANGE], 0.045)),
        // Golden sofa
        box([1.5, 0.3, 0.55], RED, [0, STAGE_Y + 0.32, STAGE_Z - 0.7], undefined, 0.06),
        box([1.6, 0.85, 0.12], RED, [0, STAGE_Y + 0.72, STAGE_Z - 0.95], undefined, 0.05),
        ...[-0.82, 0.82].map((x) => box([0.12, 0.6, 0.6], GOLD, [x, STAGE_Y + 0.32, STAGE_Z - 0.7], undefined, 0.04)),
        box([1.76, 0.1, 0.16], GOLD, [0, STAGE_Y + 1.17, STAGE_Z - 0.95], undefined, 0.04),
        // Brass lamps
        ...[-1.65, 1.65].flatMap((x) => [
          tube([0.05, 0.19, 0.1], "#e0a02c", [x, STAGE_Y + 0.05, STAGE_Z + 0.75]),
          tube([0.028, 0.034, 0.85], "#e0a02c", [x, STAGE_Y + 0.5, STAGE_Z + 0.75]),
          tube([0.17, 0.07, 0.06], "#e0a02c", [x, STAGE_Y + 0.95, STAGE_Z + 0.75]),
          tube([0.004, 0.035, 0.22], "#e0a02c", [x, STAGE_Y + 1.08, STAGE_Z + 0.75]),
          ...range(5).map((i) => ball(0.026, "#ffe04a", [x + Math.cos(i * 1.257) * 0.14, STAGE_Y + 1.01, STAGE_Z + 0.75 + Math.sin(i * 1.257) * 0.14])),
        ]),
      ]),
      // The roof with its posts: all of it flies away together
      roof: merge([
        ...range(14).map((i) => box([0.8, 0.07, 9.4], [CREAM, RED, CREAM, GOLD][i % 4], [-5.2 + i * 0.8, 3.75 + Math.sin((i / 13) * Math.PI) * 0.75, -2.2], [0, 0, Math.cos((i / 13) * Math.PI) * 0.18], 0)),
        ...[2.3, -6.7].flatMap((z) => range(14).map((i) => tube([0.4, 0.4, 0.06], [RED, GOLD][i % 2], [-5.2 + i * 0.8, 3.66 + Math.sin((i / 13) * Math.PI) * 0.75, z], [Math.PI / 2, 0, 0], 20))),
        ...[-5.4, 5.4].flatMap((x) => [2.1, -2.2, -6.5].flatMap((z) => range(6).map((i) => tube([0.09, 0.09, 0.64], i % 2 ? CREAM : RED, [x, 0.32 + i * 0.64, z])))),
        ...range(9).flatMap((i) => garland([-5.2 + i * 1.16, 3.72 + Math.sin((i / 9) * Math.PI) * 0.6, 2.36], [-4.04 + i * 1.16, 3.72 + Math.sin(((i + 1) / 9) * Math.PI) * 0.6, 2.36], 0.42, 12, [ORANGE, GOLD], 0.06)),
        ...range(10).flatMap((i) => garland([-4.9 + i * 1.09, 3.75 + Math.sin((i / 9) * Math.PI) * 0.6, -2.5], [-4.9 + i * 1.09, 3.0 + Math.sin((i / 9) * Math.PI) * 0.6, -2.5], 0, 7, [JASMINE, ORANGE], 0.05)),
      ]),
      buckets: merge([-2.6, 2.7].flatMap((x) => [tube([0.2, 0.16, 0.3], "#c3d0d8", [x, 0.92, -2.3]), tube([0.17, 0.17, 0.02], x < 0 ? "#c9621c" : "#fbf7e2", [x, 1.07, -2.3])])),
    }),
    [],
  );

export const ToonWedding = ({ t, spot = "table", time, plan = {}, since, length }: { t: number; spot?: WeddingSpot; time: ToonTime; plan?: SadyaPlan; since: number; length: number }) => {
  const g = useHall();
  const food = useFood();
  const { leaves = [], roof, noTable } = plan;
  const up = roof === undefined ? 0 : roof < 0 ? 99 : Math.max(0, since - roof);
  const stage = spot === "stage";
  return (
    <>
      <Sky time={time} />
      <Clouds t={t} time={time} />
      <group position={stage ? [0, -STAGE_Y, -STAGE_Z - 0.55] : [0, 0, 0]}>
        <Toon geometry={g.hills} vertexColors lineColor="#ffffff" shadow={false} />
        <Toon geometry={g.grass} color="#8fcf4d" shadow={false} />
        <Toon geometry={g.carpet} color="#e9c98f" shadow={false} />
        <Toon geometry={g.runner} color="#d0404a" shadow={false} />
        <Toon geometry={g.stage} vertexColors lineColor="#ffffff" />
        {up < 1.4 ? (
          <group position={[Math.sin(up * 9) * 0.12 * Math.min(1, up * 4) + up * up * 1.5, up * up * 11, -up * up * 3]} rotation={[Math.sin(up * 7) * 0.06 * Math.min(1, up * 3), 0, -up * up * 0.35]}>
            <Toon geometry={g.roof} vertexColors lineColor="#ffffff" shadow={false} />
          </group>
        ) : null}
        <Palm seed="p3" height={6.4} bend={0.8} position={[5.2, 0, -9]} />
        <Palm seed="p4" height={7} bend={-0.6} position={[-4.4, 0, -9.6]} />
        <Palm seed="p1" height={5.6} bend={0.5} position={[1.4, 0, -10.5]} />
        <Palm seed="p2" height={5.8} bend={-0.7} position={[-8.2, 0, -8]} />
        <Banana seed="b1" position={[-3.5, 0, -7.6]} />
        <Banana seed="b2" position={[3.6, 0, -7.4]} />
        <House position={[-12, 0, -17]} turn={0.4} wall="#bfe0c9" door="#8a4a26" />
        <House position={[12, 0, -19]} turn={-0.4} wall="#f2c9b4" door="#3f6f3a" />
        {stage ? null : (
          <>
            <Table from={-4.6} to={-1.5} z={-2.3} />
            <Table from={1.5} to={4.6} z={-2.3} />
            <Toon geometry={g.buckets} vertexColors lineColor="#ffffff" />
            {noTable ? null : <Table from={-3.4} to={3.4} />}
            {leaves.map((leaf) => (
              <Leaf key={leaf.x} plan={leaf} t={since} length={length} food={food} />
            ))}
          </>
        )}
      </group>
    </>
  );
};
