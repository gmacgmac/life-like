// The airfield behind the airport's fence (D144): grass and the runway, the control tower, the
// hangar, planes parked and taking off, a luggage train, and something in the sky or on the
// runway for each season. Also the plane itself, which the flights draw too.

import { SHADOW, alpha, mix, lighter, darker, rr, dot, ball, fade, sprite, strip, scatter } from './paint.js';
import { LOOK, flowerBed, halo, lampsLit, snowCap } from './scenery.js';

const RUNWAY = 340, APRON = 374, FAR = 0.6, NEAR = 0.8;
const TOWER = { x: 560, top: 158 }, PARKED = [[470, '#5F97D0'], [1590, '#E58A7C']];
const wrap = (v, span) => ((v % span) + span) % span;

// A plump white plane side on, its nose to the left, `scale` 1 being full size at the gate. A
// positive `tilt` lifts the nose. y is its belly; the wheels, when down, reach 30 below it.
export function plane(ctx, x, y, scale = 1, tilt = 0, { colour = '#5F97D0', wheels = false } = {}) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(scale, scale);
  // Painted at one size for every scale, so a plane that grows is not painted again each frame.
  sprite(ctx, `plane-${colour}-${wheels}`, -250, -132, 540, 172, (c) => {
    c.translate(250, 132);
    if (wheels) for (const wx of [-150, 20, 48]) { rr(c, wx - 3, -4, 6, 24, 2, '#A79BB8'); ball(c, wx, 19, 11, '#5A5276'); dot(c, wx, 19, 4.6, '#E6DFEE'); }
    // The tail fin and the far wing sit behind the body.
    c.fillStyle = fade(c, 190, -124, 262, -40, lighter(colour, 0.35), colour); c.beginPath(); c.moveTo(168, -42); c.quadraticCurveTo(200, -62, 218, -112); c.quadraticCurveTo(223, -124, 236, -124); c.lineTo(256, -124); c.quadraticCurveTo(268, -124, 266, -111); c.lineTo(250, -34); c.closePath(); c.fill();
    dot(c, 234, -88, 11, '#FFFBF4'); dot(c, 234, -88, 6, lighter(colour, 0.3));
    c.fillStyle = '#CFC6DC'; c.beginPath(); c.moveTo(-26, -48); c.lineTo(28, -48); c.lineTo(62, -76); c.quadraticCurveTo(52, -82, 42, -78); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-222, -14); c.quadraticCurveTo(-240, -24, -226, -36); c.quadraticCurveTo(-204, -58, -160, -58); c.lineTo(190, -56); c.quadraticCurveTo(240, -52, 262, -40); c.quadraticCurveTo(268, -34, 256, -29); c.quadraticCurveTo(214, -4, 150, 1); c.lineTo(-160, 1); c.quadraticCurveTo(-202, 1, -222, -14); c.closePath();
    c.save(); c.clip();
    c.fillStyle = fade(c, 0, -58, 0, 2, '#FFFFFF', '#FFFBF6', '#DCD2E6'); c.fillRect(-250, -62, 530, 68);
    c.fillStyle = fade(c, -230, 0, 260, 0, lighter(colour, 0.2), colour); c.beginPath(); c.moveTo(-250, -10); c.quadraticCurveTo(-120, -20, 60, -18); c.quadraticCurveTo(180, -18, 280, -46); c.lineTo(280, -34); c.quadraticCurveTo(180, -8, 60, -10); c.quadraticCurveTo(-120, -10, -250, 0); c.closePath(); c.fill();
    rr(c, -190, -55, 380, 5, 2.5, 'rgba(255,255,255,0.9)');
    c.restore();
    for (let i = 0; i < 12; i++) { if (i === 3 || i === 10) continue; rr(c, -152 + i * 27, -43, 13, 16, 6, '#E3DAEA'); rr(c, -150.5 + i * 27, -41.5, 10, 13, 5, fade(c, 0, -42, 0, -28, '#8FC0E6', '#CFE7F6')); }
    for (const d of [-75, 114]) { rr(c, d, -48, 20, 40, 6); c.strokeStyle = alpha(SHADOW, 0.28); c.lineWidth = 1.6; c.stroke(); }
    c.fillStyle = fade(c, 0, -48, 0, -30, '#7FB2DC', '#C4E2F4'); c.beginPath(); c.moveTo(-220, -34); c.quadraticCurveTo(-206, -49, -186, -50); c.lineTo(-178, -50); c.quadraticCurveTo(-173, -50, -174, -44); c.lineTo(-177, -35); c.closePath(); c.fill();
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-197, -48); c.lineTo(-199, -35); c.stroke();
    // The near wing with its engine under it, and the little tail wing.
    rr(c, -26, -4, 62, 25, 12, fade(c, 0, -4, 0, 21, lighter(colour, 0.35), colour, darker(colour, 0.15))); dot(c, -24, 8.5, 5, '#5A5276', 11);
    c.fillStyle = fade(c, 0, -20, 0, 26, '#FFFFFF', '#CDC2DA'); c.beginPath(); c.moveTo(-34, -15); c.quadraticCurveTo(10, -22, 58, -14); c.lineTo(104, 22); c.quadraticCurveTo(108, 30, 94, 29); c.quadraticCurveTo(30, 16, -34, -15); c.closePath(); c.fill();
    c.fillStyle = '#E3DAEA'; c.beginPath(); c.moveTo(196, -42); c.quadraticCurveTo(222, -46, 236, -40); c.lineTo(272, -26); c.quadraticCurveTo(276, -21, 264, -21); c.quadraticCurveTo(226, -26, 196, -42); c.closePath(); c.fill();
  }, 2);
  ctx.restore();
}

