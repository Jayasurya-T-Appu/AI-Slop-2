import { createContext, useContext } from "react";
import { COLORS } from "./Block";

type Palette = Record<
  | "skin"
  | "cheek"
  | "hair"
  | "hairLight"
  | "coat"
  | "coatDark"
  | "scarf"
  | "scarfDark"
  | "shirt"
  | "trousers"
  | "trouserCuff"
  | "boots"
  | "sole",
  string
>;

export type Look = {
  colors: Palette;
  hair:
    | "beanie"
    | "pigtails"
    | "curls"
    | "spikes"
    | "bun"
    | "crop"
    | "topHat"
    | "helmet"
    | "wideHat"
    | "wet"
    | "sidePart"
    | "policeCap";
  neck: "scarf" | "hood";
  /** Everyday clothes with half sleeves instead of the winter coat. `scarfDark` is the line of the checks, `scarf` the stripe of the T-shirt. */
  outfit?: "shirt" | "tshirt" | "sari";
  /** Slippers instead of shoes: `boots` is the strap */
  chappal?: boolean;
  watch?: boolean;
  glasses?: boolean;
  lashes?: boolean;
  mustache?: boolean;
  /** White cloth around the legs instead of trousers, or a lungi */
  mundu?: boolean;
  /** Leather bag of a bus conductor */
  bag?: boolean;
  /** Coat that reaches the shins */
  longCoat?: boolean;
  /** Broken leg in white plaster */
  plaster?: boolean;
  /** Black band around the eyes */
  mask?: boolean;
  /** Pocket sewn on again by hand, with red thread */
  mended?: boolean;
  /** Water drips off the clothes */
  dripping?: boolean;
  hat?: string;
  hatBand?: string;
  /** Overall size compared with the main character */
  size: number;
};

const makeLooks = <T extends string>(looks: Record<T, Look>) => looks;

