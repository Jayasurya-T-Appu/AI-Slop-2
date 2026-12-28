// The drawing program can only read files in "public", so this copies the shots and covers of all stories there.
//   stories/<name>/shots.json -> public/stories/<name>.json
//   stories/<name>/cover.json -> public/stories/<name>.cover.json
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const at = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));

export const syncStories = () => {
  mkdirSync(at("public/stories"), { recursive: true });
  const wanted = new Set();
  for (const name of readdirSync(at("stories")))
    for (const [from, to] of [
      ["shots.json", `${name}.json`],
      ["cover.json", `${name}.cover.json`],
    ])
      if (existsSync(at(`stories/${name}/${from}`))) {
        copyFileSync(at(`stories/${name}/${from}`), at(`public/stories/${to}`));
        wanted.add(to);
      }
  for (const file of readdirSync(at("public/stories")))
    if (file.endsWith(".json") && !wanted.has(file)) rmSync(at(`public/stories/${file}`));
};

if (process.argv[1] === fileURLToPath(import.meta.url)) syncStories();
