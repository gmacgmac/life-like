// The tricky moment (D156): batter spreading in a hot pan, churros going down into the chocolate, a
// ball of gelato growing on the scoop. `level` is how far it has got, and 1 is the dotted line.
// Everything is drawn round x, y, about 230 across.

import { churro, FLAVOUR, CHOCOLATE, GOLDEN, steam } from './food.js';
import { SHADOW, alpha, lighter, rr, dot, ball, fade } from "./paint.js";

const line = (c, colour, width, path) => { c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); path(c); c.stroke(); };
// The dotted line to stop at, green while you are just right.
function dotted(c, right, path) { c.save(); line(c, alpha(SHADOW, 0.35), 5, path); c.setLineDash([2, 9]); line(c, right ? '#5FD39A' : '#FFFFFF', 4.5, path); c.restore(); }

const RING = 62;
function pan(c, { level, holding, right, t }) {
  dot(c, 4, 12, 112, alpha(SHADOW, 0.26), 104);
  c.save(); c.rotate(0.5); rr(c, 88, -13, 84, 26, 13, fade(c, 0, -13, 0, 13, '#E8B98F', '#B98A72')); dot(c, 156, 0, 5, '#9C7060'); c.restore();
  dot(c, 0, 0, 104, fade(c, -70, -80, 70, 90, '#A79CC4', '#6C6290')); dot(c, 0, 0, 95, fade(c, -60, -70, 60, 80, '#5E5580', '#77699C'));
  dot(c, -30, -40, 44, 'rgba(255,255,255,0.07)', 26);
  if (level > 0) {
    const edge = (a, r) => r * (1 + 0.022 * Math.sin(a * 5 + 1) + (level > 1.22 ? 0.1 * Math.sin(a * 4 + 2) : 0)), r = RING * level;
    const blob = (size, colour) => { c.fillStyle = colour; c.beginPath(); for (let k = 0; k <= 48; k++) { const a = (k / 48) * Math.PI * 2, q = edge(a, size); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); };
    blob(r + 2, alpha('#C98A54', 0.8)); blob(r, fade(c, -r, -r, r, r, '#FFF1C6', '#F8D592', GOLDEN)); blob(r * 0.8, 'rgba(255,246,216,0.5)');
    for (let i = 0; i < 9; i++) { const a = i * 2.4, d = r * (0.2 + (i % 4) * 0.19); dot(c, Math.cos(a) * d, Math.sin(a) * d, 2 + (1 + Math.sin(t * 3 + i)) * 0.9, 'rgba(214,150,84,0.45)'); }
  }
  dotted(c, right, (p) => p.arc(0, 0, RING, 0, Math.PI * 2));
  // The ladle, pouring from the top while you hold.
  c.save(); c.translate(holding ? 0 : 66, holding ? -74 : -112); if (!holding) c.rotate(-0.25);
  if (holding) rr(c, -5, 6, 10, 70, 5, '#FFE7AE');
  line(c, '#A99BC6', 8, (p) => { p.moveTo(14, -4); p.lineTo(72, -40); }); line(c, '#D9CFEA', 3, (p) => { p.moveTo(16, -7); p.lineTo(70, -41); });
  dot(c, 0, 0, 22, fade(c, 0, -14, 0, 18, '#D9CFEA', '#9C8FBC'), 18); dot(c, 0, -5, 18, '#F8D592', 9); c.restore();
}

const DEEP = 62, TOP = 26;
function dip(c, { level, holding, right, t }) {
  const drop = level * DEEP, sway = holding ? Math.sin(t * 8) * 0.8 : 0;
  dot(c, 0, 104, 88, alpha(SHADOW, 0.26), 11);
  const churros = (dark) => { for (const [x, up] of [[-26, 142], [0, 150], [26, 140]]) churro(c, x + sway, TOP - 6 + drop, up, dark); };
  // A glass jug, so you can see how far down they are.
  rr(c, -76, TOP - 18, 152, 118, [12, 12, 34, 34], 'rgba(255,255,255,0.5)');
  c.save(); rr(c, -70, TOP, 140, 94, [4, 4, 29, 29]); c.clip(); c.fillStyle = fade(c, 0, TOP, 0, TOP + 94, '#A9745E', CHOCOLATE, '#74483C'); c.fillRect(-70, TOP, 140, 94); c.restore();
  c.save(); c.beginPath(); c.rect(-120, -190, 240, 190 + TOP); c.clip(); churros(false); c.restore();
  c.save(); rr(c, -70, TOP, 140, 94, [4, 4, 29, 29]); c.clip(); c.globalAlpha = 0.6; churros(true); c.restore();
  dot(c, 0, TOP, 70, '#BC8871', 7); dot(c, -14, TOP - 1, 40, 'rgba(255,238,220,0.3)', 3);
  line(c, 'rgba(255,255,255,0.9)', 3, (p) => { p.moveTo(-76, TOP - 14); p.lineTo(-76, TOP + 66); p.quadraticCurveTo(-74, TOP + 100, -42, TOP + 100); p.lineTo(42, TOP + 100); p.quadraticCurveTo(74, TOP + 100, 76, TOP + 66); p.lineTo(76, TOP - 14); });
  line(c, 'rgba(255,255,255,0.6)', 5, (p) => { p.moveTo(-60, TOP + 14); p.lineTo(-60, TOP + 58); });
  // The dotted line is on the churros: stop when it reaches the chocolate.
  const at = TOP - 6 + drop - DEEP + 6;
  dotted(c, right, (p) => { p.moveTo(-42, at); p.lineTo(42, at); });
  if (level > 1.22) for (let i = 0; i < 10; i++) dot(c, -66 + i * 14.6, TOP - 16 - Math.abs(Math.sin(i * 2.1 + t * 5)) * 26, 4 + (i % 3) * 1.6, CHOCOLATE);
  // The tongs holding them.
  c.save(); c.translate(sway, drop - 116); rr(c, -42, -8, 84, 16, 8, fade(c, 0, -8, 0, 8, '#E4DBF0', '#A99BC6')); rr(c, -7, -50, 14, 46, 7, fade(c, -7, 0, 7, 0, '#D9CFEA', '#9C8FBC')); c.restore();
  if (level < 0.05) steam(c, 0, TOP - 6, t, 0.7);
}

