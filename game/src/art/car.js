// Your own car from the side (D141): at the petrol station, and parked outside your home. The
// electric one (D143) is blue with a bolt on its door, so you can tell it at a glance.

import { roundRect } from '../ui/office.js';

export function sideCar(ctx, x, ground, electric = false) {
  ctx.fillStyle = electric ? '#2C7AB8' : '#D23A32';
  roundRect(ctx, x - 70, ground - 52, 140, 34, 10); ctx.fill();
  roundRect(ctx, x - 40, ground - 80, 80, 32, 12); ctx.fill();
  ctx.fillStyle = '#9FD0EA';
  roundRect(ctx, x - 32, ground - 74, 30, 22, 5); ctx.fill();
  roundRect(ctx, x + 2, ground - 74, 30, 22, 5); ctx.fill();
  ctx.fillStyle = '#26272B';
  for (const wx of [x - 42, x + 42]) { ctx.beginPath(); ctx.arc(wx, ground - 16, 15, 0, Math.PI * 2); ctx.fill(); }
  if (electric) bolt(ctx, x, ground - 34, 1, '#FFE066');
}

export function bolt(ctx, x, y, scale, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  [[3, -13], [-8, 2], [-1, 2], [-3, 13], [8, -3], [1, -3]].forEach(([px, py], i) => (i ? ctx.lineTo(x + px * scale, y + py * scale) : ctx.moveTo(x + px * scale, y + py * scale)));
  ctx.closePath(); ctx.fill();
}

// Your car outside your home. An electric one has its charger beside it, on the side of the
// home (`side`: 1 to the car's right, -1 to its left); its light glows while charging.
export function parkedCar(ctx, x, ground, { electric, plugged, level }, side, t) {
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(x, ground + 1, 78, 8, 0, 0, Math.PI * 2); ctx.fill();
  sideCar(ctx, x, ground, electric);
  if (!electric) return;
  const px = x + side * 86;
  ctx.fillStyle = '#E3E3E6';
  roundRect(ctx, px - 9, ground - 76, 18, 76, 5); ctx.fill();
  ctx.fillStyle = !plugged ? '#8C8A84' : level >= 1 ? '#3FBF5A' : `rgba(63,191,90,${0.55 + 0.45 * Math.sin(t * 4)})`;
  roundRect(ctx, px - 6, ground - 71, 12, 14, 3); ctx.fill();
  if (!plugged) return;
  ctx.strokeStyle = '#26272B'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(px, ground - 50);
  ctx.quadraticCurveTo(x + side * 80, ground - 6, x + side * 62, ground - 38);
  ctx.stroke();
}
