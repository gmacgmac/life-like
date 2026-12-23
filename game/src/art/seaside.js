// The seaside (D124), painted soft and following the seasons (D144): the promenade you walk
// along with its station, ice cream van, pier arch and hotel, and the people out for the day.
// The sea, sand and pier behind it are in coast.js, and what is on the beach in beach.js.

import { drawCharacter } from './character.js';
import { lookFromSeed } from './looks.js';
import { hotelFront, hotelWindows } from './hotel.js';
import { signBoard, CREAM, RED } from './sign.js';
import { station, footpath, lampPost } from './street.js';
import { seaJetty, boatSign } from './river.js';
import { drawSea, drawSand, drawPier, pierArch, HORIZON, lighthouseAt } from './coast.js';
import { beachHuts, beachThings, bonfireGlow, BONFIRE } from './beach.js';
import { LOOK, drawSky, drawWeather, flowerBed, halo, lampsLit, snowCap } from './scenery.js';
import { drawGroundShadow } from './effects.js';
import { SHADOW, alpha, lighter, darker, rr, dot, ball, fade, sprite, strip, scatter } from './paint.js';

export const SEASIDE = {
  groundY: 452,
  width: 2300,
  stationX: 200,    // the station door: the train back to the High Street
  vanX: 980,        // the ice cream van's hatch
  riverX: 1290,     // the jetty for the river boat to the High Street (D132)
  pierX: 1420,      // where the pier leaves the promenade
  hotelX: 1720,     // the Seaview Hotel (D130)
  footpathX: 2200,  // the long walk home (D125)
};

const STATION = { width: 240, height: 230, colour: '#E4D6BE', signColour: '#2C5A8C', board: ['HIGH ST', 'TRAINS'] };
// Lamps stand clear of the doors, the signs and where your car parks.
const LAMPS = [48, 826, 1106, 1362, 1885, 2095], HUTS = 1862, BEACH = 412;
const RAIL = '#8FB4CC';

export const seasideLamps = (view) => LAMPS.map((x) => x - view.camera);

// The windows that glow in the evening, on screen.
export function seasideWindows(view, { vanOpen }) {
  const g = SEASIDE.groundY, cam = view.camera, out = [
    { x: SEASIDE.stationX - cam - 34, y: g - 108, w: 68, h: 104, r: 34 },
    ...hotelWindows(SEASIDE.hotelX - 120 - cam, g),
  ];
  if (vanOpen) out.push({ x: SEASIDE.vanX - cam - 30, y: g - 98, w: 90, h: 44, r: 8 });
  return out;
}

export function drawSeaside(ctx, view, t, { vanOpen = true, season = 'summer', time = 12 * 60, shower = 0 } = {}) {
  const cam = view.camera, g = SEASIDE.groundY, air = { season, time, shower, t };
  drawSky(ctx, view, HORIZON + 40, air);
  drawSea(ctx, view, air);
  drawSand(ctx, view, g, air);
  drawPier(ctx, SEASIDE.pierX - cam, g, { ...air, view });
  ctx.save();
  ctx.translate(-cam, 0);
  seaJetty(ctx, SEASIDE.riverX, g, t);
  beachHuts(ctx, HUTS, BEACH + 14, season);
  beachThings(ctx, season, t, BEACH);
  ctx.restore();
  gulls(ctx, view, t);
  promenade(ctx, view, season);
  ctx.save();
  ctx.translate(-cam, 0);
  railings(ctx, season);
  station(ctx, { ...STATION, name: 'seaside', x: SEASIDE.stationX - STATION.width / 2 }, SEASIDE.stationX - STATION.width / 2, t, g, season);
  van(ctx, SEASIDE.vanX, t, vanOpen, season);
  pierArch(ctx, SEASIDE.pierX, g, season);
  boatSign(ctx, SEASIDE.riverX - 50, g, '⛵ BOAT TO THE HIGH ST £2');
  hotelFront(ctx, SEASIDE.hotelX, g, 'Seaview Hotel', '#2C7AB8', '#FBF8F2');
  if (LOOK[season].snow) snowCap(ctx, SEASIDE.hotelX - 130, g - 330, 260, 9, 12);
  for (const [x, w] of [[SEASIDE.stationX - 118, 74], [SEASIDE.stationX + 46, 72], [SEASIDE.hotelX - 116, 66], [SEASIDE.hotelX + 50, 66]]) planter(ctx, x, g, w, season);
  footpath(ctx, SEASIDE.footpathX, g);
  ctx.restore();
}

