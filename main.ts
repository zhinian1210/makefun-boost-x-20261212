// Boost X entry program, 2026-12-12 round.
// Reads POSTS.json next to this file, sanity-checks every entry looks like an
// X status URL, prints a short summary, and mirrors the file into /output
// when that directory is writable. Deterministic: same input, same bytes out.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { posts?: unknown };
if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
  throw new Error("POSTS.json must list between 1 and 4 posts");
}
const pattern = /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const seen = new Set<string>();
for (const post of data.posts) {
  if (typeof post !== "string" || !pattern.test(post)) {
    throw new Error(`not an X status URL: ${String(post)}`);
  }
  if (seen.has(post)) throw new Error(`duplicate post URL: ${post}`);
  seen.add(post);
}
const summary = `boost-x 2026-12-12: ${data.posts.length} post(s) listed\n`;
process.stdout.write(summary);
for (const post of data.posts) process.stdout.write(`- ${post}\n`);
try {
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/POSTS.json", raw);
} catch {
  // /output is only present in the scoring sandbox; local runs skip it.
}
