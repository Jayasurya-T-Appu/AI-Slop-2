import { BlendFunction, Effect, EffectAttribute } from "postprocessing";
import { type Camera, Color, Matrix4, Uniform, Vector2, Vector3, Vector4 } from "three";

type Vec3 = [number, number, number];

/**
 * Volumetric sunbeams through a row of identical windows in a wall at x = `wallX`,
 * with the room on the lower-x side.
 */
export type Shafts = {
  color: string;
  /** Brightness gained per unit of lit air. About 0.01 to 0.06. */
  intensity: number;
  /** Points toward the sun. Must have a positive x. */
  sun: Vec3;
  /** Edge softness gained per unit of distance from the window */
  softness: number;
  wallX: number;
  room: { min: Vec3; max: Vec3 };
  windows: {
    /** z of the first window's center, and the distance between centers */
    firstZ: number;
    spacing: number;
    halfWidth: number;
    bottom: number;
    top: number;
    /** Height of the horizontal bar. A vertical bar sits in the middle. */
    barY: number;
    barHalf: number;
  };
};

const fragmentShader = /* glsl */ `
uniform mat4 inverseProjection;
uniform mat4 cameraWorld;
uniform vec3 eye;
uniform vec3 sun;
uniform vec3 beamColor;
uniform vec3 roomMin;
uniform vec3 roomMax;
uniform vec4 opening; // bottom, top, half width, bar half width
uniform vec2 row;     // first z, spacing
uniform float subject; // distance to the characters; beams are fainter in front of them
uniform vec3 wall;    // x, bar y, softness

const int STEPS = 72;

float inside(float v, float lo, float hi, float s) {
  return smoothstep(lo - s, lo + s, v) * (1.0 - smoothstep(hi - s, hi + s, v));
}

// How much sun reaches p: follow the sun direction back to the window wall.
float sunlight(vec3 p) {
  float back = (wall.x - p.x) / sun.x;
  vec3 q = p + sun * back;
  float s = 0.05 + wall.z * back;
  float z = q.z - row.x;
  z -= row.y * floor(z / row.y + 0.5);
  float open = inside(q.y, opening.x, opening.y, s) * inside(z, -opening.z, opening.z, s);
  // Bars fade out as the shadow edge gets softer than the bar
  float barFade = opening.w / max(opening.w, s);
  float bars = max(inside(z, -opening.w, opening.w, s), inside(q.y, wall.y - opening.w, wall.y + opening.w, s));
  return open * (1.0 - bars * barFade);
}

void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  vec4 view = inverseProjection * vec4(vec3(uv, depth) * 2.0 - 1.0, 1.0);
  vec3 hit = (cameraWorld * vec4(view.xyz / view.w, 1.0)).xyz;
  vec3 ray = hit - eye;
  float len = length(ray);
  ray /= len;

  // Only march the part of the view ray that is inside the room
  vec3 safeRay = mix(ray, vec3(1e-5), lessThan(abs(ray), vec3(1e-5)));
  vec3 a = (roomMin - eye) / safeRay;
  vec3 b = (roomMax - eye) / safeRay;
  vec3 lo = min(a, b);
  vec3 hi = max(a, b);
  float from = max(max(lo.x, max(lo.y, lo.z)), 0.0);
  float to = min(min(hi.x, min(hi.y, hi.z)), len);

  float lit = 0.0;
  if (to > from) {
    float stepSize = (to - from) / float(STEPS);
    // Fixed per-pixel offset hides banding without flickering between frames
    float offset = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    for (int i = 0; i < STEPS; i++) {
      float d = from + (float(i) + offset) * stepSize;
      float strength = mix(0.25, 1.0, smoothstep(subject - 1.0, subject + 3.0, d));
      lit += sunlight(eye + ray * d) * strength * stepSize;
    }
  }
  outputColor = vec4(inputColor.rgb + beamColor * lit, inputColor.a);
}`;

export class LightShaftsEffect extends Effect {
  constructor(
    private readonly view: Camera,
    s: Shafts,
  ) {
    const w = s.windows;
    super("LightShaftsEffect", fragmentShader, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.DEPTH,
      uniforms: new Map<string, Uniform>([
        ["inverseProjection", new Uniform(new Matrix4())],
        ["cameraWorld", new Uniform(new Matrix4())],
        ["eye", new Uniform(new Vector3())],
        ["sun", new Uniform(new Vector3(...s.sun).normalize())],
        ["beamColor", new Uniform(new Color(s.color).multiplyScalar(s.intensity))],
        ["roomMin", new Uniform(new Vector3(...s.room.min))],
        ["roomMax", new Uniform(new Vector3(...s.room.max))],
        ["opening", new Uniform(new Vector4(w.bottom, w.top, w.halfWidth, w.barHalf))],
        ["row", new Uniform(new Vector2(w.firstZ, w.spacing))],
        ["subject", new Uniform(0)],
        ["wall", new Uniform(new Vector3(s.wallX, w.barY, s.softness))],
      ]),
    });
  }

  set subject(distance: number) {
    this.uniforms.get("subject")!.value = distance;
  }

  update() {
    this.uniforms.get("inverseProjection")!.value.copy(this.view.projectionMatrixInverse);
    this.uniforms.get("cameraWorld")!.value.copy(this.view.matrixWorld);
    this.uniforms.get("eye")!.value.setFromMatrixPosition(this.view.matrixWorld);
  }
}