export function drawAirfield(ctx, view, ground, { season, shower, t }) {
  const cam = view.camera;
  inTheSky(ctx, view, season, shower, t);
  strip(ctx, `airfield-${season}`, view, { depth: FAR, period: 1200, top: 306, height: ground - 306 }, (c) => paintField(c, LOOK[season], season, ground - 306));
  const far = (x) => x - cam * FAR, near = (x) => x - cam * NEAR;
  hangar(ctx, far(1480), season);
  tower(ctx, far(TOWER.x), season);
  windsock(ctx, far(1300), t);
  takeOff(ctx, view, t);
  if (season === 'winter') plough(ctx, wrap(t * 26 - cam * FAR, view.width + 300) - 150);
  for (const [px, colour] of PARKED) parked(ctx, near(px), colour);
  luggageTrain(ctx, view.width + 220 - wrap(t * 34 + cam * NEAR, view.width + 440), t);
}

function paintField(c, L, season, h) {
  const next = scatter(41), run = RUNWAY - 306, apron = APRON - 306;
  c.fillStyle = fade(c, 0, 0, 0, h, mix(L.grass, L.sky[2], 0.35), L.grass, L.grass);
  // A soft, slightly rolling edge where the field meets the hills. It ends as it begins.
  c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= 1200; x += 10) c.lineTo(x, 8 + Math.sin((x / 1200) * Math.PI * 6) * 3); c.lineTo(1200, h); c.closePath(); c.fill();
  for (let i = 0; i < 60; i++) dot(c, 30 + next() * 1140, 16 + next() * 54, 9 + next() * 26, next() < 0.5 ? 'rgba(255,255,255,0.13)' : alpha(mix(L.grass, '#5FA36E', 0.5), L.snow ? 0.08 : 0.16), 1.6 + next() * 1.6);
  c.fillStyle = fade(c, 0, run - 10, 0, run + 14, mix(L.road, '#FFFFFF', 0.18), L.road); c.fillRect(0, run - 10, 1200, 24);
  c.fillStyle = 'rgba(255,252,244,0.85)'; c.fillRect(0, run - 8, 1200, 1.6); c.fillRect(0, run + 11, 1200, 1.6);
  for (let x = 14; x < 1200; x += 60) rr(c, x, run, 32, 3.2, 1.6, 'rgba(255,252,244,0.9)');
  if (L.snow) for (let x = 0; x < 1200; x += 60) { dot(c, x + 30, run + 17, 38, '#D8D4EC', 4); dot(c, x + 30, run + 15.5, 38, '#FFFFFF', 4); }
  // The apron, where the planes stand.
  c.fillStyle = fade(c, 0, apron, 0, h, mix(L.road, '#FFF4EA', 0.52), mix(L.road, '#FFF4EA', 0.34)); c.fillRect(0, apron - 4, 1200, h);
  c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(0, apron - 4, 1200, 2);
  for (const x of [60, 360, 660, 960]) { c.strokeStyle = 'rgba(255,205,110,0.8)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, h); c.quadraticCurveTo(x + 10, apron + 20, x + 90, apron + 16); c.lineTo(x + 240, apron + 16); c.stroke(); }
  if (!L.snow) for (const x of [90, 300, 560, 830, 1040]) flowerBed(c, x, run + 26, 54, season, x);
}

