import { ThreeCanvas } from "@remotion/three";
import type { ReactNode } from "react";
import { useVideoConfig } from "remotion";
import { type BackgroundBlur, type Bloom, Effects, type Shafts, type Tone } from "./Effects";
import { Studio, type StudioProps } from "./Studio";

/**
 * The standard look for every video: studio lighting, soft shadows, ambient
 * occlusion, neutral tone mapping and smooth edges. Put 3D content inside.
 */
export const Stage = ({
  background,
  shadowArea,
  lighting,
  blur,
  bloom,
  shafts,
  subject,
  haze,
  tone,
  exposure,
  vignette,
  children,
}: {
  background: string;
  shadowArea?: number;
  /** Overrides for special sets, such as sun through windows */
  lighting?: StudioProps;
  /** Softly blurs the distance */
  blur?: BackgroundBlur;
  bloom?: Bloom;
  /** Volumetric sunbeams through a row of windows */
  shafts?: Shafts;
  /** Distance from the camera to the characters. Beams in front of them are fainter. */
  subject?: number;
  /** Air that fades the distance into a color. Density is about 0.015 to 0.035. */
  haze?: { color: string; density: number };
  tone?: Tone;
  exposure?: number;
  /** Darker corners: 0 is off, about 0.5 is strong */
  vignette?: number;
  children: ReactNode;
}) => {
  const { width, height } = useVideoConfig();
  return (
    // "flat" because Effects does the tone mapping.
    <ThreeCanvas width={width} height={height} shadows="percentage" flat>
      <color attach="background" args={[background]} />
      {haze ? <fogExp2 attach="fog" args={[haze.color, haze.density]} /> : null}
      <Studio
        intensity={0.3}
        keyLight={2.4}
        fillLight={0.6}
        skyLight={0.6}
        shadowBlur={4}
        shadowArea={shadowArea}
        {...lighting}
      />
      {children}
      <Effects
        blur={blur}
        bloom={bloom}
        shafts={shafts}
        subject={subject}
        tone={tone}
        exposure={exposure}
        vignette={vignette}
      />
    </ThreeCanvas>
  );
};
