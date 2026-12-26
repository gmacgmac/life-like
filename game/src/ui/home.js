// Inside the caravan (bed, cupboard, cooker), the phone and the taxi ride. Drawing only:
// the rules are in engine/home.js.

import { WAKE } from '../engine/daytime.js';
import { drawCharacter } from '../art/character.js';
import { drawProduct } from '../art/product.js';
import { drawGroundShadow } from '../art/effects.js';
import { money, productName } from '../engine/catalogue.js';
import { HOME_SPOTS, TAXI_FARE, bedtimeAt, nightClock } from '../engine/home.js';
import { panel } from './hud.js';
import { tummy } from './card.js';
import { roundRect, text, choices } from './office.js';
import { drawDesk } from './desk.js';
import { drawInterior, drawBedtime, drawNightRoom, drawWallClock } from '../art/interior.js';
import { drawNights } from './travel.js';
import { mobileHome } from '../art/homes.js';
import { HOMES, FOR_SALE, COMING_SOON } from '../engine/homes.js';
import { SWAPS, SWAP_FEE } from '../engine/currency.js';
import { drawTablePanel } from './stamps.js';
import { drawDecorPanel, drawHolding, drawHomeShopApp } from './decor.js';
import { drawMemoryBook } from './story.js';
import { drawPostcardApp } from './postcards.js';
import { drawSpottingApp, heart } from './spotting.js';
import { drawRecipesApp } from './recipes.js';
import { drawFox } from '../art/fox.js';
import { drawThing, drawThingLight } from '../art/furniture.js';

const INK = '#2B2620';
const MUTED = '#6B6257';
const GOOD = '#1F7A5A';
const BAD = '#B5392F';
const FLOOR = 440;

// In bed (D116): lying on the mattress, head on the pillow, covers pulled up from the feet.
// The rig stands with its feet at (x, y), so it is turned a quarter round to lie down; facing
// the other way puts the face up to the ceiling.
function sleeper(ctx, x, look, night, t, starry) {
  drawBedtime(ctx, x, night.cover, () => {
    ctx.save();
    ctx.translate(x - 96, FLOOR - 95);
    ctx.rotate(Math.PI / 2);
    drawCharacter(ctx, look, {
      x: 0, y: 0, height: 190, facing: -1,
      pose: { phase: 0, walk: 0, breath: t * 1.2 }, eyesClosed: night.eyesClosed,
    });
    ctx.restore();
  }, starry);
}

// The room goes dark for the night, then a warm dawn into full light, with Z z z while asleep.
function nightFalls(ctx, view, room, bedX, night, t, air) {
  ctx.save();
  ctx.translate(-room.camera, 0);
  drawNightRoom(ctx, room, { ...air, t, dark: night.dark, dawn: night.dawn });
  if (night.eyesClosed && !night.done && night.dawn < 0.8) {
    for (let i = 0; i < 3; i++) {
      const rise = (t * 0.6 + i / 3) % 1;
      text(ctx, 'z', bedX + 100 + i * 14 + rise * 20, FLOOR - 130 - rise * 70,
        { size: 16 + i * 6, weight: 700, colour: `rgba(255,255,255,${0.9 * (1 - rise)})` });
    }
  }
  ctx.restore();
  const light = night.dark < 0.45;
  text(ctx, night.dawn > 0 ? 'Morning is coming...' : 'Goodnight!', view.width / 2, 176,
    { size: 20, weight: 700, colour: light ? INK : '#FFFFFF', align: 'center' });
  text(ctx, 'Enter to skip', view.width / 2, view.height - 24, { size: 12, colour: light ? MUTED : 'rgba(255,255,255,0.8)', align: 'center' });
}