function tower(ctx, x, season) {
  const { top } = TOWER, base = RUNWAY - 12;
  sprite(ctx, `control-tower-${season}`, x - 60, top - 46, 120, base - top + 54, (c) => {
    c.translate(60, 46);
    const h = base - top;
    rr(c, -46, h - 30, 92, 30, [10, 10, 3, 3], fade(c, -46, 0, 46, 0, '#FFFBF4', '#F2E6E2', '#D8CADA')); for (let i = 0; i < 4; i++) rr(c, -38 + i * 20, h - 22, 14, 11, 4, '#BFD8F0');
    c.fillStyle = fade(c, -18, 0, 18, 0, '#FFFFFF', '#F8ECE6', '#D6C8DA'); c.beginPath(); c.moveTo(-13, 40); c.lineTo(13, 40); c.quadraticCurveTo(15, h - 50, 21, h - 26); c.lineTo(-21, h - 26); c.quadraticCurveTo(-15, h - 50, -13, 40); c.closePath(); c.fill();
    c.save(); c.clip(); for (let y = 56; y < h; y += 34) { c.fillStyle = alpha('#E58A86', 0.75); c.fillRect(-24, y, 48, 12); } c.restore();
    // The glass cab, wider at the top.
    rr(c, -34, 34, 68, 10, 5, fade(c, 0, 34, 0, 44, '#FFFFFF', '#CFC2D8'));
    c.fillStyle = fade(c, 0, 0, 0, 36, '#A9D4EE', '#6FA6CC'); c.beginPath(); c.moveTo(-40, 2); c.lineTo(40, 2); c.lineTo(31, 36); c.lineTo(-31, 36); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2.2; c.beginPath(); for (const d of [-20, 0, 20]) { c.moveTo(d, 2); c.lineTo(d * 0.78, 36); } c.stroke();
    rr(c, -46, -9, 92, 13, 6.5, fade(c, 0, -9, 0, 4, '#F4A9A4', '#D9807E'));
    c.strokeStyle = '#8C82A8'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -9); c.lineTo(0, -34); c.moveTo(-16, -9); c.lineTo(-16, -22); c.stroke();
    if (LOOK[season].snow) { snowCap(c, -44, -6, 88, 7, 5); snowCap(c, -45, h - 28, 90, 5, 6); }
  });
  ball(ctx, x, top - 37, 4, '#F2707A');
}

