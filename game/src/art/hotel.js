// Stay Away hotels (D130): the hotel on the street, its lobby, the tiny lift and your room.
// Positions in the lobby and the rooms are scene coordinates, so the scene can walk you to
// the desk, the lift, the bed or the door.

import { ROUNDED, mix, lighter, darker, rr, fade, sprite, grain, bricks } from './paint.js';
import { drawCharacter } from './character.js';
import { lookFromSeed } from './looks.js';

const GROUND = 452;
export const LOBBY = { width: 960, groundY: GROUND, doorX: 90, deskX: 520, liftX: 860 };
// The TV room has a sofa facing the TV; the suite is bigger again: past the posh table, glass
// doors open onto your own garden with a bench and a flower bed.
export const ROOM_LAYOUT = {
  simple: { width: 960, doorX: 80, bedX: 340, kitchenX: 700 },
  tv: { width: 1180, doorX: 80, bedX: 300, kitchenX: 560, sofaX: 820, tvX: 980 },
  suite: { width: 1840, doorX: 80, bedX: 300, kitchenX: 560, sofaX: 820, tvX: 980, tableX: 1220, glassX: 1420, benchX: 1580, flowersX: 1720 },
};

function sign(ctx, x, y, w, words, colour, size = 14) {
  rr(ctx, x - w / 2, y, w, size + 12, 8, colour);
  ctx.fillStyle = '#FFFAF2';
  ctx.font = `700 ${size}px ${ROUNDED}`;
  ctx.textAlign = 'center';
  ctx.fillText(words, x, y + size + 3);
  ctx.textAlign = 'left';
}

// A hotel on the street: tall, with lit windows, a striped awning over a revolving door, a
// flag on top and the Stay Away sign.
export function hotelFront(ctx, x, ground, name, colour = '#2C5A8C', wall = '#F1E6D2') {
  const w = 240, h = 320, soft = mix(wall, '#FFE9DC', 0.35), trim = mix(colour, '#FFE9E0', 0.12);
  sprite(ctx, `hotel-${name}-${colour}-${wall}`, x - w / 2 - 24, ground - h - 74, w + 74, h + 80, (c) => {
    c.translate(24, h + 74);
    c.fillStyle = darker(soft, 0.34); c.beginPath(); c.moveTo(w - 2, -h + 4); c.lineTo(w + 11, -h + 14); c.lineTo(w + 11, 0); c.lineTo(w - 2, 0); c.closePath(); c.fill();
    rr(c, 0, -h, w, h, [10, 10, 0, 0], fade(c, 0, 0, w, 0, lighter(soft, 0.3), soft, darker(soft, 0.1)));
    bricks(c, 0, -h + 44, w, 170, soft, 52, 0.2);
    rr(c, w / 2 - 1.5, -h - 62, 4, 56, 2, '#8C82A8');
    c.fillStyle = trim; c.beginPath(); c.moveTo(w / 2 + 3, -h - 60); c.quadraticCurveTo(w / 2 + 18, -h - 66, w / 2 + 34, -h - 57); c.lineTo(w / 2 + 30, -h - 42); c.quadraticCurveTo(w / 2 + 16, -h - 50, w / 2 + 3, -h - 43); c.closePath(); c.fill();
    rr(c, -9, -h - 12, w + 18, 18, 8, fade(c, 0, -h - 12, 0, -h + 6, lighter(trim, 0.25), trim));
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        const wx = 22 + col * 54, wy = -h + 56 + row * 56;
        rr(c, wx - 4, wy - 4, 42, 46, [13, 13, 5, 5], '#FFF9EE');
        rr(c, wx, wy, 34, 38, [10, 10, 3, 3], (row + col) % 3 === 0 ? fade(c, 0, wy, 0, wy + 38, '#FFF0C2', '#FFD48A') : fade(c, 0, wy, 0, wy + 38, '#BFD8F0', '#E4EEF6'));
        for (const side of [0, 1]) { c.fillStyle = lighter(trim, 0.45); c.beginPath(); const e = wx + side * 34, d = side ? -1 : 1; c.moveTo(e, wy + 3); c.lineTo(e + d * 13, wy + 1); c.quadraticCurveTo(e + d * 12, wy + 18, e + d * 5, wy + 25); c.quadraticCurveTo(e + d * 8, wy + 31, e + d * 7, wy + 38); c.lineTo(e, wy + 38); c.closePath(); c.fill(); }
        rr(c, wx - 5, wy + 39, 44, 5, 2.5, darker(soft, 0.2));
      }
    }
    // The revolving door, and the striped awning over it.
    rr(c, w / 2 - 44, -102, 88, 102, [16, 16, 0, 0], '#8C82A8');
    for (const dx of [-37, 2]) rr(c, w / 2 + dx, -94, 35, 94, [dx < 0 ? 10 : 3, dx < 0 ? 3 : 10, 0, 0], fade(c, 0, -94, 0, 0, '#D9EAF8', '#FFE9C0'));
    rr(c, w / 2 - 2, -94, 4, 94, 2, '#FFD98E');
    for (let k = 0; k < 8; k++) {
      const ax = w / 2 - 84 + k * 21, stripe = k % 2 ? '#FFFAF2' : trim;
      c.fillStyle = fade(c, 0, -122, 0, -92, lighter(stripe, 0.2), k % 2 ? '#EDE2EE' : stripe);
      c.beginPath(); c.moveTo(ax, -122); c.lineTo(ax + 21, -122); c.lineTo(ax + 21, -104); c.arc(ax + 10.5, -104, 10.5, 0, Math.PI); c.closePath(); c.fill();
    }
    c.translate(-24, -h - 74); grain(c, w + 74, h + 74, 53, 0.02);
  });
  sign(ctx, x, ground - h + 14, 200, `${name.toUpperCase()} ★★★`, colour, 14);
  sign(ctx, x + 84, ground - 70, 70, '📱 STAY AWAY', '#E0457B', 9);
}

