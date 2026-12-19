// Boost X entry: validates POSTS.json and copies it to the output folder.
// Four quote posts from @nathanmy5321 boosting @makefunai, each carrying
// the play code makefun-pretzel-syrup-saddle and answering a different make.fun post that the
// same account liked. POSTS.json holds just the four post addresses.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

type PostsFile = { posts: string[] };

const here = import.meta.dirname;
const data = JSON.parse(
  readFileSync(join(here, "POSTS.json"), "utf8"),
) as PostsFile;

if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
  throw new Error("expected between 1 and 4 posts");
}
const seen = new Set<string>();
for (const url of data.posts) {
  if (!/^https:\/\/x\.com\/nathanmy5321\/status\/\d+$/.test(url)) {
    throw new Error(`bad post url: ${url}`);
  }
  if (seen.has(url)) throw new Error(`duplicate post: ${url}`);
  seen.add(url);
}

// Hand the validated list to the grader; no network, deterministic output.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
copyFileSync(join(here, "POSTS.json"), join(outDir, "POSTS.json"));

console.log(`Boost X: ${data.posts.length} quote posts by @nathanmy5321.`);
for (const url of data.posts) console.log(`- ${url}`);
