// Makes the finished videos: voices and sound, then the cover, then the pictures. Started by "MAKE VIDEO.bat" in a story, so it speaks plain English to whoever clicked it.
//   node scripts/make-video.mjs            asks which story
//   node scripts/make-video.mjs <name>     makes this one
//   node scripts/make-video.mjs --new      makes every story that is not done yet
//   node scripts/make-video.mjs --list     prints all stories as JSON, for the window of scripts/bulk.ps1
//   node scripts/make-video.mjs <name> --app    makes this one and prints progress that the window can read
//   node scripts/make-video.mjs <name> --cover [--seed 8] [--keep]    only the cover, for the writer
// Everything it makes goes into the folder of the story: <name>.mp4 and cover.jpg, and its notes into sound/.
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { syncStories } from "./sync-stories.mjs";

process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const REMOTION = "node_modules/@remotion/cli/remotion-cli.js";
/** The Python that setup makes ignores settings from outside. This makes every Python behave like that one. */
const STRICT = ["-I", "-u", "-X", "utf8"];
/** The window of scripts/bulk.ps1 reads lines that start with @step, @bar and @warn. */
const APP = process.argv.includes("--app");
const LIST = process.argv.includes("--list");
const stop = (text) => {
  console.log(`\n${text}`);
  process.exit(1);
};
const json = (path) => JSON.parse(readFileSync(path, "utf8"));

if (!existsSync(REMOTION)) stop('Double-click "1 - SETUP (once)" first.');
if (!LIST) syncStories();

const markOf = (paths) => {
  const hash = createHash("sha256");
  for (const path of paths) hash.update(readFileSync(path));
  return hash.digest("hex");
};

/** Stories that were made on another PC and are not in git. The window shows them as done. */
const ELSEWHERE = "stories/made-elsewhere.json";

/** The English version of stories/<name> is the folder stories/<name>-en, with its own video, cover and post texts. */
const languageOf = (name) => (name.endsWith("-en") ? "en" : "ml");
const storyOf = (name) => name.replace(/-en$/, "");

/** What someone said about a story by hand: "done", "not done" or nothing. Not in git, so a pull never changes it. */
const markedBy = (folder) => {
  const file = `${folder}/sound/marked.txt`;
  return existsSync(file) ? readFileSync(file, "utf8").trim() : "";
};

const stories = readdirSync("stories")
  .filter((name) => existsSync(`stories/${name}/shots.json`))
  .map((name) => {
    const folder = `stories/${name}`;
    const plan = json(`${folder}/shots.json`);
    const changed = statSync(`${folder}/shots.json`).mtimeMs;
    // "made/..." means that this PC makes the voices from story.json. Otherwise the recording is already here.
    const source = plan.voice.startsWith("made/") ? folder : null;
    const info = `public/voice/${plan.voice}.json`;
    const parts = [`${folder}/shots.json`];
    if (source) {
      parts.push(`${folder}/story.json`);
      for (const inside of ["sounds", "voice"])
        if (existsSync(`${folder}/${inside}`))
          parts.push(
            ...readdirSync(`${folder}/${inside}`)
              .sort()
              .map((f) => `${folder}/${inside}/${f}`),
          );
    } else parts.push(info, ...(existsSync(info) ? [`public/voice/${json(info).file}`] : []));
    const cover = existsSync(`${folder}/cover.json`) ? `${folder}/cover.json` : null;
    const finished = plan.finished === true;
    const missing = parts.find((path) => !existsSync(path));
    const video = `${folder}/${name}.mp4`;
    const marked = markedBy(folder);
    // Done stays done, also when a pull changes the story afterwards: "edited" only tells about it
    const ready = marked ? marked === "done" : existsSync(video);
    if (missing) return { name, missing, changed, finished, video, marked, ready };
    const mark = markOf([...parts, ...(cover ? [cover] : [])]);
    const done = `${folder}/sound/done.txt`;
    const edited = existsSync(video) && existsSync(done) && readFileSync(done, "utf8") !== mark;
    return {
      name,
      folder,
      source,
      info,
      cover,
      mark,
      done,
      video,
      changed,
      finished,
      ready,
      marked,
      edited,
    };
  })
  .sort((a, b) => (b.changed ?? 0) - (a.changed ?? 0) || a.name.localeCompare(b.name));
