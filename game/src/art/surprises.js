// The surprise boxes at work (D155): the box that wobbles, and what is inside when you open it.
// Everything here is painted round its own foot, so the animals can also run about the shop and the
// treasures for home can be made of the same things.

import { SHADOW, alpha, lighter, darker, rr, dot, ball, fade, sprite, scatter } from './paint.js';
import { star } from './decorations.js';

const DARK = '#4A3F5C', CARDBOARD = '#E8C39A', PINK = '#F4A7B8', DOWN = '#FFD95E', BEAK = '#F5A04E';
const shape = (c, fill, draw) => { c.fillStyle = fill; c.beginPath(); draw(c); c.closePath(); c.fill(); };
const line = (c, colour, width, draw) => { c.strokeStyle = colour; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.beginPath(); draw(c); c.stroke(); };
const eye = (c, x, y, r) => { dot(c, x, y, r, DARK, r * 1.12); dot(c, x + r * 0.3, y - r * 0.4, r * 0.36, '#FFFFFF'); };
const shutEye = (c, x, y, r) => line(c, DARK, r * 0.5, (p) => p.arc(x, y - r * 0.4, r, Math.PI * 0.15, Math.PI * 0.85));

// A round kitten facing you, sitting up. `sleepy` shuts its eyes; `paw` lifts one paw, 0 to 1.
const FUR = '#F2BE8E', CREAM = '#FFF4E4';
export function kitten(c, { t = 0, sleepy = false, paw = 0 } = {}) {
  line(c, darker(FUR, 0.08), 9, (p) => { p.moveTo(20, -8); p.quadraticCurveTo(46, -6, 40 + Math.sin(t * 2) * 5, -32); });
  shape(c, fade(c, 0, -46, 0, 0, lighter(FUR, 0.25), FUR), (p) => { p.moveTo(-24, -2); p.bezierCurveTo(-30, -36, -14, -48, 0, -48); p.bezierCurveTo(14, -48, 30, -36, 24, -2); p.quadraticCurveTo(0, 5, -24, -2); });
  dot(c, 0, -16, 13, CREAM, 15);
  dot(c, -12, -2, 9, CREAM, 5); if (paw < 0.1) dot(c, 12, -2, 9, CREAM, 5); else { line(c, FUR, 11, (p) => { p.moveTo(15, -26); p.quadraticCurveTo(28, -30, 28, -32 - paw * 24); }); dot(c, 28, -34 - paw * 24, 7, CREAM); }
  c.save(); c.translate(0, -58); c.rotate(Math.sin(t * 1.3) * 0.05 + (sleepy ? 0.1 : 0));
  for (const s of [-1, 1]) { shape(c, FUR, (p) => { p.moveTo(s * 25, -6); p.quadraticCurveTo(s * 27, -32, s * 21, -35); p.quadraticCurveTo(s * 11, -30, s * 5, -20); }); shape(c, '#F9C4C8', (p) => { p.moveTo(s * 21, -13); p.quadraticCurveTo(s * 22, -26, s * 19, -28); p.quadraticCurveTo(s * 13, -24, s * 10, -19); }); }
  dot(c, 0, 0, 29, fade(c, 0, -24, 0, 24, lighter(FUR, 0.3), FUR), 24);
  for (const [x, long] of [[-7, 9], [0, 12], [7, 9]]) line(c, darker(FUR, 0.18), 3.4, (p) => { p.moveTo(x, -21); p.lineTo(x * 0.8, -21 + long); });
  dot(c, 0, 9, 14, CREAM, 10);
  for (const s of [-1, 1]) { if (sleepy) shutEye(c, s * 12, 1, 5); else eye(c, s * 12, -1, 4.8); dot(c, s * 19, 8, 5, 'rgba(244,130,140,0.42)', 3); for (const k of [0, 1]) line(c, 'rgba(255,255,255,0.9)', 1.2, (p) => { p.moveTo(s * 18, 8 + k * 4); p.lineTo(s * 34, 5 + k * 7); }); }
  shape(c, '#EE8F9E', (p) => { p.moveTo(-3.4, 4); p.lineTo(3.4, 4); p.lineTo(0, 7.6); });
  line(c, DARK, 1.5, (p) => { p.moveTo(-6, 10); p.quadraticCurveTo(-3, 13, 0, 9.6); p.quadraticCurveTo(3, 13, 6, 10); });
  c.restore();
}

