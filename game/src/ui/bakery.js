// The bakery kitchen (D117): the recipe board, the order ticket, four bowls, the oven with its
// golden zone, and a shelf of what you have baked. Drawing only; the rules are in
// engine/bakery.js and engine/office.js.

import { drawCharacter } from '../art/character.js';
import { drawGroundShadow } from '../art/effects.js';
import { drawProduct } from '../art/product.js';
import { MAX_MISTAKES, SHIFTS } from '../engine/office.js';
import { BAKES, INGREDIENTS, ZONE, heatAt, bakeOf } from '../engine/bakery.js';
import { FAMILIES } from '../../data/products.js';
import { BOSS_LOOK, BODYGUARD_LOOK } from '../../data/jobs.js';
import { panel } from './hud.js';
import { roundRect, text, bubble } from './office.js';

const MUTED = '#6B6257';
const BAD = '#B5392F';
const GOOD = '#1F7A5A';
const FLOOR = 430;
const TABLE = FLOOR - 70;
const bowlX = (i) => 150 + i * 104;
const OVEN = { x: 588, y: FLOOR - 196, w: 170, h: 196 };
const BAR = { x: OVEN.x + 14, y: OVEN.y + 16, w: OVEN.w - 28, h: 16 };

// What a bake looks like: its bakery product's shape, in its flavour's colour.
function picture(bake) {
  const family = FAMILIES.find((f) => f.id === bake.familyId);
  const variant = family.variants.find((v) => v.name === bake.variant) ?? family.variants[0];
  return { shape: family.shape, colour: variant.colour };
}

export function drawBaking(ctx, { work, job, look, view, t }) {
  ctx.fillStyle = '#F4E6D2';
  ctx.fillRect(0, 0, view.width, FLOOR);
  ctx.fillStyle = work.signColour;
  ctx.fillRect(0, 0, view.width, 8);
  ctx.fillStyle = '#D9C3A5';
  ctx.fillRect(0, FLOOR, view.width, view.height - FLOOR);

  recipeBoard(ctx);
  hud(ctx, work, job, view);
  shelf(ctx, work.shelf);
  if (work.order) ticket(ctx, work.order);

  drawGroundShadow(ctx, 70, FLOOR + 4, 24, 0.22);
  drawCharacter(ctx, look, { x: 70, y: FLOOR + 4, height: 186, facing: 1, pose: { breath: t * 2 } });
  const cross = work.scold?.t > 0;
  const shake = cross ? Math.sin(t * 40) * 3 : 0;
  // As Boss (D138) you run the place: the old boss and the bodyguard step aside.
  if (!job.boss) {
    drawCharacter(ctx, BOSS_LOOK, { x: 820 + shake, y: FLOOR + 4, height: 192, facing: -1, pose: { breath: t * 2 }, mood: cross ? 'cross' : undefined });
    drawCharacter(ctx, BODYGUARD_LOOK, { x: 905, y: FLOOR + 4, height: 192, facing: -1, pose: { breath: t * 2 + 2 } });
  }

  ctx.fillStyle = '#B98B5E';
  ctx.fillRect(120, TABLE, 440, 14);
  ctx.fillStyle = '#9C7248';
  ctx.fillRect(134, TABLE + 14, 12, FLOOR - TABLE - 14);
  ctx.fillRect(534, TABLE + 14, 12, FLOOR - TABLE - 14);
  if (work.order) work.order.bowls.forEach((b, i) => bowl(ctx, b, i, work.order, work.flash?.bowl === i ? work.flash : null));
  oven(ctx, work, t);

  if (cross) bubble(ctx, job.boss ? 90 : 820, 200, work.scold.text, { max: 280, cross: true });
  if (work.order && !work.bell) {
    const words = work.phase === 'oven'
      ? 'Watch the heat. Press Space when it is in the golden zone!'
      : 'Check the recipe board, then press 1, 2, 3 or 4 to put each thing in';
    panel(ctx, 130, FLOOR + 40, 620, 40);
    text(ctx, words, 440, FLOOR + 65, { size: 14, weight: 600, align: 'center' });
  }
}

// Every bake and its two ingredients, like the sorting guide on the post office wall.
function recipeBoard(ctx) {
  const x = 20, y = 22, w = 312, h = 40 + BAKES.length * 19;
  ctx.fillStyle = 'rgba(40, 34, 26, 0.12)';
  ctx.fillRect(x + 4, y + 5, w, h);
  ctx.fillStyle = '#FFFDF4';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#8C4A2A';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 6, 5, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'Recipes', x + 14, y + 28, { size: 15, weight: 700 });
  BAKES.forEach((b, i) => {
    text(ctx, b.name, x + 14, y + 50 + i * 19, { size: 12, weight: 700 });
    text(ctx, b.needs.map((n) => INGREDIENTS[n]).join(' + '), x + 162, y + 50 + i * 19, { size: 12, colour: MUTED });
  });
}

