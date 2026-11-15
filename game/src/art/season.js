// Seasonal dressing. The shop reads as plain because a real one never is: at Christmas it
// is covered in things. Nothing here affects play; it is all paint.

import { LAYOUT } from '../engine/world.js';

const XMAS = {
  garland: '#2F6B46', garlandDark: '#235236',
  gold: '#D4A32A', red: '#B5192F', silver: '#C8CCD2',
  snow: '#FFFFFF', trunk: '#6B4A33',
};

const BAUBLE = [XMAS.red, XMAS.gold, XMAS.silver, '#2F6B46'];

export function drawSeasonBackdrop(ctx, world, view, t = 0) {
  if (world.shop.season !== 'christmas') return;
  snowOnWall(ctx, view);
  swags(ctx, view);
  banners(ctx, world, view);
  door(ctx, 48 - view.camera, LAYOUT.floorY);
  santa(ctx, 132 - view.camera, LAYOUT.floorY, t);
  tree(ctx, 248 - view.camera, LAYOUT.floorY);
}

export function drawSeasonOverlay(ctx, world, view, t = 0) {
  if (world.shop.season !== 'christmas') return;
  groundSnow(ctx, view);
  fallingSnow(ctx, view, t);
  for (const bay of world.bays) {
    const x = bay.x - view.camera;
    if (x + bay.width < -40 || x > view.width + 40) continue;
    tinsel(ctx, x, LAYOUT.shelfTop - 8, bay.width);
  }
  wreath(ctx, world.tillX - view.camera - 120, LAYOUT.shelfTop - 70);
  banner(ctx, world.tillX - view.camera, LAYOUT.shelfTop - 74);
}

