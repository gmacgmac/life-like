// The street outside the shop: where the surplus gets sold. Same flat, bright treatment as
// the shop interior, but cold — winter sky, snow underfoot, lit windows.

import { hotelFront } from './hotel.js';
import { riverFront } from './river.js';
import { mobileHome } from './homes.js';

export const STREET = {
  groundY: 452,      // the pavement the player stands on
  kerbY: 486,
  doorX: 240,        // the shop you came out of
  width: 2600,
};

const C = {
  skyTop: '#9FC4DE', skyLow: '#D8E6EE',
  far: '#B4C6D2', farRoof: '#9AAEBC',
  pavement: '#E4E2E6', kerb: '#C2C0C6', road: '#9A99A2',
  snow: '#FFFFFF', lamp: '#4A4A52', glow: 'rgba(255, 238, 190, 0.45)',
  brickA: '#C4785E', brickB: '#9C8A72', brickC: '#7E93A4', brickD: '#B49A6A',
  window: '#FFE9B8', door: '#5E4634', sign: '#1F7A5A',
};

// The low walls in the gaps between shopfronts, left to right. Graffiti goes on these.
export function wallGaps(street) {
  const out = [];
  for (let i = 0; i + 1 < street.fronts.length; i++) {
    const a = street.fronts[i];
    out.push({ after: a.name, left: a.x + a.width, right: street.fronts[i + 1].x });
  }
  return out;
}

export function drawStreet(ctx, street, view, t = 0, tags = []) {
  const sky = ctx.createLinearGradient(0, 0, 0, STREET.groundY);
  sky.addColorStop(0, C.skyTop);
  sky.addColorStop(1, C.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, view.width, STREET.groundY);

  skyline(ctx, view);
  lowWalls(ctx, street, view, tags);
  shopfronts(ctx, street, view, t);
  frontTags(ctx, street, view, tags);
  ground(ctx, view);
  cars(ctx, street, view);
  signposts(ctx, street, view);
  lamps(ctx, view);
  snowfall(ctx, view, t);
}

const WALL_HEIGHT = 74;

