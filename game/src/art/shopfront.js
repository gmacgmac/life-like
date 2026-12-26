// The buildings on the street (D144), painted soft: rounded corners, a hint of brick, curtains,
// striped awnings, things in the window, pots by the door. Each is painted once per season as a
// sprite; what moves (a swinging sign, chimney smoke, the lift) is drawn fresh each frame.

import { EMPTY_SHOP } from '../../data/parcels.js';
import { drawThing } from './furniture.js';
import { LOOK, leafBall, snowCap, flowerBed, drawSmoke } from './scenery.js';
import { ROUNDED, SHADOW, alpha, lighter, darker, mix, rr, dot, fade, sprite, grain, bricks, scatter, seedOf } from './paint.js';

// Room round a shop for its roof, its shadow and the pots by its door.
export const SHOP_PAD = { side: 26, top: 74, foot: 8 };
const SIGN = '#1F7A5A', CREAM = '#FFF6E8', METAL = '#6C6485';
const DISPLAY = ['#F08FAE', '#7FB4E6', '#FFC36B', '#7CCBA6', '#E5748A', '#A9A0F0', '#E8B27C'];
const DOOR = { w: 38, h: 64 };

function label(c, words, x, y, size, colour = '#FFFFFF') {
  c.fillStyle = colour;
  c.font = `700 ${size}px ${ROUNDED}`;
  c.textAlign = 'center';
  c.fillText(words, x, y);
  c.textAlign = 'left';
}

// Wide shops have a flat top; the others a tiled roof or a gable, by their name.
const roofOf = (front) => (front.width >= 280 ? 'flat' : ['tiles', 'gable'][seedOf(front.name) % 2]);
const upstairs = (front) => (front.width >= 280 ? [0.16, 0.39, 0.61, 0.84] : [0.25, 0.75]).map((f) => ({ x: front.width * f - 20, y: 16 - front.height, w: 40, h: 42, r: [12, 12, 4, 4] }));
function displays(front) {
  const w = front.width, y = 120 - front.height, side = (w - DOOR.w) / 2 - 18;
  return [10, w - 10 - side].map((x) => ({ x, y, w: side, h: -y - 14, r: 6 }));
}
// The windows that glow in the evening, from the shop's left corner at the pavement.
export const shopWindows = (front) => [...upstairs(front), ...displays(front)];

export function paintShopfront(c, front, season) {
  const { width: w, height: h } = front, L = LOOK[season], seed = seedOf(front.name);
  const wall = mix(front.colour, '#FFE6DC', 0.36), sign = mix(front.signColour ?? SIGN, '#FFE9E0', 0.1);
  c.translate(SHOP_PAD.side, h + SHOP_PAD.top);
  roof(c, front, wall, seed, L);

  // The wall, lit from the left, with a shaded side so it stands out from the street.
  c.fillStyle = darker(wall, 0.34);
  c.beginPath(); c.moveTo(w - 2, -h + 4); c.lineTo(w + 11, -h + 14); c.lineTo(w + 11, 0); c.lineTo(w - 2, 0); c.closePath(); c.fill();
  rr(c, 0, -h, w, h, [9, 9, 0, 0], fade(c, 0, 0, w, 0, lighter(wall, 0.24), wall, darker(wall, 0.1)));
  bricks(c, 0, -h + 12, w, 60, wall, seed);
  c.fillStyle = fade(c, 0, -h, 0, -h + 16, alpha(SHADOW, 0.26), alpha(SHADOW, 0)); c.fillRect(0, -h, w, 16);

  for (const u of upstairs(front)) curtained(c, u, sign, L, season, seed + Math.round(u.x));

  // The painted sign on its board, with a shadow under it.
  const sy = -h + 70;
  rr(c, 5, sy + 4, w - 10, 28, 10, alpha(SHADOW, 0.35));
  rr(c, 5, sy, w - 10, 28, 10, fade(c, 0, sy, 0, sy + 28, lighter(sign, 0.16), sign));
  c.strokeStyle = 'rgba(255,246,232,0.55)'; c.lineWidth = 1.4; c.beginPath(); c.roundRect(8.5, sy + 3.5, w - 17, 21, 7); c.stroke();
  label(c, front.name.toUpperCase(), w / 2, sy + 19, 13.5, CREAM);

  displays(front).forEach((d, i) => (front.kind === 'homeshop' ? roomWindow : shopWindow)(c, d, front, seed, i));
  awning(c, w, sy + 30, sign, season);
  door(c, w / 2, sign, season);
  c.fillStyle = darker(wall, 0.4); c.fillRect(0, -10, w / 2 - DOOR.w / 2 - 5, 10); c.fillRect(w / 2 + DOOR.w / 2 + 5, -10, w / 2 - DOOR.w / 2 - 5, 10);

  c.translate(-SHOP_PAD.side, -h - SHOP_PAD.top);
  grain(c, w + SHOP_PAD.side * 2, h + SHOP_PAD.top, seed, 0.03);
  c.translate(SHOP_PAD.side, h + SHOP_PAD.top);
  for (const px of [w / 2 - DOOR.w / 2 - 15, w / 2 + DOOR.w / 2 + 15]) pot(c, px, L, season, seed + Math.round(px));
}

