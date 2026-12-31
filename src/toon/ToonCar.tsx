import { type ReactNode, useEffect, useMemo } from "react";
import { random } from "remotion";
import { Float32BufferAttribute } from "three";
import { ball, box, merge, tube } from "../components/solid";
import { paint, type V3 } from "./shapes";
import { Label } from "./things";
import { Toon } from "./ToonStage";
import { Puff } from "./Well";

/** The car that loses a part at every border (story 22). It looks toward +x and stands on the ground at the origin. The driver sits at `DRIVER`. */
export const CAR_PARTS = { bumper: 1, doors: 1, roof: 1, engine: 1 };
export type CarPart = keyof typeof CAR_PARTS;
export const DRIVER: V3 = [-0.2, 0.31, 0.27];
export type CarPlan = {
  x?: number;
  z?: number;
  /** Its height. Two numbers let it fall from second `fallAt` (0), for `fallFor` seconds (0.4), faster and faster. */
  y?: number | [number, number];
  fallAt?: number;
  fallFor?: number;
  /** The nose goes up or down, in radians */
  tilt?: number;
  turn?: number;
  /** Already gone */
  lost?: CarPart[];
  /** Goes now, `at` seconds into the shot (0.5) */
  falls?: CarPart;
  at?: number;
  /** How much of the new paint the rain has washed off, 0 to 1. Two numbers wash it from second `washAt` (0.2) for `washFor` seconds (1.4). */
  wash?: number | [number, number];
  washAt?: number;
  washFor?: number;
  /** The old name on the car, which the paint covered */
  named?: boolean;
  /** Meters for each second: the road moves, the car stays in the picture. Two numbers: it slows down after `at`. */
  speed?: number | [number, number];
  /** The rooster horn sounds at this second */
  honk?: number;
  /** Color of the new paint */
  color?: string;
};
const STOPS = 1.1;
/** Meters that the car has gone at `t` seconds of the shot */
export const carWay = ({ speed = 0, at = 0.5 }: CarPlan, t: number) => {
  if (!Array.isArray(speed)) return speed * t;
  const s = Math.max(0, t - at);
  const k = Math.min(s, STOPS);
  return speed[0] * Math.min(t, at) + speed[0] * k + ((speed[1] - speed[0]) * k * k) / (2 * STOPS) + speed[1] * Math.max(0, s - STOPS);
};

/** Height of the car at `t` seconds of the shot. In the water it goes down too far first and comes back up. */
export const carHeight = ({ y = 0, fallAt = 0, fallFor = 0.4 }: CarPlan, t: number) => {
  if (!Array.isArray(y)) return y;
  const s = t - fallAt;
  if (s < 0) return y[0];
  if (s < fallFor) return y[0] + (y[1] - y[0]) * (s / fallFor) ** 2;
  return y[1] - Math.sin((s - fallFor) * 7) * Math.exp(-(s - fallFor) * 2.2) * 0.35;
};

const NEW = "#e8302c";
const OLD = "#a9b893";
const [CHROME, DARK, RUBBER, SEAT] = ["#dfe6ec", "#3a3a42", "#26242a", "#8a5a3a"];

/** The paint runs down in long drops, and the old color with its rust comes out */
const paintSkin = (wash: number, color: string) =>
  paint(512, 512, (c) => {
    c.fillStyle = OLD;
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 34; i++) {
      c.fillStyle = i % 3 ? "#95673f" : "#c3cdb0";
      c.beginPath();
      c.ellipse(random(`rx${i}`) * 512, random(`ry${i}`) * 512, 5 + random(`rr${i}`) * 17, 4 + random(`rs${i}`) * 9, random(`rt${i}`) * 3, 0, 7);
      c.fill();
    }
    if (wash >= 1) return;
    c.fillStyle = color;
    const n = 26;
    const edge = (i: number) => wash * 640 - 90 * wash + (random(`edge${i % n}`) - 0.5) * 230 * Math.sin(wash * Math.PI);
    c.beginPath();
    c.moveTo(0, 512);
    for (let i = 0; i < n; i++) {
      const x = (i / n) * 512;
      const y = wash ? edge(i) : -4;
      c.lineTo(x, y);
      c.lineTo(x + 512 / n, y);
    }
    c.lineTo(512, 512);
    c.fill();
    if (!wash) return;
    // Drops that still run down over the old color
    for (let i = 0; i < 16; i++) {
      const x = random(`dx${i}`) * 512;
      const y = random(`dy${i}`) * Math.max(0, wash * 520);
      c.fillRect(x, y, 5, (1 - wash) * 150);
    }
  });

