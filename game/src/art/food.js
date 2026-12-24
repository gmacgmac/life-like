// The food you make abroad (D156), painted soft: every filling, flavour and topping on its own, the
// finished crêpe, churros and gelato, and the four lunches in the staff room. Each is drawn round
// x, with y where it stands; ingredients are drawn round their middle.

import { SHADOW, alpha, lighter, darker, rr, dot, ball, fade, scatter } from './paint.js';

export const FLAVOUR = { strawberry: '#F7A6BA', choc: '#A67660', 'lemon-ice': '#FBE48C', pistachio: '#B9D993' };
export const CHOCOLATE = '#8A5A48', GOLDEN = '#F1C27C';
const SPRINKLES = ['#F08FAE', '#7FB4E6', '#FFD36E', '#7CCBA6', '#B79BE8'];
const line = (c, colour, width, path) => { c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); path(c); c.stroke(); };
const shape = (c, colour, path) => { c.fillStyle = colour; c.beginPath(); path(c); c.closePath(); c.fill(); };

function strawberry(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  shape(c, fade(c, -8, -8, 7, 9, '#FFA3A3', '#F0697A', '#D9506B'), (p) => { p.moveTo(0, 11); p.bezierCurveTo(-13, 2, -12, -9, -4, -8); p.quadraticCurveTo(0, -6, 4, -8); p.bezierCurveTo(12, -9, 13, 2, 0, 11); });
  for (const [a, b] of [[-5, -2], [0, 1], [5, -2], [-3, 4], [3, 5]]) dot(c, a, b, 0.9, '#FFE9A8', 1.4);
  for (const a of [-1, 0, 1]) { c.save(); c.translate(0, -8); c.rotate(a * 0.9); dot(c, 0, -2, 2.2, '#7CC48C', 4.4); c.restore(); }
  c.restore();
}
function slice(c, x, y, r, kind) {
  if (kind === 'banana') { dot(c, x, y + 1.4, r, '#DDA848', r * 0.92); dot(c, x, y, r * 0.88, '#FFF3C6', r * 0.8); for (const a of [0, 2.1, 4.2]) dot(c, x + Math.cos(a) * r * 0.26, y + Math.sin(a) * r * 0.22, r * 0.1, '#C99B5A'); return; }
  dot(c, x, y, r, '#F6C93F'); dot(c, x, y, r * 0.86, '#FFF6C9');
  for (let k = 0; k < 7; k++) { c.save(); c.translate(x, y); c.rotate(k * 0.898); shape(c, '#FCE06B', (p) => { p.moveTo(0, -r * 0.1); p.lineTo(r * 0.27, -r * 0.7); p.quadraticCurveTo(0, -r * 0.84, -r * 0.27, -r * 0.7); }); c.restore(); }
}
// A pinch of something, scattered over a patch rx by ry.
function pinch(c, kind, x, y, rx, ry, n, seed = 5) {
  const next = scatter(seed);
  for (let i = 0; i < n; i++) {
    const a = next() * 6.28, d = Math.sqrt(next()), px = x + Math.cos(a) * d * rx, py = y + Math.sin(a) * d * ry;
    if (kind === 'sugar') dot(c, px, py, 1 + next(), '#FFFFFF');
    else if (kind === 'cinnamon') dot(c, px, py, 0.9 + next() * 0.8, i % 2 ? '#B87850' : '#9A5F42');
    else if (kind === 'nuts') { c.save(); c.translate(px, py); c.rotate(next() * 3); dot(c, 0, 0, 3.2, '#C98F5C', 2.1); dot(c, -0.6, -0.5, 1.8, '#F2CC96', 1); c.restore(); }
    else { c.save(); c.translate(px, py); c.rotate(next() * 3); rr(c, -2.8, -1.1, 5.6, 2.2, 1.1, SPRINKLES[i % 5]); c.restore(); }
  }
}

const bowl = (c, colour) => { dot(c, 0, 15, 20, alpha(SHADOW, 0.22), 4); shape(c, fade(c, 0, 0, 0, 16, lighter(colour, 0.4), colour), (p) => { p.moveTo(-20, 0); p.quadraticCurveTo(-17, 17, 0, 17); p.quadraticCurveTo(17, 17, 20, 0); }); };
const heap = (c, colour) => shape(c, fade(c, 0, -14, 0, 4, lighter(colour, 0.45), colour), (p) => { p.moveTo(-17, 1); p.quadraticCurveTo(-8, -16, 0, -16); p.quadraticCurveTo(9, -15, 17, 1); });
const tub = (c, colour) => { dot(c, 0, 16, 22, alpha(SHADOW, 0.22), 4); ball(c, -7, -2, 11, colour); ball(c, 8, -3, 10, colour); ball(c, 0, -8, 11, colour); rr(c, -21, 0, 42, 17, [4, 4, 9, 9], fade(c, 0, 0, 0, 17, '#FFFFFF', '#DED3E8')); };

