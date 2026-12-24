// The things from the Big Home Shop (D146), painted once each and copied. A floor thing stands
// with its foot at (x, y); a wall thing hangs with its middle there. What moves (the cartoon, the
// record, the train, the bulbs) is drawn fresh on top. `on` is whether it is switched on, and
// `evening` how dark it is outside, 0 to 1, for the ones that glow.

import { SHADOW, alpha, lighter, darker, rr, dot, ball, fade, sprite, scatter, grain } from './paint.js';
import { halo } from './scenery.js';
import { star } from './decorations.js';
import { drawPostcard } from './postcards.js';
import { TREASURE_PAINT, TREASURE_BOX, TREASURE_EXTENT, kittenPhoto } from './treasures.js';
import { postcardOf } from '../../data/postcards.js';

const NIGHTBLUE = '#7E8CCB', WOOD = '#D9A982', PLUM = '#5A4B6C', PINK = '#F4A7B8', SKY = '#8FD0E8';
const line = (c, colour, width, path) => { c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round'; c.beginPath(); path(c); c.stroke(); };
const shape = (c, fill, path) => { c.fillStyle = fill; c.beginPath(); path(c); c.closePath(); c.fill(); };
const under = (c, wide, deep = 5) => dot(c, 0, 0, wide, alpha(SHADOW, 0.27), deep);
const face = (c, x, y, s = 1) => {
  for (const k of [-1, 1]) { dot(c, x + k * 5 * s, y, 1.7 * s, PLUM); dot(c, x + k * 8.5 * s, y + 4 * s, 2.4 * s, 'rgba(244,130,150,0.45)', 1.6 * s); }
  line(c, PLUM, 1.4 * s, (p) => p.arc(x, y + 2 * s, 3 * s, 0.3, Math.PI - 0.3));
};

const PAINT = {
  ...TREASURE_PAINT,
  // Long soft tufts all round, in rings of cream and pink.
  rug(c) {
    const next = scatter(201);
    dot(c, 0, 3, 90, alpha(SHADOW, 0.2), 20);
    for (const [k, colour] of ['#F9C4D2', '#FFF9F2', '#F9C4D2', '#FFF9F2'].entries()) {
      const rx = 82 - k * 20, ry = 17 - k * 4.2, n = 64 - k * 14;
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; dot(c, Math.cos(a) * rx + next() * 3, Math.sin(a) * ry + next() * 2, 6.4, i % 2 ? colour : lighter(colour, 0.35), 3.6); }
      dot(c, 0, 0, rx, colour, ry);
    }
    for (let i = 0; i < 90; i++) { const a = next() * 6.3, d = Math.sqrt(next()); line(c, next() < 0.5 ? 'rgba(255,255,255,0.75)' : 'rgba(226,150,172,0.35)', 1.3, (p) => { const x = Math.cos(a) * 80 * d, y = Math.sin(a) * 16 * d; p.moveTo(x, y); p.lineTo(x + next() * 5 - 2.5, y - 3); }); }
  },
  armchair(c) {
    const cloth = '#7CC3B4';
    under(c, 58, 6);
    for (const x of [-40, 40]) rr(c, x - 4, -12, 8, 13, 3, darker(WOOD, 0.2));
    rr(c, -44, -116, 88, 90, [34, 34, 12, 12], fade(c, -44, -116, 40, -30, lighter(cloth, 0.38), cloth, darker(cloth, 0.12)));
    for (const [x, y] of [[-18, -88], [0, -80], [18, -88], [-18, -66], [18, -66]]) { dot(c, x, y, 2.6, darker(cloth, 0.3)); dot(c, x - 0.6, y - 0.8, 1.2, lighter(cloth, 0.5)); }
    rr(c, -42, -26, 84, 18, 7, darker(cloth, 0.18));
    rr(c, -38, -48, 76, 26, 11, fade(c, 0, -48, 0, -22, lighter(cloth, 0.45), cloth));
    for (const s of [-1, 1]) {
      rr(c, s * 45 - 13, -62, 26, 54, [13, 13, 7, 7], fade(c, s * 45 - 13, 0, s * 45 + 13, 0, lighter(cloth, 0.3), darker(cloth, 0.14)));
      dot(c, s * 45, -50, 8.5, lighter(cloth, 0.2)); dot(c, s * 45, -50, 5, cloth);
    }
    // A cushion with a heart on it.
    c.save(); c.translate(3, -58); c.rotate(0.12);
    rr(c, -17, -15, 34, 30, 10, fade(c, 0, -15, 0, 15, '#FFF3E0', '#F8D7B4'));
    shape(c, '#EE8F9E', (p) => { p.moveTo(0, 8); p.bezierCurveTo(-14, -1, -6, -11, 0, -4); p.bezierCurveTo(6, -11, 14, -1, 0, 8); });
    c.restore();
  },
  beanbag(c) {
    const cloth = '#F2A07E';
    under(c, 48, 6);
    shape(c, fade(c, -40, -70, 40, 0, lighter(cloth, 0.45), cloth, darker(cloth, 0.2)), (p) => { p.moveTo(-46, -8); p.bezierCurveTo(-52, -34, -34, -48, -20, -62); p.bezierCurveTo(-8, -76, 14, -74, 22, -60); p.bezierCurveTo(32, -44, 52, -34, 46, -8); p.bezierCurveTo(42, 4, -42, 4, -46, -8); });
    dot(c, 2, -41, 25, alpha(darker(cloth, 0.3), 0.24), 9);
    for (const [a, b] of [[-24, -30], [2, 4], [26, 32]]) line(c, alpha(darker(cloth, 0.4), 0.5), 1.6, (p) => { p.moveTo(2, -68); p.quadraticCurveTo(a, -40, b, -2); });
    rr(c, -5, -76, 14, 9, 4.5, darker(cloth, 0.12));
    for (const [x, y] of [[-32, -20], [-14, -15], [18, -17], [35, -22], [-17, -46], [22, -45]]) dot(c, x, y, 3, 'rgba(255,246,232,0.7)');
  },
  // Folded, as it lies on a shelf and in the pictures; on the bed, art/interior.js paints it.
  quilt(c) {
    under(c, 44);
    for (const [k, y] of [-2, -18, -34].entries()) {
      rr(c, -42 + k, y - 15, 84 - k * 2, 16, 8, fade(c, 0, y - 15, 0, y, lighter(NIGHTBLUE, 0.3), NIGHTBLUE));
      for (let i = 0; i < 5; i++) { c.save(); c.translate(-29 + i * 14.5 + (k % 2) * 3, y - 7); star(c, 0, 0, 4, i % 2 ? '#FFFFFF' : '#FFE08A'); c.restore(); }
    }
    rr(c, 14, -51, 9, 51, 3, '#F4A7B8'); for (const s of [-1, 1]) dot(c, 18 + s * 8, -52, 8, '#F4A7B8', 5); dot(c, 18, -52, 3.6, '#E58A9E');
  },
  tv(c) {
    under(c, 62, 6);
    for (const x of [-48, 48]) rr(c, x - 4, -10, 8, 11, 3, darker(WOOD, 0.25));
    rr(c, -58, -44, 116, 37, 9, fade(c, 0, -44, 0, -7, lighter(WOOD, 0.35), WOOD)); rr(c, -61, -48, 122, 8, 4, lighter(WOOD, 0.45));
    for (const s of [-1, 1]) { rr(c, s * 27 - 24, -36, 48, 23, 5, alpha('#FFF6E8', 0.4)); ball(c, s * 27, -25, 3.4, '#F6CF7A'); }
    for (const s of [-1, 1]) { line(c, '#8C82A8', 2.4, (p) => { p.moveTo(0, -121); p.lineTo(s * 17, -139); }); ball(c, s * 17, -140, 3.6, PINK); }
    rr(c, -57, -124, 114, 77, 18, fade(c, -57, -124, 57, -47, '#FFC9BE', '#F2958F', '#D67F88'));
    rr(c, -49, -117, 78, 62, 15, '#FFF3E6'); rr(c, -45, -113, 70, 54, 12, fade(c, 0, -113, 0, -59, '#7E8FB4', '#5C6A92'));
    shape(c, 'rgba(255,255,255,0.2)', (p) => { p.moveTo(-36, -113); p.lineTo(-16, -113); p.lineTo(-38, -59); p.lineTo(-45, -59); p.lineTo(-45, -90); });
    ball(c, 43, -104, 6, '#FFF3E6'); ball(c, 43, -87, 6, '#FFF3E6'); for (let k = 0; k < 4; k++) rr(c, 36, -74 + k * 5, 14, 2.4, 1.2, alpha(PLUM, 0.35));
  },
  music(c) {
    under(c, 42);
    for (const s of [-1, 1]) { c.save(); c.translate(s * 27, -20); c.rotate(-s * 0.16); rr(c, -3, 0, 6, 21, 3, WOOD); c.restore(); }
    rr(c, -40, -74, 80, 56, 12, fade(c, 0, -74, 0, -18, lighter(SKY, 0.4), SKY, darker(SKY, 0.14)));
    rr(c, -34, -64, 45, 40, 8, '#FFF6E8'); for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) dot(c, -28.5 + x * 6.8, -57 + y * 6.6, 1.7, alpha(PLUM, 0.42));
    ball(c, 25, -55, 7, '#FFF3E0'); rr(c, 24.2, -61, 1.6, 6, 0.8, PLUM); for (const [k, colour] of ['#F4A7B8', '#FFD98A', '#A9DDB4'].entries()) dot(c, 17 + k * 8, -36, 3, colour);
    rr(c, -43, -79, 86, 9, 4.5, lighter(SKY, 0.55)); dot(c, -5, -81, 33, darker(SKY, 0.24), 7);
  },
  dollshouse(c) {
    under(c, 52);
    rr(c, -46, -84, 92, 84, 5, '#FFF3E6');
    const rooms = [[-41, -79, '#F9C9D6'], [2, -79, '#C4E4F2'], [-41, -38, '#FBE3A8'], [2, -38, '#CBEBD0']];
    for (const [x, y, colour] of rooms) { rr(c, x, y, 39, 36, 3, fade(c, 0, y, 0, y + 36, lighter(colour, 0.3), colour)); rr(c, x, y + 31, 39, 5, 1, alpha(WOOD, 0.8)); }
    // A bed, a bath, a table, a sofa, and the two who live there.
    rr(c, -37, -56, 22, 8, 3, '#FFFFFF'); rr(c, -29, -57, 15, 9, 3, '#B9A6E8'); rr(c, -38, -62, 3, 14, 1.5, WOOD);
    rr(c, 12, -58, 24, 10, [2, 2, 6, 6], '#FFFFFF'); for (const [x, r] of [[16, 3], [21, 4], [27, 3.4]]) dot(c, x, -59, r, 'rgba(255,255,255,0.95)');
    rr(c, -34, -17, 24, 3, 1.5, WOOD); for (const x of [-32, -13]) rr(c, x, -15, 2.4, 9, 1, WOOD); dot(c, -22, -19, 3.4, '#EE8F9E');
    rr(c, 8, -18, 27, 11, 5, '#F2A07E'); rr(c, 6, -13, 5, 8, 2.4, '#E08C6C'); rr(c, 32, -13, 5, 8, 2.4, '#E08C6C');
    for (const [x, y, top, hair] of [[-9, -7, '#6FB8D8', '#8C5E4A'], [20, -48, '#F08FAE', '#F0C36A']]) { rr(c, x - 3.4, y - 11, 6.8, 11, 3, top); dot(c, x, y - 15, 4.6, hair); dot(c, x + 0.4, y - 14.4, 3.7, '#F6D2B4'); }
    shape(c, fade(c, -52, -128, 52, -84, '#F7B4C4', '#EE8F9E', '#CF7488'), (p) => { p.moveTo(-54, -82); p.lineTo(-6, -124); p.quadraticCurveTo(0, -129, 6, -124); p.lineTo(54, -82); });
    for (let row = 0; row < 4; row++) for (let x = -44 + row * 11; x <= 44 - row * 11; x += 11) line(c, 'rgba(255,240,240,0.5)', 1.3, (p) => p.arc(x, -89 - row * 9, 5, 0.2, Math.PI - 0.2));
    rr(c, 22, -122, 11, 23, 2, '#F2B28C'); rr(c, 20, -125, 15, 5, 2, '#FFF3E6');
    dot(c, 0, -101, 9, '#FFF3E6'); dot(c, 0, -101, 6.4, '#BFE3F2'); rr(c, -0.8, -107.4, 1.6, 12.8, 0.8, '#FFF3E6'); rr(c, -6.4, -101.8, 12.8, 1.6, 0.8, '#FFF3E6');
    rr(c, -57, -85, 114, 6, 3, '#FFF6E8');
  },
  // The track on its green mat; the train goes round it in `drawTrain`.
  train(c) {
    dot(c, 0, -14, 97, alpha(SHADOW, 0.2), 25); dot(c, 0, -17, 95, '#A9D9A0', 24); dot(c, 0, -18, 92, '#BFE6B2', 22.4);
    for (let i = 0; i < 46; i++) { const a = (i / 46) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a); line(c, '#B98A72', 2.6, (p) => { p.moveTo(x * 72, -18 + y * 13.4); p.lineTo(x * 84, -18 + y * 18.6); }); }
    for (const [rx, ry] of [[74, 14.4], [82, 17.6]]) line(c, '#8C86A6', 1.8, (p) => p.ellipse(0, -18, rx, ry, 0, 0, Math.PI * 2));
  },
  picture(c) {
    rr(c, -45, -32, 92, 70, 7, alpha(SHADOW, 0.25));
    rr(c, -46, -36, 92, 72, 7, fade(c, -46, -36, 46, 36, '#F9DE9A', '#E9BC6A', '#CF9A54')); rr(c, -39, -29, 78, 58, 3, '#FFFDF6');
    c.save(); rr(c, -35, -25, 70, 50, 2); c.clip();
    c.fillStyle = fade(c, 0, -25, 0, 25, '#9BD3EE', '#E6F5EE'); c.fillRect(-35, -25, 70, 50);
    for (const [k, colour] of ['#F29A9A', '#F7C27C', '#F9E48E', '#A9DDA6', '#8FC4EC', '#BBA6E6'].entries()) line(c, colour, 3, (p) => p.arc(-4, 18, 34 - k * 2.8, Math.PI, Math.PI * 2));
    dot(c, -22, 26, 34, '#A8D994', 16); dot(c, 24, 28, 32, '#8CC98C', 18);
    rr(c, 12, 0, 16, 13, 1.5, '#FFF3E0'); shape(c, '#EE8F9E', (p) => { p.moveTo(9, 1); p.lineTo(20, -8); p.lineTo(31, 1); }); rr(c, 18, 6, 5, 7, 1.5, '#A97C66');
    for (const [x, y] of [[-26, 16], [-17, 19], [-8, 17]]) dot(c, x, y, 1.8, '#FFD04D');
    c.restore();
  },
  poster(c) {
    c.rotate(-0.02);
    rr(c, -30, -40, 62, 86, 3, alpha(SHADOW, 0.22)); rr(c, -31, -43, 62, 86, 3, fade(c, 0, -43, 0, 43, '#4F5FA6', '#8B78C8', '#F0A6BC'));
    const next = scatter(206); for (let i = 0; i < 20; i++) dot(c, -27 + next() * 54, -39 + next() * 60, 0.6 + next() * 1.1, '#FFF6D8');
    // A cat in a rocket, off to the moon.
    dot(c, 18, -29, 8, '#FFF0C0'); dot(c, 16, -31, 1.8, '#EBD79A'); dot(c, 21, -27, 1.3, '#EBD79A');
    c.save(); c.translate(-3, 2); c.rotate(0.3);
    for (const [r, colour] of [[9, '#FFB05E'], [5.5, '#FFE48A']]) shape(c, colour, (p) => { p.moveTo(-r * 0.7, 20); p.quadraticCurveTo(0, 20 + r * 2.4, r * 0.7, 20); });
    for (const s of [-1, 1]) shape(c, '#EE8F9E', (p) => { p.moveTo(s * 10, 6); p.quadraticCurveTo(s * 21, 12, s * 18, 24); p.lineTo(s * 8, 19); });
    shape(c, fade(c, -13, 0, 13, 0, '#FFFFFF', '#DCD6F0'), (p) => { p.moveTo(0, -31); p.bezierCurveTo(17, -14, 14, 8, 9, 21); p.lineTo(-9, 21); p.bezierCurveTo(-14, 8, -17, -14, 0, -31); });
    dot(c, 0, -4, 9.6, '#F6CF7A'); dot(c, 0, -4, 7.8, '#BFE3F2');
    for (const s of [-1, 1]) shape(c, '#F2A95E', (p) => { p.moveTo(s * 5.6, -4); p.lineTo(s * 5.4, -11.5); p.lineTo(s * 0.6, -7); }); dot(c, 0, -3, 5.8, '#F2A95E', 5); for (const s of [-1, 1]) dot(c, s * 2.2, -3.6, 0.9, PLUM); dot(c, 0, -1.6, 0.9, '#E0697C');
    c.restore();
    c.fillStyle = '#FFF6E8'; c.font = "700 7.4px ui-rounded, 'Arial Rounded MT Bold', sans-serif"; c.textAlign = 'center'; c.fillText('TO THE MOON!', 0, 37);
    for (const [x, y, a] of [[-28, -40, -0.7], [28, -40, 0.7]]) { c.save(); c.translate(x, y); c.rotate(a); rr(c, -7, -3, 14, 6, 1, 'rgba(255,246,210,0.85)'); c.restore(); }
  },
  // Everyone's favourite: a duck wearing a lampshade.
  lamp(c) {
    const down = '#FFD35C';
    under(c, 26);
    for (const s of [-1, 1]) { rr(c, s * 8 - 1.8, -14, 3.6, 12, 1.8, '#F2A04B'); dot(c, s * 9 + 2, -2, 7, '#F2A04B', 3); }
    shape(c, darker(down, 0.1), (p) => { p.moveTo(-16, -34); p.quadraticCurveTo(-34, -42, -31, -52); p.quadraticCurveTo(-22, -48, -12, -42); });
    ball(c, 0, -30, 22, down, 18); shape(c, darker(down, 0.12), (p) => { p.moveTo(-15, -36); p.quadraticCurveTo(-13, -18, 7, -23); p.quadraticCurveTo(7, -36, -15, -36); });
    rr(c, 1, -62, 15, 28, 7, down); ball(c, 10, -64, 15, down);
    shape(c, '#F2934B', (p) => { p.moveTo(22, -67); p.quadraticCurveTo(37, -65, 35, -59); p.quadraticCurveTo(28, -56, 21, -58); }); line(c, '#D67A3C', 1.2, (p) => { p.moveTo(23, -62); p.lineTo(34, -61); });
    dot(c, 14, -67, 2.6, PLUM); dot(c, 13.2, -68, 0.9, '#FFFFFF'); dot(c, 8, -60, 3.2, 'rgba(244,130,120,0.5)', 2.2);
    rr(c, -13, -47, 27, 6, 3, '#EE8F9E');
    shape(c, fade(c, -26, 0, 34, 0, '#FFF3E6', '#F9C4D2', '#DD95AC'), (p) => { p.moveTo(-9, -126); p.lineTo(19, -126); p.lineTo(35, -82); p.quadraticCurveTo(5, -74, -25, -82); });
    for (const [x, y] of [[-10, -88], [6, -86], [22, -89], [-4, -102], [15, -103], [4, -117]]) dot(c, x, y, 3, 'rgba(255,255,255,0.85)');
    for (let i = 0; i < 9; i++) dot(c, -24 + i * 7.3, -79 + Math.sin((i / 8) * Math.PI) * 4.4, 3, '#FFF6E8');
  },
};
// The room each painting needs round its anchor: left and right, up, and down.
const BOX = { rug: [100, 30, 30], armchair: [66, 124, 10], beanbag: [58, 84, 10], quilt: [52, 64, 8], tv: [68, 148, 10], music: [50, 108, 8],
  dollshouse: [62, 134, 8], train: [102, 48, 16], picture: [52, 44, 44], poster: [42, 52, 52], lamp: [42, 132, 8], ...TREASURE_BOX };

