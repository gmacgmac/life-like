// The two boats you row (D153): home across the sea from France, out of its sunset and into
// England's real weather, and the river boat between the High Street and the seaside. Drawing
// only: the rules are in engine/travel.js.

import { drawCharacter } from '../art/character.js';
import { lookFromSeed } from '../art/looks.js';
import { boat } from '../art/franceland.js';
import { drawSea, HORIZON, SAND } from '../art/coast.js';
import { duck } from '../art/parkland.js';
import { drawSunset, drawFarParis, parisTwinkles, sunsetLight, SUNSET, SUNSET_TIME, SUN_DOWN } from '../art/sunset.js';
import { drawSky, drawHills, drawTree, drawWeather, drawLayer, drawFaded, lightStreet, lightAtTime, flowerBed, snowCap, LOOK } from '../art/scenery.js';
import { ease, along } from '../art/ridescape.js';
import { drawSighting } from '../art/sightings.js';
import { SHADOW, ROUNDED, alpha, lighter, darker, mix, rr, dot, fade, sprite, strip, scatter } from '../art/paint.js';
import { laneOf } from '../engine/travel.js';
import { rideSign } from './rides.js';

// Someone rowing: harder when they paddle, rocking on the water, with a wake behind. `scale` makes
// a boat further off smaller.
function rower(ctx, look, bx, by, t, push, scale = 1) {
  const rock = Math.sin(t * 1.6) * 0.07, stroke = Math.sin(t * (2 + push * 6)) * (0.35 + push * 0.4);
  ctx.save();
  ctx.translate(bx, by); ctx.scale(scale, scale);
  dot(ctx, 0, 12, 92, 'rgba(70,92,150,0.2)', 9);
  ctx.save(); ctx.rotate(rock);
  ctx.save(); ctx.beginPath(); ctx.rect(-90, -200, 180, 174); ctx.clip();
  drawCharacter(ctx, look, { x: 0, y: 30, height: 170, facing: 1, pose: { breath: t }, hold: [10, -80 + Math.sin(stroke) * 3] });
  ctx.restore();
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const ex = side * 10 + Math.cos(stroke) * 110 * side, ey = 6 + Math.sin(stroke) * 20;
    ctx.strokeStyle = '#C79A7C'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(side * 10, -50); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(Math.atan2(ey + 50, ex - side * 10)); rr(ctx, -20, -6, 32, 12, 6, '#F0D2B0'); ctx.restore();
    if (ey > 6) { ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(ex, ey + 4, 18, 4, 0, 0, Math.PI * 2); ctx.stroke(); }
  }
  ctx.restore();
  boat(ctx, 0, 0, rock);
  for (let k = 0; k < 4 + Math.round(push * 6); k++) { const p = (t * 0.9 + k * 0.21) % 1; dot(ctx, -74 - k * 15 - p * 12, 4 + (k % 2) * 6, 7 - k * 0.4 + p * 3, `rgba(255,255,255,${0.7 * (1 - p * 0.7)})`, 2.6); }
  ctx.restore();
}

