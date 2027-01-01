import type { BodyName } from "./body";
import type { FaceLook } from "./face";

/**
 * Everybody in the cartoon stories. A new person is one short entry here: a body, a top, a lower
 * cloth, hair and a skin color. Every action works for everyone.
 */
export type TopKind = "blouse" | "shirt" | "tee" | "none";
export type BottomKind = "sari" | "mundu" | "foldedMundu" | "skirt" | "shorts" | "trousers";
export type HairStyle = "bun" | "short" | "curly" | "long" | "tails" | "bald";
export type Pattern = "plain" | "checks" | "stripes" | "flowers" | "star" | "dots";
export type Cloth = {
  color: string;
  pattern?: Pattern;
  /** Color of the pattern */
  second?: string;
  /** Color of the band at the lower edge */
  border?: string;
};
export type Person = {
  body: BodyName;
  /** 1 is the normal height of this body */
  tall?: number;
  wide?: number;
  belly?: number;
  top: Cloth & { kind: TopKind; trim?: string };
  bottom: Cloth & { kind: BottomKind };
  hair: HairStyle;
  hairColor?: string;
  face: FaceLook;
  glasses?: string;
  /** Dark lenses in the glasses */
  shades?: boolean;
  jewels?: boolean;
  /** With `jewels`: so many heavy gold chains more */
  chains?: number;
  /** Towel over the shoulder */
  towel?: string;
  shoes?: string;
  /** Closed shoes in the color of `shoes`, instead of chappals */
  sneakers?: boolean;
};

