// France (D127): the edge of Paris, where it is always sunset. Grassy plains roll away under an
// orange and pink sky, the city and the Eiffel Tower small on the horizon behind you. A little
// airport for the flight home, a bench to watch the sun from and a picnic stall.

import { drawCharacter } from './character.js';
import { lookFromSeed } from './looks.js';

export const FRANCE = {
  groundY: 452,
  width: 2000,
  gateX: 200,        // the airport: the flight home
  benchX: 820,
  stallX: 1240,
};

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
  ctx.save();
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
  for (const [i, [seed, home]] of [[7, 540], [19, 1520], [31, 1800]].entries()) {
    const x = home + Math.sin(t * 0.2 + i * 2.3) * 110;
    drawCharacter(ctx, lookFromSeed(seed), {
      x, y: g + 10, height: 180, facing: Math.cos(t * 0.2 + i * 2.3) > 0 ? 1 : -1,
      pose: { phase: t * 6, walk: 0.8, breath: t },
    });
    if (Math.sin(t * 0.45 + i * 1.9) > 0.8) speech(ctx, x, g - 200, 'Bonjour!');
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
  const g = FRANCE.groundY, from = Math.floor(cam / 14) * 14;
  ctx.lineWidth = 2;
  for (let x = from; x < cam + view.width + 14; x += 14) {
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