const skinned = (parts: ReturnType<typeof box>[]) => {
  const g = merge(parts);
  const p = g.getAttribute("position");
  const uv = new Float32BufferAttribute(new Float32Array(p.count * 2), 2);
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i) * 0.6) / 4 + 0.5, Math.min(0.995, Math.max(0.005, (p.getY(i) - 0.2) / 1.65)));
  g.setAttribute("uv", uv);
  return g;
};
const P = "#ffffff";
const makeBody = () => ({
  skin: skinned([
    // Front with the bonnet, back with the boot, and the sill between them
    box([1.05, 0.56, 1.5], P, [1.28, 0.66, 0], undefined, 0.09),
    box([1.02, 0.1, 1.36], P, [1.24, 0.95, 0], [0, 0, -0.05], 0.04),
    box([0.78, 0.6, 1.5], P, [-1.42, 0.68, 0], undefined, 0.09),
    box([0.7, 0.08, 1.36], P, [-1.42, 0.99, 0], undefined, 0.03),
    box([2, 0.12, 1.52], P, [-0.1, 0.25, 0], undefined, 0.03),
    // Round the wheels
    ...[1.2, -1.32].flatMap((x) => [-0.75, 0.75].map((z) => tube([0.45, 0.45, 0.08], P, [x, 0.42, z], [Math.PI / 2, 0, 0]))),
  ]),
  rest: merge([
    box([3.3, 0.1, 1.3], DARK, [-0.05, 0.22, 0], undefined, 0.02),
    ...[1.2, -1.32].flatMap((x) => [-0.76, 0.76].map((z) => tube([0.385, 0.385, 0.075], RUBBER, [x, 0.4, z], [Math.PI / 2, 0, 0]))),
    // Face of the car
    box([0.05, 0.24, 0.66], RUBBER, [1.81, 0.7, 0], undefined, 0.01),
    ...[-0.24, -0.08, 0.08, 0.24].map((z) => box([0.06, 0.2, 0.035], CHROME, [1.815, 0.7, z], undefined, 0)),
    ...[-0.54, 0.54].flatMap((z) => [
      tube([0.16, 0.16, 0.07], CHROME, [1.81, 0.72, z], [0, 0, Math.PI / 2]),
      tube([0.125, 0.125, 0.09], "#fff3b8", [1.815, 0.72, z], [0, 0, Math.PI / 2]),
    ]),
    ...[-0.6, 0.6].map((z) => box([0.05, 0.17, 0.15], "#ff7a2e", [-1.81, 0.74, z], undefined, 0.02)),
    // Inside: dashboard, wheel, seats
    box([0.2, 0.24, 1.36], RUBBER, [0.66, 0.92, 0], undefined, 0.03),
    tube([0.17, 0.17, 0.03], RUBBER, [0.2, 1.04, 0.36], [0, 0, 1.15]),
    tube([0.12, 0.12, 0.04], CHROME, [0.195, 1.045, 0.36], [0, 0, 1.15]),
    tube([0.02, 0.02, 0.4], RUBBER, [0.38, 0.96, 0.36], [0, 0, 1.15]),
    ...[-0.36, 0.36].flatMap((z) => [box([0.5, 0.14, 0.52], SEAT, [-0.32, 0.6, z], undefined, 0.04), box([0.13, 0.62, 0.52], SEAT, [-0.6, 0.94, z], [0, 0, 0.14], 0.04)]),
    box([0.13, 0.5, 1.3], SEAT, [-0.98, 0.9, 0], [0, 0, 0.12], 0.04),
  ]),
});
/** Side 1 is toward the camera */
const makeDoors = (z: number) => ({
  skin: skinned([-0.68, 0.33].flatMap((x) => [
    box([0.98, 0.7, 0.07], P, [x, 0.63, z * 0.745], undefined, 0.03),
    ...[-0.46, 0.46].map((d) => box([0.06, 0.8, 0.05], P, [x + d, 1.35, z * 0.72], undefined, 0)),
    box([0.98, 0.06, 0.05], P, [x, 1.75, z * 0.72], undefined, 0),
  ])),
  rest: merge([-0.68, 0.33].map((x) => box([0.17, 0.045, 0.05], CHROME, [x - 0.3, 0.84, z * 0.79], undefined, 0.01))),
});
const makeRoof = () =>
  skinned([
    box([1.95, 0.12, 1.5], P, [-0.24, 1.87, 0], undefined, 0.055),
    ...[-0.69, 0.69].flatMap((z) => [box([0.08, 0.92, 0.07], P, [0.8, 1.41, z], [0, 0, 0.17], 0), box([0.1, 0.92, 0.07], P, [-1.24, 1.41, z], [0, 0, -0.1], 0)]),
  ]);