// Someone sat in an armchair: drawn whole, then cut off at the seat so the chair hides the legs.
function seated(ctx, look, x, t, facing = 1) {
  const seat = GROUND - 40;
  ctx.save();
  ctx.beginPath(); ctx.rect(x - 80, 0, 160, seat); ctx.clip();
  drawCharacter(ctx, look, { x, y: GROUND + 44, height: 180, facing, pose: { breath: t } });
  ctx.restore();
  ctx.fillStyle = '#8E3B46';
  ctx.fillRect(x - 38, seat - 4, 76, 30);
  ctx.fillRect(x - 44, seat - 40, 12, 66); ctx.fillRect(x + 32, seat - 40, 12, 66);
  ctx.fillStyle = '#5A2A2A';
  ctx.fillRect(x - 40, seat + 26, 6, 14); ctx.fillRect(x + 34, seat + 26, 6, 14);
}

// The lobby: a red carpet, a chandelier, guests in armchairs (and queuing at the desk when it
// is busy), the receptionist behind the front desk, porters with luggage trolleys who hurry
// when it is busy, the glass door out on the left and the tiny lift on the right.
export function drawLobby(ctx, view, { t, name, guests, busy, liftOpen = 0 }) {
  const w = view.width, g = GROUND;
  ctx.fillStyle = '#F3E3C3';
  ctx.fillRect(0, 0, w, g);
  ctx.fillStyle = 'rgba(200,160,100,0.25)';
  for (let x = 0; x < w; x += 40) ctx.fillRect(x, 0, 14, g);
  ctx.fillStyle = '#B4865A';
  ctx.fillRect(0, g - 24, w, 24);
  ctx.fillStyle = '#A8323E';
  ctx.fillRect(0, g, w, view.height - g);
  ctx.fillStyle = '#D9B04A';
  for (let x = 0; x < w; x += 60) ctx.fillRect(x, g + 30, 30, 3);
  // The chandelier.
  ctx.fillStyle = '#D9B04A';
  ctx.fillRect(w / 2 - 1, 0, 2, 60);
  ctx.beginPath(); ctx.ellipse(w / 2, 70, 60, 14, 0, 0, Math.PI * 2); ctx.fill();
  for (let k = -2; k <= 2; k++) {
    ctx.fillStyle = Math.sin(t * 3 + k) > 0.6 ? '#FFFFFF' : '#FFE9A8';
    ctx.beginPath(); ctx.arc(w / 2 + k * 26, 90, 5, 0, Math.PI * 2); ctx.fill();
  }
  sign(ctx, w / 2, 120, 300, name, '#5A3A2C', 18);
  // The glass door to the street.
  ctx.fillStyle = '#5A3A2C';
  ctx.fillRect(LOBBY.doorX - 50, g - 200, 100, 200);
  ctx.fillStyle = '#BFE0F0';
  ctx.fillRect(LOBBY.doorX - 42, g - 192, 40, 192); ctx.fillRect(LOBBY.doorX + 2, g - 192, 40, 192);
  sign(ctx, LOBBY.doorX, g - 236, 90, 'WAY OUT', '#2F6B2F', 11);
  // A potted plant each side of the desk.
  for (const px of [LOBBY.deskX - 140, LOBBY.deskX + 140]) {
    ctx.fillStyle = '#3F7A2A';
    ctx.beginPath(); ctx.arc(px, g - 70, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8A5A3A'; ctx.fillRect(px - 16, g - 46, 32, 46);
  }
  // The lift: brass doors that slide open, and the floor numbers above.
  const lx = LOBBY.liftX;
  ctx.fillStyle = '#7A5A3A';
  ctx.fillRect(lx - 60, g - 230, 120, 230);
  ctx.fillStyle = '#3A2A22';
  ctx.fillRect(lx - 48, g - 200, 96, 200);
  ctx.fillStyle = '#D9B04A';
  const gap = 46 * liftOpen;
  ctx.fillRect(lx - 48, g - 200, 48 - gap, 200); ctx.fillRect(lx + gap, g - 200, 48 - gap, 200);
  ctx.fillStyle = '#2B2B2E'; ctx.fillRect(lx - 40, g - 226, 80, 20);
  ctx.fillStyle = '#FF9A3A';
  ctx.font = '700 13px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('G  1  2  3', lx, g - 211);
  ctx.textAlign = 'left';
  sign(ctx, lx, g - 262, 70, 'LIFT', '#5A3A2C', 12);
  // Guests: two in armchairs, then two queuing at the desk, then two waiting for the lift.
  const spots = [[250, 'sit'], [350, 'sit'], [440, 'stand'], [390, 'stand'], [690, 'stand'], [740, 'stand']];
  spots.slice(0, guests).forEach(([x, how], i) => {
    const look = lookFromSeed(200 + i * 7);
    if (how === 'sit') seated(ctx, look, x, t + i, 1);
    else drawCharacter(ctx, look, { x, y: g + 10, height: 176, facing: 1, pose: { breath: t + i } });
  });
  // The front desk, with the receptionist behind it and a bell on top.
  drawCharacter(ctx, lookFromSeed(91), { x: LOBBY.deskX + 20, y: g - 20, height: 180, facing: -1, pose: { breath: t } });
  ctx.fillStyle = '#6B4A32';
  ctx.fillRect(LOBBY.deskX - 90, g - 100, 200, 100);
  ctx.fillStyle = '#8A5E3E';
  ctx.fillRect(LOBBY.deskX - 96, g - 108, 212, 12);
  ctx.fillStyle = '#D9B04A';
  ctx.beginPath(); ctx.arc(LOBBY.deskX - 50, g - 108, 10, Math.PI, 0); ctx.fill();
  sign(ctx, LOBBY.deskX + 10, g - 80, 130, 'RECEPTION', '#5A3A2C', 13);
  // Porters pushing luggage trolleys back and forth: busy, they hurry.
  const speed = busy ? 2.6 : 1;
  for (const [k, seed] of [[0, 123], [1, 321]]) {
    const a = t * 0.18 * speed + k * Math.PI;
    const x = 420 + Math.sin(a) * 300, facing = Math.cos(a) > 0 ? 1 : -1;
    drawCharacter(ctx, lookFromSeed(seed), { x, y: g + 22, height: 176, facing, pose: { phase: t * 6 * speed, walk: 0.9, breath: t } });
    const tx = x + facing * 56;
    ctx.fillStyle = '#D9B04A';
    ctx.fillRect(tx - 26, g - 6, 52, 5); ctx.fillRect(tx - 24, g - 70, 4, 66); ctx.fillRect(tx + 20, g - 70, 4, 66);
    ctx.fillStyle = ['#C0392B', '#2C5A8C'][k]; ctx.fillRect(tx - 20, g - 40, 40, 34);
    ctx.fillStyle = '#E8B04A'; ctx.fillRect(tx - 14, g - 60, 28, 20);
    ctx.fillStyle = '#2B2B2E';
    ctx.beginPath(); ctx.arc(tx - 18, g + 2, 5, 0, Math.PI * 2); ctx.arc(tx + 18, g + 2, 5, 0, Math.PI * 2); ctx.fill();
  }
}

// The tiny lift: just room for you, a mirror, a panel of buttons, and the floor numbers going
// by. `f` runs from 0 to 1 over the ride; going up, the numbers count G to 3.
export function drawLiftRide(ctx, view, { f, up, look, t }) {
  const w = view.width, h = view.height, cx = w / 2;
  ctx.fillStyle = '#2B2420';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#9A6E48';
  ctx.fillRect(cx - 130, 80, 260, h - 120);
  ctx.fillStyle = '#C9D6DC';
  ctx.fillRect(cx - 100, 130, 200, 180);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.moveTo(cx - 80, 140); ctx.lineTo(cx - 40, 140); ctx.lineTo(cx - 90, 290); ctx.lineTo(cx - 100, 290); ctx.fill();
  ctx.fillStyle = '#6B4A32';
  ctx.fillRect(cx - 130, h - 52, 260, 12);
  const floors = ['G', '1', '2', '3'];
  const at = Math.min(3, Math.floor((up ? f : 1 - f) * 4));
  ctx.fillStyle = '#2B2B2E'; ctx.fillRect(cx - 50, 92, 100, 30);
  ctx.fillStyle = '#FF9A3A';
  ctx.font = '800 20px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`${up ? '▲' : '▼'} ${floors[at]}`, cx, 115);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#D9B04A'; ctx.fillRect(cx + 96, 200, 22, 90);
  floors.forEach((n, i) => {
    ctx.fillStyle = i === at ? '#FFE08A' : '#5A3A2C';
    ctx.beginPath(); ctx.arc(cx + 107, 280 - i * 22, 7, 0, Math.PI * 2); ctx.fill();
  });
  const bob = Math.sin(t * 20) * (f < 0.9 ? 1 : 0);
  drawCharacter(ctx, look, { x: cx - 10, y: h - 40 + bob, height: 200, facing: 1, pose: { breath: t } });
  if (f > 0.85) {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 28px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Ding! 🛎️', cx, 60);
    ctx.textAlign = 'left';
  }
}

const DUVET = { simple: '#7FA8D6', tv: '#7FB06A', suite: '#8E5AA8' };

// Someone sat down, drawn whole and cut off at the seat, so the seat in front hides the legs.
export function seatedPerson(ctx, look, x, t, facing = 1, seat = GROUND - 40) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x - 90, 0, 180, seat); ctx.clip();
  drawCharacter(ctx, look, { x, y: seat + 56, height: 180, facing, pose: { breath: t } });
  ctx.restore();
}

