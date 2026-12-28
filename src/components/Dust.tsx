import { random, useCurrentFrame, useVideoConfig } from "remotion";
import type { Vec3 } from "./Block";

/** Tiny specks drifting in the light, inside a box around `center`. */
export const Dust = ({
  center,
  size,
  count = 70,
  color = "#fff3d8",
  still = false,
  scale = 1,
}: {
  center: Vec3;
  size: Vec3;
  count?: number;
  color?: string;
  /** Hangs in the air without moving */
  still?: boolean;
  scale?: number;
}) => {
  const now = useCurrentFrame() / useVideoConfig().fps;
  const t = still ? 0 : now;
  return (
    <>
      {new Array(count).fill(0).map((_, i) => {
        const r = (k: string) => random(`dust-${i}-${k}`);
        const drift = (k: string) =>
          Math.sin(t * (0.25 + r(`${k}s`) * 0.5) + r(`${k}p`) * 6.28) * 0.35;
        return (
          <mesh
            key={i}
            position={[
              center[0] + (r("x") - 0.5) * size[0] + drift("x"),
              center[1] + (r("y") - 0.5) * size[1] + drift("y"),
              center[2] + (r("z") - 0.5) * size[2] + drift("z"),
            ]}
            scale={(0.01 + r("size") * 0.016) * scale}
          >
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial color={color} transparent opacity={0.3 + r("o") * 0.5} />
          </mesh>
        );
      })}
    </>
  );
};
