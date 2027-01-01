import { useMemo } from "react";
import { blob, join, limb, type V3 } from "./shapes";
import { Toon } from "./ToonStage";

/** run: gallops · roar: stands, the mouth opens again and again · sit: sits and looks up · pet: sits, happy as a house cat */
export type TigerMood = "run" | "roar" | "sit" | "pet";
const [FUR, LIGHT, DARK] = ["#ef8f2c", "#fff0d2", "#2c1a14"];
const TAU = Math.PI * 2;

/** A tiger with a big head, 1.2 m high, that looks toward +z */
export const Tiger = ({ t, mood = "roar" }: { t: number; mood?: TigerMood }) => {
  const run = mood === "run";
  const sits = mood === "sit" || mood === "pet";
  const roar = mood === "roar" ? 0.35 + 0.65 * Math.max(0, Math.sin(t * 3.4)) : run ? 0.45 : mood === "pet" ? 0.12 : 0;
  const beat = (t / 0.42) * TAU;
  const chest = 0.62 + (run ? Math.sin(beat) * 0.05 : 0);
  const hips = sits ? 0.27 : 0.58 - (run ? Math.sin(beat) * 0.05 : 0);
  const [front, back] = sits ? [0.12, -0.24] : [0.3, -0.42];
  const wag = Math.sin(t * (mood === "pet" ? 5 : 3)) * 0.16;
  const key = [chest, hips, wag, run ? beat : 0].map((n) => n.toFixed(3)).join();
  const g = useMemo(() => {
    const leg = (s: number, isFront: boolean): V3[] => {
      const z = isFront ? front : back;
      const top = (isFront ? chest : hips) - 0.05;
      const x = s * 0.13;
      if (sits && !isFront) return [[x * 1.2, top, z + 0.04], [x * 1.9, 0.2, z + 0.26], [x * 1.8, 0.07, z + 0.1], [x * 1.9, 0.05, z + 0.36]];
      const p = beat + (isFront ? 0 : Math.PI * 0.9) + (s > 0 ? 0.5 : 0);
      const swing = run ? Math.sin(p) * 0.3 : isFront ? 0.04 : -0.05;
      const lift = run ? Math.max(0, Math.cos(p)) * 0.18 : 0;
      return [[x, top, z], [x * 1.1, top * 0.5 + lift * 0.6, z + swing * 0.45], [x * 1.1, 0.06 + lift, z + swing], [x * 1.1, 0.05 + lift, z + swing + 0.09]];
    };
    const along = (k: number): V3 => [0, hips + (chest - hips) * k, back + (front - back) * k];
    return {
      body: limb([along(-0.1), along(0.5), along(1.05)], [0.19, 0.2, 0.24], { steps: 24 }),
      belly: blob([0.15, 0.2, 0.08], [0, chest - 0.05, front + 0.19], 20),
      legs: join([1, -1].flatMap((s) => [true, false].map((f) => limb(leg(s, f), [f ? 0.1 : 0.12, 0.075, 0.062, 0.078], { steps: 20, around: 14 })))),
      rings: join([1, -1].flatMap((s) => {
        const [, a, b] = leg(s, true);
        return [0.25, 0.6].map((k) => blob([0.079, 0.014, 0.079], [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], 14));
      })),
      stripes: join([0, 0.2, 0.4, 0.6, 0.8].map((k) => {
        const [, y, z] = along(k);
        const r = 0.205 + k * 0.02;
        return limb([-1.25, -0.7, 0, 0.7, 1.25].map((a): V3 => [Math.sin(a) * r, y + Math.cos(a) * r, z]), [0.006, 0.02, 0.024, 0.02, 0.006], { steps: 16, around: 10 });
      })),
      tail: limb([[0, hips + 0.08, back - 0.16], [0.16 + wag * 0.4, hips + 0.1, back - 0.34], [0.32 + wag, hips + 0.34, back - 0.3], [0.3 + wag * 1.4, hips + 0.56, back - 0.24]], [0.05, 0.048, 0.044, 0.04], { steps: 20, around: 12 }),
      tip: blob([0.052, 0.075, 0.052], [0.3 + wag * 1.4, hips + 0.58, back - 0.24], 14),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, mood]);
  const open = Math.round(roar * 20) / 20;
  const head = useMemo(
    () => ({
      skull: join([blob([0.27, 0.235, 0.21], [0, 0, 0], 30), ...[-1, 1].map((s) => blob([0.11, 0.1, 0.09], [s * 0.17, -0.07, 0.07], 18))]),
      ears: join([-1, 1].map((s) => blob([0.085, 0.085, 0.045], [s * 0.2, 0.2, -0.02], 18))),
      inner: join([-1, 1].map((s) => blob([0.05, 0.05, 0.03], [s * 0.2, 0.195, 0.015], 14))),
      muzzle: join([...[-1, 1].map((s) => blob([0.095, 0.075, 0.08], [s * 0.065, -0.065, 0.18], 20)), ...[-1, 1].map((s) => blob([0.06, 0.03, 0.02], [s * 0.1, 0.125, 0.165], 14))]),
      jaw: blob([0.1, 0.05 + open * 0.02, 0.07], [0, -0.13 - open * 0.13, 0.15], 18),
      mouth: blob([0.085, 0.02 + open * 0.085, 0.05], [0, -0.115 - open * 0.065, 0.175], 18),
      teeth: join([-1, 1].flatMap((s) => [limb([[s * 0.055, -0.105, 0.235], [s * 0.05, -0.165, 0.235]], [0.017, 0.003], { steps: 5, around: 8 })])),
      nose: blob([0.046, 0.032, 0.03], [0, -0.01, 0.255], 16),
      eyes: join([-1, 1].map((s) => blob([0.058, 0.062, 0.025], [s * 0.105, 0.055, 0.18], 18))),
      pupils: join([-1, 1].map((s) => blob([0.024, 0.032, 0.012], [s * 0.1, 0.05 + (mood === "sit" ? 0.02 : 0), 0.2], 14))),
      brows: join([-1, 1].map((s) => limb([[s * 0.04, mood === "pet" ? 0.135 : 0.1, 0.2], [s * 0.17, 0.135, 0.16]], [0.014, 0.01], { steps: 6, around: 8 }))),
      stripes: join([
        ...[-1, 0, 1].map((s) => limb([[s * 0.06, 0.225, 0.06], [s * 0.05, 0.155, 0.155]], [0.016, 0.006], { steps: 6, around: 8 })),
        ...[-1, 1].flatMap((s) => [0.02, -0.055].map((y) => limb([[s * 0.272, y, 0.05], [s * 0.19, y - 0.005, 0.15]], [0.016, 0.005], { steps: 6, around: 8 }))),
      ]),
      whiskers: join([-1, 1].flatMap((s) => [-1, 0, 1].map((k) => limb([[s * 0.12, -0.065 + k * 0.02, 0.235], [s * 0.3, -0.05 + k * 0.05, 0.22]], [0.004, 0.002], { steps: 4, around: 6 })))),
    }),
    [open, mood],
  );
  return (
    <>
      <Toon geometry={g.body} color={FUR} />
      <Toon geometry={g.belly} color={LIGHT} />
      <Toon geometry={g.legs} color={FUR} />
      <Toon geometry={g.rings} color={DARK} />
      <Toon geometry={g.stripes} color={DARK} />
      <Toon geometry={g.tail} color={FUR} />
      <Toon geometry={g.tip} color={DARK} />
      <group position={[0, chest + 0.27, front + 0.16]} rotation={[mood === "sit" ? -0.4 : -open * 0.12, 0, sits ? Math.sin(t * 1.7) * 0.08 : Math.sin(t * 2.3) * 0.04]}>
        <Toon geometry={head.skull} color={FUR} />
        <Toon geometry={head.ears} color={FUR} />
        <Toon geometry={head.inner} color={LIGHT} />
        <Toon geometry={head.jaw} color={LIGHT} />
        {open > 0.05 ? <Toon geometry={head.mouth} color="#8e1f2b" /> : null}
        <Toon geometry={head.muzzle} color={LIGHT} />
        {open > 0.05 ? <Toon geometry={head.teeth} color="#ffffff" /> : null}
        <Toon geometry={head.nose} color="#d9566a" />
        <Toon geometry={head.eyes} color="#ffe36b" />
        <Toon geometry={head.pupils} color="#1d1413" />
        <Toon geometry={head.brows} color={DARK} />
        <Toon geometry={head.stripes} color={DARK} />
        <Toon geometry={head.whiskers} color="#fffdf6" />
      </group>
    </>
  );
};
