// Spain (D128): a long road. You land at the little airport at the beach end: golden sand along
// the sea, palm trees, umbrellas, a churros stall, places to build sandcastles and to swim.
// A seafront walk leads under an arch into the town square: white houses, orange trees, a café
// with paella, flamenco dancers with a guitarist, and a hotel at a pound a night.

import { drawCharacter } from './character.js';
import { lookFromSeed } from './looks.js';

export const SPAIN = {
  groundY: 452,
  width: 4400,
  gateX: 200,        // the airport: the flight home
  churrosX: 640,
  swimX: 1620,
  castles: [{ id: 'castle1', x: 980 }, { id: 'castle2', x: 1340 }, { id: 'castle3', x: 1900 }],
  beachEnd: 2460,    // where the sand gives way to the town's paving, under the arch
  cafeX: 2900,
  flamencoX: 3350,
  hotelX: 3800,
  oranges: [{ id: 'orange1', x: 2700 }, { id: 'orange2', x: 3140 }, { id: 'orange3', x: 3560 }, { id: 'orange4', x: 4000 }, { id: 'orange5', x: 4300 }],
};

const HORIZON = 300;
const PALMS = [450, 820, 1180, 1760, 2080, 2250, 2400];
const UMBRELLAS = [[780, '#E84A3A'], [1120, '#2C7AB8'], [1480, '#F2B33A'], [2000, '#3FA06A']];

// `built` and `picked` are the ids of today's sandcastles and picked oranges.
export function drawSpain(ctx, view, t, { open = true, built = [], picked = [] } = {}) {
  const cam = view.camera, g = SPAIN.groundY;
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON);
  sky.addColorStop(0, '#3C93DA');
  sky.addColorStop(1, '#BFE3F6');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, view.width, HORIZON);
  ctx.fillStyle = '#FFE070';
  ctx.beginPath(); ctx.arc(view.width - 110, 76, 38, 0, Math.PI * 2); ctx.fill();
  sea(ctx, view, t, cam);

  ctx.save();
  ctx.translate(-cam, 0);
  ground(ctx, cam, view, t);
  aeropuerto(ctx, SPAIN.gateX);
  for (const [x, colour] of UMBRELLAS) umbrella(ctx, x, colour);
  for (const x of PALMS) palm(ctx, x, t);
  lifeguard(ctx, 2160);
  churros(ctx, SPAIN.churrosX, open);
  swimFlag(ctx, SPAIN.swimX, t);
  for (const c of SPAIN.castles) (built.includes(c.id) ? sandcastle : bucket)(ctx, c.x);
  town(ctx, t, open, picked);
  people(ctx, t);
  ctx.restore();
}

// The sea from the horizon down to the water's edge, a sailing boat on it, waves at the shore.
function sea(ctx, view, t, cam) {
  const g = SPAIN.groundY;
  const water = ctx.createLinearGradient(0, HORIZON, 0, g);
  water.addColorStop(0, '#2A7FB8');
  water.addColorStop(1, '#5EC2D8');
  ctx.fillStyle = water;
  ctx.fillRect(0, HORIZON, view.width, g - HORIZON);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    const y = HORIZON + 20 + row * 26, step = 60 + row * 20;
    for (let x = -((cam * (0.2 + row * 0.15) + t * 8) % step); x < view.width; x += step) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8, y - 4, x + 16, y); ctx.stroke();
    }
  }
  const bx = ((900 - cam * 0.15 + t * 6) % (view.width + 200)) - 100;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.moveTo(bx, HORIZON + 30); ctx.lineTo(bx, HORIZON - 20); ctx.lineTo(bx + 26, HORIZON + 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#B5543A';
  ctx.fillRect(bx - 14, HORIZON + 30, 44, 7);
}

