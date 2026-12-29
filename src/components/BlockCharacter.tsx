import { useMemo } from "react";
import { Block, COLORS, FoldsContext, type Vec3 } from "./Block";
import { type Expression, Face, Glasses, type Talk } from "./Faces";
import { Hair, Hat } from "./Hair";
import { checked } from "./fabric";
import { box, merge, Solid } from "./solid";
import { LookContext, type LookName, LOOKS, useLook } from "./looks";

const HEAD_SCALE = 0.8;

/** One leg's joints in radians. Negative hip swings forward; positive knee bends back; `out` turns the leg outward; `slide` moves it forward. */
export type LegPose = {
  out?: number;
  slide?: number;
  hip?: number;
  knee?: number;
  ankle?: number;
};

/** All angles in radians. With no props he stands still, facing +z. */
export type Pose = {
  expression?: Expression;
  /** Set while this person speaks: moves the mouth */
  talk?: Talk;
  headTurn?: number;
  headTilt?: number;
  headNod?: number;
  /** Bend forward from the hips */
  lean?: number;
  /** Turn the upper body, leaving the feet in place */
  twist?: number;
  sway?: number;
  leftArm?: Vec3;
  rightArm?: Vec3;
  leftElbow?: Vec3;
  rightElbow?: Vec3;
  leftLeg?: LegPose;
  rightLeg?: LegPose;
  /** Height of the feet above the ground */
  hop?: number;
  /** Move the whole body forward or back */
  shiftZ?: number;
  scarfSwing?: number;
  /** Squash (below 1) and stretch (above 1), from the ground up */
  stretch?: number;
  /** 0 is open and 1 is closed */
  blink?: number;
};

