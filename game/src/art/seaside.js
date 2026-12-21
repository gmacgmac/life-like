// The seaside (D124): the promenade you walk along, the sand and the sea behind it, the pier
// out over the water, the ice cream van, and the little station at the end. Same bright,
// cold look as the street and the park.

import { drawCharacter } from './character.js';
import { lookFromSeed } from './looks.js';
import { hotelFront } from './hotel.js';
import { station, footpath } from './street.js';
import { seaJetty, boatSign } from './river.js';
import { mobileHome } from './homes.js';
import { HOMES } from '../engine/homes.js';

export const SEASIDE = {
  groundY: 452,
  width: 2300,
  stationX: 200,    // the station door: the train back to the High Street
  vanX: 980,        // the ice cream van's hatch
  homeX: HOMES['mobile-sea'].x,   // the mobile home by the sea (D133)
  riverX: 1290,     // the jetty for the river boat to the High Street (D132)
  pierX: 1420,      // where the pier leaves the promenade
  hotelX: 1720,     // the Seaview Hotel (D130)
  footpathX: 2200,  // the long walk home (D125)
};

const STATION = { width: 240, height: 230, colour: '#E4D6BE', signColour: '#2C5A8C', board: ['HIGH ST', 'TRAINS'] };

export function drawSeaside(ctx, view, t, { vanOpen = true, home = {} } = {}) {
  const cam = view.camera, g = SEASIDE.groundY;
  const sky = ctx.createLinearGradient(0, 0, 0, 260);
  sky.addColorStop(0, '#8FC1E6');
  sky.addColorStop(1, '#DDEEF6');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, view.width, 260);
  // The sea, with waves rolling slowly in, moving a little slower than you for depth.
  ctx.fillStyle = '#3F86B8';
  ctx.fillRect(0, 250, view.width, 120);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 26; i++) {
    const wx = ((i * 83 - cam * 0.5 + Math.sin(t * 0.8 + i) * 10) % (view.width + 60) + view.width + 60) % (view.width + 60) - 30;
    ctx.fillRect(wx, 262 + (i % 5) * 20, 26, 2);
  }
  ctx.fillStyle = '#E8F3F8';
  ctx.beginPath(); ctx.moveTo(0, 370);
  for (let x = 0; x <= view.width; x += 20) ctx.lineTo(x, 368 + Math.sin(x / 30 + t * 1.6) * 3);
  ctx.lineTo(view.width, 376); ctx.lineTo(0, 376); ctx.closePath(); ctx.fill();
  // The sand.
  ctx.fillStyle = '#EAD7AE';
  ctx.fillRect(0, 372, view.width, g - 372);

  ctx.save();
  ctx.translate(-cam, 0);
  pier(ctx, SEASIDE.pierX, t);
  seaJetty(ctx, SEASIDE.riverX, g, t);
  for (const x of [560, 1180, 1960]) umbrella(ctx, x, x % 3 ? '#D64545' : '#2C7AB8');
  sandcastle(ctx, 760);
  sandcastle(ctx, 2020);
  ctx.restore();

  // The promenade: paving and a railing along the sand.
  ctx.fillStyle = '#D9D2C4';
  ctx.fillRect(0, g, view.width, view.height - g);
  ctx.strokeStyle = 'rgba(0,0,0,0.08)';
  for (let x = -((cam) % 60); x < view.width; x += 60) { ctx.beginPath(); ctx.moveTo(x, g); ctx.lineTo(x, view.height); ctx.stroke(); }
  ctx.save();
  ctx.translate(-cam, 0);
  ctx.strokeStyle = '#5A8CA8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, g - 30); ctx.lineTo(SEASIDE.width, g - 30); ctx.stroke();
  for (let x = 0; x < SEASIDE.width; x += 50) {
    if (Math.abs(x - SEASIDE.pierX - 40) < 60 || Math.abs(x - SEASIDE.riverX) < 36) continue;
    ctx.beginPath(); ctx.moveTo(x, g - 30); ctx.lineTo(x, g); ctx.stroke();
  }
  station(ctx, { ...STATION, x: SEASIDE.stationX - STATION.width / 2 }, SEASIDE.stationX - STATION.width / 2, t, g);
  mobileHome(ctx, SEASIDE.homeX, g, { trim: '#2C7AB8', ...home });
  van(ctx, SEASIDE.vanX, t, vanOpen);
  boatSign(ctx, SEASIDE.riverX - 50, g, '⛵ BOAT TO THE HIGH ST £2');
  hotelFront(ctx, SEASIDE.hotelX, g, 'Seaview Hotel', '#2C7AB8', '#FBF8F2');
  footpath(ctx, SEASIDE.footpathX, g);
  // People out for the day, strolling along.
  for (const [i, [seed, home]] of [[5, 620], [17, 1240], [29, 1700], [41, 2050]].entries()) {
    const x = home + Math.sin(t * 0.25 + i * 2) * 140;
    drawCharacter(ctx, lookFromSeed(seed), {
      x, y: g + 10, height: 180, facing: Math.cos(t * 0.25 + i * 2) > 0 ? 1 : -1,
      pose: { phase: t * 6, walk: 0.8, breath: t },
    });
  }
  ctx.restore();
  gulls(ctx, view, t);
}

