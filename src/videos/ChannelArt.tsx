import type { ComponentProps } from "react";
import { AbsoluteFill } from "remotion";
import type { Vec3 } from "../components/Block";
import { HeroLight } from "../components/Atmosphere";
import { BlockCharacter } from "../components/BlockCharacter";
import { CameraRig } from "../components/CameraRig";
import type { Expression } from "../components/Faces";
import type { LookName } from "../components/looks";
import { Stage } from "../components/Stage";
import { Suburb, SUBURB_STAGE } from "../sets/Suburb";
import { act, type ActionName } from "../story/acting";

type Person = {
  look: LookName;
  at: Vec3;
  turn?: number;
  action?: ActionName;
  face: Expression;
  holding?: ComponentProps<typeof BlockCharacter>["holding"];
};

const People = ({ people }: { people: Person[] }) =>
  people.map(({ look, at, turn = 0, action = "idle", face, holding }, i) => (
    <group key={look} position={at} rotation={[0, turn, 0]}>
      <BlockCharacter
        look={look}
        {...act(action, { t: 1.2, offset: i, beat: 0, speech: 0 })}
        expression={face}
        blink={0}
        holding={holding}
      />
    </group>
  ));

const CAST: Person[] = [
  // The part every phone shows, right of the name
  { look: "hero", at: [0.8, 0, 0.2], turn: 0.02, face: "laughing" },
  { look: "zoe", at: [2.85, 0, 1.3], turn: -0.1, face: "surprised" },
  { look: "cop", at: [5.15, 0, -0.6], turn: -0.18, face: "angry" },
  // Seen on computers and televisions
  { look: "robber", at: [7.4, 0, -0.2], turn: -0.3, action: "bars", face: "happy" },
  { look: "mom", at: [9.5, 0, -0.8], turn: -0.35, face: "happy" },
  { look: "leo", at: [-7.6, 0, 0], turn: 0.28, face: "happy" },
  { look: "grandma", at: [-9.5, 0, -0.6], turn: 0.34, face: "winking" },
];

/** YouTube banner, 2560x1440. Phones show only the middle 1546x423. */
export const ChannelBanner = ({ name = "", line = "" }: { name?: string; line?: string }) => (
  <AbsoluteFill>
    <Stage {...SUBURB_STAGE} blur={{ from: 25, to: 64, strength: 4 }} subject={22}>
      <CameraRig position={[0, 3, 22]} lookAt={[0, 3.6, 0]} fov={30} far={420} />
      <Suburb />
      <HeroLight edge="#fff0d0" edgePower={900} warmPower={0} />
      <People people={CAST} />
    </Stage>
    {name ? (
      <div
        style={{
          position: "absolute",
          left: 507,
          top: 508,
          width: 760,
          height: 423,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          fontFamily: "'Segoe UI', Arial, sans-serif",
          fontWeight: 900,
          color: "white",
          lineHeight: 1.08,
          paintOrder: "stroke fill",
          strokeLinejoin: "round",
          WebkitTextStroke: "24px #14101a",
        }}
      >
        <div style={{ fontSize: Math.min(150, 1290 / name.length) }}>
          {name.split(/(?=[A-Z])/).map((part, i) => (
            <span key={part} style={{ color: i ? "#ffe21f" : "#ffffff" }}>
              {part}
            </span>
          ))}
        </div>
        <div
          style={{
            fontSize: 50,
            marginTop: 14,
            color: "#ffffff",
            WebkitTextStroke: "14px #14101a",
          }}
        >
          {line}
        </div>
      </div>
    ) : null}
  </AbsoluteFill>
);

const PROFILES: Record<
  string,
  { colors: [string, string]; from: Vec3; look: Vec3; people: Person[] }
> = {
  hero: {
    colors: ["#5fd8ff", "#1577e6"],
    from: [0, 3.6, 8],
    look: [0, 3.6, 0],
    people: [{ look: "hero", at: [0, 0, 0], turn: 0.08, action: "cheer", face: "laughing" }],
  },
  surprised: {
    colors: ["#ff8a5f", "#e2312f"],
    from: [0, 3.75, 7.8],
    look: [0, 3.75, 0],
    people: [{ look: "hero", at: [0, 0, 0], turn: 0.1, face: "surprised" }],
  },
  friends: {
    colors: ["#5fd8ff", "#1577e6"],
    from: [0, 3.5, 10.4],
    look: [0, 3.5, 0],
    people: [
      { look: "hero", at: [-1.05, 0, 0.2], turn: 0.12, face: "laughing" },
      { look: "zoe", at: [1.1, 0, 0], turn: -0.12, face: "surprised" },
    ],
  },
};

/** Profile picture: a big face on a plain color. Sites cut it to a circle. */
export const ChannelProfile = ({ who = "hero" }: { who?: string }) => {
  const { colors, from, look, people } = PROFILES[who];
  return (
    <AbsoluteFill>
      <Stage background={colors[1]} vignette={0.15}>
        <CameraRig position={from} lookAt={look} fov={30} far={100} />
        {/* Bright round glow behind the head */}
        {Array.from({ length: 24 }, (_, i) => (
          <mesh key={i} position={[0, look[1], -8 + i * 0.02]}>
            <circleGeometry args={[(from[2] + 8) * 0.27 * (1 - i / 24), 96]} />
            <meshBasicMaterial color={colors[0]} transparent opacity={0.09} depthWrite={false} />
          </mesh>
        ))}
        <HeroLight edge="#ffffff" edgePower={900} warm="#fff1dc" warmPower={420} />
        <People people={people} />
      </Stage>
    </AbsoluteFill>
  );
};
