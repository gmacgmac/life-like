// Painting tools for the soft look (D144): gentle colour mixing, rounded shapes, paper grain,
// and sprites. A sprite is painted once and then copied each frame, which is what lets a
// building have hundreds of brush marks and still draw fast.

export const ROUNDED = "ui-rounded, 'Arial Rounded MT Bold', 'Nunito', system-ui, sans-serif";
export const SHADOW = '#6E5F9E';   // shadows are lavender, never black

const parse = (c) => (c[0] === '#'
  ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
  : c.match(/[\d.]+/g).slice(0, 3).map(Number));
export function mix(a, b, f) {
  const p = parse(a), q = parse(b);
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * f)).join(',')})`;
}
export const alpha = (c, a) => `rgba(${parse(c).join(',')},${a})`;
export const lighter = (c, f) => mix(c, '#FFF8EC', f);
export const darker = (c, f) => mix(c, SHADOW, f);

// The same scatter every time for the same seed, so nothing jumps about between frames.
export function scatter(seed) {
  let s = (seed * 7919 + 13) % 2147483647;
  return () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
}
export const seedOf = (word) => [...word].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 100003, 7);

export function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
export function dot(ctx, x, y, r, fill, ry = r) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, Math.PI * 2); ctx.fill();
}
export function fade(ctx, x0, y0, x1, y1, ...stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  return g;
}

const MAX_SPRITES = 260;
const sprites = new Map();
// Paints `key` once at the screen's own sharpness, w by h, then copies it to x, y. Something that
// is drawn at many sizes gives its own sharpness, so it is not painted again for each one.
export function sprite(ctx, key, x, y, w, h, paint, sharp = 0) {
  const { a, b } = ctx.getTransform();   // both, so a turned or flipped thing keeps its size
  const scale = sharp || Math.min(3, Math.hypot(a, b) || 1);
  const id = `${key}@${scale.toFixed(2)}`;
  let c = sprites.get(id);
  if (c) sprites.delete(id);
  else {
    c = document.createElement('canvas');
    // Not one dot wider for a rounding error, or an empty line shows down its edge.
    c.width = Math.ceil(w * scale - 0.01);
    c.height = Math.ceil(h * scale - 0.01);
    const pen = c.getContext('2d');
    pen.scale(scale, scale);
    paint(pen);
  }
  // Put back at the end, so the ones not seen for longest are dropped first.
  sprites.set(id, c);
  if (sprites.size > MAX_SPRITES) sprites.delete(sprites.keys().next().value);
  ctx.drawImage(c, x, y, w, h);
}

// A strip that repeats for ever, sliding past slower the further away it is.
export function strip(ctx, key, view, { depth, period, top, height }, paint) {
  // Each copy starts on a whole pixel of the screen, a touch over the one before it, or a hairline
  // shows where they meet: also when the camera has come in close (D159).
  const { a, e } = ctx.getTransform(), fine = a || 1;
  for (let x = -((view.camera * depth) % period); x < view.width; x += period) sprite(ctx, key, (Math.floor(x * fine + e + 0.01) - e) / fine, top, period, height, paint);
}

// A round thing with the light on its top left: what makes a flat circle look like a ball.
export function ball(ctx, x, y, r, colour, ry = r) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(1, ry / r);
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.08, 0, 0, r * 1.1);
  g.addColorStop(0, lighter(colour, 0.5)); g.addColorStop(0.5, colour); g.addColorStop(1, darker(colour, 0.26));
  dot(ctx, 0, 0, r, g);
  ctx.restore();
}

// Paper grain over whatever is already painted on this sprite.
export function grain(ctx, w, h, seed, strength = 0.05) {
  const next = scatter(seed);
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < (w * h) / 90; i++) {
    ctx.fillStyle = next() < 0.5 ? `rgba(255,255,255,${strength})` : alpha(SHADOW, strength);
    ctx.beginPath();
    ctx.ellipse(next() * w, next() * h, 2 + next() * 9, 0.8 + next() * 2.2, next() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// A few bricks showing here and there, the way a painter hints at a whole wall of them.
export function bricks(ctx, x, y, w, h, colour, seed, share = 0.34) {
  const next = scatter(seed);
  for (let row = 0; row * 10 < h - 6; row++) {
    for (let bx = (row % 2) * -11; bx < w; bx += 22) {
      if (next() > share) continue;
      const left = Math.max(x + 1, x + bx + 1), right = Math.min(x + w - 1, x + bx + 20);
      if (right - left > 5) rr(ctx, left, y + row * 10 + 1, right - left, 8, 2.5, next() < 0.55 ? alpha(mix(colour, SHADOW, 0.35), 0.32) : 'rgba(255,248,236,0.26)');
    }
  }
}
