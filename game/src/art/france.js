// France (D127, D129): the road into Paris, where it is always sunset. The little airport, then
// grassy plains under an orange and pink sky with a bench and a picnic stall, a lavender field,
// a river with a boat home to England under a stone bridge, and then Paris itself: a
// merry-go-round, a café, a bakery and, at the very end, the Eiffel Tower to go up.

import { drawCharacter } from './character.js';
import { lookFromSeed } from './looks.js';
import { hotelFront } from './hotel.js';

export const FRANCE = {
  groundY: 452,
  width: 4640,
  gateX: 200,        // the airport: the flight home
  benchX: 820,
  stallX: 1240,
  field: [1540, 2260],   // the lavender, from one end to the other
  fieldX: 1900,
  river: [2420, 2880],   // the river, crossed by a bridge
  dockX: 2540,           // where the boat waits
  parisX: 2980,          // where the city starts
  carouselX: 3220,
  cafeX: 3540,
  bakeryX: 3840,
  hotelX: 4110,      // Hôtel Lumière (D130)
  towerX: 4420,
};

// People out for a walk, each up and down their own stretch. Each can buy a bunch of lavender.
const WALKERS = [[7, 540], [19, 1450], [31, 1800], [37, 2150], [43, 2350], [53, 3050], [59, 3700], [67, 4000]];
export function walkersAt(t) {
  return WALKERS.map(([seed, home], i) => ({
    id: `walker${i}`, seed,
    x: home + Math.sin(t * 0.2 + i * 2.3) * 110,
    facing: Math.cos(t * 0.2 + i * 2.3) > 0 ? 1 : -1,
    hello: Math.sin(t * 0.45 + i * 1.9) > 0.8,
  }));
}

// Paris on the horizon, and the hills, slide past slower than you do, the further the slower.
const PARIS_DEPTH = 0.08, FAR_DEPTH = 0.25, NEAR_DEPTH = 0.55;

export function drawFrance(ctx, view, t) {
  const cam = view.camera, g = FRANCE.groundY, horizon = 330;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#3B2A5C');
  sky.addColorStop(0.45, '#B4507A');
  sky.addColorStop(0.78, '#F2884A');
  sky.addColorStop(1, '#FFD08A');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, view.width, g);
  sun(ctx, view.width * 0.64, horizon, t);
  clouds(ctx, view, t);
  birds(ctx, view, t);

  hills(ctx, view, cam * FAR_DEPTH, horizon + 10, 18, 260, '#8A5A6A');
  // Paris far away fades as you get close and the real city takes over.
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, (2300 - cam) / 700));
  ctx.translate(-cam * PARIS_DEPTH, 0);
  paris(ctx, 400, horizon + 4, t);
  ctx.restore();
  hills(ctx, view, cam * NEAR_DEPTH, horizon + 78, 22, 190, '#A88A4A');

  // The plains, golden in the low sun, and a dirt path along them.
  const field = ctx.createLinearGradient(0, horizon + 40, 0, view.height);
  field.addColorStop(0, '#B5A04A');
  field.addColorStop(1, '#6F7F34');
  ctx.fillStyle = field;
  ctx.fillRect(0, g - 30, view.width, view.height - g + 30);
  ctx.fillStyle = '#C99A62';
  ctx.fillRect(0, g, view.width, 46);
  ctx.fillStyle = 'rgba(255,220,160,0.25)';
  ctx.fillRect(0, g, view.width, 4);

  ctx.save();
  ctx.translate(-cam, 0);
  aeroport(ctx, FRANCE.gateX);
  // Behind the bench, so sat on it nothing is between you and the sun.
  tree(ctx, FRANCE.benchX - 230, t);
  bench(ctx, FRANCE.benchX);
  stall(ctx, FRANCE.stallX);
  lavender(ctx, t);
  river(ctx, view, t);
  city(ctx, cam, view, t);
  for (const w of walkersAt(t)) {
    drawCharacter(ctx, lookFromSeed(w.seed), { x: w.x, y: g + 10, height: 180, facing: w.facing, pose: { phase: t * 6, walk: 0.8, breath: t } });
    if (w.hello) speech(ctx, w.x, g - 200, 'Bonjour!');
  }
  grass(ctx, cam, view, t);
  ctx.restore();
  fireflies(ctx, view, t);
}

// A big low sun with a soft glow, its bottom just behind the hills.
function sun(ctx, x, y, t) {
  const glow = ctx.createRadialGradient(x, y, 40, x, y, 260);
  glow.addColorStop(0, 'rgba(255,226,150,0.75)');
  glow.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 260, y - 260, 520, 520);
  ctx.fillStyle = '#FFE7A8';
  ctx.beginPath(); ctx.arc(x, y + 4 + Math.sin(t * 0.3) * 2, 64, 0, Math.PI * 2); ctx.fill();
}