// Lights that shine after the evening has been laid over everything: the lighthouse, sweeping
// round, and the bonfire.
export function seasideGlow(ctx, view, t, { season, time }) {
  if (season === 'autumn') bonfireGlow(ctx, BONFIRE - view.camera, BEACH, t, time);
  const lit = lampsLit(time), { x, y } = lighthouseAt(view);
  if (lit <= 0 || x < -200 || x > view.width + 200) return;
  ctx.save();
  // The hotel stands in front of the lighthouse, so none of its light falls on the hotel.
  ctx.beginPath(); ctx.rect(0, 0, view.width, view.height); ctx.rect(SEASIDE.hotelX - view.camera - 129, SEASIDE.groundY - 332, 262, 332); ctx.clip('evenodd');
  ctx.globalCompositeOperation = 'screen';
  const turn = t * 0.6, reach = Math.cos(turn) * 300;
  ctx.fillStyle = fade(ctx, x, 0, x + (reach || 1), 0, `rgba(255,236,180,${0.5 * lit})`, 'rgba(255,236,180,0)');
  ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.lineTo(x + reach, y - 26); ctx.lineTo(x + reach, y + 20); ctx.lineTo(x, y + 2); ctx.closePath(); ctx.fill();
  halo(ctx, x, y, 34 + Math.max(0, Math.sin(turn)) * 34, '#FFE9AE', lit);
  ctx.restore();
}

// Out on the promenade, nearer than the buildings: the lamps, the weather and the people out
// for the day. In winter and in the dark there are fewer of them.
export function drawSeasidePeople(ctx, view, t, { season, time, shower }) {
  const g = SEASIDE.groundY, cam = view.camera;
  for (const x of LAMPS) if (x - cam > -60 && x - cam < view.width + 60) lampPost(ctx, x - cam, season);
  drawWeather(ctx, view, { season, shower, t });
  const out = lampsLit(time) > 0.9 || season === 'winter' ? 2 : 4;
  for (const [i, [seed, home]] of [[5, 620], [29, 1700], [17, 1240], [41, 2050]].slice(0, out).entries()) {
    const x = home + Math.sin(t * 0.25 + i * 2) * 140 - cam;
    if (x < -80 || x > view.width + 80) continue;
    drawGroundShadow(ctx, x, g + 10, 24, 0.2);
    drawCharacter(ctx, lookFromSeed(seed), {
      x, y: g + 10, height: 180, facing: Math.cos(t * 0.25 + i * 2) > 0 ? 1 : -1,
      pose: { phase: t * 6, walk: 0.8, breath: t },
    });
  }
}

