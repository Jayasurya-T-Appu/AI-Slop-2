import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { HeroLight } from "../components/Atmosphere";
import { BlockCharacter } from "../components/BlockCharacter";
import { CameraRig } from "../components/CameraRig";
import type { LookName } from "../components/looks";
import { MOVES } from "../components/moves";
import { Stage } from "../components/Stage";
import { Town, TOWN_STAGES, type TownSpot, type TownTime } from "../sets/Town";

/** Shows one spot of the town, with a character for scale. */
export const TownView = ({
  time,
  spot,
  rule,
  people = true,
  frozen = false,
  high = false,
}: {
  time: TownTime;
  spot: TownSpot;
  /** What the rule board says */
  rule?: string;
  people?: boolean;
  frozen?: boolean;
  /** Looks from above, to see the whole place */
  high?: boolean;
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const tall = height > width;
  const push = frame / durationInFrames;
  const distance = (tall ? (frozen ? 14 : 17) : 14) - push;
  // When time stops, only Appu is left
  const friends: [LookName, number][] = high
    ? []
    : frozen
      ? [["appu", 0]]
      : [
          ["unni", -1.4],
          ["appu", 1.4],
        ];
  return (
    <AbsoluteFill>
      <Stage
        {...TOWN_STAGES[frozen && time === "night" ? "frozen" : time]}
        blur={high ? undefined : { from: distance + 3, to: distance + 42, strength: 4 }}
        subject={distance}
      >
        <CameraRig
          position={high ? [30, 44, 50] : [0.6, 3.6, distance + (spot === "board" ? 2 : 0)]}
          lookAt={high ? [0, 2, -14] : [0, tall ? (frozen ? 4.9 : 6.2) : 4.8, 0]}
          fov={high ? 48 : 42}
          far={420}
        />
        <Town time={time} spot={spot} rule={rule} people={people} frozen={frozen} />
        {high ? null : time === "morning" ? (
          <HeroLight edge="#fff0d0" edgePower={900} warmPower={0} />
        ) : (
          <HeroLight
            edge={frozen ? "#a9dcff" : "#a9c8ff"}
            edgePower={2300}
            warmPower={frozen ? 950 : 620}
          />
        )}
        {friends.map(([look, x], i) => (
          <group key={look} position={[x, 0, 0]} rotation={[0, x * -0.08, 0]}>
            <BlockCharacter
              look={look}
              {...(frozen
                ? { expression: "scared" as const }
                : i
                  ? {}
                  : MOVES.wave((frame / fps) % 3))}
            />
          </group>
        ))}
      </Stage>
    </AbsoluteFill>
  );
};