/** Things for the right hand. Add new ones here. */
export const HELD = {
  /** Old pocket watch, for the action "hold": its face looks at the camera */
  watch: () => (
    <group position={[0, -0.62, 0]} rotation={[1.5, 0, 0]}>
      <group position={[0, 0.42, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.52, 0.52, 0.2, 40]} />
          <meshStandardMaterial color="#d9a02c" roughness={0.3} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.11, 0]}>
          <cylinderGeometry args={[0.42, 0.42, 0.02, 40]} />
          <meshStandardMaterial color="#fff6dc" emissive="#ffe2a0" emissiveIntensity={0.5} />
        </mesh>
      </group>
      {/* Hands at five to twelve, and the crown */}
      <Block
        size={[0.05, 0.3, 0.03]}
        color="#2b2024"
        position={[-0.06, 0.55, 0.25]}
        rotation={[0, 0, 0.45]}
        radius={0.01}
      />
      <Block size={[0.07, 0.22, 0.03]} color="#2b2024" position={[0, 0.51, 0.25]} radius={0.01} />
      <Block size={[0.18, 0.2, 0.16]} color="#b98420" position={[0, 1.0, 0.1]} radius={0.05} />
    </group>
  ),
  hat: () => (
    <group position={[0.5, -0.95, -0.75]} rotation={[1.35, 0, 0]} scale={0.72}>
      <Hat kind="wideHat" />
    </group>
  ),
  torch: () => (
    <group position={[0, -0.66, 0.1]} rotation={[1.5, 0, 0]}>
      <Block size={[0.2, 2, 0.2]} color="#6b4430" position={[0, 0.5, 0]} radius={0.06} />
      <Block size={[0.4, 0.36, 0.4]} color="#3a3f4c" position={[0, 1.5, 0]} radius={0.08} />
      {(
        [
          [0.55, "#ff7a22", 1.85],
          [0.38, "#ffc23c", 2.15],
        ] as const
      ).map(([size, color, y]) => (
        <mesh key={y} position={[0, y, 0]} rotation={[0.3, 0.7, 0.4]}>
          <boxGeometry args={[size, size, size]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.4} />
        </mesh>
      ))}
    </group>
  ),
  /** Glass of milk tea */
  tea: () => (
    <group position={[0, -0.62, 0]} rotation={[1.5, 0, 0]}>
      <group position={[0, 0.34, 0.16]}>
        <mesh castShadow position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.2, 0.165, 0.5, 28]} />
          <meshStandardMaterial
            color="#a8540f"
            emissive="#e87a10"
            emissiveIntensity={0.14}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[0, 0.225, 0]}>
          <cylinderGeometry args={[0.206, 0.2, 0.07, 28]} />
          <meshStandardMaterial color="#f6dfb8" roughness={0.9} />
        </mesh>
        {/* The glass around it: thin sides, thick bottom, ridges and a shiny rim */}
        <mesh renderOrder={3}>
          <cylinderGeometry args={[0.25, 0.19, 0.78, 28, 1, true]} />
          <meshStandardMaterial
            color="#eaf6f7"
            transparent
            opacity={0.07}
            roughness={0.06}
            envMapIntensity={5}
            side={2}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, -0.36, 0]}>
          <cylinderGeometry args={[0.192, 0.188, 0.07, 28]} />
          <meshStandardMaterial color="#d7e8ec" roughness={0.08} transparent opacity={0.8} />
        </mesh>
        {new Array(10).fill(0).map((_, i) => (
          <group key={i} rotation={[0, (i / 10) * Math.PI * 2, 0]}>
            <mesh position={[0, -0.12, 0.215]} rotation={[0.075, 0, 0]} renderOrder={4}>
              <boxGeometry args={[0.02, 0.4, 0.012]} />
              <meshStandardMaterial color="#ffffff" transparent opacity={0.4} depthWrite={false} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.39, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.25, 0.013, 8, 36]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.8} roughness={0.05} />
        </mesh>
      </group>
    </group>
  ),
  phone: () => (
    <group position={[0, -0.62, 0]} rotation={[1.5, 0, 0]}>
      <Block size={[0.5, 0.92, 0.09]} color="#17181f" position={[0, 0.34, 0.16]} radius={0.05} />
      <mesh position={[0, 0.34, 0.215]}>
        <planeGeometry args={[0.42, 0.8]} />
        <meshStandardMaterial color="#5fb0ff" emissive="#5fb0ff" emissiveIntensity={0.7} />
      </mesh>
      <mesh position={[0, 0.34, 0.11]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.42, 0.8]} />
        <meshStandardMaterial color="#5fb0ff" emissive="#5fb0ff" emissiveIntensity={0.7} />
      </mesh>
    </group>
  ),
  /** One lonely sock, for the action "hold" */
  sock: () => (
    <group position={[0, -0.62, 0.02]} rotation={[1.5, 0, 0]}>
      <Block size={[0.5, 1.1, 0.3]} color="#f4efe6" fabric position={[0, 0.75, 0.2]} />
      <Block size={[0.85, 0.42, 0.3]} color="#e2312f" fabric position={[0.18, 0.2, 0.2]} />
      {[0.7, 1, 1.24].map((y) => (
        <Block key={y} size={[0.53, 0.13, 0.33]} color="#e2312f" fabric position={[0, y, 0.2]} />
      ))}
    </group>
  ),
  /** For the action "sweep" */
  broom: () => (
    <group position={[0, -0.62, 0]} rotation={[1.5, 0, 0]}>
      <Block size={[0.13, 3, 0.13]} color="#b98a4e" position={[0, 0.25, 0.1]} radius={0.05} />
      <Block size={[0.5, 0.2, 0.3]} color="#d9483b" position={[0, -1.05, 0.1]} radius={0.06} />
      <Block size={[0.85, 0.6, 0.36]} color="#e8c56a" position={[0, -1.4, 0.1]} radius={0.08} />
    </group>
  ),
  biscuit: () => (
    <group position={[0, -0.72, 0.24]} rotation={[0.5, 0, 0]}>
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.1, 26]} />
        <meshStandardMaterial color="#d9953a" roughness={0.8} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.sin(i * 1.9) * 0.16, Math.cos(i * 1.9) * 0.16, 0.05]}>
          <sphereGeometry args={[0.045, 10, 8]} />
          <meshStandardMaterial color="#7a431a" />
        </mesh>
      ))}
    </group>
  ),
  /** Flower pot with a tiny plant */
  pot: () => (
    <group position={[0, -0.62, 0]} rotation={[1.5, 0, 0]}>
      <group position={[0, 0.42, 0.2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.56, 0.38, 0.86, 28]} />
          <meshStandardMaterial color="#c8613a" roughness={0.8} />
        </mesh>
        <mesh castShadow position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.66, 0.62, 0.24, 28]} />
          <meshStandardMaterial color="#d8744a" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.51, 0]}>
          <cylinderGeometry args={[0.56, 0.56, 0.1, 28]} />
          <meshStandardMaterial color="#4a2f20" roughness={1} />
        </mesh>
        <Block size={[0.09, 0.5, 0.09]} color="#4f8f3c" position={[0, 0.78, 0]} radius={0.03} />
        {([-1, 1] as const).map((s) => (
          <Block
            key={s}
            size={[0.46, 0.1, 0.28]}
            color="#5cb84a"
            position={[s * 0.24, 1.05, 0]}
            rotation={[0, 0, s * 0.5]}
            radius={0.05}
          />
        ))}
      </group>
    </group>
  ),
  package: () => (
    <group position={[0.6, -1.15, -0.1]} scale={0.85}>
      <Block size={[1.5, 1.1, 1.1]} color="#c9945a" radius={0.06} />
      <Block size={[0.24, 1.13, 1.13]} color="#d9483b" radius={0.03} />
      <Block size={[1.53, 0.24, 1.13]} color="#d9483b" radius={0.03} />
    </group>
  ),
};
export type HeldName = keyof typeof HELD;

