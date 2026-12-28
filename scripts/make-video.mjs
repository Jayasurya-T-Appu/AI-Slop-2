// Makes the finished videos: voices and sound first, then the pictures. Started by "2 - MAKE VIDEO.bat", so it speaks plain English to whoever clicked it.
//   node scripts/make-video.mjs            asks which video
//   node scripts/make-video.mjs <name>     makes this one
//   node scripts/make-video.mjs --new      makes every video that is new or changed
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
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

process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const REMOTION = "node_modules/@remotion/cli/remotion-cli.js";
const DONE = "videos/.done.json";
const stop = (text) => {
  console.log(`\n${text}`);
  process.exit(1);
};
const json = (path) => JSON.parse(readFileSync(path, "utf8"));

if (!existsSync(REMOTION)) stop('Double-click "1 - SETUP (once)" first.');
mkdirSync("videos", { recursive: true });
const done = existsSync(DONE) ? json(DONE) : {};

const stories = readdirSync("public/stories")
  .filter((file) => file.endsWith(".json"))
  .map((file) => {
    const name = file.slice(0, -5);
    const plan = json(`public/stories/${file}`);
    const changed = statSync(`public/stories/${file}`).mtimeMs;
    // "made/..." means that this PC makes the voices from sound/stories. Otherwise the recording is already here.
    const source = plan.voice.startsWith("made/") ? `sound/stories/${name}` : null;
    const info = `public/voice/${plan.voice}.json`;
    const parts = [`public/stories/${file}`];
    if (source) {
      parts.push(`${source}/story.json`);
      for (const folder of ["sounds", "voice"])
        if (existsSync(`${source}/${folder}`))
          parts.push(
            ...readdirSync(`${source}/${folder}`)
              .sort()
              .map((f) => `${source}/${folder}/${f}`),
          );
    } else parts.push(info, ...(existsSync(info) ? [`public/voice/${json(info).file}`] : []));
    const missing = parts.find((path) => !existsSync(path));
    if (missing) return { name, missing, changed, finished: plan.finished === true };
    const hash = createHash("sha256");
    for (const path of parts) hash.update(readFileSync(path));
    const mark = hash.digest("hex");
    const video = `videos/${name}.mp4`;
    return {
      name,
      source,
      info,
      mark,
      video,
      changed,
      finished: plan.finished === true,
      ready: existsSync(video) && done[name] === mark,
    };
  })
  .sort((a, b) => (b.changed ?? 0) - (a.changed ?? 0) || a.name.localeCompare(b.name));
if (!stories.length)
  stop('There is no story yet. In GitHub Desktop press "Fetch origin", then "Pull".');

const choose = async () => {
  console.log("Which video?\n");
  stories.forEach(({ name, missing, ready, finished }, i) => {
    const state = finished
      ? "finished earlier"
      : missing
        ? `cannot be made, ${missing} is missing`
        : ready
          ? "already made"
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
    const program = spawn(python, ["-u", "scripts/story.py", "sound", name], {
      env: { ...process.env, PYTHONUTF8: "1", PYTHONUNBUFFERED: "1" },
    });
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
  mkdirSync("videos", { recursive: true });
  writeFileSync(`videos/${name}-sound.txt`, log);
  if (code)
    stop(
      `${log.trim().split("\n").slice(-6).join("\n")}\n\nNO SOUND: ${name}. Send a picture of this window.`,
    );
  bar(1, `${total} of ${total} lines  done`);
  console.log();
  const check = log.match(/^Check: (.*)$/m)?.[1];
  if (check && check !== "nothing found")
    console.log(`  Listen to this when it is ready: ${check}`);
};

let site;
/** Draws one video. The look must match remotion.config.ts, which only the command line reads. */
const render = async (name, output) => {
  const { bundle } = await import("@remotion/bundler");
  const { ensureBrowser, renderMedia, selectComposition } = await import("@remotion/renderer");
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
  const shared = {
    serveUrl: site,
    inputProps: { name },
    chromiumOptions: { gl: "angle" },
    timeoutInMilliseconds: 180000,
    logLevel: "error",
  };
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
const list = !wanted
  ? await choose()
  : wanted === "--new"
    ? stories.filter((s) => !s.missing && !s.ready && !s.finished)
    : stories.filter((s) => s.name === wanted);
if (!list.length)
  stop(
    wanted && wanted !== "--new"
      ? `There is no story called ${wanted}.`
      : "Nothing is new. All videos are already made.",
  );

for (const { name, missing } of list)
  if (missing)
    stop(`${name} cannot be made: ${missing} is missing. In GitHub Desktop press "Pull".`);

console.log("\nLeave this window open. You can use the PC, but no games.");
// All voices first: the voice and the drawing do not fit in the graphics card together
const spoken = list.filter((story) => story.source);
if (spoken.length) console.log("\n=== STEP 1 of 2: voices, music and effects ===");
for (const story of spoken) {
  console.log(`\n${story.name}`);
  await makeSound(story);
}
console.log(spoken.length ? "\n=== STEP 2 of 2: the pictures ===" : "");

for (const { name, info, mark, video } of list) {
  const voice = json(info);
  console.log(`\n${name}, ${Math.round(voice.seconds)} seconds long`);
  const part = `videos/.${name}-part.mp4`;
  const from = Date.now();
  try {
    await render(name, part);
  } catch (error) {
    stop(
      `${String(error.message ?? error)
        .split("\n")
        .slice(0, 12)
        .join("\n")}\n\nNOT MADE: ${name}. Send a picture of this window.`,
    );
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
  done[name] = mark;
  writeFileSync(DONE, JSON.stringify(done, null, 1));
  if (voice.credit) {
    writeFileSync(join("videos", `${name}-post.txt`), `${voice.credit}\r\n`);
    console.log(
      `\nPut this line in every post (also saved in videos\\${name}-post.txt):\n${voice.credit}`,
    );
  }
  console.log(
    `\nREADY: ${video}, made in ${Math.max(1, Math.round((Date.now() - from) / 60000))} min`,
  );
}
if (process.platform === "win32" && !process.env.NO_OPEN)
  spawnSync("explorer.exe", [list.length === 1 ? `videos\\${list[0].name}.mp4` : "videos"]);
