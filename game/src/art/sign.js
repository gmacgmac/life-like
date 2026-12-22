// Every painted sign in the game (D144): rounded, softly lit, with a pale rim. One look, so a
// sign at the airport and a sign by the sea belong to the same world. x is the middle of the
// sign and y its top. Each is painted once and copied, words and all.

import { ROUNDED, SHADOW, alpha, mix, lighter, darker, rr, dot, fade, sprite } from './paint.js';

export const GOLD = '#FFD36E', CREAM = '#FFF6E8', BLUE = '#4672AE', RED = '#D05F5B', GREEN = '#4F9468';
const INK = '#4A3F5C', WOOD = '#B98A72', METAL = '#6C6485';

const face = (size) => `700 ${size}px ${ROUNDED}`;
// Words only need measuring once, and there is no canvas to do it on until something is drawn.
let ruler = null;
const long = (words, size) => {
  ruler ??= document.createElement('canvas').getContext('2d');
  ruler.font = face(size);
  return ruler.measureText(words).width;
};
// Dark words on a pale sign and pale words on a dark one.
const inkOn = (colour) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16));
  return r * 0.3 + g * 0.59 + b * 0.11 > 165 ? INK : '#FFFAF0';
};

function board(c, w, h, colour) {
  const r = Math.min(13, h / 2.2);
  rr(c, 0, 3, w, h, r, alpha(SHADOW, 0.32));
  rr(c, 0, 0, w, h, r, fade(c, 0, 0, 0, h, lighter(colour, 0.24), colour));
  rr(c, 2.6, 2.6, w - 5.2, h - 5.2, r - 2.2);
  c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.1; c.stroke();
}

function writeOn(c, words, x, y, size, ink) {
  c.font = face(size);
  c.fillStyle = ink;
  c.textAlign = 'center';
  c.fillText(words, x, y + size * 0.36);
}

// `w` is a fixed width, or it fits its words. `post` stands it on a post that long; `hang` hangs
// it on two rods that long. `lines` under the words make it a taller board.
export function signBoard(ctx, x, y, words, { w = 0, h = 24, size = 12, colour = GOLD, ink = inkOn(colour), post = 0, hang = 0, metal = false } = {}) {
  const wide = w || Math.ceil(long(words, size) + 28);
  sprite(ctx, `sign-${words}-${wide}-${h}-${size}-${colour}-${ink}-${post}-${hang}`, x - wide / 2 - 4, y - hang - 2, wide + 8, hang + h + post + 8, (c) => {
    c.translate(4, hang + 2);
    if (post) {
      const stick = metal ? METAL : WOOD;
      rr(c, wide / 2 - 3, h - 4, 6, post + 4, 2.5, fade(c, wide / 2 - 3, 0, wide / 2 + 3, 0, lighter(stick, 0.35), stick));
    }
    if (hang) for (const rx of [wide * 0.2, wide * 0.8]) rr(c, rx - 1.2, -hang, 2.4, hang + 3, 1.2, METAL);
    board(c, wide, h, colour);
    // Smaller words rather than words over the edge.
    const fit = Math.min(size, (size * (wide - 14)) / long(words, size));
    writeOn(c, words, wide / 2, h / 2, fit, ink);
  });
}

// A taller board with a few lines on it: [words, size, colour] each.
export function noticeBoard(ctx, x, y, w, h, lines, { colour = CREAM, rim = null, post = 0 } = {}) {
  sprite(ctx, `notice-${lines.map((l) => l.join()).join()}-${w}-${h}-${colour}-${rim}-${post}`, x - w / 2 - 4, y - 2, w + 8, h + post + 8, (c) => {
    c.translate(4, 2);
    if (post) rr(c, w / 2 - 3, h - 4, 6, post + 4, 2.5, fade(c, w / 2 - 3, 0, w / 2 + 3, 0, lighter(WOOD, 0.35), WOOD));
    board(c, w, h, colour);
    if (rim) { rr(c, 1.6, 1.6, w - 3.2, h - 3.2, 11.5); c.strokeStyle = rim; c.lineWidth = 3; c.stroke(); }
    lines.forEach(([words, size, ink = INK], i) => writeOn(c, words, w / 2, (h * (i + 0.5)) / lines.length + (lines.length > 1 ? (0.5 - i) * 3 : 0), size, ink));
  });
}

