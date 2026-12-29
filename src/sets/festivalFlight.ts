import type { Vec3 } from "../components/Block";
import { FESTIVAL_STAGE } from "./Kanakakkunnu";

export type Flight = { t: number; at: Vec3; to: Vec3 }[];
/** The drone: seconds, place of the camera, and where it looks. In the world, see `Kanakakkunnu`. */
const FLIGHT: Flight = [
  { t: 0, at: [34, 58, 158], to: [-12, 0, -6] },
  { t: 1.5, at: [18, 27, 138], to: [-3, 3, 50] },
  { t: 2.7, at: [2, 6, 110], to: [0.5, 6, 75] },
  { t: 3.8, at: [5.6, 12.6, 79], to: [1, 9, 44] },
  { t: 4.7, at: [1.6, 13.4, 63], to: [0, 10.5, 40] },
  { t: 5.6, at: [1, 18.6, 43], to: [0, 14, 0] },
  { t: 6.6, at: [6.4, 17, 14], to: [-1, 13.5, -24] },
  { t: 7.6, at: [12.5, 15.4, -19], to: [0, 7, -66] },
  { t: 8.7, at: [3, 13, -54], to: [-3, 7, -112] },
  { t: 10, at: [-3, 12.5, -84], to: [-4, 8.5, -132] },
];
/** Smooth curve through all points of the flight */
export const fly = (route: Flight, t: number, of: "at" | "to"): Vec3 => {
  const last = route.length - 1;
  const time = Math.min(route[last].t, Math.max(0, t));
  const i = Math.min(last - 1, Math.max(0, route.findIndex((f) => f.t > time) - 1));
  const [a, b] = [
    route[time >= route[last].t ? last - 1 : i],
    route[time >= route[last].t ? last : i + 1],
  ];
  const [before, after] = [route[route.indexOf(a) - 1] ?? a, route[route.indexOf(b) + 1] ?? b];
  const long = b.t - a.t;
  const u = (time - a.t) / long;
  return a[of].map((p, k) => {
    const q = b[of][k];
    const m0 = ((q - before[of][k]) / (b.t - before.t)) * long;
    const m1 = ((after[of][k] - p) / (after.t - a.t)) * long;
    return (
      (2 * u ** 3 - 3 * u ** 2 + 1) * p +
      (u ** 3 - 2 * u ** 2 + u) * m0 +
      (3 * u ** 2 - 2 * u ** 3) * q +
      (u ** 3 - u ** 2) * m1
    );
  }) as Vec3;
};
export const FLIGHT_SECONDS = FLIGHT[FLIGHT.length - 1].t;

/** Camera of the drone after so many seconds, for `<Kanakakkunnu spot="sea" everybody />` */
export const flight = (t: number) => {
  // The set stands so that the spot "sea" is at the origin
  const here = (of: "at" | "to") => {
    const [x, y, z] = fly(FLIGHT, t, of);
    return [x, y, z - 18] as Vec3;
  };
  return { position: here("at"), lookAt: here("to") };
};
/** Thinner haze than on the ground, because everything is further away */
export const FESTIVAL_DRONE_STAGE = {
  ...FESTIVAL_STAGE,
  haze: { ...FESTIVAL_STAGE.haze, density: 0.0036 },
  blur: { from: 70, to: 240, strength: 1.2 },
};