const HIP = 0.95;
const THIGH = 0.4;
const SHIN = 0.3;
const SOLE = 0.25;
const HEEL = -0.31;
const TOE = 0.51;

/** How far the lowest point of the boot is below the hip. */
const legReach = ({ hip = 0, knee = 0, ankle = 0 }: LegPose) => {
  const shin = hip + knee;
  const foot = shin + ankle;
  const below = (z: number) => SOLE * Math.cos(foot) + z * Math.sin(foot);
  return THIGH * Math.cos(hip) + SHIN * Math.cos(shin) + Math.max(below(HEEL), below(TOE));
};

// Forearms and shins are slightly thinner than the part above, so joints overlap cleanly.
const Arm = ({
  side,
  rotation,
  elbow,
  holding,
}: {
  side: 1 | -1;
  rotation: Vec3;
  elbow: Vec3;
  holding?: HeldName;
}) => {
  const { colors: c, outfit, watch } = useLook();
  const cloth = outfit === "shirt" ? checked(c.coat, c.scarfDark) : undefined;
  const Held = holding ? HELD[holding] : null;
  return (
    <group position={[side * 0.78, 2.02, 0]} rotation={rotation}>
      <Block
        size={outfit ? [0.36, 0.7, 0.42] : [0.42, 0.7, 0.5]}
        color={outfit ? c.skin : c.coat}
        fabric={!outfit}
        position={[side * 0.18, -0.275, 0]}
        radius={0.15}
      />
      {outfit ? (
        <>
          <Block
            size={[0.5, 0.52, 0.58]}
            color={c.coat}
            pattern={cloth}
            fabric
            position={[side * 0.17, -0.15, 0]}
            radius={0.15}
          />
          <Block
            size={[0.52, 0.1, 0.6]}
            color={c.coatDark}
            fabric
            position={[side * 0.17, -0.38, 0]}
          />
        </>
      ) : null}
      <group position={[side * 0.18, -0.42, 0]} rotation={elbow}>
        <Block
          size={outfit ? [0.35, 0.56, 0.41] : [0.4, 0.49, 0.47]}
          color={outfit ? c.skin : c.coat}
          fabric={!outfit}
          position={[0, -0.185, 0]}
          radius={0.12}
        />
        {outfit ? (
          watch && side === 1 ? (
            <>
              <Block size={[0.39, 0.1, 0.44]} color="#3a2a22" position={[0, -0.36, 0]} />
              <Block size={[0.1, 0.2, 0.22]} color="#e8e4da" position={[0.18, -0.36, 0]} />
            </>
          ) : null
        ) : (
          <Block
            size={[0.48, 0.18, 0.56]}
            color={c.coatDark}
            fabric
            position={[0, -0.41, 0]}
            radius={0.08}
          />
        )}
        <Block size={[0.34, 0.32, 0.38]} color={c.skin} position={[0, -0.62, 0]} radius={0.12} />
        <Block
          size={[0.14, 0.22, 0.15]}
          color={c.skin}
          position={[-side * 0.08, -0.58, 0.2]}
          radius={0.06}
        />
        {Held ? <Held /> : null}
      </group>
    </group>
  );
};

/** Rubber slipper with a V strap. Same lowest points as the shoe. */
const Chappal = () => {
  const c = useLook().colors;
  return (
    <group>
      <Block size={[0.6, 0.1, 0.82]} color={c.sole} position={[0, -0.2, 0.1]} />
      <Block size={[0.58, 0.04, 0.8]} color={c.boots} position={[0, -0.145, 0.1]} radius={0.02} />
      <Block size={[0.44, 0.24, 0.42]} color={c.skin} position={[0, -0.03, -0.06]} radius={0.1} />
      <Block size={[0.46, 0.15, 0.4]} color={c.skin} position={[0, -0.07, 0.2]} radius={0.06} />
      {[-0.16, -0.055, 0.05, 0.155].map((x) => (
        <Block key={x} size={[0.1, 0.11, 0.13]} color={c.skin} position={[x, -0.085, 0.42]} />
      ))}
      {([-1, 1] as const).map((side) => (
        <Block
          key={side}
          size={[0.1, 0.07, 0.42]}
          color={c.boots}
          position={[side * 0.13, 0.015, 0.21]}
          rotation={[0.22, side * -0.62, 0]}
          radius={0.03}
        />
      ))}
    </group>
  );
};