const INGREDIENT = {
  strawberries(c) { strawberry(c, -9, 3, 1); strawberry(c, 10, 4, 0.95); strawberry(c, 0, -7, 1.05); },
  banana(c) {
    shape(c, fade(c, 0, -14, 0, 12, '#FFE98F', '#F2C24E'), (p) => { p.moveTo(-19, -9); p.quadraticCurveTo(-6, 9, 18, -4); p.quadraticCurveTo(21, 1, 17, 6); p.quadraticCurveTo(-8, 22, -22, -6); });
    dot(c, -20.5, -8.5, 2.6, '#9A7352'); slice(c, 5, -9, 8, 'banana');
  },
  chocolate(c) { for (const [k, x, y] of [[0, -15, -3], [1, 1, -3], [2, -15, 9], [3, 1, 9], [4, -7, -15]]) { rr(c, x, y + 1.5, 15, 11, 3, darker(CHOCOLATE, 0.3)); rr(c, x, y, 15, 11, 3, lighter(CHOCOLATE, 0.05 + (k % 2) * 0.08)); rr(c, x + 3, y + 2, 9, 3, 1.5, 'rgba(255,240,220,0.35)'); } },
  lemon(c) { ball(c, -8, 4, 11, '#FADB55', 9); dot(c, -19, 4, 2.4, '#F2C93E'); slice(c, 8, -3, 11, 'lemon'); },
  sugar(c) { bowl(c, '#F7B6C8'); heap(c, '#F3EDF8'); pinch(c, 'sugar', 0, -6, 11, 6, 22); },
  cinnamon(c) { for (const [y, r] of [[7, 0.1], [-3, -0.18]]) { c.save(); c.translate(0, y); c.rotate(r); rr(c, -19, -5, 38, 10, 5, fade(c, 0, -5, 0, 5, '#D99A6C', '#A8684A')); line(c, 'rgba(255,230,200,0.5)', 1.4, (p) => { p.moveTo(-15, -2); p.lineTo(13, -2); }); dot(c, 17, 0, 4, '#8E5840', 4.4); dot(c, 17, 0, 2, '#D99A6C'); c.restore(); } pinch(c, 'cinnamon', 0, 14, 20, 3, 16); },
  sprinkles(c) { bowl(c, '#A8D8F0'); heap(c, '#FFE6EE'); pinch(c, 'sprinkles', 0, -5, 13, 7, 34); },
  nuts(c) { bowl(c, '#C7E3B8'); heap(c, '#D9A878'); pinch(c, 'nuts', 0, -5, 13, 7, 22); },
  strawberry(c) { tub(c, FLAVOUR.strawberry); }, choc(c) { tub(c, FLAVOUR.choc); }, 'lemon-ice'(c) { tub(c, FLAVOUR['lemon-ice']); }, pistachio(c) { tub(c, FLAVOUR.pistachio); },
  wafer(c) { c.save(); c.rotate(0.5); wafer(c, 0, 18, 1.25); c.restore(); },
  cherry(c) { cherry(c, -6, 6, 9); cherry(c, 8, 8, 8); },
  sauce(c) { rr(c, -10, -6, 20, 24, 7, fade(c, -10, 0, 10, 0, lighter(CHOCOLATE, 0.35), CHOCOLATE)); shape(c, '#FFE0B0', (p) => { p.moveTo(-8, -6); p.lineTo(-2, -20); p.lineTo(2, -20); p.lineTo(8, -6); }); rr(c, -6, 1, 12, 9, 3, '#FFF6E8'); dot(c, 0, 5.5, 2.4, CHOCOLATE); },
};
export function drawIngredient(ctx, id, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); INGREDIENT[id](ctx); ctx.restore(); }