// A fluffy duckling, looking to the right. `call` opens its beak, 0 to 1.
export function duckling(c, { t = 0, call = 0, flap = 0 } = {}) {
  for (const s of [-1, 1]) { rr(c, s * 8 - 2, -10, 4, 10, 2, BEAK); dot(c, s * 8 + 3, -1, 7, BEAK, 3); }
  shape(c, darker(DOWN, 0.06), (p) => { p.moveTo(-18, -22); p.quadraticCurveTo(-36, -30, -33, -38); p.quadraticCurveTo(-24, -36, -14, -32); });
  ball(c, 0, -24, 24, DOWN, 20);
  c.save(); c.translate(-6, -28); c.rotate(-flap * 0.9); shape(c, darker(DOWN, 0.1), (p) => { p.moveTo(8, -4); p.quadraticCurveTo(-4, -10, -18, -2); p.quadraticCurveTo(-8, 12, 8, 7); }); c.restore();
  ball(c, 9, -52, 19, lighter(DOWN, 0.1));
  for (const a of [-0.5, 0, 0.45]) line(c, DOWN, 3, (p) => { p.moveTo(6, -69); p.quadraticCurveTo(5 + a * 8, -76, 6 + a * 18 + Math.sin(t * 3) * 1.4, -80); });
  shape(c, darker(BEAK, 0.12), (p) => { p.moveTo(24, -50); p.quadraticCurveTo(33, -48 + call * 7, 36, -47 + call * 9); p.quadraticCurveTo(30, -43 + call * 6, 23, -45); });
  shape(c, BEAK, (p) => { p.moveTo(24, -56); p.quadraticCurveTo(36, -55 - call * 4, 39, -50 - call * 5); p.quadraticCurveTo(32, -47, 23, -49); });
  eye(c, 15, -56, 3.6); dot(c, 9, -47, 5, 'rgba(248,140,110,0.45)', 3.4);
}

// A bath duck, shiny and smiling. `size` 1 is a small one, about 40 across.
export function rubberDuck(c, x, y, size = 1, facing = 1) {
  sprite(c, `rubber-duck-${size}-${facing}`, x - 28 * size, y - 46 * size, 56 * size, 50 * size, (s) => {
    s.scale(size, size); s.translate(28, 46); s.scale(facing, 1);
    shape(s, fade(s, 0, -26, 0, 1, '#FFE57E', '#FFD23F', '#EDAF2E'), (p) => { p.moveTo(-23, -20); p.quadraticCurveTo(-18, -14, -8, -17); p.quadraticCurveTo(14, -24, 21, -11); p.bezierCurveTo(23, 3, -4, 2, -8, 1); p.bezierCurveTo(-24, 0, -23, -12, -23, -20); });
    shape(s, '#F2B632', (p) => { p.moveTo(-11, -12); p.quadraticCurveTo(-2, -16, 7, -10); p.quadraticCurveTo(2, -2, -11, -12); });
    dot(s, 9, -27, 14, fade(s, 0, -41, 0, -13, '#FFEE9C', '#FFD23F', '#F2B632'));
    shape(s, '#F58A46', (p) => { p.moveTo(20, -30); p.quadraticCurveTo(29, -31, 28, -26); p.quadraticCurveTo(26, -21, 19, -23); }); line(s, '#D46C30', 1, (p) => { p.moveTo(21, -26.5); p.quadraticCurveTo(25, -25, 27.5, -27); });
    eye(s, 14, -31, 2.7); dot(s, 10, -23, 3.2, 'rgba(244,120,90,0.5)', 2.2);
    s.save(); s.translate(3, -35); s.rotate(-0.5); dot(s, 0, 0, 4.2, 'rgba(255,255,255,0.85)', 2); s.restore(); dot(s, -11, -17, 4, 'rgba(255,255,255,0.55)', 1.6);
  }, 3);
}

