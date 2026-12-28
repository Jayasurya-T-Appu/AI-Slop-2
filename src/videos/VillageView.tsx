import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { BlockCharacter } from "../components/BlockCharacter";
import { CameraRig } from "../components/CameraRig";
import type { LookName } from "../components/looks";
import { MOVES } from "../components/moves";
import { Stage } from "../components/Stage";
import { Village, VILLAGE_STAGES, type VillageSpot, type VillageTime } from "../sets/Village";

/** Shows one spot of the village, with a character for scale. */
export const VillageView = ({
  time,
  spot,
  flood = 0,
  door = 0,
  high = false,
}: {
  time: VillageTime;
  spot: VillageSpot;
  flood?: number;
  door?: number;
  /** Looks from above, to see the whole place */
  high?: boolean;
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const tall = height > width;
  const push = frame / durationInFrames;
  const distance = (tall ? 17 : 14) - push;
  const people: [LookName, number][] = high ? [] : [["hero", spot === "door" ? 0 : -1.4]];
  if (!high && spot !== "door") people.push(["girl", 1.4]);
  return (
    <AbsoluteFill>
      <Stage
        {...VILLAGE_STAGES[time]}
        blur={high ? undefined : { from: distance + 7, to: distance + 60, strength: 2.5 }}
        subject={distance}
      >
        <CameraRig
          position={high ? [10, 21, 40] : [spot === "door" ? 2 : 0.6, 3.6, distance]}
          lookAt={high ? [0, 6, -30] : [0, tall ? 5 : 4.6, 0]}
          fov={high ? 48 : 42}
          far={420}
        />
        <Village time={time} spot={spot} flood={flood} door={door} />
        {people.map(([look, x], i) => (
          <group key={look} position={[x, 0, 0]} rotation={[0, x * -0.08, 0]}>
            <BlockCharacter look={look} {...(i ? {} : MOVES.wave((frame / fps) % 3))} />
          </group>
        ))}
      </Stage>
    </AbsoluteFill>
  );
};
