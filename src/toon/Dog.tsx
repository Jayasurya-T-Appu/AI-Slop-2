import { useMemo } from "react";
import { blob, join, limb, type V3 } from "./shapes";
import { Toon } from "./ToonStage";

/** run: gallops · bark: angry, legs apart · bow: chest on the ground, moves aside for somebody · sit: happy, tail wags · walk */
export type DogMood = "run" | "bark" | "bow" | "sit" | "walk";
const [FUR, LIGHT, DARK] = ["#c98a4a", "#f3dcb4", "#6b3f22"];
const TAU = Math.PI * 2;

/** A street dog, 0.62 m at the shoulder, that looks toward +z. With `bag` it carries fish in a plastic cover. */
export const Dog = ({ t, mood = "sit", bag = false }: { t: number; mood?: DogMood; bag?: boolean }) => {
  const bark = mood === "bark" ? Math.max(0, Math.sin(t * 13)) ** 2 : 0;
  const run = mood === "run";
  const beat = (t / (run ? 0.38 : 0.7)) * TAU;
  // Height of the chest and of the hips
  const chest = mood === "bow" ? 0.25 : 0.5 + (run ? Math.sin(beat) * 0.05 : 0);
  const hips = mood === "sit" ? 0.2 : 0.48 - (run ? Math.sin(beat) * 0.05 : 0);
  const [front, back] = mood === "sit" ? [0.13, -0.17] : [0.26, -0.27];
  const wag = Math.sin(t * (mood === "sit" || mood === "bow" ? 17 : 7)) * (mood === "bark" ? 0.02 : 0.11);
  const headY = chest + (mood === "bow" ? 0.15 : 0.27) + bark * 0.03;
  const headZ = front + (mood === "sit" ? 0.1 : 0.19);
  const key = [chest, hips, front, back, wag, beat].map((n) => n.toFixed(3)).join();
  const g = useMemo(() => {
    const leg = (s: number, isFront: boolean): V3[] => {
      const z = isFront ? front : back;
      const top = (isFront ? chest : hips) - 0.05;
      const x = s * 0.085;
      if (mood === "sit" && !isFront) return [[x * 1.3, top, z + 0.02], [x * 1.9, 0.17, z + 0.19], [x * 1.7, 0.05, z + 0.06], [x * 1.7, 0.035, z + 0.23]];
      if (mood === "bow" && isFront) return [[x, top, z], [x * 1.3, 0.1, z + 0.02], [x * 1.3, 0.035, z + 0.2], [x * 1.3, 0.035, z + 0.33]];
      const p = beat + (isFront ? 0 : Math.PI * 0.9) + (s > 0 ? (run ? 0.5 : Math.PI) : 0);
      const moves = run || mood === "walk";
      const swing = moves ? Math.sin(p) * (run ? 0.26 : 0.11) : isFront ? 0.03 : -0.05;
      const lift = moves ? Math.max(0, Math.cos(p)) * (run ? 0.17 : 0.06) : 0;
      return [[x, top, z], [x * 1.1, top * 0.52 + lift * 0.6, z + swing * 0.45 + (isFront ? 0.02 : -0.05)], [x * 1.1, 0.04 + lift, z + swing], [x * 1.1, 0.032 + lift, z + swing + 0.055]];
    };
    return {
      body: join([limb([[0, hips, back], [0, (hips + chest) / 2 + 0.015, (front + back) / 2], [0, chest, front]], [0.115, 0.115, 0.15], { flat: 1.08, steps: 22 }), limb([[0, chest + 0.02, front], [0, (chest + headY) / 2 + 0.03, (front + headZ) / 2], [0, headY, headZ - 0.03]], [0.12, 0.085, 0.09], { steps: 14 })]),
      belly: blob([0.08, 0.1, 0.05], [0, chest - 0.015, front + 0.115], 20),
      legs: join([1, -1].flatMap((s) => [true, false].map((f) => limb(leg(s, f), [f ? 0.06 : 0.075, 0.042, 0.034, 0.04], { steps: 20, around: 14 })))),
      tail: limb([[0, hips + 0.05, back - 0.08], [wag * 0.5, hips + 0.17, back - 0.19], [wag, hips + 0.3, back - 0.17], [wag * 1.3, hips + 0.34, back - 0.08]], [0.036, 0.034, 0.028, 0.014], { steps: 18, around: 12 }),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, mood]);
  const open = bark * 0.05 + (mood === "run" || mood === "sit" ? 0.018 : 0);
  const head = useMemo(
    () => ({
      skull: join([blob([0.115, 0.11, 0.115], [0, 0, 0], 26), blob([0.058, 0.05, 0.1], [0, -0.035, 0.12], 20)]),
      jaw: limb([[0, -0.08, 0.06], [0, -0.088 - open * 0.7, 0.13], [0, -0.08 - open, 0.19]], [0.036, 0.034, 0.024], { steps: 10, around: 12 }),
      patch: blob([0.045, 0.05, 0.02], [0.05, 0.028, 0.1], 18),
      ears: join([-1, 1].map((s) => limb([[s * 0.075, 0.075, -0.01], [s * 0.13, 0.115, 0.01], [s * 0.165, 0.045, 0.04]], [0.042, 0.04, 0.014], { flat: 0.45, steps: 12, around: 12 }))),
      nose: blob([0.026, 0.02, 0.018], [0, -0.012, 0.215], 14),
      eyes: join([-1, 1].map((s) => blob([0.026, 0.031, 0.013], [s * 0.05, 0.032, 0.104], 16))),
      pupils: join([-1, 1].map((s) => blob([0.014, 0.018, 0.008], [s * 0.047, 0.031, 0.115], 12))),
      brows: join([-1, 1].map((s) => limb([[s * 0.022, mood === "bark" ? 0.062 : 0.085, 0.108], [s * 0.078, 0.088, 0.09]], [0.009], { steps: 5, around: 8 }))),
      tongue: limb([[0, -0.066, 0.13], [0.012, -0.078 - open, 0.195], [0.016, -0.13 - open, 0.205]], [0.018, 0.02, 0.016], { flat: 0.35, steps: 10, around: 10 }),
      // A plastic cover with two tails of fish
      bag: limb([[0, -0.19, 0.17], [0, -0.28, 0.175], [0, -0.36, 0.175], [0, -0.4, 0.17]], [0.06, 0.105, 0.125, 0.1], { flat: 0.45, steps: 20 }),
      handle: join([-1, 1].map((s) => limb([[s * 0.06, -0.2, 0.17], [s * 0.035, -0.12, 0.175], [0, -0.068, 0.17]], [0.02, 0.013], { flat: 0.5, steps: 8, around: 10 }))),
      fish: join([-1, 1].flatMap((s) => [
        limb([[s * 0.04, -0.27, 0.175], [s * 0.085, -0.15, 0.19]], [0.036, 0.018], { flat: 0.5, steps: 8, around: 12 }),
        ...[-1, 1].map((k) => limb([[s * 0.085, -0.155, 0.19], [s * 0.1 + k * 0.035, -0.095, 0.19]], [0.012, 0.022], { flat: 0.4, steps: 6, around: 10 })),
      ])),
    }),
    [open, mood],
  );
  return (
    <>
      <Toon geometry={g.body} color={FUR} />
      <Toon geometry={g.belly} color={LIGHT} />
      <Toon geometry={g.legs} color={FUR} />
      <Toon geometry={g.tail} color={FUR} />
      <group position={[0, headY, headZ]} rotation={[mood === "bow" ? 0.25 : bark * -0.25, 0, mood === "sit" ? Math.sin(t * 2.2) * 0.12 : 0]} scale={1.12}>
        <Toon geometry={head.skull} color={FUR} />
        <Toon geometry={head.patch} color={DARK} />
        <Toon geometry={head.jaw} color={LIGHT} />
        <Toon geometry={head.ears} color={DARK} />
        <Toon geometry={head.nose} color="#1d1413" />
        <Toon geometry={head.eyes} color="#fffdf6" />
        <Toon geometry={head.pupils} color="#1d1413" />
        <Toon geometry={head.brows} color={DARK} />
        {bag ? (
          <>
            <Toon geometry={head.fish} color="#9fb8c8" />
            <Toon geometry={head.bag} color="#6cc5ee" />
            <Toon geometry={head.handle} color="#6cc5ee" />
          </>
        ) : (
          <Toon geometry={head.tongue} color="#ef6f7d" />
        )}
      </group>
    </>
  );
};
