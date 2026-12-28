"""Feelings written in the script, as in ElevenLabs: "[scared] Who is there? [sighs] Only the cat."
The tags become the ones Higgs TTS 3 knows, and never appear in the captions."""
import re

# One feeling or manner counts for the whole line
WHOLE = {
    "emotion:fear": "scared afraid nervous terrified fear worried panicked",
    "emotion:anger": "angry furious mad annoyed anger",
    "emotion:sadness": "sad sorrowful heartbroken sadness",
    "emotion:elation": "happy joyful overjoyed elation",
    "emotion:enthusiasm": "excited enthusiastic energetic enthusiasm",
    "emotion:amusement": "amused funny cheeky playful mischievous joking amusement",
    "emotion:surprise": "surprised shocked amazed surprise",
    "emotion:confusion": "confused curious puzzled confusion",
    "emotion:contentment": "calm relaxed content neutral contentment",
    "emotion:determination": "serious determined confident brave determination",
    "emotion:affection": "loving warm kind gentle affection",
    "emotion:relief": "relieved relief", "emotion:disgust": "disgusted disgust", "emotion:shame": "ashamed embarrassed shy shame",
    "emotion:pride": "proud pride", "emotion:awe": "impressed awe", "emotion:longing": "longing", "emotion:helplessness": "helpless hopeless helplessness",
    "emotion:bitterness": "bitter sarcastic bitterness", "emotion:contemplation": "thoughtful thinking contemplation",
    "style:whispering": "whispers whispering whisper", "style:shouting": "shouts shouting shout yells yelling", "style:singing": "sings singing sing",
    "prosody:pitch_low": "deep low", "prosody:pitch_high": "squeaky high",
    "prosody:speed_slow": "slow slowly", "prosody:speed_fast": "fast quickly", "prosody:speed_very_slow": "very_slow", "prosody:speed_very_fast": "very_fast",
    "prosody:expressive_high": "expressive dramatic", "prosody:expressive_low": "flat monotone deadpan bored",
}
# These happen at their place in the line. The model needs the sound as a word right after the tag: (Malayalam, other languages)
HERE = {
    "sfx:laughter": ("laughs laughing laugh laughter giggles chuckles", "ഹഹഹ!", "Hahaha!"),
    "sfx:sigh": ("sighs sighing sigh", "ഹാ...", "Haah..."),
    "sfx:crying": ("cries crying cry sobs sobbing", "ങീ... ങീ...", "Huhu..."),
    "sfx:screaming": ("screams screaming scream", "ആആആ!", "Aaah!"),
    "sfx:cough": ("coughs coughing cough", "ഖോ ഖോ.", "Ahem."),
    "sfx:sneeze": ("sneezes sneezing sneeze", "ഹാച്ഛീ!", "Achoo!"),
    "sfx:sniff": ("sniffs sniffing sniff gasps", "സ്സ്...", "Sff..."),
    "sfx:humming": ("hums humming hum", "ഉം ഉം...", "Hmm hmm..."),
    "sfx:burping": ("burps burp burping", "ഏഏവ്.", "Burp."),
}
PAUSES = {"prosody:pause": "pause", "prosody:long_pause": "long_pause"}
MEANS = {w: tag for table in (WHOLE, PAUSES) for tag, words in table.items() for w in words.split()} | {w: tag for tag, (words, *_) in HERE.items() for w in words.split()}
QUIET = {"emotion:sadness", "emotion:shame", "emotion:helplessness", "emotion:longing", "emotion:contentment", "emotion:contemplation"}


def apply(story):
    """Changes the lines of a loaded story in place. The story.json file keeps the tags as they were written."""
    bad = []
    for n, line in enumerate(story.get("lines", []), 1):
        source = line.get("say") or line.get("text", "")
        tags = [t.strip().lower().replace(" ", "_").replace("-", "_") for t in re.findall(r"\[([^\]]+)\]", source)]
        clean = lambda text: re.sub(r"\s+([.,!?…])", r"\1", " ".join(re.sub(r"\[[^\]]+\]", " ", text).split()))
        line["text"] = clean(line.get("text", ""))
        if not tags: continue
        unknown = [t for t in tags if t not in MEANS]
        if unknown: bad.append(f"line {n}: unknown feeling {', '.join(f'[{t}]' for t in unknown)}"); continue
        old = line.get("tone") or []; tone = [old] if isinstance(old, str) else list(old)
        for t in tags:
            if t in MEANS and MEANS[t] not in HERE and MEANS[t] not in PAUSES and MEANS[t] not in tone: tone.append(MEANS[t])
        feelings = [t for t in tone if t.startswith("emotion:")]
        if len(feelings) > 1: bad.append(f"line {n}: two feelings ({', '.join(f[8:] for f in feelings)}). The voice gives a whole line one feeling, so make two lines of it"); continue
        if feelings and feelings[0] not in QUIET and "style:whispering" not in tone and not any("expressive" in t for t in tone): tone.append("prosody:expressive_high")
        malayalam = story.get("language", "ml") == "ml"

        def put(match):
            tag = MEANS[match[1].strip().lower().replace(" ", "_").replace("-", "_")]
            if tag in PAUSES: return f" <|{tag}|> "
            return f" <|{tag}|>{HERE[tag][1 if malayalam else 2]} " if tag in HERE else " "
        line["tone"], line["say"] = tone, " ".join(re.sub(r"\[([^\]]+)\]", put, source).split())
        if not line["text"]: bad.append(f"line {n}: only tags. A line needs at least one word for the caption")
    if bad: raise SystemExit("Fix story.json first:\n  " + "\n  ".join(bad) + (f"\nKnown: {' '.join(sorted(MEANS))}" if any("unknown" in b for b in bad) else ""))


if __name__ == "__main__":
    s = {"language": "ml", "lines": [{"text": "[scared] [whispers] ആരാ... [pause] അവിടെ?"}, {"text": "[laughs] എടാ, നമ്മൾ ജയിച്ചു!", "tone": "emotion:elation"}, {"text": "ശരി."}]}
    apply(s); a, b, c = s["lines"]
    assert a == {"text": "ആരാ... അവിടെ?", "tone": ["emotion:fear", "style:whispering"], "say": "ആരാ... <|prosody:pause|> അവിടെ?"}, a
    assert b["text"] == "എടാ, നമ്മൾ ജയിച്ചു!" and b["say"].startswith("<|sfx:laughter|>ഹഹഹ!") and b["tone"] == ["emotion:elation", "prosody:expressive_high"], b
    assert c == {"text": "ശരി."}
    for wrong in ("[scared] [angry] x", "[flying] x", "[laughs]"):
        try: apply({"lines": [{"text": wrong}]})
        except SystemExit as e: print(str(e).splitlines()[1].strip())
        else: raise AssertionError(wrong)
    print("OK,", len(MEANS), "words for feelings")