function roof(c, front, wall, seed, L) {
  const { width: w, height: h } = front, kind = roofOf(front), tile = ['#B9808C', '#8E86B4', '#7D99B8', '#B98A72'][seed % 4];
  if (kind !== 'flat') {
    // The chimney stands behind the roof.
    rr(c, w * 0.74, -h - 62, 20, 50, 3, fade(c, w * 0.74, 0, w * 0.74 + 20, 0, lighter('#CF9C90', 0.2), darker('#CF9C90', 0.25)));
    rr(c, w * 0.74 - 3, -h - 65, 26, 7, 3, '#B9828A');
    if (L.snow) snowCap(c, w * 0.74 - 4, -h - 63, 28, 5, seed);
  }
  if (kind === 'flat') {
    rr(c, -6, -h - 14, w + 12, 20, 7, fade(c, 0, -h - 14, 0, -h + 6, lighter(wall, 0.5), darker(wall, 0.12)));
    for (let x = 8; x < w - 8; x += 18) rr(c, x, -h - 1, 9, 6, 2, alpha(SHADOW, 0.2));
    if (L.snow) snowCap(c, -7, -h - 11, w + 14, 9, seed);
    return;
  }
  const rise = 40, peak = kind === 'gable' ? [[w * 0.5, -h - rise - 12]] : [[w * 0.14, -h - rise], [w * 0.86, -h - rise]];
  const outline = (grow) => { c.beginPath(); c.moveTo(-10 - grow, -h + 6); peak.forEach(([x, y]) => c.lineTo(x, y - grow)); c.lineTo(w + 10 + grow, -h + 6); c.closePath(); };
  c.lineJoin = 'round';
  c.fillStyle = c.strokeStyle = fade(c, 0, -h - rise, 0, -h, lighter(tile, 0.24), darker(tile, 0.12)); c.lineWidth = 9;
  outline(0); c.stroke(); c.fill();
  if (kind === 'gable') {
    // The gable is wall, with a round window up in it.
    c.fillStyle = lighter(wall, 0.14); c.beginPath(); c.moveTo(20, -h + 4); c.lineTo(w / 2, -h - rise + 4); c.lineTo(w - 20, -h + 4); c.closePath(); c.fill();
    dot(c, w / 2, -h - 14, 11, CREAM); dot(c, w / 2, -h - 14, 8, '#AFCBEA');
    c.strokeStyle = CREAM; c.lineWidth = 2; c.beginPath(); c.moveTo(w / 2 - 8, -h - 14); c.lineTo(w / 2 + 8, -h - 14); c.moveTo(w / 2, -h - 22); c.lineTo(w / 2, -h - 6); c.stroke();
  } else {
    c.save(); outline(0); c.clip();
    const next = scatter(seed);
    for (let row = 0; row < 5; row++) {
      for (let x = -12 + (row % 2) * 7; x < w + 14; x += 14) dot(c, x + 7, -h + 2 - row * 10, 7.4, alpha(next() < 0.5 ? lighter(tile, 0.3) : darker(tile, 0.3), 0.36), 6);
    }
    c.restore();
  }
  if (!L.snow) return;
  if (kind === 'tiles') {
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-4, -h - 8); c.lineTo(w * 0.14 - 3, -h - rise - 7); c.lineTo(w * 0.86 + 3, -h - rise - 7); c.lineTo(w + 4, -h - 8);
    const n = Math.round(w / 24);
    for (let i = n; i > 0; i--) c.quadraticCurveTo(((i - 0.5) * w) / n, -h - 8 + (i % 3) * 5, ((i - 1) * w) / n - 2, -h - 15 + (i % 2) * 4);
    c.closePath(); c.fill();
  } else {
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 10; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-8, -h - 1); c.lineTo(w / 2, -h - rise - 18); c.lineTo(w + 8, -h - 1); c.stroke();
  }
}

