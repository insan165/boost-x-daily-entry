// Boost X entry: validates POSTS.json and copies it to the output folder.
// Four quote posts from @nathanmy5321 boosting @makefunai, each carrying
// the play code cbvr33hx, each answering a different make.fun post that
// the same account liked.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

type BoostPost = {
  url: string;
  answers: string;
  liked: boolean;
};

type PostsFile = {
  account: string;
  playCode: string;
  posts: BoostPost[];
};

const here = import.meta.dirname;
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as PostsFile;

if (!data.account.startsWith("@")) {
  throw new Error("account must be an @handle");
}
if (!data.playCode) {
  throw new Error("playCode is required");
}
if (data.posts.length < 1 || data.posts.length > 4) {
  throw new Error("expected between 1 and 4 posts");
}

const seenPosts = new Set<string>();
const seenAnswers = new Set<string>();
for (const post of data.posts) {
  if (!/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(post.url)) {
    throw new Error(`bad post url: ${post.url}`);
  }
  if (!/^https:\/\/x\.com\/makefunai\/status\/\d+$/.test(post.answers)) {
    throw new Error(`bad answered url: ${post.answers}`);
  }
  if (post.liked !== true) {
    throw new Error(`answered post must be liked: ${post.answers}`);
  }
  if (seenPosts.has(post.url)) throw new Error(`duplicate post: ${post.url}`);
  if (seenAnswers.has(post.answers)) {
    throw new Error(`duplicate answered post: ${post.answers}`);
  }
  seenPosts.add(post.url);
  seenAnswers.add(post.answers);
}

// Hand the validated list to the grader; no network, deterministic output.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
copyFileSync(join(here, "POSTS.json"), join(outDir, "POSTS.json"));

console.log(
  `Boost X: ${data.posts.length} quote posts by ${data.account}, ` +
    `play code ${data.playCode}, all answered posts liked.`,
);
for (const post of data.posts) {
  console.log(`- ${post.url} -> ${post.answers}`);
}