// Pale rounded flagstones, a kerb, and boards in front of it, with sand blown over them.
function promenade(ctx, view, season) {
  const g = SEASIDE.groundY, low = view.height - g, period = 960, L = LOOK[season];
  strip(ctx, `promenade-${season}`, view, { depth: 1, period, top: g - 14, height: low + 14 }, (c) => {
    const next = scatter(23);
    c.translate(0, 14);
    c.fillStyle = fade(c, 0, 0, 0, 40, darker(L.path, 0.1), L.path, lighter(L.path, 0.35)); c.fillRect(0, 0, period, 42);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 16; i++) rr(c, i * 60 + (row % 2) * 26 + 1.5, 3 + row * 12.5, Math.min(57, period - i * 60 - (row % 2) * 26 - 3), 10.5, 4.5, next() < 0.5 ? 'rgba(255,252,244,0.34)' : alpha(SHADOW, 0.055));
    c.fillStyle = fade(c, 0, 40, 0, 50, '#FFF8EC', '#CFB9BC'); c.fillRect(0, 40, period, 10);
    c.fillStyle = fade(c, 0, 50, 0, low, '#C9A08C', '#DDB89E', '#E8C8AC'); c.fillRect(0, 50, period, low);
    for (const y of [61, 74]) { c.fillStyle = alpha(SHADOW, 0.17); c.fillRect(0, y, period, 1.6); }
    for (let i = 0; i < 24; i++) { const x = 8 + next() * 940, y = [51, 63, 76][i % 3]; rr(c, x, y, 1.8, 10, 0.8, alpha(SHADOW, 0.17)); dot(c, x - 4, y + 4, 1, alpha(SHADOW, 0.26)); dot(c, x + 6, y + 4, 1, alpha(SHADOW, 0.26)); }
    if (L.snow) {
      for (const [dy, colour] of [[4, '#D3CFEA'], [0, '#FFFFFF']]) {
        c.fillStyle = colour; c.beginPath(); c.moveTo(0, 6 + dy); c.lineTo(0, -2);
        for (let x = 0; x < period; x += 60) c.quadraticCurveTo(x + 30, -9 - ((x / 60) % 3) * 2, x + 60, -2);
        c.lineTo(period, 6 + dy); for (let x = period; x > 0; x -= 80) c.quadraticCurveTo(x - 40, 8 + ((x / 80) % 2) * 5 + dy, x - 80, 6 + dy); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(0, 52 + dy); c.lineTo(0, 38); for (let x = 0; x < period; x += 80) c.quadraticCurveTo(x + 40, 32 - ((x / 80) % 2) * 3, x + 80, 38);
        c.lineTo(period, 52 + dy); for (let x = period; x > 0; x -= 60) c.quadraticCurveTo(x - 30, 60 - ((x / 60) % 3) * 3 + dy, x - 60, 52 + dy); c.closePath(); c.fill();
      }
      for (let i = 0; i < 12; i++) dot(c, 50 + next() * 860, 20 + next() * 10, 22 + next() * 24, 'rgba(255,255,255,0.5)', 3 + next() * 2);
      return;
    }
    // Drifts of sand along the back, and what the season has blown in.
    for (let i = 0; i < 11; i++) dot(c, 60 + next() * 840, 2, 26 + next() * 30, 'rgba(255,233,190,0.8)', 3 + next() * 2.4);
    for (let i = 0; i < 90; i++) dot(c, next() * period, 3 + next() * 36, 0.9, 'rgba(240,206,150,0.9)');
    const bits = { spring: 46, summer: 0, autumn: 74 }[season];
    for (let i = 0; i < bits; i++) { c.fillStyle = L.leaf[Math.floor(next() * 3)]; c.beginPath(); c.ellipse(10 + next() * 940, 5 + next() * (low - 12), season === 'autumn' ? 5.2 : 3, season === 'autumn' ? 2.5 : 1.7, next() * 3, 0, Math.PI * 2); c.fill(); }
  });
}

// Painted iron railings with a curl in each, open where the jetty and the pier begin.
function railings(ctx, season) {
  const g = SEASIDE.groundY, gaps = [[SEASIDE.riverX - 34, SEASIDE.riverX + 34], [SEASIDE.pierX - 8, SEASIDE.pierX + 88]];
  let from = 0;
  for (const [a, b] of [...gaps, [SEASIDE.width + 700, 0]]) {
    for (let x = from; x < a - 8; x += 100) {
      const w = Math.min(100, a - x);
      sprite(ctx, `rail-${Math.round(w)}-${season}`, x - 6, g - 46, w + 12, 50, (c) => {
        c.translate(6, 46);
        rr(c, 0, -36, w, 4.6, 2.3, fade(c, 0, -36, 0, -31, lighter(RAIL, 0.5), RAIL)); rr(c, 0, -9, w, 3, 1.5, RAIL);
        const n = Math.max(1, Math.round(w / 25)), gap = w / n;
        for (let i = 0; i < n; i++) { const mx = gap * (i + 0.5); c.strokeStyle = alpha(RAIL, 0.85); c.lineWidth = 2; c.beginPath(); c.arc(mx, -20.5, 7.6, 0, Math.PI * 2); c.moveTo(mx, -31); c.lineTo(mx, -28); c.moveTo(mx, -13); c.lineTo(mx, -9); c.stroke(); if (i) rr(c, gap * i - 1.2, -33, 2.4, 33, 1.2, RAIL); }
        for (const px of [0, w]) { rr(c, px - 3, -39, 6, 41, 2.5, fade(c, px - 3, 0, px + 3, 0, lighter(RAIL, 0.4), RAIL, darker(RAIL, 0.2))); ball(c, px, -40, 4.2, RAIL); }
        if (LOOK[season].snow) snowCap(c, 3, -34, w - 6, 3.6, Math.round(w));
      });
    }
    from = b;
  }
}