// An upstairs window with drawn-back curtains, and a box of whatever is growing.
function curtained(c, { x, y, w, h }, sign, L, season, seed) {
  rr(c, x - 5, y - 5, w + 10, h + 9, [16, 16, 5, 5], CREAM);
  c.save();
  c.beginPath(); c.roundRect(x, y, w, h, [12, 12, 4, 4]); c.clip();
  c.fillStyle = fade(c, x, y, x + w, y + h, '#C6DCF3', '#FFE9BE', '#FFDCA0'); c.fillRect(x, y, w, h);
  const cloth = lighter(sign, 0.42);
  for (const side of [-1, 1]) {
    const edge = side < 0 ? x : x + w;
    c.fillStyle = fade(c, edge, 0, edge - side * 17, 0, cloth, lighter(cloth, 0.4));
    c.beginPath(); c.moveTo(edge, y); c.lineTo(edge - side * 14, y); c.quadraticCurveTo(edge - side * 13, y + h * 0.45, edge - side * 7, y + h * 0.64); c.quadraticCurveTo(edge - side * 9, y + h * 0.8, edge - side * 9, y + h); c.lineTo(edge, y + h); c.closePath(); c.fill();
  }
  c.restore();
  c.strokeStyle = CREAM; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h * 0.45); c.lineTo(x + w, y + h * 0.45); c.stroke();
  // The window box.
  const next = scatter(seed), by = y + h + 3;
  if (L.snow) { for (let i = 0; i < 12; i++) dot(c, x + 2 + next() * (w - 4), by - next() * 5, 3.4, '#7FAF97'); for (let i = 0; i < 6; i++) dot(c, x + 4 + next() * (w - 8), by - 2 - next() * 4, 1.8, '#D8607A'); }
  else { for (let i = 0; i < 16; i++) dot(c, x + next() * w, by - next() * 6, 3.2, mix(L.grass, '#5FA36E', next() * 0.7)); for (let i = 0; i < 11; i++) dot(c, x + 2 + next() * (w - 4), by - 1 - next() * 8, 2.6, L.blooms[i % L.blooms.length]); }
  rr(c, x - 4, by, w + 8, 8, 3, fade(c, 0, by, 0, by + 8, '#D9A98F', '#B98579'));
  if (L.snow) snowCap(c, x - 4, by + 1, w + 8, 2, seed);
}