// Long thin clouds lit pink and gold from below, drifting slowly.
function clouds(ctx, view, t) {
  [[0.1, 90, 200, '#F6B08C'], [0.45, 60, 260, '#E88AA0'], [0.8, 140, 180, '#FFC89A']].forEach(([at, y, w, colour], i) => {
    const x = ((at * view.width + t * (4 + i * 2)) % (view.width + w)) - w / 2;
    ctx.fillStyle = colour;
    ctx.globalAlpha = 0.8;
    ctx.beginPath(); ctx.ellipse(x, y, w / 2, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + w * 0.15, y - 7, w / 4, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  });
}

function birds(ctx, view, t) {
  ctx.strokeStyle = '#3B2A44'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const x = ((t * 18 + i * 60) % (view.width + 200)) - 100, y = 120 + i * 14 + Math.sin(t + i) * 6;
    const flap = Math.sin(t * 6 + i) * 4;
    ctx.beginPath(); ctx.moveTo(x - 8, y - flap); ctx.lineTo(x, y); ctx.lineTo(x + 8, y - flap); ctx.stroke();
  }
}

// Paris far away: rooftops, a dome and the Eiffel Tower, dark against the sun, lights coming on.
function paris(ctx, x0, horizon, t) {
  ctx.fillStyle = '#5E3A5A';
  const roofs = [18, 26, 14, 30, 22, 16, 28, 20, 12, 24, 18, 26, 14, 22];
  roofs.forEach((h, i) => ctx.fillRect(x0 + i * 22, horizon - h, 23, h + 10));
  ctx.beginPath(); ctx.arc(x0 + 250, horizon - 26, 14, Math.PI, 0); ctx.fill();
  ctx.fillRect(x0 + 248, horizon - 46, 4, 8);
  // The tower, just beside the rooftops so its arch shows: curved legs, a thin waist, a spire.
  const tx = x0 - 40, base = horizon, top = horizon - 130;
  ctx.beginPath();
  ctx.moveTo(tx - 30, base);
  ctx.quadraticCurveTo(tx - 8, base - 50, tx - 4, top + 30);
  ctx.lineTo(tx - 1, top);
  ctx.lineTo(tx + 1, top);
  ctx.lineTo(tx + 4, top + 30);
  ctx.quadraticCurveTo(tx + 8, base - 50, tx + 30, base);
  ctx.lineTo(tx + 17, base);
  ctx.quadraticCurveTo(tx, base - 30, tx - 17, base);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(tx - 20, base - 34, 40, 4);
  ctx.fillRect(tx - 10, base - 72, 20, 3);
  ctx.fillStyle = Math.sin(t * 4) > 0 ? '#FFE7A8' : '#F2B36A';
  for (let k = 0; k < 6; k++) ctx.fillRect(tx - 1 + Math.sin(k * 2.1) * (12 - k * 2), base - 40 - k * 14, 2, 2);
  ctx.fillStyle = '#FFE7A8';
  roofs.forEach((h, i) => { if ((i * 7) % 3 === 0) ctx.fillRect(x0 + i * 22 + 8, horizon - h + 6, 3, 3); });
}

// A band of rolling hills across the whole screen, shifted by `shift` for depth.
function hills(ctx, view, shift, y, rise, wave, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.moveTo(0, FRANCE.groundY);
  for (let x = 0; x <= view.width + 20; x += 20) ctx.lineTo(x, y - Math.sin((x + shift) / wave) * rise - rise);
  ctx.lineTo(view.width, FRANCE.groundY); ctx.closePath(); ctx.fill();
}

function aeroport(ctx, x) {
  const g = FRANCE.groundY, w = 240, left = x - w / 2, top = g - 160;
  ctx.fillStyle = '#F2E6DA';
  ctx.fillRect(left, top, w, 160);
  ctx.fillStyle = '#F0B48A';
  ctx.fillRect(left + 14, top + 48, w - 28, 44);
  ctx.fillStyle = '#2C3E7C';
  ctx.fillRect(left + 20, top + 12, w - 40, 26);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 14px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✈️  AÉROPORT', x, top + 30);
  ctx.fillStyle = '#F2D04A';
  ctx.fillRect(x - 60, g - 112, 120, 20);
  ctx.fillStyle = '#2B2B2E';
  ctx.font = '800 11px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('GATE 1 → HOME', x, g - 98);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#3E3A36';
  ctx.fillRect(x - 36, g - 86, 72, 86);
  // The French flag on a pole.
  ctx.fillStyle = '#6B6257';
  ctx.fillRect(left + w - 10, top - 60, 4, 60);
  ['#2C3E9C', '#FFFFFF', '#D64545'].forEach((c, k) => { ctx.fillStyle = c; ctx.fillRect(left + w - 6 + k * 12, top - 58, 12, 24); });
}

