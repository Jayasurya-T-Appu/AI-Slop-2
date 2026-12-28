import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraRig } from "../components/CameraRig";
import { Stage } from "../components/Stage";
import { TEA, TeaShop, teaShopStage } from "../sets/TeaShop";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Starts at the famous glass of tea and pulls back, while the weather and the lamps change. */
export const TeaShopView = ({
  look = "change",
}: {
  /** "cold" and "warm" stand still and show the whole shop */
  look?: "change" | "cold" | "warm";
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const back =
    look !== "change"
      ? 1
      : interpolate(t, [0.25, 2.55], [0, 1], {
          ...clamp,
          easing: Easing.bezier(0.6, 0, 0.2, 1),
        });
  const mood =
    look !== "change"
      ? look === "warm"
        ? 1
        : 0
      : interpolate(t, [0.75, 1.95], [0, 1], {
          ...clamp,
          easing: Easing.inOut(Easing.quad),
        });
  const drift = t * 0.08;
  const at = (a: number, b: number) => a + (b - a) * back;
  // Away from the glass the distance grows faster and faster, which looks even
  const distance = 2.7 * (26 / 2.7) ** back;
  const target = [at(TEA[0], 0), at(TEA[1] + 0.5, 5.7), at(TEA[2], -1)] as const;
  return (
    <AbsoluteFill>
      <Stage
        {...teaShopStage(mood)}
        blur={{ from: distance + at(0.7, 12), to: distance + at(9, 55), strength: at(5, 1.6) }}
      >
        <CameraRig
          position={[
            target[0] + at(0.25, 1.3) - drift,
            target[1] + at(0.75, -0.7),
            target[2] + distance,
          ]}
          lookAt={[...target]}
          fov={39}
          far={420}
        />
        <TeaShop mood={mood} />
      </Stage>
    </AbsoluteFill>
  );
};
