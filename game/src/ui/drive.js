// Driving your own car (D141), seen from above: three lanes running up the screen, the
// traffic lights and speed signs coming towards you, and the junction signs that say where
// each lane goes. Drawing only; the rules are in engine/driving.js.

import { lightAt, lightAhead, limitAt, slowDown, stopName, tyresWorn, busyDay, garageChoices, ROUTE_LENGTH, LANES, PETROL_PRICE, FAST_CHARGE_PRICE, ENGINE_PRICE, TRUCK_PRICE } from '../engine/driving.js';
import { panel } from './hud.js';
import { text, roundRect } from './office.js';
import { sideCar, bolt } from '../art/car.js';
import { signBoard, BLUE, GREEN, RED } from '../art/sign.js';
import { ROUNDED, SHADOW, alpha, dot, fade, rr } from '../art/paint.js';

const MUTED = '#6B6257';
const BAD = '#B5392F';
const GOOD = '#1F7A5A';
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
  // Signed twice: early, so there is time to change lanes, and again at the junction itself.
  for (const at of [route.junction.at - 320, route.junction.at - 40]) {
    const gy = ahead(at, d);
    if (gy < -60 || gy > view.height + 60) continue;
    // One sign over each lane, on a bar across the road.
    rr(ctx, ROAD_X - 14, gy - 12, ROAD_W + 28, 8, 4, '#6C6485');
    route.junction.lanes.forEach((id, i) => {
      signBoard(ctx, ROAD_X + LANE_W / 2 + i * LANE_W, gy - 26, `${['↖', '↑', '↗'][i]} ${stopName(id)}`, { w: LANE_W - 4, h: 38, size: 12, colour: BLUE });
    });
  }
  route.junction.lanes.forEach((id, i) => {
    const y = ahead(route.junction.at + 20, d);
    if (y > -30 && y < view.height + 30) text(ctx, stopName(id).toUpperCase(), ROAD_X + LANE_W / 2 + i * LANE_W, y, { size: 10, weight: 800, colour: '#F4F1E8', align: 'center' });
  });

  car(ctx, laneX(drive.x), CAR_Y, drive.stuck ? 0 : drive.drift, drive.stuck === 'tyre', drive.car.electric);

  warnings(ctx, drive, t);

  // The dashboard: speed, the limit here, where you are going and how far.
  // On the right-hand grass, clear of the signs by the road.
  const px = 700;
  panel(ctx, px, 14, 244, 192);
  const limit = limitAt(route, d), fast = drive.mph > limit + 3;
  text(ctx, `To ${stopName(route.to)}`, px + 14, 40, { size: 15, weight: 700 });
  text(ctx, `${Math.round(drive.mph)} mph`, px + 14, 78, { size: 28, weight: 800, colour: fast ? BAD : '#2B2620' });
  speedSign(ctx, px + 204, 70, limit);
  ctx.fillStyle = '#E4DACA';
  ctx.fillRect(px + 14, 96, 216, 8);
  ctx.fillStyle = '#E8A06A';
  ctx.fillRect(px + 14, 96, 216 * Math.min(1, d / ROUTE_LENGTH), 8);
  text(ctx, '← → steer  ↑ go  ↓ brake  Esc park', px + 14, 124, { size: 10.5, colour: MUTED });
  gauges(ctx, drive.car, px + 14, 146);

  if (drive.stuck) {
    panel(ctx, view.width / 2 - 230, 190, 460, 130);
    text(ctx, { petrol: '⛽ Out of petrol!', battery: '🔋 The battery is flat!', tyre: '🛞 A worn tyre has gone flat!' }[drive.stuck], view.width / 2, 228, { size: 22, weight: 800, colour: BAD, align: 'center' });
    text(ctx, "You're stuck by the side of the road.", view.width / 2, 258, { size: 14, align: 'center' });
    text(ctx, `Enter: phone the breakdown truck (${'£' + TRUCK_PRICE}, and it takes an hour)`, view.width / 2, 296, { size: 14, weight: 700, align: 'center' });
  }

  if (drive.done) {
    panel(ctx, view.width / 2 - 180, 220, 360, 60);
    text(ctx, `Arriving at ${stopName(drive.done)}…`, view.width / 2, 256, { size: 17, weight: 700, align: 'center' });
  }
}

