import { Block, COLORS, type Vec3 } from "./Block";
import { type Expression, FACES, Glasses } from "./Faces";
import { Hair, Hat } from "./Hair";
import { LookContext, type LookName, LOOKS, useLook } from "./looks";

const HEAD_SCALE = 0.8;

/** One leg's joints in radians. Negative hip swings forward; positive knee bends back; `out` turns the leg outward; `slide` moves it forward. */
export type LegPose = { out?: number; slide?: number; hip?: number; knee?: number; ankle?: number };

/** All angles in radians. With no props he stands still, facing +z. */
export type Pose = {
  expression?: Expression;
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
};

/** Things for the right hand. Add new ones here. */
export const HELD = {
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
  const c = useLook().colors;
  const Held = holding ? HELD[holding] : null;
  return (
    <group position={[side * 0.78, 2.02, 0]} rotation={rotation}>
      <Block
        size={[0.42, 0.7, 0.5]}
        color={c.coat}
        fabric
        position={[side * 0.18, -0.275, 0]}
        radius={0.15}
      />
      <group position={[side * 0.18, -0.42, 0]} rotation={elbow}>
        <Block
          size={[0.4, 0.49, 0.47]}
          color={c.coat}
          fabric
          position={[0, -0.185, 0]}
          radius={0.12}
        />
        <Block
          size={[0.48, 0.18, 0.56]}
          color={c.coatDark}
          fabric
          position={[0, -0.41, 0]}
          radius={0.08}
        />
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
  const c = useLook().colors;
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
        <group position={[0, -SHIN, 0]} rotation={[ankle, 0, 0]}>
          <Shoe />
        </group>
      </group>
    </group>
  );
};

/** Stands on y = 0, faces +z, and is about 5 units tall. The lowest foot always touches the ground. */
export const BlockCharacter = ({
  look = "hero",
  expression = "happy",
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
  holding,
}: Pose & { look?: LookName; holding?: HeldName }) => {
  const person = LOOKS[look];
  const c = person.colors;
  return (
    <LookContext.Provider value={person}>
      <group
        scale={person.size}
        position={[
          0,
          person.size * (Math.max(legReach(leftLeg), legReach(rightLeg)) + hop),
          person.size * shiftZ,
        ]}
      >
        <Leg side={1} pose={leftLeg} />
        <Leg side={-1} pose={rightLeg} />

        {/* Upper body: pivots at the hips */}
        <group rotation={[lean, twist, sway, "YXZ"]}>
          <group position={[0, -HIP, 0]}>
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

            <Arm side={1} rotation={leftArm} elbow={leftElbow} />
            <Arm side={-1} rotation={rightArm} elbow={rightElbow} holding={holding} />

            {person.neck === "scarf" ? (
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
              {FACES[expression]}
              <Hair />
              {person.glasses ? <Glasses /> : null}
            </group>
          </group>
        </group>
      </group>
    </LookContext.Provider>
  );
};