export const PEOPLE = {
  /** Mother */
  omana: {
    body: "woman",
    top: { kind: "blouse", color: "#e8a020" },
    bottom: { kind: "sari", color: "#138a86", pattern: "flowers", second: "#f3bd34", border: "#f3bd34" },
    hair: "bun",
    face: { skin: "#c08050", lashes: true, bindi: "#b3122b" },
    jewels: true,
  },
  /** Boy with round glasses */
  kuttan: {
    body: "boy",
    top: { kind: "tee", color: "#f2762e", pattern: "star", second: "#fff1cf", trim: "#fff1cf" },
    bottom: { kind: "shorts", color: "#35538f" },
    hair: "curly",
    face: { skin: "#b27245", eyeY: -0.06 },
    glasses: "#2a1d1f",
    shoes: "#2f6fb5",
  },
  /** Neighbor with a big belly */
  shashi: {
    body: "man",
    top: { kind: "shirt", color: "#a92f45", pattern: "checks", second: "#ffd98a" },
    bottom: { kind: "foldedMundu", color: "#faf3e0", border: "#d9a227" },
    hair: "short",
    face: { skin: "#9a5e38", mustache: true, wrinkles: true },
  },
  /** Shashi's double in the numbers series: the same man, neat and in green */
  twin: {
    body: "man",
    top: { kind: "shirt", color: "#1f8a6a", pattern: "checks", second: "#f4f0c0" },
    bottom: { kind: "foldedMundu", color: "#faf3e0", border: "#d9a227" },
    hair: "short",
    face: { skin: "#9a5e38", mustache: true },
  },
  /** Shashi on his way to more aura: dark glasses. The voice is that of "shashi", see `speakers`. */
  coolShashi: {
    body: "man",
    top: { kind: "shirt", color: "#a92f45", pattern: "checks", second: "#ffd98a" },
    bottom: { kind: "foldedMundu", color: "#faf3e0", border: "#d9a227" },
    hair: "short",
    face: { skin: "#9a5e38", mustache: true, wrinkles: true },
    glasses: "#15131a",
    shades: true,
  },
  /** Shashi thirty years ago: slim, without wrinkles */
  youngShashi: {
    body: "man",
    tall: 0.99,
    wide: 0.86,
    belly: -1,
    top: { kind: "shirt", color: "#d9763a", pattern: "stripes", second: "#ffe7b0" },
    bottom: { kind: "mundu", color: "#faf3e0", border: "#d9a227" },
    hair: "curly",
    face: { skin: "#a86b42", mustache: true },
  },
  /** Omana thirty years ago, at the bus stop */
  youngOmana: {
    body: "woman",
    tall: 0.97,
    wide: 0.92,
    top: { kind: "blouse", color: "#d8433c" },
    bottom: { kind: "sari", color: "#ffd257", pattern: "flowers", second: "#d8433c", border: "#d8433c" },
    hair: "long",
    face: { skin: "#c98a58", lashes: true, bindi: "#b3122b" },
    jewels: true,
  },
  /** Nobody knows him, and he likes everything: the quiet guest of the Sadya */
  guest: {
    body: "man",
    tall: 0.98,
    wide: 0.9,
    belly: 0.1,
    top: { kind: "shirt", color: "#8ed0a0", pattern: "stripes", second: "#f4fff2" },
    bottom: { kind: "mundu", color: "#fdf6e4", border: "#2f7d4f" },
    hair: "curly",
    face: { skin: "#a5683f", mustache: true, eyeSize: 1.1 },
  },
  groom: {
    body: "man",
    tall: 1.02,
    wide: 0.92,
    belly: -0.5,
    top: { kind: "shirt", color: "#fff0c2", trim: "#d9a227" },
    bottom: { kind: "mundu", color: "#fff7de", border: "#d9a227" },
    hair: "short",
    face: { skin: "#b27245", mustache: true },
  },
  bride: {
    body: "woman",
    tall: 0.97,
    wide: 0.92,
    top: { kind: "blouse", color: "#d9a227" },
    bottom: { kind: "sari", color: "#c4212f", pattern: "flowers", second: "#ffd257", border: "#f3bd34" },
    hair: "long",
    face: { skin: "#c98a58", lashes: true, bindi: "#b3122b" },
    jewels: true,
  },
  /** The groom's mother counts the gold */
  groomMother: {
    body: "woman",
    tall: 0.99,
    wide: 1.12,
    belly: 0.6,
    top: { kind: "blouse", color: "#2f7d4f" },
    bottom: { kind: "sari", color: "#6b2a8c", pattern: "dots", second: "#f3bd34", border: "#f3bd34" },
    hair: "bun",
    hairColor: "#4a4040",
    face: { skin: "#a96c43", lashes: true, wrinkles: true, bindi: "#b3122b" },
    glasses: "#c99a2e",
    jewels: true,
  },
  /** Old man of the tea shop */
  teaMan: {
    body: "man",
    tall: 0.95,
    wide: 0.9,
    belly: 0.1,
    top: { kind: "tee", color: "#f4efe2", trim: "#d9d0bb" },
    bottom: { kind: "foldedMundu", color: "#4f8f6a", border: "#23523a" },
    hair: "bald",
    hairColor: "#d5d0cd",
    face: { skin: "#8f5836", mustache: true, wrinkles: true },
    towel: "#d8433c",
  },
  /** Grandmother */
  muthashi: {
    body: "woman",
    tall: 0.92,
    wide: 1.1,
    belly: 0.6,
    top: { kind: "blouse", color: "#c9973a" },
    bottom: { kind: "sari", color: "#fbf4e2", border: "#d9a227" },
    hair: "bun",
    hairColor: "#c9c5c6",
    face: { skin: "#b87a4e", lashes: true, wrinkles: true, bindi: "#8d6b52" },
    glasses: "#7a5a2c",
    jewels: true,
  },
  /** Grandfather */
  muthachan: {
    body: "man",
    tall: 0.96,
    wide: 0.88,
    belly: -0.9,
    top: { kind: "none", color: "#ffffff" },
    bottom: { kind: "mundu", color: "#fbf4e2", border: "#2f7d4f" },
    hair: "bald",
    hairColor: "#dcd8d6",
    face: { skin: "#8f5836", mustache: true, wrinkles: true },
    towel: "#e2703a",
  },
  /** Little sister */
  ammu: {
    body: "boy",
    tall: 0.9,
    wide: 0.92,
    top: { kind: "tee", color: "#ffd24a", pattern: "dots", second: "#e8527a", trim: "#e8527a" },
    bottom: { kind: "skirt", color: "#e8527a", border: "#ffd24a" },
    hair: "tails",
    face: { skin: "#c58754", lashes: true, eyeY: -0.06, bindi: "#1d1413" },
    shoes: "#d9486e",
  },
  /** College girl */
  maya: {
    body: "woman",
    tall: 0.97,
    wide: 0.94,
    top: { kind: "shirt", color: "#7c4fb0", pattern: "flowers", second: "#ffc7dd" },
    bottom: { kind: "trousers", color: "#2f456f" },
    hair: "long",
    face: { skin: "#cc8f5e", lashes: true, bindi: "#1d1413" },
  },
  /** Young man */
  ravi: {
    body: "man",
    tall: 1.04,
    wide: 0.88,
    belly: -1,
    top: { kind: "shirt", color: "#3f8fd0", pattern: "stripes", second: "#ffffff" },
    bottom: { kind: "trousers", color: "#4a4038" },
    hair: "short",
    face: { skin: "#a86b42" },
  },
  /** Ravi with his "original" shoes */
  raviShoes: {
    body: "man",
    tall: 1.04,
    wide: 0.88,
    belly: -1,
    top: { kind: "shirt", color: "#3f8fd0", pattern: "stripes", second: "#ffffff" },
    bottom: { kind: "trousers", color: "#4a4038" },
    hair: "short",
    face: { skin: "#a86b42" },
    shoes: "#e5322d",
    sneakers: true,
  },
  /** Politician, all in white */
  mla: {
    body: "man",
    tall: 1.03,
    belly: 0.8,
    top: { kind: "shirt", color: "#fdfaf0" },
    bottom: { kind: "mundu", color: "#fdfaf0", border: "#d9a227" },
    hair: "short",
    face: { skin: "#a5683f", mustache: true },
  },
  /** Policeman, with `onHead: "policeCap"` */
  police: {
    body: "man",
    belly: 0.35,
    top: { kind: "shirt", color: "#c9a468" },
    bottom: { kind: "trousers", color: "#a9824a" },
    hair: "short",
    face: { skin: "#9a5f3a", mustache: true },
    shoes: "#6b3a22",
    sneakers: true,
  },
  /** Panchayat secretary */
  secretary: {
    body: "man",
    wide: 0.92,
    belly: -0.4,
    top: { kind: "shirt", color: "#e6cf8a", pattern: "stripes", second: "#b98a3e" },
    bottom: { kind: "trousers", color: "#6b4a35" },
    hair: "bald",
    hairColor: "#3a2a2a",
    face: { skin: "#b87a4e", mustache: true },
    glasses: "#2a1d1f",
  },
  /** Engineer of the PWD. Give him the helmet with `onHead`. */
  engineer: {
    body: "man",
    tall: 1.02,
    wide: 0.95,
    top: { kind: "shirt", color: "#f28a1e", pattern: "stripes", second: "#fff04a" },
    bottom: { kind: "trousers", color: "#2f456f" },
    hair: "short",
    face: { skin: "#94593a", mustache: true },
  },
  /** Auto driver */
  driver: {
    body: "man",
    tall: 0.97,
    belly: -0.2,
    top: { kind: "shirt", color: "#b98f4c" },
    bottom: { kind: "foldedMundu", color: "#5a7fae", border: "#2f456f" },
    hair: "curly",
    face: { skin: "#87512f", mustache: true },
  },
  /** Shashi as a baby. The mustache stays. */
  babyShashi: {
    body: "baby",
    tall: 0.8,
    top: { kind: "tee", color: "#a92f45", pattern: "checks", second: "#ffd98a", trim: "#7d1f32" },
    bottom: { kind: "shorts", color: "#faf3e0" },
    hair: "short",
    face: { skin: "#9a5e38", mustache: true, eyeY: -0.06 },
  },
  /** Shashi after "Shashi became rich": gold shirt, big glasses, gold bangles */
  richShashi: {
    body: "man",
    top: { kind: "shirt", color: "#f0b429", pattern: "checks", second: "#fff3c4" },
    bottom: { kind: "foldedMundu", color: "#fffdf6", border: "#f0b429" },
    hair: "short",
    face: { skin: "#9a5e38", mustache: true, wrinkles: true },
    glasses: "#1d1413",
    jewels: true,
  },
  /** Neighbor who always has to be better */
  sarasu: {
    body: "woman",
    tall: 0.98,
    wide: 1.08,
    belly: 0.3,
    top: { kind: "blouse", color: "#f2c230" },
    bottom: { kind: "sari", color: "#c2337a", pattern: "dots", second: "#ffd9ea", border: "#5b2a86" },
    hair: "long",
    face: { skin: "#a96c43", lashes: true, bindi: "#5b2a86" },
    jewels: true,
  },
  /** Sarasu with all her gold, which is not real */
  goldSarasu: {
    body: "woman",
    tall: 0.98,
    wide: 1.08,
    belly: 0.3,
    top: { kind: "blouse", color: "#f2c230" },
    bottom: { kind: "sari", color: "#c2337a", pattern: "dots", second: "#ffd9ea", border: "#5b2a86" },
    hair: "long",
    face: { skin: "#a96c43", lashes: true, bindi: "#5b2a86" },
    jewels: true,
    chains: 4,
  },
  /** King of Pathalam, round and kind. Give him the crown with `onHead`. */
  mahabali: {
    body: "man",
    tall: 1.07,
    wide: 1.12,
    belly: 1.15,
    top: { kind: "none", color: "#ffffff" },
    bottom: { kind: "mundu", color: "#ffc93a", border: "#c4212f" },
    hair: "long",
    face: { skin: "#b87a4e", mustache: true, curled: true, bindi: "#c4212f" },
    towel: "#c4212f",
    jewels: true,
    chains: 3,
    shoes: "#8a4a26",
  },
  /** Uncle from the Gulf: dark glasses, gold, bright shirt */
  ammavan: {
    body: "man",
    tall: 1.02,
    belly: 0.7,
    top: { kind: "shirt", color: "#16a3b8", pattern: "flowers", second: "#ffe36a" },
    bottom: { kind: "trousers", color: "#f4ecd8" },
    hair: "short",
    face: { skin: "#94593a", mustache: true },
    glasses: "#15131a",
    shades: true,
    jewels: true,
    shoes: "#ffffff",
    sneakers: true,
  },
  /** The humblest man in town, he says */
  vinayan: {
    body: "man",
    tall: 0.95,
    wide: 0.84,
    belly: -1,
    top: { kind: "shirt", color: "#f3ead2" },
    bottom: { kind: "mundu", color: "#fbf4e2", border: "#8a7a5a" },
    hair: "bald",
    hairColor: "#4a4040",
    face: { skin: "#b27245", wrinkles: true },
    towel: "#e9dcc0",
  },
  /** Omana's late grandfather. Give him the halo with `onHead`. */
  appuppan: {
    body: "man",
    tall: 0.97,
    wide: 0.95,
    belly: 0.2,
    top: { kind: "none", color: "#ffffff" },
    bottom: { kind: "mundu", color: "#ffffff", border: "#f0b429" },
    hair: "bald",
    hairColor: "#ffffff",
    face: { skin: "#a5683f", mustache: true, wrinkles: true },
    towel: "#ffd23c",
  },
  /** Sells used cars, as good as new */
  seller: {
    body: "man",
    tall: 1.02,
    wide: 0.92,
    belly: -0.3,
    top: { kind: "shirt", color: "#7a3fb0", pattern: "dots", second: "#ffd23c" },
    bottom: { kind: "trousers", color: "#f4ecd8" },
    hair: "curly",
    face: { skin: "#c08050", mustache: true },
    jewels: true,
    shoes: "#8a4a26",
    sneakers: true,
  },
  /** Grandmother as a baby, with her glasses and bun */
  babyMuthashi: {
    body: "baby",
    tall: 0.8,
    top: { kind: "tee", color: "#fbf4e2", trim: "#d9a227" },
    bottom: { kind: "shorts", color: "#fbf4e2" },
    hair: "bun",
    hairColor: "#c9c5c6",
    face: { skin: "#b87a4e", lashes: true, eyeY: -0.06, bindi: "#8d6b52" },
    glasses: "#7a5a2c",
  },
  /** Tailor who is never finished. The yellow towel is his measuring tape. */
  tailor: {
    body: "man",
    tall: 0.98,
    wide: 0.86,
    belly: -0.8,
    top: { kind: "shirt", color: "#58b894", pattern: "stripes", second: "#e6fff4" },
    bottom: { kind: "trousers", color: "#5a4a6b" },
    hair: "short",
    hairColor: "#8d8787",
    face: { skin: "#b27245", mustache: true, wrinkles: true },
    glasses: "#2a1d1f",
    towel: "#ffd23c",
  },
  barber: {
    body: "man",
    tall: 1.01,
    belly: 0.35,
    top: { kind: "shirt", color: "#f4fbff", pattern: "stripes", second: "#d8433c" },
    bottom: { kind: "trousers", color: "#2f456f" },
    hair: "curly",
    face: { skin: "#94593a" },
  },
  teacher: {
    body: "woman",
    tall: 1.02,
    wide: 0.95,
    top: { kind: "blouse", color: "#2f456f" },
    bottom: { kind: "sari", color: "#f0a6b4", pattern: "dots", second: "#ffffff", border: "#2f456f" },
    hair: "bun",
    face: { skin: "#c08050", lashes: true, bindi: "#b3122b" },
    glasses: "#7a1f3a",
  },
  /** Doctor of the small clinic, in a white coat */
  doctor: {
    body: "man",
    tall: 0.99,
    wide: 0.94,
    belly: 0.2,
    top: { kind: "shirt", color: "#f7fbff", trim: "#8fc7e8" },
    bottom: { kind: "trousers", color: "#3c5a78" },
    hair: "bald",
    hairColor: "#8d8787",
    face: { skin: "#a96c43", mustache: true, wrinkles: true },
    glasses: "#2a1d1f",
    shoes: "#2a1d1f",
    sneakers: true,
  },
  /** Very small boy */
  monu: {
    body: "boy",
    tall: 0.74,
    top: { kind: "tee", color: "#4fb8d8", pattern: "dots", second: "#ffffff", trim: "#ffffff" },
    bottom: { kind: "shorts", color: "#d8433c" },
    hair: "short",
    face: { skin: "#c58754", eyeY: -0.06 },
    shoes: "#ffd24a",
  },
} satisfies Record<string, Person>;
export type PersonName = keyof typeof PEOPLE;
