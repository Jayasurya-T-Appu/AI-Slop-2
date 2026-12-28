"""Finds when each word is spoken in a voice recording.

Usage: npm run captions -- myvoice.mp3 [language code, such as en or ta]
Reads public/voice/myvoice.mp3 and writes public/voice/myvoice.json, which can be edited by hand.
Everything runs on this computer; the recording is not uploaded.
"""

import json
import sys
from pathlib import Path


def transcribe(source, language=None):
    """Returns ([{text, start, end}], length in seconds, language)."""
    from faster_whisper import WhisperModel

    try:
        model = WhisperModel("small", device="cpu", compute_type="int8", local_files_only=True)
    except Exception:
        sys.exit("The speech model 'small' (Systran/faster-whisper-small) is not on this computer.")
    segments, info = model.transcribe(
        str(source), language=language, word_timestamps=True, condition_on_previous_text=False
    )
    words = [
        {"text": w.word.strip(), "start": round(float(w.start), 3), "end": round(float(w.end), 3)}
        for s in segments
        for w in s.words
    ]
    if not words:
        sys.exit("No speech was found in the recording.")
    return words, round(info.duration, 3), info.language


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    source = Path("public/voice") / sys.argv[1]
    if not source.exists():
        sys.exit(f"Put the recording here first: {source}")
    words, seconds, language = transcribe(source, sys.argv[2] if len(sys.argv) > 2 else None)
    data = {"file": source.name, "seconds": seconds, "words": words}
    source.with_suffix(".json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Language: {language}. {len(words)} words:")
    for w in words:
        print(f"{w['start']:7.2f} - {w['end']:5.2f}  {w['text']}")


if __name__ == "__main__":
    main()