// A teddy sitting down with its arms out, about 120 tall. `chair` spreads its lap into a seat.
const BEAR = '#D9A27A', TUM = '#F8E0C4';
export function teddy(c, chair = false) {
  const seat = chair ? 62 : 40;
  for (const s of [-1, 1]) { dot(c, s * seat * 0.72, -14, 21, fade(c, 0, -34, 0, 6, lighter(BEAR, 0.2), darker(BEAR, 0.08)), 17); }
  shape(c, fade(c, 0, -92, 0, 0, lighter(BEAR, 0.24), BEAR, darker(BEAR, 0.1)), (p) => { p.moveTo(-seat, -10); p.bezierCurveTo(-seat - 6, -66, -28, -88, 0, -88); p.bezierCurveTo(28, -88, seat + 6, -66, seat, -10); p.quadraticCurveTo(0, 6, -seat, -10); });
  dot(c, 0, -42, chair ? 33 : 25, TUM, chair ? 32 : 28);
  if (chair) { rr(c, -44, -36, 88, 30, 15, fade(c, 0, -36, 0, -6, lighter(BEAR, 0.4), lighter(BEAR, 0.06))); rr(c, -37, -34, 74, 9, 4.5, 'rgba(255,255,255,0.28)'); }
  for (const s of [-1, 1]) {
    line(c, chair ? lighter(BEAR, 0.08) : BEAR, chair ? 25 : 21, (p) => { p.moveTo(s * (chair ? 52 : 34), -62); p.quadraticCurveTo(s * (chair ? 68 : 58), -48, s * (chair ? 62 : 56), -26); });
    dot(c, s * (chair ? 52 : 34), -6, 14, lighter(BEAR, 0.12)); dot(c, s * (chair ? 52 : 34), -5, 8, TUM); for (const k of [-1, 0, 1]) dot(c, s * (chair ? 52 : 34) + k * 6, -15.5, 2.6, TUM);
  }
  const hy = -106;
  for (const s of [-1, 1]) { dot(c, s * 27, hy - 24, 14, BEAR); dot(c, s * 27, hy - 23, 8, '#F6C6B6'); }
  dot(c, 0, hy, 37, fade(c, 0, hy - 32, 0, hy + 32, lighter(BEAR, 0.32), BEAR), 32);
  dot(c, 0, hy + 11, 16, TUM, 12.5); dot(c, 0, hy + 5, 5.4, DARK, 4); dot(c, -1.4, hy + 3.6, 1.6, 'rgba(255,255,255,0.7)');
  line(c, DARK, 1.8, (p) => { p.moveTo(0, hy + 9); p.lineTo(0, hy + 13); p.moveTo(-7, hy + 13); p.quadraticCurveTo(-3, hy + 18, 0, hy + 13); p.quadraticCurveTo(3, hy + 18, 7, hy + 13); });
  for (const s of [-1, 1]) { eye(c, s * 15, hy - 4, 4.2); dot(c, s * 24, hy + 7, 5.4, 'rgba(240,120,120,0.35)', 3.6); }
  for (const s of [-1, 1]) shape(c, '#EE7F92', (p) => { p.moveTo(0, -73); p.quadraticCurveTo(s * 22, -86, s * 25, -72); p.quadraticCurveTo(s * 23, -58, 0, -71); }); ball(c, 0, -72, 6, '#F59CAA');
}

const FLOWERS = [[-26, -78, '#F59DB8'], [0, -92, '#FFD766'], [27, -80, '#C3A8EE'], [-13, -62, '#FF9F8E'], [14, -62, '#8FCBEF'], [-38, -58, '#FFD766'], [39, -56, '#F59DB8']];
export function blooms(c, lift = 0) {
  for (const [x, y] of FLOWERS) line(c, '#83BB85', 3, (p) => { p.moveTo(x * 0.16, -14); p.quadraticCurveTo(x * 0.4, y * 0.6, x, y - lift); });
  for (const [x, y, colour] of FLOWERS) {
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + x; dot(c, x + Math.cos(a) * 7.4, y - lift + Math.sin(a) * 7.4, 6.4, k % 2 ? colour : lighter(colour, 0.25)); }
    dot(c, x, y - lift, 5.4, colour === '#FFD766' ? '#F29A5E' : '#FFE59A');
  }
  for (const [x, y, a] of [[-20, -38, -0.8], [22, -38, 0.8], [2, -44, 0]]) { c.save(); c.translate(x, y); c.rotate(a); dot(c, 0, 0, 4.4, '#9AD09A', 11); c.restore(); }
}

