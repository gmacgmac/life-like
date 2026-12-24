// The bakery kitchen (D117, D157): the recipe board, the order ticket, four big bowls, the oven
// with its golden zone, and the shelves filling up with what you have baked. After a shift it is
// where you try a secret bake. Drawing only; the rules are in engine/bakery.js, engine/office.js
// and engine/recipebook.js.

import { drawProduct } from '../art/product.js';
import { drawPantry } from '../art/baking.js';
import { steam } from '../art/food.js';
import { halo } from '../art/scenery.js';
import { SHIFTS } from '../engine/office.js';
import { BAKES, INGREDIENTS, ZONE, heatAt, bakeOf } from '../engine/bakery.js';
import { FAMILIES } from '../../data/products.js';
import { FLOOR, WOOD, PLUM, GOOD, BAD, workWalls, workWindow, hangingLamps, evening, person, bosses, shiftSlip, write, badge } from '../art/workroom.js';
import { SHADOW, alpha, mix, lighter, darker, rr, dot, ball, fade, sprite, grain } from '../art/paint.js';
import { paper } from './card.js';
import { bubble } from './office.js';
import { drawGo } from './recipes.js';

const SOFT = '#75668A', TABLE = FLOOR - 74, YOU = 66;
const bowlX = (i) => 178 + i * 104;
const OVEN = { x: 578, y: FLOOR - 200, w: 180, h: 204 };
const BAR = { x: OVEN.x + 20, y: OVEN.y + 19, w: OVEN.w - 40, h: 14 };
const LAMPS = [345, 824];
const SHELVES = { x: 582, w: 200, rows: [104, 164] };

// What a bake looks like: its bakery product's shape, in its flavour's colour.
function picture(bake) {
  const family = FAMILIES.find((f) => f.id === bake.familyId), variant = family.variants.find((v) => v.name === bake.variant) ?? family.variants[0];
  return { shape: family.shape, colour: variant.colour };
}

export function drawBaking(ctx, { work, job, look, view, t, air, go }) {
  workWalls(ctx, view, work.signColour);
  workWindow(ctx, { x: 860, y: 58, w: 80, h: 100 }, air);
  if (!go) recipeBoard(ctx);
  shelves(ctx, work.shelf);
  if (work.order) ticket(ctx, work.order);
  hangingLamps(ctx, view, LAMPS);
  evening(ctx, view, LAMPS, air.time);

  bosses(ctx, { job, work, t });
  // The oven is hot while the order cooks, or while your own bake does.
  const cooking = go?.stage === 'oven' ? { heat: go.oven, zoneFrom: go.zoneFrom } : work.phase === 'oven' && work.order ? { heat: work.oven, zoneFrom: work.order.zoneFrom, bake: picture(bakeOf(work.order)) } : null;
  oven(ctx, cooking, work.order?.zoneFrom ?? go?.zoneFrom ?? 0.6, work.out, t);
  person(ctx, look, YOU, t, { mood: go?.result?.fresh ? 'glad' : undefined });
  table(ctx);
  if (work.order) work.order.bowls.forEach((id, i) => bowl(ctx, id, i, work.order, work.flash?.bowl === i ? work.flash : null));

  if (go?.stage === 'oven') go.picked.forEach((id, i) => drawPantry(ctx, id, 270 + i * 130, TABLE - 24, 1.5));
  if (go) { drawGo(ctx, view, go, t); return; }
  if (work.scold?.t > 0) bubble(ctx, job.boss ? 110 : 826, 206, work.scold.text, { max: 280, cross: true });
  if (work.order && !work.bell) paper(ctx, view, FLOOR + 14, work.phase === 'oven' ? 'Watch the heat! Press Space when it is in the golden part' : 'Check the recipe board, then press 1, 2, 3 or 4 to put each thing in', { h: 38, tone: work.phase === 'oven' ? 'peach' : 'cream' });
  shiftSlip(ctx, view, `Baking ${Math.min(work.served + 1, SHIFTS.bake.size)} of ${SHIFTS.bake.size}`, { work, job });
}

