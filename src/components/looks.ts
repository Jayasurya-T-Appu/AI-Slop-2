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
    | "wet";
  neck: "scarf" | "hood";
  glasses?: boolean;
  lashes?: boolean;
  mustache?: boolean;
  /** Coat that reaches the shins */
  longCoat?: boolean;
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
});
export type LookName = keyof typeof LOOKS;

export const LookContext = createContext<Look>(LOOKS.hero);
export const useLook = () => useContext(LookContext);