const still = (ctx, id, x, y) => {
  const [side, up, down] = BOX[id];
  sprite(ctx, `thing-${id}`, x - side, y - up, side * 2, up + down, (c) => {
    c.translate(side, up);
    PAINT[id](c);
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (id !== 'rug') grain(c, side * 6, (up + down) * 3, 210, 0.025);
  }, 3);
};

// A cartoon: a happy cloud over some hills, and a bouncing rabbit who never stops.
function cartoon(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y); rr(ctx, -45, -113, 70, 54, 12); ctx.clip();
  ctx.fillStyle = fade(ctx, 0, -113, 0, -59, '#8FD4F2', '#FFF0D0'); ctx.fillRect(-45, -113, 70, 54);
  const slide = (t * 16) % 60;
  for (let k = -1; k < 3; k++) { dot(ctx, k * 60 - slide, -58, 34, '#A9DDA0', 15); dot(ctx, k * 60 + 30 - slide * 1, -56, 30, '#8ACB92', 12); }
  const cx = -30 + ((t * 7) % 90) - 10; for (const [dx, r] of [[-8, 5], [0, 7.5], [8, 5]]) dot(ctx, cx + dx, -100, r, '#FFFFFF'); face(ctx, cx, -101, 0.55);
  const hop = Math.abs(Math.sin(t * 4)), ry = -68 - hop * 14;
  ctx.save(); ctx.translate(-10, ry); ctx.scale(1 + (1 - hop) * 0.1, 0.92 + hop * 0.12);
  for (const s of [-1, 1]) { dot(ctx, s * 3.6, -15, 2.6, '#F6EFFA', 8); dot(ctx, s * 3.6, -15, 1.2, PINK, 5.4); }
  dot(ctx, 0, 0, 8.6, '#F6EFFA', 8); dot(ctx, 0, -5, 7, '#FFFFFF'); face(ctx, 0, -6, 0.6); ctx.restore();
  // The picture flickers a little, as an old set does.
  ctx.fillStyle = `rgba(255,255,255,${0.05 + 0.05 * Math.sin(t * 23)})`; ctx.fillRect(-45, -113, 70, 54);
  ctx.restore();
}