function wafer(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -4.5, -34, 9, 36, 4, fade(c, -4, 0, 4, 0, '#FBDDA6', '#D9A064'));
  for (let k = 0; k < 6; k++) line(c, 'rgba(160,100,60,0.35)', 1.2, (p) => { p.moveTo(-4, -28 + k * 5.4); p.lineTo(4, -31 + k * 5.4); });
  c.restore();
}
function cherry(c, x, y, r) {
  line(c, '#8FA56A', 1.8, (p) => { p.moveTo(x, y - r * 0.8); p.quadraticCurveTo(x + 2, y - r * 2, x + 7, y - r * 2.4); });
  ball(c, x, y, r, '#E4526A'); dot(c, x - r * 0.35, y - r * 0.4, r * 0.2, 'rgba(255,255,255,0.85)');
}
function plate(c, w) { dot(c, 0, 3, w + 4, alpha(SHADOW, 0.24), 8); dot(c, 0, -2, w, '#E6DDEE', 9.5); dot(c, 0, -4, w, '#FFFFFF', 9); dot(c, 0, -4.5, w * 0.74, '#F6F0F8', 6); }
// Drips and blobs round a messy one.
function splat(c, colour, w, seed) { const next = scatter(seed); for (let i = 0; i < 9; i++) dot(c, (next() - 0.5) * w * 2, -next() * 7, 3 + next() * 7, i % 3 ? colour : lighter(colour, 0.3), 2 + next() * 3); }

