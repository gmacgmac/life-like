// The airport (D126, D127, D128): a glass terminal with gates for Italy, France and Spain, a control tower and planes on
// the runway behind the fence, the station for the train back, a taxi rank, and the footpath.

import { drawCharacter } from './character.js';
import { lookFromSeed } from './looks.js';
import { station, footpath } from './street.js';

export const AIRPORT = {
  groundY: 452,
  width: 2000,
  stationX: 200,     // trains back to the High Street
  rankX: 520,        // where an Uber drops you
  terminalX: 1190,   // the middle of the terminal
  moneyX: 690,       // the money shop: swap pounds and euros for free (D134)
  gateX: 1010,       // Gate 1, for Italy
  gate2X: 1230,      // Gate 2, for France
  gate3X: 1450,      // Gate 3, for Spain
  footpathX: 1860,   // the long walk home
};

const STATION = { width: 240, height: 230, colour: '#D8D4CC', signColour: '#2C5A8C', board: ['HIGH ST', 'TRAINS'] };

export function drawAirport(ctx, view, t) {
  const cam = view.camera, g = AIRPORT.groundY;
  const sky = ctx.createLinearGradient(0, 0, 0, g);
  sky.addColorStop(0, '#9FC4DE');
  sky.addColorStop(1, '#E2EEF4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, view.width, g);
  // A plane taking off far away, over and over, slower than you for depth.
  const lap = (t * 0.08) % 1;
  smallPlane(ctx, view.width * (1.1 - lap * 1.4), 230 - lap * 180, 0.5 + lap * 0.2, 0.18);

  ctx.save();
  ctx.translate(-cam * 0.6, 0);
  ctx.fillStyle = '#8A9099';
  ctx.fillRect(-200, 330, AIRPORT.width + 600, 16);
  for (let x = -200; x < AIRPORT.width + 400; x += 60) { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x, 337, 30, 3); }
  tower(ctx, 1500);
  for (const x of [300, 1200]) smallPlane(ctx, x, 318, 0.75, 0);
  ctx.restore();

  // The fence along the apron.
  ctx.save();
  ctx.translate(-cam, 0);
  ctx.strokeStyle = 'rgba(60, 60, 66, 0.5)'; ctx.lineWidth = 1;
  for (let x = 0; x < AIRPORT.width; x += 14) { ctx.beginPath(); ctx.moveTo(x, 360); ctx.lineTo(x, g); ctx.stroke(); }
  ctx.fillStyle = '#5A5A62';
  ctx.fillRect(0, 358, AIRPORT.width, 3);
  ctx.restore();

  ctx.fillStyle = '#D9D6D0';
  ctx.fillRect(0, g, view.width, view.height - g);

  ctx.save();
  ctx.translate(-cam, 0);
  station(ctx, { ...STATION, x: AIRPORT.stationX - STATION.width / 2 }, AIRPORT.stationX - STATION.width / 2, t, g);
  rank(ctx, AIRPORT.rankX);
  terminal(ctx, AIRPORT.terminalX, t);
  moneyShop(ctx, AIRPORT.moneyX, g);
  footpath(ctx, AIRPORT.footpathX, g);
  for (const [i, [seed, home]] of [[7, 700], [19, 1150], [31, 1500]].entries()) {
    const x = home + Math.sin(t * 0.3 + i * 2) * 120;
    drawCharacter(ctx, lookFromSeed(seed), {
      x, y: g + 10, height: 180, facing: Math.cos(t * 0.3 + i * 2) > 0 ? 1 : -1,
      pose: { phase: t * 6, walk: 0.8, breath: t },
    });
    // A suitcase on wheels behind each traveller.
    const f = Math.cos(t * 0.3 + i * 2) > 0 ? -1 : 1;
    ctx.fillStyle = ['#C8322B', '#2C5A8C', '#3F7A2A'][i];
    ctx.fillRect(x + f * 34 - 12, g - 30, 24, 34);
  }
  ctx.restore();
}