// A lit shop window with two shelves of things in it, and the sky shining on the glass.
function shopWindow(c, { x, y, w, h }, front, seed) {
  rr(c, x - 4, y - 4, w + 8, h + 8, 9, CREAM);
  c.save();
  c.beginPath(); c.roundRect(x, y, w, h, 6); c.clip();
  c.fillStyle = fade(c, 0, y, 0, y + h, '#FFF1CF', '#FFE2B4'); c.fillRect(x, y, w, h);
  const next = scatter(seed + Math.round(x));
  if (front.name === EMPTY_SHOP) {
    // Brown paper up on the inside, and nothing to look at.
    c.fillStyle = fade(c, 0, y, 0, y + h, '#E9D8C2', '#D9C3A8'); c.fillRect(x, y, w, h);
    for (let k = 0; k < 3; k++) { c.fillStyle = k % 2 ? 'rgba(255,255,255,0.22)' : alpha(SHADOW, 0.07); c.fillRect(x + (k * w) / 3, y, w / 3, h); }
  } else if (front.kind === 'parcelshop') {
    for (const [row, n] of [[0, 3], [1, 2], [2, 1]]) for (let k = 0; k < n; k++) {
      const bw = w * 0.27, bh = h * 0.23, bx = x + w / 2 + (k - (n - 1) / 2) * (bw + 2) - bw / 2, by = y + h - (row + 1) * (bh + 1), tone = ['#E8C39A', '#F0D0AC', '#DDB487'][(k + row) % 3];
      rr(c, bx, by, bw, bh, 3, fade(c, 0, by, 0, by + bh, lighter(tone, 0.3), tone)); rr(c, bx + bw * 0.4, by, bw * 0.2, bh, 1, '#F7A8C0');
    }
  } else for (const shelf of [y + h * 0.54, y + h]) {
    for (let gx = x + 5; gx < x + w - 9; gx += 14) {
      const colour = DISPLAY[Math.floor(next() * DISPLAY.length)], tall = 9 + next() * 9, kind = next();
      dot(c, gx + 5, shelf - 1, 7, alpha(SHADOW, 0.2), 2);
      if (kind < 0.4) { rr(c, gx, shelf - tall, 10, tall, 3, colour); rr(c, gx + 1.5, shelf - tall * 0.65, 7, 3.4, 1, 'rgba(255,255,255,0.7)'); }
      else if (kind < 0.7) { rr(c, gx + 2, shelf - tall, 7, tall, [3, 3, 2, 2], colour); rr(c, gx + 3.5, shelf - tall - 4, 4, 5, 1.5, darker(colour, 0.25)); }
      else dot(c, gx + 5, shelf - 5, 5.4, fade(c, gx, shelf - 10, gx + 10, shelf, lighter(colour, 0.4), colour));
    }
    rr(c, x, shelf, w, 3, 1, '#E3B98E');
  }
  c.fillStyle = 'rgba(255,255,255,0.3)';
  c.beginPath(); c.moveTo(x + w * 0.12, y); c.lineTo(x + w * 0.34, y); c.lineTo(x + w * 0.06, y + h); c.lineTo(x - w * 0.16, y + h); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(x + w * 0.42, y); c.lineTo(x + w * 0.49, y); c.lineTo(x + w * 0.21, y + h); c.lineTo(x + w * 0.14, y + h); c.closePath(); c.fill();
  c.restore();
}

// The Big Home Shop (D146) sets out its windows like little rooms.
const WINDOW_ROOMS = [[['lamp', 0.17, 0.9], ['armchair', 0.5, 0.95], ['poster', 0.82, 0.9]], [['tv', 0.27, 0.8], ['beanbag', 0.7, 0.95]]];
function roomWindow(c, { x, y, w, h }, front, seed, which) {
  rr(c, x - 4, y - 4, w + 8, h + 8, 9, CREAM);
  c.save();
  rr(c, x, y, w, h, 6); c.clip();
  c.fillStyle = fade(c, 0, y, 0, y + h, '#FFF1D6', which ? '#CFE6F4' : '#F9D3DC'); c.fillRect(x, y, w, h);
  for (let k = 0; k < w / 18; k++) rr(c, x + k * 18, y, 9, h, 0, 'rgba(255,255,255,0.3)');
  rr(c, x, y + h - 14, w, 14, 0, '#E3B98E');
  for (const [id, at, size] of WINDOW_ROOMS[which]) {
    c.save(); c.translate(x + w * at, id === 'poster' ? y + h * 0.42 : y + h - 6); c.scale(size * 0.78, size * 0.78); drawThing(c, id, 0, 0); c.restore();
  }
  c.fillStyle = 'rgba(255,255,255,0.22)';
  c.beginPath(); c.moveTo(x + w * 0.12, y); c.lineTo(x + w * 0.26, y); c.lineTo(x + w * 0.1, y + h); c.lineTo(x - w * 0.04, y + h); c.closePath(); c.fill();
  c.restore();
}