// The boat home (D129). France slips away behind you on the left with the sun going down, then the
// sky turns into England's own and the white cliffs come in on the right.
export function drawBoatRide(ctx, { view: size, t, look, progress, push, air, spot }) {
  const { season, time } = air, england = ease(progress, 0.3, 0.68), h = size.height, view = { ...size, camera: progress * 900 };
  const dusk = { ...size, camera: progress * 260 };
  ctx.save(); ctx.translate(0, HORIZON - 288); drawSunset(ctx, dusk, { season, t, sunX: size.width * 0.3 }); ctx.restore();
  drawSea(ctx, view, { season, time: SUNSET_TIME, t, low: h }, () => {
    const x = 250 - progress * 1100;
    ctx.save(); ctx.translate(0, HORIZON - SUN_DOWN - 4); drawFarParis(ctx, x, season); parisTwinkles(ctx, x, t, 0.8); ctx.restore();
    const S = SUNSET_SHORE[season]; ctx.fillStyle = S; ctx.beginPath(); ctx.moveTo(x - 260, HORIZON + 3); ctx.quadraticCurveTo(x - 40, HORIZON - 14, x + 190, HORIZON - 8); ctx.quadraticCurveTo(x + 330, HORIZON - 7, x + 470, HORIZON + 3); ctx.fill();
  });
  // The sky's colours lie on the water.
  const S = SUNSET[season].sky; ctx.fillStyle = fade(ctx, 0, HORIZON, 0, h, alpha(S[2], 0.62), alpha(S[1], 0.6), alpha(S[0], 0.62)); ctx.fillRect(0, HORIZON, size.width, h - HORIZON);
  // The sun's path on the water, down to where you are.
  for (let i = 0; i < 18; i++) dot(ctx, size.width * 0.3 + Math.sin(t * 0.9 + i * 1.7) * (4 + i), HORIZON + 8 + i * 13, 16 + i * 5 + Math.sin(t * 1.7 + i * 2.1) * 9, 'rgba(255,224,170,0.4)', 1.8 + i * 0.12);
  drawFaded(ctx, view, england, (pen) => {
    drawSky(pen, view, HORIZON + 40, { season, time, t });
    // The cliffs stand on the right as you come in: this is where coast.js puts them.
    drawSea(pen, { ...view, camera: 5200 * (1 - ease(progress, 0.42, 1)) }, { season, time, t, low: h });
  });
  const light = mix(sunsetLight(season), lightAtTime(time).light, england);
  lightStreet(ctx, view, england > 0.5 ? time : 12 * 60, [], light);
  drawLayer(ctx, view, time, (pen) => {
    drawSighting(pen, view, spot, { t, y: 346, season });
    rower(pen, look, size.width * 0.44, 446 + Math.sin(t * 1.8) * 5, t, push);
    // Waves in front of the boat, so it sits in the water.
    for (let k = 0; k < 13; k++) { const x = ((k * 90 - t * 34) % (size.width + 180) + size.width + 180) % (size.width + 180) - 90; dot(pen, x, 516 + (k % 3) * 9 + Math.sin(t * 1.4 + k) * 2, 40 + (k % 4) * 10, 'rgba(255,255,255,0.34)', 3); }
    if (england > 0.3) drawWeather(pen, view, { ...air, t, shower: air.shower * england });
  }, light);
  rideSign(ctx, size, '⛵  Paddling home to England!', { sub: '← → in turn to paddle faster', w: 400, progress });
}
const SUNSET_SHORE = { winter: '#B8A6D6', spring: '#C9B4CE', summer: '#D3A9A8', autumn: '#B98AA2' };

