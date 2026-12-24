// The six treasures you win from the surprise boxes (D155), painted for art/furniture.js the way it
// paints everything else at home: a floor thing round its foot, a wall thing round its middle.

import { SHADOW, alpha, lighter, darker, rr, dot, ball, fade, ROUNDED } from './paint.js';
import { drawCharacter } from './character.js';
import { star } from './decorations.js';
import { kitten, duckling, rubberDuck, teddy, blooms } from './surprises.js';

const WOOD = '#D9A982', GOLD = '#F2C04E';
const shape = (c, fill, draw) => { c.fillStyle = fill; c.beginPath(); draw(c); c.closePath(); c.fill(); };
const under = (c, wide, deep = 5) => dot(c, 0, 0, wide, alpha(SHADOW, 0.27), deep);
// A little round table, for the things that are too small to stand on the floor.
const table = (c, colour) => {
  under(c, 32);
  rr(c, -4, -48, 8, 46, 3, fade(c, -4, 0, 4, 0, lighter(colour, 0.3), darker(colour, 0.15))); rr(c, -20, -7, 40, 7, 3.5, darker(colour, 0.08));
  dot(c, 0, -48, 34, darker(colour, 0.16), 7); dot(c, 0, -51, 34, fade(c, -34, 0, 34, 0, lighter(colour, 0.45), colour), 7);
};

export const TREASURE_PAINT = {
  'treasure-kitten'(c) {
    rr(c, -45, -52, 94, 110, 14, alpha(SHADOW, 0.26)); rr(c, -48, -56, 96, 112, 14, fade(c, -48, -56, 48, 56, '#FFE3A6', GOLD, '#DD9E4E'));
    rr(c, -40, -48, 80, 96, 9, '#FFFBF4');
  },
  'treasure-duckling'(c) {
    table(c, '#8FC7D8');
    // It sits in half an egg, and all of it lights up.
    c.save(); c.translate(-2, -56); c.scale(0.66, 0.66); duckling(c, {}); c.restore();
    shape(c, fade(c, -20, 0, 20, 0, '#FFFFFF', '#E3DAF2'), (p) => { p.moveTo(-20, -70); for (let k = 0; k < 6; k++) p.lineTo(-20 + (k + 0.5) * 6.7, k % 2 ? -70 : -76); p.lineTo(20, -70); p.bezierCurveTo(20, -50, -20, -50, -20, -70); });
    for (const [x, y] of [[-9, -63], [3, -60], [12, -66]]) dot(c, x, y, 2.2, '#F9C4D2');
  },
  'treasure-rubber-duck'(c) { under(c, 66, 8); rubberDuck(c, 0, -1, 3); },
  'treasure-teddy'(c) { under(c, 72, 8); c.save(); c.translate(0, -4); teddy(c, true); c.restore(); },
  'treasure-mug'(c) {
    table(c, '#C6A6E0');
    c.strokeStyle = fade(c, 14, 0, 32, 0, '#F2C04E', '#D99A38'); c.lineWidth = 6; c.beginPath(); c.arc(19, -76, 10, -1.3, 1.5); c.stroke();
    rr(c, -21, -98, 42, 46, [5, 5, 13, 13], fade(c, -21, 0, 21, 0, '#FFF0B8', '#F9CF62', '#E0A23C')); dot(c, 0, -98, 21, '#FFE79E', 4.6); dot(c, 0, -97.4, 17, '#9A6A52', 3.2);
    star(c, 0, -86, 5, '#FFFBF0');
    c.fillStyle = '#8A5A22'; c.textAlign = 'center'; c.font = `800 9.5px ${ROUNDED}`; c.fillText('BEST', 0, -70); c.fillText('BOSS', 0, -60);
  },
  'treasure-vase'(c) {
    table(c, WOOD);
    c.save(); c.translate(0, -78); c.scale(0.74, 0.62); blooms(c); c.restore();
    shape(c, fade(c, -18, 0, 18, 0, '#CFE8F6', '#86BCE0', '#6A9CCB'), (p) => { p.moveTo(-10, -92); p.quadraticCurveTo(-8, -82, -16, -72); p.bezierCurveTo(-22, -56, -12, -51, 0, -51); p.bezierCurveTo(12, -51, 22, -56, 16, -72); p.quadraticCurveTo(8, -82, 10, -92); });
    dot(c, 0, -92, 10, '#E4F3FA', 2.6); for (const x of [-9, 0, 9]) dot(c, x, -66, 3, 'rgba(255,255,255,0.85)'); ball(c, 0, -78, 2.4, '#FFFFFF');
  },
};
// The room each painting needs, as art/furniture.js counts it, and how big it is as an icon.
export const TREASURE_BOX = { 'treasure-kitten': [54, 62, 66], 'treasure-duckling': [42, 116, 10], 'treasure-rubber-duck': [88, 140, 14], 'treasure-teddy': [92, 154, 14], 'treasure-mug': [42, 108, 10], 'treasure-vase': [48, 154, 10] };
export const TREASURE_EXTENT = { 'treasure-kitten': [100, -58, 58], 'treasure-duckling': [80, -112, 3], 'treasure-rubber-duck': [160, -138, 4], 'treasure-teddy': [160, -148, 6], 'treasure-mug': [82, -104, 3], 'treasure-vase': [84, -146, 3] };

// The photo is of you, whoever you are, so it goes in the frame as it is drawn.
export function kittenPhoto(ctx, x, y, look) {
  ctx.save(); ctx.translate(x, y); rr(ctx, -36, -44, 72, 88, 7); ctx.clip();
  ctx.fillStyle = fade(ctx, 0, -44, 0, 44, '#BFE3F6', '#E4F3E4', '#BDE0B0'); ctx.fillRect(-36, -44, 72, 88);
  dot(ctx, 22, -30, 8, '#FFF3C0'); dot(ctx, -34, 34, 30, '#A8D69E', 18); dot(ctx, 34, 38, 34, '#96CC94', 18);
  if (look) drawCharacter(ctx, look, { x: -7, y: 116, height: 152, facing: 1, pose: { breath: 0.4 }, mood: 'glad', busy: true });
  ctx.translate(look ? 13 : 0, 46); ctx.scale(look ? 0.56 : 0.9, look ? 0.56 : 0.9); kitten(ctx, {});
  ctx.restore();
}
