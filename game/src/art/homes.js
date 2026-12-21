// The mobile homes (D133), outside and in the homes app: a long cream home on a low skirt,
// with windows, a door and steps. Until you buy it a FOR SALE board stands in front, so the
// next home is a goal you walk past every day.

const INK = '#2B2620';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// `cx` is the door; the home is 300 wide at scale 1 and stands on `ground`.
export function mobileHome(ctx, cx, ground, { scale = 1, trim = '#4A8FD9', forSale = false, lit = false } = {}) {
  ctx.save();
  ctx.translate(cx, ground);
  ctx.scale(scale, scale);
  const w = 300, h = 120, x = -w / 2 - 40, top = -h - 18;
  // The skirt hides the wheels; the body sits on it.
  ctx.fillStyle = '#8C8A84';
  ctx.fillRect(x + 10, -18, w - 20, 18);
  ctx.fillStyle = '#F4EEDC';
  roundRect(ctx, x, top, w, h, 14); ctx.fill();
  ctx.fillStyle = trim;
  ctx.fillRect(x, top + h - 22, w, 10);
  ctx.fillStyle = '#D8D2C0';
  roundRect(ctx, x - 6, top - 10, w + 12, 16, 6); ctx.fill();
  // Windows either side of the door, glowing at night.
  for (const wx of [x + 22, x + 78, x + 214]) {
    ctx.fillStyle = lit ? '#FFE6A8' : '#BFD8EA';
    roundRect(ctx, wx, top + 22, 46, 40, 6); ctx.fill();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(wx + 23, top + 22); ctx.lineTo(wx + 23, top + 62); ctx.stroke();
  }
  ctx.fillStyle = '#8C6A4A';
  roundRect(ctx, -22, top + 18, 44, h - 18, 4); ctx.fill();
  ctx.fillStyle = '#D9B468';
  ctx.beginPath(); ctx.arc(12, top + 70, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#A9A397';
  ctx.fillRect(-30, -10, 60, 10);
  ctx.fillRect(-24, -18, 48, 8);
  if (forSale) {
    ctx.fillStyle = '#6B4A33';
    ctx.fillRect(108, -96, 6, 96);
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, 66, -150, 92, 58, 6); ctx.fill();
    ctx.strokeStyle = '#C0392B'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#C0392B';
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FOR SALE', 112, -126);
    ctx.fillStyle = INK;
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillText('Estate agent', 112, -106);
  }
  ctx.restore();
}

// The making table (D133): a little table with paper, a pot of pens and a stamp.
export function makingTable(ctx, x, floor) {
  ctx.fillStyle = '#B07A4A';
  ctx.fillRect(x - 48, floor - 84, 96, 12);
  ctx.fillRect(x - 44, floor - 72, 8, 72);
  ctx.fillRect(x + 36, floor - 72, 8, 72);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x - 40, floor - 92, 46, 8);
  ctx.fillStyle = '#D9534F';
  ctx.fillRect(x - 30, floor - 106, 18, 22);
  ctx.strokeStyle = '#FFFFFF'; ctx.setLineDash([3, 3]); ctx.lineWidth = 2;
  ctx.strokeRect(x - 30, floor - 106, 18, 22);
  ctx.setLineDash([]);
  ctx.fillStyle = '#5A7FA8';
  ctx.fillRect(x + 14, floor - 110, 18, 26);
  for (const [px, c] of [[18, '#F2C94C'], [23, '#5CB85C'], [28, '#9B6BC9']]) {
    ctx.strokeStyle = c; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + px, floor - 108); ctx.lineTo(x + px - 2, floor - 124); ctx.stroke();
  }
}
