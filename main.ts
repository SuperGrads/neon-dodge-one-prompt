// Entry program for make.fun's "The agent builds a game from one prompt" bounty (Node 22, standard library only).
// The entry is the post on X; this program only hands its address to the grader by copying POST.json from the
// repository root to the output folder. No network, no clock, no randomness: both graded runs write the same bytes.
//
// Locally: mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function readPost(dir: string): string {
  const raw = readFileSync(join(dir, 'POST.json'), 'utf8');
  const post = JSON.parse(raw) as { url?: unknown };
  if (typeof post.url !== 'string' || !/^https:\/\/(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+$/.test(post.url)) {
    throw new Error(`POST.json must name an X post as {"url": "https://x.com/<handle>/status/<id>"}`);
  }
  return raw;
}

try {
  const raw = readPost(botDir);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'POST.json'), raw);
} catch (err) {
  console.error(`main.ts: ${(err as Error).message}`);
  process.exit(1);
}
