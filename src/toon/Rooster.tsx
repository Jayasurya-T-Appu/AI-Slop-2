import { useMemo } from "react";
import { blob, join, limb, type V3 } from "./shapes";
import { Toon } from "./ToonStage";

const SHIRT = "#a92f45";
const GOLD = "#ffd98a";
const INK = "#1d1413";

export type RoosterMood = "stare" | "angry" | "crow" | "lay";

/**
 * Shashi as a rooster: his mustache, his brows, and feathers in the colors of his shirt. It stands, 0.62 high,
 * and looks toward +z. `talk` from 0 to 1 opens the beak. With the mood "lay" it sits down and presses.
 */
export const Rooster = ({ t, since, mood, talk = 0 }: { t: number; since: number; mood: RoosterMood; talk?: number }) => {
  const lay = mood === "lay" ? Math.min(1, Math.max(0, since - 0.05) / 0.25) : 0;
  const crow = mood === "crow" ? talk : 0;
  const body = useMemo(() => {
    const feather = (s: number, i: number) =>
      limb([[s * 0.02 * i, 0.31, -0.13], [s * 0.035 * i, 0.46 + i * 0.012, -0.25 - i * 0.012], [s * 0.05 * i, 0.44 - i * 0.055, -0.37 - i * 0.004], [s * 0.055 * i, 0.33 - i * 0.05, -0.4]], [0.03, 0.042, 0.034, 0.008], { flat: 0.4, steps: 18, around: 10 });
    return {
      main: limb([[0, 0.33, -0.17], [0, 0.265, -0.06], [0, 0.268, 0.05], [0, 0.35, 0.09]], [0.06, 0.135, 0.138, 0.09], { steps: 26, around: 28 }),
      tail: join([0, 1, 2, 3].flatMap((i) => (i ? [feather(1, i), feather(-1, i)] : [feather(1, 0)])), ["#2f7d5b", "#26394f", "#26394f", SHIRT, SHIRT, "#2f7d5b", "#2f7d5b"]),
      // The white mundu with its gold edge
      cloth: limb([[0, 0.27, 0.005], [0, 0.2, 0.005], [0, 0.11, 0.005]], [0.142, 0.156, 0.135], { steps: 12, around: 28, ends: "open" }),
      hem: limb([[0, 0.138, 0.005], [0, 0.118, 0.005]], [0.147, 0.141], { steps: 3, around: 28, ends: "open" }),
      legs: join(
        [-1, 1].flatMap((s) => [
          limb([[s * 0.055, 0.16, 0], [s * 0.057, 0.08, -0.01], [s * 0.057, 0.014, 0]], [0.014], { steps: 8, around: 10 }),
          ...[-0.5, 0, 0.5].map((a) => limb([[s * 0.057, 0.014, 0], [s * 0.057 + Math.sin(a) * 0.075, 0.012, Math.cos(a) * 0.075]], [0.013, 0.007], { steps: 5, around: 8 })),
          limb([[s * 0.057, 0.014, 0], [s * 0.057, 0.012, -0.04]], [0.012, 0.006], { steps: 5, around: 8 }),
        ]),
      ),
    };
  }, []);
  const wing = useMemo(
    () => join([0, 1, 2].map((i) => limb([[0, 0.0, 0.05], [0.018, -0.03 - i * 0.022, -0.04], [0.01, -0.045 - i * 0.036, -0.14 + i * 0.03]], [0.028, 0.046, 0.01], { flat: 0.4, steps: 14, around: 12 })), [SHIRT, "#8f2438", GOLD]),
    [],
  );
  const head = useMemo(
    () => ({
      skull: blob([0.082, 0.088, 0.085], [0, 0.02, 0], 26),
      red: join([
        ...[-2, -1, 0, 1, 2].map((i) => blob([0.017, 0.044 - Math.abs(i) * 0.006, 0.024], [0, 0.118 - Math.abs(i) * 0.012, 0.012 + i * 0.03], 14)),
        ...[-1, 1].map((s) => blob([0.017, 0.038, 0.017], [s * 0.022, -0.082, 0.062], 14)),
      ]),
      upper: limb([[0, 0.012, 0.07], [0, 0.01, 0.12], [0, -0.012, 0.155]], [0.032, 0.024, 0.004], { steps: 10, around: 14 }),
      lower: limb([[0, 0, 0], [0, -0.002, 0.04], [0, -0.006, 0.066]], [0.024, 0.018, 0.004], { steps: 8, around: 12 }),
      mustache: join([-1, 1].map((s) => limb([[s * 0.004, 0.034, 0.112], [s * 0.04, 0.026, 0.108], [s * 0.078, 0.034, 0.088], [s * 0.098, 0.058, 0.075]], [0.014, 0.018, 0.012, 0.004], { steps: 14, around: 10 }))),
    }),
    [],
  );
  const ruff = useMemo(
    () => limb([[0, 0.355, 0.1], [0, 0.42, 0.122], [0, 0.49, 0.13]], [0.104, 0.078, 0.062], { steps: 14, around: 24, ends: "open" }),
    [],
  );
  const press = lay * Math.sin(t * 46) * 0.006;
  const shut = mood === "lay" && lay > 0.6;
  const blink = Math.sin(t * 1.7 + 1) > 0.985 ? 0.12 : 1;
  const open = mood === "angry" || mood === "crow" ? talk : mood === "stare" ? Math.max(talk, 0.12) : 0;
  const flap = crow * 0.9 + (mood === "angry" ? 0.25 + Math.sin(t * 24) * 0.18 : 0) + lay * 0.22;
  const brow = mood === "stare" ? -0.35 : 0.5;
  const eye: V3 = [0.037, 0.045, 0.068];
  return (
    <group position={[press, -0.115 * lay, 0]} scale={[1 + lay * 0.06 + press * 2, 1 - lay * 0.05 + crow * 0.05, 1]}>
      <group position={[0, 0.115 * lay, 0]}>
        <Toon geometry={body.legs} color="#f5b62e" />
      </group>
      <group rotation={[-crow * 0.16, 0, mood === "angry" ? Math.sin(t * 12) * 0.03 : 0]}>
        <Toon geometry={body.main} color={SHIRT} />
        <Toon geometry={body.tail} vertexColors lineColor="#ffffff" />
        <Toon geometry={body.cloth} color="#faf3e0" />
        <Toon geometry={body.hem} color="#d9a227" />
        <Toon geometry={ruff} color="#d98a3d" />
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.128, 0.31, 0]} rotation={[0, 0, s * flap * 1.25]} scale={[s, 1, 1]}>
            <Toon geometry={wing} vertexColors lineColor="#ffffff" />
          </group>
        ))}
        <group position={[0, 0.53 + crow * 0.03 - lay * 0.035, 0.135 - lay * 0.01]} rotation={[mood === "crow" ? -0.05 - crow * 0.22 : mood === "stare" ? -0.12 : lay * 0.12, mood === "stare" ? Math.sin(t * 2.2) * 0.12 : 0, mood === "stare" ? 0.1 : 0]}>
          <Toon geometry={head.skull} color={shut ? "#e0573a" : "#d98a3d"} />
          <Toon geometry={head.red} color="#dd2f2f" />
          <Toon geometry={head.upper} color="#f5b62e" />
          <group position={[0, -0.006, 0.075]} rotation={[open * 0.75, 0, 0]}>
            <Toon geometry={head.lower} color="#e39a1c" />
          </group>
          <Toon geometry={head.mustache} color={INK} />
          {[-1, 1].map((s) => (
            <group key={s} position={[s * eye[0], eye[1], eye[2]]}>
              {shut ? (
                // Pressed together: > <
                [0.55, -0.55].map((a) => (
                  <mesh key={a} position={[0, a * 0.017, 0.028]} rotation={[0, 0, s * a]}>
                    <boxGeometry args={[0.05, 0.01, 0.006]} />
                    <meshBasicMaterial color={INK} />
                  </mesh>
                ))
              ) : (
                <>
                  <mesh scale={[1, blink * (mood === "stare" ? 1.15 : 1), 0.6]}>
                    <sphereGeometry args={[0.036, 24, 18]} />
                    <meshBasicMaterial color="#fffdf6" />
                  </mesh>
                  <mesh position={[-s * 0.006, mood === "stare" || mood === "angry" ? 0.01 : 0, 0.019]} scale={[1, blink, 0.4]}>
                    <sphereGeometry args={[0.015, 18, 14]} />
                    <meshBasicMaterial color={INK} />
                  </mesh>
                </>
              )}
              <mesh position={[0, mood === "stare" ? 0.052 : 0.04, 0.022]} rotation={[0, 0, s * brow]}>
                <boxGeometry args={[0.062, 0.014, 0.012]} />
                <meshBasicMaterial color={INK} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
};
