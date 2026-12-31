"""Paints a cover with FLUX.2 klein from a picture of our own 3D scene. Started by make-video.mjs with the Python in sound/local.json:

python cover_art.py SCENE.png PAINTED.png SEED < text
python cover_art.py --place PLACE.png SEED [SEED ...] < text    paints a place without people, one picture for each seed
python cover_art.py --places PLACES.json FOLDER SEED [SEED ...]    many places in one go: {"name": {"look": "outside" | "inside" | "free", "text": "..."}}

ComfyUI runs only for this one picture, without its web page, and is stopped afterwards, so the graphics card is free again."""
import json, shutil, socket, subprocess, sys, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WIDTH, HEIGHT, STEPS = 1088, 1920, 6
# The Python that setup makes does not look for programs beside main.py by itself
START = "import runpy, sys; home = sys.argv.pop(1); sys.path.insert(0, home); sys.argv[0] = home + '/main.py'; runpy.run_path(sys.argv[0], run_name='__main__')"
FILES = {"UNETLoader": "flux-2-klein-4b-fp8.safetensors", "CLIPLoader": "qwen_3_4b_fp4_flux2.safetensors", "VAELoader": "flux2-vae.safetensors"}
KEEP = (
    "Repaint image 1 as a finished movie poster. Keep the same blocky toy characters: the same cube heads, faces, eyes, "
    "hair, hats, clothes and colors, in the same places and sizes. "
)
STYLE = (
    " Glossy 3D animated cartoon render, rounded edges, soft rim light, dramatic light, saturated colors, crisp details. "
    "The top third of the picture is calm: the sky, wall or ceiling behind the people simply continues up to the edge, a little darker, with nothing important in it. No text, no letters, no signs, no logos."
)

# Cartoon people with ink lines stand in front of it, so the place itself has none
PLACE = (
    "Background painting for a hand-drawn 2D animated film, without any people or animals. {} "
    "Soft gouache brushwork, no black outlines, warm morning sunlight, palm leaf shadows with spots of sun on the ground, "
    "far trees paler and bluish in the haze. Eye-level view, vertical picture. The lower third is wide, open, empty ground. "
    "No people, no animals, no text, no signs."
)
# "free" is for the sky, the sea and everything without ground
PLACES = {
    "outside": PLACE,
    "inside": (
        "Background painting for a hand-drawn 2D animated film, a room without any people or animals. {} "
        "Soft gouache and watercolour brushwork, thin soft brown lines, warm light from the window. Eye-level view, vertical picture. "
        "The lower third is wide, open, empty floor. No people, no animals, no text, no signs."
    ),
    "free": (
        "Background painting for a hand-drawn 2D animated film, without any people or animals. {} "
        "Soft gouache and watercolour brushwork, no black outlines, rich colors. Vertical picture. No people, no animals, no text, no signs."
    ),
}
PLACE_SIZE = (1216, 2048)


def graph(scene, text, seed):
    nodes = {
        "model": ("UNETLoader", {"unet_name": FILES["UNETLoader"], "weight_dtype": "default"}),
        "clip": ("CLIPLoader", {"clip_name": FILES["CLIPLoader"], "type": "flux2", "device": "default"}),
        "vae": ("VAELoader", {"vae_name": FILES["VAELoader"]}),
        "text": ("CLIPTextEncode", {"clip": ["clip", 0], "text": KEEP + text + STYLE}),
        "empty": ("ConditioningZeroOut", {"conditioning": ["text", 0]}),
        "scene": ("LoadImage", {"image": scene}),
        "small": ("ImageScaleToTotalPixels", {"image": ["scene", 0], "upscale_method": "lanczos", "megapixels": 1.0, "resolution_steps": 16}),
        "seen": ("VAEEncode", {"pixels": ["small", 0], "vae": ["vae", 0]}),
        "yes": ("ReferenceLatent", {"conditioning": ["text", 0], "latent": ["seen", 0]}),
        "no": ("ReferenceLatent", {"conditioning": ["empty", 0], "latent": ["seen", 0]}),
        "paper": ("EmptyFlux2LatentImage", {"width": WIDTH, "height": HEIGHT, "batch_size": 1}),
        "steps": ("Flux2Scheduler", {"steps": STEPS, "width": WIDTH, "height": HEIGHT}),
        "sampler": ("KSamplerSelect", {"sampler_name": "euler"}),
        "noise": ("RandomNoise", {"noise_seed": seed}),
        "guide": ("CFGGuider", {"model": ["model", 0], "positive": ["yes", 0], "negative": ["no", 0], "cfg": 1.0}),
        "paint": ("SamplerCustomAdvanced", {"noise": ["noise", 0], "guider": ["guide", 0], "sampler": ["sampler", 0], "sigmas": ["steps", 0], "latent_image": ["paper", 0]}),
        "picture": ("VAEDecode", {"samples": ["paint", 0], "vae": ["vae", 0]}),
        "save": ("SaveImage", {"images": ["picture", 0], "filename_prefix": "cover"}),
    }
    if scene is None:
        for name in ("scene", "small", "seen", "yes", "no"):
            del nodes[name]
        nodes["text"][1]["text"] = text
        nodes["guide"][1].update(positive=["text", 0], negative=["empty", 0])
        for name in ("paper", "steps"):
            nodes[name][1].update(width=PLACE_SIZE[0], height=PLACE_SIZE[1])
    return {name: {"class_type": kind, "inputs": inputs} for name, (kind, inputs) in nodes.items()}