if (LIST) {
  // When each story came into git, newest first. A file date would be the moment of the pull.
  const added = new Map();
  const args =
    "-c core.quotepath=off log --no-renames --diff-filter=A --format=@%ct --name-only -- stories";
  let time = 0;
  for (const line of (spawnSync("git", args.split(" "), { encoding: "utf8" }).stdout ?? "").split(
    "\n",
  ))
    if (line.startsWith("@")) time = Number(line.slice(1));
    else {
      const name = line.match(/^stories\/(.+)\/shots\.json$/)?.[1];
      if (name && !added.has(name)) added.set(name, time);
    }
  const rows = stories.map(
    ({ name, cover, missing, ready, finished, video, marked, edited, changed }) => ({
      name,
      title: cover ? json(cover).title.join(" ") : "",
      missing: missing ?? "",
      made: existsSync(video) ? statSync(video).mtime.toISOString() : "",
      added: Math.round(added.get(name) ?? changed / 1000),
      marked: marked === "done",
      edited: edited === true,
      story: storyOf(name),
      language: languageOf(name),
      state: finished ? "finished" : ready ? "ready" : missing ? "missing" : "new",
    }),
  );
  for (const { name, title, added: when } of existsSync(ELSEWHERE) ? json(ELSEWHERE) : [])
    if (!stories.some((story) => story.name === name))
      rows.push({
        name,
        title,
        story: storyOf(name),
        language: languageOf(name),
        missing: "the story",
        made: "",
        added: when,
        marked: true,
        edited: false,
        elsewhere: true,
        state: "ready",
      });
  console.log(JSON.stringify(rows));
  process.exit(0);
}
if (!stories.length)
  stop('There is no story yet. In GitHub Desktop press "Fetch origin", then "Pull".');

const choose = async () => {
  console.log("Which story?\n");
  stories.forEach(({ name, missing, ready, finished }, i) => {
    const state = finished
      ? "finished earlier"
      : missing
        ? `cannot be made, ${missing} is missing`
        : ready
          ? "done"
          : "NEW";
    console.log(`  ${i + 1}. ${name.padEnd(30)} ${state}`);
  });
  const ask = createInterface({ input: process.stdin, output: process.stdout });
  const question = "\nType the number and press Enter. Only Enter makes everything that is NEW: ";
  const closed = new Promise((resolve) => ask.once("close", () => resolve("")));
  const answer = (await Promise.race([ask.question(question), closed])).trim();
  ask.close();
  if (!answer) return stories.filter((s) => !s.missing && !s.ready && !s.finished);
  const story = stories[Number(answer) - 1];
  if (!story) stop("That number is not in the list.");
  return [story];
};

const short = (error) =>
  String(error.message ?? error)
    .split("\n")
    .slice(0, 12)
    .join("\n");

const freeMemory = () => {
  const args = ["--query-gpu=memory.free", "--format=csv,noheader,nounits"];
  return Number.parseInt(spawnSync("nvidia-smi", args, { encoding: "utf8" }).stdout ?? "", 10);
};

/** One browser tab too many fills the graphics card, and then a render is ten times slower. */
const tabs = () => {
  const free = freeMemory();
  if (!Number.isFinite(free)) return 2;
  if (free < 2300)
    console.log(
      "The graphics card is nearly full. Close games and other heavy programs, or this will be slow.",
    );
  return Math.max(1, Math.min(5, Math.floor((free - 400) / 1900)));
};

const clock = (seconds) =>
  seconds < 60 ? "less than a minute left" : `about ${Math.round(seconds / 60)} min left`;

