// Streams the real game, played by its autopilot, as raw RGB24 frames on stdout (1080x1920, 60 fps):
//   node video/gameplay.mjs <frames> <seed> | ffmpeg -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 60 -i - ...
import { W, H, PLAYER, newGame, step, autopilot } from '../game/logic.js';
import { draw } from '../game/draw.js';
import { Raster } from './raster.mjs';

const frames = Number(process.argv[2] ?? 600);
const seed = Number(process.argv[3] ?? 8);
const ctx = new Raster(W, H, 3);
const game = newGame(seed);

function write(buf) {
  return new Promise((resolve) => (process.stdout.write(buf) ? resolve() : process.stdout.once('drain', resolve)));
}

for (let f = 0; f < frames; f++) {
  step(game, autopilot(game));
  draw(ctx, game, { W, H, PLAYER });
  await write(Buffer.from(ctx.buf));
}
process.stderr.write(`gameplay: ${frames} frames, seed ${seed}, score ${game.score}, over ${game.over}\n`);
