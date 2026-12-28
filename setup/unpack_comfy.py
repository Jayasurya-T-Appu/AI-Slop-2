"""Unpacks the image program ComfyUI and checks that it is exactly the version we tested.
GitHub may pack the same files differently one day, so the files are checked and not the zip: python unpack_comfy.py ZIP FOLDER"""
import hashlib, shutil, sys, zipfile
from pathlib import Path

GOOD = "48bb931e2e2c749f21b2341a91f9976d3fbbfd7a5642197fd6b2a84c8e41e25f"
source, target = Path(sys.argv[1]), Path(sys.argv[2])
total, files = hashlib.sha256(), {}
with zipfile.ZipFile(source) as pack:
    for item in pack.infolist():
        name = item.filename.partition("/")[2]
        if name and not item.is_dir():
            files[name] = pack.read(item)
for name in sorted(files):
    if ".." in name.split("/") or ":" in name or name.startswith("/"):
        raise SystemExit(f"Strange file name: {name}")
    total.update(f"{name}\0{hashlib.sha256(files[name]).hexdigest()}\n".encode())
if total.hexdigest() != GOOD:
    raise SystemExit(f"The image program is not the version we tested ({total.hexdigest()}). Run setup again, or send a picture of this window.")
part = target.with_name(target.name + "-part")
shutil.rmtree(part, ignore_errors=True)
for name, data in files.items():
    (part / name).parent.mkdir(parents=True, exist_ok=True)
    (part / name).write_bytes(data)
if target.exists():
    shutil.rmtree(target)
part.rename(target)
print(f"  {len(files)} files, all correct")
