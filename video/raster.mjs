// A software stand-in for the canvas 2D context: just the calls game/draw.js makes (fillStyle, fillRect,
// beginPath, arc, fill), painting an RGB24 buffer at `scale` times the game's size.

function parse(color) {
  const h = color.slice(1);
  const full = h.length <= 4 ? [...h].map((c) => c + c).join('') : h;
  const v = (i) => parseInt(full.slice(i, i + 2), 16);
  return [v(0), v(2), v(4), full.length === 8 ? v(6) / 255 : 1];
}

export class Raster {
  constructor(w, h, scale) {
    this.w = w * scale;
    this.h = h * scale;
    this.scale = scale;
    this.buf = Buffer.alloc(this.w * this.h * 3);
    this.color = [0, 0, 0, 1];
    this.path = null;
  }

  set fillStyle(c) {
    this.color = parse(c);
  }

  px(x, y) {
    const [r, g, b, a] = this.color;
    const i = (y * this.w + x) * 3;
    const B = this.buf;
    if (a >= 1) {
      B[i] = r; B[i + 1] = g; B[i + 2] = b;
    } else {
      B[i] = B[i] + (r - B[i]) * a; B[i + 1] = B[i + 1] + (g - B[i + 1]) * a; B[i + 2] = B[i + 2] + (b - B[i + 2]) * a;
    }
  }

  fillRect(x, y, w, h) {
    const s = this.scale;
    const x0 = Math.max(0, Math.round(x * s)), x1 = Math.min(this.w, Math.round((x + w) * s));
    const y0 = Math.max(0, Math.round(y * s)), y1 = Math.min(this.h, Math.round((y + h) * s));
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) this.px(xx, yy);
  }

  beginPath() {
    this.path = null;
  }

  arc(x, y, r) {
    this.path = { x: x * this.scale, y: y * this.scale, r: r * this.scale };
  }

  fill() {
    if (!this.path) return;
    const { x, y, r } = this.path;
    const y0 = Math.max(0, Math.floor(y - r)), y1 = Math.min(this.h - 1, Math.ceil(y + r));
    for (let yy = y0; yy <= y1; yy++) {
      const dx = Math.sqrt(Math.max(0, r * r - (yy + 0.5 - y) ** 2));
      const x0 = Math.max(0, Math.round(x - dx)), x1 = Math.min(this.w, Math.round(x + dx));
      for (let xx = x0; xx < x1; xx++) this.px(xx, yy);
    }
  }
}
