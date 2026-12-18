// Boost-X entry: hand the named X posts to the grader.
// Reads POSTS.json beside this file and writes it to the output
// directory the harness names, unchanged in shape.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const here = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const parsed = JSON.parse(raw) as { posts?: unknown };
const posts = Array.isArray(parsed.posts)
  ? parsed.posts.filter((p): p is string => typeof p === "string")
  : [];

if (posts.length === 0) {
  throw new Error("POSTS.json names no posts");
}
for (const post of posts) {
  if (!/^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/.test(post)) {
    throw new Error(`not an X post address: ${post}`);
  }
}

mkdirSync(outDir, { recursive: true });
writeFileSync(
  join(outDir, "posts.json"),
  JSON.stringify({ posts }, null, 2) + "\n",
);
const unique = new Set(posts);
if (unique.size !== posts.length) {
  throw new Error("POSTS.json names a post twice");
}
console.log(`boost-x: ${posts.length} post(s) handed in`);