/** One line that fills up. The percent is also in the window title, so it can be seen on the taskbar. */
const bar = (share, note) => {
  const percent = Math.floor(Math.min(1, share) * 100);
  if (APP) {
    const news = `@bar ${percent} ${note}`;
    if (news !== bar.last) console.log((bar.last = news));
    return;
  }
  const full = Math.round(Math.min(1, share) * 30);
  const line = `  [${"█".repeat(full)}${"░".repeat(30 - full)}] ${String(percent).padStart(3)}%  ${note}`;
  if (process.stdout.isTTY)
    process.stdout.write(`\r${line.padEnd(78).slice(0, 78)}\x1b]0;${percent}% - Make video\x07`);
  else if (percent % 10 === 0 && line !== bar.last) console.log((bar.last = line));
};

/** Makes the voices, music and effects. Lines that are already spoken are kept, so a second run is quick. */
const makeSound = async ({ name, source }) => {
  if (!existsSync("sound/local.json"))
    stop('The voice is not set up on this PC. Double-click "1 - SETUP (once)" first.');
  const free = freeMemory();
  if (free < 9500)
    console.log(
      `  Only ${Math.round(free / 100) / 10} GB of graphics memory is free. Close games, browsers and other programs if this stops.`,
    );
  const total = json(`${source}/story.json`).lines.length;
  const { python } = json("sound/local.json");
  const from = Date.now();
  let log = "";
  let made = 0;
  bar(0, "loading the voice, about a minute");
  const code = await new Promise((resolve) => {
    const program = spawn(python, [...STRICT, "scripts/story.py", "sound", name]);
    const read = (text) => {
      log += text;
      const count = new Set(log.match(/^ {2}line \d+:/gm)).size;
      if (count === made) return;
      made = count;
      const left = ((Date.now() - from) / 1000 / made) * (total - made);
      bar(
        (made / total) * 0.95,
        `${made} of ${total} lines  ${made < total ? clock(left) : "mixing the sound"}`,
      );
    };
    program.stdout.setEncoding("utf8").on("data", read);
    program.stderr.setEncoding("utf8").on("data", read);
    program.on("error", (error) => {
      log += error.message;
      resolve(1);
    });
    program.on("close", resolve);
  });
  mkdirSync(`${source}/sound`, { recursive: true });
  writeFileSync(`${source}/sound/log.txt`, log);
  if (code)
    stop(
      `${log.trim().split("\n").slice(-6).join("\n")}\n\nNO SOUND: ${name}. Send a picture of this window.`,
    );
  bar(1, `${total} of ${total} lines  done`);
  console.log();
  const check = log.match(/^Check: (.*)$/m)?.[1];
  if (check && check !== "nothing found")
    console.log(`${APP ? "@warn" : " "} Listen to this when it is ready: ${check}`);
};

let site;
/** What every drawing needs. The look must match remotion.config.ts, which only the command line reads. */
const drawing = async (inputProps) => {
  const { bundle } = await import("@remotion/bundler");
  const { ensureBrowser } = await import("@remotion/renderer");
  await ensureBrowser({ logLevel: "error" });
  if (!site) {
    console.log("Getting the drawing program ready");
    site = await bundle({
      entryPoint: join(process.cwd(), "src/index.ts"),
      onProgress: (percent) => bar(percent / 100, ""),
    });
    bar(1, "");
    console.log();
  }
  return {
    serveUrl: site,
    inputProps,
    chromiumOptions: { gl: "angle" },
    timeoutInMilliseconds: 180000,
    logLevel: "error",
  };
};

const drawCover = async (output, inputProps, imageFormat) => {
  const { renderStill, selectComposition } = await import("@remotion/renderer");
  const shared = await drawing(inputProps);
  const composition = await selectComposition({ ...shared, id: "Cover" });
  const quality = imageFormat === "jpeg" ? { jpegQuality: 93 } : {};
  await renderStill({ ...shared, composition, output, imageFormat, ...quality, overwrite: true });
};