function hangar(ctx, x, season) {
  sprite(ctx, `hangar-${season}`, x - 104, RUNWAY - 106, 208, 100, (c) => {
    c.translate(104, 94);
    c.fillStyle = fade(c, -96, 0, 96, 0, '#C9E0EE', '#A9C6DE', '#8AA8C8'); c.beginPath(); c.moveTo(-96, 0); c.lineTo(-96, -34); c.quadraticCurveTo(0, -128, 96, -34); c.lineTo(96, 0); c.closePath(); c.fill();
    c.fillStyle = fade(c, 0, -62, 0, 0, '#8278A6', '#A396BE'); c.beginPath(); c.moveTo(-68, 0); c.lineTo(-68, -30); c.quadraticCurveTo(0, -92, 68, -30); c.lineTo(68, 0); c.closePath(); c.fill();
    c.fillStyle = '#EAF3F8'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 68, 0); c.lineTo(s * 68, -30); c.quadraticCurveTo(s * 56, -44, s * 40, -52); c.lineTo(s * 40, 0); c.closePath(); c.fill(); }
    // The nose of a plane having a rest inside.
    dot(c, 0, -20, 19, fade(c, 0, -40, 0, 0, '#FFFFFF', '#D6CBE0')); rr(c, -10, -30, 20, 8, 4, '#8FC0E6'); dot(c, 0, -14, 3, '#CFC2D8');
    if (LOOK[season].snow) for (const [dy, colour] of [[0, '#D4CFEA'], [-3, '#FFFFFF']]) { c.strokeStyle = colour; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-94, -36 + dy); c.quadraticCurveTo(0, -128 + dy, 94, -36 + dy); c.stroke(); }
  });
}

function windsock(ctx, x, t) {
  rr(ctx, x - 1.6, RUNWAY - 66, 3.2, 54, 1.6, '#B9AFC8');
  const blow = (f) => RUNWAY - 62 + f * 9 + Math.sin(t * 3 - f * 3) * 3 * f;
  for (let i = 0; i < 5; i++) {
    const a = i / 5, b = (i + 1.05) / 5, r = (f) => 7 - f * 3.4;
    ctx.fillStyle = i % 2 ? '#FFFBF4' : '#F59A6C';
    ctx.beginPath(); ctx.moveTo(x + a * 38, blow(a) - r(a)); ctx.lineTo(x + b * 38, blow(b) - r(b)); ctx.lineTo(x + b * 38, blow(b) + r(b)); ctx.lineTo(x + a * 38, blow(a) + r(a)); ctx.closePath(); ctx.fill();
  }
}

// One plane after another rolls down the runway, lifts its nose and climbs away.
const COLOURS = ['#F2B24E', '#6DBE9A', '#B493DC', '#E58A7C'];
function takeOff(ctx, view, t) {
  const turn = t / 26, lap = turn % 1, colour = COLOURS[Math.floor(turn) % COLOURS.length], roll = 0.34;
  const climb = Math.max(0, lap - roll) / (1 - roll), x = view.width * (1.2 - lap * 1.55), y = RUNWAY - 6 - climb ** 1.5 * 330, tilt = Math.min(0.26, climb * 1.4);
  if (climb > 0.12) {
    // Two soft trails, fading out behind it.
    const long = 230 * Math.min(1, climb * 2);
    ctx.save(); ctx.translate(x + 34, y - 8); ctx.rotate(tilt + 0.06);
    for (const dy of [-3, 5]) rr(ctx, 0, dy, long, 3, 1.5, fade(ctx, 0, 0, long, 0, 'rgba(255,255,255,0.75)', 'rgba(255,255,255,0)'));
    ctx.restore();
  }
  plane(ctx, x, y, 0.27, tilt, { colour, wheels: climb < 0.14 });
}

function parked(ctx, x, colour) {
  dot(ctx, x + 6, APRON + 23, 150, alpha(SHADOW, 0.26), 8);
  plane(ctx, x, APRON + 3, 0.62, 0, { colour, wheels: true });
}