// A brick wall between each pair of shops, with any tags sprayed on it.
function lowWalls(ctx, street, view, tags) {
  for (const wall of wallGaps(street)) {
    const x = wall.left - view.camera;
    const w = wall.right - wall.left;
    if (x + w < 0 || x > view.width) continue;
    const top = STREET.groundY - WALL_HEIGHT;
    ctx.fillStyle = '#B49A82';
    ctx.fillRect(x, top, w, WALL_HEIGHT);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
    ctx.lineWidth = 1;
    for (let row = 0; row * 12 < WALL_HEIGHT; row++) {
      const by = top + row * 12;
      ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x + w, by); ctx.stroke();
      for (let bx = (row % 2) * 12; bx < w; bx += 24) {
        ctx.beginPath(); ctx.moveTo(x + bx, by); ctx.lineTo(x + bx, by + 12); ctx.stroke();
      }
    }
    ctx.fillStyle = C.snow;
    ctx.fillRect(x - 2, top - 5, w + 4, 5);
    const tag = tags.find((g) => g.after === wall.after);
    if (tag) graffiti(ctx, tag, x + tag.at * w, top + WALL_HEIGHT / 2);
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
  ctx.font = `900 italic ${size}px ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#2B2620';
  ctx.strokeText(tag.word.toUpperCase(), 0, 0);
  ctx.fillStyle = tag.colour;
  ctx.fillText(tag.word.toUpperCase(), 0, 0);
  const half = ctx.measureText(tag.word).width / 2;
  ctx.fillRect(-half * 0.5, 8, 2.5, 10);
  ctx.fillRect(half * 0.4, 8, 2.5, 6);
  ctx.restore();
}

// A low roofline in the haze, so the street has somewhere to be.
function skyline(ctx, view) {
  const step = 120;
  const first = Math.floor(view.camera * 0.4 / step) * step;
  for (let wx = first; wx < first + view.width + step; wx += step) {
    const x = wx - view.camera * 0.4;
    const h = 90 + ((wx / step) % 4) * 26;
    ctx.fillStyle = C.far;
    ctx.fillRect(x, STREET.groundY - h, step - 10, h);
    ctx.fillStyle = C.farRoof;
    ctx.fillRect(x, STREET.groundY - h, step - 10, 7);
    ctx.fillStyle = C.snow;
    ctx.fillRect(x, STREET.groundY - h - 4, step - 10, 4);
  }
}

// Each front is a real building: a flat upstairs with curtained windows, a painted sign, a
// striped awning, a shop window with things on display, and a door. Shops you can go into say
// OPEN on the door.
function shopfronts(ctx, street, view, t) {
  for (const front of street.fronts) {
    const x = front.x - view.camera;
    const w = front.width;
    if (x + w < -60 || x > view.width + 60) continue;
    if (front.kind === 'office') { officeTower(ctx, front, x, t); continue; }
    if (front.kind === 'park') { parkGate(ctx, front, x); continue; }
    if (front.kind === 'bus') { busStop(ctx, front, x); continue; }
    if (front.kind === 'train') { station(ctx, front, x, t); continue; }
    if (front.kind === 'walk') { footpath(ctx, front.doorX - view.camera); continue; }
    if (front.kind === 'mobile') { mobileHome(ctx, front.doorX - view.camera, STREET.groundY, { forSale: front.forSale, lit: front.lit }); continue; }
    if (front.kind === 'river') { riverFront(ctx, front, x, STREET.groundY, t); continue; }
    if (front.kind === 'hotel') { hotelFront(ctx, front.doorX - view.camera, STREET.groundY, front.name, front.signColour); continue; }
    const top = STREET.groundY - front.height;
    const sign = front.signColour ?? C.sign;

    ctx.fillStyle = front.colour;
    ctx.fillRect(x, top, w, front.height);
    // Brick courses, faint, so the wall is a wall.
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.06)';
    ctx.lineWidth = 1;
    for (let by = top + 12; by < top + 70; by += 9) {
      ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x + w, by); ctx.stroke();
    }
    ctx.fillStyle = C.snow;
    ctx.fillRect(x - 4, top - 7, w + 8, 7);

    // Upstairs: two windows with curtains and a warm light.
    for (const fx of [0.25, 0.75]) {
      const wx = x + w * fx - 18;
      ctx.fillStyle = '#FFE6A8';
      ctx.fillRect(wx, top + 18, 36, 40);
      ctx.fillStyle = sign;
      ctx.fillRect(wx, top + 18, 9, 40);
      ctx.fillRect(wx + 27, top + 18, 9, 40);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(wx - 3, top + 58, 42, 4);
    }

    // The shop sign.
    ctx.fillStyle = sign;
    ctx.fillRect(x + 6, top + 72, w - 12, 26);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 13px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(front.name.toUpperCase(), x + w / 2, top + 90);
    ctx.textAlign = 'left';

    // A striped awning over the window.
    const ay = top + 100;
    const stripes = Math.ceil(w / 18);
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 ? '#FFFFFF' : sign;
      ctx.beginPath();
      ctx.moveTo(x + i * 18, ay);
      ctx.lineTo(x + Math.min(w, (i + 1) * 18), ay);
      ctx.lineTo(x + Math.min(w, (i + 1) * 18) + 3, ay + 16);
      ctx.lineTo(x + i * 18 + 3, ay + 16);
      ctx.closePath();
      ctx.fill();
    }

    // The shop window, with things on display on two little shelves.
    const doorW = 34;
    const doorX = x + w / 2 - doorW / 2;
    const winTop = ay + 20;
    const winH = STREET.groundY - winTop - 12;
    for (const [wx, ww] of [[x + 8, doorX - x - 14], [doorX + doorW + 6, x + w - doorX - doorW - 14]]) {
      if (ww < 16) continue;
      ctx.fillStyle = '#FFF4D6';
      ctx.fillRect(wx, winTop, ww, winH);
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(wx, winTop + winH * 0.55, ww, 3);
      const goods = Math.max(1, Math.floor(ww / 14));
      for (let i = 0; i < goods; i++) {
        ctx.fillStyle = DISPLAY[(i + front.name.length) % DISPLAY.length];
        const gx = wx + 5 + i * ((ww - 10) / goods);
        ctx.fillRect(gx, winTop + winH * 0.55 - 12, 8, 12);
        ctx.fillRect(gx + 2, winTop + winH - 12, 7, 10);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.moveTo(wx + 4, winTop + 4); ctx.lineTo(wx + 16, winTop + 4); ctx.lineTo(wx + 4, winTop + 22);
      ctx.closePath(); ctx.fill();
    }

    // The door, with a glass panel, a handle and a step.
    ctx.fillStyle = C.door;
    ctx.fillRect(doorX, STREET.groundY - 60, doorW, 60);
    ctx.fillStyle = 'rgba(255, 240, 200, 0.55)';
    ctx.fillRect(doorX + 6, STREET.groundY - 54, doorW - 12, 24);
    ctx.fillStyle = '#D9B468';
    ctx.beginPath(); ctx.arc(doorX + doorW - 7, STREET.groundY - 26, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#BDB8B0';
    ctx.fillRect(doorX - 4, STREET.groundY - 3, doorW + 8, 4);

    if (front.kind) {
      const swing = Math.sin(t * 1.6 + front.x) * 0.06;
      ctx.save();
      ctx.translate(doorX + doorW / 2, STREET.groundY - 52);
      ctx.rotate(swing);
      const soon = front.kind === 'soon';
      ctx.fillStyle = soon ? '#E07A2A' : '#1F7A4F';
      ctx.fillRect(soon ? -22 : -14, 4, soon ? 44 : 28, 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 8px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(soon ? 'OPENING SOON' : 'OPEN', 0, 13);
      ctx.restore();
      ctx.textAlign = 'left';
    }
  }
}

// A bus shelter: a roof on posts, glass sides, a bench, a timetable, and the round bus sign
// on its pole beside it.
function busStop(ctx, front, x) {
  const w = front.width, g = STREET.groundY;
  const top = g - 120;
  ctx.fillStyle = 'rgba(191, 216, 234, 0.55)';
  ctx.fillRect(x + 10, top + 12, w - 60, 108);
  ctx.fillStyle = '#4A4A52';
  ctx.fillRect(x + 6, top, w - 52, 12);
  ctx.fillRect(x + 8, top, 5, 120);
  ctx.fillRect(x + w - 54, top, 5, 120);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x + 4, top - 6, w - 48, 6);
  ctx.fillStyle = '#7A5A3A';
  ctx.fillRect(x + 20, g - 36, w - 80, 7);
  ctx.fillStyle = '#FFFDF4';
  ctx.fillRect(x + 22, top + 22, 34, 44);
  ctx.fillStyle = '#C2C0C6';
  for (let i = 0; i < 5; i++) ctx.fillRect(x + 26, top + 28 + i * 7, 26, 2);
  const px = x + w - 22;
  ctx.fillStyle = '#4A4A52';
  ctx.fillRect(px - 3, g - 160, 6, 160);
  ctx.fillStyle = front.signColour;
  ctx.beginPath(); ctx.arc(px, g - 160, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(px, g - 160, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = front.signColour;
  ctx.font = '800 10px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BUS', px, g - 156);
  ctx.textAlign = 'left';
}

// The way home on foot (D125): a wooden fingerpost with a little walking figure on it.
export function footpath(ctx, x, ground = STREET.groundY) {
  ctx.fillStyle = '#6E5236';
  ctx.fillRect(x - 4, ground - 130, 8, 130);
  ctx.fillStyle = '#2F6B2F';
  ctx.beginPath();
  ctx.moveTo(x - 6, ground - 124); ctx.lineTo(x + 70, ground - 124); ctx.lineTo(x + 84, ground - 111);
  ctx.lineTo(x + 70, ground - 98); ctx.lineTo(x - 6, ground - 98); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 11px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('\u{1F6B6} HOME', x + 2, ground - 107);
  ctx.fillStyle = '#2F6B2F';
  ctx.fillRect(x - 40, ground - 86, 80, 18);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 9px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FOOTPATH · FREE', x, ground - 74);
  ctx.textAlign = 'left';
}

// The railway station (D124): a stone front with a clock, a big arched way in, and a board
// of trains to the seaside.
export function station(ctx, front, x, t, ground = STREET.groundY) {
  const w = front.width, top = ground - front.height;
  ctx.fillStyle = front.colour;
  ctx.fillRect(x, top + 30, w, front.height - 30);
  ctx.beginPath();
  ctx.moveTo(x - 6, top + 34); ctx.lineTo(x + w / 2, top); ctx.lineTo(x + w + 6, top + 34); ctx.closePath();
  ctx.fillStyle = '#8C7458'; ctx.fill();
  ctx.fillStyle = C.snow;
  ctx.fillRect(x - 6, top + 30, w + 12, 6);
  // The clock in the gable, its hands just ticking round.
  ctx.fillStyle = '#FFFDF4';
  ctx.beginPath(); ctx.arc(x + w / 2, top + 20, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2B2B2E'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x + w / 2, top + 20); ctx.lineTo(x + w / 2, top + 12);
  ctx.moveTo(x + w / 2, top + 20); ctx.lineTo(x + w / 2 + 6 * Math.cos(t * 0.2), top + 20 + 6 * Math.sin(t * 0.2));
  ctx.stroke();
  ctx.fillStyle = front.signColour;
  ctx.fillRect(x + 14, top + 46, w - 28, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 14px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('\u{1F686}  STATION', x + w / 2, top + 66);
  // The arch, with a glimpse of the platform and the sea poster beside it.
  const ax = x + w / 2, aw = 76, ab = ground;
  ctx.fillStyle = '#3E3A36';
  ctx.beginPath();
  ctx.moveTo(ax - aw / 2, ab); ctx.lineTo(ax - aw / 2, ab - 80);
  ctx.arc(ax, ab - 80, aw / 2, Math.PI, 0); ctx.lineTo(ax + aw / 2, ab); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#F2D04A';
  ctx.fillRect(ax - aw / 2 + 6, ab - 30, aw - 12, 4);
  ctx.fillStyle = '#9FC4DE';
  ctx.fillRect(x + 14, top + 96, 40, 54);
  ctx.fillStyle = '#E8D3A8';
  ctx.fillRect(x + 14, top + 132, 40, 18);
  ctx.fillStyle = '#4A7FB5';
  ctx.fillRect(x + 14, top + 124, 40, 8);
  ctx.fillStyle = '#2B2B2E';
  ctx.fillRect(x + w - 58, top + 96, 44, 40);
  ctx.fillStyle = '#F2B33A';
  ctx.font = '700 7px ui-sans-serif, system-ui, sans-serif';
  const [first, second] = front.board ?? ['SEASIDE', 'TRAINS'];
  ctx.fillText(first, x + w - 36, top + 110);
  ctx.fillText(second, x + w - 36, top + 124);
  ctx.textAlign = 'left';
}

// The office: glass floors all the way up, and a lift you can watch going up and down the
// middle of it.
function officeTower(ctx, front, x, t) {
  const w = front.width;
  const top = STREET.groundY - front.height;
  const glass = ctx.createLinearGradient(x, 0, x + w, 0);
  glass.addColorStop(0, '#7FA2BE');
  glass.addColorStop(0.5, '#B9D3E6');
  glass.addColorStop(1, '#7C9DB8');
  ctx.fillStyle = glass;
  ctx.fillRect(x, top, w, front.height);
  ctx.fillStyle = '#5E7488';
  ctx.fillRect(x - 6, top - 10, w + 12, 12);
  ctx.fillStyle = C.snow;
  ctx.fillRect(x - 6, top - 15, w + 12, 5);

  // Floors of windows, some lit, with the lift shaft up the middle.
  const shaftX = x + w / 2 - 16;
  for (let fy = top + 14; fy < STREET.groundY - 96; fy += 28) {
    ctx.fillStyle = '#5E7488';
    ctx.fillRect(x, fy + 22, w, 3);
    for (let i = 0; i < 6; i++) {
      const wx = x + 10 + i * ((w - 20) / 6);
      if (wx + 22 > shaftX && wx < shaftX + 32) continue;
      ctx.fillStyle = ((fy * 7 + i * 13) % 5) < 2 ? '#FFE9B8' : 'rgba(255,255,255,0.45)';
      ctx.fillRect(wx, fy, 22, 18);
    }
  }
  const shaftTop = top + 10;
  const shaftBottom = STREET.groundY - 100;
  ctx.fillStyle = 'rgba(40, 60, 80, 0.35)';
  ctx.fillRect(shaftX, shaftTop, 32, shaftBottom - shaftTop);
  const liftY = shaftTop + (shaftBottom - shaftTop - 30) * (0.5 + 0.5 * Math.sin(t * 0.45));
  ctx.fillStyle = '#E8C46A';
  ctx.fillRect(shaftX + 3, liftY, 26, 30);
  ctx.fillStyle = '#FFF4D6';
  ctx.fillRect(shaftX + 7, liftY + 5, 18, 14);

  // The sign and a wide glass entrance.
  ctx.fillStyle = front.signColour;
  ctx.fillRect(x + 10, STREET.groundY - 94, w - 20, 26);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 13px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OFFICE  \u00B7  JOBS', x + w / 2, STREET.groundY - 76);
  ctx.fillStyle = '#4A5A6A';
  ctx.fillRect(x + w / 2 - 40, STREET.groundY - 62, 80, 62);
  ctx.fillStyle = 'rgba(220, 240, 255, 0.75)';
  ctx.fillRect(x + w / 2 - 36, STREET.groundY - 58, 34, 58);
  ctx.fillRect(x + w / 2 + 2, STREET.groundY - 58, 34, 58);
  ctx.fillStyle = '#1F7A4F';
  ctx.fillRect(x + w / 2 - 14, STREET.groundY - 50, 28, 12);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 8px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('OPEN', x + w / 2, STREET.groundY - 41);
  ctx.textAlign = 'left';
}

// The end of the street: railings, trees and a gate into the park where home is.
function parkGate(ctx, front, x) {
  const g = STREET.groundY;
  ctx.fillStyle = '#7FB06A';
  ctx.fillRect(x, g - 30, front.width, 30);
  for (const tx of [30, 170]) {
    ctx.fillStyle = '#6B4A33';
    ctx.fillRect(x + tx - 5, g - 110, 10, 80);
    ctx.fillStyle = '#3F7A3A';
    ctx.beginPath(); ctx.arc(x + tx, g - 130, 38, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.snow;
    ctx.beginPath(); ctx.arc(x + tx, g - 150, 26, Math.PI, 0); ctx.fill();
  }
  ctx.strokeStyle = '#2B2B2E';
  ctx.lineWidth = 3;
  for (let rx = 4; rx < front.width; rx += 12) {
    if (rx > 70 && rx < 130) continue;
    ctx.beginPath(); ctx.moveTo(x + rx, g); ctx.lineTo(x + rx, g - 56); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x, g - 48); ctx.lineTo(x + front.width, g - 48); ctx.stroke();
  ctx.fillStyle = front.signColour;
  ctx.fillRect(x + 60, g - 96, 80, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 12px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PARK \u2192', x + 100, g - 79);
  ctx.textAlign = 'left';
}

const DISPLAY = ['#D4537E', '#3A72B8', '#E8A33A', '#1D9E75', '#B5192F', '#7F77DD', '#C8974A'];

// Fingerposts, so the shops can be found without walking up and down looking.
function signposts(ctx, street, view) {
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
    ctx.fillStyle = '#4A4A52';
    ctx.fillRect(x - 3, STREET.groundY - tall, 6, tall);
    doors.forEach((f, i) => {
      const dir = f.doorX >= wx ? 1 : -1;
      const y = STREET.groundY - tall + 2 + i * 22;
      const label = f.kind === 'secondhand' ? 'Second-hand' : f.name;
      ctx.font = '600 10px ui-sans-serif, system-ui, sans-serif';
      const w = ctx.measureText(label).width + 24;
      const bx = dir > 0 ? x + 2 : x - 2 - w;
      ctx.fillStyle = f.signColour ?? C.sign;
      ctx.beginPath();
      if (dir > 0) {
        ctx.moveTo(bx, y); ctx.lineTo(bx + w - 8, y); ctx.lineTo(bx + w, y + 9);
        ctx.lineTo(bx + w - 8, y + 18); ctx.lineTo(bx, y + 18);
      } else {
        ctx.moveTo(bx + w, y); ctx.lineTo(bx + 8, y); ctx.lineTo(bx, y + 9);
        ctx.lineTo(bx + 8, y + 18); ctx.lineTo(bx + w, y + 18);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.fillText(label, bx + w / 2 + (dir > 0 ? -3 : 3), y + 13);
      ctx.textAlign = 'left';
    });
  }
}

// Traffic going by on the road, snow on the roofs.
function cars(ctx, street, view) {
  for (const car of street.cars ?? []) {
    const x = car.x - view.camera;
    if (x < -120 || x > view.width + 120) continue;
    const base = car.dir > 0 ? STREET.kerbY + 30 : STREET.kerbY + 46;
    ctx.save();
    ctx.translate(x, base);
    ctx.scale(car.dir, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.ellipse(0, 2, 46, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = car.colour;
    ctx.beginPath();
    ctx.moveTo(-46, -6); ctx.lineTo(-46, -20); ctx.lineTo(-24, -22); ctx.lineTo(-14, -36);
    ctx.lineTo(18, -36); ctx.lineTo(30, -22); ctx.lineTo(46, -18); ctx.lineTo(46, -6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#CFE6F2';
    ctx.fillRect(-11, -33, 12, 10);
    ctx.fillRect(4, -33, 13, 10);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-14, -39, 32, 4);
    ctx.fillStyle = '#FFF4B0';
    ctx.fillRect(42, -16, 4, 5);
    ctx.fillStyle = '#C0392B';
    ctx.fillRect(-46, -16, 3, 5);
    ctx.fillStyle = '#2B2B2E';
    ctx.beginPath(); ctx.arc(-26, -6, 7, 0, Math.PI * 2); ctx.arc(26, -6, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9A9AA2';
    ctx.beginPath(); ctx.arc(-26, -6, 3, 0, Math.PI * 2); ctx.arc(26, -6, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function ground(ctx, view) {
  ctx.fillStyle = C.pavement;
  ctx.fillRect(0, STREET.groundY, view.width, STREET.kerbY - STREET.groundY);
  ctx.fillStyle = C.kerb;
  ctx.fillRect(0, STREET.kerbY, view.width, 8);
  ctx.fillStyle = C.road;
  ctx.fillRect(0, STREET.kerbY + 8, view.width, view.height - STREET.kerbY - 8);

  // Snow banked against the shopfronts and along the kerb.
  ctx.fillStyle = C.snow;
  ctx.beginPath();
  ctx.moveTo(0, STREET.groundY + 8);
  const step = 50;
  const first = Math.floor(view.camera / step) * step;
  for (let wx = first; wx < first + view.width + step * 2; wx += step) {
    const x = wx - view.camera;
    ctx.quadraticCurveTo(x - step / 2, STREET.groundY - 7 - ((wx / step) % 3) * 3, x, STREET.groundY + 3);
  }
  ctx.lineTo(view.width + step, STREET.groundY + 14);
  ctx.lineTo(0, STREET.groundY + 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(0, STREET.kerbY - 4, view.width, 5);

  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 3;
  ctx.setLineDash([26, 22]);
  ctx.beginPath();
  ctx.moveTo(-view.camera % 48, view.height - 22);
  ctx.lineTo(view.width, view.height - 22);
  ctx.stroke();
  ctx.setLineDash([]);
}

// Where the street lamps stand on screen, one every 320px of street. The night lights them.
export const LAMP_HEAD = STREET.groundY - 150;
export function lampXs(view) {
  const step = 320;
  const first = Math.floor(view.camera / step) * step;
  const xs = [];
  for (let wx = first; wx < first + view.width + step; wx += step) xs.push(wx - view.camera);
  return xs;
}

function lamps(ctx, view) {
  for (const x of lampXs(view)) {
    ctx.fillStyle = C.lamp;
    ctx.fillRect(x - 3, STREET.groundY - 150, 6, 150);
    ctx.fillRect(x - 14, STREET.groundY - 158, 28, 10);
    const glow = ctx.createRadialGradient(x, STREET.groundY - 150, 4, x, STREET.groundY - 150, 110);
    glow.addColorStop(0, C.glow);
    glow.addColorStop(1, 'rgba(255, 238, 190, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, STREET.groundY - 150, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.snow;
    ctx.fillRect(x - 14, STREET.groundY - 162, 28, 4);
  }
}

function snowfall(ctx, view, t) {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 70; i++) {
    const seed = i * 83.7;
    const speed = 22 + (i % 6) * 9;
    const y = (t * speed + seed) % (STREET.groundY + 40);
    const x = ((seed * 9.3 + Math.sin(t * 0.5 + i) * 26) % (view.width + 60)) - 30;
    ctx.globalAlpha = 0.5 + (i % 4) * 0.14;
    ctx.beginPath();
    ctx.arc(x, y, 1.5 + (i % 3) * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
