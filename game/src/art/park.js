// The park where home is: a playground with swings, a slide and a roundabout, and the
// caravan on its own in the middle (D89). Same cold, bright look as the street.

import { drawCharacter } from './character.js';
import { lookFromSeed } from './looks.js';

export const PARK = {
  groundY: 452,
  width: 1900,
  gateX: 140,       // back to the shops
  caravanX: 980,    // the caravan door
};

// `parked` draws your car beside the caravan, behind the children running past it.
export function drawPark(ctx, view, t, parked = null) {
  const cam = view.camera;
  const sky = ctx.createLinearGradient(0, 0, 0, PARK.groundY);
  sky.addColorStop(0, '#9FC4DE');
  sky.addColorStop(1, '#DCEAF0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, view.width, PARK.groundY);

  // Far hills, slower than the ground so the park has depth.
  ctx.fillStyle = '#C8DCCB';
  ctx.beginPath();
  ctx.moveTo(0, PARK.groundY - 90);
  for (let x = 0; x <= view.width + 40; x += 40) {
    ctx.lineTo(x, PARK.groundY - 90 - Math.sin((x + cam * 0.3) / 140) * 30);
  }
  ctx.lineTo(view.width, PARK.groundY); ctx.lineTo(0, PARK.groundY); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#EEF4EE';
  ctx.fillRect(0, PARK.groundY, view.width, view.height - PARK.groundY);
  ctx.fillStyle = '#B9D3A8';
  ctx.fillRect(0, PARK.groundY + 30, view.width, 10);

  ctx.save();
  ctx.translate(-cam, 0);
  gate(ctx, PARK.gateX);
  for (const x of [380, 1480, 1760]) tree(ctx, x);
  swings(ctx, 520, t);
  slide(ctx, 1260);
  roundabout(ctx, 1600, t);
  caravan(ctx, PARK.caravanX);
  parked?.(PARK.caravanX - 250, PARK.groundY);
  // Children playing: one on each swing is drawn by swings(); these run about.
  for (const [i, home] of [[11, 700], [23, 1380], [37, 1680]].entries()) {
    const x = home[1] + Math.sin(t * 0.7 + i * 2) * 60;
    drawCharacter(ctx, lookFromSeed(home[0]), {
      x, y: PARK.groundY + 6, height: 130, facing: Math.cos(t * 0.7 + i * 2) > 0 ? 1 : -1,
      pose: { phase: t * 7, walk: 1, breath: t },
    });
  }
  ctx.restore();
}

function gate(ctx, x) {
  const g = PARK.groundY;
  ctx.strokeStyle = '#2B2B2E';
  ctx.lineWidth = 3;
  for (let rx = x - 140; rx < x + 60; rx += 12) {
    if (rx > x - 30 && rx < x + 30) continue;
    ctx.beginPath(); ctx.moveTo(rx, g); ctx.lineTo(rx, g - 56); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x - 140, g - 48); ctx.lineTo(x + 60, g - 48); ctx.stroke();
  ctx.fillStyle = '#2F6B2F';
  ctx.fillRect(x - 50, g - 100, 100, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 12px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('← SHOPS', x, g - 83);
  ctx.textAlign = 'left';
}

function tree(ctx, x) {
  const g = PARK.groundY;
  ctx.fillStyle = '#6B4A33';
  ctx.fillRect(x - 7, g - 120, 14, 120);
  ctx.fillStyle = '#3F7A3A';
  ctx.beginPath(); ctx.arc(x, g - 150, 56, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(x, g - 178, 38, Math.PI, 0); ctx.fill();
}

// Two swings going back and forth, with a child on one.
function swings(ctx, x, t) {
  const g = PARK.groundY;
  ctx.strokeStyle = '#C0392B';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 90, g); ctx.lineTo(x - 70, g - 170); ctx.lineTo(x + 70, g - 170); ctx.lineTo(x + 90, g);
  ctx.stroke();
  [-35, 35].forEach((sx, i) => {
    const a = Math.sin(t * 1.8 + i * 1.4) * 0.45;
    const top = { x: x + sx, y: g - 168 };
    const seat = { x: top.x + Math.sin(a) * 110, y: top.y + Math.cos(a) * 110 };
    ctx.strokeStyle = '#5E6A74'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(seat.x, seat.y); ctx.stroke();
    if (i === 0) {
      drawCharacter(ctx, lookFromSeed(5), { x: seat.x, y: seat.y + 46, height: 110, facing: 1, pose: { breath: t } });
    }
    ctx.fillStyle = '#2B2B2E';
    ctx.fillRect(seat.x - 14, seat.y - 3, 28, 6);
  });
}

function slide(ctx, x) {
  const g = PARK.groundY;
  ctx.strokeStyle = '#5E6A74'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - 60, g); ctx.lineTo(x - 60, g - 130); ctx.stroke();
  for (let y = g - 20; y > g - 130; y -= 22) {
    ctx.beginPath(); ctx.moveTo(x - 72, y); ctx.lineTo(x - 48, y); ctx.stroke();
  }
  ctx.fillStyle = '#E8A33A';
  ctx.beginPath();
  ctx.moveTo(x - 60, g - 132); ctx.lineTo(x - 48, g - 132);
  ctx.quadraticCurveTo(x + 10, g - 70, x + 70, g - 8); ctx.lineTo(x + 70, g);
  ctx.quadraticCurveTo(x - 2, g - 60, x - 60, g - 120);
  ctx.closePath(); ctx.fill();
}

function roundabout(ctx, x, t) {
  const g = PARK.groundY;
  ctx.fillStyle = '#3A72B8';
  ctx.beginPath(); ctx.ellipse(x, g - 14, 70, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#F2D04A'; ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    const a = t * 1.2 + (i * Math.PI) / 2;
    const px = x + Math.cos(a) * 56;
    ctx.beginPath(); ctx.moveTo(px, g - 16); ctx.lineTo(px, g - 52); ctx.stroke();
  }
}

// Home: a cream caravan with a stripe, net curtains, a door with steps, and wheels.
function caravan(ctx, doorX) {
  const g = PARK.groundY;
  const x = doorX - 160;
  const w = 300, h = 150, top = g - 30 - h;
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(doorX - 10, g + 2, 170, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F4EEDC';
  ctx.beginPath();
  ctx.moveTo(x + 20, top); ctx.lineTo(x + w - 30, top);
  ctx.quadraticCurveTo(x + w, top, x + w, top + 40); ctx.lineTo(x + w, top + h);
  ctx.lineTo(x, top + h); ctx.lineTo(x, top + 30); ctx.quadraticCurveTo(x, top, x + 20, top);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x + 10, top - 6, w - 30, 8);
  ctx.fillStyle = '#D4537E';
  ctx.fillRect(x, top + 92, w, 12);
  for (const wx of [x + 24, x + 210]) {
    ctx.fillStyle = '#BFD8EA'; ctx.fillRect(wx, top + 26, 64, 46);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(wx, top + 26, 64, 14);
    ctx.fillStyle = '#FFE9B8'; ctx.fillRect(wx + 6, top + 44, 52, 24);
  }
  ctx.fillStyle = '#8C6A4A';
  ctx.fillRect(doorX - 22, top + 30, 44, h - 30);
  ctx.fillStyle = '#BFD8EA';
  ctx.fillRect(doorX - 14, top + 40, 28, 30);
  ctx.fillStyle = '#D9B468';
  ctx.beginPath(); ctx.arc(doorX + 14, top + 100, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9A9AA2';
  ctx.fillRect(doorX - 26, g - 30, 52, 8);
  ctx.fillRect(doorX - 20, g - 16, 40, 8);
  ctx.fillStyle = '#2B2B2E';
  ctx.beginPath(); ctx.arc(x + 80, g - 20, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9A9AA2';
  ctx.beginPath(); ctx.arc(x + 80, g - 20, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x + 10, top - 12, w - 40, 6);
}