function record(ctx, x, y, t, on) {
  dot(ctx, x - 5, y - 83, 29, '#5C5478', 6); dot(ctx, x - 5, y - 83, 19, '#7A7098', 4); dot(ctx, x - 5, y - 83, 9, PINK, 2.2);
  const a = on ? t * 4 : 0.6; dot(ctx, x - 5 + Math.cos(a) * 23, y - 83 + Math.sin(a) * 4.6, 2.6, 'rgba(255,255,255,0.7)', 1);
  line(ctx, '#8C82A8', 3, (p) => { p.moveTo(x + 34, y - 80); p.lineTo(x + 34, y - 95); p.lineTo(x + (on ? 13 : 26), y - 86); }); ball(ctx, x + 34, y - 96, 4, '#F6CF7A');
  if (!on) return;
  for (let i = 0; i < 4; i++) {
    const p = (t * 0.4 + i / 4) % 1, nx = x - 14 + i * 11 + Math.sin(p * 7 + i) * 8, ny = y - 92 - p * 62, colour = [PINK, SKY, '#F2B25E', '#8CC99A'][i];
    ctx.save(); ctx.globalAlpha *= Math.sin(p * Math.PI); ctx.translate(nx, ny); ctx.rotate(Math.sin(p * 5 + i) * 0.25);
    dot(ctx, 0, 0, 4, colour, 3.2); rr(ctx, 2.4, -15, 2, 16, 1, colour); if (i % 2) { dot(ctx, 11, -2, 4, colour, 3.2); rr(ctx, 13.4, -17, 2, 16, 1, colour); rr(ctx, 2.4, -17, 13, 3.4, 1, colour); } else rr(ctx, 2.6, -15, 7, 3, 1.5, colour);
    ctx.restore();
  }
}

