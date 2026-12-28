import { random } from "remotion";
import { Color, DoubleSide } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { ReactNode } from "react";
import { Block, type Vec3 } from "../components/Block";

const HALF_WIDTH = 7;
const HEIGHT = 9.6;
const FRONT = 13;
const BACK = -25;
const LENGTH = FRONT - BACK;
const MIDDLE = (FRONT + BACK) / 2;
const BAY = 5.4;
const WINDOW_W = 4.3;
const SILL = 2.1;
const TOP = 8.5;
const SUN: Vec3 = [30, 14, -7];

/** Pass to <Stage>: low, warm morning sun through the windows, with soft shadows. */
export const HALLWAY_STAGE = {
  background: "#fff1da",
  shadowArea: 26,
  haze: { color: "#ecd2a8", density: 0.014 },
  bloom: { intensity: 0.45, threshold: 0.9, radius: 0.75 },
  exposure: 1.05,
  shafts: {
    color: "#ffd9a3",
    intensity: 0.15,
    sun: SUN,
    softness: 0.02,
    wallX: HALF_WIDTH,
    room: { min: [-HALF_WIDTH, 0, BACK] as Vec3, max: [HALF_WIDTH, HEIGHT, FRONT] as Vec3 },
    // Every other window, a bit narrower than the glass: light from all of them merges into fog
    windows: {
      firstZ: BACK + BAY * 3.5,
      spacing: BAY * 2,
      halfWidth: 1.1,
      bottom: SILL + 0.1,
      top: TOP - 0.24,
      barY: SILL + (TOP - SILL) * 0.68,
      barHalf: 0.3,
    },
  },
  lighting: {
    // Low morning sun, far enough out to cover the whole hall
    keyPosition: SUN,
    keyColor: "#ffd9a3",
    keyLight: 4.2,
    skyLight: 1,
    skyColor: "#fff4e0",
    groundColor: "#c2a27c",
    fillLight: 1.9,
    intensity: 0.24,
    shadowBlur: 4,
    sunSize: 0.6,
  },
};

/** The same hall after dark: moonlight through the windows and cool blue air. */
export const HALLWAY_NIGHT_STAGE = {
  ...HALLWAY_STAGE,
  background: "#0c1c52",
  haze: { color: "#10256b", density: 0.02 },
  exposure: 1.1,
  shafts: { ...HALLWAY_STAGE.shafts, color: "#5b86ff", intensity: 0.05 },
  lighting: {
    ...HALLWAY_STAGE.lighting,
    keyColor: "#6f97ff",
    keyLight: 1.5,
    skyLight: 0.9,
    skyColor: "#3d63e0",
    groundColor: "#1a2350",
    fillLight: 0.25,
    fillColor: "#5f7dff",
    intensity: 0.06,
  },
};
export type TimeOfDay = "morning" | "night";

const C = {
  wall: "#f6ead3",
  wallLow: "#e9d6b4",
  trim: "#fffaf0",
  tileA: "#e2d5bd",
  tileB: "#a9c9de",
  lockers: ["#2f7fd6", "#2a73c6", "#3a8ce4"],
  lockerDark: "#1b4f8f",
  lockerInside: "#173f70",
  metal: "#dfe6ee",
  door: "#e8743b",
  doorDark: "#c4572a",
  wood: "#c98b4e",
  woodDark: "#8a5a32",
  leaf: "#4fae57",
};

const range = (n: number) => new Array(n).fill(0).map((_, i) => i);

const PAINTED_METAL = { roughness: 0.6, metalness: 0.08 };
const LOCKER_W = 1.5;
const LOCKER_H = 5.6;
const LOCKER_D = 1;
const OPEN_LOCKER = 7;

