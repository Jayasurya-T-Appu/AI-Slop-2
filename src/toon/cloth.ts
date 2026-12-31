import type { Texture } from "three";
import type { Cloth, Pattern, Person } from "./people";
import { INK, paint } from "./shapes";

/** Cloth as painted pictures. Each is painted once and shared by everyone who wears the same. */
type Pen = CanvasRenderingContext2D;
const SIZE = 1024;
const dot = (c: Pen, x: number, y: number, r: number, color: string) => {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
};
const rows = (n: number, m: number, draw: (x: number, y: number) => void) => {
  for (let j = 0; j < m; j++)
    for (let i = 0; i <= n; i++) draw((i + (j % 2) / 2) * (SIZE / n), (j + 0.5) * (SIZE / m));
};
/** One entry for each pattern. `n` is how often it goes around the body, `m` how often up. */
const PATTERNS: Record<Pattern, (c: Pen, color: string, n: number, m: number) => void> = {
  plain: () => {},
  checks: (c, color) => {
    for (let i = 0; i < 20; i++)
      for (const [w, shade, off] of [
        [12, "#00000030", 30],
        [5, `${color}66`, 8],
      ] as const) {
        c.fillStyle = shade;
        c.fillRect(i * 51.2 + off, 0, w, SIZE);
        c.fillRect(0, i * 102.4 + off * 2, SIZE, w * 2);
      }
  },
  stripes: (c, color) => {
    c.fillStyle = color;
    for (let i = 0; i < 32; i++) c.fillRect(i * 32 + 12, 0, 8, SIZE);
  },
  // The picture is wrapped around a wide body, so round things are drawn narrow
  flowers: (c, color, n, m) =>
    rows(n, m, (x, y) => {
      c.save();
      c.translate(x, y);
      c.scale(1, m / n > 0.8 ? 1.25 : 1.6);
      for (let k = 0; k < 5; k++) dot(c, Math.cos(k * 1.257) * 8, Math.sin(k * 1.257) * 8, 5.8, color);
      dot(c, 0, 0, 4.4, "#c33a3a");
      c.restore();
    }),
  dots: (c, color, n, m) =>
    rows(n, m, (x, y) => {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y, 9, 20, 0, 0, 7);
      c.fill();
    }),
  star: (c, color) => {
    c.fillStyle = color;
    c.strokeStyle = INK;
    c.lineWidth = 7;
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? 42 : 96;
      const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
      c.lineTo(512 + Math.cos(a) * r * 0.75, 540 + Math.sin(a) * r * 1.4);
    }
    c.closePath();
    c.fill();
    c.stroke();
  },
};

const done = new Map<string, Texture>();
const once = (key: string, make: () => Texture) => {
  const found = done.get(key);
  if (found) return found;
  const t = make();
  done.set(key, t);
  return t;
};
const base = (c: Pen, { color, pattern = "plain", second = "#ffffff" }: Cloth, n: number, m: number) => {
  c.fillStyle = color;
  c.fillRect(0, 0, SIZE, SIZE);
  PATTERNS[pattern](c, second, n, m);
};
const line = (c: Pen, x0: number, y0: number, x1: number, y1: number, w = 5) => {
  c.strokeStyle = INK;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.stroke();
};

export const topPicture = ({ top }: Person) =>
  once(`top${JSON.stringify(top)}`, () =>
    paint(SIZE, SIZE, (c) => {
      base(c, top, 14, 7);
      if (top.kind !== "shirt") return;
      // Opening, buttons and pocket. The front is in the middle.
      line(c, 520, 0, 520, SIZE);
      for (let k = 0; k < 5; k++) {
        dot(c, 508, 230 + k * 170, 8, INK);
        dot(c, 508, 230 + k * 170, 6, "#fff4dc");
      }
      line(c, 575, 330, 650, 330);
      line(c, 575, 372, 650, 372, 3);
      line(c, 575, 330, 575, 490);
      line(c, 650, 330, 650, 490);
      line(c, 575, 490, 650, 490);
    }),
  );

export const bottomPicture = (person: Person) => paintBottom(person, false);
/** The outer layer of a mundu, with the gold band that runs down its edge */
export const overPicture = (person: Person) => paintBottom(person, true);
const paintBottom = ({ bottom }: Person, band: boolean) =>
  once(`bottom${band}${JSON.stringify(bottom)}`, () =>
    paint(SIZE, SIZE, (c) => {
      base(c, bottom, 12, 7);
      const short = bottom.kind === "foldedMundu" || bottom.kind === "skirt";
      if (bottom.border) {
        const h = short ? 90 : 62;
        const y = SIZE - h - (bottom.kind === "sari" ? 0 : short ? 36 : 18);
        c.fillStyle = bottom.border;
        c.fillRect(0, y, SIZE, h);
        line(c, 0, y, SIZE, y, 6);
        if (bottom.kind === "sari") {
          c.fillStyle = "#b3372f";
          c.fillRect(0, y + 24, SIZE, 13);
        } else line(c, 0, y + h, SIZE, y + h, 6);
      }
      if (bottom.kind === "mundu" || bottom.kind === "foldedMundu") {
        c.strokeStyle = "#8d7f6d";
        c.lineWidth = 3;
        for (const [x, b] of [
          [400, 30],
          [465, 14],
          [560, -18],
          [630, -30],
        ]) {
          c.beginPath();
          c.moveTo(x, 20);
          c.quadraticCurveTo(x + b, 300, x + b * 1.4, 640);
          c.stroke();
        }
        if (band && bottom.border) {
          // Two pressed folds, then the band
          const x = bottom.kind === "mundu" ? 90 : 330;
          c.fillStyle = bottom.border;
          c.fillRect(x, 0, bottom.kind === "mundu" ? 74 : 52, SIZE);
          line(c, x, 0, x, SIZE, 4);
          line(c, x + (bottom.kind === "mundu" ? 74 : 52), 0, x + (bottom.kind === "mundu" ? 74 : 52), SIZE, 4);
          for (const fold of [24, 52]) line(c, x - fold, 0, x - fold, SIZE, 3);
        }
      }
    }),
  );

/** The part of a sari that goes over the shoulder */
export const drapePicture = ({ bottom }: Person) =>
  once(`drape${JSON.stringify(bottom)}`, () =>
    paint(SIZE, SIZE / 2, (c) => {
      c.scale(1, 0.5);
      base(c, bottom, 9, 4);
      c.fillStyle = bottom.border ?? bottom.color;
      c.fillRect(0, 0, SIZE, 112);
      c.fillRect(0, SIZE - 112, SIZE, 112);
      line(c, 0, 112, SIZE, 112, 8);
      line(c, 0, SIZE - 112, SIZE, SIZE - 112, 8);
    }),
  );