// Golden sand along the beach with foam coming in and out; the town's paving after the arch.
function ground(ctx, cam, view, t) {
  const g = SPAIN.groundY, h = view.height - g, end = SPAIN.beachEnd;
  ctx.fillStyle = '#F0D9A0';
  ctx.fillRect(cam, g - 8, Math.max(0, end - cam), h + 8);
  const reach = Math.sin(t * 0.9) * 6;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let x = Math.floor(cam / 30) * 30; x < Math.min(end, cam + view.width); x += 30) {
    ctx.beginPath(); ctx.ellipse(x + 15, g - 8 + reach / 2, 18, 3, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(160,120,60,0.18)';
  for (let x = Math.floor(cam / 23) * 23; x < Math.min(end, cam + view.width); x += 23) ctx.fillRect(x, g + 18 + ((x * 7) % 40), 3, 2);
  // The town: a low white sea wall behind, tiles underfoot.
  const from = Math.max(cam, end);
  ctx.fillStyle = '#F4EFE6';
  ctx.fillRect(from, g - 40, cam + view.width - from, 40);
  ctx.fillStyle = '#D9C6A6';
  ctx.fillRect(from, g, cam + view.width - from, h);
  ctx.strokeStyle = 'rgba(120,90,60,0.25)'; ctx.lineWidth = 1;
  for (let x = Math.floor(from / 40) * 40; x < cam + view.width; x += 40) { ctx.beginPath(); ctx.moveTo(x, g); ctx.lineTo(x - 20, view.height); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(from, g + 30); ctx.lineTo(cam + view.width, g + 30); ctx.stroke();
}

// Dark writing on light signs, white on the blue ones.
const DARK_SIGNS = ['#2C7AB8'];
const sign = (ctx, x, y, w, words, bg = '#F2D04A', size = 11) => {
  ctx.fillStyle = bg;
  ctx.fillRect(x - w / 2, y, w, 20);
  ctx.fillStyle = DARK_SIGNS.includes(bg) ? '#FFFFFF' : '#2B2B2E';
  ctx.font = `800 ${size}px ui-sans-serif, system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(words, x, y + 14);
  ctx.textAlign = 'left';
};

function aeropuerto(ctx, x) {
  const g = SPAIN.groundY, w = 250, left = x - w / 2, top = g - 165;
  ctx.fillStyle = '#FBF6EC';
  ctx.fillRect(left, top, w, 165);
  ctx.fillStyle = '#9FD4E8';
  ctx.fillRect(left + 14, top + 48, w - 28, 44);
  ctx.fillStyle = '#C8322B';
  ctx.fillRect(left + 20, top + 12, w - 40, 26);
  ctx.fillStyle = '#F2D04A';
  ctx.font = '800 14px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✈️  AEROPUERTO', x, top + 30);
  ctx.textAlign = 'left';
  sign(ctx, x, g - 112, 120, 'GATE 1 → HOME');
  ctx.fillStyle = '#3E3A36';
  ctx.fillRect(x - 36, g - 86, 72, 86);
  // The Spanish flag on a pole.
  ctx.fillStyle = '#6B6257';
  ctx.fillRect(left + w - 10, top - 60, 4, 60);
  ctx.fillStyle = '#C8322B'; ctx.fillRect(left + w - 6, top - 58, 36, 24);
  ctx.fillStyle = '#F2C230'; ctx.fillRect(left + w - 6, top - 52, 36, 12);
}

// A beach umbrella over a towel.
function umbrella(ctx, x, colour) {
  const g = SPAIN.groundY;
  ctx.fillStyle = colour;
  ctx.fillRect(x - 40, g + 6, 80, 22);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(x - 40, g + 12, 80, 4);
  ctx.fillStyle = '#E8E4DA';
  ctx.fillRect(x - 2, g - 110, 4, 120);
  for (let k = 0; k < 6; k++) {
    ctx.fillStyle = k % 2 ? '#FFFFFF' : colour;
    ctx.beginPath(); ctx.moveTo(x, g - 104);
    ctx.ellipse(x, g - 104, 64, 34, 0, Math.PI + (k * Math.PI) / 6, Math.PI + ((k + 1) * Math.PI) / 6);
    ctx.closePath(); ctx.fill();
  }
}

// A palm tree: a leaning trunk in rings, fronds that sway, coconuts.
function palm(ctx, x, t) {
  const g = SPAIN.groundY, lean = 26, topX = x + lean, topY = g - 230;
  ctx.strokeStyle = '#9A7448'; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, g); ctx.quadraticCurveTo(x - 6, g - 120, topX, topY); ctx.stroke();
  ctx.strokeStyle = '#7A5A36'; ctx.lineWidth = 2;
  for (let k = 1; k < 9; k++) {
    const f = k / 9, px = x + (topX - x) * f * f, py = g + (topY - g) * f;
    ctx.beginPath(); ctx.moveTo(px - 7, py); ctx.lineTo(px + 7, py - 3); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  const sway = Math.sin(t * 1.2 + x) * 0.08;
  ctx.fillStyle = '#3F8A3A';
  for (let k = 0; k < 7; k++) {
    const a = -Math.PI + (k * Math.PI) / 6 + sway, len = 90;
    ctx.save(); ctx.translate(topX, topY); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len / 2, -18, len, 16); ctx.quadraticCurveTo(len / 2, 4, 0, 0); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#6E4A2A';
  for (const [dx, dy] of [[-6, 8], [6, 10], [0, 14]]) { ctx.beginPath(); ctx.arc(topX + dx, topY + dy, 7, 0, Math.PI * 2); ctx.fill(); }
}

function lifeguard(ctx, x) {
  const g = SPAIN.groundY;
  ctx.strokeStyle = '#E8E4DA'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x - 30, g); ctx.lineTo(x - 18, g - 120); ctx.moveTo(x + 30, g); ctx.lineTo(x + 18, g - 120); ctx.stroke();
  ctx.fillStyle = '#E84A3A';
  ctx.fillRect(x - 34, g - 170, 68, 52);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x - 40, g - 176, 80, 8);
  ctx.fillRect(x - 6, g - 160, 12, 32); ctx.fillRect(x - 16, g - 150, 32, 12);
}

// The churros cart: a striped awning, a bag of churros on the counter.
function churros(ctx, x, open) {
  const g = SPAIN.groundY;
  ctx.fillStyle = '#FFF4E2';
  ctx.fillRect(x - 70, g - 80, 140, 66);
  ctx.fillStyle = '#2B2B2E';
  for (const dx of [-46, 46]) { ctx.beginPath(); ctx.arc(x + dx, g - 12, 12, 0, Math.PI * 2); ctx.fill(); }
  if (open) {
    for (let k = 0; k < 7; k++) { ctx.fillStyle = k % 2 ? '#FFFFFF' : '#E84A3A'; ctx.fillRect(x - 80 + k * 23, g - 150, 23, 24); }
    ctx.fillStyle = '#9A7448';
    ctx.fillRect(x - 74, g - 128, 4, 50); ctx.fillRect(x + 70, g - 128, 4, 50);
    ctx.strokeStyle = '#C88A3A'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - 30 + k * 8, g - 82); ctx.lineTo(x - 20 + k * 8, g - 108); ctx.stroke(); }
    ctx.lineCap = 'butt';
  }
  sign(ctx, x, g - 66, 110, open ? 'CHURROS €2' : 'CERRADO', open ? '#F2D04A' : '#C9C4BA');
}

// The red and yellow flag that says it is safe to swim here.
function swimFlag(ctx, x, t) {
  const g = SPAIN.groundY;
  ctx.fillStyle = '#6B6257';
  ctx.fillRect(x - 2, g - 160, 4, 160);
  const flap = Math.sin(t * 4) * 4;
  ctx.fillStyle = '#E84A3A';
  ctx.beginPath(); ctx.moveTo(x + 2, g - 160); ctx.lineTo(x + 50, g - 156 + flap); ctx.lineTo(x + 50, g - 142 + flap); ctx.lineTo(x + 2, g - 146); ctx.fill();
  ctx.fillStyle = '#F2C230';
  ctx.beginPath(); ctx.moveTo(x + 2, g - 146); ctx.lineTo(x + 50, g - 142 + flap); ctx.lineTo(x + 50, g - 128 + flap); ctx.lineTo(x + 2, g - 132); ctx.fill();
  sign(ctx, x, g - 60, 70, 'SWIM', '#FFFFFF');
}

// Where a sandcastle can go: a bucket and spade waiting. Once built, a castle with a flag.
function bucket(ctx, x) {
  const g = SPAIN.groundY;
  ctx.fillStyle = '#E84A3A';
  ctx.beginPath(); ctx.moveTo(x - 14, g + 20); ctx.lineTo(x + 14, g + 20); ctx.lineTo(x + 10, g + 44); ctx.lineTo(x - 10, g + 44); ctx.fill();
  ctx.fillStyle = '#2C7AB8';
  ctx.fillRect(x + 20, g + 14, 4, 26); ctx.fillRect(x + 16, g + 38, 12, 8);
}
function sandcastle(ctx, x) {
  const g = SPAIN.groundY + 44;
  ctx.fillStyle = '#D9B672';
  ctx.fillRect(x - 40, g - 30, 80, 30);
  for (const dx of [-40, -10, 20]) { ctx.fillRect(x + dx, g - 54, 20, 24); for (let k = 0; k < 3; k++) ctx.fillRect(x + dx + k * 8, g - 60, 4, 6); }
  ctx.fillRect(x - 10, g - 74, 20, 20);
  ctx.fillStyle = '#8A6A3A';
  ctx.fillRect(x - 6, g - 16, 12, 16);
  ctx.fillStyle = '#6B6257'; ctx.fillRect(x - 1, g - 96, 2, 22);
  ctx.fillStyle = '#E84A3A';
  ctx.beginPath(); ctx.moveTo(x + 1, g - 96); ctx.lineTo(x + 16, g - 91); ctx.lineTo(x + 1, g - 86); ctx.fill();
}

// The town, from the arch at the end of the beach to the far end of the square.
function town(ctx, t, open, picked) {
  arch(ctx, SPAIN.beachEnd + 40);
  const busy = [SPAIN.cafeX, SPAIN.flamencoX, SPAIN.hotelX, ...SPAIN.oranges.map((o) => o.x)];
  for (let x = SPAIN.beachEnd + 140; x < SPAIN.width - 60; x += 190) {
    if (busy.some((b) => Math.abs(x + 80 - b) < 150)) continue;
    house(ctx, x, 140 + ((x / 190) % 3 | 0) * 34, x);
  }
  cafe(ctx, SPAIN.cafeX, open);
  hotel(ctx, SPAIN.hotelX);
  for (const o of SPAIN.oranges) orangeTree(ctx, o.x, !picked.includes(o.id));
  flamenco(ctx, SPAIN.flamencoX, t);
}

function arch(ctx, x) {
  const g = SPAIN.groundY;
  ctx.fillStyle = '#F4EFE6';
  ctx.fillRect(x - 70, g - 200, 26, 200);
  ctx.fillRect(x + 44, g - 200, 26, 200);
  ctx.beginPath(); ctx.moveTo(x - 70, g - 200); ctx.arc(x, g - 200, 70, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#C8653A';
  ctx.fillRect(x - 76, g - 206, 152, 8);
  sign(ctx, x, g - 250, 110, 'PLAZA →', '#2C7AB8', 12);
}

// A white house with a terracotta roof, blue door and shutters, flowers on the balcony.
function house(ctx, x, h, seed) {
  const g = SPAIN.groundY, w = 160, top = g - h - 50;
  ctx.fillStyle = '#FBF8F2';
  ctx.fillRect(x, top, w, g - top);
  ctx.fillStyle = '#C8653A';
  ctx.beginPath(); ctx.moveTo(x - 10, top); ctx.lineTo(x + w / 2, top - 28); ctx.lineTo(x + w + 10, top); ctx.closePath(); ctx.fill();
  const blue = ['#2C7AB8', '#2F9A8A', '#3A5AAC'][seed % 3];
  for (const fx of [0.2, 0.62]) {
    const wx = x + w * fx, wy = top + 26;
    ctx.fillStyle = '#3E3A36'; ctx.fillRect(wx, wy, 26, 34);
    ctx.fillStyle = blue; ctx.fillRect(wx - 10, wy, 9, 34); ctx.fillRect(wx + 27, wy, 9, 34);
    ctx.fillStyle = '#6B6257'; ctx.fillRect(wx - 6, wy + 34, 38, 4);
    ['#E84A3A', '#F28CB0', '#E84A3A'].forEach((c, k) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(wx + 2 + k * 11, wy + 32, 5, 0, Math.PI * 2); ctx.fill(); });
  }
  ctx.fillStyle = blue;
  ctx.fillRect(x + w / 2 - 16, g - 58, 32, 58);
  ctx.beginPath(); ctx.arc(x + w / 2, g - 58, 16, Math.PI, 0); ctx.fill();
}

// The café: a red and yellow awning, tables out front, a big pan of paella.
function cafe(ctx, x, open) {
  const g = SPAIN.groundY, w = 260, left = x - w / 2, top = g - 230;
  ctx.fillStyle = '#F6E6C4';
  ctx.fillRect(left, top, w, 230);
  ctx.fillStyle = '#C8653A';
  ctx.fillRect(left - 8, top - 10, w + 16, 12);
  sign(ctx, x, top + 14, 200, open ? 'CAFÉ · PAELLA €4' : 'CAFÉ · CERRADO', open ? '#FFFFFF' : '#C9C4BA', 13);
  ctx.fillStyle = '#3E3A36';
  ctx.fillRect(left + 30, top + 54, w - 60, 70);
  ctx.fillStyle = open ? '#FFD98A' : '#5A5650';
  ctx.fillRect(left + 34, top + 58, w - 68, 62);
  for (let k = 0; k < 9; k++) { ctx.fillStyle = k % 2 ? '#F2C230' : '#C8322B'; ctx.fillRect(left + k * (w / 9), top + 128, w / 9, 26); }
  for (const dx of [-80, 80]) {
    const tx = x + dx;
    ctx.fillStyle = '#6B6257'; ctx.fillRect(tx - 2, g - 46, 4, 46);
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(tx, g - 48, 32, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8A6040'; ctx.fillRect(tx - 44, g - 30, 8, 30); ctx.fillRect(tx + 36, g - 30, 8, 30);
  }
  // The paella pan: yellow rice, red peppers, green peas.
  ctx.fillStyle = '#2B2B2E'; ctx.beginPath(); ctx.ellipse(x, g - 30, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F2B33A'; ctx.beginPath(); ctx.ellipse(x, g - 31, 29, 7, 0, 0, Math.PI * 2); ctx.fill();
  [['#C8322B', -14], ['#3F8A3A', -4], ['#C8322B', 8], ['#3F8A3A', 16]].forEach(([c, dx]) => { ctx.fillStyle = c; ctx.fillRect(x + dx, g - 33, 4, 3); });
  ctx.fillStyle = '#6B6257'; ctx.fillRect(x - 4, g - 22, 8, 22);
}

function orangeTree(ctx, x, hasOrange) {
  const g = SPAIN.groundY;
  ctx.fillStyle = '#C8B48A';
  ctx.fillRect(x - 30, g - 10, 60, 10);
  ctx.fillStyle = '#6E4A2A';
  ctx.fillRect(x - 6, g - 110, 12, 100);
  ctx.fillStyle = '#3F7A3A';
  ctx.beginPath(); ctx.arc(x, g - 140, 56, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4F8A44';
  ctx.beginPath(); ctx.arc(x - 18, g - 158, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F2902A';
  const fruit = hasOrange ? [[-30, -130], [20, -160], [26, -118], [-8, -176], [0, -128]] : [[26, -118]];
  for (const [dx, dy] of fruit) { ctx.beginPath(); ctx.arc(x + dx, g + dy, 7, 0, Math.PI * 2); ctx.fill(); }
}

// Two flamenco dancers in ruffled dresses, a guitarist on a stool, and the crowd's "¡Olé!".
function flamenco(ctx, x, t) {
  const g = SPAIN.groundY;
  // The stage: the guitarist on the left, the two dancers on the right, room for you between.
  ctx.fillStyle = '#B5543A';
  ctx.fillRect(x - 210, g - 4, 420, 10);
  ctx.fillStyle = '#8A6040'; ctx.fillRect(x - 188, g - 34, 30, 34);
  drawCharacter(ctx, lookFromSeed(61), { x: x - 170, y: g - 4, height: 170, facing: 1, pose: { breath: t, phase: t * 2, walk: 0.15 } });
  ctx.fillStyle = '#9A6A3A';
  ctx.beginPath(); ctx.ellipse(x - 148, g - 70, 16, 12, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 140, g - 98, 30, 4);
  [[90, 0, '#C8322B'], [170, 1.5, '#2B2B2E']].forEach(([dx, off, dress], i) => {
    const dx2 = x + dx + Math.sin(t * 2 + off) * 10;
    drawCharacter(ctx, lookFromSeed(71 + i * 4), { x: dx2, y: g + 10, height: 180, facing: Math.sin(t * 1.5 + off) > 0 ? 1 : -1,
      pose: { phase: t * 7 + off, walk: 0.6, breath: t, dance: 1 } });
    ctx.fillStyle = dress;
    ctx.beginPath(); ctx.moveTo(dx2 - 16, g - 70); ctx.lineTo(dx2 + 16, g - 70);
    ctx.lineTo(dx2 + 34 + Math.sin(t * 7 + off) * 8, g - 6); ctx.lineTo(dx2 - 34 + Math.sin(t * 7 + off) * 8, g - 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(dx2 - 30, g - 18); ctx.lineTo(dx2 + 30, g - 18); ctx.stroke();
  });
  if (Math.sin(t * 0.8) > 0.4) speech(ctx, x + 40, g - 230, '¡Olé!');
}

function hotel(ctx, x) {
  const g = SPAIN.groundY, w = 230, left = x - w / 2, top = g - 300;
  ctx.fillStyle = '#FBF8F2';
  ctx.fillRect(left, top, w, 300);
  ctx.fillStyle = '#C8653A';
  ctx.fillRect(left - 8, top - 10, w + 16, 12);
  sign(ctx, x, top + 12, 170, 'HOTEL SOL ★★', '#2C7AB8', 14);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const wx = left + 28 + col * 66, wy = top + 50 + row * 62;
      ctx.fillStyle = '#9FD4E8'; ctx.fillRect(wx, wy, 40, 40);
      ctx.fillStyle = '#6B6257'; ctx.fillRect(wx - 4, wy + 40, 48, 4);
    }
  }
  ctx.fillStyle = '#3E3A36';
  ctx.fillRect(x - 30, g - 70, 60, 70);
  sign(ctx, x, g - 100, 120, '📱 STAY AWAY', '#E0457B', 12);
}

function people(ctx, t) {
  const g = SPAIN.groundY;
  for (const [i, [seed, home]] of [[5, 560], [17, 1260], [29, 2040], [41, 2620], [53, 3460], [67, 4140]].entries()) {
    const x = home + Math.sin(t * 0.22 + i * 2.1) * 110;
    drawCharacter(ctx, lookFromSeed(seed), {
      x, y: g + 10, height: 180, facing: Math.cos(t * 0.22 + i * 2.1) > 0 ? 1 : -1,
      pose: { phase: t * 6, walk: 0.8, breath: t },
    });
    if (Math.sin(t * 0.5 + i * 1.7) > 0.82) speech(ctx, x, g - 200, '¡Hola!');
  }
}

function speech(ctx, x, y, words) {
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.ellipse(x, y, 32, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 6, y + 12); ctx.lineTo(x + 2, y + 26); ctx.lineTo(x + 8, y + 12); ctx.fill();
  ctx.fillStyle = '#2B2B2E';
  ctx.font = '700 12px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(words, x, y + 4);
  ctx.textAlign = 'left';
}
