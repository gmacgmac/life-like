// Italy (D126): a sunny square. The little airport at one end, warm painted houses with green
// shutters, a gelato cart, a pizzeria, a fountain and a church with a bell tower.

import { drawCharacter } from './character.js';
import { lookFromSeed } from './looks.js';
import { hotelFront } from './hotel.js';

export const ITALY = {
  groundY: 452,
  width: 2200,
  gateX: 200,        // the airport: the flight home
  hotelX: 480,       // Hotel Roma (D130)
  gelatoX: 760,
  pizzaX: 1200,
  fountainX: 1600,
  churchX: 1960,
};

const HOUSES = ['#E8B04A', '#D9825A', '#E9D3A8', '#C9674A', '#F0C98A'];

export function drawItaly(ctx, view, t) {
  const cam = view.camera, g = ITALY.groundY;
  const sky = ctx.createLinearGradient(0, 0, 0, g);
  sky.addColorStop(0, '#5FA8E0');
  sky.addColorStop(1, '#CDE6F4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, view.width, g);
  ctx.fillStyle = '#FFE58A';
  ctx.beginPath(); ctx.arc(view.width - 120, 80, 34, 0, Math.PI * 2); ctx.fill();
  // Far hills with cypress trees, slower than you for depth.
  ctx.save();
  ctx.translate(-cam * 0.4, 0);
  ctx.fillStyle = '#A9C48A';
  ctx.beginPath(); ctx.moveTo(-100, 300);
  for (let x = -100; x <= ITALY.width; x += 40) ctx.lineTo(x, 280 - Math.sin(x / 160) * 30);
  ctx.lineTo(ITALY.width, g); ctx.lineTo(-100, g); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3F6B3A';
  for (let x = 60; x < ITALY.width; x += 230) {
    ctx.beginPath(); ctx.ellipse(x, 270 - Math.sin(x / 160) * 30, 7, 28, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = '#E2D2B4';
  ctx.fillRect(0, g, view.width, view.height - g);
  ctx.strokeStyle = 'rgba(0,0,0,0.07)';
  for (let x = -(cam % 40); x < view.width; x += 40) { ctx.beginPath(); ctx.moveTo(x, g); ctx.lineTo(x - 30, view.height); ctx.stroke(); }

  ctx.save();
  ctx.translate(-cam, 0);
  for (let i = 0; i < 9; i++) {
    const x = 380 + i * 200;
    if (Math.abs(x + 85 - ITALY.fountainX) < 140 || Math.abs(x + 85 - ITALY.pizzaX) < 220 || x > ITALY.churchX - 220
      || Math.abs(x + 85 - ITALY.hotelX) < 200) continue;
    house(ctx, x, 150 + (i % 3) * 30, HOUSES[i % HOUSES.length], i);
  }
  aeroporto(ctx, ITALY.gateX);
  hotelFront(ctx, ITALY.hotelX, g, 'Hotel Roma', '#C9674A', '#F0D9A8');
  pizzeria(ctx, ITALY.pizzaX);
  church(ctx, ITALY.churchX, t);
  fountain(ctx, ITALY.fountainX, t);
  gelato(ctx, ITALY.gelatoX, t);
  for (const [i, [seed, home]] of [[3, 560], [13, 1000], [27, 1420], [43, 1800]].entries()) {
    const x = home + Math.sin(t * 0.25 + i * 2) * 120;
    drawCharacter(ctx, lookFromSeed(seed), {
      x, y: g + 10, height: 180, facing: Math.cos(t * 0.25 + i * 2) > 0 ? 1 : -1,
      pose: { phase: t * 6, walk: 0.8, breath: t },
    });
    // Now and then someone says hello, the Italian way.
    if (Math.sin(t * 0.5 + i * 1.7) > 0.8) speech(ctx, x, g - 200, 'Ciao!');
  }
  ctx.restore();
}

function speech(ctx, x, y, words) {
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.ellipse(x, y, 30, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 6, y + 12); ctx.lineTo(x + 2, y + 26); ctx.lineTo(x + 8, y + 12); ctx.fill();
  ctx.fillStyle = '#2B2B2E';
  ctx.font = '700 12px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(words, x, y + 4);
  ctx.textAlign = 'left';
}

// A painted house: green shutters, a balcony, and washing on a line on some.
function house(ctx, x, h, colour, i) {
  const g = ITALY.groundY, w = 170, top = g - h - 60;
  ctx.fillStyle = colour;
  ctx.fillRect(x, top, w, g - top);
  ctx.fillStyle = '#B5543A';
  ctx.fillRect(x - 6, top - 10, w + 12, 12);
  for (let row = 0; row < 2; row++) {
    for (const fx of [0.22, 0.62]) {
      const wx = x + w * fx, wy = top + 24 + row * 70;
      ctx.fillStyle = '#3E3A36';
      ctx.fillRect(wx, wy, 26, 38);
      ctx.fillStyle = '#4F8A4A';
      ctx.fillRect(wx - 12, wy, 11, 38);
      ctx.fillRect(wx + 27, wy, 11, 38);
    }
  }
  if (i % 2) {
    ctx.strokeStyle = '#6B6257'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 10, top + 84); ctx.lineTo(x + w - 10, top + 84); ctx.stroke();
    ['#D64545', '#FFFFFF', '#2C7AB8'].forEach((c, k) => { ctx.fillStyle = c; ctx.fillRect(x + 30 + k * 40, top + 84, 18, 22); });
  }
  ctx.fillStyle = '#6E4A2A';
  ctx.fillRect(x + w / 2 - 16, g - 56, 32, 56);
}

function aeroporto(ctx, x) {
  const g = ITALY.groundY, w = 260, left = x - w / 2, top = g - 170;
  ctx.fillStyle = '#F4EEE2';
  ctx.fillRect(left, top, w, 170);
  ctx.fillStyle = '#9FC4DE';
  ctx.fillRect(left + 14, top + 50, w - 28, 50);
  ctx.fillStyle = '#2C5A8C';
  ctx.fillRect(left + 20, top + 12, w - 40, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 14px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✈️  AEROPORTO', x, top + 32);
  ctx.fillStyle = '#F2D04A';
  ctx.fillRect(x - 60, g - 112, 120, 20);
  ctx.fillStyle = '#2B2B2E';
  ctx.font = '800 11px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('GATE 2 → HOME', x, g - 98);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#3E3A36';
  ctx.fillRect(x - 36, g - 86, 72, 86);
}

function pizzeria(ctx, x) {
  const g = ITALY.groundY, w = 260, left = x - w / 2, top = g - 220;
  ctx.fillStyle = '#C9674A';
  ctx.fillRect(left, top, w, 220);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(left + 16, top + 70, w - 32, 30);
  ctx.fillStyle = '#2F7A3A';
  ctx.font = '800 16px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('\u{1F355}  PIZZERIA', x, top + 92);
  ctx.textAlign = 'left';
  // A green, white and red awning, like the flag.
  ['#2F7A3A', '#FFFFFF', '#D64545'].forEach((c, k) => {
    ctx.fillStyle = c; ctx.fillRect(left + (k * w) / 3, top + 108, w / 3, 18);
  });
  ctx.fillStyle = '#FFE6A8';
  ctx.fillRect(left + 16, top + 136, 70, 60);
  ctx.fillRect(left + w - 86, top + 136, 70, 60);
  ctx.fillStyle = '#E0A060';
  ctx.beginPath(); ctx.arc(left + 51, top + 172, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#D64545';
  for (const [dx, dy] of [[-8, -6], [6, 4], [-2, 8], [8, -8]]) { ctx.beginPath(); ctx.arc(left + 51 + dx, top + 172 + dy, 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#6E4A2A';
  ctx.fillRect(x - 20, g - 70, 40, 70);
}

function fountain(ctx, x, t) {
  const g = ITALY.groundY;
  ctx.fillStyle = '#CFC6B4';
  ctx.fillRect(x - 90, g - 40, 180, 40);
  ctx.fillStyle = '#5FA8E0';
  ctx.fillRect(x - 82, g - 40, 164, 10);
  ctx.fillStyle = '#CFC6B4';
  ctx.fillRect(x - 10, g - 110, 20, 70);
  ctx.beginPath(); ctx.ellipse(x, g - 110, 40, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(95, 168, 224, 0.8)'; ctx.lineWidth = 2;
  for (const side of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const s = ((t * 0.9 + k / 3) % 1);
      ctx.beginPath();
      ctx.moveTo(x, g - 128);
      ctx.quadraticCurveTo(x + side * (20 + s * 30), g - 150, x + side * (40 + s * 30), g - 40);
      ctx.stroke();
    }
  }
}

function church(ctx, x, t) {
  const g = ITALY.groundY;
  ctx.fillStyle = '#F0E2C4';
  ctx.fillRect(x - 120, g - 200, 200, 200);
  ctx.beginPath(); ctx.moveTo(x - 130, g - 200); ctx.lineTo(x - 20, g - 260); ctx.lineTo(x + 90, g - 200); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#E2CFA8';
  ctx.fillRect(x + 90, g - 330, 60, 330);
  ctx.fillStyle = '#B5543A';
  ctx.beginPath(); ctx.moveTo(x + 84, g - 330); ctx.lineTo(x + 120, g - 370); ctx.lineTo(x + 156, g - 330); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3E3A36';
  ctx.beginPath(); ctx.arc(x + 120, g - 290, 14, Math.PI, 0); ctx.fill();
  ctx.fillRect(x + 106, g - 290, 28, 20);
  ctx.fillStyle = '#C9A040';
  ctx.beginPath(); ctx.arc(x + 120 + Math.sin(t * 2) * 3, g - 282, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6E4A2A';
  ctx.beginPath(); ctx.moveTo(x - 50, g); ctx.lineTo(x - 50, g - 70); ctx.arc(x - 20, g - 70, 30, Math.PI, 0); ctx.lineTo(x + 10, g); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7FB0D8';
  ctx.beginPath(); ctx.arc(x - 20, g - 150, 22, 0, Math.PI * 2); ctx.fill();
}

// The gelato cart: a striped umbrella and tubs of every colour.
function gelato(ctx, x, t) {
  const g = ITALY.groundY;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x - 60, g - 80, 120, 56);
  ctx.fillStyle = '#F2A6C0';
  ctx.fillRect(x - 60, g - 40, 120, 10);
  ['#F7C6D6', '#FFF1A8', '#9AD69A', '#C9A06A', '#F2F2F2'].forEach((c, k) => {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x - 44 + k * 22, g - 82, 9, Math.PI, 0); ctx.fill();
  });
  ctx.fillStyle = '#2B2B2E';
  ctx.font = '800 11px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GELATO €2', x, g - 54);
  ctx.textAlign = 'left';
  ctx.strokeStyle = '#6B6257'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, g - 90); ctx.lineTo(x, g - 170); ctx.stroke();
  for (let k = 0; k < 6; k++) {
    ctx.fillStyle = k % 2 ? '#FFFFFF' : '#2F7A3A';
    ctx.beginPath(); ctx.moveTo(x, g - 178);
    ctx.lineTo(x - 80 + k * 26.6, g - 146 + Math.sin(t + k) * 0.5); ctx.lineTo(x - 80 + (k + 1) * 26.6, g - 146); ctx.closePath(); ctx.fill();
  }
  for (const wx of [x - 40, x + 40]) {
    ctx.fillStyle = '#2B2B2E';
    ctx.beginPath(); ctx.arc(wx, g - 14, 14, 0, Math.PI * 2); ctx.fill();
  }
}