// Every bake with its picture and its two things, chalked up on the wall.
function recipeBoard(ctx) {
  const x = 18, y = 32, w = 318, h = 202;
  sprite(ctx, 'bake-board', x - 12, y - 10, w + 24, h + 30, (c) => {
    c.translate(12, 10);
    rr(c, 0, 5, w, h, 18, alpha(SHADOW, 0.32)); rr(c, 0, 0, w, h, 18, fade(c, 0, 0, 0, h, lighter(WOOD, 0.35), WOOD));
    rr(c, 8, 8, w - 16, h - 16, 12, fade(c, 0, 8, 0, h, '#6F8F88', '#587A76')); grain(c, w, h, 5, 0.04);
    write(c, 'Recipes', w / 2, 29, { size: 15, weight: 800, colour: '#FFF6D8', align: 'center' });
  });
  BAKES.forEach((b, i) => {
    const ry = y + 48 + i * 19.4;
    drawProduct(ctx, picture(b), x + 27, ry + 4, 0.44);
    write(ctx, b.name, x + 44, ry, { size: 12, colour: '#FFFDF6', most: 112 });
    write(ctx, b.needs.map((n) => INGREDIENTS[n]).join(' + '), x + 164, ry, { size: 11.5, weight: 600, colour: '#FFE7B4', most: 140 });
  });
}

// The order, pinned up: what to bake, and a place for each thing as it goes in the bowl.
function ticket(ctx, order) {
  const bake = bakeOf(order), x = 352, y = 76, w = 206, h = 148;
  sprite(ctx, 'bake-ticket', x - 10, y - 14, w + 20, h + 32, (c) => {
    c.translate(10, 14); rr(c, 1, 5, w, h, 16, alpha(SHADOW, 0.3)); rr(c, 0, 0, w, h, 16, fade(c, 0, 0, 0, h, '#FFFBEC', '#FFEFCB'));
    c.setLineDash([5, 4]); c.strokeStyle = alpha('#D9A860', 0.6); c.lineWidth = 1.4; rr(c, 6, 6, w - 12, h - 12, 11); c.stroke(); c.setLineDash([]);
    ball(c, w / 2, 0, 7, '#F08F9E');
  });
  write(ctx, 'Please bake', x + 18, y + 30, { size: 12, weight: 600, colour: SOFT });
  write(ctx, bake.name, x + 18, y + 54, { size: 18, weight: 800, most: w - 86 });
  drawProduct(ctx, picture(bake), x + w - 40, y + 62, 1.35);
  bake.needs.forEach((_, k) => {
    const cx = x + 58 + k * 90, cy = y + 104, got = order.added[k];
    dot(ctx, cx, cy, 27, got ? '#D9F3E4' : alpha('#D9A860', 0.18)); ctx.strokeStyle = got ? '#7CCBA6' : alpha('#C08E50', 0.55); ctx.lineWidth = 2; if (!got) ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.arc(cx, cy, 27, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    if (got) drawPantry(ctx, got, cx, cy, 0.86); else write(ctx, '?', cx, cy + 8, { size: 22, colour: alpha('#A87A44', 0.6), align: 'center' });
  });
  write(ctx, '+', x + 103, y + 112, { size: 20, colour: '#C08E50', align: 'center' });
}

// Two boards that fill up with everything baked so far this shift.
function shelves(ctx, baked) {
  const { x, w, rows } = SHELVES;
  sprite(ctx, 'bake-shelves', x - 10, rows[0] - 60, w + 20, 144, (c) => {
    c.translate(10, 60);
    rr(c, -6, -54, w + 12, 128, 16, alpha(SHADOW, 0.2)); rr(c, -6, -58, w + 12, 128, 16, fade(c, 0, -58, 0, 70, lighter(WOOD, 0.4), WOOD)); rr(c, 2, -50, w - 4, 112, 11, fade(c, 0, -50, 0, 62, '#FFF3E0', '#F6DCC4'));
    for (const y of rows) { const at = y - rows[0]; c.fillStyle = fade(c, 0, at - 50, 0, at - 38, alpha(SHADOW, 0.15), alpha(SHADOW, 0)); c.fillRect(2, at - 50, w - 4, 12); rr(c, -1, at, w + 2, 9, 4.5, fade(c, 0, at, 0, at + 9, '#FFFBF2', '#E6CCB4')); }
  });
  baked.forEach((id, i) => {
    const px = x + 22 + (i % 5) * 39, y = rows[Math.floor(i / 5)];
    dot(ctx, px, y, 15, alpha(SHADOW, 0.22), 2.8); drawProduct(ctx, picture(BAKES.find((b) => b.id === id)), px, y, 1.05);
  });
}

function table(ctx) {
  const x = 116, w = 440, h = FLOOR + 5 - TABLE;
  sprite(ctx, 'bake-table', x - 12, TABLE - 10, w + 24, h + 24, (c) => {
    c.translate(12, 10); dot(c, w / 2, h, w / 2, alpha(SHADOW, 0.28), 7);
    rr(c, 10, 8, w - 20, h - 8, [4, 4, 14, 14], fade(c, 0, 0, 0, h, lighter(WOOD, 0.25), WOOD));
    rr(c, -4, 0, w + 8, 15, 7.5, fade(c, 0, 0, 0, 15, '#FFFBF2', '#E9CDB2')); c.fillStyle = fade(c, 0, 15, 0, 26, alpha(SHADOW, 0.2), alpha(SHADOW, 0)); c.fillRect(10, 15, w - 20, 11);
    // A dusting of flour.
    for (const [fx, r] of [[118, 9], [222, 12], [326, 8]]) dot(c, fx, 6, r, 'rgba(255,255,255,0.9)', 2);
  });
}

const BOWLS = ['#F6A6B4', '#8FC9E6', '#F8CF7E', '#A9D9B4'];
// A mixing bowl heaped with one thing, and its number and name on the front of the table. It
// lights up for a moment after a press, and has a tick once it is in the mix.
function bowl(ctx, id, i, order, flash) {
  const x = bowlX(i), y = TABLE, used = order.added.includes(id), colour = flash && !flash.good ? '#F08F9E' : BOWLS[i];
  if (flash) { ctx.save(); ctx.globalAlpha = Math.min(1, flash.t * 2.5); halo(ctx, x, y - 34, 78, flash.good ? '#A9F0C4' : '#FF9DAC', 0.9); ctx.restore(); }
  dot(ctx, x, y + 3, 34, alpha(SHADOW, 0.24), 4);
  dot(ctx, x, y - 43, 43, darker(colour, 0.22), 9);
  drawPantry(ctx, id, x, y - 58, 1.36);
  ctx.fillStyle = fade(ctx, x - 44, 0, x + 44, 0, lighter(colour, 0.5), colour, darker(colour, 0.2));
  ctx.beginPath(); ctx.moveTo(x - 45, y - 45); ctx.quadraticCurveTo(x, y - 27, x + 45, y - 45); ctx.quadraticCurveTo(x + 40, y + 2, x + 17, y + 2); ctx.lineTo(x - 17, y + 2); ctx.quadraticCurveTo(x - 40, y + 2, x - 45, y - 45); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 43, y - 43); ctx.quadraticCurveTo(x, y - 26, x + 43, y - 43); ctx.stroke();
  const ty = y + 24;
  rr(ctx, x - 47, ty + 2, 94, 34, 12, alpha(SHADOW, 0.22)); rr(ctx, x - 47, ty, 94, 34, 12, used ? '#D9F3E4' : flash && !flash.good ? '#FBD3D8' : '#FFFDF6');
  badge(ctx, x - 31, ty + 17, i + 1, 11, used ? '#5FBE92' : '#F2B84B');
  write(ctx, INGREDIENTS[id].replace('Meat and gravy', 'Meat, gravy'), x - 14, ty + 21.5, { size: 13, colour: used ? GOOD : PLUM, most: 57 });
  if (used) { ctx.strokeStyle = '#5BB98C'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x + 21, y - 80); ctx.lineTo(x + 29, y - 71); ctx.lineTo(x + 44, y - 91); ctx.stroke(); }
}