// The pier: a long deck on legs out over the water, with a little round hut at the end.
function pier(ctx, x, t) {
  const deck = 300, len = 760;
  ctx.fillStyle = '#6E5236';
  for (let lx = x + 20; lx < x + len; lx += 46) ctx.fillRect(lx, deck, 6, 380 - deck);
  ctx.fillStyle = '#A07A52';
  ctx.fillRect(x, deck - 8, len, 10);
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, deck - 22); ctx.lineTo(x + len, deck - 22); ctx.stroke();
  for (let lx = x; lx <= x + len; lx += 30) { ctx.beginPath(); ctx.moveTo(lx, deck - 22); ctx.lineTo(lx, deck - 8); ctx.stroke(); }
  // The pavilion at the end, with flags that flutter.
  const px = x + len - 120;
  ctx.fillStyle = '#F4EEE2';
  ctx.fillRect(px, deck - 70, 110, 62);
  ctx.fillStyle = '#2C7AB8';
  ctx.beginPath(); ctx.moveTo(px - 8, deck - 70); ctx.lineTo(px + 55, deck - 108); ctx.lineTo(px + 118, deck - 70); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFE6A8';
  for (const wx of [px + 12, px + 44, px + 76]) ctx.fillRect(wx, deck - 56, 20, 22);
  ctx.fillStyle = '#D64545';
  ctx.beginPath(); ctx.moveTo(px + 55, deck - 108); ctx.lineTo(px + 55, deck - 130);
  ctx.lineTo(px + 75 + Math.sin(t * 4) * 3, deck - 124); ctx.lineTo(px + 55, deck - 118); ctx.closePath(); ctx.fill();
  // The way on from the promenade: a boardwalk across the sand, under an arch saying PIER.
  const g = SEASIDE.groundY - 30;
  ctx.fillStyle = '#B88E62';
  ctx.beginPath(); ctx.moveTo(x + 14, deck); ctx.lineTo(x + 66, deck); ctx.lineTo(x + 84, g); ctx.lineTo(x - 4, g); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(80, 56, 32, 0.35)'; ctx.lineWidth = 1;
  for (let i = 1; i < 8; i++) {
    const py = deck + ((g - deck) * i) / 8, spread = (i / 8) * 18;
    ctx.beginPath(); ctx.moveTo(x + 14 - spread, py); ctx.lineTo(x + 66 + spread, py); ctx.stroke();
  }
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 10, g); ctx.lineTo(x - 10, g - 66); ctx.arc(x + 40, g - 66, 50, Math.PI, 0); ctx.lineTo(x + 90, g); ctx.stroke();
  ctx.fillStyle = '#2C7AB8';
  ctx.fillRect(x + 8, g - 128, 64, 20);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 12px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PIER', x + 40, g - 113);
  ctx.textAlign = 'left';
}