function chocolates(c) {
  const next = scatter(156);
  shape(c, fade(c, 0, -96, 0, -40, '#F58FA4', '#D96A86'), (p) => { p.moveTo(-60, -40); p.lineTo(-64, -96); p.quadraticCurveTo(0, -110, 64, -96); p.lineTo(60, -40); });
  shape(c, '#FFE3E8', (p) => { p.moveTo(0, -56); p.bezierCurveTo(-30, -74, -12, -94, 0, -80); p.bezierCurveTo(12, -94, 30, -74, 0, -56); });
  rr(c, -66, -44, 132, 34, 12, fade(c, 0, -44, 0, -10, '#F9B0BE', '#DE7890')); rr(c, -58, -50, 116, 20, 8, '#FFF3E6');
  for (let i = 0; i < 7; i++) {
    const x = -48 + i * 16, colour = ['#8A5A48', '#F2DCC0', '#A8705A'][i % 3];
    dot(c, x, -44, 8.4, '#E8B8C4', 4); if (i % 2) ball(c, x, -51, 7.4, colour); else rr(c, x - 7, -59, 14, 14, 5, fade(c, 0, -59, 0, -45, lighter(colour, 0.3), colour));
    line(c, i % 3 === 1 ? '#A8705A' : '#FFF3E6', 1.6, (p) => { p.moveTo(x - 4, -53 + next()); p.lineTo(x + 4, -56); });
  }
}

// The thing itself, standing at (0, 0): in the open box, so its feet are out of sight.
const INSIDE = {
  kitten: (c, t) => { c.save(); c.scale(1.12, 1.12); kitten(c, { t, sleepy: true }); c.restore(); c.font = '700 17px ui-rounded, system-ui'; c.fillStyle = '#9A8DC8'; for (let k = 0; k < 2; k++) { const p = (t * 0.4 + k / 2) % 1; c.save(); c.globalAlpha *= Math.sin(p * Math.PI); c.fillText('z', 38 + p * 14, -78 - p * 30); c.restore(); } },
  duckling: (c, t) => { c.save(); c.translate(-4, 0); c.scale(1.2, 1.2); duckling(c, { t, call: Math.max(0, Math.sin(t * 5)), flap: Math.max(0, Math.sin(t * 5)) * 0.5 }); c.restore(); },
  ducks: (c, t) => { [[-50, -4, 1], [48, -6, -1], [-24, -12, 1], [24, -12, -1], [0, -6, 1], [-38, -34, 1], [36, -36, -1], [-12, -40, -1], [14, -44, 1], [0, -70, 1]].forEach(([x, y, f], i) => rubberDuck(c, x, y + Math.sin(t * 3 + i * 1.7) * 1.6, 1.1, f)); },
  teddy: (c) => { c.save(); c.scale(1.02, 1.02); teddy(c); c.restore(); },
  chocolates: (c) => chocolates(c),
  flowers: (c, t) => { c.save(); c.rotate(Math.sin(t * 1.4) * 0.02); c.scale(1.15, 1.15); shape(c, fade(c, 0, -56, 0, 0, '#FFFFFF', '#E4D6F2'), (p) => { p.moveTo(-34, -44); p.lineTo(0, -56); p.lineTo(34, -44); p.lineTo(8, 0); p.lineTo(-8, 0); }); blooms(c); shape(c, alpha('#F9D3DE', 0.94), (p) => { p.moveTo(-36, -40); p.quadraticCurveTo(0, -20, 36, -40); p.lineTo(8, 0); p.lineTo(-8, 0); }); rr(c, -13, -18, 26, 7, 3.5, '#EE7F92'); c.restore(); },
};

// The open box with its surprise coming up out of it. `up` runs 0 to 1 as it pops out.
export function drawSurprise(ctx, id, x, y, t, up = 1) {
  ctx.save(); ctx.translate(x, y);
  dot(ctx, 0, 2, 96, alpha(SHADOW, 0.28), 9);
  for (let k = 0; k < 7; k++) { const a = t * 0.5 + (k / 7) * Math.PI * 2, p = 0.5 + 0.5 * Math.sin(t * 2.6 + k * 2); ctx.save(); ctx.globalAlpha *= 0.35 + p * 0.55; star(ctx, Math.cos(a) * 122, -86 + Math.sin(a) * 76, 4 + p * 4, ['#FFD66E', '#F9B0C2', '#A9DDC4'][k % 3]); ctx.restore(); }
  sprite(ctx, 'surprise-back', -92, -86, 184, 60, (c) => { c.translate(92, 86); rr(c, -74, -64, 148, 38, 5, fade(c, 0, -64, 0, -26, '#C39A74', '#A97F5E')); });
  ctx.save(); ctx.beginPath(); ctx.rect(-170, -260, 340, 240); ctx.clip(); ctx.translate(0, -34 + (1 - up) * 110); INSIDE[id](ctx, t); ctx.restore();
  sprite(ctx, 'surprise-front', -116, -84, 232, 90, (c) => {
    c.translate(116, 84);
    rr(c, -78, -60, 156, 62, 8, fade(c, 0, -60, 0, 2, lighter(CARDBOARD, 0.4), CARDBOARD, darker(CARDBOARD, 0.1)));
    for (const s of [-1, 1]) shape(c, fade(c, s * 78, -62, s * 112, -40, lighter(CARDBOARD, 0.2), lighter(CARDBOARD, 0.52)), (p) => { p.moveTo(s * 78, -58); p.lineTo(s * 108, -74); p.lineTo(s * 113, -34); p.lineTo(s * 78, -20); });
    shape(c, fade(c, 0, -62, 0, -34, lighter(CARDBOARD, 0.6), lighter(CARDBOARD, 0.24)), (p) => { p.moveTo(-78, -60); p.lineTo(78, -60); p.lineTo(88, -38); p.lineTo(-88, -38); });
    rr(c, 40, -24, 28, 17, 4, 'rgba(255,255,255,0.72)'); for (const k of [0, 1]) rr(c, 45, -19 + k * 5, 18 - k * 6, 2, 1, alpha(DARK, 0.4));
    star(c, -50, -16, 7, alpha('#C08A62', 0.6));
  }, 3);
  ctx.restore();
}