// The river boat (D132), seen from the bank: the river runs left to right, the far side up the
// screen, ↑ ↓ moving you nearer or further across. The bridge is at the High Street's end; at the
// other the land comes to a point and the river opens into the sea.
const RIVER_LONG = 4000, RIVER_TOP = 214, RIVER_BOTTOM = 474, YOU_AT = 300;
const laneY = (lane) => RIVER_TOP + 24 + lane * (RIVER_BOTTOM - RIVER_TOP - 40);
const RIVAL = lookFromSeed(11);
const WATER = { winter: ['#C4D6EE', '#8FB2DA'], spring: ['#B4E0EE', '#79BFDD'], summer: ['#A4E2EC', '#5CB9DC'], autumn: ['#C0D3E6', '#86AECF'] };
export function drawRiverRide(ctx, { view: size, t, look, ride, air, spot }) {
  const w = size.width, h = size.height, { season, time } = air, L = LOOK[season], cam = ride.progress * RIVER_LONG - YOU_AT, view = { ...size, camera: cam + 2000 };
  const sx = (at) => at * RIVER_LONG - cam, down = ride.to === 'sea', seaX = sx(down ? 1 : 0), way = down ? 1 : -1;
  drawSky(ctx, view, RIVER_TOP, { ...air, t });
  // The sea beyond the last of the land.
  ctx.fillStyle = fade(ctx, 0, 158, 0, RIVER_TOP + 10, WATER[season][1], lighter(WATER[season][0], 0.2)); ctx.fillRect(0, 158, w, 70);
  for (let i = 0; i < 9; i++) dot(ctx, ((i * 137 + t * 9) % (w + 60)) - 30, 166 + (i % 4) * 11, 22, 'rgba(255,255,255,0.5)', 1.2);
  // The far bank, coming down to a sandy point at the sea's end.
  const land = () => { const x = seaX + way * 60, far = down ? -40 : w + 40; ctx.beginPath(); ctx.moveTo(far, -60); ctx.lineTo(x - way * 520, -60); ctx.bezierCurveTo(x - way * 300, 60, x - way * 230, 176, x, RIVER_TOP + 6); ctx.lineTo(far, RIVER_TOP + 6); ctx.closePath(); };
  ctx.save(); land(); ctx.clip();
  drawHills(ctx, view, 214, season);
  strip(ctx, `river-bank-${season}`, view, { depth: 1, period: 1200, top: 160, height: 66 }, (c) => bank(c, 1200, 66, season, 501));
  const sand = seaX - way * 330; ctx.fillStyle = fade(ctx, sand, 0, sand + way * 220, 0, alpha(SAND[season][0], 0), SAND[season][0]); ctx.fillRect(down ? sand : -20, 172, down ? w - sand + 20 : sand + 20, 60);
  along(view, { camera: view.camera, when: () => 0 }, 150, (i, x) => { if ((seaX - x) * way > 260) drawTree(ctx, x, 196 + (Math.abs(i) % 3) * 4, season, Math.abs(i * 3 + 1), t, 0.46 + (Math.abs(i) % 3) * 0.07); }, 60);
  ctx.restore();
  water(ctx, size, season, cam, t, seaX, way);
  const bridgeX = sx(down ? 0 : 1) + (down ? -60 : 60);
  if (bridgeX > -140 && bridgeX < w + 140) stoneBridge(ctx, bridgeX, h, season);
  lightStreet(ctx, view, time, []);
  drawLayer(ctx, view, time, (pen) => {
    drawSighting(pen, view, spot, { t, y: RIVER_TOP + 52, season });
    // Everything on the water, further across first, so nearer things are drawn over it.
    const things = ride.obstacles.map((o) => ({ y: laneY(laneOf(o, ride.t)), draw: (y) => inTheRiver(pen, o, sx(o.at), y, t, season) }));
    if (ride.rival !== null) things.push({ y: laneY(0.04), draw: (y) => rower(pen, RIVAL, sx(ride.rival), y, t + 1, 0.8, 0.5) });
    const shake = ride.bump > 0 ? Math.sin(t * 60) * 4 * ride.bump : 0;
    things.push({ y: laneY(ride.lane), draw: (y) => rower(pen, look, YOU_AT + shake, y, t, ride.push, 0.5 + ride.lane * 0.2) });
    things.sort((a, b) => a.y - b.y).forEach((it) => it.draw(it.y));
    // The near bank, with reeds you look through.
    pen.save(); const x = seaX + way * 40, far = down ? -40 : w + 40; pen.beginPath(); pen.moveTo(far, RIVER_BOTTOM - 40); pen.lineTo(x - way * 200, RIVER_BOTTOM - 40); pen.quadraticCurveTo(x - way * 40, RIVER_BOTTOM - 6, x, h + 10); pen.lineTo(far, h + 10); pen.closePath(); pen.clip();
    strip(pen, `river-near-${season}`, { ...view, camera: view.camera * 1.12 }, { depth: 1, period: 1200, top: RIVER_BOTTOM - 34, height: 104 }, (c) => { c.translate(0, 34); bank(c, 1200, 70, season, 502, true); });
    pen.restore();
    drawWeather(pen, view, { ...air, t });
  });
  if (ride.bump > 0) { ctx.save(); ctx.font = `800 24px ${ROUNDED}`; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.strokeStyle = '#FFFDF7'; ctx.fillStyle = '#BC3F50'; const words = ride.bumped === 'duck' ? 'Quack! 🦆' : 'Bump!', y = laneY(ride.lane) - 124; ctx.strokeText(words, YOU_AT, y); ctx.fillText(words, YOU_AT, y); ctx.restore(); }
  const title = down ? 'Down the river to the seaside!' : 'Up the river to the High Street!';
  rideSign(ctx, size, `${ride.rival === null ? '⛵' : '🏁'}  ${title}`, { sub: '← → in turn to paddle  ·  ↑ ↓ to steer', w: 430, progress: ride.progress });
  if (ride.rival !== null) { dot(ctx, w / 2 - 187 + 374 * Math.min(1, ride.rival), 89.5, 8, '#FFFDF7'); dot(ctx, w / 2 - 187 + 374 * Math.min(1, ride.rival), 89.5, 6, '#E4696B'); }
}

