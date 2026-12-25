// Everything outside that is not a building (D144): the sky and its light through the day,
// hills and rooftops in the haze, trees, flowers and the weather, in four seasons. Soft
// pastels, lavender shadows, nothing with a hard edge.

import { mix, alpha, lighter, darker, scatter, rr, dot, fade, sprite, strip } from './paint.js';

// Each season's colours. `sky` runs from the top of the sky down to the rooftops.
export const LOOK = {
  winter: { sky: ['#B4CBEC', '#DCD3EC', '#FCE4E4'], leaf: ['#7FA8A0', '#9CC2B4', '#C6DED2'], grass: '#E9EDF7', hill: ['#D5DAEE', '#C3CCE6'],
    path: '#E2DCE8', road: '#A9A4BC', snow: true, blooms: ['#D8607A', '#D8607A', '#C94A66'] },
  spring: { sky: ['#9FD0F0', '#CBE7F0', '#FDEFE4'], leaf: ['#E58FAE', '#F6B3C8', '#FFDCE6'], grass: '#A9DDB4', hill: ['#CDE6D8', '#B2DDC0'],
    path: '#EFE3DC', road: '#ADA8BC', blooms: ['#FFD766', '#F79BB8', '#FFFFFF', '#B79BE8'] },
  summer: { sky: ['#74C0F2', '#ACDDF6', '#FDF1D2'], leaf: ['#5FAE6E', '#84C97C', '#B9E294'], grass: '#8FD08A', hill: ['#BFE3CF', '#9BD4A4'],
    path: '#F3E5D2', road: '#AFA8B6', blooms: ['#FF8FA3', '#FFD04D', '#FFFFFF', '#FF9E5E', '#A98BE6'] },
  autumn: { sky: ['#A6C6E6', '#E0DAE4', '#FFE2BE'], leaf: ['#D9743F', '#F0A04B', '#FBCB6B'], grass: '#D6C98A', hill: ['#E6D8CC', '#E6C59E'],
    path: '#EEDFD2', road: '#A9A0B2', blooms: ['#F0A04B', '#C96A8E', '#F6C75A'] },
  // Winter in the warm countries (D150): crisp and green, with no snow lying or falling.
  mild: { sky: ['#9FC3EC', '#D3DDF2', '#FDEADB'], leaf: ['#5F947E', '#7FB394', '#B7D5A9'], grass: '#B4CC9C', hill: ['#CBD6DA', '#B4C9B2'],
    path: '#EADFD6', road: '#A9A4BC', blooms: ['#E0607A', '#F0909C', '#FFFFFF'] },
};

// The light through the day, by the clock: what the sky blends towards and by how much, and
// the colour that falls on everything. Between two rows it changes smoothly.
const DAY = [
  { at: 8 * 60, sky: ['#B9C9F2', '#FBD9DC', '#FFE6C4'], much: 0.6, light: '#FFF0E6' },
  { at: 10 * 60, sky: ['#B9C9F2', '#FBD9DC', '#FFE6C4'], much: 0, light: '#FFFFFF' },
  { at: 15 * 60, sky: ['#A9C4EE', '#FFE0B8', '#FFD08E'], much: 0, light: '#FFFFFF' },
  { at: 17 * 60, sky: ['#A9BEEC', '#FFDDB6', '#FFC98A'], much: 0.7, light: '#FFEBCB' },
  { at: 18.5 * 60, sky: ['#A493DC', '#F7A3B7', '#FFC391'], much: 1, light: '#FFCDC2' },
  { at: 20 * 60, sky: ['#7F7FD0', '#B78FD2', '#F2A9BC'], much: 1, light: '#B3A3DC' },
  { at: 21 * 60, sky: ['#5660B4', '#7B74C6', '#A98FCB'], much: 1, light: '#8280C6' },
  { at: 24 * 60, sky: ['#4A52A4', '#676ABC', '#8F80C4'], much: 1, light: '#7272BC' },
];
export function lightAtTime(time) {
  const i = Math.max(0, DAY.findIndex((d) => d.at > time) - 1);
  const a = time >= DAY.at(-1).at ? DAY.at(-1) : DAY[i], b = time >= DAY.at(-1).at ? a : DAY[i + 1];
  const f = a === b ? 0 : Math.max(0, Math.min(1, (time - a.at) / (b.at - a.at)));
  return { sky: a.sky.map((c, k) => mix(c, b.sky[k], f)), much: a.much + (b.much - a.much) * f, light: mix(a.light, b.light, f) };
}
// How lit the lamps and windows are: they come on softly from half past four.
export const lampsLit = (time) => Math.max(0, Math.min(1, (time - 16.5 * 60) / 150));