// The box shut and wobbling, hopping up now and then as if something is having a jump inside.
export function wobblyBox(ctx, x, y, t) {
  const beat = (t * 0.9) % 1, shake = beat < 0.55 ? Math.sin(beat * 40) * (0.55 - beat) : 0, hop = Math.max(0, Math.sin((beat / 0.3) * Math.PI)) * (beat < 0.3 ? 1 : 0);
  ctx.save(); ctx.translate(x, y);
  dot(ctx, 0, 2, 40 - hop * 6, alpha(SHADOW, 0.3), 6);
  ctx.translate(0, -hop * 11); ctx.rotate(shake * 0.24);
  sprite(ctx, 'surprise-box', -42, -72, 84, 76, (c) => {
    c.translate(42, 72);
    rr(c, -35, -56, 70, 57, 8, fade(c, 0, -56, 0, 1, lighter(CARDBOARD, 0.42), CARDBOARD, darker(CARDBOARD, 0.1)));
    rr(c, -38, -62, 76, 15, 6, fade(c, 0, -62, 0, -47, lighter(CARDBOARD, 0.6), lighter(CARDBOARD, 0.15))); rr(c, -7, -62, 14, 63, 2, alpha('#FFF6E8', 0.75));
    star(c, 0, -24, 14, '#FFD66E'); c.font = '800 17px ui-rounded, system-ui'; c.fillStyle = '#B07A3E'; c.textAlign = 'center'; c.fillText('?', 0, -17.5);
  }, 3);
  ctx.restore();
  for (let k = 0; k < 3; k++) { const p = (t * 0.8 + k / 3) % 1; ctx.save(); ctx.globalAlpha *= Math.sin(p * Math.PI); star(ctx, x - 40 + k * 40, y - 66 - p * 26, 5, ['#F9B0C2', '#FFD66E', '#A9DDC4'][k]); ctx.restore(); }
}

// The animal having a lovely time where it should not be, running up and down round x.
export function drawPet(ctx, id, x, y, t, span = 60) {
  const a = t * 1.1, way = Math.cos(a) > 0 ? 1 : -1, hop = Math.abs(Math.sin(t * 7)) * 7;
  ctx.save(); ctx.translate(x + Math.sin(a) * span, y);
  dot(ctx, 0, 1, 24, alpha(SHADOW, 0.28), 4);
  ctx.translate(0, -hop); ctx.scale(way * 0.74, 0.74);
  if (id === 'kitten') kitten(ctx, { t, paw: 0.5 + 0.5 * Math.sin(t * 6) }); else duckling(ctx, { t, call: Math.max(0, Math.sin(t * 6)), flap: Math.max(0, Math.sin(t * 9)) });
  ctx.restore();
  // Wool or splashes flying about after it.
  for (let k = 0; k < 4; k++) { const p = (t * 0.9 + k / 4) % 1, sx = x + Math.sin(a - 0.5) * span + (k - 1.5) * 15; ctx.save(); ctx.globalAlpha *= 1 - p; dot(ctx, sx, y - 8 - Math.sin(p * Math.PI) * 34, id === 'kitten' ? 3.6 : 4.4, id === 'kitten' ? [PINK, '#9CCFC0'][k % 2] : '#8CC8F0', 5); ctx.restore(); }
}
