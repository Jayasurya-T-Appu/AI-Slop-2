import { useMemo } from "react";
import { blob, join, limb, sheet, type V3 } from "./shapes";
import { Toon } from "./ToonStage";
import { Vector3 } from "three";

/** A brown hen that sits. It looks toward +z. `peck` from 0 to 1 moves the head down. */
export const Hen = ({ peck = 0, turn = 0, flap = 0 }: { peck?: number; turn?: number; flap?: number }) => {
  const still = useMemo(() => {
    const feather = (s: number, i: number) => {
      const up = 0.6 + i * 0.28;
      return limb(
        [
          [s * 0.012 * i, 0.09, -0.09],
          [s * 0.02 * i, 0.13 + up * 0.05, -0.15],
          [s * 0.032 * i, 0.15 + up * 0.1, -0.185 - 0.012 * i],
        ],
        [0.02, 0.027, 0.012],
        { flat: 0.4, steps: 12, around: 10 },
      );
    };
    return {
      body: join([
        limb(
          [
            [0, 0.105, -0.13],
            [0, 0.078, -0.04],
            [0, 0.085, 0.05],
            [0, 0.12, 0.095],
          ],
          [0.045, 0.088, 0.085, 0.05],
          { steps: 24, around: 26 },
        ),
      ]),
      tail: join([0, 1, 2].flatMap((i) => (i ? [feather(1, i), feather(-1, i)] : [feather(1, 0)]))),
    };
  }, []);
  const wings = useMemo(
    () =>
      join(
        [-1, 1].map((s) =>
          sheet(
            (u, w) => {
              const a = u * Math.PI * 2;
              const r = Math.sin(Math.max(0.001, w) * Math.PI * 0.5);
              const z = -0.03 + Math.cos(a) * 0.082 * r;
              const y = 0.092 + Math.sin(a) * 0.046 * r * (1 - Math.cos(a) * -0.3) - (Math.cos(a) < 0 ? 0 : 0);
              return new Vector3(s * (0.1 - 0.02 * r * r + flap * 0.05 * r), y + flap * 0.04 * r, z);
            },
            26,
            8,
            true,
          ),
        ),
      ),
    [flap],
  );
  const head = useMemo(() => {
    const dy = -0.05 * peck;
    const dz = 0.045 * peck;
    const top: V3 = [0, 0.235 + dy, 0.13 + dz];
    const at = (x: number, y: number, z: number): V3 => [top[0] + x, top[1] + y, top[2] + z];
    return {
      neck: join([
        limb([[0, 0.11, 0.07], [0, 0.17 + dy * 0.4, 0.115 + dz * 0.5], top], [0.062, 0.04, 0.032], { steps: 16 }),
        blob([0.034, 0.036, 0.037], at(0, 0.008, 0.004), 18),
      ]),
      red: join([
        ...[-1, 0, 1].map((i) => blob([0.0075, 0.02 - Math.abs(i) * 0.004, 0.014], at(0, 0.05 - Math.abs(i) * 0.004, i * 0.019), 12)),
        ...[-1, 1].map((s) => blob([0.008, 0.018, 0.009], at(s * 0.01, -0.032, 0.034), 12)),
      ]),
      beak: limb([at(0, 0.002, 0.03), at(0, -0.002, 0.05), at(0, -0.01, 0.068)], [0.013, 0.009, 0.002], { steps: 8, around: 10 }),
      eyes: join([-1, 1].map((s) => blob([0.0065, 0.0095, 0.0095], at(s * 0.029, 0.014, 0.019), 12))),
      pupils: join([-1, 1].map((s) => blob([0.004, 0.0055, 0.0055], at(s * 0.0335, 0.014, 0.022), 10))),
    };
  }, [peck]);
  return (
    <group rotation={[0, turn, 0]}>
      <Toon geometry={still.body} color="#b8602b" />
      <Toon geometry={still.tail} color="#3d2a2c" />
      <Toon geometry={wings} color="#8f4420" />
      <Toon geometry={head.neck} color="#d98a3d" />
      <Toon geometry={head.red} color="#dd2f2f" />
      <Toon geometry={head.beak} color="#f5b62e" />
      <Toon geometry={head.eyes} color="#fffdf6" />
      <Toon geometry={head.pupils} color="#1d1413" />
    </group>
  );
};