export function drawHome(ctx, { ui, player, look, stock, store, hunger, day, energy, time, view, t, hands, shown, chosen, kitchen, nounOf, home = 'caravan', season = 'summer', shower = 0, table = null, cupboardSize = null, decor, clothes = [], fox = null, actors = null, room: long = view.width, camera = 0 }) {
  const b = HOME_SPOTS.find((s) => s.id === 'bed');
  const night = ui.mode === 'bedtime' ? bedtimeAt(ui.t) : null;
  // Through the night the clock runs from when you went to bed round to morning (D122).
  const now = night ? nightClock(ui.t, ui.from ?? time, WAKE) : time;
  const air = { home, season, shower, time: now };
  // The whole length of the room; only the piece the screen is on is painted.
  const room = { width: long, height: view.height, camera, seen: view.width };
  ctx.save();
  ctx.translate(-camera, 0);
  // Your own things (D146): further back than you, or nearer.
  const things = (which, paint = drawThing) => decor.things.filter(which).forEach((o) => paint(ctx, o.id, o.x, o.y, { t, look, gold: o.gold, on: !!decor.on[o.id] && !night, evening: decor.evening * (night ? 1 - night.dark : 1) }));
  const behind = (o) => o.id !== 'rug' && o.y <= FLOOR + 6;
  drawInterior(ctx, room, { ...air, time: night ? ui.from ?? time : time, t, spots: HOME_SPOTS, clothes, cooking: ui.mode === 'cook',
    lamp: !night ? 1 : night.dawn > 0 ? 0 : 1 - night.dark, lying: night?.lying, starry: decor.starry,
    onFloor: () => things((o) => o.id === 'rug'), inRoom: () => things(behind) });
  if (decor.evening > 0) things(behind, drawThingLight);
  if (night?.lying) {
    sleeper(ctx, b.x, look, night, t, decor.starry);
    // The bed is drawn afresh with you in it, so what stands by it goes in front again.
    things((o) => behind(o) && o.item.place === 'floor' && o.x - o.item.w / 2 < b.x + 126);
  } else if (!actors) {
    drawGroundShadow(ctx, player.x, FLOOR + 6, 27, 0.24);
    drawCharacter(ctx, look, {
      x: player.x, y: FLOOR + 6, height: 196, facing: player.facing,
      pose: { phase: player.phase, walk: player.walk, breath: player.breath },
    });
  }
  // The fox cub (D153), a little nearer than you, so it can be stroked.
  if (fox && !actors) {
    const happy = fox.stroked > 0;
    drawFox(ctx, fox.x, FLOOR + 17, { mode: fox.mode, t, facing: fox.facing, scale: 1.15, happy });
    if (happy) for (let k = 0; k < 3; k++) { const p = (t * 0.7 + k / 3) % 1; heart(ctx, fox.x - 18 + k * 18, FLOOR - 74 - p * 40, 7 * Math.sin(p * Math.PI)); }
  }
  things((o) => o.id !== 'rug' && o.y > FLOOR + 6);
  // A party (D159): everybody there, in front of your things. They reckon their own places.
  if (actors) { ctx.restore(); actors(ctx); return; }
  if (decor.hold) drawHolding(ctx, decor.hold.item, decor.hold.x, decor.hold.y, t);
  ctx.restore();
  // The clock glows in the dark, so at night it goes on last; by day it slides behind the card.
  const clock = () => drawWallClock(ctx, 544 - camera, 108, now, night?.dark ?? 0);
  if (!night) clock();
  tummy(ctx, 16, { hunger, day, energy, time: now });
  if (night) { nightFalls(ctx, view, room, b.x, night, t, air); clock(); }

  if (ui.mode === 'cupboard') cupboardPanel(ctx, ui, stock, store, view, cupboardSize);
  else if (ui.mode === 'table' && table) drawTablePanel(ctx, view, table);
  else if (ui.mode === 'cook') cookPanel(ctx, ui, stock, store, kitchen, nounOf, view);
  else if (ui.mode === 'morning') morning(ctx, view, day, ui.fellAsleep, ui.arrived, ui.sold);
  else if (decor.panel) drawDecorPanel(ctx, view, { ...decor.panel, look });
  else if (ui.mode === 'desk') drawDesk(ctx, { ui, hands, shown, chosen, view });
}