// A striped awning with a scalloped edge, and the shadow it throws on the windows.
function awning(c, w, y, sign, season) {
  const n = Math.round(w / 20), s = (w + 8) / n;
  c.fillStyle = fade(c, 0, y + 16, 0, y + 36, alpha(SHADOW, 0.34), alpha(SHADOW, 0)); c.fillRect(2, y + 16, w - 4, 20);
  for (let i = 0; i < n; i++) {
    const x = -4 + i * s, colour = i % 2 ? '#FFFAF2' : sign;
    c.fillStyle = fade(c, 0, y, 0, y + 24, lighter(colour, 0.2), i % 2 ? '#EDE2EE' : darker(colour, 0.12));
    c.beginPath(); c.moveTo(x + (i ? 0 : 5), y); c.lineTo(x + s - (i === n - 1 ? 5 : 0), y); c.lineTo(x + s, y + 16); c.arc(x + s / 2, y + 16, s / 2, 0, Math.PI); c.closePath(); c.fill();
  }
  if (season !== 'winter') return;
  // Fairy lights for the dark months.
  c.strokeStyle = alpha(METAL, 0.6); c.lineWidth = 1; c.beginPath(); c.moveTo(-2, y + 24);
  for (let x = -2, i = 0; x < w; x += 34, i++) c.quadraticCurveTo(x + 17, y + 35, x + 34, y + 24);
  c.stroke();
  for (let x = 2, i = 0; x < w; x += 11, i++) { const f = ((x + 2) % 34) / 34; dot(c, x, y + 26 + Math.sin(f * Math.PI) * 5.5, 2.3, ['#FFD766', '#FF9FB6', '#9FD8FF', '#B9F0C8'][i % 4]); }
}

function door(c, x, sign, season) {
  const { w, h } = DOOR, colour = mix(sign, '#B98A78', 0.35);
  rr(c, x - w / 2 - 4, -h - 4, w + 8, h + 4, [14, 14, 0, 0], CREAM);
  rr(c, x - w / 2, -h, w, h, [11, 11, 0, 0], fade(c, x - w / 2, 0, x + w / 2, 0, lighter(colour, 0.15), darker(colour, 0.15)));
  rr(c, x - w / 2 + 6, -h + 7, w - 12, 28, [8, 8, 3, 3], fade(c, 0, -h, 0, -h + 34, '#D5E6F6', '#FFE6B4'));
  rr(c, x - w / 2 + 6, -22, w - 12, 15, 3, alpha(SHADOW, 0.2));
  dot(c, x + w / 2 - 6, -27, 2.6, '#FFDF9A');
  rr(c, x - w / 2 - 9, -4, w + 18, 6, 3, '#D8CEDA');
  if (season === 'winter') {
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; dot(c, x + Math.cos(a) * 8, -h + 21 + Math.sin(a) * 8, 3.4, i % 2 ? '#6FA58A' : '#8FBFA4'); }
    dot(c, x - 2.5, -h + 29, 2.6, '#D8607A'); dot(c, x + 2.5, -h + 29, 2.6, '#D8607A');
  }
}

// A round bush in a clay pot.
function pot(c, x, L, season, seed) {
  const next = scatter(seed);
  dot(c, x, 1, 12, alpha(SHADOW, 0.3), 3);
  const leaf = L.snow || season === 'spring' ? ['#6FA58A', '#8FC4A2', '#C2E4C6'] : L.leaf;
  leafBall(c, x, -27, 11, leaf, next, 16);
  if (!L.snow) for (let i = 0; i < 5; i++) dot(c, x + (next() * 2 - 1) * 8, -27 + (next() * 2 - 1) * 8, 2, L.blooms[i % L.blooms.length]);
  else dot(c, x, -36, 7.5, '#FFFFFF', 3);
  c.fillStyle = fade(c, x - 8, 0, x + 8, 0, '#EDB79C', '#C98A7C');
  c.beginPath(); c.moveTo(x - 8, -16); c.lineTo(x + 8, -16); c.lineTo(x + 6, 1); c.lineTo(x - 6, 1); c.closePath(); c.fill();
  rr(c, x - 9.5, -18, 19, 5, 2.5, '#EDB79C');
}