// A white plane side on, its nose to the left, `scale` 1 being full size at the gate. A
// positive `tilt` lifts the nose.
export function plane(ctx, x, y, scale = 1, tilt = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#F4F6F8';
  ctx.beginPath();
  ctx.moveTo(-220, 0); ctx.quadraticCurveTo(-240, -30, -190, -40); ctx.lineTo(180, -40);
  ctx.lineTo(240, -110); ctx.lineTo(268, -110); ctx.lineTo(250, -30); ctx.quadraticCurveTo(250, 0, 220, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2C5A8C';
  ctx.fillRect(-200, -16, 420, 6);
  ctx.beginPath(); ctx.moveTo(236, -104); ctx.lineTo(266, -104); ctx.lineTo(256, -60); ctx.lineTo(220, -60); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#BFD8EA';
  for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(-150 + i * 28, -26, 5, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-218, -22); ctx.lineTo(-196, -34); ctx.lineTo(-184, -34); ctx.lineTo(-190, -22); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#C9CDD4';
  ctx.beginPath(); ctx.moveTo(-20, -12); ctx.lineTo(70, -12); ctx.lineTo(10, 30); ctx.lineTo(-30, 30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8A9099';
  ctx.fillRect(-10, -6, 50, 16);
  ctx.restore();
}

const smallPlane = (ctx, x, y, s, tilt) => plane(ctx, x, y, s * 0.35, tilt);

function tower(ctx, x) {
  ctx.fillStyle = '#C9C4BA';
  ctx.fillRect(x - 12, 200, 24, 130);
  ctx.fillStyle = '#4A6A84';
  ctx.beginPath(); ctx.moveTo(x - 30, 200); ctx.lineTo(x + 30, 200); ctx.lineTo(x + 22, 176); ctx.lineTo(x - 22, 176); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#E8E4DA';
  ctx.fillRect(x - 32, 170, 64, 6);
}

function rank(ctx, x) {
  const g = AIRPORT.groundY;
  ctx.fillStyle = '#4A4A52';
  ctx.fillRect(x - 3, g - 120, 6, 120);
  ctx.fillStyle = '#F2D04A';
  ctx.fillRect(x - 40, g - 130, 80, 24);
  ctx.fillStyle = '#2B2B2E';
  ctx.font = '700 11px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('UBER PICK-UP', x, g - 114);
  ctx.textAlign = 'left';
}

// The terminal: glass from end to end, a big AIRPORT sign, a board of flights and the gates.
function terminal(ctx, gx, t) {
  const g = AIRPORT.groundY, w = 840, left = gx - w / 2, top = g - 210;
  const glass = ctx.createLinearGradient(left, 0, left + w, 0);
  glass.addColorStop(0, '#8FB2CC'); glass.addColorStop(0.5, '#C4DCEB'); glass.addColorStop(1, '#8CAEC8');
  ctx.fillStyle = glass;
  ctx.fillRect(left, top, w, 210);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2;
  for (let x = left + 40; x < left + w; x += 40) { ctx.beginPath(); ctx.moveTo(x, top + 40); ctx.lineTo(x, g); ctx.stroke(); }
  ctx.fillStyle = '#E8E4DA';
  ctx.fillRect(left - 10, top - 14, w + 20, 18);
  ctx.fillStyle = '#2C5A8C';
  ctx.fillRect(left + w / 2 - 110, top + 6, 220, 30);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 16px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✈️  AIRPORT', left + w / 2, top + 27);
  // Departures, the flights you can take blinking.
  ctx.fillStyle = '#1E1E22';
  ctx.fillRect(left + 30, top + 54, 150, 70);
  ctx.font = '700 10px ui-sans-serif, system-ui, sans-serif';
  ctx.fillStyle = '#F2B33A';
  ctx.fillText('DEPARTURES', left + 105, top + 70);
  ctx.fillStyle = Math.sin(t * 3) > -0.3 ? '#7FE08A' : '#1E1E22';
  ctx.fillText('ITALY   GATE 1', left + 105, top + 88);
  ctx.fillStyle = Math.sin(t * 3 + 1.5) > -0.3 ? '#7FE08A' : '#1E1E22';
  ctx.fillText('FRANCE  GATE 2', left + 105, top + 104);
  ctx.fillStyle = Math.sin(t * 3 + 3) > -0.3 ? '#7FE08A' : '#1E1E22';
  ctx.fillText('SPAIN   GATE 3', left + 105, top + 118);
  gate(ctx, AIRPORT.gateX, 'GATE 1 → ITALY');
  gate(ctx, AIRPORT.gate2X, 'GATE 2 → FRANCE');
  gate(ctx, AIRPORT.gate3X, 'GATE 3 → SPAIN');
  ctx.textAlign = 'left';
}

function gate(ctx, x, words) {
  const g = AIRPORT.groundY;
  ctx.fillStyle = '#3E3A36';
  ctx.fillRect(x - 40, g - 90, 80, 90);
  ctx.fillStyle = '#F2D04A';
  ctx.fillRect(x - 60, g - 118, 120, 22);
  ctx.fillStyle = '#2B2B2E';
  ctx.font = '800 12px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(words, x, g - 102);
}

// The money shop: a little kiosk with a board of pounds and euros.
function moneyShop(ctx, x, g) {
  ctx.fillStyle = '#2F5D50';
  ctx.fillRect(x - 60, g - 150, 120, 150);
  ctx.fillStyle = '#F2C94C';
  ctx.fillRect(x - 64, g - 168, 128, 26);
  ctx.fillStyle = '#2B2620';
  ctx.font = '800 14px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('💱 MONEY', x, g - 150);
  ctx.fillStyle = '#E2EEF4';
  ctx.fillRect(x - 46, g - 130, 92, 56);
  ctx.fillStyle = '#2B2620';
  ctx.font = '700 13px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('£1 = €1.20', x, g - 106);
  ctx.font = '600 11px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText('No fee!', x, g - 86);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8C6A4A';
  ctx.fillRect(x - 54, g - 64, 108, 10);
}