// A lone tree, dark against the sunset, its leaves stirring.
function tree(ctx, x, t) {
  const g = FRANCE.groundY;
  ctx.fillStyle = '#4A3226';
  ctx.fillRect(x - 8, g - 150, 16, 150);
  ctx.fillStyle = '#4E5A2A';
  [[0, -190, 70], [-50, -160, 50], [50, -160, 52], [0, -140, 60]].forEach(([dx, dy, r], i) => {
    ctx.beginPath(); ctx.arc(x + dx + Math.sin(t * 0.8 + i) * 2, g + dy, r, 0, Math.PI * 2); ctx.fill();
  });
}

// A park bench facing the sun. Its seat sits where a sitting person's does.
function bench(ctx, x) {
  const seat = FRANCE.groundY - 30;
  ctx.fillStyle = '#5E4430';
  ctx.fillRect(x - 40, seat + 9, 6, 21);
  ctx.fillRect(x + 34, seat + 9, 6, 21);
  ctx.fillRect(x - 44, seat - 46, 5, 46);
  ctx.fillStyle = '#7A5A3A';
  ctx.fillRect(x - 50, seat - 44, 8, 12);
  ctx.fillRect(x - 50, seat - 26, 8, 12);
  ctx.fillRect(x - 46, seat, 92, 9);
}

// The picnic stall: a striped awning, a basket of croissants and a crate of baguettes.
function stall(ctx, x) {
  const g = FRANCE.groundY, w = 200, left = x - w / 2;
  ctx.fillStyle = '#8A6040';
  ctx.fillRect(left + 6, g - 170, 6, 170);
  ctx.fillRect(left + w - 12, g - 170, 6, 170);
  for (let k = 0; k < 8; k++) {
    ctx.fillStyle = k % 2 ? '#FFFFFF' : '#2C3E9C';
    ctx.fillRect(left + k * (w / 8), g - 190, w / 8, 30);
    ctx.beginPath(); ctx.arc(left + k * (w / 8) + w / 16, g - 160, w / 16, 0, Math.PI); ctx.fill();
  }
  ctx.fillStyle = '#C08A5A';
  ctx.fillRect(left, g - 70, w, 70);
  ctx.fillStyle = '#FFF4E2';
  ctx.fillRect(left + 30, g - 56, w - 60, 22);
  ctx.fillStyle = '#2B2B2E';
  ctx.font = '800 12px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PIQUE-NIQUE', x, g - 40);
  ctx.textAlign = 'left';
  // Croissants in a basket on the left, baguettes standing in a crate on the right.
  ctx.fillStyle = '#9A6A3A';
  ctx.fillRect(left + 20, g - 86, 60, 16);
  ctx.fillStyle = '#E0A050';
  for (let k = 0; k < 3; k++) {
    ctx.beginPath(); ctx.ellipse(left + 34 + k * 16, g - 88, 9, 6, 0, Math.PI, 0); ctx.fill();
  }
  ctx.fillStyle = '#D9A060';
  for (let k = 0; k < 4; k++) ctx.fillRect(left + w - 70 + k * 12, g - 120, 7, 50);
  ctx.fillStyle = '#7A5A3A';
  ctx.fillRect(left + w - 76, g - 86, 56, 16);
}

function speech(ctx, x, y, words) {
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.ellipse(x, y, 38, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 6, y + 12); ctx.lineTo(x + 2, y + 26); ctx.lineTo(x + 8, y + 12); ctx.fill();
  ctx.fillStyle = '#2B2B2E';
  ctx.font = '700 12px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(words, x, y + 4);
  ctx.textAlign = 'left';
}

