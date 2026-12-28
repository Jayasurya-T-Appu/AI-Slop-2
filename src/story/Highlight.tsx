import { AbsoluteFill, Easing, interpolate, useVideoConfig } from "remotion";
import { PerspectiveCamera, Vector3 } from "three";

/** Shows one object: the rest of the picture gets darker, and a ring closes around it. Units are those of the set. */
export type HighlightPlan = { x: number; y: number; z?: number; size?: number; from?: number };

const clamped = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Highlight = ({
  at: [x, y, z],
  size,
  t,
  camera,
}: {
  at: [number, number, number];
  /** Radius of the ring */
  size: number;
  /** Seconds since it began */
  t: number;
  camera: {
    position: [number, number, number];
    lookAt: [number, number, number];
    fov: number;
  };
}) => {
  const { width, height } = useVideoConfig();
  if (t < 0) return null;
  const view = new PerspectiveCamera(camera.fov, width / height);
  view.position.set(...camera.position);
  view.lookAt(...camera.lookAt);
  view.updateMatrixWorld();
  const spot = new Vector3(x, y, z).project(view);
  const away = view.position.distanceTo(new Vector3(x, y, z));
  const unit = height / 2 / Math.tan((camera.fov * Math.PI) / 360) / away;
  const shown = interpolate(t, [0, 0.18, 1.1, 1.4], [0, 1, 1, 0], clamped);
  const close = interpolate(t, [0, 0.28], [2.4, 1], {
    ...clamped,
    easing: Easing.out(Easing.back(1.6)),
  });
  const r = size * unit * (close + Math.sin(t * 9) * 0.025);
  const [cx, cy] = [((spot.x + 1) / 2) * width, ((1 - spot.y) / 2) * height];
  return (
    <AbsoluteFill style={{ opacity: shown }}>
      <svg width={width} height={height}>
        <defs>
          <radialGradient id="dim" gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={r * 1.5}>
            <stop offset="0.62" stopColor="#0b0a18" stopOpacity="0" />
            <stop offset="1" stopColor="#0b0a18" stopOpacity="0.42" />
          </radialGradient>
        </defs>
        <rect width={width} height={height} fill="url(#dim)" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1b1420" strokeWidth={width * 0.02} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#ffd21f" strokeWidth={width * 0.011} />
      </svg>
    </AbsoluteFill>
  );
};