/** One locker facing +z, standing on y = 0. */
const Locker = ({ index }: { index: number }) => {
  const color = C.lockers[(index * 2) % 3];
  const open = index === OPEN_LOCKER;
  const door = (
    <>
      <Block
        size={[LOCKER_W - 0.12, LOCKER_H - 0.55, 0.12]}
        color={color}
        {...PAINTED_METAL}
        radius={0.05}
      />
      {[0, 1, 2].map((i) => (
        <Block
          key={i}
          size={[0.72, 0.09, 0.05]}
          color={C.lockerDark}
          {...PAINTED_METAL}
          position={[0, 2 - i * 0.2, 0.06]}
          radius={0.02}
        />
      ))}
      {[0, 1].map((i) => (
        <Block
          key={i}
          size={[0.72, 0.09, 0.05]}
          color={C.lockerDark}
          {...PAINTED_METAL}
          position={[0, -2 - i * 0.2, 0.06]}
          radius={0.02}
        />
      ))}
      <Block size={[0.4, 0.24, 0.05]} color={C.trim} position={[0, 1.15, 0.07]} radius={0.02} />
      <Block size={[0.16, 0.62, 0.14]} color={C.metal} position={[0.48, 0.1, 0.1]} radius={0.05} />
      <Block
        size={[0.2, 0.22, 0.12]}
        color="#f2b632"
        position={[0.48, -0.36, 0.12]}
        radius={0.05}
      />
    </>
  );
  return (
    <group>
      {open ? (
        <>
          <Block
            size={[LOCKER_W - 0.02, LOCKER_H, 0.12]}
            color={C.lockerInside}
            {...PAINTED_METAL}
            position={[0, LOCKER_H / 2 + 0.3, -0.42]}
          />
          {[-1, 1].map((s) => (
            <Block
              key={s}
              size={[0.1, LOCKER_H, LOCKER_D]}
              color={color}
              {...PAINTED_METAL}
              position={[s * (LOCKER_W / 2 - 0.05), LOCKER_H / 2 + 0.3, 0]}
            />
          ))}
          {[0.35, 4.3, LOCKER_H + 0.25].map((y) => (
            <Block
              key={y}
              size={[LOCKER_W - 0.1, 0.1, LOCKER_D]}
              color={C.lockerDark}
              {...PAINTED_METAL}
              position={[0, y, 0]}
            />
          ))}
          {/* Books on the shelf and a backpack below */}
          {["#e2492f", "#ffbf00", "#4fae57", "#8f5bd6"].map((c, i) => (
            <Block
              key={c}
              size={[0.2, 0.85 - (i % 2) * 0.14, 0.62]}
              color={c}
              position={[-0.42 + i * 0.23, 4.76 - (i % 2) * 0.07, 0.05]}
              radius={0.03}
            />
          ))}
          <Block size={[1, 1.25, 0.6]} color="#ff8a1f" position={[0, 1.05, 0]} radius={0.2} />
          <Block size={[0.7, 0.5, 0.2]} color="#d96a08" position={[0, 0.85, 0.34]} radius={0.08} />
          {/* Door swung open on its far hinge, so the inside faces the front of the hall */}
          <group
            position={[LOCKER_W / 2 - 0.06, LOCKER_H / 2 + 0.3, LOCKER_D / 2]}
            rotation={[0, 1.75, 0]}
          >
            <group position={[-LOCKER_W / 2 + 0.06, 0, 0]}>{door}</group>
          </group>
        </>
      ) : (
        <>
          <Block
            size={[LOCKER_W - 0.02, LOCKER_H, LOCKER_D]}
            color={C.lockers[(index * 2) % 3]}
            {...PAINTED_METAL}
            position={[0, LOCKER_H / 2 + 0.3, 0]}
            radius={0.06}
          />
          <group position={[0, LOCKER_H / 2 + 0.3, LOCKER_D / 2 + 0.03]}>{door}</group>
        </>
      )}
    </group>
  );
};

/** Paper poster facing +z. */
const Poster = ({ color, children }: { color: string; children: ReactNode }) => (
  <group>
    <Block size={[1.9, 1.5, 0.08]} color="#ffffff" radius={0.03} />
    <Block size={[1.7, 1.3, 0.06]} color={color} position={[0, 0, 0.03]} radius={0.03} />
    {children}
  </group>
);

