// Writes the text and the ffmpeg filter graphs for the video's on-screen words, into the output folder:
//   node video/titles.mjs <out dir>
// intro.filter: the hook (the one prompt, typed in) then the agent writing the game (real lines of game/logic.js).
// caption.filter: the captions laid over the gameplay.
// Every string goes through a textfile, so nothing in the code needs ffmpeg escaping.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? '.';
mkdirSync(join(out, 'txt'), { recursive: true });

export const PROMPT =
  'Make a tiny browser game, no libraries: a neon square dodges falling blocks and grabs coins. ' +
  'Arrow keys to move, score goes up, speed ramps, game over on hit.';

const FONT = 'fontfile=JetBrainsMono-Bold.ttf';
let n = 0;
function text(s) {
  const file = `txt/t${String(n++).padStart(3, '0')}.txt`;
  writeFileSync(join(out, file), s);
  return file;
}
function line(s, { x, y, size, color, from = 0, to, box }) {
  const when = to === undefined ? `gte(t,${from})` : `between(t,${from},${to})`;
  const boxed = box ? `:box=1:boxcolor=${box}:boxborderw=24` : '';
  return `drawtext=${FONT}:textfile=${text(s)}:x=${x}:y=${y}:fontsize=${size}:fontcolor=${color}${boxed}:enable='${when}'`;
}
function wrap(s, width) {
  const rows = [''];
  for (const word of s.split(' ')) {
    const last = rows.length - 1;
    if ((rows[last] + ' ' + word).trim().length > width) rows.push(word);
    else rows[last] = (rows[last] + ' ' + word).trim();
  }
  return rows;
}

// Hook: 0 to 3.6 s.
const HOOK = 3.6;
const intro = [
  line('I gave my AI agent', { x: '(w-text_w)/2', y: 430, size: 80, color: '#f5f0ff', to: HOOK }),
  line('ONE prompt.', { x: '(w-text_w)/2', y: 540, size: 132, color: '#2ef2ff', from: 0.35, to: HOOK }),
];
wrap(PROMPT, 32).forEach((row, i) => {
  intro.push(line(i === 0 ? `> ${row}` : `  ${row}`, {
    x: 70, y: 820 + i * 72, size: 48, color: '#ffd23f', from: 0.8 + i * 0.32, to: HOOK,
  }));
});

// The agent writing the game: 3.6 to 10.2 s, the real source scrolling in line by line.
const CODE_END = 10.2;
intro.push(line('the agent writes the game', { x: 70, y: 150, size: 56, color: '#ffd23f', from: HOOK }));
intro.push(line('game/logic.js', { x: 70, y: 236, size: 36, color: '#b48cff', from: HOOK }));
const src = readFileSync(new URL('../game/logic.js', import.meta.url), 'utf8')
  .split('\n')
  .filter((l) => l.trim() && !l.trim().startsWith('//'))
  .slice(0, 31)
  .map((l) => (l.length > 48 ? l.slice(0, 47) + '…' : l));
src.forEach((row, i) => {
  intro.push(line(row, {
    x: 70, y: 320 + i * 46, size: 34, color: '#9fe8ff', from: HOOK + 0.2 + i * 0.17, to: CODE_END,
  }));
});
intro.push(line('real code from this one session', {
  x: '(w-text_w)/2', y: 1800, size: 38, color: '#f5f0ff', from: HOOK + 1, to: CODE_END,
}));
writeFileSync(join(out, 'intro.filter'), `[0:v]${intro.join(',\n')}[v]`);

// Captions over the gameplay (its own clock starts at 0).
const caption = [
  line('...and it PLAYS.', { x: '(w-text_w)/2', y: 190, size: 74, color: '#2ef2ff', from: 0.2, to: 3.6, box: '#0b0618cc' }),
  line('one prompt -> a real game', { x: '(w-text_w)/2', y: 190, size: 62, color: '#ffd23f', from: 3.8, to: 6.2, box: '#0b0618cc' }),
  // The call to action, on the game still running, just before the end card comes in.
  line('build yours on make.fun', { x: '(w-text_w)/2', y: 190, size: 64, color: '#ff5fd2', from: 6.3, to: 11, box: '#0b0618cc' }),
];
writeFileSync(join(out, 'caption.filter'), `[0:v]${caption.join(',\n')}[v]`);

console.log(`intro ${CODE_END}s, ${intro.length} text layers; caption ${caption.length}; ${n} text files in ${out}/txt`);
