import { staticFile } from "remotion";

const sfx = (name: string) => staticFile(`sfx/${name}.wav`);

/**
 * Sound effects in `public/sfx` (sources and licenses: `public/sfx/CREDITS.md`).
 * `seconds` is the length. Sounds with `loop` repeat without a gap.
 */
export const SOUNDS = {
  schoolBell: { src: sfx("school-bell"), label: "School bell", seconds: 4.6 },
  /** One step every 0.5 s, like MOVES.walk. His foot lands 0.25 s into the move: start it there. */
  footstepsWalk: {
    src: sfx("footsteps-walk"),
    label: "Footsteps, walking",
    seconds: 4,
    loop: true,
  },
  /** One step every 0.3 s, like MOVES.run. Start it 0.15 s into the move. */
  footstepsRun: {
    src: sfx("footsteps-run"),
    label: "Footsteps, running",
    seconds: 2.4,
    loop: true,
  },
  lockerSlam: { src: sfx("locker-slam"), label: "Locker slam", seconds: 2.1 },
  pageTurn: { src: sfx("page-turn"), label: "Page turn", seconds: 0.4 },
  lightSwitch: { src: sfx("switch"), label: "Light switch", seconds: 0.3 },
  lightsOut: { src: sfx("lights-out"), label: "Lights out", seconds: 3 },
  lampBuzz: { src: sfx("lamp-buzz-loop"), label: "Lamp buzz", seconds: 4, loop: true },
  wind: { src: sfx("wind-loop"), label: "Wind", seconds: 8, loop: true },
  thunder: { src: sfx("thunder"), label: "Thunder", seconds: 8 },
  heartbeat: { src: sfx("heartbeat-loop"), label: "Heartbeat", seconds: 3.2, loop: true },
  knockOne: { src: sfx("knock-one"), label: "One knock", seconds: 0.8 },
  /** Knocks at 0, 0.55 and 1.1 s */
  knockThree: { src: sfx("knock-three"), label: "Three knocks", seconds: 2.2 },
  knockPounding: {
    src: sfx("knock-pounding-loop"),
    label: "Pounding on a door",
    seconds: 2.4,
    loop: true,
  },
  doorOpen: { src: sfx("door-open"), label: "Creaking door", seconds: 1.8 },
  rain: { src: sfx("rain-loop"), label: "Rain", seconds: 8, loop: true },
  river: { src: sfx("river-loop"), label: "River", seconds: 8, loop: true },
  waterCrash: { src: sfx("water-crash"), label: "Water crash", seconds: 3.5 },
  whoosh: { src: sfx("whoosh"), label: "Whoosh", seconds: 0.15 },
  whip: { src: sfx("whip"), label: "Whip", seconds: 0.3 },
} satisfies Record<string, { src: string; label: string; seconds: number; loop?: boolean }>;