// The OPEN sign, swinging on the door.
export function shopSwing(ctx, front, x, g, t) {
  if (!front.kind) return;
  const w = 32;
  ctx.save();
  ctx.translate(x + front.width / 2, g - 48);
  ctx.rotate(Math.sin(t * 1.6 + front.x) * 0.06);
  ctx.strokeStyle = METAL; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-9, 5); ctx.lineTo(0, -3); ctx.lineTo(9, 5); ctx.stroke();
  rr(ctx, -w / 2, 4, w, 14, 5, '#4FA67C');
  label(ctx, 'OPEN', 0, 14, 7.5);
  ctx.restore();
}

// Smoke from the chimney when it is cold.
export function chimneySmoke(ctx, front, x, g, t, season) {
  if (roofOf(front) === 'flat' || !['winter', 'autumn'].includes(season)) return;
  drawSmoke(ctx, x + front.width * 0.74 + 10, g - front.height - 68, t, front.x * 0.01);
}

// The office windows either side of the lift, some with the light on.
export function officeWindows({ width: w, height: h }) {
  const next = scatter(18), out = [];
  for (let y = -h + 14; y < -98; y += 28) {
    for (let i = 0; i < 6; i++) {
      const x = 10 + i * ((w - 20) / 6), lit = next() < 0.4;
      if (x + 22 <= w / 2 - 16 || x >= w / 2 + 16) out.push({ x, y, w: 23, h: 18, r: 4, lit });
    }
  }
  return out;
}

// The office: glass floors all the way up with the sky in them, a little garden on the roof,
// and a lift you can watch going up and down the middle.
export function officeTower(ctx, front, x, g, t, season) {
  const w = front.width, h = front.height, L = LOOK[season];
  sprite(ctx, `office-${season}`, x - 20, g - h - 44, w + 40, h + 50, (c) => {
    c.translate(20, h + 44);
    const next = scatter(17);
    for (let i = 0; i < 4; i++) leafBall(c, 26 + i * 52, -h - 20, 15, L.snow ? ['#6FA58A', '#8FC4A2', '#FFFFFF'] : L.leaf, next, 18);
    c.fillStyle = '#8295BC'; c.beginPath(); c.moveTo(w - 2, -h + 4); c.lineTo(w + 12, -h + 14); c.lineTo(w + 12, 0); c.lineTo(w - 2, 0); c.closePath(); c.fill();
    rr(c, 0, -h, w, h, [12, 12, 0, 0], fade(c, 0, -h, w, 0, '#C9DDF3', '#A6C3E6', '#C8CDEE', '#94AEDA'));
    // Clouds in the glass.
    c.save(); c.beginPath(); c.roundRect(0, -h, w, h, [12, 12, 0, 0]); c.clip();
    for (let i = 0; i < 16; i++) dot(c, next() * w, -h * next(), 24 + next() * 30, 'rgba(255,255,255,0.13)', 9 + next() * 9);
    c.restore();
    for (let y = -h + 14; y < -98; y += 28) {
      c.fillStyle = 'rgba(110,125,172,0.5)'; c.fillRect(0, y + 22, w, 2.6);
    }
    for (const o of officeWindows(front)) {
      rr(c, o.x, o.y, o.w, o.h, o.r, o.lit ? '#FFE9BC' : 'rgba(255,255,255,0.42)');
      if (next() < 0.3) { dot(c, o.x + 11, o.y + 11, 3.4, '#C99A8E'); rr(c, o.x + 6, o.y + 13, 10, 5, 2, DISPLAY[Math.floor(next() * 7)]); }
    }
    rr(c, w / 2 - 17, -h + 10, 34, h - 110, 6, 'rgba(92,108,160,0.4)');
    rr(c, -8, -h - 12, w + 16, 16, 7, '#8C9CC4');
    if (L.snow) snowCap(c, -9, -h - 9, w + 18, 8, 6);
    const sign = front.signColour;
    rr(c, 8, -92, w - 16, 28, 11, alpha(SHADOW, 0.35)); rr(c, 8, -96, w - 16, 28, 11, fade(c, 0, -96, 0, -68, lighter(sign, 0.2), sign));
    label(c, 'OFFICE · JOBS', w / 2, -77, 13.5, CREAM);
    rr(c, w / 2 - 43, -63, 86, 63, [12, 12, 0, 0], '#7485AE');
    for (const dx of [-38, 2]) rr(c, w / 2 + dx, -58, 36, 58, [dx < 0 ? 9 : 2, dx < 0 ? 2 : 9, 0, 0], fade(c, 0, -58, 0, 0, '#E4F0FB', '#FFEBC4'));
    rr(c, w / 2 - 16, -48, 32, 14, 5, '#4FA67C'); label(c, 'OPEN', w / 2, -38, 7.5);
    flowerBed(c, 6, 0, w / 2 - 56, season, 41); flowerBed(c, w / 2 + 50, 0, w / 2 - 56, season, 42);
  });
  const top = g - h + 14, run = h - 150, y = top + run * (0.5 + 0.5 * Math.sin(t * 0.45));
  rr(ctx, x + w / 2 - 13, y, 26, 32, 5, '#FFD58A');
  rr(ctx, x + w / 2 - 9, y + 5, 18, 16, 3, '#FFF6DE');
}