function planter(ctx, x, g, w, season) {
  sprite(ctx, `planter-${w}-${season}`, x - 4, g - 42, w + 8, 46, (c) => {
    c.translate(4, 42);
    flowerBed(c, 2, -12, w - 4, season, w);
    rr(c, 0, -15, w, 16, 5, fade(c, 0, -15, 0, 1, '#FFFFFF', '#E3D8E6')); rr(c, -2, -17, w + 4, 5, 2.5, '#FFFDF8');
    for (let i = 1; i * 12 < w; i++) rr(c, i * 12 - 1, -11, 1.4, 10, 0.7, alpha(SHADOW, 0.16));
  });
}

// The ice cream van: a plump little van with a cone on the roof. Its hatch is open in the day,
// with the seller looking out; at night the shutter is down.
function van(ctx, x, t, open, season) {
  const g = SEASIDE.groundY, top = g - 118;
  if (open) {
    rr(ctx, x - 30, top + 18, 90, 48, 9, fade(ctx, 0, top + 18, 0, top + 66, '#8C7FA8', '#B79FB8'));
    ctx.save();
    rr(ctx, x - 30, top + 18, 90, 48, 9); ctx.clip();
    for (const [i, colour] of ['#F7C6D6', '#FFF3CE', '#BFE3D2', '#D9B79C'].entries()) rr(ctx, x - 25 + i * 9, top + 30, 7, 11, 3, colour);
    rr(ctx, x - 28, top + 41, 40, 2.6, 1.3, '#FFFBF2');
    drawCharacter(ctx, lookFromSeed(23), { x: x + 30, y: top + 156, height: 140, facing: -1, pose: { breath: t } });
    ctx.restore();
  }
  sprite(ctx, `van-${open}-${season}`, x - 134, top - 62, 272, 186, (c) => {
    c.translate(134, 62 + 118);
    dot(c, 0, 0, 122, alpha(SHADOW, 0.32), 6);
    // The body, with a sloping nose, painted round the hatch.
    c.beginPath(); c.moveTo(-88, -118); c.lineTo(102, -118); c.quadraticCurveTo(114, -118, 114, -104); c.lineTo(114, -26); c.quadraticCurveTo(114, -15, 103, -15);
    c.lineTo(-110, -15); c.quadraticCurveTo(-122, -15, -122, -28); c.lineTo(-122, -48); c.quadraticCurveTo(-121, -60, -112, -64); c.lineTo(-104, -106); c.quadraticCurveTo(-101, -118, -88, -118); c.closePath();
    if (open) c.roundRect(-30, -100, 90, 48, 9);
    c.save(); c.clip('evenodd');
    c.fillStyle = fade(c, 0, -118, 0, -14, '#FFFFFF', '#FFF8F2', '#E9DCE8'); c.fillRect(-130, -124, 250, 116);
    c.fillStyle = fade(c, 0, -44, 0, -14, '#F9BDCF', '#EC98B4'); c.beginPath(); c.moveTo(-130, -40); for (let i = 0; i < 17; i++) c.arc(-122.5 + i * 15, -40, 7.5, Math.PI, 0); c.lineTo(130, -8); c.lineTo(-130, -8); c.closePath(); c.fill();
    for (const [sx, sy, colour] of [[-70, -52, '#F7C75A'], [-52, -47, '#8FD0E8'], [82, -92, '#F58FA6'], [96, -76, '#F7C75A'], [84, -58, '#9CD3BE'], [-48, -92, '#C9A9E4']]) { c.save(); c.translate(sx, sy); c.rotate(sx); rr(c, -4, -1.4, 8, 2.8, 1.4, colour); c.restore(); }
    c.restore();
    rr(c, -104, -17, 206, 9, 4, '#8C7FA8');
    // The driver's window, lights, a bumper and the wheels.
    c.beginPath(); c.moveTo(-96, -104); c.lineTo(-64, -104); c.quadraticCurveTo(-60, -104, -60, -100); c.lineTo(-60, -66); c.lineTo(-104, -66); c.closePath(); c.fillStyle = fade(c, -100, -104, -60, -66, '#DDF0FA', '#A9CFEA'); c.fill(); c.strokeStyle = '#F2A6C0'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-88, -76); c.lineTo(-74, -96); c.stroke();
    dot(c, -116, -46, 5.4, '#FFF0B8', 6.4); rr(c, 109, -54, 6, 13, 3, '#E0637A'); rr(c, -126, -23, 22, 8, 4, '#D9CFE2'); rr(c, 98, -23, 20, 8, 4, '#D9CFE2');
    for (const wx of [-66, 66]) { c.fillStyle = alpha(SHADOW, 0.4); c.beginPath(); c.arc(wx, -14, 21, Math.PI, 0); c.fill(); ball(c, wx, -13, 16, '#5A5276'); dot(c, wx, -13, 8.6, '#FFFBF4'); dot(c, wx, -13, 4, '#F2A6C0'); }
    if (open) {
      // The striped awning and the counter.
      for (let k = 0; k < 8; k++) { const ax = -37 + k * 13; c.fillStyle = k % 2 ? '#FFFBF4' : '#F2A6C0'; c.beginPath(); c.moveTo(ax + 2, -110); c.lineTo(ax + 15, -110); c.lineTo(ax + 13, -96); c.arc(ax + 6.5, -96, 6.5, 0, Math.PI); c.closePath(); c.fill(); }
      rr(c, -36, -55, 102, 7, 3.5, fade(c, 0, -55, 0, -48, '#FFFFFF', '#E3D2E0'));
    } else {
      rr(c, -30, -100, 90, 48, 9, fade(c, 0, -100, 0, -52, '#F4E9F0', '#DCCFE0'));
      for (let i = 1; i < 6; i++) rr(c, -26, -100 + i * 8, 82, 1.6, 0.8, alpha(SHADOW, 0.2));
    }
    // The cone on the roof: a waffle with two scoops.
    c.fillStyle = fade(c, 0, -146, 0, -114, '#F2C98C', '#D99F6A'); c.beginPath(); c.moveTo(-15, -146); c.lineTo(15, -146); c.lineTo(4, -116); c.lineTo(-4, -116); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(178,120,80,0.5)'; c.lineWidth = 1.3; c.beginPath(); for (const d of [-8, 0, 8]) { c.moveTo(d - 5, -146); c.lineTo(d * 0.4 + 3, -118); c.moveTo(d + 5, -146); c.lineTo(d * 0.4 - 3, -118); } c.stroke();
    if (LOOK[season].snow) snowCap(c, 26, -115, 82, 7, 9);
  });
  const lean = Math.sin(t * 2) * 1.5;
  ball(ctx, x + lean * 0.6, top - 34, 16.5, '#F9BDD0'); ball(ctx, x + lean, top - 49, 11.5, '#FFF3D9'); ball(ctx, x + lean + 1, top - 61, 3.6, '#E8637E');
  signBoard(ctx, x + 15, top + 74, open ? 'ICE CREAM £1.50' : 'CLOSED', { h: 22, size: 11, colour: CREAM, ink: RED });
}