const makeBumper = () => merge([box([0.13, 0.17, 1.66], CHROME, [1.89, 0.42, 0], undefined, 0.05), ...[-0.4, 0.4].map((z) => box([0.17, 0.24, 0.09], CHROME, [1.9, 0.45, z], undefined, 0.03))]);
const makeEngine = () =>
  merge([
    box([0.56, 0.38, 0.5], "#8d949d", [0, 0, 0], undefined, 0.03),
    box([0.46, 0.12, 0.36], "#d8433c", [0, 0.24, 0], undefined, 0.03),
    ...[-0.15, 0, 0.15].map((x) => tube([0.035, 0.035, 0.14], "#ffd23c", [x, 0.33, 0.06])),
    tube([0.16, 0.16, 0.05], RUBBER, [0.31, 0, 0], [0, 0, Math.PI / 2]),
    ...[0, 1.05, 2.1].map((a) => box([0.03, 0.42, 0.06], CHROME, [0.35, 0, 0], [a, 0, 0], 0)),
    tube([0.045, 0.045, 0.4], DARK, [-0.05, -0.08, 0.3], [0, 0, Math.PI / 2]),
  ]);
const makeWheel = () =>
  merge([
    tube([0.32, 0.32, 0.2], RUBBER, [0, 0, 0], [Math.PI / 2, 0, 0]),
    tube([0.19, 0.19, 0.215], CHROME, [0, 0, 0], [Math.PI / 2, 0, 0]),
    ...[0, 1, 2, 3].map((i) => box([0.05, 0.1, 0.225], DARK, [Math.sin((i * Math.PI) / 2) * 0.11, Math.cos((i * Math.PI) / 2) * 0.11, 0], [0, 0, (-i * Math.PI) / 2], 0)),
  ]);
/** A brass horn with a rubber ball and the comb of a rooster */
const makeHorn = () =>
  merge([
    tube([0.12, 0.03, 0.28], "#f0b429", [0.22, 0, 0], [0, 0, -Math.PI / 2]),
    tube([0.13, 0.13, 0.025], "#ffd65a", [0.36, 0, 0], [0, 0, Math.PI / 2]),
    tube([0.1, 0.1, 0.03], "#7a4a12", [0.365, 0, 0], [0, 0, Math.PI / 2]),
    tube([0.025, 0.025, 0.12], "#f0b429", [0.03, 0, 0], [0, 0, Math.PI / 2]),
    box([0.04, 0.12, 0.04], CHROME, [0.08, -0.08, 0], undefined, 0),
    ...[0.2, 0.27, 0.33].map((x, i) => ball(0.045 + (i === 1 ? 0.012 : 0), "#e0322c", [x, 0.1 + i * 0.022, 0])),
  ]);
const makeBulb = () => ball(0.1, RUBBER, [-0.1, 0, 0]);

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Falls, jumps twice and stays behind on the road. `way` is how far the car has gone since. */
const drop = (s: number, way: number, from: V3, floor: number, spin: V3, side = 0): { position: V3; rotation: V3 } => {
  const height = from[1] - floor;
  const first = Math.sqrt((2 * Math.max(0.01, height)) / 9.8);
  let y = height - 4.9 * s * s;
  let u = s - first;
  for (const jump of [0.3, 0.17, 0]) {
    if (u < 0) break;
    y = Math.max(0, 9.8 * jump * u - 4.9 * u * u);
    u -= 2 * jump;
  }
  const k = Math.min(1, s / (first + 0.8));
  return { position: [from[0] - way, floor + y, from[2] + side * Math.min(1, s / 0.28)], rotation: [spin[0] * k, spin[1] * k, spin[2] * k] };
};

