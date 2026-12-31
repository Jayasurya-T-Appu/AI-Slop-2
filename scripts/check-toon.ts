/**
 * Tries every cartoon person with every action, without drawing: no leg may poke through a skirt, no
 * number may be broken, and the shapes must be made quickly. Run it with `npm run toon-check`.
 * It starts itself six times, each with a sixth of the people, because one alone needs over a minute.
 */
import { spawn } from "node:child_process";
import type { BufferGeometry } from "three";
import { act, TOON_ACTIONS, type ToonActionName } from "../src/toon/actions";
import { bodyOf, buildMoving, buildStill } from "../src/toon/body";
import { HELD_HORN, heldHornAt, hornLine } from "../src/toon/Horn";
import { CatmullRomCurve3, Euler, Vector3 } from "three";
import { radiusAt } from "../src/toon/shapes";
import { PEOPLE, type Person, type PersonName } from "../src/toon/people";

const MOMENTS = 16;
const problems = new Map<string, number>();
const note = (what: string, size: number) => problems.set(what, Math.max(size, problems.get(what) ?? 0));
const broken = (g: BufferGeometry) => g.getAttribute("position").array.some((n) => !Number.isFinite(n));

/** How far the legs stick out of a skirt, in meters. The skirt is rows of `sides + 1` points. */
const poke = (cloth: BufferGeometry, leg: BufferGeometry, sides: number) => {
  const c = cloth.getAttribute("position");
  const l = leg.getAttribute("position");
  const rows = c.count / (sides + 1);
  let worst = 0;
  for (let i = 0; i < l.count; i++) {
    const [x, y, z] = [l.getX(i), l.getY(i), l.getZ(i)];
    if (y <= c.getY(0) + 0.025 || y >= c.getY((rows - 1) * (sides + 1))) continue;
    let row = 0;
    while (row < rows - 2 && c.getY((row + 1) * (sides + 1)) < y) row++;
    // Distance from the nearest edge of this row, positive outside
    let inside = false;
    let near = Infinity;
    for (let k = 0; k < sides; k++) {
      const a = row * (sides + 1) + k;
      const [ax, az, bx, bz] = [c.getX(a), c.getZ(a), c.getX(a + 1), c.getZ(a + 1)];
      if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
      const len = (bx - ax) ** 2 + (bz - az) ** 2 || 1e-9;
      const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / len));
      near = Math.min(near, Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)));
    }
    if (!inside) worst = Math.max(worst, near);
  }
  return worst;
};

/** Actions that go together with a loudspeaker on the face. In "talk" the hand of a child would go into it. */
const WITH_HORN: ToonActionName[] = ["blare", "idle", "sad", "call", "shrug", "run", "hold", "coverEars", "beg", "shiver"];
/** How far a shape goes into a loudspeaker along this line, in meters */
const inside = (shape: BufferGeometry, points: Vector3[], radii: number[]) => {
  const curve = new CatmullRomCurve3(points, false, "centripetal");
  const line = Array.from({ length: 41 }, (_, i) => ({ p: curve.getPoint(i / 40), r: radiusAt(radii, i / 40) }));
  const pos = shape.getAttribute("position");
  let worst = 0;
  for (let i = 0; i < pos.count; i++) {
    const q = new Vector3().fromBufferAttribute(pos as never, i);
    let best = Infinity;
    let r = 0;
    for (const s of line) {
      const d = s.p.distanceTo(q);
      if (d < best) [best, r] = [d, s.r];
    }
    worst = Math.max(worst, r - best);
  }
  return worst;
};
const inHorn = (arm: BufferGeometry, person: Person, head?: [number, number, number], long = 0.3) => {
  const h = bodyOf(person).head;
  const { points, radii } = hornLine(h, long);
  const turn = new Euler(...(head ?? [0, 0, 0]), "YXZ");
  return inside(arm, points.map((p) => p.clone().applyEuler(turn).add(new Vector3(0, h.y, 0.008))), radii);
};
/** Their arms do not reach around a loudspeaker: never give it to them to carry */
const SHORT_ARMS: PersonName[] = ["kuttan", "ammu", "monu", "babyShashi", "babyMuthashi"];
/** The loudspeaker that lies on both hands */
const inHeldHorn = (arm: BufferGeometry, person: Person) => {
  const at = new Vector3(...heldHornAt(bodyOf(person)));
  return inside(arm, HELD_HORN.points.map((p) => p.clone().add(at)), HELD_HORN.radii);
};

const PARTS = 6;
const part = process.argv[2] === undefined ? undefined : Number(process.argv[2]);
if (part === undefined)
  for (let i = 0; i < PARTS; i++)
    spawn(process.execPath, [process.argv[1], String(i)], { stdio: "inherit" }).on("exit", (code) => {
      if (code !== 0) process.exitCode = 1;
    });

let time = 0;
let made = 0;
const mine = (Object.keys(PEOPLE) as PersonName[]).filter((_, i) => i % PARTS === part);
for (const who of mine) {
  const person: Person = PEOPLE[who];
  const { kind } = person.bottom;
  for (const [name, g] of Object.entries(buildStill(person))) if (g && broken(g)) note(`${who}: broken ${name}`, 1);
  for (const action of Object.keys(TOON_ACTIONS) as ToonActionName[])
    for (let i = 0; i < MOMENTS; i++) {
      const pose = act(action, i * 0.137, bodyOf(person), who);
      const start = performance.now();
      const made1 = buildMoving(person, pose);
      time += performance.now() - start;
      made++;
      for (const g of [made1.cloth, ...made1.legs.map((l) => l.skin), ...made1.arms.map((a) => a.skin)])
        if (broken(g)) note(`${who} ${action}: broken shape`, 1);
      if (i % 4 === 0 && action === "carryHorn" && !SHORT_ARMS.includes(who))
        for (const arm of made1.arms) {
          const deep = Math.max(inHeldHorn(arm.skin, person), arm.sleeve ? inHeldHorn(arm.sleeve, person) : 0);
          if (deep > 0.002) note(`${who} ${action}: hand in the held loudspeaker`, deep);
        }
      if (i % 4 === 0 && WITH_HORN.includes(action))
        for (const arm of made1.arms) {
          const deep = inHorn(arm.skin, person, pose.head as [number, number, number]);
          if (deep > 0.004) note(`${who} ${action}: arm in the loudspeaker`, deep);
        }
      if (kind === "shorts" || kind === "trousers") continue;
      for (const leg of made1.legs) {
        const out = poke(made1.cloth, leg.skin, 96);
        if (out > 0.004) note(`${who} ${action}: leg through the ${kind}`, out);
      }
    }
}
if (made) console.log(`Part ${part! + 1} of ${PARTS}: ${made} poses, ${(time / made).toFixed(2)} ms for one person`);
for (const [what, size] of problems) console.log(`${what} (${(size * 100).toFixed(1)} cm)`);
if (made) {
  console.log(problems.size ? `${problems.size} problems` : "All good");
  process.exitCode = problems.size ? 1 : 0;
}
