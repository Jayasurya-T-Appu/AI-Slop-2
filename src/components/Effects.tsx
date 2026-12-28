import { useFrame, useThree } from "@react-three/fiber";
import { N8AOPostPass } from "n8ao";
import {
  BloomEffect,
  DepthOfFieldEffect,
  EffectComposer,
  EffectPass,
  RenderPass,
  SMAAEffect,
  SMAAPreset,
  ToneMappingEffect,
  ToneMappingMode,
  VignetteEffect,
} from "postprocessing";
import { useLayoutEffect, useMemo } from "react";
import { useDelayRender } from "remotion";
import { type Camera, HalfFloatType, Vector2 } from "three";

import { makeCleanPass } from "./cleanPass";
import { LightShaftsEffect, type Shafts } from "./LightShafts";

const MODES = {
  aces: ToneMappingMode.ACES_FILMIC,
  agx: ToneMappingMode.AGX,
  neutral: ToneMappingMode.NEUTRAL,
};
export type { Shafts };
export type Tone = keyof typeof MODES;

/** Background blur, in distance from the camera. Everything nearer than `from` stays sharp. */
export type BackgroundBlur = { from: number; to: number; strength?: number };

/** Glow around anything brighter than `threshold`. */
export type Bloom = { intensity: number; threshold: number; radius: number };

const makeBlur = (camera: Camera) => {
  const effect = new DepthOfFieldEffect(camera, { resolutionScale: 1 });
  // Only blur what is behind the focus point, never the foreground.
  const near = "step(signedDistance,0.0)";
  const material = effect.cocMaterial;
  if (!material.fragmentShader.includes(near)) {
    throw new Error("postprocessing changed its depth of field shader; update makeBlur");
  }
  material.fragmentShader = material.fragmentShader.replace(near, "0.0");
  return effect;
};

/**
 * Ambient occlusion, tone mapping and antialiasing (MSAA, then SMAA High). Use with <ThreeCanvas flat>, so that
 * tone mapping is not applied twice.
 */
export const Effects = ({
  tone = "neutral",
  ao = 2,
  smaa = true,
  blur,
  bloom,
  shafts,
  subject = 0,
  exposure = 1,
  vignette = 0,
}: {
  tone?: Tone;
  ao?: number;
  smaa?: boolean;
  blur?: BackgroundBlur;
  bloom?: Bloom;
  /** Pass a constant object: a new one each frame rebuilds the effects */
  shafts?: Shafts;
  /** Distance from the camera to the characters. Beams in front of them are fainter. */
  subject?: number;
  exposure?: number;
  /** Darker corners: 0 is off, about 0.5 is strong */
  vignette?: number;
}) => {
  const { delayRender, continueRender } = useDelayRender();
  const get = useThree((s) => s.get);
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);

  const { intensity: glow = 0, threshold = 0.9, radius: glowRadius = 0.75 } = bloom ?? {};
  const hasBlur = blur !== undefined;
  const { composer, smaaEffect, blurEffect, shaftsEffect } = useMemo(() => {
    // The composer bypasses the canvas antialiasing, so it needs its own MSAA.
    const c = new EffectComposer(gl, { multisampling: 8, frameBufferType: HalfFloatType });
    c.addPass(new RenderPass(scene, camera));
    c.addPass(makeCleanPass());
    if (ao > 0) {
      const pass = new N8AOPostPass(scene, camera);
      Object.assign(pass.configuration, {
        aoRadius: 0.7,
        distanceFalloff: 1,
        intensity: ao,
        aoSamples: 32,
        denoiseSamples: 16,
        denoiseRadius: 8,
      });
      c.addPass(pass);
    }
    const beams = shafts ? new LightShaftsEffect(camera, shafts) : null;
    if (beams) c.addPass(new EffectPass(camera, beams));
    const dof = hasBlur ? makeBlur(camera) : null;
    if (dof) c.addPass(new EffectPass(camera, dof));
    const toneMapping = new ToneMappingEffect({ mode: MODES[tone] });
    const corners = vignette > 0 ? [new VignetteEffect({ offset: 0.32, darkness: vignette })] : [];
    if (glow > 0) {
      const bloomEffect = new BloomEffect({
        mipmapBlur: true,
        luminanceThreshold: threshold,
        intensity: glow,
        radius: glowRadius,
      });
      c.addPass(new EffectPass(camera, bloomEffect, toneMapping, ...corners));
    } else {
      c.addPass(new EffectPass(camera, toneMapping, ...corners));
    }
    // SMAA looks for visible edges, so it must run after tone mapping.
    const effect = smaa ? new SMAAEffect({ preset: SMAAPreset.HIGH }) : null;
    if (effect) c.addPass(new EffectPass(camera, effect));
    return { composer: c, smaaEffect: effect, blurEffect: dof, shaftsEffect: beams };
  }, [gl, scene, camera, tone, ao, smaa, hasBlur, glow, threshold, glowRadius, shafts, vignette]);

  // SMAA loads two lookup images. Hold the frame until they are ready, then redraw it.
  useLayoutEffect(() => {
    if (!smaaEffect || smaaEffect.weightsMaterial.uniforms.areaTexture.value) return;
    const handle = delayRender("Loading SMAA textures");
    let waiting = true;
    const done = () => {
      if (!waiting) return;
      waiting = false;
      get().invalidate();
      continueRender(handle);
    };
    const events = smaaEffect as unknown as EventTarget;
    events.addEventListener("load", done);
    return () => {
      events.removeEventListener("load", done);
      done();
    };
  }, [smaaEffect, delayRender, continueRender, get]);

  useLayoutEffect(() => composer.setSize(size.width, size.height), [composer, size]);
  useLayoutEffect(() => () => composer.dispose(), [composer]);

  // Allowed exception to the "no useFrame" rule: this only draws, it does not animate.
  // Priority 1 replaces the default render.
  useFrame(() => {
    if (shaftsEffect) shaftsEffect.subject = subject;
    if (blurEffect && blur) {
      blurEffect.cocMaterial.focusDistance = blur.from;
      blurEffect.cocMaterial.focusRange = blur.to - blur.from;
      // Blur is measured in pixels, so scale it to look the same at any output size.
      const { x, y } = gl.getDrawingBufferSize(new Vector2());
      blurEffect.bokehScale = ((blur.strength ?? 2.5) * Math.min(x, y)) / 1080;
    }
    gl.toneMappingExposure = exposure;
    composer.render();
  }, 1);
  return null;
};
