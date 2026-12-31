import { Color, type Texture } from "three";
import { INK, paint } from "./shapes";

export type ToonMood = {
  /** 0 is closed, 1 is normal, 1.4 is a stare */
  eyes: number;
  /** Closed eyes that smile: ^ ^ */
  happyEyes?: boolean;
  /** Up is positive */
  brows: number;
  /** Positive is angry, negative is worried */
  frown?: number;
  mouth: "smile" | "grin" | "laugh" | "oh" | "flat" | "wavy" | "frown" | "teeth";
  /** Somebody who speaks: 0 is a closed mouth, 1 is wide open. Leave it out for a silent person. */
  talk?: number;
  look?: [number, number];
};

export const TOON_MOODS = {
  proud: { eyes: 1, happyEyes: true, brows: 0.5, mouth: "grin" },
  shocked: { eyes: 1.4, brows: 1, frown: -0.5, mouth: "oh" },
  laughing: { eyes: 1, happyEyes: true, brows: 0.6, mouth: "laugh" },
  calm: { eyes: 1, brows: 0, mouth: "smile" },
  happy: { eyes: 1.05, brows: 0.4, mouth: "grin" },
  surprised: { eyes: 1.3, brows: 0.9, mouth: "oh" },
  scared: { eyes: 1.35, brows: 0.7, frown: -1, mouth: "teeth" },
  sad: { eyes: 0.75, brows: 0.1, frown: -1, mouth: "frown", look: [0, -0.8] },
  angry: { eyes: 0.85, brows: -0.7, frown: 1.3, mouth: "teeth" },
  confused: { eyes: 1, brows: 0.3, frown: -0.5, mouth: "wavy", look: [0.7, 0.6] },
  sleepy: { eyes: 0.35, brows: 0.2, frown: -0.3, mouth: "flat" },
  disgusted: { eyes: 0.6, brows: 0.2, frown: -0.9, mouth: "wavy" },
  serious: { eyes: 0.95, brows: -0.3, frown: 0.5, mouth: "flat" },
} satisfies Record<string, ToonMood>;
export type ToonFace = keyof typeof TOON_MOODS;

export type FaceLook = {
  skin: string;
  lashes?: boolean;
  bindi?: string;
  mustache?: boolean;
  /** A large mustache whose ends curl up, for a king */
  curled?: boolean;
  wrinkles?: boolean;
  /** These are made from the skin when they are left out */
  blush?: string;
  lips?: string;
  /** How far apart, how high and how big the eyes are */
  eyeX?: number;
  eyeY?: number;
  eyeSize?: number;
};

