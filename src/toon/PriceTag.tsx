import { useMemo } from "react";
import { Easing, interpolate } from "remotion";
import { ExtrudeGeometry, Shape } from "three";
import { Label } from "./things";
import type { V3 } from "./shapes";
import { Toon } from "./ToonStage";

export const TAG_COLORS = {
  plain: { card: "#ffd91f", ink: "#c3201a" },
  /** Something precious: bigger, with rays that turn */
  gold: { card: "#ffc52e", ink: "#7a2a00" },
  zero: { card: "#fdf8ee", ink: "#c3201a" },
};
export type TagColor = keyof typeof TAG_COLORS;

/**
 * A price that floats in the air. The tip points down at whatever it belongs to, and is at `position`.
 * It looks at `eye`, the camera, and pops up `t` = 0 seconds after nothing was there.
 */
export const PriceTag = ({ text, position, eye, t, now, color = "plain", size = 1 }: { text: string; position: V3; eye: V3; t: number; now: number; color?: TagColor; size?: number }) => {
  const { card, ink } = TAG_COLORS[color];
  const wide = Math.max(0.34, [...text].reduce((sum, c) => sum + (/\p{M}/u.test(c) ? 0.1 : /[,. ]/.test(c) ? 0.05 : c.charCodeAt(0) > 0xd00 && c !== "₹" ? 0.16 : 0.1), 0.1));
  const shapes = useMemo(() => {
    const [x, low, high, r] = [wide / 2, 0.09, 0.33, 0.045];
    const s = new Shape();
    s.moveTo(0, 0).lineTo(0.055, low).lineTo(x - r, low).quadraticCurveTo(x, low, x, low + r).lineTo(x, high - r).quadraticCurveTo(x, high, x - r, high);
    s.lineTo(r - x, high).quadraticCurveTo(-x, high, -x, high - r).lineTo(-x, low + r).quadraticCurveTo(-x, low, r - x, low).lineTo(-0.055, low).lineTo(0, 0);
    const rays = new Shape();
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const d = (i % 2 ? 0.72 : 1) * (wide * 0.5 + 0.13);
      if (i) rays.lineTo(Math.cos(a) * d, Math.sin(a) * d);
      else rays.moveTo(d, 0);
    }
    rays.closePath();
    const flat = { depth: 0.02, bevelEnabled: false };
    return { card: new ExtrudeGeometry(s, flat), rays: new ExtrudeGeometry(rays, flat) };
  }, [wide]);
  if (t < 0) return null;
  const pop = interpolate(t, [0, 0.24], [0.05, 1], { easing: Easing.out(Easing.back(2.6)), extrapolateRight: "clamp" });
  const y = position[1] + Math.sin(now * 2.6 + position[0] * 3) * 0.018;
  return (
    <group
      position={[position[0], y, position[2]]}
      rotation={[0, Math.atan2(eye[0] - position[0], eye[2] - position[2]), Math.sin(now * 2.1 + position[0]) * 0.03]}
      scale={pop * size}
    >
      {color === "gold" ? (
        <group position={[0, 0.21, -0.05]} rotation={[0, 0, now * 0.5]}>
          <Toon geometry={shapes.rays} color="#fff2a8" shadow={false} />
        </group>
      ) : null}
      <Toon geometry={shapes.card} color={card} shadow={false} />
      <Label text={text} position={[0, 0.21, 0.03]} height={0.235} color={ink} />
    </group>
  );
};