// The moon and stars come out once the sun is down.
export const MOON = { x: 730, y: 86 };
export const moonUp = (time) => Math.max(0, Math.min(1, (time - 19.6 * 60) / 50));

// The sun: up in the morning, across the sky, and down. `low` is how near sunset it is.
export function sunAt(view, time) {
  const p = (time - 7 * 60) / (12 * 60);
  return { p, x: view.width * (0.1 + p * 0.72), y: 96 + 640 * Math.max(0, p - 0.42) ** 1.6 + 120 * Math.max(0, 0.2 - p),
    low: p < 1.04 ? Math.max(0, Math.min(1, (p - 0.55) * 3.4, (1.04 - p) * 10)) : 0 };
}

export function drawSky(ctx, view, ground, { season, time, t }) {
  const day = lightAtTime(time), late = moonUp(time);
  const sky = LOOK[season].sky.map((c, i) => mix(c, day.sky[i], day.much));
  ctx.fillStyle = fade(ctx, 0, 0, 0, ground, sky[0], sky[1], sky[2]);
  ctx.fillRect(0, 0, view.width, ground);

  if (late > 0) {
    const next = scatter(9);
    for (let i = 0; i < 46; i++) {
      const x = next() * view.width, y = next() * 230, r = 0.7 + next() * 1.2;
      ctx.globalAlpha = late * (0.55 + 0.45 * Math.sin(t * (0.6 + next()) + i));
      dot(ctx, x, y, r, '#FFFFFF');
    }
    ctx.globalAlpha = 1;
    ctx.globalAlpha = late;
    dot(ctx, MOON.x, MOON.y, 25, '#FFF8E6');
    for (const [dx, dy, r] of [[-8, -6, 5], [8, 8, 3.6], [5, -10, 2.6]]) dot(ctx, MOON.x + dx, MOON.y + dy, r, '#DCCFD8');
    ctx.globalAlpha = 1;
  }
  // The sun crosses the sky and sinks behind the rooftops.
  const { p, x, y } = sunAt(view, time);
  if (p < 1.04) {
    const colour = mix('#FFF6D8', '#FFC58A', Math.min(1, Math.max(0, (p - 0.6) * 2.6)));
    // It goes before the moon comes, however low the rooftops in front of it are.
    ctx.globalAlpha = Math.min(1, (1.04 - p) * 16);
    halo(ctx, x, y, 190, colour, 0.75);
    halo(ctx, x, y, 46, lighter(colour, 0.6), 1);
    dot(ctx, x, y, 22, lighter(colour, 0.7));
    ctx.globalAlpha = 1;
  }
  clouds(ctx, view, t, sky, season);
}

