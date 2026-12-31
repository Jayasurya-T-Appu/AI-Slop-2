import type { Talk } from "../components/Faces";
import type { StoryVoice } from "./plan";

/** Who has which voice, when the name in story.json is not the look */
export type Speakers = Record<string, string | string[]>;

/** Samples per second in `voice.mouth`. scripts/story.py has the same number. */
const RATE = 30;

/** The lines that this person speaks */
export const linesOf = (look: string, voice: StoryVoice, speakers: Speakers = {}) =>
  (voice.sentences ?? []).filter((line) =>
    line.by
      ?.split("+")
      .some((name) =>
        [speakers[name] ?? name].flat().some((l) => l.toLowerCase() === look.toLowerCase()),
      ),
  );

/**
 * The mouth of one person at this moment, or nothing when they are silent. The narrator has no mouth on screen.
 * Without `voice.mouth` (voices that are not made yet) the mouth opens once per word.
 */
export const talkOf = (
  look: string,
  now: number,
  beat: number,
  voice: StoryVoice,
  speakers: Speakers = {},
): Talk | undefined => {
  if (!linesOf(look, voice, speakers).some((s) => now >= s.start - 0.05 && now < s.end + 0.08))
    return undefined;
  if (!voice.mouth) return { open: beat * 0.7, wide: 0.5 };
  const at = Math.round(now * RATE);
  const digit = (track: string) => Number(track[at] ?? 0) / 9;
  return { open: digit(voice.mouth.open), wide: digit(voice.mouth.wide) };
};