// Your room. Every room has a bed and a kitchen; the TV room adds a sofa and a TV; the suite has
// gold wallpaper, a posh dinner table under a chandelier, and glass doors to a garden.
// `channel` is what is on the TV (none: it is off), `flowers` how many are in the vase.
export function drawRoom(ctx, view, { room, t, camera = 0, dark = 0, channel = null, flowers = 0 }) {
  const L = ROOM_LAYOUT[room], g = GROUND, posh = room === 'suite';
  const wallTo = L.glassX ?? L.width;
  ctx.save();
  ctx.translate(-camera, 0);
  ctx.fillStyle = posh ? '#F4E6C8' : '#E9E1D2';
  ctx.fillRect(0, 0, wallTo, g);
  ctx.fillStyle = posh ? 'rgba(217,176,74,0.35)' : 'rgba(150,140,120,0.15)';
  for (let x = 0; x < wallTo; x += posh ? 30 : 60) ctx.fillRect(x, 0, posh ? 4 : 20, g);
  ctx.fillStyle = posh ? '#7A3A4A' : '#B48A5E';
  ctx.fillRect(0, g, wallTo, view.height - g);
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let x = 0; x < wallTo; x += 80) ctx.fillRect(x, g, 2, view.height - g);
  // A window over the bed, dark at night, with the vase of flowers you picked on the sill.
  ctx.fillStyle = '#5A3A2C'; ctx.fillRect(L.bedX - 70, 110, 140, 120);
  ctx.fillStyle = dark > 0.3 ? '#1E2A4A' : '#A9D4EE'; ctx.fillRect(L.bedX - 62, 118, 124, 104);
  ctx.fillStyle = '#5A3A2C'; ctx.fillRect(L.bedX - 80, 228, 160, 8);
  if (flowers > 0) vase(ctx, L.bedX + 40, 228, flowers);
  // The door out, to the lift.
  ctx.fillStyle = '#6B4A32'; ctx.fillRect(L.doorX - 40, g - 190, 80, 190);
  ctx.fillStyle = '#D9B04A'; ctx.beginPath(); ctx.arc(L.doorX + 26, g - 95, 5, 0, Math.PI * 2); ctx.fill();
  sign(ctx, L.doorX, g - 226, 90, 'WAY OUT', '#2F6B2F', 11);
  bed(ctx, L.bedX, room);
  kitchen(ctx, L.kitchenX);
  if (L.tvX) { sofa(ctx, L.sofaX); tv(ctx, L.tvX, t, channel); }
  if (posh) { table(ctx, L.tableX); chandelier(ctx, L.tableX, t); garden(ctx, L, view, t); }
  ctx.restore();
}