// A cloth ribbon with folded tails, for the Christmas banners.
export function ribbon(ctx, x, y, w, h, lines, colour) {
  sprite(ctx, `ribbon-${lines.join()}-${w}-${h}`, x - w / 2 - 22, y - 4, w + 44, h + 20, (c) => {
    c.translate(22, 4);
    for (const s of [0, 1]) {
      c.save();
      if (s) { c.translate(w, 0); c.scale(-1, 1); }
      c.fillStyle = darker(colour, 0.3); c.strokeStyle = c.fillStyle; c.lineJoin = 'round'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(14, 7); c.lineTo(-15, 9); c.lineTo(-6, h / 2 + 6); c.lineTo(-15, h + 5); c.lineTo(14, h + 4); c.closePath(); c.fill(); c.stroke();
      c.restore();
    }
    const cloth = (dy, fill) => {
      c.fillStyle = fill;
      c.beginPath(); c.roundRect(0, dy, w, h, 8); c.fill();
      c.beginPath(); c.moveTo(6, h - 3 + dy); c.quadraticCurveTo(w / 2, h + 9 + dy, w - 6, h - 3 + dy); c.closePath(); c.fill();
    };
    cloth(3, alpha(SHADOW, 0.3));
    cloth(0, fade(c, 0, 0, 0, h + 6, lighter(colour, 0.22), colour));
    c.strokeStyle = 'rgba(255,226,160,0.85)'; c.lineWidth = 1.4; c.setLineDash([4, 3.5]);
    c.beginPath(); c.moveTo(8, 4.5); c.lineTo(w - 8, 4.5); c.stroke();
    c.setLineDash([]);
    lines.forEach((words, i) => writeOn(c, words, w / 2, (h + 6) * ((i + 0.5) / lines.length) + (lines.length > 1 ? (0.5 - i) * 3 : 0), 12.5, '#FFFAF0'));
  });
}

// The departures board: a dark screen, each flight with its gate and a light that glows in turn.
export function departures(ctx, x, y, w, h, flights, t) {
  const row = (h - 26) / flights.length;
  sprite(ctx, `departures-${w}-${h}`, x - 4, y - 2, w + 8, h + 10, (c) => {
    c.translate(4, 2);
    rr(c, 0, 4, w, h, 14, alpha(SHADOW, 0.35));
    rr(c, 0, 0, w, h, 14, fade(c, 0, 0, 0, h, '#8279A6', '#655C8A'));
    rr(c, 4, 4, w - 8, h - 8, 11, fade(c, 0, 0, 0, h, '#4B4269', '#3B3357'));
    writeOn(c, '✈  DEPARTURES', w / 2, 14, 9.5, GOLD);
    flights.forEach(([place, gate], i) => {
      const ry = 23 + i * row;
      rr(c, 9, ry, w - 18, row - 3, 5, 'rgba(255,255,255,0.09)');
      c.textAlign = 'left'; c.font = face(9.5); c.fillStyle = '#E8F7EC'; c.fillText(place, 26, ry + row / 2 + 2);
      rr(c, w - 57, ry + 2, 45, row - 7, 5, '#8FD9B0');
      writeOn(c, gate, w - 34.5, ry + (row - 3) / 2, 8, '#2F4A46');
    });
  });
  flights.forEach((_, i) => {
    const glow = 0.5 + 0.5 * Math.sin(t * 3 - i * 1.5), ly = y + 23 + i * row + (row - 3) / 2;
    dot(ctx, x + 17, ly, 5.5, alpha('#8FE8B4', 0.3 * glow));
    dot(ctx, x + 17, ly, 2.8, mix('#6B7F8A', '#9DF2BE', glow));
  });
}