// A bus shelter: a rounded roof on posts, glass, a bench, a timetable, and the round bus sign.
export function busStop(ctx, front, x, g, season) {
  const w = front.width;
  sprite(ctx, `bus-${front.signColour}-${season}`, x - 4, g - 190, w + 14, 196, (c) => {
    c.translate(4, 190);
    dot(c, w / 2 - 20, 1, w / 2 - 14, alpha(SHADOW, 0.25), 5);
    rr(c, 10, -108, w - 60, 100, 8, fade(c, 0, -108, w, 0, 'rgba(214,232,248,0.75)', 'rgba(186,208,238,0.5)'));
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.moveTo(64, -108); c.lineTo(84, -108); c.lineTo(58, -8); c.lineTo(38, -8); c.closePath(); c.fill();
    for (const px of [8, w - 54]) rr(c, px, -112, 6, 112, 3, METAL);
    rr(c, 1, -124, w - 44, 15, 7, fade(c, 0, -124, 0, -109, lighter(front.signColour, 0.3), front.signColour));
    if (LOOK[season].snow) snowCap(c, 2, -121, w - 46, 7, 9);
    rr(c, 18, -38, w - 78, 8, 4, '#D9A98F'); rr(c, 26, -30, 6, 30, 2, METAL); rr(c, w - 74, -30, 6, 30, 2, METAL);
    rr(c, 20, -98, 36, 46, 5, '#FFFBF0'); rr(c, 24, -94, 28, 6, 2, lighter(front.signColour, 0.2));
    for (let i = 0; i < 4; i++) rr(c, 25, -83 + i * 7, 26 - (i % 2) * 7, 2.4, 1.2, '#CFC7DD');
    const px = w - 22;
    rr(c, px - 3, -152, 6, 152, 3, fade(c, px - 3, 0, px + 3, 0, lighter(METAL, 0.35), METAL));
    dot(c, px, -162, 21, front.signColour); dot(c, px, -162, 15.5, '#FFFBF4');
    label(c, 'BUS', px, -158, 11, front.signColour);
  });
}

