// The street outside the shop: where the surplus gets sold. Painted soft (D144): rounded
// buildings with brick, curtains and plants, under a sky that follows the clock, in whichever
// season it is. The painting is in shopfront.js (buildings) and scenery.js (everything else).

import { hotelFront } from './hotel.js';
import { riverFront } from './river.js';
import { mobileHome } from './homes.js';
import { paintShopfront, shopWindows, officeWindows, shopSwing, chimneySmoke, officeTower, busStop, station, footpath, SHOP_PAD } from './shopfront.js';
import { LOOK, drawSky, drawFar, drawTree, drawWeather, flowerBed, snowCap } from './scenery.js';
import { ROUNDED, SHADOW, alpha, lighter, darker, mix, rr, dot, fade, sprite, strip, grain, bricks, scatter, seedOf } from './paint.js';

export { station, footpath };

export const STREET = {
  groundY: 452,      // the pavement the player stands on
  kerbY: 486,
  doorX: 240,        // the shop you came out of
  width: 2600,
};

const POST = '#6C6485', SIGN = '#1F7A5A';
const WALL_HEIGHT = 74;
const PLAIN = { season: 'winter', time: 12 * 60, shower: 0 };

// The low walls in the gaps between shopfronts, left to right. Graffiti goes on these.
export function wallGaps(street) {
  const out = [];
  for (let i = 0; i + 1 < street.fronts.length; i++) {
    const a = street.fronts[i];
    out.push({ after: a.name, left: a.x + a.width, right: street.fronts[i + 1].x });
  }
  return out;
}

// `air` is { season, time, shower }: what the day outside is like.
export function drawStreet(ctx, street, view, t = 0, tags = [], air = PLAIN) {
  drawSky(ctx, view, STREET.groundY, { ...air, t });
  drawFar(ctx, view, STREET.groundY, air.season);
  gardens(ctx, street, view, t, tags, air.season);
  shopfronts(ctx, street, view, t, air);
  frontTags(ctx, street, view, tags);
  ground(ctx, view, air, t);
}

// What stands out on the pavement and the road, nearer than the buildings: drawn with the people.
export function drawStreetThings(ctx, street, view, t, air) {
  cars(ctx, street, view, air.season);
  signposts(ctx, street, view, air.season);
  lamps(ctx, view, air.season);
  drawWeather(ctx, view, { ...air, t });
}

const onScreen = (view, x, w, room = 80) => x + w > -room && x < view.width + room;

// Between the shops: trees behind a brick wall, with something growing at the foot of it.
function gardens(ctx, street, view, t, tags, season) {
  for (const wall of wallGaps(street)) {
    const x = wall.left - view.camera, w = wall.right - wall.left, g = STREET.groundY;
    if (!onScreen(view, x, w, 120)) continue;
    const seed = seedOf(wall.after);
    if (w > 70) {
      drawTree(ctx, x + w * 0.34, g - 8, season, seed, t, 1.02);
      drawTree(ctx, x + w * 0.76, g - 4, season, seed + 1, t, 0.78);
    }
    const top = WALL_HEIGHT + 16, colour = '#D9AFA0';
    sprite(ctx, `wall-${wall.after}-${Math.round(w)}-${season}`, x - 6, g - top, w + 12, top + 6, (c) => {
      c.translate(6, top);
      c.fillStyle = fade(c, 0, -WALL_HEIGHT, 0, 0, lighter(colour, 0.22), colour, darker(colour, 0.18));
      c.fillRect(0, -WALL_HEIGHT, w, WALL_HEIGHT);
      bricks(c, 0, -WALL_HEIGHT + 6, w, WALL_HEIGHT - 4, colour, seed, 0.5);
      c.fillStyle = alpha(SHADOW, 0.16); c.fillRect(0, -WALL_HEIGHT, w, 6);
      rr(c, -4, -WALL_HEIGHT - 6, w + 8, 10, 4, lighter(colour, 0.5));
      c.translate(-6, -top); grain(c, w + 12, top, seed, 0.06); c.translate(6, top);
      if (LOOK[season].snow) snowCap(c, -5, -WALL_HEIGHT - 4, w + 10, 9, seed);
      flowerBed(c, 4, 0, w - 8, season, seed);
    });
    const tag = tags.find((k) => k.after === wall.after);
    if (tag) graffiti(ctx, tag, x + tag.at * w, g - WALL_HEIGHT / 2);
  }
}