export function halo(ctx, x, y, r, colour, strength) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, alpha(colour, strength)); g.addColorStop(0.35, alpha(colour, strength * 0.36)); g.addColorStop(1, alpha(colour, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// Fat, soft clouds drifting, in three shapes.
function clouds(ctx, view, t, sky, season) {
  const span = view.width + 420;
  for (let i = 0; i < 6; i++) {
    const size = [1, 0.62, 0.8, 0.5, 0.9, 0.56][i];
    const x = ((i * 257 + t * (3 + size * 4) - view.camera * 0.05 * size) % span + span) % span - 260;
    ctx.globalAlpha = 0.55 + size * 0.35;
    const w = 260 * size, h = 110 * size, y = [58, 24, 120, 92, 14, 150][i];
    sprite(ctx, `cloud${i % 3}`, x, y, w, h, (c) => { c.scale(size, size); paintCloud(c, i % 3); });
    ctx.globalAlpha = 1;
  }
}
function paintCloud(c, shape) {
  const next = scatter(shape + 21);
  const puffs = Array.from({ length: 11 }, (_, i) => {
    const f = i / 10;
    return [34 + f * 192, 74 - Math.sin(f * Math.PI) * (22 + next() * 22), 15 + Math.sin(f * Math.PI) * (13 + next() * 13)];
  });
  for (const [x, y, r] of puffs) dot(c, x, y + 5, r, '#DCD6F0');
  for (const [x, y, r] of puffs) dot(c, x - 1, y - 1, r * 0.95, '#F6F1FB');
  for (const [x, y, r] of puffs) dot(c, x - r * 0.2, y - r * 0.26, r * 0.62, '#FFFFFF');
  // A flat, soft bottom.
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = fade(c, 0, 74, 0, 98, 'rgba(0,0,0,0)', 'rgba(0,0,0,1)');
  c.fillRect(0, 74, 260, 40);
}

// Hills with trees dotted along them, a long way off.
export function drawHills(ctx, view, ground, season) {
  const L = LOOK[season];
  strip(ctx, `hills-${season}`, view, { depth: 0.12, period: 1280, top: ground - 250, height: 250 }, (c) => {
    L.hill.forEach((colour, k) => {
      const y = (x) => 92 + k * 46 - Math.sin((x / 1280) * Math.PI * 4 + k * 2) * 26 - Math.sin((x / 1280) * Math.PI * 10 + k) * 9;
      c.fillStyle = fade(c, 0, 60 + k * 40, 0, 240, lighter(colour, 0.25), colour);
      c.beginPath(); c.moveTo(0, 250);
      for (let x = 0; x <= 1280; x += 8) c.lineTo(x, y(x));
      c.lineTo(1280, 250); c.closePath(); c.fill();
      const next = scatter(k + 4);
      for (let i = 0; i < 34; i++) {
        const x = 20 + next() * 1240, r = 5 + next() * 8;
        dot(c, x, y(x) + 4, r, alpha(mix(L.leaf[1], colour, 0.55), 0.8), r * 1.15);
      }
    });
  });
}

// Hills, then rooftops, each paler and slower the further off they are.
export function drawFar(ctx, view, ground, season) {
  const L = LOOK[season];
  drawHills(ctx, view, ground, season);
  strip(ctx, `roofs-${season}`, view, { depth: 0.36, period: 1440, top: ground - 230, height: 230 }, (c) => paintRooftops(c, L));
  // Haze lies between the rooftops and the street.
  ctx.fillStyle = fade(ctx, 0, ground - 170, 0, ground, alpha(L.sky[2], 0), alpha(L.sky[2], 0.72));
  ctx.fillRect(0, ground - 170, view.width, 170);
}

const WALLS = ['#F3C9C0', '#F6DDB8', '#C9DDEB', '#D9CBEA', '#CFE6D2', '#F2D0DC'];
const ROOFS = ['#C98F93', '#A493BC', '#8FA6C2', '#C79C82'];
function paintRooftops(c, L) {
  const haze = L.sky[2], next = scatter(33);
  let x = 6;
  while (x < 1350) {
    const w = 74 + next() * 56, h = 74 + next() * 66, wall = mix(WALLS[Math.floor(next() * 6)], haze, 0.38), roof = mix(ROOFS[Math.floor(next() * 4)], haze, 0.4);
    const top = 230 - h;
    c.fillStyle = fade(c, 0, top, 0, 230, wall, mix(wall, haze, 0.5));
    c.fillRect(x, top, w, h);
    c.fillStyle = darker(wall, 0.12); c.fillRect(x + w - 10, top, 10, h);
    c.fillStyle = roof;
    rr(c, x + w * 0.68, top - 44, 11, 26, 2); c.fill();
    c.beginPath(); c.moveTo(x - 6, top + 2); c.lineTo(x + w * 0.24, top - 32); c.lineTo(x + w * 0.76, top - 32); c.lineTo(x + w + 6, top + 2); c.closePath();
    c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = roof; c.stroke(); c.fill();
    if (L.snow) {
      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.moveTo(x - 4, top - 4); c.lineTo(x + w * 0.24, top - 35); c.lineTo(x + w * 0.76, top - 35); c.lineTo(x + w + 4, top - 4);
      for (let k = 5; k >= 0; k--) c.quadraticCurveTo(x + ((k + 0.5) * w) / 5.5, top + 1 - (k % 2) * 9, x + (k * w) / 5.5, top - 8);
      c.closePath(); c.fill();
    }
    for (let wy = top + 14; wy < 215; wy += 30) {
      for (let k = 0; k < Math.floor(w / 30); k++) {
        const wx = x + 10 + k * 28;
        rr(c, wx, wy, 14, 18, 4, next() < 0.4 ? mix('#FFE3A6', haze, 0.2) : mix('#A9BEDD', haze, 0.35));
      }
    }
    x += w + 10 + next() * 30;
    // Garden trees between the houses.
    if (x < 1400) { const r = 17 + next() * 13; leafBall(c, x - 10, 230 - r * 1.5, r, L.leaf.map((l) => mix(l, haze, 0.45)), next, 14); }
  }
}

// A round of leaves: shade underneath, colour, then dabs of light on the sunny side.
export function leafBall(c, x, y, r, [dark, middle, light], next, dabs = 40) {
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; dot(c, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.5 + r * 0.12, r * 0.52, dark); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; dot(c, x - r * 0.08 + Math.cos(a) * r * 0.45, y - r * 0.08 + Math.sin(a) * r * 0.4, r * 0.48, middle); }
  dot(c, x, y, r * 0.6, middle);
  for (let i = 0; i < dabs; i++) {
    const a = next() * Math.PI * 2, d = Math.sqrt(next()) * r * 0.95, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.92;
    const sunny = (px - x) + (py - y) < r * 0.1;
    c.fillStyle = alpha(sunny ? light : dark, sunny ? 0.75 : 0.4);
    c.beginPath(); c.ellipse(px, py, r * 0.1 + next() * r * 0.07, r * 0.07, next() * 3, 0, Math.PI * 2); c.fill();
  }
}

// A tree standing at x, swaying a little. In winter some are bare and some are firs.
const TREE = { w: 190, h: 250 };
export function drawTree(ctx, x, ground, season, seed, t, size = 1) {
  const kind = season === 'winter' ? (seed % 2 ? 'fir' : 'bare') : 'leafy', shape = seed % 4;
  ctx.save();
  ctx.translate(x, ground);
  ctx.transform(1, 0, Math.sin(t * 0.7 + seed) * 0.012, 1, 0, 0);
  ctx.scale(size, size);
  sprite(ctx, `tree-${season}-${kind}-${shape}`, -TREE.w / 2, -TREE.h + 6, TREE.w, TREE.h, (c) => {
    c.translate(TREE.w / 2, TREE.h - 6);
    ({ fir: paintFir, bare: paintBare, leafy: paintLeafy })[kind](c, LOOK[season], scatter(shape + 60));
  });
  ctx.restore();
}
const BARK = '#94736E';
function trunk(c, top, width) {
  c.fillStyle = fade(c, -width, 0, width, 0, lighter(BARK, 0.25), BARK, darker(BARK, 0.35));
  c.beginPath(); c.moveTo(-width, 4); c.quadraticCurveTo(-width * 0.45, -20, -width * 0.42, top); c.lineTo(width * 0.42, top); c.quadraticCurveTo(width * 0.45, -20, width, 4);
  c.closePath(); c.fill();
}
function paintLeafy(c, L, next) {
  trunk(c, -120, 11);
  c.strokeStyle = BARK; c.lineCap = 'round'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(0, -80); c.lineTo(-26, -122); c.moveTo(0, -92); c.lineTo(28, -128); c.stroke();
  for (const [x, y, r] of [[-34, -132, 34], [36, -134, 35], [0, -124, 34], [-16, -172, 37], [22, -176, 35], [2, -204, 25]]) {
    leafBall(c, x + next() * 8 - 4, y + next() * 8 - 4, r, L.leaf, next, 44);
  }
}
function paintBare(c, L, next) {
  trunk(c, -96, 10);
  c.lineCap = 'round';
  const tips = [];
  const branch = (x, y, a, len, w) => {
    const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
    c.strokeStyle = w > 3 ? BARK : lighter(BARK, 0.15); c.lineWidth = w;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + ex) / 2 + next() * 6 - 3, (y + ey) / 2, ex, ey); c.stroke();
    tips.push([(x + ex) / 2, (y + ey) / 2 - w / 2, w]);
    if (w > 1.8) for (const turn of [-0.5 - next() * 0.25, 0.45 + next() * 0.3]) branch(ex, ey, a + turn, len * (0.7 + next() * 0.1), w * 0.62);
  };
  branch(0, -84, -Math.PI / 2 - 0.45, 40, 7); branch(0, -90, -Math.PI / 2 + 0.4, 42, 7); branch(0, -92, -Math.PI / 2, 46, 6);
  for (const [x, y, w] of tips) dot(c, x, y - 1, 3 + w * 0.9, '#FFFFFF', 1.6 + w * 0.35);
}
function paintFir(c, L, next) {
  trunk(c, -36, 8);
  const [dark, middle, light] = L.leaf;
  for (let i = 0; i < 5; i++) {
    const y = -24 - i * 38, half = 62 - i * 11, tall = 62;
    c.fillStyle = fade(c, -half, 0, half, 0, light, middle, darker(dark, 0.15));
    c.beginPath(); c.moveTo(0, y - tall);
    c.quadraticCurveTo(half * 0.45, y - 22, half, y);
    for (let k = 4; k > 0; k--) c.quadraticCurveTo(half * ((k - 0.5) / 2 - 1), y + 11, half * ((k - 1) / 2 - 1), y);
    c.quadraticCurveTo(-half * 0.45, y - 22, 0, y - tall); c.closePath(); c.fill();
    c.fillStyle = '#FFFFFF';
    c.beginPath(); c.moveTo(0, y - tall - 2);
    c.quadraticCurveTo(half * 0.4, y - 24, half * 0.86, y - 6); c.quadraticCurveTo(half * 0.5, y - 5, half * 0.36, y - 16);
    c.quadraticCurveTo(half * 0.1, y - 8, -half * 0.12, y - 20); c.quadraticCurveTo(-half * 0.4, y - 4, -half * 0.86, y - 6);
    c.quadraticCurveTo(-half * 0.4, y - 24, 0, y - tall - 2); c.closePath(); c.fill();
  }
  for (let i = 0; i < 16; i++) dot(c, next() * 70 - 35, -30 - next() * 130, 1.6, 'rgba(255,255,255,0.8)');
}