// The way home on foot (D125): a wooden fingerpost with a little walking figure on it.
export function footpath(ctx, x, ground) {
  rr(ctx, x - 4.5, ground - 134, 9, 134, 3, fade(ctx, x - 5, 0, x + 5, 0, '#C49A7C', '#8E6A5C'));
  rr(ctx, x - 8, ground - 124, 96, 27, [6, 14, 14, 6], '#5C9A6A');
  label(ctx, '\u{1F6B6} HOME ›', x + 40, ground - 106, 11.5, CREAM);
  rr(ctx, x - 48, ground - 88, 96, 20, 8, '#5C9A6A');
  label(ctx, 'FOOTPATH · FREE', x, ground - 74, 9, CREAM);
}

// The railway station (D124): a stone front with a clock, a big arched way in, and a board of
// trains. It also stands at the seaside and the airport, where there is no season.
export function station(ctx, front, x, t, ground, season = null) {
  const w = front.width, h = front.height, wall = mix(front.colour, '#FFE9DC', 0.3), [first, second] = front.board ?? ['SEASIDE', 'TRAINS'];
  sprite(ctx, `station-${front.name}-${w}-${first}-${season}`, x - 20, ground - h - 26, w + 40, h + 32, (c) => {
    c.translate(20, h + 26);
    c.fillStyle = darker(wall, 0.34); c.beginPath(); c.moveTo(w - 2, -h + 34); c.lineTo(w + 11, -h + 44); c.lineTo(w + 11, 0); c.lineTo(w - 2, 0); c.closePath(); c.fill();
    c.fillStyle = fade(c, 0, 0, w, 0, lighter(wall, 0.25), wall, darker(wall, 0.1)); c.fillRect(0, -h + 30, w, h - 30);
    bricks(c, 0, -h + 78, w, h - 90, wall, 77, 0.3);
    c.fillStyle = c.strokeStyle = '#B98A86'; c.lineWidth = 9; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-6, -h + 32); c.lineTo(w / 2, -h - 8); c.lineTo(w + 6, -h + 32); c.closePath(); c.stroke(); c.fill();
    if (season === 'winter') { c.strokeStyle = '#FFFFFF'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, -h + 25); c.lineTo(w / 2, -h - 14); c.lineTo(w + 6, -h + 25); c.stroke(); }
    dot(c, w / 2, -h + 16, 15, METAL); dot(c, w / 2, -h + 16, 12.5, '#FFFBF0');
    rr(c, 12, -h + 50, w - 24, 29, 11, alpha(SHADOW, 0.35)); rr(c, 12, -h + 46, w - 24, 29, 11, fade(c, 0, -h + 46, 0, -h + 75, lighter(front.signColour, 0.18), front.signColour));
    label(c, '\u{1F686}  STATION', w / 2, -h + 66, 14.5, CREAM);
    // The arch, with the platform beyond it and a stone surround.
    rr(c, w / 2 - 46, -128, 92, 128, [46, 46, 0, 0], CREAM);
    rr(c, w / 2 - 38, -118, 76, 118, [38, 38, 0, 0], fade(c, 0, -118, 0, 0, '#8E84B4', '#6E6596'));
    rr(c, w / 2 - 32, -30, 64, 4, 2, '#FFDF8E');
    // A poster of the sea, and the board of trains.
    rr(c, 11, -h + 91, 46, 60, 6, CREAM); rr(c, 14, -h + 94, 40, 54, 4, fade(c, 0, -h + 94, 0, -h + 148, '#BFE0F6', '#7FB9E6', '#FFE3B0', '#FFE3B0'));
    dot(c, 44, -h + 106, 5, '#FFE58E');
    rr(c, w - 60, -h + 94, 48, 44, 7, '#5A5276'); label(c, first, w - 36, -h + 111, 8, '#FFD27A'); label(c, second, w - 36, -h + 126, 8, '#FFD27A');
  });
  // The hands of the clock, just ticking round.
  const cx = x + w / 2, cy = ground - h + 16;
  ctx.strokeStyle = '#5A5276'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 8); ctx.moveTo(cx, cy); ctx.lineTo(cx + 6 * Math.cos(t * 0.2), cy + 6 * Math.sin(t * 0.2)); ctx.stroke();
}