const ROWS = 9;
function column(ctx, title, items, x, y, w, on, index) {
  text(ctx, title, x, y, { size: 14, weight: 700, colour: on ? INK : MUTED });
  if (!items.length) { text(ctx, 'nothing', x, y + 30, { size: 13, colour: MUTED }); return; }
  const first = on ? Math.max(0, Math.min(index - ROWS + 1, items.length - ROWS)) : 0;
  items.slice(first, first + ROWS).forEach((p, i) => {
    const ry = y + 14 + i * 28;
    const hit = on && first + i === index;
    ctx.fillStyle = hit ? '#FFF1C8' : 'rgba(255,255,255,0.6)';
    roundRect(ctx, x - 6, ry, w, 24, 6); ctx.fill();
    drawProduct(ctx, p, x + 8, ry + 21, 0.62);
    text(ctx, productName(p), x + 24, ry + 17, { size: 12, weight: hit ? 600 : 400 });
  });
  if (items.length > ROWS) text(ctx, `${items.length} things`, x, y + 14 + ROWS * 28 + 14, { size: 11, colour: MUTED });
}

function cupboardPanel(ctx, ui, stock, store, view, size) {
  panel(ctx, 120, 70, view.width - 240, 360);
  column(ctx, 'Carrying', stock, 146, 100, 330, ui.col === 0, ui.index);
  column(ctx, size ? `In the cupboard (${store.length} of ${size})` : 'In the cupboard', store, 506, 100, 330, ui.col === 1, ui.index);
  text(ctx, '← → choose a side  ·  ↑ ↓ choose  ·  Enter to move it  ·  Esc to close',
    view.width / 2, 418, { size: 12, colour: MUTED, align: 'center' });
}

// The kitchen (D115): a search box and everything you could eat or make, what you can have
// now first. Rows scroll to keep the chosen one in view.
const KITCHEN_ROWS = 9;
const MEAL_NAME = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner' };