// What grows at the foot of a wall: flowers, or snow with holly in it, or a heap of leaves.
export function flowerBed(c, x, ground, w, season, seed) {
  const L = LOOK[season], next = scatter(seed);
  if (season === 'winter') {
    c.fillStyle = '#FFFFFF';
    c.beginPath(); c.moveTo(x, ground + 2); c.quadraticCurveTo(x + w * 0.2, ground - 15, x + w * 0.5, ground - 8); c.quadraticCurveTo(x + w * 0.8, ground - 17, x + w, ground + 2); c.closePath(); c.fill();
    for (let i = 0; i < w / 34; i++) {
      const px = x + 12 + next() * (w - 24);
      for (const a of [-0.7, 0.7]) { c.fillStyle = '#6FA58A'; c.beginPath(); c.ellipse(px + a * 7, ground - 12, 7, 3.4, a, 0, Math.PI * 2); c.fill(); }
      dot(c, px, ground - 14, 2.4, '#D8607A'); dot(c, px + 3.5, ground - 11.5, 2.4, '#D8607A');
    }
    return;
  }
  for (let i = 0; i < w / 4; i++) {
    const px = x + next() * w, h = 7 + next() * 13;
    c.strokeStyle = mix(L.grass, '#4F9A6A', 0.25 + next() * 0.4); c.lineWidth = 2.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(px, ground + 1); c.quadraticCurveTo(px, ground - h * 0.6, px + next() * 8 - 4, ground - h); c.stroke();
  }
  for (let i = 0; i < w / 13; i++) {
    const px = x + 4 + next() * (w - 8), py = ground - 8 - next() * 13, colour = L.blooms[Math.floor(next() * L.blooms.length)];
    if (season === 'autumn') { c.fillStyle = L.leaf[Math.floor(next() * 3)]; c.beginPath(); c.ellipse(px, ground - next() * 9, 5.5, 3.2, next() * 3, 0, Math.PI * 2); c.fill(); continue; }
    for (let k = 0; k < 5; k++) dot(c, px + Math.cos(k * 1.257) * 2.8, py + Math.sin(k * 1.257) * 2.8, 2.3, colour);
    dot(c, px, py, 1.7, colour === '#FFD04D' || colour === '#FFD766' ? '#E8944A' : '#FFD04D');
  }
}