// A little tug pulling carts of suitcases to the planes.
function luggageTrain(ctx, x, t) {
  sprite(ctx, 'luggage-train', x - 4, APRON - 10, 206, 46, (c) => {
    c.translate(4, 34);
    dot(c, 96, 4, 100, alpha(SHADOW, 0.24), 4);
    rr(c, 0, -17, 42, 17, [8, 5, 4, 4], fade(c, 0, -17, 0, 0, '#FFD98A', '#F0AE5A')); rr(c, 18, -31, 22, 5, 2.5, '#F0AE5A'); rr(c, 20, -28, 2.4, 13, 1, '#8C82A8'); rr(c, 36, -28, 2.4, 13, 1, '#8C82A8'); dot(c, 29, -20, 4.5, '#C98F78'); rr(c, 24.5, -26, 9, 4, 2, '#6FA6CC'); dot(c, 2, -11, 2.4, '#FFFBE0');
    for (let i = 0; i < 3; i++) {
      const cx = 52 + i * 50;
      rr(c, cx - 11, -5, 14, 2, 1, '#8C82A8'); rr(c, cx, -8, 42, 7, 3, '#B9AFCC');
      for (const [dx, w, h, k] of [[3, 13, 13, 0], [17, 11, 18, 1], [29, 11, 11, 2]]) { const colour = ['#F08F9C', '#7FC0DA', '#9CD3BE', '#C9A9E4', '#F6C75A'][(i * 2 + k) % 5]; rr(c, cx + dx, -8 - h, w, h, 3.5, fade(c, 0, -8 - h, 0, -8, lighter(colour, 0.3), colour)); rr(c, cx + dx + w / 2 - 2.5, -10 - h, 5, 3, 1.5, '#8C82A8'); }
    }
    for (const wx of [9, 33, 60, 86, 110, 136, 160, 186]) { dot(c, wx, 0, 4.6, '#5A5276'); dot(c, wx, 0, 1.8, '#E6DFEE'); }
  });
  dot(ctx, x + 29, APRON - 8 + Math.sin(t * 9) * 0.4, 1.8, '#F59A6C');
}

function plough(ctx, x) {
  sprite(ctx, 'snow-plough', x - 40, RUNWAY - 34, 90, 44, (c) => {
    c.translate(40, 36);
    dot(c, 0, 1, 34, alpha(SHADOW, 0.26), 3);
    rr(c, -26, -18, 38, 15, 4, fade(c, 0, -18, 0, -3, '#FFC27A', '#EE9450')); rr(c, -4, -29, 20, 26, [7, 9, 3, 3], fade(c, 0, -29, 0, -3, '#FFD08E', '#EE9450')); rr(c, 2, -25, 11, 10, 3, '#CFE7F6');
    for (const wx of [-16, 8]) { dot(c, wx, -2, 5.5, '#5A5276'); dot(c, wx, -2, 2.2, '#E6DFEE'); }
    c.fillStyle = '#8FB4CC'; c.beginPath(); c.moveTo(19, -16); c.quadraticCurveTo(28, -8, 24, 3); c.lineTo(18, 3); c.closePath(); c.fill();
    for (const [sx, sy, r] of [[31, -1, 7], [39, 1, 5], [28, -7, 4]]) dot(c, sx, sy, r, '#FFFFFF');
  });
}