// Tall grass along the front of the path, swaying, with a few wildflowers. World coordinates.
function grass(ctx, cam, view, t) {
  const g = FRANCE.groundY, from = Math.floor(cam / 14) * 14, to = Math.min(cam + view.width + 14, FRANCE.river[0]);
  ctx.lineWidth = 2;
  for (let x = from; x < to; x += 14) {
    const h = 16 + ((x * 7) % 13), sway = Math.sin(t * 1.4 + x / 60) * 4;
    ctx.strokeStyle = (x / 14) % 2 ? '#5F6E2A' : '#7E8A34';
    ctx.beginPath(); ctx.moveTo(x, g + 46); ctx.quadraticCurveTo(x + sway / 2, g + 46 - h / 2, x + sway, g + 46 - h); ctx.stroke();
    if ((x * 13) % 97 < 9) {
      ctx.fillStyle = ['#F2D04A', '#E88AA0', '#FFFFFF'][(x / 14) % 3 | 0];
      ctx.beginPath(); ctx.arc(x + sway, g + 46 - h, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
}

// Fireflies drifting over the plains as the light goes.
function fireflies(ctx, view, t) {
  for (let i = 0; i < 10; i++) {
    const x = (i * 97 + Math.sin(t * 0.4 + i) * 60 + view.width) % view.width;
    const y = FRANCE.groundY - 40 + Math.sin(t * 0.7 + i * 2) * 30;
    ctx.fillStyle = `rgba(255,236,150,${0.4 + 0.4 * Math.sin(t * 3 + i)})`;
    ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
  }
}

// Rows of lavender running back from the path, purple and swaying, with bees about.
function lavender(ctx, t) {
  const g = FRANCE.groundY, [from, to] = FRANCE.field;
  ctx.fillStyle = '#7A8A3A';
  ctx.fillRect(from, g - 60, to - from, 60);
  for (let row = 0; row < 5; row++) {
    const y = g - 52 + row * 12, size = 6 + row * 2;
    for (let x = from + 8 + (row % 2) * 10; x < to - 8; x += 20) {
      const sway = Math.sin(t * 1.5 + x / 40 + row) * 2;
      ctx.fillStyle = row % 2 ? '#8A6AC8' : '#9C7AD8';
      ctx.beginPath(); ctx.ellipse(x + sway, y, size * 0.6, size, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = '#F2D04A';
  for (let k = 0; k < 4; k++) {
    const bx = from + 150 + k * 160 + Math.sin(t * 2 + k) * 30, by = g - 80 + Math.sin(t * 5 + k * 2) * 10;
    ctx.beginPath(); ctx.arc(bx, by, 3, 0, Math.PI * 2); ctx.fill();
  }
  const mid = FRANCE.fieldX;
  ctx.fillStyle = '#8A6040';
  ctx.fillRect(mid - 2, g - 130, 4, 70);
  ctx.fillStyle = '#FFF4E2';
  ctx.fillRect(mid - 70, g - 146, 140, 22);
  ctx.fillStyle = '#5E3A8A';
  ctx.font = '800 12px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAVANDE · PICK ME', mid, g - 130);
  ctx.textAlign = 'left';
}

// The river crosses the road under a stone bridge. The boat to England waits at a little dock.
function river(ctx, view, t) {
  const g = FRANCE.groundY, [from, to] = FRANCE.river, w = to - from;
  ctx.fillStyle = '#6A7FB0';
  ctx.fillRect(from, g - 24, w, view.height - g + 24);
  ctx.strokeStyle = 'rgba(255,210,170,0.5)'; ctx.lineWidth = 2;
  for (let k = 0; k < 8; k++) {
    const y = g + 10 + (k % 4) * 18, x = from + ((k * 70 + t * 14) % w);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26, y); ctx.stroke();
  }
  // The bridge: a stone deck right across, on three low arches, with a railing.
  ctx.fillStyle = '#C9B48E';
  ctx.beginPath(); ctx.rect(from, g - 6, w, view.height - g + 6);
  const arches = 3, span = w / arches, r = Math.min(span / 2 - 14, view.height - g - 24);
  for (let k = 0; k < arches; k++) {
    const ax = from + span * (k + 0.5);
    ctx.moveTo(ax + r, view.height); ctx.arc(ax, view.height, r, 0, Math.PI, true);
  }
  ctx.fill('evenodd');
  ctx.fillStyle = '#B39C76';
  ctx.fillRect(from, g - 6, w, 6);
  ctx.fillRect(from, g - 30, w, 8);
  for (let x = from + 8; x < to - 8; x += 28) ctx.fillRect(x, g - 26, 6, 22);
  // The dock and the boat, rocking.
  const d = FRANCE.dockX;
  ctx.fillStyle = '#8A6040';
  ctx.fillRect(d - 60, g + 4, 80, 8);
  ctx.fillRect(d - 56, g + 12, 6, 30); ctx.fillRect(d + 10, g + 12, 6, 30);
  boat(ctx, d - 10, g + 70, Math.sin(t * 1.6) * 0.06);
  ctx.fillStyle = '#FFF4E2';
  ctx.fillRect(d - 80, g - 120, 160, 22);
  ctx.fillStyle = '#2C3E7C';
  ctx.font = '800 11px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⛵ BOAT TO ENGLAND £7', d, g - 104);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#6B6257';
  ctx.fillRect(d - 2, g - 98, 4, 100);
}

// A little wooden rowing boat with a red stripe, `rock` tipping it side to side.
export function boat(ctx, x, y, rock = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rock);
  ctx.fillStyle = '#9A6A3A';
  ctx.beginPath(); ctx.moveTo(-70, -26); ctx.lineTo(70, -26); ctx.quadraticCurveTo(60, 6, 30, 8); ctx.lineTo(-30, 8); ctx.quadraticCurveTo(-60, 6, -70, -26); ctx.fill();
  ctx.fillStyle = '#C8322B';
  ctx.fillRect(-64, -20, 128, 5);
  ctx.fillStyle = '#7A5230';
  ctx.fillRect(-72, -30, 144, 6);
  ctx.restore();
}

// Paris: cream stone buildings with grey roofs and iron balconies, cobbles underfoot.
function city(ctx, cam, view, t) {
  const g = FRANCE.groundY, from = FRANCE.parisX;
  if (cam + view.width < from - 40) return;
  ctx.fillStyle = '#B8A48A';
  ctx.fillRect(from, g, FRANCE.width - from, view.height - g);
  ctx.fillStyle = 'rgba(90,70,50,0.25)';
  for (let x = Math.max(from, Math.floor(cam / 18) * 18); x < cam + view.width; x += 18) {
    for (let row = 0; row < 4; row++) ctx.fillRect(x + (row % 2) * 9, g + 8 + row * 18, 14, 3);
  }
  const busy = [FRANCE.carouselX, FRANCE.cafeX, FRANCE.bakeryX, FRANCE.hotelX];
  for (let x = from; x < FRANCE.towerX - 300; x += 200) {
    if (busy.some((b) => Math.abs(x + 90 - b) < 170)) continue;
    building(ctx, x, 230 + ((x / 200) % 3 | 0) * 30, x);
  }
  carousel(ctx, FRANCE.carouselX, t);
  shop(ctx, FRANCE.cafeX, 'CAFÉ DE PARIS', '#C8322B', '☕ HOT CHOCOLATE £2');
  shop(ctx, FRANCE.bakeryX, 'BOULANGERIE', '#2C5A8C', '🥐 PAIN AU CHOCOLAT £2');
  hotelFront(ctx, FRANCE.hotelX, g, 'Hôtel Lumière', '#2C3E63', '#EADBC0');
  eiffel(ctx, FRANCE.towerX, t);
}

function building(ctx, x, h, seed, w = 180) {
  const g = FRANCE.groundY, top = g - h;
  ctx.fillStyle = '#EADBC0';
  ctx.fillRect(x, top, w, h);
  ctx.fillStyle = '#5E6A80';
  ctx.beginPath(); ctx.moveTo(x - 6, top); ctx.lineTo(x + 14, top - 40); ctx.lineTo(x + w - 14, top - 40); ctx.lineTo(x + w + 6, top); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#C9B48E';
  ctx.fillRect(x - 4, top - 4, w + 8, 6);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const wx = x + 22 + col * ((w - 44) / 2.4), wy = top + 20 + row * 60;
      if (wy > g - 90) continue;
      ctx.fillStyle = (seed + row + col) % 4 ? '#3E3A44' : '#F6C878';
      ctx.fillRect(wx, wy, 28, 40);
      ctx.strokeStyle = '#2B2B2E'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(wx - 4, wy + 34); ctx.lineTo(wx + 32, wy + 34); ctx.stroke();
      for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(wx - 2 + k * 8, wy + 34); ctx.lineTo(wx - 2 + k * 8, wy + 42); ctx.stroke(); }
    }
  }
  ctx.fillStyle = '#4A3A30';
  ctx.fillRect(x + w / 2 - 18, g - 64, 36, 64);
  ctx.beginPath(); ctx.arc(x + w / 2, g - 64, 18, Math.PI, 0); ctx.fill();
}

