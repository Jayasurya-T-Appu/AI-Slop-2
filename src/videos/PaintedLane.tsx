import { useMemo } from "react";
import { AbsoluteFill, Audio, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraRig } from "../components/CameraRig";
import { Backdrop, ShadowGround } from "../toon/Backdrop";
import { TOON_MOODS, type ToonMood } from "../toon/face";
import { blob, limb, type V3 } from "../toon/shapes";
import { coconut } from "../toon/things";
import { ToonPerson } from "../toon/ToonPerson";
import { Toon, ToonStage } from "../toon/ToonStage";

/** Test of the painted style: our people before a painted place. A coconut meets a proud man. */
const HIT = 1.5;
/** A plaster appears on the bump, and then there is a second bump */
const AGAIN = 3.75;
const HEAD = 1.82;
/** The coconut presses him down for this long, before it jumps off */
const PRESS = 0.085;
const DEEP = 0.17;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number, from: number, to: number) => interpolate(t, [from, to], [0, 1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
/** A knock that swings out: 0 before it, then a fading wave */
const ring = (s: number, speed: number, fade: number) => (s < 0 ? 0 : Math.sin(s * speed) * Math.exp(-s * fade));

/** Falls on the head, jumps off to the side, then hops along the ground and rolls to a stop */
const coconutAt = (t: number): { at: V3; spin: number } => {
  const s = t - HIT;
  const top = HEAD + 0.11;
  const low = top - DEEP * HEAD;
  if (s < 0) return { at: [-0.42, top + 4.9 * s * s * 1.35, 0.05], spin: s * 1.5 };
  if (s < PRESS) return { at: [-0.42, top + (low - top) * (s / PRESS), 0.05], spin: 0 };
  const legs: [up: number, along: number][] = [[4.4, 0.4], [1.7, 0.3], [0.8, 0.2]];
  const flown = s - PRESS;
  let [x, y, left] = [-0.42, low, flown];
  for (const [up, along] of legs) {
    const long = (up + Math.sqrt(up * up + 2 * 9.8 * (y - 0.13))) / 9.8;
    if (left < long) return { at: [x + along * left, y + up * left - 4.9 * left * left, 0.05 + flown * 0.5], spin: -flown * 5 };
    x += along * long;
    left -= long;
    y = 0.13;
  }
  const roll = 0.16 * (1 - Math.exp(-left * 2.4));
  return { at: [x + roll, 0.13, 0.05 + (flown - left) * 0.5], spin: -(flown - left) * 5 - roll / 0.13 };
};

const leafShape = () => limb([[-0.07, 0, 0], [0, 0.012, 0], [0.08, 0, 0]], [0.004, 0.026, 0.03, 0.018, 0.002], { flat: 0.12, side: [0, 0, 1], steps: 12, around: 10 });
const Leaves = ({ t }: { t: number }) => {
  const g = useMemo(leafShape, []);
  return (
    <>
      {[0, 1, 2, 3].map((i) => {
        const r = (k: string) => random(`leaf${k}${i}`);
        const s = t + r("d") * 3;
        const y = 3.4 - ((s * (0.5 + r("v") * 0.25)) % 3.5);
        return (
          <group key={i} position={[(i - 1.5) * 0.62 + Math.sin(s * 2.1 + i) * 0.16, y, -1.6 + r("z") * 1.1]} rotation={[Math.sin(s * 2.6) * 0.8, s * 1.4, Math.sin(s * 2.1 + i) * 0.9]}>
            <Toon geometry={g} color={i % 2 ? "#c9a13c" : "#8a9a3c"} shadow={false} />
          </group>
        );
      })}
    </>
  );
};

const Bump = ({ t, at, size, plaster }: { t: number; at: V3; size: number; plaster?: boolean }) => {
  const { fps } = useVideoConfig();
  const g = useMemo(() => ({ lump: blob([0.082, 0.062, 0.078]), shine: blob([0.02, 0.011, 0.006], [-0.03, 0.036, 0.055], 12), strip: limb([[-0.05, 0.026, 0.062], [0, 0.03, 0.074], [0.05, 0.026, 0.062]], [0.014], { flat: 0.3, side: [0, 1, 0], steps: 10, around: 10 }), cross: limb([[0.004, -0.01, 0.079], [0, 0.03, 0.074], [-0.004, 0.056, 0.05]], [0.014], { flat: 0.3, steps: 10, around: 10 }) }), []);
  if (t < 0) return null;
  const k = spring({ frame: t * fps, fps, config: { damping: 7, stiffness: 150, mass: 0.7 } });
  return (
    // Up first, then wide
    <group position={at} scale={[size * (0.55 + 0.45 * k), size * Math.max(0.01, k), size * (0.55 + 0.45 * k)]}>
      <Toon geometry={g.lump} color="#dd6a58" />
      {plaster ? (
        <>
          <Toon geometry={g.strip} color="#f6dcae" />
          <Toon geometry={g.cross} color="#f6dcae" />
        </>
      ) : (
        <mesh geometry={g.shine}>
          <meshBasicMaterial color="#ffd9cc" />
        </mesh>
      )}
    </group>
  );
};

export const PaintedLane = ({ place, sound, rich }: { place: string; sound?: string; rich?: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const s = t - HIT;
  const nut = useMemo(coconut, []);
  const { at, spin } = coconutAt(t);

  // The body goes down with the knock and swings back past its height
  const squash = s < 0 ? 0 : s < PRESS ? DEEP * (s / PRESS) : DEEP * Math.exp(-(s - PRESS) * 6.5) * Math.cos((s - PRESS) * 21);
  const again = 0.035 * ring(t - AGAIN, 24, 7);
  const dizzy = ease(t, HIT + 0.25, HIT + 0.6) * (1 - ease(t, 3.1, 3.6));

  // Shashi: proud, squeezed, staring, dizzy, then a careful look up
  const his: ToonMood =
    s < 0
      ? { ...TOON_MOODS.proud, happyEyes: t < 0.75, look: [0.2, 0], mouth: "grin" }
      : s < 0.17
        ? { eyes: 0.05, brows: -0.6, frown: 1.4, mouth: "teeth" }
        : s < 0.75
          ? { ...TOON_MOODS.shocked, look: [0, 0] }
          : t < 3.2
            ? { eyes: 0.7, brows: 0.3, frown: -1, mouth: "wavy", look: [Math.sin(t * 7) * 0.7, Math.cos(t * 7) * 0.7] }
            : { eyes: 1.15, brows: 0.9, frown: -0.7, mouth: t < AGAIN ? "flat" : "wavy", look: [0, 1] };
  // Omana: looks at him, sees the coconut late, blinks, and only then opens her mouth
  const seen = t - (HIT + 0.3);
  const hers: ToonMood =
    t < 1.0
      ? { eyes: 0.62, brows: -0.1, frown: 0.5, mouth: "flat", look: [-0.8, 0] }
      : seen < 0
        ? { eyes: 1.1, brows: 0.6, frown: 0, mouth: "flat", look: [-0.7, 0.9] }
        : seen < 0.12
          ? { eyes: 0.05, brows: 0.2, mouth: "flat" }
          : t < AGAIN + 0.2
            ? { ...TOON_MOODS.shocked, look: [-0.8, 0.2] }
            : { ...TOON_MOODS.laughing };
  const shocked = seen > 0.12;
  const laughs = t > AGAIN + 0.3;
  const push = ease(t, 0, 5);
  const jolt = ring(s, 55, 9) * 0.022;
  return (
    <AbsoluteFill style={{ backgroundColor: "#f3ecc6" }}>
      <ToonStage finish="painted" background="#f3ecc6" shadowArea={4}>
        <CameraRig position={[0, 1.3 + jolt, 6 - push * 0.45]} lookAt={[0, 1.27 + jolt, 0]} fov={32} far={80} />
        <Backdrop src={staticFile(place)} t={t} height={7.9} rich={rich} position={[0, 1.2, -6]} />
        <ShadowGround strength={0.55} />
        <Leaves t={t} />
        <group position={[-0.42, 0, 0]} scale={[1 + squash * 0.4, 1 - squash - again, 1 + squash * 0.4]}>
          <ToonPerson
            who="shashi"
            action={s < 0.1 ? "proud" : t < 3.2 ? "shocked" : "idle"}
            t={s < 0.1 ? t : t < 3.2 ? s - 0.1 : t - 3.2}
            now={t}
            begins={s >= 0.1}
            mood={his}
            turn={0.12}
            pose={{
              head: [s < 0 ? -0.06 : 0.16 * Math.exp(-s * 6) - ease(t, 3.2, 3.5) * 0.16, 0.2 * (1 - ease(t, HIT, HIT + 0.1)) + Math.sin(t * 7) * 0.12 * dizzy, ring(s, 13, 3) * 0.16 + Math.cos(t * 7) * 0.1 * dizzy],
              body: [-0.05 + ease(t, HIT, HIT + 0.1) * 0.05, 0, Math.sin(t * 3.5) * 0.05 * dizzy],
            }}
            headSize={[1 + squash * 0.5, 1 - squash * 0.5, 1 + squash * 0.5]}
            onHead={
              <>
                <Bump t={s - 0.32} at={[-0.045, -0.03, 0.045]} size={1.15} plaster={t > 3.3} />
                <Bump t={t - AGAIN} at={[0.085, -0.045, 0.05]} size={0.8} />
              </>
            }
          />
        </group>
        <group position={[0.48, ring(seen - 0.1, 14, 6) * 0.03, -0.08]}>
          <ToonPerson
            who="omana"
            action={laughs ? "laugh" : shocked ? "shocked" : "idle"}
            t={laughs ? t - AGAIN - 0.3 : shocked ? seen - 0.12 : t}
            now={t + 1.1}
            begins={shocked}
            mood={hers}
            turn={-0.3}
            pose={laughs ? undefined : { head: [-0.12 * ease(t, 1.0, 1.25) * (1 - ease(t, HIT, HIT + 0.2)), -0.55 * ease(t, 0.15, 0.45), shocked ? -0.05 : 0.04] }}
          />
        </group>
        {t > 0.6 ? (
          <group position={at} rotation={[0.2, 0, spin]}>
            <Toon geometry={nut} vertexColors lineColor="#ffffff" />
          </group>
        ) : null}
      </ToonStage>
      {sound ? (
        <Sequence layout="none">
          <Audio src={staticFile(sound)} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