// Kit's tags on the shop fronts themselves: big, up by the roofline, so the crowd standing
// outside does not hide them.
function frontTags(ctx, street, view, tags) {
  for (const tag of tags) {
    const front = tag.front && street.fronts.find((f) => f.name === tag.front);
    if (!front) continue;
    const y = STREET.groundY - Math.min(front.height, 220) + 24;
    graffiti(ctx, tag, front.x + front.width / 2 - view.camera, y, 32);
  }
}

// A spray-painted name: fat letters with a dark outline and a drip or two.
function graffiti(ctx, tag, cx, cy, size = 22) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.08);
  ctx.font = `900 italic ${size}px ${ROUNDED}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#4A3F66';
  ctx.strokeText(tag.word.toUpperCase(), 0, 0);
  ctx.fillStyle = tag.colour;
  ctx.fillText(tag.word.toUpperCase(), 0, 0);
  const half = ctx.measureText(tag.word).width / 2;
  rr(ctx, -half * 0.5, 8, 2.5, 10, 1.2, tag.colour);
  rr(ctx, half * 0.4, 8, 2.5, 6, 1.2, tag.colour);
  ctx.restore();
}

function shopfronts(ctx, street, view, t, { season }) {
  const g = STREET.groundY;
  for (const front of street.fronts) {
    const x = front.x - view.camera, door = front.doorX - view.camera;
    if (!onScreen(view, x, front.width)) continue;
    if (front.kind === 'office') officeTower(ctx, front, x, g, t, season);
    else if (front.kind === 'park') parkGate(ctx, front, x, t, season);
    else if (front.kind === 'bus') busStop(ctx, front, x, g, season);
    else if (front.kind === 'train') station(ctx, front, x, t, g, season);
    else if (front.kind === 'walk') footpath(ctx, door, g);
    else if (front.kind === 'mobile') {
      mobileHome(ctx, door, g, { forSale: front.forSale, lit: front.lit });
      if (LOOK[season].snow) snowCap(ctx, door - 196, g - 146, 312, 8, 3);
    } else if (front.kind === 'river') riverFront(ctx, front, x, g, t, season);
    else if (front.kind === 'hotel') hotelFront(ctx, door, g, front.name, front.signColour);
    else {
      const P = SHOP_PAD, w = front.width + P.side * 2, h = front.height + P.top + P.foot;
      chimneySmoke(ctx, front, x, g, t, season);
      sprite(ctx, `shop-${front.name}-${season}`, x - P.side, g - front.height - P.top, w, h, (c) => paintShopfront(c, front, season));
      shopSwing(ctx, front, x, g, t);
    }
  }
}

// Every window that lights up in the evening, as boxes on screen.
export function streetWindows(street, view) {
  const g = STREET.groundY;
  return street.fronts.filter((f) => onScreen(view, f.x - view.camera, f.width, 40)).flatMap((f) => {
    const x = f.x - view.camera;
    if (f.kind === 'mobile' && f.lit) return [-168, -112, 24].map((dx) => ({ x: f.doorX - view.camera + dx, y: g - 116, w: 46, h: 40, r: 6 }));
    if (['park', 'bus', 'walk', 'mobile', 'river'].includes(f.kind)) return [];
    if (f.kind === 'office') return [{ x: x + f.width / 2 - 36, y: g - 58, w: 72, h: 58 }, ...officeWindows(f).filter((o) => o.lit).map((o) => ({ ...o, x: o.x + x, y: o.y + g }))];
    if (f.kind === 'train') return [{ x: x + f.width / 2 - 34, y: g - 108, w: 68, h: 104, r: 34 }];
    if (f.kind === 'hotel') return [0, 1, 2].flatMap((row) => [0, 1, 2, 3].filter((col) => (row + col) % 3 === 0).map((col) => ({ x: x + 22 + col * 54, y: g - 264 + row * 56, w: 34, h: 38 })));
    return shopWindows(f).map((r) => ({ ...r, x: r.x + x, y: r.y + g }));
  });
}

// The end of the street: railings, trees and a gate into the park where home is.
function parkGate(ctx, front, x, t, season) {
  const g = STREET.groundY, L = LOOK[season];
  drawTree(ctx, x + 26, g - 14, season, 12, t, 0.86);
  drawTree(ctx, x + 176, g - 14, season, 14, t, 0.9);
  sprite(ctx, `park-${season}`, x - 4, g - 120, front.width + 8, 126, (c) => {
    c.translate(4, 120);
    c.fillStyle = fade(c, 0, -34, 0, 0, lighter(L.grass, 0.3), L.grass);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -26); c.quadraticCurveTo(front.width / 2, -42, front.width, -26); c.lineTo(front.width, 0); c.closePath(); c.fill();
    flowerBed(c, 2, 0, 62, season, 71); flowerBed(c, 134, 0, 62, season, 72);
    c.strokeStyle = POST; c.lineCap = 'round'; c.lineWidth = 3;
    for (let rx = 5; rx < front.width; rx += 12) {
      if (rx > 66 && rx < 134) continue;
      c.beginPath(); c.moveTo(rx, 0); c.lineTo(rx, -54); c.stroke();
      dot(c, rx, -57, 2.8, POST);
    }
    c.beginPath(); c.moveTo(2, -46); c.lineTo(64, -46); c.moveTo(136, -46); c.lineTo(front.width - 2, -46); c.stroke();
    for (const px of [64, 136]) { rr(c, px - 5, -92, 10, 92, 4, POST); dot(c, px, -96, 7, lighter(POST, 0.25)); }
    rr(c, 56, -98, 88, 28, 12, darker(front.signColour, 0.2)); rr(c, 56, -100, 88, 27, 12, front.signColour);
    label(c, 'PARK →', 100, -82, 13);
    if (L.snow) snowCap(c, 60, -98, 80, 6, 4);
  });
}

function label(c, words, x, y, size, colour = '#FFFFFF') {
  c.fillStyle = colour;
  c.font = `700 ${size}px ${ROUNDED}`;
  c.textAlign = 'center';
  c.fillText(words, x, y);
  c.textAlign = 'left';
}

// Fingerposts, so the shops can be found without walking up and down looking.
function signposts(ctx, street, view, season) {
  const doors = street.fronts.filter((f) => f.kind);
  // Spaced to miss the spots where you come out of a shop, so you are never standing on one.
  // The post is as tall as its list, so every arm stays above the pavement.
  const tall = doors.length * 22 + 10;
  for (let wx = 380; wx < street.width; wx += 620) {
    const x = wx - view.camera;
    if (x < -120 || x > view.width + 120) continue;
    // Not on top of a bus stop, which stands out on the pavement.
    if (doors.some((f) => f.kind === 'bus' && Math.abs(f.doorX - wx) < 160)) continue;
    // Nor in the middle of the river, or in front of the mobile home.
    if (doors.some((f) => ['river', 'mobile'].includes(f.kind) && wx > f.x - 20 && wx < f.x + f.width + 20)) continue;
    ctx.fillStyle = fade(ctx, x - 4, 0, x + 4, 0, lighter(POST, 0.3), POST);
    ctx.fillRect(x - 3.5, STREET.groundY - tall, 7, tall);
    dot(ctx, x, STREET.groundY - tall - 3, 6, lighter(POST, 0.2));
    if (LOOK[season].snow) dot(ctx, x, STREET.groundY - tall - 7, 5.5, '#FFFFFF', 3.4);
    doors.forEach((f, i) => {
      const dir = f.doorX >= wx ? 1 : -1;
      const y = STREET.groundY - tall + 2 + i * 22;
      const words = f.kind === 'secondhand' ? 'Second-hand' : f.name;
      ctx.font = `700 10px ${ROUNDED}`;
      const w = ctx.measureText(words).width + 26, bx = dir > 0 ? x + 2 : x - 2 - w, colour = f.signColour ?? SIGN;
      // Rounded at the post, softly pointed at the end that shows the way.
      const corners = dir > 0 ? [5, 10, 10, 5] : [10, 5, 5, 10];
      rr(ctx, bx, y + 2, w, 18, corners, alpha(SHADOW, 0.3));
      rr(ctx, bx, y, w, 18, corners, mix(colour, '#FFF1EA', 0.12));
      label(ctx, `${dir < 0 ? '‹ ' : ''}${words}${dir > 0 ? ' ›' : ''}`, bx + w / 2, y + 13, 10);
    });
  }
}

// Traffic going by on the road, with snow on the roofs in winter.
function cars(ctx, street, view, season) {
  for (const car of street.cars ?? []) {
    const x = car.x - view.camera;
    if (x < -120 || x > view.width + 120) continue;
    const base = car.dir > 0 ? STREET.kerbY + 30 : STREET.kerbY + 46, colour = mix(car.colour, '#FFE9E4', 0.22);
    ctx.save();
    ctx.translate(x, base);
    ctx.scale(car.dir, 1);
    dot(ctx, 0, 2, 50, alpha(SHADOW, 0.32), 6);
    rr(ctx, -27, -40, 52, 26, [16, 16, 4, 4], colour);
    rr(ctx, -48, -24, 96, 20, [9, 12, 7, 7], fade(ctx, 0, -24, 0, -4, lighter(colour, 0.18), darker(colour, 0.22)));
    rr(ctx, -21, -35, 19, 13, 4, '#DCEEF8'); rr(ctx, 2, -35, 18, 13, 4, '#DCEEF8');
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, -25); ctx.lineTo(-11, -32); ctx.moveTo(7, -25); ctx.lineTo(12, -32); ctx.stroke();
    if (LOOK[season].snow) { dot(ctx, -1, -41, 25, '#CFCBE8', 5); dot(ctx, -1, -42.5, 24, '#FFFFFF', 4.6); }
    rr(ctx, 42, -18, 6, 7, 3, '#FFF1B0'); rr(ctx, -48, -18, 5, 6, 2.5, '#E0637A');
    for (const wx of [-27, 27]) { dot(ctx, wx, -5, 8.4, '#4C4562'); dot(ctx, wx, -5, 3.8, '#CFCBDD'); }
    ctx.restore();
  }
}

// The pavement in slabs, the kerb and the road, with whatever the season has dropped on them.
function ground(ctx, view, { season, shower }, t) {
  const g = STREET.groundY, k = STREET.kerbY - g;
  strip(ctx, `ground-${season}`, view, { depth: 1, period: 960, top: g - 14, height: view.height - g + 14 }, (c) => {
    const L = LOOK[season], next = scatter(5), low = view.height - g;
    c.translate(0, 14);
    c.fillStyle = fade(c, 0, 0, 0, k, darker(L.path, 0.13), L.path, lighter(L.path, 0.3));
    c.fillRect(0, 0, 960, k);
    c.strokeStyle = alpha(SHADOW, 0.13); c.lineWidth = 1.6; c.lineCap = 'round';
    c.beginPath();
    for (let x = 0; x <= 960; x += 60) { c.moveTo(x + 5, 2); c.lineTo(x - 5, 15); c.moveTo(x + 25, 17); c.lineTo(x + 13, k); }
    c.moveTo(0, 16); c.lineTo(960, 16); c.stroke();
    c.fillStyle = fade(c, 0, k, 0, k + 9, lighter(L.path, 0.65), darker(L.path, 0.3)); c.fillRect(0, k, 960, 9);
    c.fillStyle = fade(c, 0, k + 9, 0, low, darker(L.road, 0.16), L.road, lighter(L.road, 0.12)); c.fillRect(0, k + 9, 960, low);
    for (let i = 0; i < 260; i++) dot(c, next() * 960, k + 12 + next() * (low - k), 0.8 + next(), next() < 0.5 ? 'rgba(255,255,255,0.16)' : alpha(SHADOW, 0.16));
    for (let x = 0; x < 960; x += 48) rr(c, x + 6, low - 24, 27, 4, 2, 'rgba(255,250,240,0.8)');
    if (L.snow) {
      // Snow banked along the shops and the kerb, and trodden thin where people walk.
      for (const [dy, colour] of [[4, '#D3CFEA'], [0, '#FFFFFF']]) {
        c.fillStyle = colour; c.beginPath(); c.moveTo(0, 5 + dy); c.lineTo(0, 0);
        for (let x = 0; x < 960; x += 60) c.quadraticCurveTo(x + 30, -11 - ((x / 60) % 3) * 2.5, x + 60, 0);
        c.lineTo(960, 5 + dy);
        for (let x = 960; x > 0; x -= 80) c.quadraticCurveTo(x - 40, 7 + ((x / 80) % 2) * 6 + dy, x - 80, 5 + dy);
        c.closePath(); c.fill();
        c.beginPath(); c.moveTo(0, k + 6 + dy); c.lineTo(0, k - 4);
        for (let x = 0; x < 960; x += 80) c.quadraticCurveTo(x + 40, k - 10 - ((x / 80) % 2) * 3, x + 80, k - 4);
        c.lineTo(960, k + 6 + dy);
        for (let x = 960; x > 0; x -= 60) c.quadraticCurveTo(x - 30, k + 13 - ((x / 60) % 3) * 3 + dy, x - 60, k + 6 + dy);
        c.closePath(); c.fill();
      }
      for (let i = 0; i < 12; i++) dot(c, next() * 960, 18 + next() * 8, 22 + next() * 26, 'rgba(255,255,255,0.55)', 3 + next() * 2);
    } else {
      // The soft shadow where the buildings meet the pavement.
      c.fillStyle = fade(c, 0, 0, 0, 13, alpha(SHADOW, 0.3), alpha(SHADOW, 0)); c.fillRect(0, 0, 960, 13);
      const bits = { spring: 70, summer: 14, autumn: 120 }[season];
      for (let i = 0; i < bits; i++) {
        const y = 3 + next() ** 1.7 * (low - 8), x = 8 + next() * 944;
        c.fillStyle = season === 'summer' ? alpha(L.grass, 0.9) : alpha(L.leaf[Math.floor(next() * 3)], 0.92);
        c.beginPath(); c.ellipse(x, y, season === 'autumn' ? 5.4 : 3, season === 'autumn' ? 2.6 : 1.7, next() * 3, 0, Math.PI * 2); c.fill();
      }
    }
  });
  if (shower > 0) {
    // Puddles, with rings where the drops land.
    for (let i = 0; i < 7; i++) {
      const span = view.width + 240, x = (((i * 197 - view.camera) % span) + span) % span - 120, y = g + 18 + (i % 3) * 24, r = 26 + (i % 3) * 13;
      dot(ctx, x, y, r, `rgba(196,220,244,${0.72 * shower})`, r * 0.16);
      const p = (t * 1.3 + i * 0.37) % 1;
      ctx.strokeStyle = `rgba(255,255,255,${(1 - p) * shower})`; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(x, y, r * 0.75 * p, r * 0.12 * p, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

// Where the street lamps stand on screen, one every 320px of street. The evening lights them.
export const LAMP_HEAD = STREET.groundY - 150;
export function lampXs(view) {
  const step = 320;
  // Half a step along, clear of the fingerposts.
  const first = Math.floor(view.camera / step) * step - step / 2;
  const xs = [];
  for (let wx = first; wx < first + view.width + step * 2; wx += step) xs.push(wx - view.camera);
  return xs;
}

// An old-fashioned lamp with a lantern, and a hanging basket for the season.
function lamps(ctx, view, season) {
  for (const x of lampXs(view)) {
    sprite(ctx, `lamp-${season}`, x - 40, STREET.groundY - 186, 80, 192, (c) => {
      const L = LOOK[season], next = scatter(8);
      c.translate(40, 186);
      dot(c, 0, 1, 15, alpha(SHADOW, 0.3), 3.6);
      c.fillStyle = fade(c, -5, 0, 5, 0, lighter(POST, 0.35), POST, darker(POST, 0.3));
      c.beginPath(); c.roundRect(-3, -134, 6, 134, 2); c.roundRect(-6, -34, 12, 34, 4); c.roundRect(-9, -7, 18, 8, 3); c.fill();
      c.strokeStyle = POST; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, -116); c.quadraticCurveTo(14, -128, 25, -112); c.stroke();
      rr(c, -10, -137, 20, 5, 2.5, POST);
      c.fillStyle = fade(c, 0, -166, 0, -136, '#FFF9E8', '#FFE6AE');
      c.beginPath(); c.moveTo(-8, -137); c.lineTo(-13, -162); c.lineTo(13, -162); c.lineTo(8, -137); c.closePath(); c.fill();
      c.lineWidth = 2; c.stroke();
      c.fillStyle = POST; c.beginPath(); c.moveTo(-17, -162); c.quadraticCurveTo(-8, -176, 0, -176); c.quadraticCurveTo(8, -176, 17, -162); c.closePath(); c.fill();
      dot(c, 0, -178, 3.4, POST);
      if (L.snow) snowCap(c, -16, -167, 32, 5, 2);
      // The basket.
      for (let i = 0; i < 26; i++) dot(c, 25 + (next() * 2 - 1) * 12, -104 + next() * 15, 2.6 + next() * 2, L.snow ? ['#6FA58A', '#8FBFA4'][i % 2] : mix(L.grass, '#5FA36E', next() * 0.7));
      for (let i = 0; i < 13; i++) dot(c, 25 + (next() * 2 - 1) * 12, -106 + next() * 17, 2.4, L.blooms[i % L.blooms.length]);
      if (L.snow) dot(c, 25, -107, 10, '#FFFFFF', 3.4);
    });
  }
}

// In front of everyone: weather close up, and soft planting along the very bottom, so the
// street has something nearer than you as well as something further away.
export function drawStreetFront(ctx, view, t, air) {
  const L = LOOK[air.season], span = 1500;
  for (let i = 0; i < 2; i++) {
    const x = ((((i * 760 + 420) - view.camera * 1.3) % span) + span) % span - 270;
    if (x > view.width + 200) continue;
    sprite(ctx, `near-${air.season}-${i}`, x - 200, view.height - 60, 400, 60, (c) => {
      const next = scatter(i + 90);
      c.globalAlpha = 0.9;
      for (let k = 0; k < 30; k++) {
        const px = 40 + next() * 320, r = 12 + next() * 16, py = 66 - Math.sin(((px - 20) / 360) * Math.PI) * 30 * next();
        const colour = L.snow ? ['#FFFFFF', '#E6E3F5'][k % 2] : k % 4 === 3 ? L.blooms[k % L.blooms.length] : mix(L.grass, '#5FA36E', 0.2 + next() * 0.4);
        const g = c.createRadialGradient(px, py, 0, px, py, r);
        g.addColorStop(0, alpha(colour, 0.95)); g.addColorStop(0.55, alpha(colour, 0.7)); g.addColorStop(1, alpha(colour, 0));
        c.fillStyle = g; c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.fill();
      }
    });
  }
  drawWeather(ctx, view, { ...air, t }, true);
}