/** Low shoe on a pale sole. Its lowest points must match SOLE, HEEL and TOE. */
const Shoe = () => {
  const c = useLook().colors;
  return (
    <group>
      <Block size={[0.6, 0.1, 0.82]} color={c.sole} position={[0, -0.2, 0.1]} />
      <Block size={[0.55, 0.26, 0.5]} color={c.boots} position={[0, -0.07, -0.04]} radius={0.1} />
      <Block size={[0.56, 0.18, 0.46]} color={c.boots} position={[0, -0.1, 0.26]} radius={0.08} />
      {[0.14, 0.25].map((z) => (
        <Block key={z} size={[0.28, 0.05, 0.06]} color={c.sole} position={[0, 0, z]} />
      ))}
    </group>
  );
};

const Leg = ({
  side,
  pose: { out = 0, slide = 0, hip = 0, knee = 0, ankle = 0 },
}: {
  side: 1 | -1;
  pose: LegPose;
}) => {
  const { colors: c, chappal, plaster } = useLook();
  return (
    <group position={[side * 0.36, 0, slide]} rotation={[hip, side * out, 0, "YXZ"]}>
      <Block
        size={[0.5, 0.65, 0.55]}
        color={c.trousers}
        fabric
        position={[0, -0.25, 0]}
        radius={0.12}
      />
      <group position={[0, -THIGH, 0]} rotation={[knee, 0, 0]}>
        <Block
          size={[0.47, 0.5, 0.5]}
          color={c.trousers}
          fabric
          position={[0, -0.05, 0]}
          radius={0.12}
        />
        <Block size={[0.53, 0.13, 0.57]} color={c.trouserCuff} fabric position={[0, -0.2, 0]} />
        {plaster && side === 1 ? (
          <>
            <Block
              size={[0.72, 0.85, 0.76]}
              color="#ffffff"
              position={[0, -0.02, 0]}
              radius={0.16}
            />
            {[-0.24, 0.02, 0.26].map((y) => (
              <Block
                key={y}
                size={[0.75, 0.05, 0.79]}
                color="#d5dae2"
                position={[0, y, 0]}
                rotation={[0, 0, y]}
                radius={0.02}
              />
            ))}
          </>
        ) : null}
        <group position={[0, -SHIN, 0]} rotation={[ankle, 0, 0]}>
          {chappal ? <Chappal /> : <Shoe />}
        </group>
      </group>
    </group>
  );
};

/** Rows of small stitches, from one point to another, on the front (z) of the clothes */
const stitchRow = (color: string, [x1, y1]: number[], [x2, y2]: number[], z: number) => {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const n = Math.max(2, Math.round(length / 0.075));
  const a = Math.atan2(y2 - y1, x2 - x1);
  return new Array(n).fill(0).map((_, i) => {
    const u = (i + 0.5) / n;
    return box(
      [0.045, 0.014, 0.02],
      color,
      [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, z],
      [0, 0, a],
      0,
    );
  });
};

/** Stitches, pocket pen and neck label: the small things that make clothes look sewn */
const Sewing = () => {
  const { colors: c, outfit, mended } = useLook();
  const geometry = useMemo(() => {
    const shirt = outfit === "shirt";
    const thread = shirt ? "#ffffff" : c.coatDark;
    const f = 0.512;
    const list = [
      ...stitchRow(thread, [-0.66, 1.1], [0.66, 1.1], f),
      ...stitchRow(thread, [-0.66, 1.1], [0.66, 1.1], -f),
      // Shoulder seams
      ...stitchRow(thread, [-0.5, 2.12], [0.5, 2.12], -f + 0.01),
      ...stitchRow(thread, [-0.6, 2.05], [0.6, 2.05], -f),
    ];
    if (shirt)
      list.push(
        ...stitchRow(c.coatDark, [-0.075, 1.04], [-0.075, 2.1], 0.535),
        ...stitchRow(c.coatDark, [0.075, 1.04], [0.075, 2.1], 0.535),
        ...stitchRow(thread, [0.23, 1.88], [0.23, 1.54], 0.545),
        ...stitchRow(thread, [0.57, 1.88], [0.57, 1.54], 0.545),
        ...stitchRow(thread, [0.23, 1.54], [0.57, 1.54], 0.545),
        // A pen in the pocket
        box([0.05, 0.3, 0.05], "#d8342f", [0.5, 1.98, 0.56]),
        box([0.02, 0.18, 0.03], "#e9e4d6", [0.5, 1.98, 0.595], undefined, 0),
      );
    else list.push(...stitchRow(thread, [-0.42, 2.1], [0.42, 2.1], f));
    // Crosses of red thread across the pocket
    if (mended)
      for (let i = 0; i < 7; i++)
        for (const a of [-0.8, 0.8])
          list.push(
            box(
              [0.115, 0.024, 0.02],
              "#d8242c",
              [0.235 + i * 0.054, 1.84 - i * 0.043, 0.552],
              [0, 0, a - 0.65],
              0,
            ),
          );
    // Pocket seams on the trousers
    for (const s of [-1, 1])
      list.push(
        ...stitchRow(shirt ? "#8ea0c4" : "#f0b65a", [s * 0.32, 0.92], [s * 0.6, 0.72], 0.415),
        ...stitchRow(shirt ? "#8ea0c4" : "#f0b65a", [s * 0.18, 0.7], [s * 0.56, 0.7], -0.415),
      );
    return merge(list);
  }, [c, outfit, mended]);
  return <Solid geometry={geometry} shadow={false} />;
};

