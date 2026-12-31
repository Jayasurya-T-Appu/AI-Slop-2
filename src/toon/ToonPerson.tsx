import { type ReactNode, useContext, useMemo } from "react";
import { type BufferGeometry, Vector3 } from "three";
import { act, seatOf, type ToonActionName, type ToonPose, withBlink } from "./actions";
import { bodyOf, buildMoving, buildStill } from "./body";
import { bottomPicture, drapePicture, overPicture, topPicture } from "./cloth";
import { facePicture, type ToonMood } from "./face";
import { PEOPLE, type Person, type PersonName } from "./people";
import { Beard } from "./Beard";
import { aimArm, HandFinger } from "./Finger";
import { heldHornAt, Horn } from "./Horn";
import { TOON_HELD, UPRIGHT, type ToonHeldName } from "./things";
import type { V3 } from "./shapes";
import { FinishContext, GrainContext, Toon } from "./ToonStage";

const BOTH_HANDS: ToonActionName[] = ["carry", "carryWalk"];

/**
 * A cartoon person: `<ToonPerson who="omana" action="shocked" t={t} />`. People are in `people.ts`,
 * actions in `actions.ts`. `pose` and `mood` change single things of the action.
 */
export const ToonPerson = ({
  who,
  action = "idle",
  t,
  now = t,
  begins,
  talk,
  seated,
  holding,
  pose: change,
  mood: feeling,
  position = [0, 0, 0],
  turn = 0,
  onHead,
  beard,
  horn,
  headSize = 1,
  bigHead,
  finger,
}: {
  who: PersonName;
  action?: ToonActionName;
  /** Seconds since the action began */
  t: number;
  /** Seconds since the video began, so that blinks go on over the cuts */
  now?: number;
  /** The action starts now, from standing */
  begins?: boolean;
  /** Only for somebody who speaks: 0 to 1 opens the mouth */
  talk?: number;
  /** Sits on something as high as a chair, whatever the action does with the hands */
  seated?: boolean;
  /** In the right hand, or in both hands with the actions "carry" and "carryWalk" */
  holding?: ToonHeldName;
  pose?: Partial<ToonPose>;
  mood?: Partial<ToonMood>;
  position?: V3;
  turn?: number;
  /** Something that sits on the head */
  onHead?: ReactNode;
  /** A beard, `long` meters from the chin. See Beard.tsx. */
  beard?: { long: number; color?: string; wide?: number; path?: V3[] };
  /** A loudspeaker instead of a mouth, `long` meters. See Horn.tsx. */
  horn?: { long: number; side?: number; up?: number };
  /** 1 is a normal head. It grows from the neck. Three numbers squash it: wide, high, deep. */
  headSize?: number | V3;
  /** A swollen head that stands on the neck, covers no chest, and swings around the neck by `tilt` */
  bigHead?: { size: V3; tilt: V3 };
  /** A pointing finger that has grown: `to` in meters from the feet, `long` 0 to 1. See Finger.tsx. */
  finger?: { to: V3[]; long: number; thick?: number; hand?: "left" | "right" };
}) => {
  const person: Person = PEOPLE[who];
  const painted = useContext(FinishContext) === "painted";
  const { face, top, bottom } = person;
  const { skin } = face;
  const body = useMemo(() => bodyOf(person), [person]);
  const still = useMemo(() => buildStill(person), [person]);
  const horned = horn !== undefined && horn.long > 0.04;
  // Behind a loudspeaker the mouth is a round hole that does not move
  const { mood: own, ...acted } = act(action, t, body, who, { talk: horned ? undefined : talk, begins, now });
  const mood: ToonMood = horned ? { ...own, happyEyes: false, mouth: "oh" } : own;
  const chair: Partial<ToonPose> = seated ? seatOf(body, acted.bob) : {};
  const pose: ToonPose = { ...acted, ...chair, ...change };
  const aimed = finger ? aimArm(body, pose, finger.to[0], finger.hand) : undefined;
  if (aimed) pose.arms = { ...pose.arms, [aimed.side]: aimed.arm };
  // Only a new pose makes new shapes
  const poseKey = JSON.stringify(pose);
  const moving = useMemo(() => buildMoving(person, JSON.parse(poseKey)), [person, poseKey]);
  const hair = person.hairColor ?? "#1f1517";
  const [lean, twist, sway] = pose.body ?? [0, 0, 0];
  const plain = (g: BufferGeometry | null | undefined, color: string) => (g ? <Toon geometry={g} color={color} /> : null);

  return (
    <GrainContext.Provider value="cloth">
    <group position={[position[0], position[1] + (pose.jump ?? 0) + Math.sin(pose.fall ?? 0) * 0.15, position[2]]} rotation={[-(pose.fall ?? 0), turn, 0, "YXZ"]} scale={person.tall ?? 1}>
      {moving.legs.map((leg, i) => (
        <group key={i}>
          {plain(leg.skin, skin)}
          {plain(leg.shoe, person.shoes ?? "#5b3327")}
          {plain(leg.sole, "#ffffff")}
        </group>
      ))}
      <Toon geometry={moving.cloth} lineColor={bottom.color} map={bottomPicture(person)} />
      {moving.over ? <Toon geometry={moving.over} lineColor={bottom.color} map={painted ? overPicture(person) : bottomPicture(person)} /> : null}
      <group position={[0, moving.hipY, 0]} rotation={[lean, twist, sway, "YXZ"]}>
        {plain(still.skin, skin)}
        {still.cloth ? <Toon geometry={still.cloth} lineColor={top.color} map={topPicture(person)} /> : null}
        {plain(still.trim, top.trim ?? top.color)}
        {plain(still.hanging, bottom.color)}
        {still.drape ? <Toon geometry={still.drape} lineColor={bottom.color} map={drapePicture(person)} /> : null}
        {plain(still.towel, person.towel ?? "#ffffff")}
        {moving.arms.map((arm, i) => (
          <group key={i}>
            {plain(arm.skin, skin)}
            {plain(arm.sleeve, top.color)}
            {plain(arm.bangles, "#f3bd34")}
          </group>
        ))}
        {holding === "horn" && action === "carryHorn" ? (
          <group position={heldHornAt(body)}>{TOON_HELD.horn}</group>
        ) : holding && BOTH_HANDS.includes(action) ? (
          <group position={[0, body.shoulder[1] * 0.5 + 0.03, body.rings[2][2] + body.rings[2][3] + 0.17]}>{TOON_HELD[holding]}</group>
        ) : holding && UPRIGHT.includes(holding) ? (
          <group position={new Vector3(0, 0.07, 0.04).applyMatrix4(moving.arms[0].grip)} scale={1.25}>{TOON_HELD[holding]}</group>
        ) : holding ? (
          <group matrix={moving.arms[0].grip} matrixAutoUpdate={false}>
            <group position={[0, 0.075, 0.045]}>{TOON_HELD[holding]}</group>
          </group>
        ) : null}
        {plain(still.gold, "#f7c53a")}
        <group position={bigHead ? [0, body.head.y - body.head.h * 0.88, 0.008] : [0, 0, 0]} rotation={[...(bigHead?.tilt ?? ([0, 0, 0] as V3)), "YXZ"]}>
        <group position={bigHead ? [0, body.head.h * 0.88 * bigHead.size[1], 0] : [0, body.head.y, 0.008]} rotation={[...(pose.head ?? [0, 0, 0]), "YXZ"]} scale={bigHead?.size ?? headSize}>
          <Toon geometry={still.head} map={facePicture(beard && beard.long > 0.12 ? { ...face, mustache: true } : face, beard?.color === "white" ? "#e9e2d6" : hair, feeling ? { ...mood, look: undefined, ...withBlink({ ...mood, ...feeling, ...(horned ? { mouth: "oh", happyEyes: false } : {}) }, now, who) } : mood, painted)} lineColor={skin} />
          {painted ? plain(still.nose, skin) : null}
          {plain(still.ears, skin)}
          {plain(still.hair, hair)}
          {plain(still.glasses, person.glasses ?? "#2a1d1f")}
          {horned ? <Horn head={body.head} {...horn} loud={talk} now={now} /> : null}
          {onHead ? <group position={[0, body.head.h * 1.05, -0.01]}>{onHead}</group> : null}
        </group>
        </group>
      </group>
      {finger && aimed && finger.long > 0 ? (
        <HandFinger body={body} pose={pose} hipY={moving.hipY} grip={moving.arms[aimed.side === "left" ? 1 : 0].grip} side={aimed.side} to={finger.to} long={finger.long} thick={finger.thick} skin={skin} />
      ) : null}
      {beard && beard.long > 0.01 ? <Beard {...beard} body={body} pose={pose} hipY={moving.hipY} t={now} /> : null}
    </group>
    </GrainContext.Provider>
  );
};
