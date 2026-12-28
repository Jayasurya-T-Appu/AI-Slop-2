import { ShaderPass } from "postprocessing";
import { NoBlending, ShaderMaterial, Uniform } from "three";

/**
 * Replaces invalid pixels (NaN or infinite) with a neighbor. A single one is invisible by
 * itself, but glow and blur would spread it into a black square or a black screen.
 *
 * This must be a pass of its own: an Effect mixes its result with the original pixel, and
 * anything mixed with an invalid number is invalid again.
 */
export const makeCleanPass = () =>
  new ShaderPass(
    new ShaderMaterial({
      name: "CleanMaterial",
      uniforms: { inputBuffer: new Uniform(null) },
      vertexShader: "void main() { gl_Position = vec4(position.xy, 1.0, 1.0); }",
      fragmentShader: /* glsl */ `
uniform highp sampler2D inputBuffer;

// Checks the bits directly: on Windows the compiler may remove isnan() as "never true"
bool bad(vec3 c) {
  uvec3 bits = floatBitsToUint(c) & 0x7f800000u;
  return bits.x == 0x7f800000u || bits.y == 0x7f800000u || bits.z == 0x7f800000u;
}

void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  ivec2 last = textureSize(inputBuffer, 0) - 1;
  vec3 c = texelFetch(inputBuffer, at, 0).rgb;
  for (int i = 1; i <= 4 && bad(c); i++) {
    c = texelFetch(inputBuffer, clamp(at + ivec2(i, 0), ivec2(0), last), 0).rgb;
    if (bad(c)) c = texelFetch(inputBuffer, clamp(at - ivec2(i, 0), ivec2(0), last), 0).rgb;
  }
  gl_FragColor = vec4(bad(c) ? vec3(0.0) : c, 1.0);
}`,
      blending: NoBlending,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    }),
    "inputBuffer",
  );