// The ice cream van: white and pink, a big cone on the roof, the hatch open in the day.
function van(ctx, x, t, open) {
  const g = SEASIDE.groundY, left = x - 110, w = 220, top = g - 118;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(left, top, w, 100);
  ctx.fillStyle = '#F2A6C0';
  ctx.fillRect(left, top + 70, w, 14);
  ctx.fillStyle = '#BFD8EA';
  ctx.fillRect(left + 8, top + 16, 34, 40);
  // The hatch you buy from.
  ctx.fillStyle = open ? '#3E3A36' : '#E6E1D8';
  ctx.fillRect(x - 30, top + 18, 90, 46);
  if (open) {
    ctx.fillStyle = '#F2A6C0';
    ctx.fillRect(x - 36, top + 10, 102, 10);
    ctx.fillStyle = '#E7B793';
    ctx.beginPath(); ctx.arc(x + 15, top + 46, 10, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#D64545';
  ctx.font = '800 11px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(open ? 'ICE CREAM £1.50' : 'CLOSED', x + 15, top + 82 + 12);
  ctx.textAlign = 'left';
  // The cone on the roof, its scoop wobbling a little.
  ctx.fillStyle = '#E0B060';
  ctx.beginPath(); ctx.moveTo(x - 12, top - 26); ctx.lineTo(x + 12, top - 26); ctx.lineTo(x, top); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#F7C6D6';
  ctx.beginPath(); ctx.arc(x + Math.sin(t * 2) * 1.5, top - 32, 14, 0, Math.PI * 2); ctx.fill();
  for (const wx of [left + 44, left + w - 44]) {
    ctx.fillStyle = '#2B2B2E';
    ctx.beginPath(); ctx.arc(wx, g - 14, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9A9AA2';
    ctx.beginPath(); ctx.arc(wx, g - 14, 6, 0, Math.PI * 2); ctx.fill();
  }
}

function umbrella(ctx, x, colour) {
  ctx.strokeStyle = '#5A4A3A'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, 420); ctx.lineTo(x + 6, 350); ctx.stroke();
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.moveTo(x - 40, 362); ctx.quadraticCurveTo(x + 6, 316, x + 52, 362); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.moveTo(x - 10, 352); ctx.quadraticCurveTo(x + 6, 326, x + 22, 352); ctx.closePath(); ctx.fill();
}

function sandcastle(ctx, x) {
  ctx.fillStyle = '#D9BE86';
  ctx.fillRect(x - 24, 404, 48, 22);
  ctx.fillRect(x - 30, 392, 14, 34);
  ctx.fillRect(x + 16, 392, 14, 34);
  ctx.fillRect(x - 8, 384, 16, 20);
  ctx.fillStyle = '#D64545';
  ctx.beginPath(); ctx.moveTo(x, 384); ctx.lineTo(x, 368); ctx.lineTo(x + 10, 372); ctx.lineTo(x, 376); ctx.fill();
}

// Seagulls gliding about, drawn as the classic flattened "m".
function gulls(ctx, view, t) {
  ctx.strokeStyle = '#4A4A52'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const x = ((i * 260 + t * 30) % (view.width + 100)) - 50;
    const y = 90 + i * 34 + Math.sin(t * 1.3 + i) * 10;
    const flap = Math.sin(t * 5 + i) * 4;
    ctx.beginPath(); ctx.moveTo(x - 12, y + flap); ctx.quadraticCurveTo(x - 6, y - 6, x, y);
    ctx.quadraticCurveTo(x + 6, y - 6, x + 12, y + flap); ctx.stroke();
  }
}