// What a crêpe, a cone of churros and a gelato look like when they are done. `special` says what
// went in and how well it went: a messy one slumps and drips, but it is still food.
const FOOD = {
  'cafe-paris'(c, { picked, result }) {
    const messy = result === 'messy';
    plate(c, 62); if (messy) splat(c, picked.includes('chocolate') ? CHOCOLATE : GOLDEN, 50, 8);
    c.save(); c.translate(0, -8); if (messy) { c.rotate(0.1); c.scale(1.1, 0.72); } else if (result === 'nearly') c.scale(1.05, 0.93);
    // The fillings peep out along the top of the fold.
    for (let n = 0; n < 5; n++) {
      const id = picked[n % 2], x = -34 + n * 17, y = -48 - Math.sin((n / 4) * Math.PI) * 7;
      if (id === 'strawberries') strawberry(c, x, y, 1.05); else if (id === 'chocolate') { rr(c, x - 7, y - 7, 14, 16, 4, lighter(CHOCOLATE, 0.08)); rr(c, x - 4, y - 5, 8, 3, 1.5, 'rgba(255,240,220,0.4)'); } else slice(c, x, y, 10.5, id);
    }
    const fold = (dx, dy, colours) => shape(c, fade(c, -40, -50, 40, 0, ...colours), (p) => { p.moveTo(-46 + dx, -42 + dy); p.quadraticCurveTo(dx, -58 + dy, 46 + dx, -42 + dy); p.quadraticCurveTo(30 + dx, -14 + dy, 5 + dx, 2); p.quadraticCurveTo(dx, 5, -5 + dx, 2); p.quadraticCurveTo(-30 + dx, -14 + dy, -46 + dx, -42 + dy); });
    fold(3, 3, ['#E2A864', '#C98650']); fold(0, 4, ['#FFEBBE', '#F6CE8C', '#E3A766']);
    // Browned along its edges, where it was thinnest in the pan.
    line(c, 'rgba(196,124,72,0.55)', 2.6, (p) => { p.moveTo(-44, -37); p.quadraticCurveTo(0, -53, 44, -37); });
    line(c, 'rgba(196,124,72,0.35)', 2, (p) => { p.moveTo(-41, -33); p.quadraticCurveTo(0, -48, 41, -33); });
    const next = scatter(12); for (let i = 0; i < 18; i++) { const y = -36 + next() * 26, wide = 32 + y * 0.72 + 6; dot(c, (next() - 0.5) * 2 * Math.max(6, wide), y, 1.6 + next() * 2.6, 'rgba(190,120,70,0.35)', 1.2 + next() * 1.6); }
    for (const [from, bend] of [[-15, -8], [16, 11]]) line(c, 'rgba(190,120,70,0.38)', 2, (p) => { p.moveTo(from, -43); p.quadraticCurveTo(bend, -20, 1, -2); });
    if (picked.includes('chocolate')) line(c, CHOCOLATE, 3.4, (p) => { p.moveTo(-32, -36); for (let k = 0; k < 6; k++) p.quadraticCurveTo(-24 + k * 11, k % 2 ? -44 : -16, -20 + k * 10, k % 2 ? -34 + k : -26 + k); });
    pinch(c, 'sugar', 0, -28, 26, 13, 26, 3);
    c.restore();
  },
  churros(c, { picked, result }) {
    const messy = result === 'messy', deep = messy ? 46 : result === 'nearly' ? 32 : 26;
    dot(c, 0, 2, 40, alpha(SHADOW, 0.24), 6); if (messy) splat(c, CHOCOLATE, 48, 4);
    for (const [k, [x, lean, up]] of [[-17, -0.2, 78], [17, 0.2, 80], [-5, -0.05, 92], [8, 0.08, 86]].entries()) {
      c.save(); c.translate(x * 0.7, -26); c.rotate(lean + (messy ? (k - 1.5) * 0.12 : 0));
      churro(c, 0, 0, up); c.save(); c.beginPath(); c.rect(-12, -up - 6, 24, deep + 6); c.clip(); churro(c, 0, 0, up, true); c.restore();
      if (messy) for (const d of [-4, 5]) rr(c, d - 2, -up + deep - 4, 4, 10 + k * 3, 2, CHOCOLATE);
      pinch(c, picked[0], 0, -up + deep * 0.5, 7, deep * 0.5, picked[0] === 'nuts' ? 7 : 13, 20 + k); c.restore();
    }
    shape(c, fade(c, -30, 0, 30, 0, '#FFFFFF', '#FFF3DF', '#E9D3CC'), (p) => { p.moveTo(-31, -46); p.quadraticCurveTo(0, -36, 31, -46); p.lineTo(13, 0); p.quadraticCurveTo(0, 4, -13, 0); });
    c.save(); c.beginPath(); c.moveTo(-31, -46); c.quadraticCurveTo(0, -36, 31, -46); c.lineTo(13, 0); c.lineTo(-13, 0); c.closePath(); c.clip(); for (let k = 0; k < 5; k++) shape(c, k % 2 ? 'rgba(246,199,90,0.8)' : 'rgba(240,143,126,0.8)', (p) => { p.moveTo(-34 + k * 15, -50); p.lineTo(-27 + k * 15, -50); p.lineTo(-10 + k * 5.5, 4); p.lineTo(-13 + k * 5.5, 4); }); c.restore();
  },
  gelato(c, { picked, result }) {
    const messy = result === 'messy', [a, b, top] = picked, lean = messy ? 0.26 : result === 'nearly' ? 0.07 : 0;
    dot(c, 0, 2, 26, alpha(SHADOW, 0.24), 5); if (messy) splat(c, FLAVOUR[a], 40, 6);
    shape(c, fade(c, -20, 0, 20, 0, '#FFDFA8', '#EDB878', '#CE935C'), (p) => { p.moveTo(-23, -52); p.lineTo(23, -52); p.quadraticCurveTo(12, -18, 3, -1); p.quadraticCurveTo(0, 2, -3, -1); p.quadraticCurveTo(-12, -18, -23, -52); });
    c.save(); c.beginPath(); c.moveTo(-23, -52); c.lineTo(23, -52); c.lineTo(2, 0); c.lineTo(-2, 0); c.closePath(); c.clip(); for (let k = -3; k < 6; k++) for (const s of [-1, 1]) line(c, 'rgba(176,112,64,0.42)', 1.6, (p) => { p.moveTo(s * (-40 + k * 11), -56); p.lineTo(s * (-6 + k * 11), 0); }); c.restore();
    rr(c, -26, -58, 52, 10, 5, fade(c, 0, -58, 0, -48, '#FFE6B8', '#DBA368'));
    c.save(); c.translate(0, -56); c.rotate(lean);
    if (top === 'wafer') wafer(c, 13, -34, 1.1);
    for (const [k, id] of [b, a].entries()) {
      const y = -14 - k * 27, r = 25 - k * 2;
      ball(c, k * lean * 14, y, r, FLAVOUR[id], messy ? r * 0.82 : r); for (const s of [-1, 0, 1]) dot(c, s * 14 + k * lean * 14, y + r * (messy ? 0.72 : 0.82), 8, lighter(FLAVOUR[id], 0.12), 5.5);
      if (messy) for (const s of [-15, 4, 17]) rr(c, s - 3, y + 12, 6, 16 + ((s + 20) % 9), 3, FLAVOUR[id]);
    }
    const ty = messy ? -52 : -58;
    if (top === 'cherry') cherry(c, 0, ty - 9, 7.5);
    else if (top === 'sprinkles') pinch(c, 'sprinkles', 0, ty + 8, 17, 10, 24, 2);
    else if (top === 'sauce') { shape(c, CHOCOLATE, (p) => { p.moveTo(-20, ty + 15); p.quadraticCurveTo(-18, ty - 7, 0, ty - 7); p.quadraticCurveTo(18, ty - 7, 20, ty + 15); p.quadraticCurveTo(16, ty + 25, 12, ty + 13); p.quadraticCurveTo(7, ty + 30, 2, ty + 14); p.quadraticCurveTo(-4, ty + 24, -9, ty + 13); p.quadraticCurveTo(-15, ty + 27, -20, ty + 15); }); dot(c, -7, ty, 5, 'rgba(255,240,220,0.4)', 2.4); }
    c.restore();
  },
};
export function drawFood(ctx, special, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); FOOD[special.id](ctx, special); ctx.restore(); }