function bed(ctx, b, room) {
  const g = GROUND;
  ctx.fillStyle = '#6B4A32'; ctx.fillRect(b - 100, g - 130, 16, 130);
  ctx.fillStyle = '#FBF8F2'; ctx.fillRect(b - 84, g - 70, 184, 40);
  ctx.beginPath(); ctx.ellipse(b - 56, g - 76, 26, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = DUVET[room]; ctx.fillRect(b - 30, g - 74, 130, 44);
  ctx.fillStyle = '#6B4A32'; ctx.fillRect(b - 84, g - 30, 184, 10); ctx.fillRect(b - 84, g - 20, 10, 20); ctx.fillRect(b + 90, g - 20, 10, 20);
}

// The little kitchen: a cupboard, a fridge, a counter with a hob and a sink.
function kitchen(ctx, k) {
  const g = GROUND;
  ctx.fillStyle = '#C9C2B4'; ctx.fillRect(k - 90, g - 200, 140, 50);
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(k + 56, g - 150, 50, 150);
  ctx.fillStyle = '#B9B9B9'; ctx.fillRect(k + 98, g - 120, 4, 30);
  ctx.fillStyle = '#D9D2C2'; ctx.fillRect(k - 90, g - 80, 140, 80);
  ctx.fillStyle = '#8A8A8A'; ctx.fillRect(k - 94, g - 86, 148, 8);
  ctx.fillStyle = '#2B2B2E';
  ctx.beginPath(); ctx.arc(k - 64, g - 88, 10, Math.PI, 0); ctx.arc(k - 34, g - 88, 10, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#9FB8C8'; ctx.fillRect(k - 4, g - 90, 40, 6);
}

// A sofa, seen from the side, facing the TV on the right.
function sofa(ctx, x) {
  const g = GROUND;
  ctx.fillStyle = '#5A7FA8';
  ctx.fillRect(x - 60, g - 44, 110, 30);
  ctx.fillRect(x - 70, g - 110, 22, 96);
  ctx.fillStyle = '#4A6A90'; ctx.fillRect(x - 60, g - 18, 110, 8);
  ctx.fillStyle = '#3A2A22'; ctx.fillRect(x - 64, g - 10, 8, 10); ctx.fillRect(x + 42, g - 10, 8, 10);
}

// The TV on its stand: off, or one of the channels.
function tv(ctx, v, t, channel) {
  const g = GROUND, sx = v - 72, sy = g - 162, sw = 144, sh = 88;
  ctx.fillStyle = '#6B4A32'; ctx.fillRect(v - 70, g - 60, 140, 60);
  ctx.fillStyle = '#1E1E22'; ctx.fillRect(v - 80, g - 170, 160, 104);
  ctx.fillStyle = '#2E3238'; ctx.fillRect(sx, sy, sw, sh);
  if (channel === null) return;
  ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, sw, sh); ctx.clip();
  if (channel === 0) {
    // Cartoons: a bouncing ball in a bright land.
    ctx.fillStyle = `hsl(${(t * 40) % 360}, 60%, 70%)`; ctx.fillRect(sx, sy, sw, sh);
    ctx.fillStyle = '#7FB06A'; ctx.fillRect(sx, sy + sh - 18, sw, 18);
    ctx.fillStyle = '#E0457B';
    ctx.beginPath(); ctx.arc(sx + 20 + ((t * 50) % (sw - 40)), sy + sh - 30 - Math.abs(Math.sin(t * 4)) * 40, 10, 0, Math.PI * 2); ctx.fill();
  } else if (channel === 1) {
    // The news: a presenter at a desk and a ticker along the bottom.
    ctx.fillStyle = '#2C5A8C'; ctx.fillRect(sx, sy, sw, sh);
    ctx.fillStyle = '#E8C9A0'; ctx.beginPath(); ctx.arc(v, sy + 34, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2B2B2E'; ctx.fillRect(v - 16, sy + 46, 32, 24);
    ctx.fillStyle = '#FBF8F2'; ctx.fillRect(sx, sy + 58, sw, 12);
    ctx.fillStyle = '#C0392B'; ctx.fillRect(sx, sy + sh - 16, sw, 16);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '700 9px system-ui, sans-serif';
    ctx.fillText('NEWS · SUNNY TOMORROW · NEWS · TRAINS ON TIME', sx + sw - ((t * 40) % 360), sy + sh - 5);
  } else {
    // Nature: green hills, a tree and a bird flying across.
    ctx.fillStyle = '#A9D4EE'; ctx.fillRect(sx, sy, sw, sh);
    ctx.fillStyle = '#6FAF5A'; ctx.beginPath(); ctx.ellipse(v, sy + sh + 10, 110, 40, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#3F7A2A'; ctx.beginPath(); ctx.arc(sx + 30, sy + 50, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2B2B2E'; ctx.lineWidth = 2;
    const bx = sx + ((t * 30) % sw), by = sy + 24 + Math.sin(t * 3) * 4, flap = Math.sin(t * 10) * 4;
    ctx.beginPath(); ctx.moveTo(bx - 8, by - flap); ctx.lineTo(bx, by); ctx.lineTo(bx + 8, by - flap); ctx.stroke();
  }
  ctx.restore();
}

// A vase on the windowsill with a flower for each one you picked.
function vase(ctx, x, sill, n) {
  const colours = ['#E0457B', '#F2D04A', '#FFFFFF', '#8E5AA8', '#F28C3A'];
  for (let k = 0; k < Math.min(n, 7); k++) {
    const fx = x - 12 + k * 4, fy = sill - 40 - (k % 3) * 8;
    ctx.strokeStyle = '#3F7A2A'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, sill - 14); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.fillStyle = colours[k % colours.length];
    ctx.beginPath(); ctx.arc(fx, fy, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#7FA8D6';
  ctx.beginPath(); ctx.moveTo(x - 9, sill); ctx.lineTo(x - 12, sill - 18); ctx.lineTo(x + 12, sill - 18); ctx.lineTo(x + 9, sill); ctx.fill();
}

// The posh dinner table: a white cloth, candles and plates, with a tall chair each end.
export const TABLE_SEAT = 110;
function table(ctx, x) {
  const g = GROUND;
  for (const cx of [x - TABLE_SEAT, x + TABLE_SEAT]) {
    ctx.fillStyle = '#7A3A2C'; ctx.fillRect(cx + (cx < x ? -14 : 6), g - 150, 10, 150);
    ctx.fillRect(cx - 22, g - 44, 44, 8); ctx.fillRect(cx - 20, g - 36, 6, 36); ctx.fillRect(cx + 14, g - 36, 6, 36);
  }
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x - 90, g - 90, 180, 24);
  ctx.fillRect(x - 90, g - 66, 10, 46); ctx.fillRect(x + 80, g - 66, 10, 46);
  ctx.fillStyle = '#6B4A32'; ctx.fillRect(x - 80, g - 66, 8, 66); ctx.fillRect(x + 72, g - 66, 8, 66);
  ctx.fillStyle = '#E8E2D4';
  ctx.beginPath(); ctx.ellipse(x - 44, g - 92, 18, 5, 0, 0, Math.PI * 2); ctx.ellipse(x + 44, g - 92, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
  for (const cx of [x - 10, x + 10]) {
    ctx.fillStyle = '#FBF8F2'; ctx.fillRect(cx - 3, g - 120, 6, 28);
    ctx.fillStyle = '#FFB03A'; ctx.beginPath(); ctx.ellipse(cx, g - 126, 3, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
}

// Your dinner on the table in front of you, steaming.
export function drawPlate(ctx, x, t) {
  const g = GROUND;
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(x, g - 94, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#C97A3A'; ctx.beginPath(); ctx.ellipse(x, g - 98, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2;
  for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x + k * 8, g - 108); ctx.quadraticCurveTo(x + k * 8 + Math.sin(t * 3 + k) * 5, g - 118, x + k * 8, g - 128); ctx.stroke(); }
}

// The chandelier over the table: a gold stem, two tiers of curved arms with candle bulbs, and
// strings of crystals that sparkle.
function chandelier(ctx, x, t) {
  ctx.fillStyle = '#D9B04A';
  ctx.fillRect(x - 2, 0, 4, 80);
  ctx.beginPath(); ctx.ellipse(x, 84, 14, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#D9B04A'; ctx.lineWidth = 4;
  for (const [span, y, n] of [[90, 110, 5], [55, 92, 3]]) {
    for (let k = 0; k < n; k++) {
      const ax = x - span + (2 * span * k) / (n - 1);
      ctx.beginPath(); ctx.moveTo(x, 86); ctx.quadraticCurveTo((x + ax) / 2, y + 14, ax, y); ctx.stroke();
      ctx.fillStyle = '#FBF8F2'; ctx.fillRect(ax - 3, y - 14, 6, 14);
      ctx.fillStyle = 'rgba(255,224,138,0.55)'; ctx.beginPath(); ctx.arc(ax, y - 18, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFE08A'; ctx.beginPath(); ctx.arc(ax, y - 18, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
  for (let k = -4; k <= 4; k++) {
    const cx = x + k * 20, top = 112 + (4 - Math.abs(k)) * 6;
    for (let d = 0; d < 3; d++) {
      ctx.fillStyle = Math.sin(t * 5 + k * 1.7 + d) > 0.7 ? '#FFFFFF' : '#CFE8F4';
      const cy = top + d * 12;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 4, cy + 5); ctx.lineTo(cx, cy + 10); ctx.lineTo(cx - 4, cy + 5); ctx.fill();
    }
  }
}

// Through the glass doors: your own garden, sunny by day, with a bench, a flower bed and a
// little fountain.
function garden(ctx, L, view, t) {
  const g = GROUND, from = L.glassX;
  ctx.fillStyle = '#A9D4EE'; ctx.fillRect(from, 0, L.width - from, g);
  ctx.fillStyle = '#FFE58A'; ctx.beginPath(); ctx.arc(L.width - 120, 80, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3F7A2A'; ctx.fillRect(from, g - 120, L.width - from, 40);
  ctx.fillStyle = '#6FAF5A'; ctx.fillRect(from, g - 80, L.width - from, view.height - g + 80);
  // The flower bed.
  ctx.fillStyle = '#8A5A3A'; ctx.fillRect(L.flowersX - 70, g - 20, 140, 20);
  for (let k = 0; k < 7; k++) {
    const fx = L.flowersX - 60 + k * 20, fy = g - 34 - (k % 2) * 10;
    ctx.strokeStyle = '#3F7A2A'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx, g - 20); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.fillStyle = ['#E0457B', '#F2D04A', '#FFFFFF', '#8E5AA8'][k % 4];
    ctx.beginPath(); ctx.arc(fx, fy, 6, 0, Math.PI * 2); ctx.fill();
  }
  // The bench.
  const b = L.benchX;
  ctx.fillStyle = '#8A5A3A';
  ctx.fillRect(b - 60, g - 44, 120, 10); ctx.fillRect(b - 60, g - 80, 120, 8); ctx.fillRect(b - 60, g - 64, 120, 8);
  ctx.fillStyle = '#2B2B2E'; ctx.fillRect(b - 54, g - 34, 6, 34); ctx.fillRect(b + 48, g - 34, 6, 34);
  // The fountain.
  const fx = L.width - 60;
  ctx.fillStyle = '#C9C2B4'; ctx.fillRect(fx - 34, g - 40, 68, 40);
  ctx.fillStyle = '#9FD4E8';
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(fx + (k - 1) * 12, g - 50 - Math.abs(Math.sin(t * 4 + k)) * 20, 4, 0, Math.PI * 2); ctx.fill(); }
  // The glass doors, wide open onto it.
  ctx.strokeStyle = '#D9B04A'; ctx.lineWidth = 8;
  ctx.strokeRect(from - 4, 60, 8, g - 60);
  ctx.fillStyle = 'rgba(200,230,245,0.35)'; ctx.fillRect(from + 4, 60, 30, g - 60);
}

// The waiter bringing room service: a silver dome on a tray.
export function drawWaiter(ctx, x, t, facing) {
  const g = GROUND;
  drawCharacter(ctx, lookFromSeed(55), { x, y: g + 10, height: 180, facing, pose: { phase: t * 6, walk: 0.8, breath: t } });
  const tx = x + facing * 30;
  ctx.fillStyle = '#B9B9B9'; ctx.fillRect(tx - 26, g - 112, 52, 5);
  ctx.fillStyle = '#D8D8DC'; ctx.beginPath(); ctx.arc(tx, g - 112, 20, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#9A9AA2'; ctx.beginPath(); ctx.arc(tx, g - 134, 4, 0, Math.PI * 2); ctx.fill();
}