const BALL = 54;
function scoop(c, { level, holding, right, t, picked }) {
  const [a, b] = picked.map((id) => FLAVOUR[id]), foot = 46, r = BALL * level, over = level > 1.22, lean = over ? Math.sin(t * 9) * 0.05 + 0.1 : 0;
  dot(c, 0, 104, 104, alpha(SHADOW, 0.24), 10);
  // The two tubs it comes from.
  for (const [x, colour] of [[-62, a], [62, b]]) {
    dot(c, x, 74, 48, lighter(colour, 0.1), 15); for (const k of [-1, 0, 1]) dot(c, x + k * 24, 68 + Math.abs(k) * 3, 19, lighter(colour, 0.28), 11);
    rr(c, x - 52, 76, 104, 28, [6, 6, 14, 14], fade(c, 0, 76, 0, 104, '#FFFFFF', '#DED3E8'));
  }
  c.save(); c.translate(0, holding ? Math.sin(t * 14) * 1.2 : 0);
  line(c, '#A99BC6', 15, (p) => { p.moveTo(34, 50); p.lineTo(118, 22); }); line(c, '#F59DB0', 17, (p) => { p.moveTo(82, 34); p.lineTo(122, 20); }); line(c, 'rgba(255,255,255,0.5)', 4, (p) => { p.moveTo(84, 29); p.lineTo(118, 17); });
  if (r > 3) {
    c.save(); c.translate(0, foot); c.rotate(lean); c.translate(0, -r);
    ball(c, 0, 0, r, a);
    c.save(); dot(c, 0, 0, r, 'rgba(0,0,0,0)'); c.clip(); c.globalAlpha = 0.9; line(c, lighter(b, 0.1), r * 0.36, (p) => { p.moveTo(-r, r * 0.42); p.bezierCurveTo(-r * 0.4, -r * 0.24, r * 0.3, r * 0.7, r, -r * 0.1); }); line(c, lighter(b, 0.25), r * 0.16, (p) => { p.moveTo(-r, -r * 0.3); p.bezierCurveTo(-r * 0.4, -r * 0.8, r * 0.3, -r * 0.1, r * 0.8, -r * 0.6); }); c.restore();
    dot(c, -r * 0.38, -r * 0.44, r * 0.2, 'rgba(255,255,255,0.5)', r * 0.13); c.restore();
  }
  // The scoop holds the bottom of the ball.
  c.fillStyle = fade(c, 0, 26, 0, 74, '#E9E2F4', '#A99BC6'); c.beginPath(); c.moveTo(-50, 30); c.quadraticCurveTo(-46, 72, 0, 73); c.quadraticCurveTo(46, 72, 50, 30); c.quadraticCurveTo(0, 46, -50, 30); c.fill();
  line(c, 'rgba(255,255,255,0.8)', 3, (p) => { p.moveTo(-48, 31); p.quadraticCurveTo(0, 47, 48, 31); });
  if (over) for (const [x, y] of [[-58, 24], [-40, 60], [54, 40], [30, 68]]) rr(c, x - 5, y, 10, 22 + Math.sin(t * 3 + x) * 4, 5, x < 0 ? a : b);
  c.restore();
  dotted(c, right, (p) => p.arc(0, foot - BALL, BALL, 0, Math.PI * 2));
}

const TOOLS = { 'cafe-paris': pan, churros: dip, gelato: scoop };
export function drawCooking(ctx, special, x, y, s, t, right) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); TOOLS[special.id](ctx, { ...special, t, right }); ctx.restore();
}