// The weather. `near` is the layer in front of everyone: fewer, bigger and softer.
export function drawWeather(ctx, view, { season, t, shower = 0 }, near = false) {
  const n = season === 'mild' ? 0 : near ? 9 : { winter: 74, spring: 22, summer: 12, autumn: 20 }[season];
  const L = LOOK[season], h = view.height + 40, w = view.width + 80, drift = view.camera * (near ? 1.25 : 0.7);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const s = i * 83.7 + (near ? 41 : 0), big = near ? 2.6 : 0.7 + (i % 4) * 0.2;
    const speed = (season === 'winter' ? 20 : season === 'summer' ? -7 : 30) * (near ? 1.7 : 0.7 + (i % 5) * 0.12);
    const y = (((t * speed + s * 3.1) % h) + h) % h - 20;
    const x = (((s * 9.3 + t * (season === 'autumn' ? 22 : 7) + Math.sin(t * 0.8 + i) * 24 - drift) % w) + w) % w - 40;
    ctx.globalAlpha = near ? 0.42 : 0.55 + (i % 4) * 0.13;
    if (season === 'winter') near ? soft(ctx, x, y, 11 + (i % 3) * 5, '#FFFFFF') : dot(ctx, x, y, 1.4 + (i % 3) * 0.9, '#FFFFFF');
    else if (season === 'summer') { if (!near) soft(ctx, x, y, 3.2, '#FFFBE6'); }
    else {
      // Petals and leaves turn over as they fall.
      ctx.fillStyle = L.leaf[1 + (i % 2)];
      ctx.beginPath(); ctx.ellipse(x, y, (season === 'autumn' ? 5 : 3.6) * big, Math.abs(Math.sin(t * 1.6 + i)) * 2.6 * big + 0.6, t * 0.9 + i, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  if (season === 'summer' && !near) for (let i = 0; i < 3; i++) butterfly(ctx, view, t, i);
  if (shower > 0) {
    ctx.strokeStyle = `rgba(236,244,255,${(near ? 0.5 : 0.6) * shower})`; ctx.lineWidth = near ? 2.4 : 1.4; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < (near ? 16 : 80); i++) {
      const y = ((t * (near ? 620 : 430) + i * 97) % h) - 20, x = (((i * 137.3 - y * 0.16 - drift) % w) + w) % w - 40, len = near ? 24 : 13;
      ctx.moveTo(x, y); ctx.lineTo(x - len * 0.16, y + len);
    }
    ctx.stroke();
  }
  ctx.restore();
}
function soft(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, alpha(colour, 0.95)); g.addColorStop(0.45, alpha(colour, 0.55)); g.addColorStop(1, alpha(colour, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function butterfly(ctx, view, t, i) {
  const span = view.width + 200, x = (((i * 390 + t * 16 + Math.sin(t * 0.9 + i * 2) * 60 - view.camera) % span) + span) % span - 100;
  const y = 300 + i * 26 + Math.sin(t * 1.7 + i) * 26, flap = 0.25 + Math.abs(Math.sin(t * 9 + i)) * 0.75;
  for (const side of [-1, 1]) {
    ctx.fillStyle = ['#FFB35E', '#F797B6', '#A9A0F0'][i];
    ctx.beginPath(); ctx.ellipse(x + side * 4 * flap, y - 2, 5 * flap, 5.5, side * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + side * 3 * flap, y + 4, 3.6 * flap, 3.8, side * -0.4, 0, Math.PI * 2); ctx.fill();
  }
  rr(ctx, x - 1, y - 5, 2, 11, 1, '#6B5A7A');
}

// The light of the day falls on the street as a tint, not a dark sheet, so the colours stay
// sweet; then the windows give their light back. People are on a layer of their own (see
// drawLayer), so a lit window shines behind them and never through them.
// `light` is another colour of light, for a place the clock does not change (sunset.js).
export function lightStreet(ctx, view, time, windows, light = lightAtTime(time).light) {
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, view.width, view.height);
  const lit = lampsLit(time);
  if (lit > 0) {
    ctx.globalCompositeOperation = 'screen';
    for (const { x, y, w, h, r = 5 } of windows) {
      rr(ctx, x, y, w, h, r, `rgba(255,190,104,${0.82 * lit})`);
      halo(ctx, x + w / 2, y + h / 2, Math.max(w, h) * 1.25, '#FFB05E', 0.3 * lit);
    }
    const late = moonUp(time);
    if (late > 0) halo(ctx, MOON.x, MOON.y, 84, '#FFF2D0', 0.8 * late);
  }
  ctx.restore();
}

// The layer already has the camera's closeness and place in it, so it goes on dot for dot.
function layOn(ctx) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(layer.canvas, 0, 0); ctx.restore(); }

// Draws `paint` on a clear layer, tints it with the light of the day, and lays it on top.
let layer = null;
function onLayer(ctx, paint) {
  layer ??= document.createElement('canvas').getContext('2d');
  const { canvas } = ctx;
  if (layer.canvas.width !== canvas.width || layer.canvas.height !== canvas.height) Object.assign(layer.canvas, { width: canvas.width, height: canvas.height });
  layer.setTransform(1, 0, 0, 1, 0, 0);
  layer.clearRect(0, 0, canvas.width, canvas.height);
  layer.setTransform(ctx.getTransform());
  layer.save();
  paint(layer);
  layer.restore();
}
export function drawLayer(ctx, view, time, paint, tint = lightAtTime(time).light) {
  onLayer(ctx, paint);
  // Multiplying would paint the empty parts too. This wash turns white into exactly the
  // colour of the light and leaves the darks dark, only where something is drawn.
  const light = tint.match(/\d+/g).map((v) => v / 255), a = (1 - Math.min(...light)) * 0.9;
  if (a > 0.005) {
    layer.save();
    layer.globalCompositeOperation = 'source-atop';
    layer.fillStyle = `rgba(${light.map((v) => Math.round(Math.max(0, (v - 1 + a) / a) * 255)).join(',')},${a})`;
    layer.fillRect(0, 0, view.width, view.height);
    layer.restore();
  }
  layOn(ctx);
}

// Lays a whole scene over the one already there, `much` of the way (D153): one sky or one stretch
// of road melting into the next.
export function drawFaded(ctx, view, much, paint) {
  if (much <= 0) return;
  if (much >= 1) { paint(ctx); return; }
  onLayer(ctx, paint);
  ctx.save(); ctx.globalAlpha = much; layOn(ctx); ctx.restore();
}

// The street lamps, shining on everything near them.
export function lightLamps(ctx, time, lamps, lampY) {
  const lit = lampsLit(time);
  if (lit <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const x of lamps) {
    halo(ctx, x, lampY, 150, '#FFC77E', 0.75 * lit);
    ctx.fillStyle = fade(ctx, 0, lampY, 0, lampY + 160, `rgba(255,200,130,${0.24 * lit})`, 'rgba(255,200,130,0)');
    ctx.beginPath(); ctx.moveTo(x - 8, lampY); ctx.lineTo(x + 8, lampY); ctx.lineTo(x + 78, lampY + 160); ctx.lineTo(x - 78, lampY + 160); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// Smoke curling up from a chimney whose top is at x, y.
export function drawSmoke(ctx, x, y, t, seed = 0) {
  for (let i = 0; i < 5; i++) {
    const p = (t * 0.16 + i / 5 + seed) % 1;
    dot(ctx, x + Math.sin(p * 5 + i) * 5 + p * 22, y - p * 62, 5 + p * 13, `rgba(255,250,255,${0.5 * Math.sin(p * Math.PI)})`);
  }
}

// Snow lying along a ledge: a soft, lumpy top and a lavender underside.
export function snowCap(c, x, y, w, deep, seed) {
  const next = scatter(seed + 5), n = Math.max(3, Math.round(w / 26));
  for (const [dy, colour] of [[2.5, '#CFCBE8'], [0, '#FFFFFF']]) {
    c.fillStyle = colour;
    c.beginPath(); c.moveTo(x, y + dy);
    c.quadraticCurveTo(x, y - deep + dy, x + 8, y - deep + dy);
    for (let i = 1; i <= n; i++) { const a = x + 8 + ((w - 16) * (i - 0.5)) / n; c.quadraticCurveTo(a, y - deep - 5 + dy, x + 8 + ((w - 16) * i) / n, y - deep + dy); }
    c.quadraticCurveTo(x + w, y - deep + dy, x + w, y + dy);
    for (let i = n; i > 0; i--) { const drip = 2 + (dy ? 4 : next() * 7); c.quadraticCurveTo(x + (w * (i - 0.5)) / n, y + drip * 1.5 + dy, x + (w * (i - 1)) / n, y + dy); }
    c.closePath(); c.fill();
  }
}