function cookPanel(ctx, ui, stock, store, kitchen, nounOf, view) {
  const have = new Set([...stock, ...store].map((p) => p.familyId));
  panel(ctx, 110, 30, view.width - 220, 470, 0.97);
  text(ctx, 'Kitchen: what would you like?', 134, 62, { size: 17, weight: 700 });
  text(ctx, 'A snack fills a quarter of your tummy, a meal fills half', view.width - 134, 62, { size: 12, colour: MUTED, align: 'right' });
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, 134, 76, view.width - 268, 30, 6); ctx.fill();
  ctx.strokeStyle = '#DCD2BE'; ctx.lineWidth = 1; ctx.stroke();
  text(ctx, ui.search ? `Search: ${ui.search}|` : 'Type to search, like "jam doughnut", "cheese sandwich" or "breakfast"', 146, 96,
    { size: 13, colour: ui.search ? INK : MUTED });

  if (!kitchen.length) {
    text(ctx, 'Nothing called that. Try fewer letters.', view.width / 2, 260, { size: 14, colour: MUTED, align: 'center' });
  }
  const top = Math.max(0, Math.min(ui.index - KITCHEN_ROWS + 1, kitchen.length - KITCHEN_ROWS));
  const label = (c) => (c.party ? '🎉 For the party:  ' : '') + (c.kind === 'snack'
    ? `${cap(c.name)}   ·   Snack   ·   ${!c.can ? 'you have none' : c.slices ? `${c.slices} slice${c.slices === 1 ? '' : 's'} left` : 'you have one'}`
    : `${c.name}   ·   ${MEAL_NAME[c.recipe.meal]}   ·   ${c.recipe.needs.map((f) => `${have.has(f) ? '\u2714' : '\u2716'} ${nounOf(f)}`).join(', ')}`);
  choices(ctx, kitchen.slice(top, top + KITCHEN_ROWS).map((c) => ({ ...c, text: label(c) })), ui.index - top, 124, 118, view.width - 248, {
    row: 38, muted: (c) => !c.can,
  });
  if (kitchen.length > KITCHEN_ROWS) {
    text(ctx, `${ui.index + 1} of ${kitchen.length}`, view.width - 134, 470, { size: 11, colour: MUTED, align: 'right' });
  }
  text(ctx, '\u2191 \u2193 choose  \u00b7  type to search  \u00b7  Enter to eat or make it  \u00b7  Esc to close',
    view.width / 2, 486, { size: 12, colour: MUTED, align: 'center' });
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function morning(ctx, view, day, fellAsleep, arrived = [], sold = null) {
  ctx.fillStyle = 'rgba(255, 236, 170, 0.5)';
  ctx.fillRect(0, 0, view.width, view.height);
  const van = arrived.length > 0;
  panel(ctx, view.width / 2 - 200, 150, 400, 130 + (van ? 36 : 0) + (sold ? 40 : 0));
  text(ctx, `☀️  Good morning! Day ${day}`, view.width / 2, 200, { size: 24, weight: 700, colour: GOOD, align: 'center' });
  text(ctx, fellAsleep ? 'You fell asleep where you were! Still a bit tired.'
    : 'New people on the street want things today.', view.width / 2, 230, { size: 14, align: 'center', colour: fellAsleep ? BAD : INK });
  if (van) {
    text(ctx, `🚚 The van has been! ${arrived.length > 2 ? `${arrived.length} new things for your home` : `Your ${arrived.join(' and your ')}`}`, view.width / 2, 256, { size: 14, weight: 700, align: 'center' });
    text(ctx, 'In the box under your bed. Press D to decorate', view.width / 2, 276, { size: 12, colour: GOOD, align: 'center' });
  }
  // What the bakery sold of your own recipes yesterday (D157).
  if (sold) {
    const y = van ? 300 : 258;
    text(ctx, `🧁 The bakery sold ${sold.count} of your bakes: +${money(sold.money)}`, view.width / 2, y, { size: 14, weight: 700, align: 'center' });
    text(ctx, `${sold.best} sold the most`, view.width / 2, y + 19, { size: 12, colour: GOOD, align: 'center' });
  }
  text(ctx, 'Press Enter', view.width / 2, (van ? 302 : 262) + (sold ? 40 : 0), { size: 12, colour: MUTED, align: 'center' });
}

const APPS = [
  // The ride app is called Uber, like the real one (D121); inside the game it is still the taxi.
  { id: 'taxi', name: 'Uber', icon: '🚗', colour: '#F2D04A' },
  // Your own car (D141), from the post office after five van rounds.
  { id: 'car', name: 'My car', icon: '🚙', colour: '#E8A06A' },
  { id: 'bustum', name: 'Bustum', icon: '🚌', colour: '#F0A8A0' },
  { id: 'wallet', name: 'Wallet', icon: '👛', colour: '#7FB06A' },
  { id: 'things', name: 'My things', icon: '📝', colour: '#9CC4E8' },
  { id: 'stayaway', name: 'Stay Away', icon: '🏨', colour: '#F4A8C8' },
  { id: 'loyds', name: 'Loyds', icon: '💳', colour: '#7FC4A0' },
  { id: 'homes', name: 'Homes', icon: '🏡', colour: '#B8D88A' },
  { id: 'homeshop', name: 'Big Home Shop', icon: '🛋️', colour: '#C9BDEE' },
  // The season postcards you have and the ones still to find (D150).
  { id: 'postcards', name: 'Postcards', icon: '💌', colour: '#F6C4AE' },
  // The special things to spot on your rides (D153).
  { id: 'spotting', name: 'Spotting book', icon: '🔍', colour: '#B9DDE6' },
  // Your secret bakes and the riddles still to solve (D157).
  { id: 'recipes', name: 'Recipe book', icon: '🧁', colour: '#F8D9A8' },
  // A photo for every mission in your story (D159), for a character who has one.
  { id: 'memories', name: 'Memory book', icon: '📸', colour: '#D9C7F0', story: true },
];
export const phoneApps = (story) => APPS.filter((a) => !a.story || story);
export const TAXI_STOPS = [
  { id: 'street', name: 'The shops' },
  { id: 'park', name: 'Home' },
  { id: 'airport', name: 'The airport' },
];

