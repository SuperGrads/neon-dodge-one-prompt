// Draws a Neon Dodge frame with fillRect and arc alone, so the same code paints the browser's canvas
// and the video renderer's software canvas (../video/raster.mjs).

// 3x5 pixel digits, one row a string, for the score.
const DIGITS = [
  '111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001',
  '111100111001111', '111100111101111', '111001001010010', '111101111101111', '111101111001111',
];

export function drawNumber(ctx, n, x, y, px, color) {
  ctx.fillStyle = color;
  const s = String(n);
  for (let i = 0; i < s.length; i++) {
    const bits = DIGITS[Number(s[i])];
    for (let k = 0; k < 15; k++) {
      if (bits[k] === '1') ctx.fillRect(x + i * px * 4 + (k % 3) * px, y + Math.floor(k / 3) * px, px, px);
    }
  }
}

function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function draw(ctx, g, { W, H, PLAYER }) {
  ctx.fillStyle = '#120a26';
  ctx.fillRect(0, 0, W, H);
  // Scrolling grid, for a sense of speed.
  ctx.fillStyle = '#1f1340';
  const off = Math.floor((g.t * g.speed) % 40);
  for (let y = off - 40; y < H; y += 40) ctx.fillRect(0, y, W, 1);
  for (let x = 0; x < W; x += 40) ctx.fillRect(x, 0, 1, H);

  for (const b of g.blocks) {
    ctx.fillStyle = '#ff3b6b';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = '#ff9db5';
    ctx.fillRect(b.x, b.y, b.w, 3);
  }
  for (const c of g.coins) {
    disc(ctx, c.x + 8, c.y + 8, 8, '#ffd23f');
    disc(ctx, c.x + 8, c.y + 8, 4, '#fff2b0');
  }
  if (!g.over) {
    ctx.fillStyle = '#2ef2ff';
    ctx.fillRect(g.x, g.y, PLAYER, PLAYER);
    ctx.fillStyle = '#c9fbff';
    ctx.fillRect(g.x + 6, g.y + 6, PLAYER - 12, PLAYER - 12);
  }
  for (const s of g.sparks) disc(ctx, s.x, s.y, 2 + s.life / 6, s.color);

  drawNumber(ctx, g.score, 14, 14, 5, '#f5f0ff');
  if (g.over) {
    ctx.fillStyle = '#000000aa';
    ctx.fillRect(0, H / 2 - 50, W, 100);
    drawNumber(ctx, g.score, W / 2 - String(g.score).length * 20 + 2, H / 2 - 25, 10, '#ffd23f');
  }
}