export const ToonCar = ({ plan, t, now }: { plan: CarPlan; t: number; now: number }) => {
  const { x = 0, z = 0, turn = 0, lost = [], falls, at = 0.5, wash = 0, washAt = 0.2, washFor = 1.4, named, honk, color = NEW, speed } = plan;
  const g = useMemo(() => ({ body: makeBody(), near: makeDoors(1), far: makeDoors(-1), roof: makeRoof(), bumper: makeBumper(), engine: makeEngine(), wheel: makeWheel(), horn: makeHorn(), bulb: makeBulb(), ray: box([0.2, 0.05, 0.02], "#ffffff", [0, 0, 0], undefined, 0) }), []);
  const done = Array.isArray(wash) ? wash[0] + (wash[1] - wash[0]) * Math.min(1, Math.max(0, (t - washAt) / washFor)) : wash;
  // Thirty steps are enough for the eye, and spare new pictures
  const level = Math.round(done * 30) / 30;
  const map = useMemo(() => paintSkin(level, color), [level, color]);
  useEffect(() => () => map.dispose(), [map]);
  const way = carWay(plan, t);
  const s = t - at;
  const since = way - carWay(plan, Math.max(0, at));
  const gone = (part: CarPart) => lost.includes(part);
  const falling = (part: CarPart) => falls === part && s >= 0;
  const moving = speed && carWay(plan, t + 0.05) - way > 0.02;
  const shake = moving ? Math.sin(now * 47) * 0.008 : 0;
  const Skin = ({ geometry }: { geometry: ReturnType<typeof merge> }) => <Toon geometry={geometry} map={map} lineColor={color} />;
  const Plain = ({ geometry }: { geometry: ReturnType<typeof merge> }) => <Toon geometry={geometry} vertexColors lineColor="#ffffff" />;
  /** Turns the part around its own middle, `mid` */
  const loose = (part: CarPart, mid: V3, floor: number, spin: V3, children: ReactNode, side = 0) => {
    if (gone(part)) return null;
    const moved = falling(part) ? drop(s, part === "bumper" ? since * 0.6 : since, mid, floor, spin, side) : { position: mid, rotation: [0, 0, 0] as V3 };
    return (
      <group {...moved}>
        <group position={[-mid[0], -mid[1], -mid[2]]}>{children}</group>
      </group>
    );
  };
  const press = honk === undefined ? 0 : Math.max(0, 1 - Math.abs(((t - honk) / 0.62) * 2 - 1)) ** 0.4;
  const honking = honk !== undefined && t > honk && t < honk + 0.75;
  const fly = Math.max(0, s);
  const roofFlies = falling("roof");
  return (
    <group position={[x, carHeight(plan, t), z]} rotation={[0, turn, plan.tilt ?? 0, "YZX"]}>
      <group position={[0, shake, 0]}>
        {Skin({ geometry: g.body.skin })}
        {Plain({ geometry: g.body.rest })}
        {gone("roof") ? null : (
          <group
            position={roofFlies ? [-0.24 - fly * 5.2, 1.77 + fly * 3.4 - fly * fly * 1.1, -fly * 1.2] : [-0.24, 1.77, 0]}
            rotation={roofFlies ? [fly * 1.4, fly * 1.1, fly * 5.5] : [0, 0, 0]}
          >
            <group position={[0.24, -1.77, 0]}>{Skin({ geometry: g.roof })}</group>
          </group>
        )}
        <group position={[0.86, 1.13, 0.62]} scale={1.15}>
          {Plain({ geometry: g.horn })}
          <group scale={[1 - press * 0.25, 1 - press * 0.4, 1 - press * 0.4]}>{Plain({ geometry: g.bulb })}</group>
          {honking
            ? range(5).map((i) => {
                const a = (i - 2) * 0.42;
                const out = 0.5 + ((t - (honk ?? 0)) * 3.4 % 1) * 0.22;
                return (
                  <group key={i} position={[0.12 + Math.cos(a) * out, Math.sin(a) * out, 0.02]} rotation={[0, 0, a]}>
                    <Toon geometry={g.ray} color="#ffe21f" shadow={false} />
                  </group>
                );
              })
            : null}
        </group>
      </group>
      {[1.2, -1.32].flatMap((wx) => [-0.74, 0.74].map((wz) => (
        <group key={`${wx}${wz}`} position={[wx, 0.32, wz]} rotation={[0, 0, -way / 0.32]}>
          {Plain({ geometry: g.wheel })}
        </group>
      )))}
      {loose("bumper", [1.89, 0.42, 0], 0.1, [0.3, 1.9, 0], Plain({ geometry: g.bumper }), 1.7)}
      {loose("doors", [-0.18, 1, 0.74], 0.06, [1.53, 0.3, 0], <>{Skin({ geometry: g.near.skin })}{Plain({ geometry: g.near.rest })}</>, 0.75)}
      {loose("doors", [-0.18, 1, -0.74], 0.06, [-1.53, -0.3, 0], <>{Skin({ geometry: g.far.skin })}{Plain({ geometry: g.far.rest })}</>, -0.75)}
      {falling("engine") ? (
        <>
          <group {...drop(s, since * 0.35, [1.2, 0.55, 0.15], 0.2, [0.2, 0.7, 0], 1.55)}>{Plain({ geometry: g.engine })}</group>
          <group position={[1.5, 0.35, 0.3]} scale={0.8}>
            <Puff since={s - 0.1} />
          </group>
        </>
      ) : null}
      {named ? (
        <>
          <group position={[1.25, 1.035, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
            <group position={[0, 0, 0]} rotation={[0.05, 0, 0]}>
              <Label text="ശശി" position={[0, 0, 0]} height={0.46} color="#1f3f9e" />
            </group>
          </group>
          <Label text="ശശി" position={[-1.42, 0.78, 0.8]} height={0.32} color="#1f3f9e" />
        </>
      ) : null}
    </group>
  );
};