// A round old range. The bar on top fills with heat, with the golden part marked; through its
// glass door the bake goes from pale to golden to dark. `bake` is left out for a secret one.
function oven(ctx, cooking, zoneFrom, out, t) {
  const { x, y, w, h } = OVEN, heat = cooking ? heatAt(cooking.heat) : 0, door = { x: x + 24, y: y + 58, w: w - 48, h: 96 };
  sprite(ctx, 'bake-oven', x - 14, y - 12, w + 28, h + 26, (c) => {
    c.translate(14, 12); dot(c, w / 2, h, w / 2 + 6, alpha(SHADOW, 0.34), 8);
    for (const fx of [22, w - 38]) rr(c, fx, h - 14, 16, 15, 6, '#8A7EAE');
    rr(c, 0, 0, w, h - 6, [28, 28, 18, 18], fade(c, 0, 0, w, 0, '#FBD6D2', '#F0A6A4', '#D98A92')); rr(c, 10, 6, w - 20, 5, 2.5, 'rgba(255,255,255,0.5)');
    rr(c, 12, 11, w - 24, 34, 14, '#FFF8EC'); rr(c, 16, 50, w - 32, 112, 20, fade(c, 0, 50, 0, 162, '#FFE9E2', '#F3B9B4'));
    rr(c, 24, 58, w - 48, 96, 14, fade(c, 0, 58, 0, 154, '#6A5670', '#8A6A70')); rr(c, 34, 168, w - 68, 9, 4.5, fade(c, 0, 168, 0, 177, '#FFF3D0', '#E3BE82'));
    for (const kx of [40, w / 2, w - 40]) ball(c, kx, 186, 5.4, '#FFF3E0');
  });
  rr(ctx, BAR.x, BAR.y, BAR.w, BAR.h, 7, alpha(SHADOW, 0.28));
  rr(ctx, BAR.x + BAR.w * zoneFrom, BAR.y, BAR.w * ZONE, BAR.h, 3, '#FFC94D');
  if (cooking) {
    rr(ctx, BAR.x, BAR.y + 4, Math.max(6, BAR.w * heat), BAR.h - 8, 3, heat > zoneFrom + ZONE ? '#D9606E' : '#F08A5E');
    const mx = BAR.x + BAR.w * heat; rr(ctx, mx - 3.5, BAR.y - 5, 7, BAR.h + 10, 3.5, '#FFFFFF'); ctx.strokeStyle = PLUM; ctx.lineWidth = 1.6; ctx.stroke();
    const golden = heat >= zoneFrom && heat <= zoneFrom + ZONE;
    ctx.save(); rr(ctx, door.x, door.y, door.w, door.h, 14); ctx.clip();
    ctx.fillStyle = fade(ctx, 0, door.y, 0, door.y + door.h, `rgba(255,190,110,${0.5 + 0.2 * heat})`, `rgba(255,130,70,${0.65 + 0.1 * Math.sin(t * 8)})`); ctx.fillRect(door.x, door.y, door.w, door.h);
    halo(ctx, x + w / 2, door.y + door.h, 90, '#FFE09A', 0.7);
    const foot = door.y + door.h - 20; rr(ctx, door.x + 6, foot, door.w - 12, 7, 3.5, '#5E4C66');
    // Pale when raw, its own colour when golden, dark when burnt.
    const tone = (own) => (heat < zoneFrom ? mix('#FFF3D6', own, heat / zoneFrom * 0.45) : golden ? own : '#5A4038');
    if (cooking.bake) drawProduct(ctx, { ...cooking.bake, colour: golden ? cooking.bake.colour : heat < zoneFrom ? '#F6E8C8' : '#5A4038' }, x + w / 2, foot, 1.9);
    else secret(ctx, x + w / 2, foot, tone('#EDB464'), 0.7 + 0.3 * heat);
    ctx.restore();
    if (golden) { ctx.save(); rr(ctx, door.x - 2, door.y - 2, door.w + 4, door.h + 4, 16); ctx.strokeStyle = '#FFD75E'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); steam(ctx, x + w / 2, y - 2, t, 0.8); }
    else if (heat > zoneFrom) for (let k = 0; k < 4; k++) { const p = (t * 0.6 + k / 4) % 1; dot(ctx, x + w / 2 + Math.sin(k * 3 + t) * 18, y - p * 44, 7 + p * 12, `rgba(120,104,130,${0.42 * (1 - p)})`); }
  }
  ctx.save(); rr(ctx, door.x, door.y, door.w, door.h, 14); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.moveTo(door.x + 20, door.y); ctx.lineTo(door.x + 52, door.y); ctx.lineTo(door.x + 22, door.y + door.h); ctx.lineTo(door.x - 10, door.y + door.h); ctx.fill(); ctx.restore();
  if (out) {
    const good = out.result === 'golden';
    rr(ctx, x + w / 2 - 58, y - 40, 116, 32, 16, good ? '#DDF5E6' : '#FFDDE0'); write(ctx, { golden: 'Golden!', raw: 'Still raw!', burnt: 'Burnt!' }[out.result], x + w / 2, y - 18, { size: 18, weight: 800, align: 'center', colour: good ? GOOD : BAD });
  }
}
// Nobody knows what it is until it comes out.
function secret(ctx, x, y, colour, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = fade(ctx, 0, -58, 0, 0, lighter(colour, 0.35), colour); ctx.beginPath(); ctx.moveTo(-42, 0); ctx.bezierCurveTo(-52, -34, -28, -56, 0, -56); ctx.bezierCurveTo(28, -56, 52, -34, 42, 0); ctx.closePath(); ctx.fill();
  dot(ctx, -16, -40, 9, 'rgba(255,255,255,0.35)', 5); write(ctx, '?', 0, -14, { size: 36, weight: 800, colour: 'rgba(110,80,90,0.6)', align: 'center' });
  ctx.restore();
}