/** A sari: blouse, long skirt with a border, and the end of the cloth over the shoulder */
const Sari = () => {
  const { colors: c } = useLook();
  return (
    <>
      <Block size={[0.72, 0.5, 0.7]} color={c.skin} position={[0, 2.3, 0]} radius={0.14} />
      <Block size={[1.48, 1.2, 0.96]} color={c.coat} fabric position={[0, 1.64, 0]} radius={0.2} />
      <Block
        size={[1.5, 1, 1.12]}
        color={c.shirt}
        fabric
        position={[0, 0.74, 0.02]}
        radius={0.16}
      />
      <Block size={[1.55, 0.13, 1.17]} color={c.scarfDark} fabric position={[0, 0.3, 0.02]} />
      {/* Pleats */}
      {[-0.2, 0, 0.2].map((x) => (
        <Block
          key={x}
          size={[0.13, 0.86, 0.1]}
          color={c.trouserCuff}
          fabric
          position={[x, 0.78, 0.58]}
        />
      ))}
      {/* Over the left shoulder, front and back */}
      <Block
        size={[0.62, 1.72, 0.12]}
        color={c.shirt}
        fabric
        position={[0.12, 1.66, 0.5]}
        rotation={[0, 0, -0.55]}
      />
      <Block
        size={[0.09, 1.74, 0.14]}
        color={c.scarfDark}
        position={[-0.14, 1.8, 0.51]}
        rotation={[0, 0, -0.55]}
      />
      <Block
        size={[0.66, 0.14, 1.12]}
        color={c.shirt}
        fabric
        position={[0.5, 2.24, 0]}
        rotation={[0, 0, -0.15]}
      />
      <Block size={[0.66, 1.75, 0.12]} color={c.shirt} fabric position={[0.45, 1.4, -0.55]} />
      <Block size={[0.68, 0.14, 0.14]} color={c.scarfDark} position={[0.45, 0.56, -0.55]} />
      {/* Gold chain */}
      <Block
        size={[0.5, 0.07, 0.06]}
        color={c.scarfDark}
        position={[-0.1, 2.12, 0.44]}
        rotation={[0, 0, -0.1]}
      />
    </>
  );
};

/** Cloth around the legs that reaches the ankles, folded over in front. */
const Mundu = () => {
  const { colors: c } = useLook();
  return (
    <>
      <Block
        size={[1.46, 1.12, 1.06]}
        color={c.trousers}
        fabric
        position={[0, 0.72, 0.02]}
        radius={0.15}
      />
      <Block
        size={[0.72, 1.06, 0.08]}
        color={c.trousers}
        fabric
        position={[0.3, 0.71, 0.55]}
        radius={0.03}
      />
      <Block size={[0.07, 1.06, 0.1]} color={c.trouserCuff} position={[-0.06, 0.71, 0.56]} />
      <Block size={[1.5, 0.11, 1.1]} color={c.trouserCuff} fabric position={[0, 0.24, 0.02]} />
    </>
  );
};

/** Leather bag of a bus conductor, on a strap across the chest. */
const Bag = () => (
  <>
    <Block
      size={[0.14, 1.9, 0.06]}
      color="#5a3018"
      position={[0.05, 1.65, 0.56]}
      rotation={[0, 0, 0.72]}
    />
    <Block size={[0.78, 0.62, 0.32]} color="#6f3d1f" position={[-0.62, 0.92, 0.55]} radius={0.08} />
    <Block size={[0.8, 0.26, 0.34]} color="#5a3018" position={[-0.62, 1.1, 0.56]} radius={0.06} />
    <Block size={[0.14, 0.12, 0.06]} color="#e2b13c" position={[-0.62, 0.98, 0.74]} />
  </>
);