def main():
    test = sys.argv[1] == "--test"
    many = sys.argv[1] == "--places"
    place = sys.argv[1] == "--place"
    here = json.loads((ROOT / "sound/local.json").read_text(encoding="utf-8-sig"))
    if not here.get("comfy") or not here.get("image"):
        raise SystemExit("The image model is not set up on this PC. Run setup again.")
    base = ROOT / "out/comfy"
    shutil.rmtree(base, ignore_errors=True)
    for name in ("input", "output", "temp", "user", "custom_nodes", "models", "page"):
        (base / name).mkdir(parents=True)
    if many:
        folder = Path(sys.argv[3])
        wanted = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
        jobs = [(None, int(seed), folder / f"{name}-{seed}.png", PLACES[p["look"]].format(p["text"])) for name, p in wanted.items() for seed in sys.argv[4:]]
    elif place:
        painted, seeds = Path(sys.argv[2]), [int(seed) for seed in sys.argv[3:]]
        text = sys.stdin.buffer.read().decode("utf-8").strip()
        jobs = [(None, seed, painted if len(seeds) == 1 else painted.with_stem(f"{painted.stem}-{seed}"), PLACE.format(text)) for seed in seeds]
    elif not test:
        scene, painted, seed = Path(sys.argv[1]), Path(sys.argv[2]), int(sys.argv[3])
        text = sys.stdin.buffer.read().decode("utf-8").strip()
        shutil.copyfile(scene, base / "input/scene.png")
        jobs = [("scene.png", seed, painted, text)]
    # JSON is also valid YAML
    places = {"covers": {"base_path": here["image"], "diffusion_models": ".", "text_encoders": ".", "vae": "."}}
    (base / "models.yaml").write_text(json.dumps(places), encoding="utf-8")
    with socket.socket() as free:
        free.bind(("127.0.0.1", 0))
        port = free.getsockname()[1]
    url = f"http://127.0.0.1:{port}"

    def call(path, data=None):
        request = urllib.request.Request(url + path, json.dumps(data).encode() if data else None, {"Content-Type": "application/json"})
        return json.loads(urllib.request.urlopen(request, timeout=30).read())

    command = [
        sys.executable, "-I", "-X", "utf8", "-c", START, here["comfy"], "--listen", "127.0.0.1", "--port", str(port),
        "--base-directory", str(base), "--extra-model-paths-config", str(base / "models.yaml"), "--front-end-root", str(base / "page"),
        "--database-url", "sqlite:///:memory:", "--disable-all-custom-nodes", "--disable-partner-nodes", "--disable-metadata", "--offline",
        "--disable-comfy-compiler",  # with it, ComfyUI 0.50 stops without a message at the second step on an RTX 3060
    ]
    log = open(base / "log.txt", "w", encoding="utf-8")
    server = subprocess.Popen(command, stdout=log, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL, cwd=here["comfy"])

    def fail(why):
        log.flush()
        end = (base / "log.txt").read_text(encoding="utf-8", errors="replace").strip()[-1500:]
        raise SystemExit(f"{end}\n{why}")

    try:
        limit = time.time() + 240
        while True:
            try:
                call("/system_stats")
                break
            except OSError:
                if server.poll() is not None:
                    fail("The image program stopped at the start.")
                if time.time() > limit:
                    fail("The image program did not start in 4 minutes.")
                time.sleep(1)
        if test:
            for node, name in FILES.items():
                if name not in json.dumps(call(f"/object_info/{node}")):
                    fail(f"The image program does not find {name}.")
            print("  Image program works and finds its models")
            return
        print("painting", flush=True)
        for scene, seed, painted, text in jobs:
            job = call("/prompt", {"prompt": graph(scene, text, seed)})["prompt_id"]
            limit = time.time() + 900
            done = {}
            while job not in done:
                try:
                    done = call(f"/history/{job}")
                except OSError:
                    time.sleep(2)
                if server.poll() is not None or time.time() > limit:
                    fail(f"The image program stopped while painting (code {server.poll()}).")
                time.sleep(1)
            pictures = [p for output in done[job]["outputs"].values() for p in output.get("images", [])]
            if not pictures:
                fail("The image program made no picture.")
            shutil.copyfile(base / "output" / pictures[0]["filename"], painted)
        print("done", flush=True)
    finally:
        server.terminate()
        try:
            server.wait(20)
        except subprocess.TimeoutExpired:
            server.kill()
        log.close()


main()