const addTitle = async (art, { name, folder }) => {
  const data = `data:image/png;base64,${readFileSync(art).toString("base64")}`;
  await drawCover(`${folder}/cover.jpg`, { name, art: data }, "jpeg");
  bar(1, "done");
  console.log();
};

/** Our own 3D scene, painted by the image model, with the title on top. A cover-art.png in the story is used as it is. */
const makeCover = async ({ name, folder }, { seed, keep } = {}) => {
  const plan = json(`${folder}/cover.json`);
  const scene = `out/cover/${name}-scene.png`;
  const painted = `out/cover/${name}-painted.png`;
  const kept = `${folder}/cover-art.png`;
  mkdirSync("out/cover", { recursive: true });
  let art = kept;
  if (seed !== undefined || !existsSync(kept)) {
    await drawCover(scene, { name }, "png");
    // The cartoon is a finished drawing already: painting it again would change the people
    if (plan.style === "cartoon") {
      await addTitle(scene, { name, folder });
      return true;
    }
    const from = Date.now();
    bar(0.1, "loading the image model, about a minute");
    // Nobody can say how long one picture takes, so the bar slows down before the end
    const timer = setInterval(
      () => bar(0.1 + 0.85 * (1 - Math.exp((from - Date.now()) / 45000)), "painting the cover"),
      1000,
    );
    rmSync(painted, { force: true });
    const { python } = json("sound/local.json");
    const { code, log } = await new Promise((resolve) => {
      let log = "";
      const args = [
        ...STRICT,
        "scripts/cover_art.py",
        scene,
        painted,
        String(seed ?? plan.seed ?? 7),
      ];
      const program = spawn(python, args);
      for (const stream of [program.stdout, program.stderr])
        stream.setEncoding("utf8").on("data", (text) => (log += text));
      program.on("error", (error) => resolve({ code: 1, log: error.message }));
      program.on("close", (code) => resolve({ code, log }));
      program.stdin.on("error", () => {});
      program.stdin.end(plan.paint ?? "");
    });
    clearInterval(timer);
    writeFileSync(`out/cover/${name}-log.txt`, log);
    art = painted;
    if (code || !existsSync(painted)) {
      console.log(
        `\n  The image model did not work, so the cover shows the 3D scene instead. Send a picture of this:\n${log.trim().split("\n").slice(-4).join("\n")}`,
      );
      if (APP)
        console.log("@warn The cover shows the plain 3D scene: the image model did not work.");
      art = scene;
    } else if (keep) copyFileSync(painted, kept);
  }
  await addTitle(art, { name, folder });
  return art !== scene;
};

/** Draws one video. */
const render = async (name, output) => {
  const { renderMedia, selectComposition } = await import("@remotion/renderer");
  const shared = await drawing({ name });
  const composition = await selectComposition({ ...shared, id: "Story" });
  const total = composition.durationInFrames;
  console.log("Drawing the video and adding the sound");
  bar(0, "starting, the first pictures take a while");
  let first;
  await renderMedia({
    ...shared,
    composition,
    codec: "h264",
    imageFormat: "jpeg",
    jpegQuality: 95,
    concurrency: tabs(),
    outputLocation: output,
    overwrite: true,
    onProgress: ({ progress, renderedFrames }) => {
      if (!renderedFrames) return;
      first ??= { at: Date.now(), frames: renderedFrames };
      const speed = (renderedFrames - first.frames) / ((Date.now() - first.at) / 1000);
      const left =
        renderedFrames >= total
          ? "finishing"
          : speed > 0 && renderedFrames - first.frames > 20
            ? clock((total - renderedFrames) / speed)
            : "";
      bar(progress, `${renderedFrames} of ${total} pictures  ${left}`);
    },
  });
  bar(1, `${total} of ${total} pictures  done`);
  console.log();
};

const lengthOf = (video) => {
  const args = [
    REMOTION,
    "ffprobe",
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "csv=p=0",
    video,
  ];
  return Number.parseFloat(spawnSync(process.execPath, args, { encoding: "utf8" }).stdout);
};