// Grass with flowers, rushes along the edge, and snow or leaves on it.
function bank(c, long, high, season, seed, near = false) {
  const L = LOOK[season], next = scatter(seed);
  c.fillStyle = fade(c, 0, 0, 0, high, lighter(L.grass, near ? 0.12 : 0.24), darker(L.grass, near ? 0.06 : 0.1)); c.beginPath(); c.moveTo(0, high); for (let x = 0; x <= long; x += 10) c.lineTo(x, 7 + Math.sin((x / long) * Math.PI * 8) * 3 + Math.sin((x / long) * Math.PI * 22) * 1.4); c.lineTo(long, high); c.closePath(); c.fill();
  for (let i = 0; i < 60; i++) dot(c, 40 + next() * (long - 80), 18 + next() * (high - 20), 14 + next() * 26, next() < 0.5 ? 'rgba(255,255,255,0.2)' : alpha(SHADOW, 0.07), 2.5);
  for (const x of [80, 380, 640, 960]) flowerBed(c, x, near ? 30 : 34, 90, season, x + seed);
  const y = near ? 8 : high - 2;
  for (let k = 0; k < (near ? 8 : 12); k++) { const mid = 60 + k * (long / (near ? 8 : 12)) + next() * 40; for (let i = 0; i < (near ? 11 : 6); i++) { const x = mid + (i - 5) * 6 + next() * 4, tall = (near ? 24 : 11) + next() * (near ? 16 : 7), lean = next() * 8 - 4; c.strokeStyle = L.snow ? '#C9B79E' : mix(L.grass, '#5F9A62', 0.4 + next() * 0.4); c.lineWidth = near ? 3 : 1.9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - tall * 0.6, x + lean, y - tall); c.stroke(); if (i % 4 === 1) rr(c, x + lean - 2.4, y - tall - 9, 4.8, 12, 2.4, '#A97C66'); } }
}
function water(ctx, size, season, cam, t, seaX, way) {
  const w = size.width, h = size.height, [pale, deep] = WATER[season], L = LOOK[season];
  ctx.fillStyle = fade(ctx, 0, RIVER_TOP, 0, h, lighter(pale, 0.2), pale, deep, darker(deep, 0.08)); ctx.fillRect(0, RIVER_TOP, w, h - RIVER_TOP);
  ctx.fillStyle = fade(ctx, 0, RIVER_TOP, 0, RIVER_TOP + 26, alpha(mix(L.grass, SHADOW, 0.3), 0.34), alpha(L.grass, 0)); const point = seaX + way * 60, far = way > 0 ? -20 : w + 20; ctx.beginPath(); ctx.moveTo(far, RIVER_TOP); ctx.lineTo(point, RIVER_TOP); ctx.lineTo(point - way * 260, RIVER_TOP + 26); ctx.lineTo(far, RIVER_TOP + 26); ctx.fill();
  ctx.save(); ctx.lineCap = 'round';
  for (let row = 0; row < 9; row++) {
    const y = RIVER_TOP + 16 + row * 30, step = 96 + row * 12, long = 20 + row * 5;
    ctx.strokeStyle = `rgba(255,255,255,${0.36 + row * 0.03})`; ctx.lineWidth = 1.8 + row * 0.2; ctx.beginPath();
    for (let x = -((cam * (0.75 + row * 0.04) + t * 16 + row * 37) % step) - step; x < w + step; x += step) { const rise = y + Math.sin(t * 1.3 + x * 0.02 + row) * 2; ctx.moveTo(x, rise); ctx.quadraticCurveTo(x + long / 2, rise - 4, x + long, rise); }
    ctx.stroke();
  }
  // Floating by: ice in winter, petals, lily pads, or leaves.
  for (let i = 0; i < 16; i++) {
    const span = w + 200, x = (((i * 173 - cam * 0.92) % span) + span) % span - 100, y = RIVER_TOP + 24 + ((i * 67) % 216), r = 7 + (i % 3) * 3;
    if (season === 'winter') { dot(ctx, x, y + 2, r * 2.2, alpha(SHADOW, 0.18), r * 0.6); dot(ctx, x, y, r * 2.2, 'rgba(255,255,255,0.85)', r * 0.55); }
    else if (season === 'summer') { if (i % 2) continue; dot(ctx, x, y, r * 1.5, '#7FC08A', r * 0.5); dot(ctx, x + 4, y - 3, 5, '#F9B4C8', 3.4); dot(ctx, x + 4, y - 4, 2, '#FFE08A'); }
    else { ctx.fillStyle = L.leaf[i % 3]; ctx.beginPath(); ctx.ellipse(x, y, r * 0.66, r * 0.28, i, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}

// The stone bridge at the High Street's end, and the arch you row under.
function stoneBridge(ctx, x, h, season) {
  const top = RIVER_TOP - 62, tall = h - top;
  sprite(ctx, `river-bridge-${season}`, x - 90, top - 12, 180, tall + 12, (c) => {
    c.translate(90, 12); const S = '#D8C3B4', next = scatter(505), ay = RIVER_TOP + 8 - top, ah = RIVER_BOTTOM - RIVER_TOP - 10;
    rr(c, -72, 0, 144, tall, 4, fade(c, -72, 0, 72, 0, lighter(S, 0.4), S, darker(S, 0.2)));
    for (let y = 8, k = 0; y < tall; y += 17, k++) for (let bx = -72 + (k % 2) * -16; bx < 72; bx += 33) { const a = Math.max(-70, bx + 1.5), b = Math.min(70, bx + 31); if (b - a > 6) rr(c, a, y + 1, b - a, 14, 4, next() < 0.5 ? 'rgba(255,250,242,0.38)' : alpha(SHADOW, 0.08)); }
    rr(c, -56, ay - 10, 112, ah + 20, 56, lighter(S, 0.3)); rr(c, -47, ay, 94, ah, 47, fade(c, 0, ay, 0, ay + ah, '#5F74A8', '#7FA3CC')); rr(c, -47, ay, 94, ah, 47); c.strokeStyle = alpha(SHADOW, 0.35); c.lineWidth = 3; c.stroke();
    rr(c, -80, -8, 160, 13, 6, '#FFF6EA'); for (let k = 0; k < 6; k++) rr(c, -74 + k * 26, 4, 15, 8, 3, '#EBDCD2');
    if (LOOK[season].snow) snowCap(c, -80, -5, 160, 7, 4); else for (let k = 0; k < 26; k++) dot(c, -70 + next() * 40, 12 + next() * 90, 4 + next() * 4, mix(LOOK[season].grass, '#5FA36E', next() * 0.7));
  });
}

// A duck bobbing, a mossy rock or a floating log at (x, y). A duck you bumped flaps up and away.
function inTheRiver(ctx, o, x, y, t, season) {
  if (x < -90 || x > 1400) return;
  const snow = LOOK[season].snow;
  if (o.kind === 'duck') {
    if (o.hit) { const up = 60 + Math.abs(Math.sin(t * 2)) * 70; ctx.save(); ctx.globalAlpha = 0.75; duck(ctx, x + 20, y - up, 1, 1.35, false, '#F6D77A'); ctx.restore(); return; }
    duck(ctx, x, y + Math.sin(t * 3 + o.at * 50) * 2, -1, 1.4, false, Math.round(o.at * 100) % 2 ? '#FFFFFF' : '#D9B79C'); return;
  }
  dot(ctx, x, y + 3, o.kind === 'rock' ? 46 : 62, 'rgba(255,255,255,0.7)', 7);
  sprite(ctx, `river-${o.kind}-${snow}`, x - 62, y - 40, 124, 50, (c) => {
    c.translate(62, 40); const next = scatter(509);
    if (o.kind === 'rock') {
      c.fillStyle = fade(c, -30, -32, 30, 4, '#D6CEE4', '#A79BC0', '#8478A4'); c.beginPath(); c.moveTo(-38, 4); c.bezierCurveTo(-42, -16, -22, -34, -2, -33); c.bezierCurveTo(22, -34, 40, -16, 38, 4); c.closePath(); c.fill();
      if (snow) snowCap(c, -26, -24, 48, 6, 3); else for (let i = 0; i < 22; i++) dot(c, -20 + next() * 36, -31 + next() * 9, 4, mix('#8FCB8C', '#5FA36E', next()), 2.6);
      dot(c, -16, -13, 9, 'rgba(255,255,255,0.35)', 4);
    } else {
      rr(c, -54, -15, 106, 21, 10, fade(c, 0, -15, 0, 6, '#D3A98E', '#A37A6C')); dot(c, 48, -4.5, 7, '#F2D3B4', 10); dot(c, 48, -4.5, 3.6, '#D3A98E', 6);
      for (let i = 0; i < 6; i++) rr(c, -44 + i * 14, -11 + (i % 3) * 5, 18, 1.8, 0.9, alpha(SHADOW, 0.3)); rr(c, -14, -25, 8, 13, 4, '#B98C78'); if (snow) snowCap(c, -44, -13, 80, 5, 5); else { dot(c, -10, -27, 9, '#8FCB8C', 4); }
    }
  }, 3);
  if (o.hit) for (let k = 0; k < 5; k++) dot(ctx, x - 30 + k * 15, y - 14 - Math.abs(Math.sin(t * 8 + k)) * 16, 3.4, 'rgba(255,255,255,0.9)');
}
