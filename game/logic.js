// Neon Dodge: the game's rules, with no drawing and no DOM.
// The browser page (index.html) and the video renderer (../video/render.mjs) both run this same code,
// so the gameplay in the video is the real game.

export const W = 360;
export const H = 640;
export const PLAYER = 28;

// Small seeded PRNG (mulberry32) so a run can be replayed exactly.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newGame(seed = 1) {
  return {
    rand: rng(seed),
    t: 0,
    x: W / 2 - PLAYER / 2,
    y: H - 90,
    blocks: [],
    coins: [],
    sparks: [],
    score: 0,
    speed: 3,
    spawn: 0,
    over: false,
  };
}

function hit(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function spawn(g) {
  g.spawn -= 1;
  if (g.spawn > 0) return;
  g.spawn = Math.max(10, 34 - Math.floor(g.t / 120));
  const w = 30 + Math.floor(g.rand() * 70);
  g.blocks.push({ x: Math.floor(g.rand() * (W - w)), y: -40, w, h: 22 });
  if (g.rand() < 0.55) {
    g.coins.push({ x: 12 + Math.floor(g.rand() * (W - 36)), y: -80, w: 16, h: 16 });
  }
}

function burst(g, x, y, color) {
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    g.sparks.push({ x, y, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, life: 18, color });
  }
}

// One frame (1/60 s). dir is -1 (left), 0 or 1 (right).
export function step(g, dir) {
  if (g.over) return g;
  g.t += 1;
  g.speed = 3 + g.t / 500;
  g.x = Math.max(0, Math.min(W - PLAYER, g.x + dir * 6));
  spawn(g);
  const me = { x: g.x, y: g.y, w: PLAYER, h: PLAYER };
  for (const b of g.blocks) {
    b.y += g.speed;
    if (hit(me, b)) {
      g.over = true;
      burst(g, g.x + PLAYER / 2, g.y + PLAYER / 2, '#ff3b6b');
    }
  }
  for (const c of g.coins) {
    c.y += g.speed;
    if (!c.taken && hit(me, c)) {
      c.taken = true;
      g.score += 10;
      burst(g, c.x + 8, c.y + 8, '#ffd23f');
    }
  }
  g.blocks = g.blocks.filter((b) => b.y < H + 40);
  g.coins = g.coins.filter((c) => !c.taken && c.y < H + 40);
  for (const s of g.sparks) {
    s.x += s.vx;
    s.y += s.vy;
    s.life -= 1;
  }
  g.sparks = g.sparks.filter((s) => s.life > 0);
  if (g.t % 30 === 0) g.score += 1;
  return g;
}

// How many frames a plan survives: move `dir` for `move` frames, then hold still, against the blocks on screen now.
function survives(g, dir, move, horizon) {
  let x = g.x;
  for (let k = 1; k <= horizon; k++) {
    if (k <= move) x = Math.max(0, Math.min(W - PLAYER, x + dir * 6));
    const me = { x: x - 2, y: g.y - 2, w: PLAYER + 4, h: PLAYER + 4 };
    if (g.blocks.some((b) => hit(me, { x: b.x, y: b.y + g.speed * k, w: b.w, h: b.h }))) return k;
  }
  return horizon + 1;
}

// The demo's autopilot: look ahead at every short plan (left, stay, right, for a few lengths), keep the ones that
// never touch a block, and among them head for the lowest coin still above us.
export function autopilot(g) {
  const horizon = 45;
  const plans = [];
  for (const dir of [-1, 0, 1]) {
    for (const move of dir === 0 ? [0] : [4, 12, 24, 45]) {
      plans.push({ dir, move, life: survives(g, dir, move, horizon), end: g.x + dir * 6 * move });
    }
  }
  const best = Math.max(...plans.map((p) => p.life));
  const safe = plans.filter((p) => p.life === best);
  const coin = g.coins.filter((c) => c.y < g.y).sort((a, b) => b.y - a.y)[0];
  const target = coin ? coin.x + 8 - PLAYER / 2 : W / 2 - PLAYER / 2;
  safe.sort((a, b) => Math.abs(a.end - target) - Math.abs(b.end - target) || Math.abs(a.dir) - Math.abs(b.dir));
  const pick = safe[0];
  if (pick.dir !== 0 && Math.abs(g.x - target) < 6 && safe.some((p) => p.dir === 0)) return 0;
  return pick.dir;
}
