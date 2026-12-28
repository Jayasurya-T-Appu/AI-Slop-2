type Framing = {
  /** Middle height, height and width of what must be visible around the person. No width: the whole cast. */
  box: { y: number; h: number; w?: number };
  /** Sideways and upward angle of the camera, in radians */
  side?: number;
  up?: number;
  fov?: number;
  /** Turns everyone to face the back of the hall */
  behind?: boolean;
};

/** Every camera angle a shot can use. Add new ones here. */
export const CAMERAS = {
  /** Eyes and mouth: strong feelings */
  close: { box: { y: 3.75, h: 2.7, w: 2.5 }, side: 0.1, fov: 30 },
  /** Waist up: talking, waving */
  medium: { box: { y: 3.2, h: 4, w: 3.2 }, side: -0.12, fov: 34 },
  /** Head to toe: walking, running, sitting, jumping */
  full: { box: { y: 2.6, h: 5.5, w: 3.4 }, side: 0.2, fov: 38 },
  /** Everyone in the shot, head to toe */
  group: { box: { y: 2.6, h: 5.4 }, fov: 48 },
  /** From an angle, with the lockers behind */
  side: { box: { y: 3.1, h: 4.2, w: 3 }, side: 0.62, fov: 34 },
  /** Looking up: brave, big, or threatening */
  low: { box: { y: 2.8, h: 5, w: 3 }, side: -0.3, up: -0.3, fov: 44 },
  /** Looking down: small, alone, or in trouble */
  high: { box: { y: 2.7, h: 5.4, w: 3.4 }, side: 0.25, up: 0.45, fov: 40 },
  /** The whole hallway: a new place, or feeling small */
  wide: { box: { y: 3.9, h: 9, w: 8 }, fov: 46 },
  /** The rule board of the town, for the spot "board" */
  sign: { box: { y: 8.7, h: 6.4, w: 8 }, fov: 40 },
  /** From the ground up at somebody huge, who stands `far` behind the others */
  giant: { box: { y: 2.75, h: 5.9, w: 3.2 }, side: -0.1, up: -0.35, fov: 62 },
  /** From behind the characters, toward the doors */
  back: { box: { y: 2.7, h: 6 }, side: 0.12, up: 0.08, fov: 48, behind: true },
} satisfies Record<string, Framing>;
export type CameraName = keyof typeof CAMERAS;

const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));

/**
 * Works out where the camera stands so that the box fills the picture below the captions.
 * `progress` goes from 0 to 1 during the shot; every shot moves a little so none looks frozen.
 */
export const frameShot = ({
  camera,
  target: [x, y, z],
  castWidth,
  hat,
  size,
  aspect,
  progress,
  index,
  flip,
}: {
  camera: CameraName;
  /** Where the person stands. y is above 0 only when sitting lowers them (negative) or they jump. */
  target: [number, number, number];
  castWidth: number;
  /** Extra height for a tall hat */
  hat: number;
  size: number;
  aspect: number;
  progress: number;
  index: number;
  flip: boolean;
}) => {
  const { box: base, side = 0, up = 0, fov = 38 }: Framing = CAMERAS[camera];
  const box = { ...base, y: base.y + hat / 2, h: base.h + hat };
  // Captions cover the top of the picture
  const [top, bottom] = aspect < 1 ? [0.27, 0.95] : [0.2, 0.94];
  const visible = Math.max(
    (box.h * size) / (bottom - top),
    ((box.w ?? castWidth) * size) / (aspect * 0.94),
  );
  const zoom = index % 2 ? 0.96 + progress * 0.07 : 1.05 - progress * 0.08;
  const distance = (visible / 2 / Math.tan((fov * Math.PI) / 360) + 0.8) * zoom;

  const lookY = box.y * size + y + ((top + bottom) / 2 - 0.5) * visible;
  const drift = (progress - 0.5) * 0.07 * (index % 3 === 0 ? -1 : 1);
  // Stay between the walls
  const reach = clamp(Math.sin((flip ? -side : side) + drift) * distance, -5.6 - x, 5.6 - x);
  const camY = clamp(lookY + Math.sin(up) * distance, 0.6, 8.6);
  const camZ = z + Math.sqrt(Math.max(1, distance ** 2 - reach ** 2 - (camY - lookY) ** 2));
  return {
    position: [x + reach, camY, camZ] as [number, number, number],
    lookAt: [x, lookY, z] as [number, number, number],
    fov,
    distance,
  };
};
