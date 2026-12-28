import type { Material, WebGLProgramParametersWithUniforms } from "three";

/**
 * Makes clean paint look used: soft stains, fine grain, dirt near the ground and, for roads, cracks.
 * It is calculated from the position on the object, so it needs no pictures and moves with the object.
 */
const NOISE = /* glsl */ `
varying vec3 vWearAt;
float wearHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float wearNoise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(wearHash(i), wearHash(i + vec3(1,0,0)), f.x), mix(wearHash(i + vec3(0,1,0)), wearHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(wearHash(i + vec3(0,0,1)), wearHash(i + vec3(1,0,1)), f.x), mix(wearHash(i + vec3(0,1,1)), wearHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float wearClouds(vec3 p) { return wearNoise(p) * 0.55 + wearNoise(p * 2.1 + 7.0) * 0.3 + wearNoise(p * 4.3 + 3.0) * 0.15; }
`;

export const worn =
  ({
    stains = 0.3,
    cracks = 0,
    ground = 0,
  }: {
    stains?: number;
    cracks?: number;
    ground?: number;
  }) =>
  (shader: WebGLProgramParametersWithUniforms) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWearAt;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWearAt = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${NOISE}`)
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        // Rain runs down walls, so stains are stretched upward
        float wearStain = wearClouds(vWearAt * vec3(0.55, 0.22, 0.55));
        float wearGrain = wearNoise(vWearAt * 9.0);
        float wearDark = smoothstep(0.42, 0.75, wearStain) * ${stains.toFixed(3)} + (wearGrain - 0.5) * ${(stains * 0.35).toFixed(3)};
        wearDark += ${ground.toFixed(3)} * (1.0 - smoothstep(0.0, 3.5, vWearAt.y)) * (0.5 + wearStain);
        ${
          cracks > 0
            ? `float wearLine = abs(wearClouds(vWearAt * vec3(0.32, 1.0, 0.32) + 11.0) - 0.5);
        wearDark += (1.0 - smoothstep(0.0, 0.006, wearLine)) * ${cracks.toFixed(3)};`
            : ""
        }
        diffuseColor.rgb *= clamp(1.0 - wearDark, 0.25, 1.15);`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (wearStain - 0.5) * 0.5, 0.05, 1.0);",
      );
  };

/** Three.js must not share one shader between different amounts of wear */
export const wornKey = (o: object) => (): string => `worn-${JSON.stringify(o)}`;
export type Wear = Parameters<typeof worn>[0];
export type { Material };
