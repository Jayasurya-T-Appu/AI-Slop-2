import type { Vec3 } from "../components/Block";
import { type Flight, fly } from "./festivalFlight";
import { VELI_SPOTS } from "./VeliGround";

/** The drone at Veli Ground: over the entrance, low above the people, up along the tree, around it */
const FLIGHT: Flight = [
  { t: 0, at: [30, 52, 176], to: [0, 14, 20] },
  { t: 1.6, at: [12, 24, 138], to: [0, 14, 40] },
  { t: 3, at: [0, 17.5, 104], to: [0, 18, 0] },
  { t: 4.4, at: [-3, 9.4, 72], to: [0, 20, 0] },
  { t: 5.8, at: [-22, 18, 62], to: [0, 24, 0] },
  { t: 7.2, at: [-58, 42, 58], to: [0, 24, 0] },
  { t: 9, at: [-40, 74, 104], to: [0, 18, 0] },
];
export const VELI_FLIGHT_SECONDS = FLIGHT[FLIGHT.length - 1].t;

/** Camera of the drone after so many seconds, for `<VeliGround spot="front" everybody />` */
export const veliFlight = (t: number) => {
  const here = (of: "at" | "to") =>
    fly(FLIGHT, t, of).map((v, i) => v - VELI_SPOTS.front[i]) as Vec3;
  return { position: here("at"), lookAt: here("to") };
};
