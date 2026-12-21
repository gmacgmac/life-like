// Driving your own car (D141), seen from above: three lanes running up the screen, the
// traffic lights and speed signs coming towards you, and the junction signs that say where
// each lane goes. Drawing only; the rules are in engine/driving.js.

import { lightAt, limitAt, stopName, ROUTE_LENGTH, LANES } from '../engine/driving.js';
import { panel } from './hud.js';
import { text, roundRect } from './office.js';

const MUTED = '#6B6257';
const BAD = '#B5392F';
const LANE_W = 100;
const ROAD_X = 330, ROAD_W = LANE_W * LANES;
const PX = 3;                         // screen pixels a metre
const CAR_Y = 430;
const laneX = (x) => ROAD_X + LANE_W / 2 + x * LANE_W;
const ahead = (at, d) => CAR_Y - (at - d) * PX;   // where something `at` metres along shows

export function drawDrive(ctx, { drive, view, t }) {
  const { route, d } = drive;
  // Grass and trees going by.
  ctx.fillStyle = '#8CBF6A';
  ctx.fillRect(0, 0, view.width, view.height);
  for (let k = -1; k < 12; k++) {
    const y = ((k * 60 + d * PX) % 720) - 60;
    for (const x of [120 + (k % 3) * 40, 780 + (k % 2) * 50]) {
      ctx.fillStyle = '#5E9A48';
      ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.fill();
    }
  }
  // The pavements and the road.
  ctx.fillStyle = '#CFC8BA';
  ctx.fillRect(ROAD_X - 22, 0, ROAD_W + 44, view.height);
  ctx.fillStyle = '#4A4C52';
  ctx.fillRect(ROAD_X, 0, ROAD_W, view.height);
  ctx.fillStyle = '#F4F1E8';
  for (let lane = 1; lane < LANES; lane++) {
    for (let y = ((d * PX) % 60) - 60; y < view.height; y += 60) ctx.fillRect(ROAD_X + lane * LANE_W - 2, y, 4, 30);
  }

  // Speed limit signs on the left, where each zone starts.
  for (const z of route.zones) {
    const y = ahead(z.at, d);
    if (y < -40 || y > view.height + 40 || z.at === 0) continue;
    speedSign(ctx, ROAD_X - 50, y, z.limit);
  }
  // Traffic lights: a white stop line across the road and the light on its pole.
  for (const light of route.lights) {
    const y = ahead(light.at, d);
    if (y < -80 || y > view.height + 20) continue;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(ROAD_X, y, ROAD_W, 6);
    trafficLight(ctx, ROAD_X + ROAD_W + 34, y - 30, lightAt(light, drive.t));
  }
  // The junction: a sign over the road names each lane's place; past it the lanes part.
  const gy = ahead(route.junction.at - 40, d);
  if (gy > -60 && gy < view.height + 60) {
    ctx.fillStyle = '#2B5FA8';
    ctx.fillRect(ROAD_X - 10, gy - 26, ROAD_W + 20, 40);
    route.junction.lanes.forEach((id, i) => {
      const arrow = ['↖', '↑', '↗'][i];
      text(ctx, `${arrow} ${stopName(id)}`, ROAD_X + LANE_W / 2 + i * LANE_W, gy, { size: 11, weight: 700, colour: '#FFFFFF', align: 'center' });
    });
  }
  route.junction.lanes.forEach((id, i) => {
    const y = ahead(route.junction.at + 20, d);
    if (y > -30 && y < view.height + 30) text(ctx, stopName(id).toUpperCase(), ROAD_X + LANE_W / 2 + i * LANE_W, y, { size: 10, weight: 800, colour: '#F4F1E8', align: 'center' });
  });

  car(ctx, laneX(drive.x), CAR_Y, drive.drift);

  // The dashboard: speed, the limit here, where you are going and how far.
  // On the right-hand grass, clear of the signs by the road.
  const px = 700;
  panel(ctx, px, 14, 244, 120);
  const limit = limitAt(route, d), fast = drive.mph > limit + 3;
  text(ctx, `To ${stopName(route.to)}`, px + 14, 40, { size: 15, weight: 700 });
  text(ctx, `${Math.round(drive.mph)} mph`, px + 14, 78, { size: 28, weight: 800, colour: fast ? BAD : '#2B2620' });
  speedSign(ctx, px + 204, 70, limit);
  ctx.fillStyle = '#E4DACA';
  ctx.fillRect(px + 14, 96, 216, 8);
  ctx.fillStyle = '#E8A06A';
  ctx.fillRect(px + 14, 96, 216 * Math.min(1, d / ROUTE_LENGTH), 8);
  text(ctx, '← → steer  ↑ go  ↓ brake  Esc park', px + 14, 124, { size: 10.5, colour: MUTED });

  if (drive.done) {
    panel(ctx, view.width / 2 - 180, 220, 360, 60);
    text(ctx, `Arriving at ${stopName(drive.done)}…`, view.width / 2, 256, { size: 17, weight: 700, align: 'center' });
  }
}

function speedSign(ctx, x, y, limit) {
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#C8302A'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2); ctx.stroke();
  text(ctx, String(limit), x, y + 6, { size: 16, weight: 800, align: 'center' });
}

function trafficLight(ctx, x, y, state) {
  ctx.fillStyle = '#26272B';
  roundRect(ctx, x - 14, y - 34, 28, 72, 6); ctx.fill();
  [['red', '#E0402F'], ['amber', '#F2B233'], ['green', '#3FBF5A']].forEach(([name, colour], i) => {
    ctx.fillStyle = state === name ? colour : '#4A4B50';
    ctx.beginPath(); ctx.arc(x, y - 20 + i * 22, 8, 0, Math.PI * 2); ctx.fill();
  });
}

// Your car from above, nose up the road, leaning a touch the way it is drifting.
function car(ctx, x, y, drift) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.max(-0.25, Math.min(0.25, drift * 0.3)));
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  roundRect(ctx, -26, -42, 56, 92, 14); ctx.fill();
  ctx.fillStyle = '#D23A32';
  roundRect(ctx, -28, -46, 56, 92, 14); ctx.fill();
  ctx.fillStyle = '#9FD0EA';
  roundRect(ctx, -21, -30, 42, 18, 5); ctx.fill();
  roundRect(ctx, -21, 18, 42, 12, 5); ctx.fill();
  ctx.fillStyle = '#FFF4B8';
  ctx.fillRect(-22, -46, 10, 5); ctx.fillRect(12, -46, 10, 5);
  ctx.restore();
}
