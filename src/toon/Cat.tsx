import { useMemo } from "react";
import { blob, join, limb, type V3 } from "./shapes";
import { Toon } from "./ToonStage";

/** sit: calm, the tail moves · poked: a finger on the nose, eyes crossed, ears down */
export type CatMood = "sit" | "poked";
const [FUR, STRIPE, LIGHT] = ["#ee9a3f", "#c96f24", "#fff0d6"];
/** The tip of the nose, in meters from the ground under the cat */
export const CAT_NOSE: V3 = [0, 0.435, 0.225];

/** An orange cat that sits and looks toward +z, 0.6 m high */
export const Cat = ({ t, mood = "sit" }: { t: number; mood?: CatMood }) => {
  const poked = mood === "poked";
  const wag = Math.sin(t * (poked ? 14 : 2.6)) * 0.05;
  const g = useMemo(
    () => ({
      body: join([limb([[0, 0.1, -0.06], [0, 0.22, -0.02], [0, 0.36, 0.04]], [0.145, 0.13, 0.085], { steps: 18 }), ...[-1, 1].map((s) => blob([0.075, 0.085, 0.12], [s * 0.105, 0.075, 0.01], 18))]),
      belly: blob([0.066, 0.1, 0.05], [0, 0.23, 0.075], 18),
      legs: join([-1, 1].map((s) => limb([[s * 0.05, 0.25, 0.07], [s * 0.052, 0.12, 0.115], [s * 0.052, 0.03, 0.125], [s * 0.052, 0.026, 0.165]], [0.045, 0.034, 0.032, 0.036], { steps: 16, around: 14 }))),
      skull: join([blob([0.135, 0.115, 0.115], [0, 0, 0], 28), ...[-1, 1].map((s) => blob([0.05, 0.042, 0.05], [s * 0.05, -0.045, 0.08], 16))]),
      muzzle: join([-1, 1].map((s) => blob([0.036, 0.03, 0.028], [s * 0.027, -0.04, 0.112], 16))),
      ears: join([-1, 1].map((s) => limb(poked ? [[s * 0.09, 0.06, 0], [s * 0.15, 0.07, -0.02], [s * 0.2, 0.05, -0.03]] : [[s * 0.075, 0.07, 0], [s * 0.095, 0.13, 0], [s * 0.105, 0.18, 0.005]], [0.05, 0.036, 0.008], { flat: 0.45, steps: 10, around: 14 }))),
      stripes: join([-1, 0, 1].map((s) => limb([[s * 0.036, 0.112, 0.03], [s * 0.032, 0.085, 0.085]], [0.009, 0.006], { steps: 5, around: 8 }))),
      nose: blob([0.017, 0.013, 0.012], [0, -0.018, 0.142], 12),
      eyes: join([-1, 1].map((s) => blob([poked ? 0.043 : 0.034, poked ? 0.046 : 0.036, 0.014], [s * 0.054, 0.02, 0.1], 18))),
      pupils: join([-1, 1].map((s) => blob(poked ? [0.012, 0.014, 0.007] : [0.013, 0.025, 0.007], [s * (poked ? 0.031 : 0.053), poked ? 0.004 : 0.02, 0.114], 12))),
      whiskers: join([-1, 1].flatMap((s) => [-1, 0, 1].map((k) => limb([[s * 0.05, -0.038 + k * 0.012, 0.125], [s * 0.15, -0.03 + k * 0.03, 0.11]], [0.003, 0.002], { steps: 4, around: 6 })))),
    }),
    [poked],
  );
  const tail = useMemo(() => limb([[0.05, 0.06, -0.15], [0.2, 0.05, -0.12], [0.27 + wag, 0.17, -0.06], [0.25 + wag * 1.8, 0.29, -0.05]], [0.034, 0.034, 0.032, 0.026], { steps: 20, around: 14 }), [wag]);
  return (
    <>
      <Toon geometry={g.body} color={FUR} />
      <Toon geometry={g.belly} color={LIGHT} />
      <Toon geometry={g.legs} color={FUR} />
      <Toon geometry={tail} color={STRIPE} />
      <group position={[0, 0.455, 0.075]} rotation={[poked ? -0.12 : 0, 0, poked ? 0 : Math.sin(t * 1.3) * 0.06]}>
        <Toon geometry={g.skull} color={FUR} />
        <Toon geometry={g.muzzle} color={LIGHT} />
        <Toon geometry={g.ears} color={STRIPE} />
        <Toon geometry={g.stripes} color={STRIPE} />
        <Toon geometry={g.nose} color="#d9566a" />
        <Toon geometry={g.eyes} color={poked ? "#fffdf6" : "#d8ec7a"} />
        <Toon geometry={g.pupils} color="#1d1413" />
        <Toon geometry={g.whiskers} color="#fffdf6" />
      </group>
    </>
  );
};