// Paper snowflakes stuck on the back wall, in a fixed pattern so they do not shimmer as
// the camera moves.
function snowOnWall(ctx, view) {
  ctx.save();
  ctx.strokeStyle = '#B9CFE0';
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  const step = 150;
  const first = Math.floor(view.camera / step) * step;
  for (let wx = first; wx < first + view.width + step; wx += step) {
    const x = wx - view.camera + 40;
    const y = 54 + ((wx / step) % 3) * 22;
    const r = 7 + ((wx / step) % 2) * 3;
    for (let i = 0; i < 3; i++) {
      const a = (Math.PI / 3) * i;
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function swags(ctx, view) {
  const span = 240;
  const first = Math.floor(view.camera / span) * span;
  for (let wx = first; wx < first + view.width + span; wx += span) {
    const x = wx - view.camera;
    ctx.strokeStyle = XMAS.garland;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, 16);
    ctx.quadraticCurveTo(x + span / 2, 70, x + span, 16);
    ctx.stroke();
    ctx.strokeStyle = XMAS.gold;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, 20);
    ctx.quadraticCurveTo(x + span / 2, 74, x + span, 20);
    ctx.stroke();
    ctx.fillStyle = BAUBLE[(wx / span) % BAUBLE.length];
    ctx.beginPath();
    ctx.arc(x + span / 2, 58, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function tinsel(ctx, x, y, w) {
  ctx.save();
  ctx.strokeStyle = XMAS.garlandDark;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const dips = Math.max(2, Math.round(w / 90));
  ctx.moveTo(x, y);
  for (let i = 0; i < dips; i++) {
    const seg = w / dips;
    ctx.quadraticCurveTo(x + seg * i + seg / 2, y + 16, x + seg * (i + 1), y);
  }
  ctx.stroke();
  ctx.fillStyle = XMAS.gold;
  for (let i = 0; i < dips; i++) {
    const seg = w / dips;
    ctx.beginPath();
    ctx.arc(x + seg * i + seg / 2, y + 12, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function tree(ctx, x, floorY) {
  if (x < -160 || x > 1120) return;
  ctx.save();

  ctx.fillStyle = 'rgba(48, 42, 34, 0.22)';
  ctx.beginPath();
  ctx.ellipse(x, floorY + 2, 62, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  presents(ctx, x, floorY);

  ctx.fillStyle = XMAS.trunk;
  ctx.fillRect(x - 8, floorY - 40, 16, 40);

  // Four tiers, each with a snow-covered edge, widest at the bottom.
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const w = 78 - i * 16;
    const top = floorY - 62 - i * 48;
    const base = top + 62;
    ctx.fillStyle = i % 2 ? XMAS.garland : XMAS.garlandDark;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x + w, base);
    ctx.lineTo(x - w, base);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = XMAS.snow;
    ctx.beginPath();
    ctx.moveTo(x - w, base);
    ctx.quadraticCurveTo(x - w * 0.4, base - 9, x, base - 3);
    ctx.quadraticCurveTo(x + w * 0.4, base - 9, x + w, base);
    ctx.quadraticCurveTo(x, base + 7, x - w, base);
    ctx.fill();
  }

  // A garland winding down the tree, then the baubles over the top of it.
  ctx.strokeStyle = XMAS.gold;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const k = i / 40;
    const y = floorY - 206 + k * 180;
    const spread = 14 + k * 58;
    const px = x + Math.sin(k * Math.PI * 5) * spread;
    ctx[i ? 'lineTo' : 'moveTo'](px, y);
  }
  ctx.stroke();

  const spots = [
    [-30, -74], [26, -84], [-48, -58], [48, -62], [0, -96],
    [-20, -124], [24, -130], [-36, -112], [8, -156], [-16, -172], [20, -176],
  ];
  spots.forEach(([dx, dy], i) => {
    ctx.fillStyle = BAUBLE[i % BAUBLE.length];
    ctx.beginPath();
    ctx.arc(x + dx, floorY + dy, 5.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.arc(x + dx - 1.8, floorY + dy - 1.8, 1.6, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = XMAS.gold;
  star(ctx, x, floorY - 62 - 3 * 48 - 8, 13);
  ctx.restore();
}

function presents(ctx, x, floorY) {
  const boxes = [
    [-54, 26, 20, XMAS.red], [-28, 18, 14, XMAS.gold],
    [34, 30, 22, '#3E6FA8'], [58, 20, 15, XMAS.red],
  ];
  for (const [dx, w, h, colour] of boxes) {
    ctx.fillStyle = colour;
    ctx.fillRect(x + dx, floorY - h, w, h);
    ctx.fillStyle = XMAS.gold;
    ctx.fillRect(x + dx + w / 2 - 2, floorY - h, 4, h);
    ctx.fillRect(x + dx, floorY - h + h / 2 - 2, w, 4);
  }
}

// An inflatable Santa by the door, swaying the way they do.
function santa(ctx, x, floorY, t) {
  if (x < -140 || x > 1100) return;
  const sway = Math.sin(t * 1.1) * 0.05;
  ctx.save();
  ctx.fillStyle = 'rgba(48, 42, 34, 0.2)';
  ctx.beginPath();
  ctx.ellipse(x, floorY + 2, 36, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(x, floorY);
  ctx.rotate(sway);

  ctx.fillStyle = '#E8E4DC';
  ctx.beginPath(); ctx.ellipse(0, -10, 34, 10, 0, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = XMAS.red;
  ctx.beginPath(); ctx.ellipse(0, -52, 32, 42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F4F1EA';
  ctx.fillRect(-32, -58, 64, 11);
  ctx.fillStyle = '#2B2B2E';
  ctx.fillRect(-13, -60, 26, 15);
  ctx.fillStyle = XMAS.gold;
  ctx.fillRect(-6, -57, 12, 9);

  ctx.fillStyle = '#F2D3BE';
  ctx.beginPath(); ctx.arc(0, -104, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F4F1EA';
  ctx.beginPath(); ctx.arc(0, -94, 17, 0, Math.PI); ctx.fill();
  ctx.beginPath(); ctx.arc(-8, -110, 3.2, 0, Math.PI * 2); ctx.arc(8, -110, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = '#2B2B2E'; ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(-9, -111, 1.1, 0, Math.PI * 2); ctx.arc(7, -111, 1.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#E09A86';
  ctx.beginPath(); ctx.arc(0, -103, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(224, 138, 118, 0.45)';
  ctx.beginPath(); ctx.arc(-15, -102, 5, 0, Math.PI * 2); ctx.arc(15, -102, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#A8564A';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -96, 6.5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  ctx.fillStyle = XMAS.red;
  ctx.beginPath();
  ctx.moveTo(-20, -116); ctx.quadraticCurveTo(0, -150, 26, -136);
  ctx.quadraticCurveTo(10, -120, -20, -116);
  ctx.fill();
  ctx.fillStyle = '#F4F1EA';
  ctx.beginPath(); ctx.arc(28, -137, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-22, -120, 44, 8);

  // The waving arm, out of phase with the body so it looks floppy.
  ctx.save();
  ctx.translate(30, -70);
  ctx.rotate(Math.sin(t * 2.4) * 0.3 - 0.5);
  ctx.fillStyle = XMAS.red;
  ctx.fillRect(0, -9, 36, 18);
  ctx.fillStyle = '#F4F1EA';
  ctx.beginPath(); ctx.arc(38, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();
}

// The way in: daylight, and the cold outside.
function door(ctx, x, floorY) {
  if (x < -200 || x > 1140) return;
  const top = floorY - 210;
  ctx.save();
  ctx.fillStyle = '#9FB6C4';
  ctx.fillRect(x - 60, top, 120, 210);
  ctx.fillStyle = '#CFE0E8';
  ctx.fillRect(x - 54, top + 6, 48, 198);
  ctx.fillRect(x + 6, top + 6, 48, 198);
  ctx.fillStyle = '#8FA6B4';
  ctx.fillRect(x - 3, top, 6, 210);
  ctx.fillStyle = '#6E8494';
  ctx.fillRect(x - 64, top - 10, 128, 12);
  ctx.fillStyle = XMAS.snow;
  ctx.fillRect(x - 64, top - 14, 128, 5);
  ctx.restore();
}

function star(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 ? r * 0.45 : r;
    ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
}

// MERRY CHRISTMAS strung along the wall between the bays.
function banners(ctx, world, view) {
  for (let i = 0; i < world.bays.length - 1; i++) {
    const a = world.bays[i];
    const b = world.bays[i + 1];
    const cx = (a.x + a.width + b.x) / 2 - view.camera;
    if (cx < -140 || cx > view.width + 140) continue;
    const w = 150, h = 34, y = LAYOUT.shelfTop - 120;
    ctx.save();
    ctx.fillStyle = XMAS.red;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, y);
    ctx.lineTo(cx + w / 2, y);
    ctx.lineTo(cx + w / 2, y + h);
    ctx.lineTo(cx, y + h + 9);
    ctx.lineTo(cx - w / 2, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = XMAS.gold;
    ctx.fillRect(cx - w / 2, y, w, 4);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '500 12px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MERRY', cx, y + 18);
    ctx.fillText('CHRISTMAS', cx, y + 31);
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

function wreath(ctx, x, y) {
  if (x < -80 || x > 1040) return;
  ctx.save();
  ctx.strokeStyle = XMAS.garland;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = XMAS.red;
  ctx.beginPath();
  ctx.arc(x - 7, y + 18, 4, 0, Math.PI * 2);
  ctx.arc(x + 7, y + 18, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function banner(ctx, x, y) {
  if (x < -200 || x > 1160) return;
  const w = 196, h = 30;
  ctx.save();
  ctx.fillStyle = XMAS.red;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y - h / 2);
  ctx.lineTo(x + w / 2, y - h / 2);
  ctx.lineTo(x + w / 2, y + h / 2);
  ctx.lineTo(x, y + h / 2 + 8);
  ctx.lineTo(x - w / 2, y + h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '500 13px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MERRY CHRISTMAS', x, y + 5);
  ctx.textAlign = 'left';
  ctx.restore();
}

// Fake snow banked along the bottom of the walls, the way a shop piles it in the window.
function groundSnow(ctx, view) {
  const y = LAYOUT.floorY;
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(0, y + 6);
  const step = 46;
  const first = Math.floor(view.camera / step) * step;
  for (let wx = first; wx < first + view.width + step * 2; wx += step) {
    const x = wx - view.camera;
    const hump = 5 + ((wx / step) % 3) * 4;
    ctx.quadraticCurveTo(x - step / 2, y - hump, x, y + 2);
  }
  ctx.lineTo(view.width + step, y + 16);
  ctx.lineTo(0, y + 16);
  ctx.closePath();
  ctx.fill();

  // A few drifts piled higher against the shelving uprights.
  ctx.fillStyle = '#F6F8FB';
  const drift = 180;
  const firstDrift = Math.floor(view.camera / drift) * drift;
  for (let wx = firstDrift; wx < firstDrift + view.width + drift; wx += drift) {
    const x = wx - view.camera;
    ctx.beginPath();
    ctx.ellipse(x, y + 4, 34, 11, 0, Math.PI, 0);
    ctx.fill();
  }
  ctx.restore();
}

// Indoor fake snow: slow, sparse, and drifting sideways so it never looks like static.
function fallingSnow(ctx, view, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  const count = 46;
  for (let i = 0; i < count; i++) {
    const seed = i * 97.13;
    const speed = 16 + (i % 5) * 7;
    const span = LAYOUT.floorY + 30;
    const y = ((t * speed + seed) % span);
    const driftX = Math.sin(t * 0.6 + i) * 18;
    const x = ((seed * 7.7 + driftX) % (view.width + 60)) - 30;
    const r = 1.4 + (i % 3) * 0.7;
    ctx.globalAlpha = 0.55 + (i % 4) * 0.12;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