// A shop at the foot of a building: a coloured front, a striped awning, a window full of good things.
function shop(ctx, x, name, colour, offer) {
  const g = FRANCE.groundY, w = 240, left = x - w / 2;
  building(ctx, left, 260, 1, w);
  ctx.fillStyle = colour;
  ctx.fillRect(left, g - 120, w, 120);
  ctx.fillStyle = '#FFF4E2';
  ctx.fillRect(left + 20, g - 112, w - 40, 22);
  ctx.fillStyle = colour;
  ctx.font = '800 13px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(name, x, g - 96);
  for (let k = 0; k < 8; k++) {
    ctx.fillStyle = k % 2 ? '#FFFFFF' : colour;
    ctx.beginPath(); ctx.moveTo(left + k * 30, g - 132); ctx.lineTo(left + k * 30 + 30, g - 132); ctx.lineTo(left + k * 30 + 15, g - 116); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#FFE3A8';
  ctx.fillRect(left + 20, g - 82, 120, 66);
  ctx.fillStyle = '#C8823A';
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(left + 40 + k * 26, g - 30, 10, 7, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#3E3A36';
  ctx.fillRect(left + 160, g - 82, 50, 82);
  ctx.fillStyle = '#FFF4E2';
  ctx.fillRect(x - 100, g - 158, 200, 20);
  ctx.fillStyle = '#2B2B2E';
  ctx.font = '800 11px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(offer, x, g - 144);
  ctx.textAlign = 'left';
}

// One merry-go-round horse facing left, on a golden pole: a white body, an arched neck and a
// head with a mane, legs kicked up as if galloping, a coloured saddle, a flowing tail.
function horse(ctx, x, y, scale, colour) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#D9B04A'; ctx.fillRect(-3, -130, 6, 170);
  ctx.fillStyle = '#FBF8F2';
  ctx.strokeStyle = '#C9B48E'; ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (const [x1, y1, x2, y2] of [[-26, 8, -46, 22], [-18, 10, -30, 34], [22, 10, 30, 34], [30, 6, 50, 18]]) {
    ctx.strokeStyle = '#FBF8F2'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.ellipse(0, 0, 40, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-28, -8); ctx.quadraticCurveTo(-40, -30, -36, -50); ctx.lineTo(-20, -44); ctx.quadraticCurveTo(-18, -20, -12, -8); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-46, -46, 16, 9, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-34, -56); ctx.lineTo(-30, -66); ctx.lineTo(-26, -54); ctx.fill();
  ctx.fillStyle = '#2B2B2E';
  ctx.beginPath(); ctx.arc(-46, -50, 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.moveTo(-34, -54); ctx.quadraticCurveTo(-22, -40, -20, -14); ctx.lineTo(-14, -14); ctx.quadraticCurveTo(-18, -42, -28, -58); ctx.fill();
  ctx.beginPath(); ctx.moveTo(38, -6); ctx.quadraticCurveTo(58, 0, 54, 26); ctx.quadraticCurveTo(46, 6, 36, 4); ctx.fill();
  ctx.fillRect(-12, -18, 26, 10);
  ctx.restore();
}

const HORSES = ['#C8322B', '#2C7AB8', '#3F8A3A', '#9C7AD8', '#F2B33A'];
// Where each horse is going round: in front (big) or behind (small), and bobbing up and down.
const horseAt = (cx, g, t, k) => {
  const a = t * 0.8 + (k * Math.PI * 2) / HORSES.length;
  return { x: cx + Math.cos(a) * 110, y: g - 60 + Math.sin(t * 3 + k) * 10, front: Math.sin(a) > 0, scale: 0.75 + Math.sin(a) * 0.15 };
};

function carousel(ctx, cx, t) {
  const g = FRANCE.groundY;
  ctx.fillStyle = '#E8D8B8';
  ctx.beginPath(); ctx.ellipse(cx, g - 10, 150, 22, 0, 0, Math.PI * 2); ctx.fill();
  HORSES.forEach((c, k) => { const h = horseAt(cx, g, t, k); if (!h.front) horse(ctx, h.x, h.y, h.scale, c); });
  ctx.fillStyle = '#D9B04A';
  ctx.fillRect(cx - 14, g - 220, 28, 210);
  HORSES.forEach((c, k) => { const h = horseAt(cx, g, t, k); if (h.front) horse(ctx, h.x, h.y, h.scale, c); });
  for (let k = 0; k < 10; k++) {
    ctx.fillStyle = k % 2 ? '#FFFFFF' : '#C8322B';
    ctx.beginPath(); ctx.moveTo(cx, g - 280); ctx.lineTo(cx - 160 + k * 32, g - 210); ctx.lineTo(cx - 128 + k * 32, g - 210); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#D9B04A';
  ctx.fillRect(cx - 164, g - 214, 328, 10);
  for (let k = 0; k < 11; k++) { ctx.fillStyle = Math.sin(t * 6 + k) > 0 ? '#FFF4A8' : '#F2B33A'; ctx.beginPath(); ctx.arc(cx - 160 + k * 32, g - 200, 4, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#C8322B';
  ctx.beginPath(); ctx.arc(cx, g - 288, 10, 0, Math.PI * 2); ctx.fill();
}

// You on the merry-go-round: sat on a pink horse as it goes round in front, bobbing up and down.
// Your legs are hidden by the horse's body, so you look astride it.
export function drawCarouselRide(ctx, look, cx, ground, t) {
  const x = cx + Math.cos(t * 0.9) * 110, y = ground - 60 + Math.sin(t * 3) * 10, saddle = y - 14;
  ctx.save();
  ctx.beginPath(); ctx.rect(x - 80, 0, 160, saddle + 4); ctx.clip();
  drawCharacter(ctx, look, { x: x + 2, y: saddle + 72, height: 160, facing: -1, pose: { breath: t } });
  ctx.restore();
  horse(ctx, x, y, 1, '#F28CB0');
}

// The Eiffel Tower, close up: four curved iron legs under a great arch, two platforms, and the
// top almost at the top of the sky. Lights twinkle up it. The lift kiosk stands between the legs.
function eiffel(ctx, x, t) {
  const g = FRANCE.groundY, iron = '#6E4A3A';
  const levels = [[g, 190], [g - 150, 108], [g - 300, 46], [g - 400, 14], [g - 440, 3]];
  ctx.fillStyle = iron;
  ctx.beginPath();
  ctx.moveTo(x - levels[0][1], g);
  ctx.quadraticCurveTo(x - 120, g - 90, x - levels[1][1], levels[1][0]);
  ctx.lineTo(x - levels[2][1], levels[2][0]); ctx.lineTo(x - levels[3][1], levels[3][0]); ctx.lineTo(x - levels[4][1], levels[4][0]);
  ctx.lineTo(x + levels[4][1], levels[4][0]); ctx.lineTo(x + levels[3][1], levels[3][0]); ctx.lineTo(x + levels[2][1], levels[2][0]);
  ctx.lineTo(x + levels[1][1], levels[1][0]);
  ctx.quadraticCurveTo(x + 120, g - 90, x + levels[0][1], g);
  ctx.lineTo(x + 130, g);
  ctx.quadraticCurveTo(x + 110, g - 130, x, g - 134);
  ctx.quadraticCurveTo(x - 110, g - 130, x - 130, g);
  ctx.closePath(); ctx.fill();
  // The criss-cross ironwork, lighter where the sunset catches it.
  ctx.save(); ctx.clip();
  ctx.strokeStyle = 'rgba(255,190,130,0.35)'; ctx.lineWidth = 1.5;
  for (let k = -60; k < 60; k++) {
    ctx.beginPath(); ctx.moveTo(x + k * 12, g); ctx.lineTo(x + k * 12 + 300, g - 450); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + k * 12, g); ctx.lineTo(x + k * 12 - 300, g - 450); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#5A3A2C';
  ctx.fillRect(x - 124, g - 156, 248, 14);
  ctx.fillRect(x - 64, g - 306, 128, 10);
  ctx.fillRect(x - 20, g - 404, 40, 8);
  ctx.fillStyle = '#FFE7A8';
  for (let k = 0; k < 24; k++) {
    if (Math.sin(t * 5 + k * 1.7) < 0.3) continue;
    const f = (k % 12) / 12, side = k < 12 ? -1 : 1;
    const y = g - 20 - f * 400, half = 150 * (1 - f) ** 1.6 + 4;
    ctx.fillRect(x + side * half * 0.8, y, 3, 3);
  }
  // The lift kiosk.
  ctx.fillStyle = '#F4EFE6';
  ctx.fillRect(x - 46, g - 70, 92, 70);
  ctx.fillStyle = '#3E3A36';
  ctx.fillRect(x - 20, g - 52, 40, 52);
  ctx.fillStyle = '#F2D04A';
  ctx.fillRect(x - 60, g - 96, 120, 20);
  ctx.fillStyle = '#2B2B2E';
  ctx.font = '800 11px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LIFT TO THE TOP £2', x, g - 82);
  ctx.textAlign = 'left';
}

// From the top of the tower: all of Paris at sunset. Rows of little cream houses with grey roofs
// and green parks, smaller the further away, the river winding through them towards the sun,
// the white domes on their hill, the twin towers of the cathedral and the great arch, and
// lights twinkling on. The railing of the top platform is in front.
export function drawParisView(ctx, view, t) {
  const w = view.width, h = view.height, horizon = Math.round(h * 0.36);
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#3B2A5C'); sky.addColorStop(0.6, '#C2577A'); sky.addColorStop(1, '#FFC27A');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, horizon);
  ctx.fillStyle = '#FFE7A8';
  ctx.beginPath(); ctx.arc(w * 0.7, horizon, 46, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#B48A7A';
  ctx.fillRect(0, horizon, w, h - horizon);
  // The river: where it crosses each height, and how wide it is there.
  const riverAt = (y) => { const f = (y - horizon) / (h - horizon); return { x: w * 0.68 - f * f * w * 0.62 + Math.sin(f * 5) * 40, half: 4 + f * 46 }; };
  // A fixed jumble of houses, the same every frame.
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let row = 0; row < 14; row++) {
    const f = row / 13, y = horizon + 4 + f * f * (h - horizon - 60), size = 5 + f * 34;
    for (let x = -size + rand() * size; x < w + size; x += size * (1.3 + rand() * 0.5)) {
      const river = riverAt(y + size / 2);
      if (Math.abs(x + size / 2 - river.x) < river.half + size * 0.6) continue;
      if (rand() < 0.12) {
        ctx.fillStyle = '#6F8A4A';
        ctx.beginPath(); ctx.arc(x + size / 2, y + size * 0.4, size * 0.5, 0, Math.PI * 2); ctx.fill();
        continue;
      }
      const tall = size * (0.7 + rand() * 0.5);
      ctx.fillStyle = ['#EEDFC4', '#E6D2B0', '#F4EAD6', '#DCC6A0'][Math.floor(rand() * 4)];
      ctx.fillRect(x, y + size - tall, size * 1.2, tall);
      ctx.fillStyle = '#7A8094';
      ctx.beginPath(); ctx.moveTo(x - 1, y + size - tall); ctx.lineTo(x + size * 0.15, y + size - tall - size * 0.35);
      ctx.lineTo(x + size * 1.05, y + size - tall - size * 0.35); ctx.lineTo(x + size * 1.2 + 1, y + size - tall); ctx.fill();
      if (rand() < 0.35 && Math.sin(t * 2 + x * 0.3 + row) > -0.2) {
        ctx.fillStyle = '#FFE08A';
        ctx.fillRect(x + size * 0.3, y + size - tall * 0.6, Math.max(1.5, size * 0.14), Math.max(1.5, size * 0.18));
      }
    }
  }
  // The river, catching the sunset, with a bridge or two across it.
  ctx.fillStyle = '#E8A27A';
  ctx.beginPath();
  for (let y = horizon; y <= h; y += 6) { const r = riverAt(y); ctx.lineTo(r.x - r.half, y); }
  for (let y = h; y >= horizon; y -= 6) { const r = riverAt(y); ctx.lineTo(r.x + r.half, y); }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,236,190,0.6)';
  for (let y = horizon + 10; y < h; y += 14) { const r = riverAt(y); ctx.fillRect(r.x - r.half * 0.4, y, r.half * 0.8, 1.5); }
  ctx.fillStyle = '#C9B48E';
  for (const f of [0.3, 0.55, 0.8]) { const y = horizon + f * f * (h - horizon); const r = riverAt(y); ctx.fillRect(r.x - r.half - 6, y, r.half * 2 + 12, 3 + f * 6); }
  // The landmarks.
  const dome = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.fill(); ctx.fillRect(x - r, y, r * 2, r * 0.8); };
  ctx.fillStyle = '#A88A6A';
  ctx.beginPath(); ctx.ellipse(w * 0.16, horizon + 10, 90, 22, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#FBF8F2';
  dome(w * 0.16, horizon - 14, 14); dome(w * 0.16 - 24, horizon - 4, 8); dome(w * 0.16 + 24, horizon - 4, 8);
  ctx.fillRect(w * 0.16 - 1, horizon - 36, 2, 8);
  ctx.fillStyle = '#D9C6A6';
  const nx = w * 0.5, ny = horizon + 48;
  ctx.fillRect(nx - 26, ny - 30, 18, 34); ctx.fillRect(nx + 8, ny - 30, 18, 34); ctx.fillRect(nx - 26, ny - 12, 52, 16);
  ctx.fillStyle = '#E8D8B8';
  const ax = w * 0.86, ay = horizon + 70;
  ctx.fillRect(ax - 30, ay - 40, 60, 44);
  ctx.fillStyle = '#B48A7A';
  ctx.beginPath(); ctx.arc(ax, ay + 4, 12, Math.PI, 0); ctx.fill(); ctx.fillRect(ax - 12, ay + 4, 24, 2);
  // The tower's own long shadow, falling away from the sun.
  ctx.fillStyle = 'rgba(60,30,40,0.18)';
  ctx.beginPath(); ctx.moveTo(w * 0.5 - 30, h); ctx.lineTo(w * 0.5 + 30, h); ctx.lineTo(w * 0.15, horizon + 30); ctx.fill();
  // The railing of the top platform.
  ctx.fillStyle = '#5A3A2C';
  ctx.fillRect(0, h - 70, w, 8);
  for (let x = 10; x < w; x += 26) ctx.fillRect(x, h - 70, 4, 70);
  ctx.fillRect(0, h - 20, w, 20);
}