// An engine and two carriages, one behind another round the track, past a hill with a tree on it.
function drawTrain(ctx, x, y, t, on) {
  const lead = on ? t * 1.15 : 0.9;
  const cars = [0, 1, 2].map((k) => { const a = lead - k * 0.36; return { k, a, cx: Math.cos(a) * 78, cy: -18 + Math.sin(a) * 16 }; });
  const car = ({ k, a, cx, cy }) => {
    const way = Math.sin(a) > 0 ? -1 : 1, squash = 0.55 + 0.45 * Math.abs(Math.sin(a)), colour = ['#EE8F9E', '#8FC7E0', '#FFD07A'][k];
    ctx.save(); ctx.translate(x + cx, y + cy); ctx.scale(way * squash, 1);
    for (const w of [-8, 7]) dot(ctx, w, 0, 4, '#6E6590');
    rr(ctx, -13, -14, 26, 13, 4, fade(ctx, 0, -14, 0, -1, lighter(colour, 0.35), colour));
    if (k === 0) { rr(ctx, -13, -25, 13, 14, 3, colour); rr(ctx, -15, -27, 17, 4, 2, darker(colour, 0.2)); rr(ctx, -10, -21, 7, 6, 1.5, '#FFF3E0'); rr(ctx, 4, -21, 5, 8, 1.5, '#6E6590'); ball(ctx, 13, -7, 3, '#FFE08A'); }
    else { dot(ctx, -5, -15, 4.4, k === 1 ? '#D9AE8A' : '#F7B9C8'); dot(ctx, 5, -15, 4.4, k === 1 ? '#FFF6E8' : '#A9DDB4'); }
    ctx.restore();
  };
  const back = cars.filter((c) => Math.sin(c.a) < 0), front = cars.filter((c) => Math.sin(c.a) >= 0);
  back.forEach(car);
  sprite(ctx, 'train-hill', x - 36, y - 60, 72, 52, (c) => {
    c.translate(36, 46); dot(c, 0, -2, 32, '#8CC98C', 11); dot(c, -5, -6, 24, '#A8DC9E', 9);
    rr(c, 11, -20, 4, 14, 2, '#A97C66'); ball(c, 13, -27, 10, '#7DBE8C'); ball(c, 7, -22, 7, '#92CF98');
    rr(c, -20, -19, 18, 13, 2, '#FFF3E0'); shape(c, '#F2A07E', (p) => { p.moveTo(-23, -18); p.lineTo(-11, -27); p.lineTo(1, -18); }); rr(c, -14, -14, 6, 8, 2, '#8FC7E0');
  }, 3);
  front.forEach(car);
  if (!on) return;
  const e = cars[0], way = Math.sin(e.a) > 0 ? -1 : 1;
  for (let i = 0; i < 4; i++) { const p = (t * 0.9 + i / 4) % 1; dot(ctx, x + e.cx + way * (6 - p * 22), y + e.cy - 23 - p * 20, 2.5 + p * 5, `rgba(255,255,255,${0.8 * (1 - p)})`); }
}