/** The face as a picture, seen straight from the front. -1 to 1 is the whole head. */
const paintFace = (look: FaceLook, hair: string, mood: ToonMood, painted: boolean) =>
  paint(1024, 1024, (c) => {
    const toward = (color: string, k: number) => `#${new Color(look.skin).lerp(new Color(color), k).getHexString()}`;
    const blush = look.blush ?? toward("#f0402c", painted ? 0.3 : 0.42);
    const lips = look.lips ?? (look.lashes ? toward("#9c1830", 0.7) : undefined);
    const { eyeX = 0.36, eyeY = 0.02, eyeSize = 1 } = look;
    c.fillStyle = look.skin;
    c.fillRect(0, 0, 1024, 1024);
    c.translate(512, 512);
    c.scale(480, -480);
    c.strokeStyle = INK;
    const line = (w: number, color: string, draw: () => void) => {
      c.lineWidth = w;
      c.strokeStyle = color;
      c.beginPath();
      draw();
      c.stroke();
    };
    const fill = (color: string, draw: () => void) => {
      c.fillStyle = color;
      c.beginPath();
      draw();
      c.fill();
    };

    for (const s of [-1, 1]) {
      const g = c.createRadialGradient(s * 0.5, -0.3, 0, s * 0.5, -0.3, 0.22);
      g.addColorStop(0, blush);
      g.addColorStop(1, `${blush}00`);
      c.fillStyle = g;
      c.fillRect(s * 0.5 - 0.25, -0.55, 0.5, 0.5);
    }

    for (const s of [-1, 1]) {
      const x = s * eyeX;
      const w = 0.17 * eyeSize;
      const h = 0.125 * eyeSize * mood.eyes;
      if (mood.happyEyes || mood.eyes < 0.15) {
        const up = mood.happyEyes ? 0.13 : -0.07;
        line(0.036, INK, () => {
          c.moveTo(x - w, eyeY - 0.03);
          c.quadraticCurveTo(x, eyeY - 0.03 + up * 1.6, x + w, eyeY - 0.03);
        });
      } else {
        const shape = () => {
          c.moveTo(x - w, eyeY);
          c.bezierCurveTo(x - w * 0.6, eyeY + h * 1.3, x + w * 0.6, eyeY + h * 1.3, x + w, eyeY);
          c.bezierCurveTo(x + w * 0.6, eyeY - h * 1.15, x - w * 0.6, eyeY - h * 1.15, x - w, eyeY);
        };
        fill("#fffdf6", shape);
        c.save();
        c.beginPath();
        shape();
        c.clip();
        const [lx, ly] = mood.look ?? [0, 0];
        const ix = x + lx * 0.07;
        const iy = eyeY + ly * 0.05;
        const r = mood.eyes > 1.2 ? 0.07 : 0.088;
        fill("#4a2716", () => c.arc(ix, iy, r * eyeSize, 0, 7));
        fill("#120b0a", () => c.arc(ix, iy, r * 0.55 * eyeSize, 0, 7));
        fill("#ffffff", () => c.arc(ix + 0.028, iy + 0.034, 0.022 * eyeSize, 0, 7));
        if (painted && look.mustache && mood.eyes < 1.2) {
          // Grown men have a heavy lid
          const lid = eyeY + h * 0.5;
          fill(toward("#5a2a18", 0.22), () => c.rect(x - w, lid, w * 2, h));
          line(0.018, INK, () => {
            c.moveTo(x - w, lid - 0.012);
            c.quadraticCurveTo(x, lid + 0.02, x + w, lid - 0.012);
          });
        }
        c.restore();
        if (painted)
          line(0.012, toward("#3a160c", 0.6), () => {
            c.moveTo(x - w * 0.8, eyeY + h * 1.25);
            c.quadraticCurveTo(x, eyeY + h * 1.25 + 0.06, x + w * 0.8, eyeY + h * 1.25);
          });
        line(0.016, INK, shape);
        line(0.036, INK, () => {
          c.moveTo(x - w, eyeY);
          c.bezierCurveTo(x - w * 0.6, eyeY + h * 1.3, x + w * 0.6, eyeY + h * 1.3, x + w, eyeY);
          if (look.lashes) {
            c.moveTo(x + s * w, eyeY);
            c.lineTo(x + s * (w + 0.05), eyeY + 0.045);
          }
        });
      }
      // Brows
      const by = eyeY + 0.25 + mood.brows * 0.075;
      const tilt = (mood.frown ?? 0) * 0.07;
      line(look.mustache ? 0.062 : look.lashes ? 0.032 : 0.044, hair, () => {
        c.moveTo(x - s * w * 0.95, by - tilt);
        c.quadraticCurveTo(x + s * 0.02, by + 0.075, x + s * w * 1.15, by - 0.015 + tilt);
      });
    }

    line(0.02, INK, () => {
      c.moveTo(-0.055, -0.21);
      c.quadraticCurveTo(-0.01, -0.262, 0.05, -0.222);
    });
    if (look.bindi) fill(look.bindi, () => c.arc(0, eyeY + 0.25, 0.034, 0, 7));
    if (look.wrinkles)
      for (const s of [-1, 1])
        line(0.012, INK, () => {
          c.moveTo(s * 0.19, -0.26);
          c.quadraticCurveTo(s * 0.33, -0.34, s * 0.37, -0.47);
        });

    const my = -0.47;
    const open = (w: number, top: number, bottom: number) => {
      const shape = () => {
        c.moveTo(-w, my + top);
        c.quadraticCurveTo(0, my + top - 0.05, w, my + top);
        c.bezierCurveTo(w * 0.85, my - bottom, -w * 0.85, my - bottom, -w, my + top);
      };
      fill("#5c1518", shape);
      c.save();
      c.beginPath();
      shape();
      c.clip();
      fill("#e8636b", () => c.ellipse(0, my - bottom * 0.82, w * 0.62, bottom * 0.42, 0, 0, 7));
      fill("#fffdf6", () => c.rect(-w, my + top - 0.095, w * 2, 0.1));
      c.restore();
      line(0.022, INK, shape);
    };
    const { talk } = mood;
    if (talk !== undefined && mood.mouth === "laugh") open(0.3, 0.05, 0.1 + talk * 0.22);
    else if (talk !== undefined && talk > 0.05) open(0.2 - talk * 0.03, 0.02, 0.06 + talk * 0.2);
    else if (talk !== undefined)
      line(0.024, INK, () => {
        const up = mood.mouth === "frown" || mood.mouth === "teeth" ? -0.03 : 0.05;
        c.moveTo(-0.14, my);
        c.quadraticCurveTo(0, my - up, 0.14, my);
      });
    else if (mood.mouth === "laugh") open(0.32, 0.05, 0.3);
    else if (mood.mouth === "frown")
      line(0.026, INK, () => {
        c.moveTo(-0.15, my - 0.05);
        c.quadraticCurveTo(0, my + 0.07, 0.15, my - 0.05);
      });
    else if (mood.mouth === "teeth") {
      const shape = () => {
        c.moveTo(-0.19, my - 0.04);
        c.bezierCurveTo(-0.15, my + 0.08, 0.15, my + 0.08, 0.19, my - 0.04);
        c.bezierCurveTo(0.14, my - 0.1, -0.14, my - 0.1, -0.19, my - 0.04);
      };
      fill("#fffdf6", shape);
      line(0.022, INK, shape);
      line(0.012, INK, () => {
        c.moveTo(-0.17, my - 0.03);
        c.lineTo(0.17, my - 0.03);
        for (const x of [-0.09, 0, 0.09]) {
          c.moveTo(x, my + 0.035);
          c.lineTo(x, my - 0.08);
        }
      });
    }
    else if (mood.mouth === "grin") open(0.25, 0.03, 0.13);
    else if (mood.mouth === "oh" && painted) {
      // Lips, upper teeth and a tongue
      const ring = (k: number) => () => {
        c.moveTo(-0.13 * k, my - 0.05);
        c.bezierCurveTo(-0.1 * k, my + 0.1 * k, 0.1 * k, my + 0.1 * k, 0.13 * k, my - 0.05);
        c.bezierCurveTo(0.12 * k, my - 0.05 - 0.17 * k, -0.12 * k, my - 0.05 - 0.17 * k, -0.13 * k, my - 0.05);
      };
      fill(lips ?? toward("#7a2a20", 0.45), ring(1.35));
      line(0.012, INK, ring(1.35));
      fill("#5c1518", ring(1));
      c.save();
      c.beginPath();
      ring(1)();
      c.clip();
      fill("#e8747a", () => c.ellipse(0, my - 0.17, 0.085, 0.055, 0, 0, 7));
      fill("#fffdf6", () => c.ellipse(0, my + 0.05, 0.095, 0.05, 0, 0, 7));
      c.restore();
      line(0.01, INK, ring(1));
    }
    else if (mood.mouth === "oh") {
      const shape = () => c.ellipse(0, my - 0.03, 0.1, 0.14, 0, 0, 7);
      fill("#5c1518", shape);
      line(lips ? 0.036 : 0.022, lips ?? INK, shape);
      line(0.014, INK, () => c.ellipse(0, my - 0.03, 0.118, 0.158, 0, 0, 7));
    }
    else if (mood.mouth === "wavy")
      line(0.026, INK, () => {
        c.moveTo(-0.17, my - 0.02);
        for (let i = 0; i < 4; i++)
          c.quadraticCurveTo(-0.1275 + i * 0.085, my + (i % 2 ? -0.07 : 0.05), -0.085 + i * 0.085, my - 0.01);
      });
    else if (mood.mouth === "smile" || mood.mouth === "flat")
      line(0.024, INK, () => {
        c.moveTo(-0.16, my);
        c.quadraticCurveTo(0, my - (mood.mouth === "smile" ? 0.1 : 0), 0.16, my);
      });
    if (look.mustache && look.curled)
      for (const s of [-1, 1]) {
        const shape = () => {
          c.moveTo(0, -0.27);
          c.bezierCurveTo(s * 0.14, -0.22, s * 0.3, -0.36, s * 0.46, -0.3);
          c.bezierCurveTo(s * 0.58, -0.26, s * 0.62, -0.14, s * 0.52, -0.1);
          c.bezierCurveTo(s * 0.72, -0.12, s * 0.7, -0.36, s * 0.5, -0.43);
          c.bezierCurveTo(s * 0.34, -0.48, s * 0.12, -0.44, 0, -0.38);
        };
        fill(hair, shape);
        line(0.012, INK, shape);
      }
    else if (look.mustache)
      for (const s of [-1, 1]) {
        const shape = () => {
          c.moveTo(0, -0.285);
          c.bezierCurveTo(s * 0.12, -0.25, s * 0.26, -0.33, s * 0.36, -0.29);
          c.bezierCurveTo(s * 0.33, -0.43, s * 0.12, -0.42, 0, -0.385);
        };
        fill(hair, shape);
        line(0.012, INK, shape);
      }
  });

const faces = new Map<string, Texture>();
/** Painted once for each feeling. Steps for the mouth and the eyelids keep the number small. */
export const facePicture = (look: FaceLook, hair: string, mood: ToonMood, painted = false) => {
  const step = (x: number) => Math.round(x * 6) / 6;
  const [lx, ly] = mood.look ?? [0, 0];
  const rough = { ...mood, eyes: step(mood.eyes), talk: mood.talk === undefined ? undefined : step(mood.talk), look: [step(lx), step(ly)] as [number, number] };
  const key = JSON.stringify([look, hair, rough, painted]);
  let face = faces.get(key);
  if (!face) face = paintFace(look, hair, rough, painted);
  // The newest are at the end. Old ones go, so that a long video does not fill the memory.
  faces.delete(key);
  faces.set(key, face);
  if (faces.size > 60) {
    const [old, texture] = faces.entries().next().value!;
    texture.dispose();
    faces.delete(old);
  }
  return face;
};