/** Half-sleeve shirt with a collar, or a T-shirt, worn over the trousers. */
const EverydayTop = () => {
  const { colors: c, outfit } = useLook();
  const shirt = outfit === "shirt";
  const cloth = shirt ? checked(c.coat, c.scarfDark) : undefined;
  return (
    <>
      <Block size={[0.72, 0.5, 0.7]} color={c.skin} position={[0, 2.3, 0]} radius={0.14} />
      <Block
        size={[1.28, 0.42, 0.8]}
        color={c.trousers}
        fabric
        position={[0, 0.86, 0]}
        radius={0.12}
      />
      <Block
        size={[1.52, 1.3, 1]}
        color={c.coat}
        pattern={cloth}
        fabric
        position={[0, 1.6, 0]}
        radius={0.2}
      />
      <Block
        size={[1.54, 0.12, 1.02]}
        color={c.coatDark}
        fabric
        position={[0, 1, 0]}
        radius={0.05}
      />
      {shirt ? (
        <>
          <Block size={[0.2, 1.2, 0.06]} color={c.shirt} fabric position={[0, 1.6, 0.5]} />
          {[1.95, 1.68, 1.41, 1.14].map((y) => (
            <mesh key={y} position={[0, y, 0.54]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.045, 0.045, 0.03, 20]} />
              <meshStandardMaterial color={c.scarfDark} roughness={0.4} />
            </mesh>
          ))}
          <Block
            size={[0.4, 0.42, 0.06]}
            color={c.coat}
            pattern={cloth}
            fabric
            position={[0.4, 1.72, 0.51]}
          />
          <Block size={[0.42, 0.08, 0.08]} color={c.coatDark} position={[0.4, 1.92, 0.515]} />
          {/* Collar */}
          <Block
            size={[1.06, 0.26, 0.92]}
            color={c.shirt}
            fabric
            position={[0, 2.25, -0.08]}
            radius={0.1}
          />
          {([-1, 1] as const).map((side) => (
            <Block
              key={side}
              size={[0.44, 0.27, 0.12]}
              color={c.shirt}
              fabric
              position={[side * 0.26, 2.17, 0.47]}
              rotation={[-0.25, 0, side * 0.42]}
            />
          ))}
        </>
      ) : (
        <>
          <Block
            size={[1.02, 0.17, 0.94]}
            color={c.coatDark}
            fabric
            position={[0, 2.23, 0]}
            radius={0.08}
          />
          {/* Two printed stripes on the chest and the back */}
          {([-1, 1] as const).flatMap((side) =>
            [
              { y: 1.76, color: c.shirt },
              { y: 1.58, color: c.scarf },
            ].map(({ y, color }) => (
              <Block
                key={`${side}-${y}`}
                size={[1.18, 0.14, 0.06]}
                color={color}
                fabric
                position={[0, y, side * 0.485]}
                radius={0.025}
              />
            )),
          )}
        </>
      )}
    </>
  );
};

/** Stands on y = 0, faces +z, and is about 5 units tall. The lowest foot always touches the ground. */
/** Swim ring in red and white, with a duck in front */
const SwimRing = () => (
  <group position={[0, 1.02, 0.05]} rotation={[0.08, 0, 0]}>
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <mesh key={i} rotation={[Math.PI / 2, 0, (i / 8) * Math.PI * 2]} castShadow receiveShadow>
        <torusGeometry args={[1.12, 0.36, 20, 12, Math.PI / 4]} />
        <meshStandardMaterial color={i % 2 ? "#ffffff" : "#ff3b3b"} roughness={0.35} />
      </mesh>
    ))}
    <group position={[0, 0.42, 1.28]}>
      <Block size={[0.52, 0.5, 0.5]} color="#ffd21f" position={[0, 0.12, 0]} radius={0.2} />
      <Block size={[0.3, 0.13, 0.26]} color="#ff7a1f" position={[0, 0.06, 0.32]} radius={0.05} />
      {[-0.14, 0.14].map((x) => (
        <Block key={x} size={[0.09, 0.12, 0.05]} color="#17131f" position={[x, 0.2, 0.25]} />
      ))}
    </group>
  </group>
);

