// Faces that show how somebody feels (D149): happy, extra happy, calm, sleepy, hungry, sad or cross. In
// the head's own space (parts.js), so a face goes wherever its head goes.

import { dot, alpha } from './paint.js';
import { EXTRA } from './parts.js';

const EYES = [[54.5, 33, 6.4, 7.9], [70.3, 33, 5.4, 7.9]];
const PUPIL = '#3F3552', LIPS = '#A34D57', TONGUE = '#EE8F98', BLUSH = '#F08A8A';
const paths = new Map();
const path = (d) => { if (!paths.has(d)) paths.set(d, new Path2D(d)); return paths.get(d); };
const line = (ctx, d, colour, width) => { ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(path(d)); };

const BROWS = {
  hungry: 'M47.5 24.5Q52 20.5 57 20M67.5 20Q72 20.5 75.5 24', cross: 'M47 19.5L59 24.5M75.8 20L67 24.5',
  sad: 'M47.5 25Q53 22.5 58 18M67 18Q71 22.5 75.8 24.5',
  sleepy: 'M47.5 24.5Q52 19.5 58 20.5M67 20.5Q72 19.5 75.5 24', glad: 'M48.5 20Q54 16 59.5 19M67 19Q71.5 16.5 75.5 20',
};
const MOUTHS = { calm: 'M56.5 46Q63 51.5 69.5 46', sleepy: 'M59 47.5Q63 49.5 67 47.5', cross: 'M56.5 50Q63 44 69.5 50', sad: 'M57.5 50.5Q63 45.5 68.5 50.5', hungry: 'M55.5 49Q58.5 45 61.5 48.5Q64.5 52 67 48.5Q69 46 71 48', asleep: 'M58 47Q63 51 68 47' };

// `blink` shuts the eyes for a moment, `glance` is where they look (-1 behind to 1 ahead) and
// `yawn` runs 0 to 1. A beard hides lips, so its mouth is drawn lighter.
export function drawFace(ctx, { mood, skin, hair, beard = false, asleep = false, blink = false, glance = 0, yawn = 0 }) {
  dot(ctx, 45.5, 43.5, 4.6, alpha(BLUSH, 0.42), 3.4);
  dot(ctx, 73.6, 43.5, 2.6, alpha(BLUSH, 0.42), 3.2);
  if (beard) { ctx.fillStyle = hair.base; ctx.fill(path(EXTRA.beard)); }

  const shut = asleep || blink || yawn > 0.35;
  if (shut) line(ctx, 'M49 33.5Q54.5 38 60 33.5M66 33.5Q70.5 38 75 33.5', skin.line, 2.3);
  else if (mood === 'glad') line(ctx, 'M48.8 35.5Q54.5 27 60.2 35.5M65.8 35.5Q70.4 27.5 75 35.5', PUPIL, 2.9);
  else {
    const down = mood === 'hungry' || mood === 'sad' ? 2.4 : mood === 'sleepy' ? 3 : 0.6;
    EYES.forEach(([x, y, rx, ry], i) => {
      dot(ctx, x, y, rx, '#FFFDFB', ry);
      const px = x + 1 + glance * 1.7 + (mood === 'cross' ? (i ? -1.6 : 1) : 0), r = i ? 3.7 : 4.1;
      dot(ctx, px, y + down, r, PUPIL, r + 0.5);
      dot(ctx, px + 1.2, y + down - 1.7, 1.25, '#FFFFFF');
      if (mood === 'sleepy') {
        // A heavy eyelid over the top half.
        ctx.fillStyle = skin.shade; ctx.beginPath(); ctx.ellipse(x, y, rx + 0.5, ry + 0.5, 0, Math.PI, Math.PI * 2);
        ctx.quadraticCurveTo(x, y + 5, x - rx - 0.5, y); ctx.fill();
        ctx.strokeStyle = skin.line; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - rx, y + 0.3); ctx.quadraticCurveTo(x, y + 5, x + rx, y + 0.3); ctx.stroke();
      }
    });
  }
  if (!asleep && BROWS[mood]) line(ctx, BROWS[mood], hair.shade, mood === 'cross' ? 3.2 : 2.4);

  const lips = beard ? skin.base : skin.line;
  if (yawn > 0.05) { dot(ctx, 63, 48.5, 2 + yawn * 3.6, LIPS, 1.5 + yawn * 6); dot(ctx, 63, 48.5 + yawn * 3.6, 1 + yawn * 2, TONGUE, yawn * 2); }
  else if (asleep) line(ctx, MOUTHS.asleep, lips, 2.2);
  else if (mood === 'happy' || mood === 'glad') {
    const smile = path(mood === 'glad' ? 'M52.5 43.5Q63 46.5 73.5 43.5Q72 57.5 63 57.5Q54 57.5 52.5 43.5Z' : 'M55.5 45Q63 47 70.5 45Q69 53.5 63 53.5Q57 53.5 55.5 45Z');
    ctx.save();
    ctx.fillStyle = LIPS; ctx.fill(smile);
    ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.strokeStyle = LIPS; ctx.stroke(smile);
    ctx.clip(smile);
    dot(ctx, 63.5, mood === 'glad' ? 57 : 53.8, 6, TONGUE, 3.6);
    ctx.restore();
  } else line(ctx, MOUTHS[mood] ?? MOUTHS.calm, lips, 2.4);
}