const BULBS = ['#FF9FB2', '#FFD66E', '#8FDCA8', '#8CC8F4', '#C9A6F4'];
function twinkle(ctx, x, y, t, evening) {
  const at = (i) => ({ x: x - 92 + i * (184 / 12), y: y - 17 + Math.abs(Math.sin((i / 12) * Math.PI * 3)) * 22 });
  line(ctx, '#7FB08C', 2, (p) => { for (let i = 0; i <= 48; i++) { const q = at(i / 4); i ? p.lineTo(q.x, q.y) : p.moveTo(q.x, q.y); } });
  for (let i = 0; i <= 12; i++) {
    const q = at(i), bright = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.9), colour = BULBS[i % 5];
    ctx.save(); ctx.globalCompositeOperation = 'screen'; halo(ctx, q.x, q.y + 7, 13 + 13 * evening, colour, (0.3 + 0.45 * evening) * (0.35 + bright * 0.65)); ctx.restore();
    rr(ctx, q.x - 2, q.y - 1, 4, 4, 1.4, '#6FA07C'); dot(ctx, q.x, q.y + 7, 3.9, lighter(colour, 0.15 + bright * 0.5), 5.2);
  }
}

const glow = (ctx, x, y, r, colour, strength) => { ctx.save(); ctx.globalCompositeOperation = 'screen'; halo(ctx, x, y, r, colour, strength); ctx.restore(); };
export function drawThing(ctx, id, x, y, { t = 0, on = false, evening = 0, gold = false, look = null } = {}) {
  const card = postcardOf(id);
  if (card) { drawPostcard(ctx, card, x, y, card.w, { gold, t }); return; }
  if (id !== 'lights') still(ctx, id, x, y);
  if (id === 'music') record(ctx, x, y, t, on);
  if (id === 'treasure-kitten') kittenPhoto(ctx, x, y, look);
  if (id === 'train') drawTrain(ctx, x, y, t, on);
  drawThingLight(ctx, id, x, y, { t, on, evening });
}
// Only the parts that give out light. A room that dims in the evening draws these again on top,
// or its dimming would put them out.
export function drawThingLight(ctx, id, x, y, { t = 0, on = false, evening = 0 }) {
  if (id === 'lights') twinkle(ctx, x, y, t, evening);
  if (id === 'tv' && on) { cartoon(ctx, x, y, t); glow(ctx, x - 10, y - 86, 90 + 40 * evening, '#A8D8F4', 0.14 + 0.3 * evening + 0.03 * Math.sin(t * 9)); }
  if (id === 'lamp' && evening > 0) { glow(ctx, x + 5, y - 88, 140, '#FFC070', 0.62 * evening); glow(ctx, x + 5, y - 98, 46, '#FFE9B0', 0.85 * evening); }
  if (id === 'treasure-duckling' && evening > 0) { glow(ctx, x, y - 84, 110, '#FFC95E', 0.6 * evening); glow(ctx, x, y - 84, 40, '#FFF0B8', 0.75 * evening); }
}

// Any of them small, in the middle of a box `size` across: for the lists and the phone.
const EXTENT = { rug: [184, -20, 22], armchair: [118, -117, 2], beanbag: [98, -76, 4], quilt: [90, -58, 2], tv: [124, -144, 2], music: [88, -100, 2],
  dollshouse: [114, -127, 2], train: [194, -46, 10], picture: [94, -37, 38], poster: [66, -45, 45], lights: [192, -20, 22], lamp: [66, -127, 2], ...TREASURE_EXTENT };
export function drawThingIcon(ctx, id, x, y, size, t = 0, gold = false, look = null) {
  const card = postcardOf(id);
  if (card) { drawPostcard(ctx, card, x, y, size, { gold, t }); return; }
  const [w, top, bottom] = EXTENT[id], s = Math.min(size / w, size / (bottom - top));
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  drawThing(ctx, id, id === 'lamp' ? -4 : 0, -(top + bottom) / 2, { t, look });
  ctx.restore();
}