// One churro standing on y, ridged all the way up. `dipped` is the same one in chocolate.
export function churro(c, x, y, up, dipped = false) {
  const [light, mid, dark] = dipped ? ['#B98672', CHOCOLATE, '#6E4540'] : ['#FFDFA4', '#EDB26C', '#C98650'];
  rr(c, x - 9, y - up, 18, up, 9, fade(c, x - 9, 0, x + 9, 0, light, mid, dark));
  for (const [dx, colour] of [[-4, 'rgba(255,246,220,0.55)'], [0.5, alpha(dark, 0.55)], [5, alpha(dark, 0.45)]]) line(c, colour, 1.8, (p) => { p.moveTo(x + dx, y - up + 8); p.lineTo(x + dx, y - 7); });
}

// Today's lunches in the staff room.
const LUNCH = {
  sandwich(c) { plate(c, 26); for (const s of [-1, 1]) { shape(c, fade(c, 0, -30, 0, -6, '#F6D7A6', '#DDAA72'), (p) => { p.moveTo(s * 2, -7); p.lineTo(s * 20, -7); p.lineTo(s * 9, -29); }); shape(c, '#FFF3DA', (p) => { p.moveTo(s * 5, -9); p.lineTo(s * 16, -9); p.lineTo(s * 9.4, -23); }); line(c, '#FFC94D', 3, (p) => { p.moveTo(s * 5, -12); p.lineTo(s * 16, -12); }); line(c, '#8FCB8A', 2.4, (p) => { p.moveTo(s * 6, -15.5); p.lineTo(s * 14, -15.5); }); } },
  soup(c) { plate(c, 26); shape(c, fade(c, 0, -22, 0, -4, '#FFFFFF', '#CFE3F2'), (p) => { p.moveTo(-21, -21); p.quadraticCurveTo(-17, -4, 0, -4); p.quadraticCurveTo(17, -4, 21, -21); }); dot(c, 0, -21, 21, '#E3EEF6', 6); dot(c, 0, -20.5, 18, '#F08A5E', 4.6); dot(c, -5, -21, 7, '#FFC9A0', 1.6); dot(c, 5, -20, 2.4, '#7CC48C', 1.4); },
  potato(c) { plate(c, 26); dot(c, 0, -14, 20, '#B98457', 10); dot(c, 0, -16, 19, '#D9A877', 9.4); shape(c, '#FFF0B8', (p) => { p.moveTo(-12, -18); p.quadraticCurveTo(0, -31, 12, -18); p.quadraticCurveTo(0, -12, -12, -18); }); rr(c, -4, -27, 9, 6, 2, '#FFD861'); for (const x of [-6, 0, 6]) dot(c, x, -18, 1.4, '#7CC48C'); },
  apple(c) { dot(c, 0, 1, 14, alpha(SHADOW, 0.24), 3); shape(c, fade(c, -10, -24, 10, 0, '#FFA39A', '#E9606E'), (p) => { p.moveTo(0, -21); p.bezierCurveTo(-18, -28, -16, 0, -4, 0); p.quadraticCurveTo(0, -2, 4, 0); p.bezierCurveTo(16, 0, 18, -28, 0, -21); }); line(c, '#9C7060', 2.4, (p) => { p.moveTo(0, -20); p.quadraticCurveTo(0, -26, 2, -29); }); c.save(); c.translate(7, -26); c.rotate(-0.4); dot(c, 0, 0, 5.4, '#8FCB8C', 2.8); c.restore(); dot(c, -7, -15, 2.4, 'rgba(255,255,255,0.7)', 3.6); },
};
export function drawLunch(ctx, id, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); LUNCH[id](ctx); ctx.restore(); }
// Steam curling up from something hot.
export function steam(ctx, x, y, t, strength = 0.55) { for (const k of [-1, 0, 1]) { const p = (t * 0.45 + k * 0.33 + 1) % 1; line(ctx, `rgba(255,255,255,${strength * Math.sin(p * Math.PI)})`, 3.4, (q) => { q.moveTo(x + k * 8, y - p * 16); q.quadraticCurveTo(x + k * 8 + 5 * Math.sin(t * 2 + k), y - 8 - p * 16, x + k * 8, y - 16 - p * 18); }); } }