// Balloons in summer, geese flying off in autumn, and a rainbow when it rains in spring.
function inTheSky(ctx, view, season, shower, t) {
  if (season === 'summer') for (const [i, [x, y, size]] of [[640, 178, 0.8], [980, 118, 0.56], [250, 214, 0.42]].entries()) {
    const bx = wrap(x + t * 3 - view.camera * 0.08, view.width + 160) - 80;
    ctx.save(); ctx.translate(bx, y + Math.sin(t * 0.5 + i * 2) * 9); ctx.scale(size, size); balloon(ctx, i); ctx.restore();
  }
  if (season === 'autumn') {
    const x = view.width + 260 - wrap(t * 26 + view.camera * 0.1, view.width + 620), y = 128 + Math.sin(t * 0.4) * 14;
    for (let i = 0; i < 9; i++) {
      const row = Math.ceil(i / 2), gx = x + row * 25, gy = y + (i % 2 ? -1 : 1) * row * 10, flap = Math.sin(t * 5 + i * 0.9) * 6;
      ctx.fillStyle = '#7A6C8E';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(gx - 3, gy); ctx.quadraticCurveTo(gx + 2 + s * 3, gy - 8 - flap, gx + 5 + s * 8, gy - 5 - flap * 1.5); ctx.quadraticCurveTo(gx + 6 + s * 2, gy - 2, gx + 5, gy + 1); ctx.closePath(); ctx.fill(); }
      dot(ctx, gx + 1, gy, 6, '#7A6C8E', 2.4); rr(ctx, gx - 12, gy - 1.6, 9, 2, 1, '#7A6C8E'); dot(ctx, gx - 12, gy - 1, 1.9, '#5A5276');
    }
  }
  if (season === 'spring' && shower > 0) {
    ctx.save(); ctx.lineWidth = 9;
    for (const [i, rgb] of ['246,150,160', '250,196,130', '252,232,150', '160,220,170', '150,200,240', '196,170,232'].entries()) { ctx.strokeStyle = `rgba(${rgb},${0.42 * shower})`; ctx.beginPath(); ctx.arc(view.width * 0.62 - view.camera * 0.05, 400, 300 - i * 8.6, Math.PI, 0); ctx.stroke(); }
    ctx.restore();
  }
}
export function balloon(ctx, i) {
  const [a, b] = [['#F58FA0', '#FFE0A0'], ['#7FC4E8', '#FFFBF0'], ['#B9A6E8', '#F9C6D4']][i];
  sprite(ctx, `balloon-${i}`, -52, -62, 104, 156, (c) => {
    c.translate(52, 62);
    c.strokeStyle = '#A98F9A'; c.lineWidth = 1.6; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * 15, 48); c.lineTo(s * 9, 72); } c.stroke();
    c.beginPath(); c.moveTo(-14, 52); c.bezierCurveTo(-30, 34, -48, 18, -48, -8); c.arc(0, -8, 48, Math.PI, 0); c.bezierCurveTo(48, 18, 30, 34, 14, 52); c.closePath();
    c.save(); c.clip(); c.fillStyle = a; c.fillRect(-52, -62, 104, 120);
    c.fillStyle = b; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -58); c.bezierCurveTo(s * 50, -40, s * 44, 20, s * 9, 54); c.lineTo(s * 4, 54); c.bezierCurveTo(s * 22, 20, s * 22, -40, 0, -58); c.fill(); }
    c.fillStyle = fade(c, -46, -40, 46, 20, 'rgba(255,255,255,0.4)', 'rgba(255,255,255,0)', alpha(SHADOW, 0.3)); c.fillRect(-52, -62, 104, 120); c.restore();
    rr(c, -12, 72, 24, 17, [3, 3, 7, 7], fade(c, 0, 72, 0, 89, '#D9A67E', '#A87862')); rr(c, -13, 70, 26, 5, 2.5, '#EBCDA8');
  });
}

// Its lights after dark: along the runway, on the tower, and winking on the planes.
export function airfieldGlow(ctx, view, t, time) {
  const lit = lampsLit(time);
  if (lit <= 0) return;
  const cam = view.camera * FAR, x = TOWER.x - cam;
  // Not where a parked plane stands in front of the runway.
  const hidden = (lx) => PARKED.some(([px]) => lx > px - view.camera * NEAR - 158 && lx < px - view.camera * NEAR + 178);
  for (let lx = -(cam % 60); lx < view.width; lx += 60) for (const [y, colour] of hidden(lx) ? [] : [[RUNWAY - 8, '#FFE3A0'], [RUNWAY + 13, '#9CC8FF']]) { halo(ctx, lx, y, 15, colour, 0.8 * lit); dot(ctx, lx, y, 1.7, `rgba(255,255,255,${lit})`); }
  halo(ctx, x, TOWER.top - 37, 18 + 26 * Math.max(0, Math.sin(t * 2.4)), '#FF7A84', lit);
  rr(ctx, x - 36, TOWER.top + 4, 72, 28, 6, `rgba(255,216,150,${0.55 * lit})`);
  for (const [px] of PARKED) halo(ctx, px - view.camera * NEAR + 154, APRON - 74, 6 + 13 * Math.max(0, Math.sin(t * 3 + px)), '#FF7A84', lit);
}