// Seagulls gliding about on white wings with grey tips.
export function gulls(ctx, view, t) {
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const size = [1, 0.7, 0.85, 0.55, 0.75][i], span = view.width + 160;
    const x = (((i * 247 + t * (22 + i * 4) - view.camera * 0.3) % span) + span) % span - 80, y = 84 + i * 31 + Math.sin(t * 1.3 + i) * 10;
    // Mostly gliding, with a few beats of the wings now and then.
    const flap = Math.sin(t * 0.5 + i * 1.7) > 0.2 ? Math.sin(t * 7 + i) * 7 : Math.sin(t + i) * 1.5;
    ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
    for (const s of [-1, 1]) {
      ctx.fillStyle = s < 0 ? '#F4F1FA' : '#FFFFFF';
      ctx.beginPath(); ctx.moveTo(-3, 0); ctx.quadraticCurveTo(s * 10, -11 - flap * 0.6, s * 25, -4 - flap); ctx.quadraticCurveTo(s * 11, -3 - flap * 0.3, 4, 3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8E88A8'; ctx.beginPath(); ctx.moveTo(s * 18, -6.4 - flap * 0.8); ctx.lineTo(s * 26, -3.6 - flap); ctx.lineTo(s * 17, -3.2 - flap * 0.6); ctx.closePath(); ctx.fill();
    }
    dot(ctx, 0, 0.5, 8.5, '#FFFFFF', 3.4); dot(ctx, 8, -1, 3.5, '#FFFFFF'); dot(ctx, 9.2, -1.8, 0.8, '#5A5276');
    ctx.fillStyle = '#F5A94E'; ctx.beginPath(); ctx.moveTo(11, -1.6); ctx.lineTo(15.5, -0.2); ctx.lineTo(11, 0.6); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