/** Everyone shares one body, so every look works with every move and face. */
export const LOOKS = makeLooks({
  hero: { colors: COLORS, hair: "beanie", neck: "scarf", size: 1 },
  girl: {
    colors: {
      skin: "#f2b48c",
      cheek: "#ee7d78",
      hair: "#c4501c",
      hairLight: "#dc6a2c",
      coat: "#8f5bd6",
      coatDark: "#6d3fb3",
      scarf: "#ff8fb8",
      scarfDark: "#e86a9b",
      shirt: "#fff3f8",
      trousers: "#4a3a6b",
      trouserCuff: "#392c55",
      boots: "#d9527f",
      sole: "#fbe6ec",
    },
    hair: "pigtails",
    neck: "scarf",
    lashes: true,
    size: 0.95,
  },
  curlyBoy: {
    colors: {
      skin: "#8f5533",
      cheek: "#b0553f",
      hair: "#2a1a17",
      hairLight: "#3a2520",
      coat: "#2c8fe0",
      coatDark: "#1a69b0",
      scarf: "#ff8a1f",
      scarfDark: "#d96a08",
      shirt: "#f4efe6",
      trousers: "#6b6f7b",
      trouserCuff: "#545864",
      boots: "#e8e3da",
      sole: "#ff8a1f",
    },
    hair: "curls",
    neck: "scarf",
    glasses: true,
    size: 1.04,
  },
  spikyBoy: {
    colors: {
      skin: "#e0a878",
      cheek: "#dd7660",
      hair: "#d39a35",
      hairLight: "#e4b04c",
      coat: "#e2492f",
      coatDark: "#b53220",
      scarf: "#fff1dc",
      scarfDark: "#e8d5b8",
      shirt: "#fff1dc",
      trousers: "#2f6b62",
      trouserCuff: "#23524b",
      boots: "#30343f",
      sole: "#f4efe6",
    },
    hair: "spikes",
    neck: "hood",
    size: 0.9,
  },
  grandma: {
    colors: {
      skin: "#f0bf9d",
      cheek: "#ec8f86",
      hair: "#d9d9e3",
      hairLight: "#f2f2f7",
      coat: "#3f8f8a",
      coatDark: "#2c6d6a",
      scarf: "#e7a6c8",
      scarfDark: "#cf86ae",
      shirt: "#fff3e4",
      trousers: "#6d5a7d",
      trouserCuff: "#574766",
      boots: "#7a4a3a",
      sole: "#e8d8c0",
    },
    hair: "bun",
    neck: "scarf",
    glasses: true,
    lashes: true,
    size: 0.86,
  },
  bram: {
    colors: {
      skin: "#dc9c74",
      cheek: "#d8705c",
      hair: "#4a2618",
      hairLight: "#5e3422",
      coat: "#4d7f3c",
      coatDark: "#38602b",
      scarf: "#e8d5b8",
      scarfDark: "#cdb893",
      shirt: "#f0e2c8",
      trousers: "#4a4238",
      trouserCuff: "#383129",
      boots: "#5b3423",
      sole: "#d8c6a6",
    },
    hair: "crop",
    neck: "hood",
    size: 1.16,
  },
  mayor: {
    colors: {
      skin: "#f0b596",
      cheek: "#e87c70",
      hair: "#8a8f9c",
      hairLight: "#a4a9b5",
      coat: "#7c2f52",
      coatDark: "#5b203b",
      scarf: "#f0c040",
      scarfDark: "#cf9d22",
      shirt: "#ffffff",
      trousers: "#2f3142",
      trouserCuff: "#232533",
      boots: "#1f1f29",
      sole: "#d8a23a",
    },
    hair: "topHat",
    neck: "scarf",
    mustache: true,
    hat: "#2a2638",
    hatBand: "#f0c040",
    size: 1.02,
  },
  guard: {
    colors: {
      skin: "#a8693f",
      cheek: "#bb5f45",
      hair: "#2a1a17",
      hairLight: "#3a2520",
      coat: "#3f5fae",
      coatDark: "#8f98ab",
      scarf: "#c23b4a",
      scarfDark: "#9c2b39",
      shirt: "#c9d0dc",
      trousers: "#39405a",
      trouserCuff: "#8f98ab",
      boots: "#4a4f5e",
      sole: "#c9d0dc",
    },
    hair: "helmet",
    neck: "scarf",
    mustache: true,
    hat: "#aeb7c8",
    hatBand: "#d9483b",
    size: 1.05,
  },
  tallMan: {
    colors: {
      skin: "#b9cfdc",
      cheek: "#8fb2cc",
      hair: "#27414f",
      hairLight: "#32525f",
      coat: "#2b5563",
      coatDark: "#1d3f4c",
      scarf: "#4c8794",
      scarfDark: "#386d7a",
      shirt: "#9fc0c8",
      trousers: "#22333d",
      trouserCuff: "#1a2830",
      boots: "#1c2229",
      sole: "#41545e",
    },
    hair: "wideHat",
    neck: "hood",
    longCoat: true,
    dripping: true,
    hat: "#1f3b47",
    hatBand: "#4c8794",
    size: 1.42,
  },
  tallManNoHat: {
    colors: {
      skin: "#b9cfdc",
      cheek: "#8fb2cc",
      hair: "#27414f",
      hairLight: "#32525f",
      coat: "#2b5563",
      coatDark: "#1d3f4c",
      scarf: "#4c8794",
      scarfDark: "#386d7a",
      shirt: "#9fc0c8",
      trousers: "#22333d",
      trouserCuff: "#1a2830",
      boots: "#1c2229",
      sole: "#41545e",
    },
    hair: "wet",
    neck: "hood",
    longCoat: true,
    dripping: true,
    hat: "#1f3b47",
    hatBand: "#4c8794",
    size: 1.42,
  },
  unni: {
    colors: {
      skin: "#bd8052",
      cheek: "#c9644c",
      hair: "#1d1718",
      hairLight: "#2c2325",
      coat: "#8fc4ee",
      coatDark: "#5f9fd6",
      scarf: "#8fc4ee",
      scarfDark: "#2f62a8",
      shirt: "#f7fbff",
      trousers: "#33405c",
      trouserCuff: "#28334b",
      boots: "#f2f2ee",
      sole: "#d8483c",
    },
    hair: "sidePart",
    neck: "hood",
    outfit: "shirt",
    watch: true,
    size: 1,
  },
  /** Mother of Unni, in a sari: `shirt` is the sari, `scarfDark` its border, `scarf` the jasmine in her hair */
  amma: {
    colors: {
      skin: "#bd8052",
      cheek: "#cf6a55",
      hair: "#1d1718",
      hairLight: "#2c2325",
      coat: "#c8344a",
      coatDark: "#a02438",
      scarf: "#fffdf2",
      scarfDark: "#f0c040",
      shirt: "#1f8f87",
      trousers: "#1f8f87",
      trouserCuff: "#176f69",
      boots: "#7a4a2a",
      sole: "#3a2a22",
    },
    hair: "bun",
    neck: "hood",
    outfit: "sari",
    lashes: true,
    chappal: true,
    size: 1.06,
  },
  police: {
    colors: {
      skin: "#a4683f",
      cheek: "#b9543f",
      hair: "#1d1718",
      hairLight: "#2c2325",
      coat: "#c2a26c",
      coatDark: "#9c7f4e",
      scarf: "#c2a26c",
      scarfDark: "#c2a26c",
      shirt: "#cfb27e",
      trousers: "#b3935c",
      trouserCuff: "#96794a",
      boots: "#5a3825",
      sole: "#2e211a",
    },
    hair: "policeCap",
    neck: "hood",
    outfit: "shirt",
    mustache: true,
    hat: "#28406a",
    hatBand: "#f0c040",
    size: 1.1,
  },
  /** The policeman whose mother mended his uniform */
  policeMended: {
    colors: {
      skin: "#a4683f",
      cheek: "#b9543f",
      hair: "#1d1718",
      hairLight: "#2c2325",
      coat: "#c2a26c",
      coatDark: "#9c7f4e",
      scarf: "#c2a26c",
      scarfDark: "#c2a26c",
      shirt: "#cfb27e",
      trousers: "#b3935c",
      trouserCuff: "#96794a",
      boots: "#5a3825",
      sole: "#2e211a",
    },
    hair: "policeCap",
    neck: "hood",
    outfit: "shirt",
    mustache: true,
    mended: true,
    hat: "#28406a",
    hatBand: "#f0c040",
    size: 1.1,
  },
  /** Thin, old and very tall, in the shirt of another time. He waited fifty years. */
  oldMan: {
    colors: {
      skin: "#b98a68",
      cheek: "#b3705a",
      hair: "#e4e6ea",
      hairLight: "#f7f8fa",
      coat: "#efe6d2",
      coatDark: "#cdbf9f",
      scarf: "#efe6d2",
      scarfDark: "#c9b88f",
      shirt: "#fffaf0",
      trousers: "#5a4636",
      trouserCuff: "#46362a",
      boots: "#4a2f20",
      sole: "#2e211a",
    },
    hair: "sidePart",
    neck: "hood",
    outfit: "shirt",
    mustache: true,
    chappal: true,
    size: 1.26,
  },
  appu: {
    colors: {
      skin: "#a4683f",
      cheek: "#b9543f",
      hair: "#191415",
      hairLight: "#2a2122",
      coat: "#ffc21f",
      coatDark: "#e29a08",
      scarf: "#e2492f",
      scarfDark: "#b53220",
      shirt: "#fff6e2",
      trousers: "#4f7fb8",
      trouserCuff: "#7fa6d2",
      boots: "#2f7fd6",
      sole: "#f4f4f0",
    },
    hair: "curls",
    neck: "hood",
    outfit: "tshirt",
    chappal: true,
    size: 0.93,
  },
  /** Guest and know-all, in a cream shirt and a white mundu. `trouserCuff` is the border of the mundu. */
  uncle: {
    colors: {
      skin: "#b0754a",
      cheek: "#bf5f4a",
      hair: "#5a5558",
      hairLight: "#777176",
      coat: "#f4ead2",
      coatDark: "#d9c89f",
      scarf: "#f4ead2",
      scarfDark: "#d9a94a",
      shirt: "#fffaf0",
      trousers: "#fbf8f0",
      trouserCuff: "#d9a02c",
      boots: "#5a3825",
      sole: "#2e211a",
    },
    hair: "sidePart",
    neck: "hood",
    outfit: "shirt",
    mundu: true,
    mustache: true,
    glasses: true,
    chappal: true,
    watch: true,
    size: 1.08,
  },
  /** Keeper of the tea stall, in a T-shirt and a blue lungi */
  shopMan: {
    colors: {
      skin: "#9c6238",
      cheek: "#bf5f4a",
      hair: "#1d1718",
      hairLight: "#2c2325",
      coat: "#f08a3c",
      coatDark: "#c96a22",
      scarf: "#fff0d2",
      scarfDark: "#e8d5b8",
      shirt: "#fff0d2",
      trousers: "#3f6fb8",
      trouserCuff: "#f0c040",
      boots: "#2f3142",
      sole: "#d8483c",
    },
    hair: "crop",
    neck: "hood",
    outfit: "tshirt",
    mundu: true,
    mustache: true,
    chappal: true,
    size: 1.05,
  },
  /** Bus conductor in khaki */
  conductor: {
    colors: {
      skin: "#a4683f",
      cheek: "#bf5f4a",
      hair: "#1d1718",
      hairLight: "#2c2325",
      coat: "#b99a66",
      coatDark: "#94784a",
      scarf: "#b99a66",
      scarfDark: "#a98a58",
      shirt: "#d4bb8c",
      trousers: "#4a3f36",
      trouserCuff: "#3a312a",
      boots: "#2b2024",
      sole: "#1b1418",
    },
    hair: "sidePart",
    neck: "hood",
    outfit: "shirt",
    mustache: true,
    bag: true,
    size: 1.06,
  },
  /** Neighbour in a pink sari */
  aunty: {
    colors: {
      skin: "#c98f63",
      cheek: "#bf5f4a",
      hair: "#1d1718",
      hairLight: "#2c2325",
      coat: "#5a3f9e",
      coatDark: "#432e7a",
      scarf: "#ff9a3c",
      scarfDark: "#f0c040",
      shirt: "#e2689a",
      trousers: "#e2689a",
      trouserCuff: "#c24f80",
      boots: "#7a4a2a",
      sole: "#3a2a22",
    },
    hair: "bun",
    neck: "hood",
    outfit: "sari",
    lashes: true,
    glasses: true,
    chappal: true,
    size: 1,
  },
  /** Appu with a broken leg */
  appuPlaster: {
    colors: {
      skin: "#a4683f",
      cheek: "#b9543f",
      hair: "#191415",
      hairLight: "#2a2122",
      coat: "#ffc21f",
      coatDark: "#e29a08",
      scarf: "#e2492f",
      scarfDark: "#b53220",
      shirt: "#fff6e2",
      trousers: "#4f7fb8",
      trouserCuff: "#7fa6d2",
      boots: "#2f7fd6",
      sole: "#f4f4f0",
    },
    hair: "curls",
    neck: "hood",
    outfit: "tshirt",
    chappal: true,
    plaster: true,
    size: 0.93,
  },
  thief: {
    colors: {
      skin: "#a86d44",
      cheek: "#bf5f4a",
      hair: "#1d1718",
      hairLight: "#2c2325",
      coat: "#3a3f4c",
      coatDark: "#2a2e39",
      scarf: "#f4f0e4",
      scarfDark: "#d9d4c4",
      shirt: "#f4f0e4",
      trousers: "#4a3f36",
      trouserCuff: "#3a312a",
      boots: "#2f3142",
      sole: "#d8483c",
    },
    hair: "crop",
    neck: "hood",
    outfit: "tshirt",
    chappal: true,
    mask: true,
    size: 0.98,
  },
  /** Unni on the day a comment came true */
  unniMustache: {
    colors: {
      skin: "#bd8052",
      cheek: "#c9644c",
      hair: "#1d1718",
      hairLight: "#2c2325",
      coat: "#8fc4ee",
      coatDark: "#5f9fd6",
      scarf: "#8fc4ee",
      scarfDark: "#2f62a8",
      shirt: "#f7fbff",
      trousers: "#33405c",
      trouserCuff: "#28334b",
      boots: "#f2f2ee",
      sole: "#d8483c",
    },
    hair: "sidePart",
    neck: "hood",
    outfit: "shirt",
    mustache: true,
    watch: true,
    size: 1,
  },
});
export type LookName = keyof typeof LOOKS;

export const LookContext = createContext<Look>(LOOKS.hero);
export const useLook = () => useContext(LookContext);