// The phone, held up on the right of the screen (D89).
export function drawPhone(ctx, { phone, here, purse, reputation, day, hunger, job, stock, letters, view, buses, hotels, bank, home = 'caravan', euros = 0, car = null, homeShop = null, postcards = null, spotting = null, recipes = null, memories = null, story = false }) {
  ctx.fillStyle = 'rgba(28, 24, 18, 0.35)';
  ctx.fillRect(0, 0, view.width, view.height);
  const x = view.width - 330, y = 30, w = 270, h = 480;
  ctx.fillStyle = '#1E1E22';
  roundRect(ctx, x, y, w, h, 34); ctx.fill();
  ctx.fillStyle = '#F7F4EC';
  roundRect(ctx, x + 12, y + 40, w - 24, h - 80, 16); ctx.fill();
  ctx.fillStyle = '#44464B';
  roundRect(ctx, x + w / 2 - 30, y + 16, 60, 8, 4); ctx.fill();
  const ix = x + 28, iw = w - 56;
  const title = (s) => text(ctx, s, x + w / 2, y + 74, { size: 17, weight: 700, align: 'center' });

  if (!phone.app) {
    const PHONE_APPS = phoneApps(story);
    title('My phone');
    // The apps share the screen: more apps, slimmer rows.
    const row = Math.min(48, Math.floor((h - 128) / PHONE_APPS.length)), tall = row - 6;
    PHONE_APPS.forEach((a, i) => {
      const ay = y + 88 + i * row;
      const on = i === phone.index;
      ctx.fillStyle = a.colour;
      roundRect(ctx, ix, ay, iw, tall, 14); ctx.fill();
      if (on) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); }
      text(ctx, a.icon, ix + 38, ay + tall / 2 + 8, { size: Math.min(22, tall), align: 'center' });
      text(ctx, a.name, ix + 76, ay + tall / 2 + 6, { size: Math.min(17, tall - 5), weight: on ? 700 : 500 });
    });
  } else if (phone.app === 'taxi') {
    title('🚗  Uber');
    text(ctx, `A ride costs ${money(TAXI_FARE)}. You have ${money(purse)}.`, x + w / 2, y + 100, { size: 12, colour: MUTED, align: 'center' });
    TAXI_STOPS.forEach((s, i) => {
      const sy = y + 120 + i * 60;
      const on = i === phone.index;
      ctx.fillStyle = on ? '#FFF1C8' : '#FFFFFF';
      roundRect(ctx, ix, sy, iw, 48, 10); ctx.fill();
      if (on) { ctx.strokeStyle = '#C89A2A'; ctx.lineWidth = 2; ctx.stroke(); }
      text(ctx, s.name, ix + 14, sy + 22, { size: 15, weight: 600 });
      text(ctx, s.id === here ? "You're here" : 'Enter to go', ix + 14, sy + 40, { size: 11, colour: MUTED });
    });
  } else if (phone.app === 'car' && car) {
    title('🚙  My car');
    if (!car.has) {
      text(ctx, 'No car yet!', x + w / 2, y + 130, { size: 17, weight: 700, align: 'center' });
      text(ctx, 'Do 5 van rounds at the post office', x + w / 2, y + 160, { size: 12, align: 'center' });
      text(ctx, 'and they give you a car for free.', x + w / 2, y + 178, { size: 12, align: 'center' });
      text(ctx, `Van rounds: ${Math.min(car.rounds, 5)} of 5`, x + w / 2, y + 214, { size: 15, weight: 700, colour: GOOD, align: 'center' });
    } else {
      text(ctx, 'Where to? Enter to drive there', x + w / 2, y + 100, { size: 12, colour: MUTED, align: 'center' });
      car.stops.forEach((s, i) => {
        const sy = y + 110 + i * 36, on = i === phone.index;
        ctx.fillStyle = on ? '#FCE3CF' : '#FFFFFF';
        roundRect(ctx, ix, sy, iw, 31, 10); ctx.fill();
        if (on) { ctx.strokeStyle = '#C0703A'; ctx.lineWidth = 2; ctx.stroke(); }
        text(ctx, s.name, ix + 14, sy + 21, { size: 14, weight: 600 });
        if (s.id === car.here) text(ctx, "You're here", ix + iw - 12, sy + 21, { size: 11, colour: MUTED, align: 'right' });
      });
      // The car's petrol or battery, and its tyres (D142, D143).
      if (car.car) {
        const worn = car.car.tyres < 0.3;
        text(ctx, `${car.car.electric ? '🔋 Battery' : '⛽ Petrol'} ${Math.round(car.car.fuel * 100)}%${car.car.pluggedAt != null ? ' 🔌' : ''}   🛞 Tyres ${worn ? 'worn!' : 'good'}`, x + w / 2, y + 362,
          { size: 11, weight: 700, colour: worn || car.car.fuel < 0.25 ? BAD : GOOD, align: 'center' });
      }
      const last = car.fines[car.fines.length - 1];
      text(ctx, `Fines: ${car.fines.length}${last ? `  ·  last: ${last.reason}` : ''}`, x + w / 2, y + 344, { size: 10, colour: last ? BAD : MUTED, align: 'center' });
    }
  } else if (phone.app === 'bustum') {
    // Bus and train times (D120, D124): the next from each stop, and which are late.
    title('🚌  Bustum');
    const tabW = (iw - 8) / 3;
    [['bus', '🚌 Bus'], ['train', '🚆 Train'], ['plane', '✈️ Plane']].forEach(([kind, label], i) => {
      const on = buses.kind === kind, tx = ix + i * (tabW + 4);
      ctx.fillStyle = on ? '#F0A8A0' : '#E8E2D4';
      roundRect(ctx, tx, y + 88, tabW, 24, 12); ctx.fill();
      text(ctx, label, tx + tabW / 2, y + 105, { size: 11, weight: on ? 700 : 500, align: 'center' });
    });
    text(ctx, '← → to switch', x + w / 2, y + 128, { size: 10, colour: MUTED, align: 'center' });
    const none = { bus: 'No more buses today', train: 'No more trains today', plane: 'No more flights today' };
    let ly = y + 150;
    for (const stop of buses.stops) {
      text(ctx, `${stop.from} → ${stop.to}`, ix, ly, { size: 11, weight: 700 });
      ly += 20;
      if (!stop.next.length) { text(ctx, none[buses.kind], ix + 4, ly, { size: 12, colour: MUTED }); ly += 20; }
      for (const b of stop.next) {
        text(ctx, b.time, ix + 4, ly, { size: 13, weight: 700 });
        text(ctx, b.late ? `Late: ${buses.why}` : 'On time', ix + 78, ly, { size: 11, colour: b.late ? BAD : GOOD });
        ly += 20;
      }
      ly += 8;
    }
  } else if (phone.app === 'wallet') {
    // Two purses (D134): pounds, and euros for abroad, and swapping between them.
    title('👛  Wallet');
    const half = (iw - 8) / 2;
    [['Purse', money(purse), '#7FB06A'], ['E-purse', `€${euros.toFixed(2)}`, '#6FA0D8']].forEach(([k, v, c], i) => {
      ctx.fillStyle = c;
      roundRect(ctx, ix + i * (half + 8), y + 88, half, 54, 10); ctx.fill();
      text(ctx, k, ix + i * (half + 8) + 10, y + 106, { size: 11, weight: 700, colour: '#FFFFFF' });
      text(ctx, v, ix + i * (half + 8) + 10, y + 131, { size: 15, weight: 800, colour: '#FFFFFF' });
    });
    // A Boss's line carries their training too (D140), so it shrinks to fit the screen.
    const jobLine = `Job: ${job ?? 'none yet'}`;
    let size = 11;
    for (; size > 8; size -= 0.5) { ctx.font = `400 ${size}px ui-sans-serif, system-ui, sans-serif`; if (ctx.measureText(jobLine).width <= iw) break; }
    text(ctx, jobLine, x + w / 2, y + 160, { size, colour: MUTED, align: 'center' });
    text(ctx, `Swap money (${money(SWAP_FEE)} fee, free at the airport)`, x + w / 2, y + 180, { size: 10, weight: 700, align: 'center' });
    SWAPS.forEach((s, i) => {
      const sy = y + 188 + i * 34, on = i === phone.index;
      ctx.fillStyle = on ? '#E3F2D8' : '#FFFFFF';
      roundRect(ctx, ix, sy, iw, 30, 8); ctx.fill();
      if (on) { ctx.strokeStyle = GOOD; ctx.lineWidth = 2; ctx.stroke(); }
      const [a, b] = s.toEuros ? [money(s.pounds), `€${s.euros.toFixed(2)}`] : [`€${s.euros.toFixed(2)}`, money(s.pounds)];
      text(ctx, `${a}  →  ${b}`, x + w / 2, sy + 20, { size: 13, weight: on ? 700 : 500, align: 'center' });
    });
  } else if (phone.app === 'things') {
    title('📝  My things');
    const lines = [
      ...stock.slice(0, 9).map((p) => productName(p)),
      ...(stock.length > 9 ? [`…and ${stock.length - 9} more`] : []),
      ...letters.map((l) => `✉ ${l.address}`),
    ];
    if (!lines.length) text(ctx, 'Nothing yet', x + w / 2, y + 120, { size: 13, colour: MUTED, align: 'center' });
    lines.slice(0, 13).forEach((s, i) => text(ctx, s, ix, y + 108 + i * 22, { size: 12 }));
  } else if (phone.app === 'stayaway') {
    // Stay Away (D130): every hotel and how busy it is, then the rooms and their prices.
    title(hotels.chosen ? `🏨  ${hotels.chosen.name}` : '🏨  Stay Away');
    const rows = hotels.chosen ? hotels.chosen.rooms : hotels.list;
    text(ctx, hotels.chosen ? `${hotels.chosen.busy ? 'Busy' : 'Quiet'}, ${hotels.chosen.guests}` : hotels.booked ?? 'Pick a hotel, then how many nights',
      x + w / 2, y + 98, { size: 11, colour: MUTED, align: 'center' });
    if (hotels.chosen) drawNights(ctx, x + w / 2, y + 110, hotels.chosen.nights, hotels.chosen.max, iw);
    rows.forEach((r, i) => {
      const ry = y + (hotels.chosen ? 162 : 110) + i * 56, on = i === phone.index;
      ctx.fillStyle = on ? '#FFE3EE' : '#FFFFFF';
      roundRect(ctx, ix, ry, iw, 48, 10); ctx.fill();
      if (on) { ctx.strokeStyle = '#E0457B'; ctx.lineWidth = 2; ctx.stroke(); }
      text(ctx, r.name, ix + 12, ry + 21, { size: 14, weight: 700 });
      text(ctx, r.note, ix + 12, ry + 39, { size: 10, colour: r.busy ? BAD : MUTED });
      if (r.price != null) text(ctx, money(r.price), ix + iw - 12, ry + 30, { size: 16, weight: 800, align: 'right' });
    });
  }
  if (phone.app === 'homes') {
    // Homes (D133): what is for sale and what is coming, with pictures; you buy at the estate agent.
    title('🏡  Homes');
    text(ctx, 'Buy at the estate agent on the High Street', x + w / 2, y + 96, { size: 10, colour: MUTED, align: 'center' });
    // The homes for sale, and the next step up the ladder to aim for.
    const rows = [...FOR_SALE.map((id) => ({ id, ...HOMES[id] })), { ...COMING_SOON[0], soon: true }];
    rows.forEach((r, i) => {
      const ry = y + 106 + i * 50;
      ctx.fillStyle = r.id === home ? '#E3F2D8' : '#FFFFFF';
      roundRect(ctx, ix, ry, iw, 45, 10); ctx.fill();
      if (r.soon) text(ctx, '🏢', ix + 30, ry + 31, { size: 22, align: 'center' });
      else mobileHome(ctx, ix + 34, ry + 38, { scale: 0.13, trim: r.place === 'seaside' ? '#2C7AB8' : '#4A8FD9' });
      text(ctx, r.short ?? r.name, ix + 64, ry + 18, { size: 12, weight: 700, colour: r.soon ? MUTED : INK });
      text(ctx, r.id === home ? 'Your home ✓' : r.soon ? 'Coming soon' : r.where, ix + 64, ry + 35, { size: 10, colour: r.id === home ? GOOD : MUTED });
      text(ctx, money(r.price), ix + iw - 10, ry + 28, { size: 14, weight: 800, align: 'right', colour: r.soon ? MUTED : INK });
    });
  }
  if (homeShop) {
    title('🛋️  Big Home Shop');
    drawHomeShopApp(ctx, { x: ix, y: y + 92, w: iw, app: homeShop, index: phone.index });
  }
  if (postcards) {
    title('💌  Postcards');
    drawPostcardApp(ctx, { x: ix, y: y + 92, w: iw, ...postcards });
  }
  if (spotting) {
    title('🔍  Spotting book');
    drawSpottingApp(ctx, { x: ix, y: y + 88, w: iw, ...spotting });
  }
  if (memories) {
    title('📸  Memory book');
    drawMemoryBook(ctx, { x: ix, y: y + 86, w: iw, ...memories });
  }
  if (recipes) {
    title('🧁  Recipe book');
    drawRecipesApp(ctx, { x: ix, y: y + 88, w: iw, ...recipes });
  }
  if (phone.app === 'loyds') {
    // Loyds (D131) and E-Loyds (D135): each card, what you owe on it, and paying it back.
    title('💳  Loyds');
    bank.cards.forEach((c, i) => {
      const cy = y + 86 + i * 68;
      ctx.fillStyle = !c.works ? '#7A7A7A' : i ? '#2C5A8C' : '#1F6B4A';
      roundRect(ctx, ix, cy, iw, 62, 12); ctx.fill();
      text(ctx, c.name, ix + 14, cy + 20, { size: 11, weight: 700, colour: '#FFFFFF' });
      text(ctx, c.works ? `stops over ${c.limit}` : 'Stopped: pay back', ix + iw - 14, cy + 20, { size: 10, weight: 700, colour: '#FFFFFF', align: 'right' });
      ctx.fillStyle = '#E8C46A'; ctx.fillRect(ix + iw - 40, cy + 32, 26, 18);
      text(ctx, `You owe ${c.owed}`, ix + 14, cy + 48, { size: 16, weight: 800, colour: '#FFFFFF' });
    });
    if (bank.stay) text(ctx, bank.stay, x + w / 2, y + 236, { size: 10, colour: MUTED, align: 'center' });
    bank.rows.forEach((r, i) => {
      const ry = y + 248 + i * 38, on = i === phone.index;
      ctx.fillStyle = on ? '#DDF2E6' : '#FFFFFF';
      roundRect(ctx, ix, ry, iw, 32, 10); ctx.fill();
      if (on) { ctx.strokeStyle = '#1F6B4A'; ctx.lineWidth = 2; ctx.stroke(); }
      text(ctx, r, x + w / 2, ry + 21, { size: 13, weight: 700, align: 'center' });
    });
  }
  if (phone.message) text(ctx, phone.message, x + w / 2, y + h - 68, { size: 12, weight: 600, colour: BAD, align: 'center' });
  const keys = hotels?.chosen ? '← → nights  ·  ↑ ↓ room  ·  Enter book' : phone.app === 'wallet' ? '↑ ↓  ·  Enter to swap  ·  Esc back'
    : phone.app ? 'Esc: back' : '↑ ↓ Enter  ·  P to put away';
  text(ctx, keys, x + w / 2, y + h - 18, { size: 11, colour: '#C8C8CC', align: 'center' });
}
