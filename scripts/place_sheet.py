"""One small picture with all painted places, so that they are judged with one look.

.venv-captions/Scripts/python scripts/place_sheet.py out/places out/places-sheet.jpg [name ...]

Reads <name>-<seed>.png from the folder: one row for each place, one column for each try.
"""
import sys
from collections import defaultdict
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

folder, out, names = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3:]
rows = defaultdict(list)
for f in sorted(folder.glob("*-*.png")):
    name, _, seed = f.stem.rpartition("-")
    if seed.isdigit() and (not names or name in names):
        rows[name].append((int(seed), f))
if missing := [n for n in names if n not in rows]:
    raise SystemExit(f"No pictures in {folder} for: {', '.join(missing)}")
if not rows:
    raise SystemExit(f"No pictures named <name>-<seed>.png in {folder}")

# Two places beside each other keep the sheet wide instead of long
tries = max(len(r) for r in rows.values())
across = 2 if len(rows) > 1 else 1
down = -(-len(rows) // across)
w = min(300, 1500 // (across * tries))
h = round(w * 2048 / 1216)
if down * h > 1500:
    w, h = round(w * 1500 / (down * h)), 1500 // down
sheet = Image.new("RGB", (across * tries * w, down * h), "white")
draw, font = ImageDraw.Draw(sheet), ImageFont.load_default(18)
for k, (name, pictures) in enumerate(rows.items()):
    for c, (seed, f) in enumerate(sorted(pictures)):
        x, y = (k % across * tries + c) * w, k // across * h
        with Image.open(f) as im:
            sheet.paste(im.convert("RGB").resize((w - 4, h - 4)), (x + 2, y + 2))
        draw.rectangle((x + 2, y + 2, x + 8 + draw.textlength(f.stem, font), y + 26), fill="black")
        draw.text((x + 5, y + 3), f.stem, fill="white", font=font)
sheet.save(out, quality=88)
print(f"{out}: {len(rows)} places, {sheet.width} x {sheet.height}, about {sheet.width * sheet.height // 750} tokens to look at")