// What to watch for, across the top of the road (D147): the next traffic light with what it shows
// now, and "Slow down!" with a bar that runs out when the fine comes.
const LIGHT_WORDS = { green: 'Green light ahead', amber: 'Get ready to stop!', red: 'Red light: stop!' };
function warnings(ctx, drive, t) {
  if (drive.stuck || drive.done) return;
  const cx = ROAD_X + ROAD_W / 2, words = (s, x, y, size, colour) => { ctx.font = `700 ${size}px ${ROUNDED}`; ctx.fillStyle = colour; ctx.textAlign = 'center'; ctx.fillText(s, x, y); ctx.textAlign = 'left'; };
  const light = lightAhead(drive.route, drive.d);
  if (light) {
    const shows = lightAt(light, drive.t), [glow, tint] = { green: ['#3FBF5A', '#E1F6E4'], amber: ['#F2B233', '#FFF1CF'], red: ['#E0402F', '#FFE0DC'] }[shows];
    rr(ctx, cx - 132, 17, 264, 46, 23, alpha(SHADOW, 0.4));
    rr(ctx, cx - 132, 14, 264, 46, 23, fade(ctx, 0, 14, 0, 60, '#FFFFFF', tint));
    dot(ctx, cx - 107, 37, 14, '#3A3548'); dot(ctx, cx - 107, 37, 10, glow);
    words(LIGHT_WORDS[shows], cx + 16, 43, 17, '#4A3F5C');
  }
  const left = slowDown(drive);
  if (left === null || drive.speedFined) return;
  const swell = 1 + Math.sin(t * 7) * 0.03;
  ctx.save();
  ctx.translate(cx, 110); ctx.scale(swell, swell);
  rr(ctx, -132, -34, 264, 76, 22, alpha(SHADOW, 0.4));
  rr(ctx, -132, -38, 264, 76, 22, fade(ctx, 0, -38, 0, 38, '#F28B7D', '#D9544B'));
  words('Slow down!', 0, 2, 28, '#FFFFFF');
  rr(ctx, -106, 15, 212, 11, 5.5, 'rgba(255,255,255,0.3)');
  if (left > 0.03) rr(ctx, -106, 15, 212 * left, 11, 5.5, '#FFE9A8');
  ctx.restore();
}