function hud(ctx, work, job, view) {
  const shift = SHIFTS.bake;
  const x = view.width - 290;
  panel(ctx, x, 14, 274, 100);
  text(ctx, `Baking  ·  Order ${Math.min(work.served + 1, shift.size)} of ${shift.size}`, x + 16, 40, { size: 15, weight: 600 });
  text(ctx, `Mistakes: ${job.mistakes} of ${MAX_MISTAKES}`, x + 16, 64, { size: 13, weight: 600, colour: job.mistakes >= 7 ? BAD : MUTED });
  const s = Math.floor(work.seconds);
  text(ctx, `Time: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, x + 16, 86, { size: 13, colour: MUTED });
  text(ctx, 'Esc: go home early (half pay)', x + 16, 106, { size: 11, colour: MUTED });
}

// The order ticket pinned up: what to bake, with its picture.
function ticket(ctx, order) {
  const bake = bakeOf(order);
  const x = 340, y = 22, w = 240, h = 110;
  ctx.fillStyle = 'rgba(40, 34, 26, 0.15)';
  ctx.fillRect(x + 4, y + 5, w, h);
  ctx.fillStyle = '#FFF6D8';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#C0262E';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 6, 5, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'ORDER', x + 16, y + 30, { size: 12, weight: 700, colour: MUTED });
  text(ctx, bake.name, x + 16, y + 58, { size: 20, weight: 800 });
  const done = order.added.length;
  text(ctx, `${done} of ${bake.needs.length} in the bowl`, x + 16, y + 86, { size: 12, colour: done ? GOOD : MUTED });
  drawProduct(ctx, picture(bake), x + w - 44, y + 74, 1.6);
}

// A shelf of everything baked so far this shift.
function shelf(ctx, baked) {
  const x = 600, y = 175;
  ctx.fillStyle = '#B98B5E';
  ctx.fillRect(x - 10, y, 350, 8);
  baked.forEach((id, i) => {
    const bake = BAKES.find((b) => b.id === id);
    drawProduct(ctx, picture(bake), x + 12 + i * 33, y - 4, 0.9);
  });
}

const BOWL_COLOUR = {
  dough: '#EED9AE', pastry: '#F2DDB0', cakemix: '#F6E3B8', jam: '#C0262E', chocolate: '#5A3420',
  butter: '#F6DC6A', sausage: '#B5654A', meat: '#7A3E24', icing: '#F7C6DA', candles: '#7FB3DD',
  seeds: '#A88452',
};

// A mixing bowl with its number and what is in it. Once it has gone in the mix it gets a tick;
// it lights green or red for a moment after a press.
function bowl(ctx, ingredient, i, order, flash) {
  const x = bowlX(i), cx = x + 45;
  const used = order.added.includes(ingredient);
  ctx.fillStyle = BOWL_COLOUR[ingredient];
  ctx.beginPath(); ctx.ellipse(cx, TABLE - 26, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = flash ? (flash.good ? '#7FC49A' : '#E08A80') : '#E9EEF2';
  ctx.beginPath();
  ctx.moveTo(x + 6, TABLE - 26);
  ctx.quadraticCurveTo(cx, TABLE + 14, x + 84, TABLE - 26);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFFDF4';
  roundRect(ctx, x + 4, TABLE - 92, 82, 52, 6); ctx.fill();
  text(ctx, String(i + 1), cx, TABLE - 68, { size: 20, weight: 800, colour: '#8C4A2A', align: 'center' });
  text(ctx, INGREDIENTS[ingredient], cx, TABLE - 49, { size: 11, weight: 700, align: 'center', colour: flash ? (flash.good ? GOOD : BAD) : '#2B2620' });
  if (used) text(ctx, '✔', x + 76, TABLE - 74, { size: 16, weight: 800, colour: GOOD, align: 'center' });
}

// The oven: a heat bar with the golden zone marked, and through the glass door the bake
// going from pale to golden to dark.
function oven(ctx, work, t) {
  const { x, y, w, h } = OVEN;
  ctx.fillStyle = '#5B5E66';
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.fillStyle = '#3B3D43';
  roundRect(ctx, x + 14, y + 52, w - 28, h - 70, 8); ctx.fill();
  const baking = work.phase === 'oven' && work.order;
  const heat = baking ? heatAt(work.oven) : 0;

  ctx.fillStyle = '#2B2620';
  ctx.fillRect(BAR.x, BAR.y, BAR.w, BAR.h);
  if (work.order) {
    ctx.fillStyle = '#F2B33A';
    ctx.fillRect(BAR.x + BAR.w * work.order.zoneFrom, BAR.y, BAR.w * ZONE, BAR.h);
  }
  ctx.fillStyle = heat > (work.order?.zoneFrom ?? 1) + ZONE ? '#E0553A' : '#F7E7C4';
  ctx.fillRect(BAR.x, BAR.y + 5, BAR.w * heat, BAR.h - 10);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(BAR.x + BAR.w * heat - 1.5, BAR.y - 4, 3, BAR.h + 8);
  text(ctx, 'golden', BAR.x + BAR.w * ((work.order?.zoneFrom ?? 0.6) + ZONE / 2), BAR.y + 30,
    { size: 10, weight: 700, colour: '#F2B33A', align: 'center' });

  if (baking) {
    ctx.fillStyle = `rgba(255, 140, 40, ${0.25 + 0.4 * heat + 0.05 * Math.sin(t * 8)})`;
    roundRect(ctx, x + 14, y + 52, w - 28, h - 70, 8); ctx.fill();
    const bake = picture(bakeOf(work.order));
    // Pale when raw, its own colour when golden, near black when burnt.
    const tone = heat < work.order.zoneFrom ? '#F3E6C8' : heat > work.order.zoneFrom + ZONE ? '#3A2418' : bake.colour;
    drawProduct(ctx, { shape: bake.shape, colour: tone }, x + w / 2, y + h - 40, 1.8);
  }
  if (work.out) {
    const label = { golden: 'Golden!', raw: 'Raw!', burnt: 'Burnt!' }[work.out.result];
    text(ctx, label, x + w / 2, y - 12, { size: 20, weight: 800, align: 'center', colour: work.out.result === 'golden' ? GOOD : BAD });
  }
}