const Goggles = () => (
  <group position={[0, 1.66, 0]} rotation={[-0.06, 0, 0]}>
    <Block size={[2.24, 0.2, 2.04]} color="#17305f" position={[0, 0, 0]} radius={0.08} />
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 0.46, 0, 1.08]}>
        <Block size={[0.82, 0.58, 0.24]} color="#1f6fe0" radius={0.12} />
        <mesh position={[0, 0, 0.125]}>
          <planeGeometry args={[0.6, 0.36]} />
          <meshStandardMaterial
            color="#8fe8ff"
            emissive="#3fb8e8"
            emissiveIntensity={0.35}
            roughness={0.1}
          />
        </mesh>
      </group>
    ))}
  </group>
);

export const BlockCharacter = ({
  look = "hero",
  expression = "happy",
  talk,
  headTurn = 0,
  headTilt = 0,
  headNod = 0,
  lean = 0,
  twist = 0,
  sway = 0,
  leftArm = [0, 0, 0.12],
  rightArm = [0, 0, -0.12],
  leftElbow = [0, 0, 0],
  rightElbow = [0, 0, 0],
  leftLeg = {},
  rightLeg = {},
  hop = 0,
  shiftZ = 0,
  scarfSwing = 0,
  stretch = 1,
  blink = 0,
  holding,
}: Pose & { look?: LookName; holding?: HeldName }) => {
  const person = LOOKS[look];
  const c = person.colors;
  return (
    <LookContext.Provider value={person}>
      <FoldsContext.Provider value={person.outfit !== undefined}>
        <group
          scale={[
            person.size / Math.sqrt(stretch),
            person.size * stretch,
            person.size / Math.sqrt(stretch),
          ]}
          position={[
            0,
            person.size * (Math.max(legReach(leftLeg), legReach(rightLeg)) * stretch + hop),
            person.size * shiftZ,
          ]}
        >
          <Leg side={1} pose={leftLeg} />
          <Leg side={-1} pose={rightLeg} />

          {/* Upper body: pivots at the hips */}
          <group rotation={[lean, twist, sway, "YXZ"]}>
            <group position={[0, -HIP, 0]}>
              {person.outfit ? (
                <>
                  {person.outfit === "sari" ? <Sari /> : <EverydayTop />}
                  {person.outfit === "sari" ? null : <Sewing />}
                  {person.mundu ? <Mundu /> : null}
                  {person.bag ? <Bag /> : null}
                </>
              ) : (
                <>
                  {/* Shirt, with the coat layered over it as separate panels */}
                  <Block
                    size={[1.3, 1.35, 0.78]}
                    color={c.shirt}
                    fabric
                    position={[0, 1.55, 0]}
                    radius={0.14}
                  />
                  <Block
                    size={[1.5, 1.3, 0.6]}
                    color={c.coat}
                    fabric
                    position={[0, 1.55, -0.18]}
                    radius={0.15}
                  />
                  <Block
                    size={[0.76, 1.3, 0.56]}
                    color={c.coat}
                    fabric
                    position={[0.37, 1.55, 0.19]}
                    radius={0.12}
                  />
                  <Block
                    size={[0.86, 1.3, 0.56]}
                    color={c.coat}
                    fabric
                    position={[-0.32, 1.55, 0.22]}
                    radius={0.12}
                  />
                  <Block
                    size={[1.68, 0.5, 0.64]}
                    color={c.coat}
                    fabric
                    position={[0, 0.98, -0.23]}
                    radius={0.12}
                  />
                  {([-1, 1] as const).map((side) => (
                    <group key={side}>
                      {/* Hem, lapel and patch pocket */}
                      <Block
                        size={[0.85, 0.5, 0.62]}
                        color={c.coat}
                        fabric
                        position={[side * 0.415, 0.98, 0.24]}
                        radius={0.1}
                      />
                      {person.neck === "scarf" ? (
                        <Block
                          size={[0.34, 0.46, 0.12]}
                          color={c.coatDark}
                          fabric
                          position={[side * 0.27, 1.98, 0.49]}
                          rotation={[0, 0, side * -0.45]}
                        />
                      ) : (
                        <Block
                          size={[0.07, 0.5, 0.07]}
                          color={c.shirt}
                          fabric
                          position={[side * 0.24, 1.88, 0.52]}
                          radius={0.03}
                        />
                      )}
                      <Block
                        size={[0.42, 0.3, 0.08]}
                        color={c.coat}
                        fabric
                        position={[side * 0.47, 0.96, 0.555]}
                      />
                      <Block
                        size={[0.46, 0.12, 0.1]}
                        color={c.coatDark}
                        fabric
                        position={[side * 0.47, 1.11, 0.56]}
                      />
                    </group>
                  ))}
                  {/* Round buttons */}
                  {[1.66, 1.36].map((y) => (
                    <group key={y} position={[-0.08, y, 0.51]} rotation={[Math.PI / 2, 0, 0]}>
                      <mesh castShadow>
                        <cylinderGeometry args={[0.085, 0.095, 0.07, 28]} />
                        <meshStandardMaterial color={c.boots} roughness={0.4} />
                      </mesh>
                      <mesh position={[0, 0.036, 0]}>
                        <cylinderGeometry args={[0.05, 0.05, 0.01, 24]} />
                        <meshStandardMaterial color={COLORS.ink} roughness={0.5} />
                      </mesh>
                    </group>
                  ))}
                  {/* Rolled hem */}
                  <Block
                    size={[1.76, 0.15, 0.7]}
                    color={c.coat}
                    fabric
                    position={[0, 0.79, -0.23]}
                    radius={0.07}
                  />
                  {([-1, 1] as const).map((side) => (
                    <Block
                      key={side}
                      size={[0.9, 0.15, 0.68]}
                      color={c.coat}
                      fabric
                      position={[side * 0.43, 0.79, 0.25]}
                      radius={0.07}
                    />
                  ))}

                  {person.longCoat ? (
                    <Block
                      size={[1.74, 0.75, 1.24]}
                      color={c.coat}
                      fabric
                      position={[0, 0.5, 0]}
                      radius={0.12}
                    />
                  ) : null}
                </>
              )}

              {person.swim ? <SwimRing /> : null}
              <Arm side={1} rotation={leftArm} elbow={leftElbow} />
              <Arm side={-1} rotation={rightArm} elbow={rightElbow} holding={holding} />

              {person.outfit ? null : person.neck === "scarf" ? (
                <>
                  <Block
                    size={[1.6, 0.4, 1.25]}
                    color={c.scarf}
                    fabric
                    position={[0, 2.3, 0]}
                    radius={0.17}
                  />
                  <group position={[0.42, 2.25, 0.66]} rotation={[-0.04, 0, scarfSwing]}>
                    <Block size={[0.44, 0.42, 0.2]} color={c.scarfDark} fabric radius={0.08} />
                    <Block
                      size={[0.36, 0.85, 0.13]}
                      color={c.scarf}
                      fabric
                      position={[0, -0.55, 0]}
                    />
                    <Block
                      size={[0.37, 0.1, 0.14]}
                      color={c.scarfDark}
                      fabric
                      position={[0, -0.72, 0]}
                    />
                    {/* Fringe */}
                    {[-0.135, -0.045, 0.045, 0.135].map((x, i) => (
                      <Block
                        key={x}
                        size={[0.07, 0.2 - (i % 2) * 0.03, 0.09]}
                        color={c.scarf}
                        fabric
                        position={[x, -1.03, 0]}
                        radius={0.03}
                      />
                    ))}
                  </group>
                </>
              ) : (
                <>
                  {/* Hood folded down behind the neck */}
                  <Block
                    size={[1.56, 0.4, 1.2]}
                    color={c.coatDark}
                    fabric
                    position={[0, 2.28, 0]}
                    radius={0.17}
                  />
                  <Block
                    size={[1.4, 0.85, 0.5]}
                    color={c.coat}
                    fabric
                    position={[0, 1.98, -0.62]}
                    radius={0.2}
                  />
                </>
              )}

              {/* Head */}
              <group
                position={[0, 2.45, 0]}
                rotation={[headNod, headTurn, headTilt, "YXZ"]}
                scale={HEAD_SCALE}
              >
                <Block size={[2.1, 2, 1.9]} color={c.skin} position={[0, 1, 0]} radius={0.27} />
                {person.mask ? (
                  <>
                    <Block
                      size={[2.16, 0.62, 1.96]}
                      color="#23262f"
                      position={[0, 1.02, 0]}
                      radius={0.2}
                    />
                    {[-0.46, 0.46].map((x) => (
                      <mesh key={x} position={[x, 1, 0.975]} scale={[0.25, 0.25, 0.012]}>
                        <sphereGeometry args={[1, 32, 20]} />
                        <meshStandardMaterial color="#ffffff" />
                      </mesh>
                    ))}
                  </>
                ) : null}
                <Face expression={expression} talk={talk} blink={blink} />
                <Hair />
                {person.glasses ? <Glasses /> : null}
                {person.swim ? <Goggles /> : null}
              </group>
            </group>
          </group>
        </group>
      </FoldsContext.Provider>
    </LookContext.Provider>
  );
};