function speedSign(ctx, x, y, limit) {
  dot(ctx, x, y + 3, 22, alpha(SHADOW, 0.35));
  dot(ctx, x, y, 22, RED);
  dot(ctx, x, y, 16.5, '#FFFBF4');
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

// The petrol (or battery) gauge and the tyres, on the dashboard and at the petrol station.
function gauges(ctx, car, x, y, w = 216) {
  const bar = (label, value, colour, by) => {
    text(ctx, label, x, by + 9, { size: 11, weight: 700 });
    ctx.fillStyle = '#E4DACA';
    ctx.fillRect(x + 64, by, w - 64, 10);
    ctx.fillStyle = colour;
    ctx.fillRect(x + 64, by, (w - 64) * Math.max(0, value), 10);
  };
  bar(car.electric ? '🔋 Battery' : '⛽ Petrol', car.fuel, car.fuel < 0.25 ? BAD : car.electric ? '#2C7AB8' : '#E8A06A', y);
  bar('🛞 Tyres', car.tyres, tyresWorn(car) ? BAD : GOOD, y + 20);
  if (tyresWorn(car)) text(ctx, 'Worn tyres! Get new ones', x + w, y + 46, { size: 11, weight: 700, colour: BAD, align: 'right' });
  else if (car.fuel < 0.25) text(ctx, car.electric ? 'Battery low! Charge it soon' : 'Petrol low! Fill up soon', x + w, y + 46, { size: 11, weight: 700, colour: BAD, align: 'right' });
}

// Your car from above, nose up the road, leaning a touch the way it is drifting.
function car(ctx, x, y, drift, flat = false, electric = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.max(-0.25, Math.min(0.25, drift * 0.3)));
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  roundRect(ctx, -26, -42, 56, 92, 14); ctx.fill();
  ctx.fillStyle = electric ? '#2C7AB8' : '#D23A32';
  roundRect(ctx, -28, -46, 56, 92, 14); ctx.fill();
  ctx.fillStyle = '#9FD0EA';
  roundRect(ctx, -21, -30, 42, 18, 5); ctx.fill();
  roundRect(ctx, -21, 18, 42, 12, 5); ctx.fill();
  ctx.fillStyle = '#FFF4B8';
  ctx.fillRect(-22, -46, 10, 5); ctx.fillRect(12, -46, 10, 5);
  if (flat) { ctx.fillStyle = '#26272B'; ctx.beginPath(); ctx.ellipse(30, 24, 7, 12, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

// The petrol station (D142): a canopy over two pumps, the garage with its stack of tyres, and
// your car on the forecourt. The menu is on the right.
export function drawGarage(ctx, { ui, car: c, view, t, purse, tyrePrice, day }) {
  const ground = 420;
  ctx.fillStyle = '#BFDDF0';
  ctx.fillRect(0, 0, view.width, ground);
  ctx.fillStyle = '#B8B2A6';
  ctx.fillRect(0, ground, view.width, view.height - ground);
  // The garage: a brick front with a roller door and tyres stacked by it.
  ctx.fillStyle = '#B5653F';
  ctx.fillRect(30, 170, 250, ground - 170);
  ctx.fillStyle = '#D9D4CA';
  ctx.fillRect(60, 250, 150, ground - 250);
  ctx.strokeStyle = '#B8B2A6'; ctx.lineWidth = 2;
  for (let y = 262; y < ground; y += 14) { ctx.beginPath(); ctx.moveTo(60, y); ctx.lineTo(210, y); ctx.stroke(); }
  signBoard(ctx, 155, 192, 'GARAGE', { w: 170, h: 40, size: 21, colour: RED });
  for (let k = 0; k < 4; k++) {
    ctx.fillStyle = '#26272B';
    ctx.beginPath(); ctx.ellipse(245, ground - 12 - k * 22, 24, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#55565C';
    ctx.beginPath(); ctx.ellipse(245, ground - 12 - k * 22, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // The canopy and the pumps.
  ctx.fillStyle = '#9A9AA2';
  ctx.fillRect(330, 150, 10, ground - 150); ctx.fillRect(590, 150, 10, ground - 150);
  signBoard(ctx, 465, 114, 'PETROL', { w: 330, h: 38, size: 19, colour: GREEN });
  for (const x of [380, 540]) {
    ctx.fillStyle = '#E3E3E6';
    roundRect(ctx, x - 22, ground - 110, 44, 110, 6); ctx.fill();
    ctx.fillStyle = '#2E7D4F';
    ctx.fillRect(x - 16, ground - 100, 32, 22);
    text(ctx, `£${PETROL_PRICE}`, x, ground - 84, { size: 11, weight: 800, colour: '#FFFFFF', align: 'center' });
  }
  // The fast charger (D143), for electric cars.
  ctx.fillStyle = '#2C7AB8';
  roundRect(ctx, 612, ground - 96, 30, 96, 6); ctx.fill();
  bolt(ctx, 627, ground - 70, 1, '#FFE066');
  sideCar(ctx, 460, ground, c.electric);

  // The menu.
  const x = 650, w = 290;
  panel(ctx, x, 30, w, 330);
  text(ctx, 'Petrol station', x + 16, 60, { size: 18, weight: 800 });
  text(ctx, busyDay(day) ? 'Busy today: tyres are dearer' : 'Quiet today: tyres are cheaper', x + 16, 82, { size: 12, colour: MUTED });
  gauges(ctx, c, x + 16, 100, w - 32);
  const label = { petrol: `⛽ Fill up petrol: £${PETROL_PRICE}`, charge: `⚡ Fast charge: £${FAST_CHARGE_PRICE}`, tyres: `🛞 Four new tyres: £${tyrePrice}`,
    engine: `🔋 Electric engine: £${ENGINE_PRICE}`, drive: '🚙 Drive on' };
  garageChoices(c).forEach((id, i) => {
    const y = 156 + i * 40, on = i === ui.index;
    ctx.fillStyle = on ? '#FCE3CF' : '#F4EEE2';
    roundRect(ctx, x + 12, y, w - 24, 35, 8); ctx.fill();
    if (on) { ctx.strokeStyle = '#C0703A'; ctx.lineWidth = 2; ctx.stroke(); }
    text(ctx, `${i + 1}  ${label[id]}`, x + 26, y + 23, { size: 14, weight: on ? 700 : 500 });
  });
  text(ctx, `Purse: £${purse.toFixed(2)}`, x + 16, 330, { size: 13, weight: 700 });
  if (ui.message) text(ctx, ui.message, x + w / 2, 352, { size: 12, weight: 700, colour: BAD, align: 'center' });
  text(ctx, '↑ ↓ choose · Enter · P your phone', x + w / 2, 390, { size: 11, colour: MUTED, align: 'center' });
}
