import { useMemo } from "react";
import { random } from "remotion";
import { AdditiveBlending, CylinderGeometry, DoubleSide } from "three";
import { box, merge, tube } from "../components/solid";
import { blob, join, paint, type V3 } from "./shapes";
import { Toon } from "./ToonStage";

/** Color of the water, of its glow, and of the painted ring */
export const WELLS = {
  blue: { water: "#4fd0ff", glow: "#7fe0ff", ring: "#2f7fd0" },
  green: { water: "#7dee5a", glow: "#b4ff8a", ring: "#3a9a3c" },
  pink: { water: "#ff8ad0", glow: "#ffb4e4", ring: "#d8478f" },
  /** Plain water, no power */
  plain: { water: "#8fa9b0", glow: "", ring: "#8d8478" },
};
export type WellColor = keyof typeof WELLS;

/** A village well with a pulley. It is 0.72 high and 1.2 wide. */
export const Well = ({ color, t }: { color: WellColor; t: number }) => {
  const { water, glow, ring } = WELLS[color];
  const g = useMemo(() => {
    const plain = color === "plain";
    const stones = plain ? ["#9c9488", "#8b8378", "#aaa294"] : ["#c9603a", "#b64f2e", "#d6724a"];
    const wall = [];
    for (let row = 0; row < 4; row++)
      for (let i = 0; i < 15; i++) {
        const a = ((i + (row % 2) / 2) / 15) * Math.PI * 2;
        wall.push(box([0.238, 0.142, 0.1], stones[Math.floor(random(`w${color}${row}${i}`) * 3)], [Math.sin(a) * 0.54, 0.075 + row * 0.15, Math.cos(a) * 0.54], [0, a, 0], 0.02));
      }
    const rim = [];
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2;
      rim.push(box([0.135, 0.1, 0.17], ring, [Math.sin(a) * 0.54, 0.65, Math.cos(a) * 0.54], [0, a, 0], 0));
    }
    const wood = plain ? "#7b6a58" : "#8a5230";
    return {
      wall: merge(wall),
      rim: merge(rim),
      wood: merge([
        ...[-0.62, 0.62].map((x) => box([0.09, 1.95, 0.09], wood, [x, 0.97, -0.1], undefined, 0.015)),
        box([1.5, 0.09, 0.09], wood, [0, 1.93, -0.1], undefined, 0.015),
        tube([0.1, 0.1, 0.05], "#4a4a52", [0, 1.8, -0.1], [Math.PI / 2, 0, 0]),
        box([0.018, 0.75, 0.018], "#e9d6a4", [0.09, 1.42, -0.1], undefined, 0),
      ]),
      bucket: merge([tube([0.11, 0.085, 0.18], "#b9c3cc", [0.09, 0.98, -0.1]), tube([0.118, 0.118, 0.02], "#8b98a5", [0.09, 1.07, -0.1])]),
      water: tube([0.48, 0.48, 0.02], water, [0, 0.645, 0]),
      inside: tube([0.5, 0.5, 0.5], "#4a2a20", [0, 0.38, 0]),
      drops: Array.from({ length: 12 }, () => blob([0.022, 0.03, 0.022], [0, 0, 0], 10)),
      beam: new CylinderGeometry(0.72, 0.46, 1.5, 40, 1, true),
    };
  }, [color, ring, water]);
  const fade = useMemo(
    () =>
      paint(4, 128, (c) => {
        const k = c.createLinearGradient(0, 0, 0, 128);
        k.addColorStop(0, "#000000");
        k.addColorStop(0.12, "#000000");
        k.addColorStop(1, glow || "#000000");
        c.fillStyle = k;
        c.fillRect(0, 0, 4, 128);
        // The last row would shine at the upper edge, because pictures repeat
        c.clearRect(0, 126, 4, 2);
      }),
    [glow],
  );
  return (
    <>
      <Toon geometry={g.inside} color="#4a2a20" />
      <Toon geometry={g.wall} vertexColors lineColor="#ffffff" />
      <Toon geometry={g.rim} color={ring} />
      <Toon geometry={g.wood} vertexColors lineColor="#ffffff" />
      <Toon geometry={g.bucket} vertexColors lineColor="#ffffff" />
      <Toon geometry={g.water} color={water} />
      {glow ? (
        <>
          <mesh geometry={g.beam} position={[0, 1.4, 0]}>
            <meshBasicMaterial map={fade} transparent opacity={0.5 + Math.sin(t * 3) * 0.1} blending={AdditiveBlending} side={DoubleSide} depthWrite={false} />
          </mesh>
          {g.drops.map((drop, i) => {
            const k = (t * (0.35 + random(`v${i}`) * 0.3) + random(`k${i}`)) % 1;
            const a = random(`a${i}`) * Math.PI * 2 + t * 0.6;
            const r = 0.15 + random(`r${i}`) * 0.35;
            return (
              <mesh key={i} geometry={drop} position={[Math.cos(a) * r, 0.7 + k * 1.3, Math.sin(a) * r]} scale={(1 - k) * 1.5}>
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            );
          })}
        </>
      ) : null}
    </>
  );
};