const LeftWall = () => {
  const count = Math.floor(LENGTH / LOCKER_W);
  return (
    <group position={[-HALF_WIDTH, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      {/* In here x runs toward the back of the hall and z points into it */}
      <Block size={[LENGTH, HEIGHT, 0.5]} color={C.wall} position={[-MIDDLE, HEIGHT / 2, -0.25]} />
      <Block size={[LENGTH, 0.3, 1]} color={C.lockerDark} position={[-MIDDLE, 0.15, 0.5]} />
      <Block
        size={[LENGTH, 0.22, 1.2]}
        color={C.lockerDark}
        position={[-MIDDLE, LOCKER_H + 0.41, 0.55]}
      />
      {range(count).map((i) => (
        <group key={i} position={[-FRONT + LOCKER_W * (i + 0.5), 0, 0.5]}>
          <Locker index={i} />
        </group>
      ))}
      <group position={[-3.5, 7.75, 0.05]}>
        <Poster color="#ffd35c">
          <Block
            size={[0.6, 0.6, 0.08]}
            color="#ff8a1f"
            position={[0, 0, 0.07]}
            rotation={[0, 0, 0.78]}
          />
          <Block size={[0.6, 0.6, 0.08]} color="#ff8a1f" position={[0, 0, 0.08]} />
        </Poster>
      </group>
      <group position={[1.5, 7.75, 0.05]}>
        <Poster color="#8fd18b">
          {[-0.45, 0, 0.45].map((x, i) => (
            <Block
              key={x}
              size={[0.28, 0.4 + i * 0.25, 0.08]}
              color="#ffffff"
              position={[x, -0.4 + i * 0.125, 0.07]}
            />
          ))}
        </Poster>
      </group>
      <group position={[7, 7.75, 0.05]}>
        <Poster color="#ff9fc0">
          <Block size={[0.9, 0.3, 0.08]} color="#ffffff" position={[0, 0.2, 0.07]} />
          <Block size={[0.6, 0.3, 0.08]} color="#ffffff" position={[0, -0.2, 0.07]} />
        </Poster>
      </group>
    </group>
  );
};

const Window = ({ night }: { night: boolean }) => {
  const h = TOP - SILL;
  const y = SILL + h / 2;
  return (
    <group>
      <mesh position={[0, y, -0.1]}>
        <planeGeometry args={[WINDOW_W, h]} />
        <meshStandardMaterial
          color="#000000"
          emissive={night ? "#3458c8" : "#fff0d6"}
          emissiveIntensity={night ? 0.5 : 1.75}
          transparent
          opacity={night ? 0.8 : 0.45}
          roughness={0.05}
          depthWrite={false}
        />
      </mesh>
      {[-1, 1].map((s) => (
        <Block
          key={s}
          size={[0.24, h, 0.6]}
          color={C.trim}
          position={[s * (WINDOW_W / 2 - 0.12), y, 0]}
        />
      ))}
      <Block size={[WINDOW_W, 0.24, 0.6]} color={C.trim} position={[0, TOP - 0.12, 0]} />
      <Block size={[0.16, h, 0.24]} color={C.trim} position={[0, y, 0]} />
      <Block size={[WINDOW_W, 0.16, 0.24]} color={C.trim} position={[0, SILL + h * 0.68, 0]} />
      <Block
        size={[WINDOW_W + 0.4, 0.2, 1.1]}
        color={C.trim}
        position={[0, SILL, 0.3]}
        radius={0.07}
      />
    </group>
  );
};

const Plant = () => (
  <group>
    <Block size={[0.55, 0.5, 0.55]} color="#d9683c" position={[0, 0.25, 0]} radius={0.1} />
    <Block size={[0.7, 0.6, 0.6]} color={C.leaf} position={[0, 0.78, 0]} radius={0.18} />
    <Block size={[0.45, 0.45, 0.45]} color="#6cc96f" position={[0.12, 1.2, 0]} radius={0.15} />
  </group>
);

const Bench = () => (
  <group>
    <Block size={[3.6, 0.22, 1.1]} color={C.wood} position={[0, 1.05, 0]} radius={0.08} />
    {[-1.4, 1.4].map((x) => (
      <Block key={x} size={[0.24, 0.95, 0.9]} color={C.woodDark} position={[x, 0.48, 0]} />
    ))}
  </group>
);

const RightWall = ({ night }: { night: boolean }) => {
  const bays = Math.ceil(LENGTH / BAY);
  return (
    <group position={[HALF_WIDTH, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
      {/* In here x runs toward the front of the hall and z points into it */}
      <Block size={[LENGTH, SILL, 0.5]} color={C.wallLow} position={[MIDDLE, SILL / 2, -0.25]} />
      <Block size={[LENGTH, 0.35, 0.16]} color={C.lockerDark} position={[MIDDLE, 0.18, 0.04]} />
      <Block
        size={[LENGTH, HEIGHT - TOP, 0.5]}
        color={C.wall}
        position={[MIDDLE, (HEIGHT + TOP) / 2, -0.25]}
      />
      {range(bays).map((i) => {
        const x = BACK + BAY * (i + 0.5);
        return (
          <group key={i} position={[x, 0, 0]}>
            <Block
              size={[BAY - WINDOW_W, TOP - SILL, 0.56]}
              color={C.wall}
              position={[BAY / 2, (TOP + SILL) / 2, -0.2]}
            />
            <group position={[0, 0, -0.2]}>
              <Window night={night} />
            </group>
            {i % 2 === 0 ? (
              <group position={[1.2, SILL + 0.1, 0.25]}>
                <Plant />
              </group>
            ) : (
              <group position={[0, 0, 0.75]}>
                <Bench />
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
};

const TILE = 1.75;
const TILE_GEOMETRY = new RoundedBoxGeometry(TILE - 0.03, 0.3, TILE - 0.03, 4, 0.035);
const TILE_COLORS = ["#e3d3b6", "#a9bccb", "#d8c6a6", "#bcc6c8"];

/** Separate beveled tiles with grout lines. Tones and angles vary slightly, like real stone. */
const Floor = () => (
  <>
    <Block
      size={[HALF_WIDTH * 2 + 1, 0.4, LENGTH]}
      color="#8f8370"
      position={[0, -0.25, MIDDLE]}
      radius={0.02}
    />
    {range(8).flatMap((col) =>
      range(Math.ceil(LENGTH / TILE)).map((row) => {
        const r = (k: string) => random(`tile-${col}-${row}-${k}`) - 0.5;
        const color = new Color(TILE_COLORS[((col + row) % 2) + (r("tone") > 0.12 ? 2 : 0)]);
        color.offsetHSL(0, 0, r("light") * 0.07);
        return (
          <mesh
            key={`${col}-${row}`}
            receiveShadow
            geometry={TILE_GEOMETRY}
            rotation={[r("a") * 0.005, 0, r("b") * 0.005]}
            position={[-HALF_WIDTH + TILE * (col + 0.5), -0.15, FRONT - TILE * (row + 0.5)]}
          >
            <meshStandardMaterial color={color} roughness={0.4 + r("rough") * 0.12} />
          </mesh>
        );
      }),
    )}
  </>
);

/** Hanging lamp with a cone shade and a round bulb. */
const Lamp = ({ night }: { night: boolean }) => (
  <group position={[0, HEIGHT, 0]}>
    <mesh position={[0, -0.7, 0]}>
      <cylinderGeometry args={[0.025, 0.025, 1.4, 12]} />
      <meshStandardMaterial color="#3a3f4a" />
    </mesh>
    <mesh position={[0, -1.4, 0]}>
      <cylinderGeometry args={[0.13, 0.17, 0.26, 32]} />
      <meshStandardMaterial color="#2c5c9e" roughness={0.45} metalness={0.1} />
    </mesh>
    <mesh position={[0, -1.78, 0]}>
      <cylinderGeometry args={[0.17, 0.98, 0.56, 64, 1, true]} />
      <meshStandardMaterial color="#2f69b8" roughness={0.45} metalness={0.1} side={DoubleSide} />
    </mesh>
    <mesh position={[0, -2.03, 0]}>
      <sphereGeometry args={[0.36, 40, 28]} />
      <meshStandardMaterial
        color="#fff6e2"
        emissive="#ffe9c4"
        emissiveIntensity={night ? 0.35 : 0.7}
      />
    </mesh>
  </group>
);

const Ceiling = ({ night }: { night: boolean }) => (
  <>
    <Block
      size={[HALF_WIDTH * 2 + 1, 0.4, LENGTH]}
      color="#fbf6ea"
      position={[0, HEIGHT + 0.2, MIDDLE]}
      radius={0.02}
    />
    {range(Math.ceil(LENGTH / BAY)).map((i) => {
      const z = BACK + BAY * (i + 0.5);
      return (
        <group key={i}>
          <Block
            size={[HALF_WIDTH * 2, 0.35, 0.4]}
            color={C.wallLow}
            position={[0, HEIGHT - 0.1, z + BAY / 2]}
          />
          <group position={[0, 0, z]}>{z < -5 ? <Lamp night={night} /> : null}</group>
        </group>
      );
    })}
  </>
);

const EndWall = () => (
  <group position={[0, 0, BACK]}>
    <Block size={[HALF_WIDTH * 2, HEIGHT, 0.5]} color={C.wall} position={[0, HEIGHT / 2, -0.25]} />
    <Block size={[6.4, 6.9, 0.4]} color={C.trim} position={[0, 3.4, 0.05]} radius={0.1} />
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 1.45, 3.2, 0.25]}>
        <Block size={[2.75, 6.2, 0.25]} color={C.door} radius={0.08} />
        <Block size={[1.4, 2.1, 0.12]} color={C.trim} position={[0, 1.3, 0.12]} radius={0.05} />
        <Block size={[1.15, 1.85, 0.1]} color="#bfe8f7" position={[0, 1.3, 0.16]} radius={0.04} />
        <Block size={[2.1, 0.7, 0.1]} color={C.doorDark} position={[0, -2.3, 0.12]} radius={0.05} />
        <Block
          size={[0.2, 1.1, 0.25]}
          color={C.metal}
          position={[s * -1, -0.4, 0.2]}
          radius={0.08}
        />
      </group>
    ))}
    {/* Clock showing three */}
    <group position={[0, 7.95, 0.1]}>
      <Block size={[1.6, 1.6, 0.25]} color={C.lockerDark} radius={0.12} />
      <Block size={[1.3, 1.3, 0.25]} color="#ffffff" position={[0, 0, 0.05]} radius={0.12} />
      <group rotation={[0, 0, -Math.PI / 2]}>
        <Block size={[0.11, 0.42, 0.06]} color="#2b2024" position={[0, 0.18, 0.2]} radius={0.02} />
      </group>
      <group>
        <Block size={[0.08, 0.56, 0.06]} color="#2b2024" position={[0, 0.24, 0.22]} radius={0.02} />
      </group>
    </group>
  </group>
);

/** Lawn and trees seen through the windows. They cast no shadows into the hall. */
const Outside = () => (
  <group position={[HALF_WIDTH, 0, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[31, -0.6, MIDDLE]}>
      <planeGeometry args={[60, 110]} />
      <meshStandardMaterial color="#7ccb58" />
    </mesh>
    {range(9).map((i) => (
      <group key={i} position={[13 + (i % 3) * 4, -0.6, 8 - i * 6.5]} scale={1.1 + (i % 2) * 0.3}>
        {(
          [
            [[0.8, 3, 0.8], [0, 1.5, 0], "#855632"],
            [[3.2, 2.2, 3.2], [0, 3.9, 0], "#3f9a4b"],
            [[2.2, 1.5, 2.2], [0, 5.5, 0], "#59b65f"],
          ] as [Vec3, Vec3, string][]
        ).map(([size, position, color]) => (
          <mesh key={color} position={position}>
            <boxGeometry args={size} />
            <meshStandardMaterial color={color} roughness={0.8} />
          </mesh>
        ))}
      </group>
    ))}
  </group>
);

/** School hallway along the z axis: lockers on the left, windows on the right, doors at the back. */
export const Hallway = ({ time = "morning" }: { time?: TimeOfDay }) => (
  <>
    <Floor />
    <Ceiling night={time === "night"} />
    <LeftWall />
    <RightWall night={time === "night"} />
    <EndWall />
    <Outside />
  </>
);