const wanted = process.argv[2];
if (process.argv.includes("--cover")) {
  const story = stories.find((s) => s.name === wanted);
  const seed = process.argv.indexOf("--seed");
  if (!story?.cover) stop(`stories/${wanted} has no cover.json, or its story is not complete.`);
  const painted = await makeCover(story, {
    seed: seed > 0 ? Number(process.argv[seed + 1]) : undefined,
    keep: process.argv.includes("--keep"),
  });
  console.log(`${story.folder}/cover.jpg`);
  process.exit(painted ? 0 : 1);
}

const list = !wanted
  ? await choose()
  : wanted === "--new"
    ? stories.filter((s) => !s.missing && !s.ready && !s.finished)
    : stories.filter((s) => s.name === wanted);
if (!list.length)
  stop(
    wanted && wanted !== "--new"
      ? `The folder stories\\${wanted} has no finished story in it. In GitHub Desktop press "Pull".`
      : "Nothing is new. All stories are done.",
  );

for (const { name, missing } of list)
  if (missing)
    stop(`${name} cannot be made: ${missing} is missing. In GitHub Desktop press "Pull".`);

console.log("\nLeave this window open. You can use the PC, but no games.");
// All voices first, then all covers: voices, covers and drawing do not fit in the graphics card together
const spoken = list.filter((story) => story.source);
const covered = list.filter((story) => story.cover);
const steps = [spoken.length, covered.length, 1].filter(Boolean).length;
let step = 0;
const heading = (text) => {
  step += 1;
  console.log(
    APP ? `@step ${step} ${steps} ${text}` : `\n=== STEP ${step} of ${steps}: ${text} ===`,
  );
};

if (spoken.length) heading("voices, music and effects");
for (const story of spoken) {
  console.log(`\n${story.name}`);
  await makeSound(story);
}
if (covered.length) heading("the cover");
for (const story of covered) {
  console.log(`\n${story.name}`);
  try {
    await makeCover(story);
  } catch (error) {
    stop(`${short(error)}\n\nNO COVER: ${story.name}. Send a picture of this window.`);
  }
}
heading("the video");

for (const { name, folder, info, cover, mark, done, video } of list) {
  const voice = json(info);
  console.log(`\n${name}, ${Math.round(voice.seconds)} seconds long`);
  mkdirSync(`${folder}/sound`, { recursive: true });
  const part = `${folder}/sound/unfinished.mp4`;
  const from = Date.now();
  try {
    await render(name, part);
  } catch (error) {
    stop(`${short(error)}\n\nNOT MADE: ${name}. Send a picture of this window.`);
  }
  const length = lengthOf(part);
  if (!(Math.abs(length - voice.seconds) < 1.5))
    stop(
      `NOT MADE: ${name} is ${length} seconds long instead of ${voice.seconds}. Send a picture of this window.`,
    );
  try {
    renameSync(part, video);
  } catch {
    stop(`The old ${video} is open in another program. Close it and try again.`);
  }
  writeFileSync(done, mark);
  rmSync(`${folder}/sound/marked.txt`, { force: true });
  console.log(
    `\nREADY in ${Math.max(1, Math.round((Date.now() - from) / 60000))} min. In the folder stories\\${name}:\n  ${name}.mp4   the video`,
  );
  if (cover) console.log("  cover.jpg   the cover");
  const post = `${folder}/post.txt`;
  const text = existsSync(post) ? readFileSync(post, "utf8") : "";
  if (text) console.log("  post.txt    title and description for Instagram and YouTube");
  if (voice.credit && !text.includes(voice.credit))
    console.log(`\nPut this line in every post:\n${voice.credit}`);
}
if (process.platform === "win32" && !APP && !process.env.NO_OPEN)
  spawnSync("explorer.exe", [list.length === 1 ? `stories\\${list[0].name}` : "stories"]);