/** A small green frog that looks toward +z and is not impressed */
export const Frog = ({ t }: { t: number }) => {
  const g = useMemo(
    () => ({
      body: join([
        blob([0.105, 0.075, 0.1], [0, 0.075, 0], 24),
        blob([0.085, 0.055, 0.07], [0, 0.135, 0.045], 24),
        ...[-1, 1].flatMap((s) => [
          blob([0.034, 0.036, 0.034], [s * 0.046, 0.185, 0.045], 16),
          blob([0.05, 0.045, 0.075], [s * 0.1, 0.045, -0.01], 16),
          blob([0.035, 0.012, 0.045], [s * 0.115, 0.012, 0.07], 12),
          blob([0.018, 0.05, 0.02], [s * 0.055, 0.045, 0.085], 12),
        ]),
      ]),
      belly: blob([0.065, 0.05, 0.03], [0, 0.07, 0.083], 18),
      eyes: join([-1, 1].map((s) => blob([0.024, 0.024, 0.012], [s * 0.046, 0.188, 0.073], 14))),
      pupils: join([-1, 1].map((s) => blob([0.013, 0.008, 0.006], [s * 0.046, 0.186, 0.085], 10))),
      lids: join([-1, 1].map((s) => blob([0.028, 0.013, 0.016], [s * 0.046, 0.205, 0.072], 12))),
      mouth: box([0.085, 0.006, 0.006], "#1d1413", [0, 0.13, 0.112], undefined, 0),
    }),
    [],
  );
  const puff = 1 + Math.max(0, Math.sin(t * 5)) * 0.06;
  return (
    <group scale={[puff, 1, puff]}>
      <Toon geometry={g.body} color="#63b83a" />
      <Toon geometry={g.belly} color="#d8ee9a" />
      <Toon geometry={g.eyes} color="#fffdf0" />
      <Toon geometry={g.pupils} color="#1d1413" />
      <Toon geometry={g.lids} color="#4a9a2c" />
      <Toon geometry={g.mouth} color="#1d1413" />
    </group>
  );
};

/** Cartoon smoke that hides a change. It is thickest 0.12 seconds after `since` = 0. */
export const Puff = ({ since }: { since: number }) => {
  const g = useMemo(() => blob([0.2, 0.2, 0.2], [0, 0, 0], 20), []);
  if (since < 0 || since > 0.75) return null;
  const size = since < 0.12 ? since / 0.12 : 1 - (since - 0.12) / 0.63;
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => {
        const a = random(`pa${i}`) * Math.PI * 2;
        const far = (0.12 + Math.min(1, since * 3) * 0.42) * (0.5 + random(`pr${i}`) * 0.7);
        const at: V3 = [Math.cos(a) * far, 0.15 + random(`py${i}`) * 1.25, Math.sin(a) * far * 0.5 + 0.25];
        return (
          <group key={i} position={at} scale={Math.max(0.001, size * (0.7 + random(`ps${i}`) * 0.8))}>
            <Toon geometry={g} color={i % 3 ? "#ffffff" : "#ffd9f0"} shadow={false} />
          </group>
        );
      })}
    </>
  );
};
