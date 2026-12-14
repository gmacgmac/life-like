// The shop interior, drawn side-on: the player walks left and right and the shelves stand
// beside them (design decision D1). Everything is positioned from world.js geometry.
//
// The look is a real high-street chemist rather than one flat beige: lit ceiling panels,
// tiled floor with light pooling on it, white shelving on a colour-coded backboard per
// aisle, and a contact shadow under everything so nothing floats.

import { LAYOUT, levelHeight } from '../engine/world.js';
import { drawSlotStock } from './product.js';
import { money } from '../engine/catalogue.js';
import { livePrice, priceState } from '../engine/world.js';
import { shadeOf } from './character.js';

const C = {
  ceiling: '#DAD6CC', panel: '#FFFEF6', panelGlow: 'rgba(255, 248, 214, 0.72)',
  wallTop: '#FCFAF4', wallBottom: '#F1EDE3', skirting: '#C4BFB2',
  floor: '#E2E1E7', floorDark: '#D0CFD8', floorLine: '#B6B5C0', gloss: 'rgba(255,255,255,0.45)',
  brass: '#D9B468', bulb: '#FFF4C8',
  bayFrame: '#F7F6F2', upright: '#AFACA4', uprightDark: '#938F86',
  board: '#EDEBE4', boardLip: '#C4C0B6', underShelf: 'rgba(60, 55, 45, 0.16)',
  label: '#FFFFFF', labelInk: '#33302A', labelFocus: '#FFE9A8', labelFocusEdge: '#C89A2A',
  till: '#B49C78', tillTop: '#D4C2A0', belt: '#3C3E43',
  poster: '#FFFFFF',
};

// Each aisle gets its own colour, so you navigate by colour before you read a word.
export const AISLE = {
  makeup: { tint: '#FBE3D6', sign: '#C2512A', wall: '#F2A982', offer: '3 FOR 2', name: 'Makeup' },
  babycare: { tint: '#DFEFF7', sign: '#2E7FA8', wall: '#8FC4E0', offer: 'NEW IN', name: 'Baby' },
  pharmacy: { tint: '#DFF0E4', sign: '#1F7A4F', wall: '#8ACCA4', offer: 'ASK US', name: 'Pharmacy' },
  pamper: { tint: '#F4DCE8', sign: '#A63D6B', wall: '#E89BC0', offer: 'HALF PRICE', name: 'Pamper' },
  beauty: { tint: '#E6DDF5', sign: '#5B47A8', wall: '#B3A0E0', offer: '2 FOR \u00A35', name: 'Beauty' },
  christmas: { tint: '#F6D8D6', sign: '#A8232A', wall: '#E88C8C', offer: 'GIFTS', name: 'Christmas' },
  hair: { tint: '#D7EAF2', sign: '#1F6F8C', wall: '#86C3DA', offer: '3 FOR 2', name: 'Hair' },
  drinks: { tint: '#E8F2DC', sign: '#4A7A2A', wall: '#AFD486', offer: 'MEAL DEAL', name: 'Drinks' },
  health: { tint: '#DCEFE0', sign: '#1F7A4F', wall: '#8ACCA4', offer: '3 FOR 2', name: 'Health' },
  fruit: { tint: '#E6F2D8', sign: '#4A8C2A', wall: '#A8D486', offer: 'FRESH', name: 'Fruit & veg' },
  breakfast: { tint: '#FBF0D4', sign: '#C08A1A', wall: '#F2D080', offer: 'RISE & SHINE', name: 'Breakfast' },
  meat: { tint: '#F6E0DC', sign: '#A8403A', wall: '#E8A8A0', offer: 'BBQ DEALS', name: 'Meat' },
  frozen: { tint: '#E0F0FA', sign: '#2A78B0', wall: '#A8D4F0', offer: 'ICE COLD', name: 'Frozen' },
  bakery: { tint: '#F6E8D2', sign: '#8C5A2A', wall: '#E0B884', offer: 'BAKED TODAY', name: 'Bakery' },
  pastries: { tint: '#FBEBD4', sign: '#B0702A', wall: '#F0C890', offer: 'FRESH TODAY', name: 'Pastries' },
  cakes: { tint: '#FBE0EA', sign: '#B04A78', wall: '#F2A8C8', offer: 'MADE TODAY', name: 'Cakes' },
  savoury: { tint: '#F2E4D0', sign: '#8C4A2A', wall: '#D8A878', offer: 'HOT & FRESH', name: 'Savoury' },
  dairy: { tint: '#E2EEF8', sign: '#2E6FA8', wall: '#9CC4E8', offer: 'FARM FRESH', name: 'Dairy' },
  pasta: { tint: '#F8EAD0', sign: '#A8622A', wall: '#E8C080', offer: 'MEAL DEAL', name: 'Pasta' },
  tins: { tint: '#EAE6F0', sign: '#5A5A8C', wall: '#B4B0D0', offer: '4 FOR 3', name: 'Tins' },
};
const aisleOf = (name) => AISLE[name] ?? { tint: '#E8E6E0', sign: '#5F5C55', name };

export function drawShopBackground(ctx, world, view, side = 0) {
  const wall = ctx.createLinearGradient(0, 0, 0, LAYOUT.floorY);
  wall.addColorStop(0, C.wallTop);
  wall.addColorStop(1, C.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, view.width, LAYOUT.floorY);

  paintedWalls(ctx, world, view, side);
  ceiling(ctx, view);
  floor(ctx, view);

  ctx.fillStyle = C.skirting;
  ctx.fillRect(0, LAYOUT.floorY - 9, view.width, 9);
}

// The room's own walls, painted a different colour behind every section and a shade apart
// on each side of the aisle, so turning round is obvious and the place is not all white.
function paintedWalls(ctx, world, view, side) {
  for (const bay of world.bays) {
    const x = bay.x - view.camera - LAYOUT.bayGap / 2;
    const w = bay.width + LAYOUT.bayGap;
    if (x + w < -40 || x > view.width + 40) continue;
    const look = aisleOf(bay.aisle);
    const colour = side === 1 ? shadeOf(look.wall, 0.86) : look.wall;

    const paint = ctx.createLinearGradient(0, 26, 0, LAYOUT.floorY);
    paint.addColorStop(0, shadeOf(colour, 0.94));
    paint.addColorStop(1, colour);
    ctx.fillStyle = paint;
    ctx.fillRect(x, 26, w, LAYOUT.floorY - 26);

    // A painted dado rail, which is what stops a flat colour reading as a blank screen.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.fillRect(x, LAYOUT.shelfTop - 132, w, 5);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.fillRect(x, LAYOUT.shelfTop - 127, w, 14);
  }
}

function ceiling(ctx, view) {
  ctx.fillStyle = C.ceiling;
  ctx.fillRect(0, 0, view.width, 26);
  const step = 230;
  const first = Math.floor(view.camera / step) * step;
  for (let wx = first; wx < first + view.width + step; wx += step) {
    const x = wx - view.camera;
    ctx.fillStyle = C.panel;
    ctx.fillRect(x, 10, 108, 11);
    // The light the panel throws, fading as it falls.
    const glow = ctx.createLinearGradient(0, 21, 0, LAYOUT.floorY);
    glow.addColorStop(0, C.panelGlow);
    glow.addColorStop(1, 'rgba(255, 248, 214, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.moveTo(x + 4, 21);
    ctx.lineTo(x + 104, 21);
    ctx.lineTo(x + 150, LAYOUT.floorY);
    ctx.lineTo(x - 42, LAYOUT.floorY);
    ctx.closePath();
    ctx.fill();
    chandelier(ctx, x + 169, 26);
  }
}

// Little brass chandeliers between the strip lights. They are the warm light in a room that
// is otherwise lit like a stockroom.
function chandelier(ctx, x, top) {
  ctx.save();
  ctx.strokeStyle = C.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, 0); ctx.lineTo(x, top + 12);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 22, top + 14);
  ctx.quadraticCurveTo(x, top + 4, x + 22, top + 14);
  ctx.stroke();
  for (const dx of [-22, 0, 22]) {
    const by = top + (dx === 0 ? 20 : 14);
    const halo = ctx.createRadialGradient(x + dx, by + 4, 1, x + dx, by + 4, 46);
    halo.addColorStop(0, 'rgba(255, 244, 200, 0.55)');
    halo.addColorStop(1, 'rgba(255, 244, 200, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(x + dx, by + 4, 46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.brass;
    ctx.fillRect(x + dx - 3, by - 6, 6, 6);
    ctx.fillStyle = C.bulb;
    ctx.beginPath(); ctx.ellipse(x + dx, by + 3, 4.6, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function floor(ctx, view) {
  const grad = ctx.createLinearGradient(0, LAYOUT.floorY, 0, view.height);
  grad.addColorStop(0, C.floorDark);
  grad.addColorStop(0.35, C.floor);
  grad.addColorStop(1, C.floorDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, LAYOUT.floorY, view.width, view.height - LAYOUT.floorY);

  ctx.strokeStyle = C.floorLine;
  ctx.lineWidth = 1;
  const tile = 72;
  const first = Math.floor(view.camera / tile) * tile;
  for (let x = first; x < first + view.width + tile; x += tile) {
    const sx = Math.round(x - view.camera);
    ctx.beginPath();
    ctx.moveTo(sx, LAYOUT.floorY);
    ctx.lineTo(sx - 26, view.height);
    ctx.stroke();
  }
  ctx.fillStyle = C.gloss;
  ctx.fillRect(0, LAYOUT.floorY + 2, view.width, 5);

  // Pools of light from the ceiling panels, so the floor is not one flat sheet.
  const step = 230;
  const firstPool = Math.floor(view.camera / step) * step;
  for (let wx = firstPool; wx < firstPool + view.width + step; wx += step) {
    const x = wx - view.camera + 54;
    const pool = ctx.createRadialGradient(x, LAYOUT.floorY + 18, 4, x, LAYOUT.floorY + 18, 120);
    pool.addColorStop(0, 'rgba(255, 250, 226, 0.6)');
    pool.addColorStop(1, 'rgba(255, 250, 226, 0)');
    ctx.fillStyle = pool;
    ctx.fillRect(x - 130, LAYOUT.floorY, 260, view.height - LAYOUT.floorY);
  }
}

export function drawBays(ctx, world, view) {
  const { shop } = world;
  const lh = levelHeight(shop);
  ctx.textBaseline = 'alphabetic';

  for (const bay of world.bays) {
    const x = bay.x - view.camera;
    if (x + bay.width < -60 || x > view.width + 60) continue;
    const look = aisleOf(bay.aisle);

    poster(ctx, x + bay.width / 2, LAYOUT.shelfTop - 100, look);

    ctx.fillStyle = look.tint;
    ctx.fillRect(x, LAYOUT.shelfTop, bay.width, LAYOUT.shelfBottom - LAYOUT.shelfTop);
    ctx.fillStyle = C.bayFrame;
    ctx.fillRect(x, LAYOUT.shelfTop, bay.width, 8);

    for (let level = 0; level < shop.shelfLevels; level++) {
      const y = LAYOUT.shelfTop + lh * (level + 1);
      ctx.fillStyle = C.underShelf;
      ctx.fillRect(x, y - 7, bay.width, 7);
      ctx.fillStyle = C.board;
      ctx.fillRect(x, y, bay.width, 6);
      ctx.fillStyle = C.boardLip;
      ctx.fillRect(x, y + 6, bay.width, 2);
    }

    ctx.fillStyle = C.upright;
    ctx.fillRect(x - 7, LAYOUT.shelfTop - 10, 7, LAYOUT.shelfBottom - LAYOUT.shelfTop + 18);
    ctx.fillRect(x + bay.width, LAYOUT.shelfTop - 10, 7, LAYOUT.shelfBottom - LAYOUT.shelfTop + 18);
    ctx.fillStyle = C.uprightDark;
    ctx.fillRect(x - 7, LAYOUT.shelfBottom + 6, 7, 2);
    ctx.fillRect(x + bay.width, LAYOUT.shelfBottom + 6, 7, 2);

    sign(ctx, bay, x, look);
  }
}

// Promotional boards on the wall above the shelving. Mostly they stop the wall being blank.
function poster(ctx, cx, y, look) {
  const w = 158, h = 60;
  ctx.fillStyle = 'rgba(50, 45, 38, 0.16)';
  ctx.fillRect(cx - w / 2 + 3, y + 4, w, h);
  ctx.fillStyle = C.poster;
  ctx.fillRect(cx - w / 2, y, w, h);
  ctx.fillStyle = look.sign;
  ctx.fillRect(cx - w / 2 + 7, y + 6, w - 14, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '500 15px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(look.offer ?? '3 FOR 2', cx, y + 23);
  ctx.fillStyle = look.tint;
  ctx.fillRect(cx - w / 2 + 7, y + 33, w - 14, h - 40);
  ctx.fillStyle = look.sign;
  ctx.font = '500 16px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(look.name.toUpperCase(), cx, y + 50);
  ctx.textAlign = 'left';
}

function sign(ctx, bay, x, look) {
  const w = 132, h = 28;
  const sx = Math.round(x + bay.width / 2 - w / 2);
  const y = LAYOUT.shelfTop - 36;
  ctx.fillStyle = 'rgba(50, 45, 38, 0.14)';
  ctx.fillRect(sx + 2, y + 3, w, h);
  ctx.fillStyle = look.sign;
  ctx.fillRect(sx, y, w, h);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '500 14px ui-sans-serif, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(look.name.toUpperCase(), sx + w / 2, y + 19);
  ctx.textAlign = 'left';
}

// Stock plus the shelf-edge label under it. The label is how a careful shopper tells a
// 100g bath bomb from a 200g one, so its size is a difficulty axis (shop.labelScale).
export function drawStock(ctx, world, view, handSlot, side = 0) {
  const { shop } = world;
  ctx.save();
  ctx.translate(-view.camera, 0);
  for (const slot of world.slots) {
    if (slot.side !== side) continue;
    if (slot.x < view.camera - 70 || slot.x > view.camera + view.width + 70) continue;
    if (slot.count > 0) {
      ctx.fillStyle = 'rgba(55, 50, 42, 0.18)';
      ctx.beginPath();
      ctx.ellipse(slot.x, slot.y - 1, 15, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
      drawSlotStock(ctx, slot, 1);
    }
    drawLabel(ctx, slot, world, slot === handSlot);
  }
  ctx.restore();
}

function drawLabel(ctx, slot, world, focused) {
  const shop = world.shop;
  const s = shop.labelScale;
  const w = shop.slotWidth - 8;
  const x = slot.x - w / 2;
  const y = slot.y + 8;
  const name = slot.product.variant || slot.product.noun;
  const lines = fitName(ctx, name, w - 10, s);
  const h = (lines.length > 1 ? 27 : 19) * s;

  ctx.fillStyle = focused ? C.labelFocus : C.label;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = focused ? C.labelFocusEdge : '#CFCCC4';
  ctx.lineWidth = focused ? 1.8 : 0.7;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

  ctx.fillStyle = C.labelInk;
  ctx.textAlign = 'left';
  ctx.font = `500 ${lines.size}px ui-sans-serif, system-ui, sans-serif`;
  lines.forEach((line, i) => ctx.fillText(line, x + 5, y + (8.6 + i * 8) * s));

  const footer = y + h - 3.5 * s;
  ctx.font = `400 ${Math.round(8 * s)}px ui-sans-serif, system-ui, sans-serif`;
  const tail = [slot.product.size, slot.product.pack > 1 ? `${slot.product.pack}pk` : '']
    .filter(Boolean).join(' ');
  ctx.fillText(clip(ctx, tail, w - 36), x + 5, footer);
  ctx.textAlign = 'right';
  // Red is a special, blue is a price that has climbed because stock is running out.
  const state = priceState(world, slot.product);
  ctx.fillStyle = state === 'special' ? '#C01F38' : state === 'risen' ? '#1F5FA8' : C.labelInk;
  ctx.fillText(money(livePrice(world, slot.product)), x + w - 5, footer);
  ctx.fillStyle = C.labelInk;
  ctx.textAlign = 'left';
}

// Shelf labels must say the whole name: "Midnight ..." is useless when the list asks for
// Midnight Blue and Midnight Plum are both on the shelf. Shrink the type to fit, and only
// then break it over two lines.
function fitName(ctx, name, max, scale) {
  for (let size = Math.round(8.5 * scale); size >= Math.round(6.4 * scale); size -= 1) {
    ctx.font = `500 ${size}px ui-sans-serif, system-ui, sans-serif`;
    if (ctx.measureText(name).width <= max) {
      const out = [name];
      out.size = size;
      return out;
    }
  }

  const size = Math.round(7 * scale);
  ctx.font = `500 ${size}px ui-sans-serif, system-ui, sans-serif`;
  const words = name.split(' ');
  if (words.length > 1) {
    const out = [words[0], words.slice(1).join(' ')].map((l) => clip(ctx, l, max));
    out.size = size;
    return out;
  }
  const half = Math.ceil(name.length / 2);
  const out = [name.slice(0, half), name.slice(half)];
  out.size = size;
  return out;
}

function clip(ctx, text, max) {
  if (ctx.measureText(text).width <= max) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}\u2026`).width > max) out = out.slice(0, -1);
  return `${out}\u2026`;
}

export function drawTill(ctx, world, view) {
  const x = world.tillX - view.camera;
  if (x < -240 || x > view.width + 240) return;
  ctx.fillStyle = 'rgba(55, 50, 42, 0.2)';
  ctx.beginPath();
  ctx.ellipse(x, LAYOUT.floorY + 4, 110, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.till;
  ctx.fillRect(x - 92, LAYOUT.floorY - 76, 184, 76);
  ctx.fillStyle = shadeOf(C.till, 0.88);
  ctx.fillRect(x - 92, LAYOUT.floorY - 22, 184, 22);
  ctx.fillStyle = C.tillTop;
  ctx.fillRect(x - 98, LAYOUT.floorY - 84, 196, 10);
  ctx.fillStyle = C.belt;
  ctx.fillRect(x - 82, LAYOUT.floorY - 82, 122, 6);
  ctx.fillStyle = shadeOf(C.till, 0.78);
  ctx.fillRect(x + 50, LAYOUT.floorY - 114, 36, 32);
  ctx.fillStyle = '#2B2B2E';
  ctx.fillRect(x + 54, LAYOUT.floorY - 110, 28, 20);
  sign(ctx, { x: world.tillX - 66, width: 132 }, x - 66, { sign: '#1F7A4F', name: 'Checkout' });
}

// The trolley is drawn in front of the player, which is why the player is drawn facing the
// way they last walked.
export function drawTrolley(ctx, x, y, facing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(55, 50, 42, 0.22)';
  ctx.beginPath();
  ctx.ellipse(facing * 24, 0, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.scale(facing, 1);
  ctx.strokeStyle = '#8A9099';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(2, -46); ctx.lineTo(16, -46); ctx.lineTo(40, -14); ctx.lineTo(10, -14);
  ctx.closePath();
  ctx.fillStyle = 'rgba(226, 230, 234, 0.72)';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, -30); ctx.lineTo(38, -30);
  ctx.moveTo(10, -46); ctx.lineTo(6, -56);
  ctx.stroke();
  ctx.fillStyle = '#5E636B';
  ctx.beginPath(); ctx.arc(16, -6, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(36, -6, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// A soft darkening at the edges, so the eye settles on the middle of the aisle.
export function drawVignette(ctx, view) {
  const g = ctx.createLinearGradient(0, 0, view.width, 0);
  g.addColorStop(0, 'rgba(40, 34, 26, 0.16)');
  g.addColorStop(0.14, 'rgba(40, 34, 26, 0)');
  g.addColorStop(0.86, 'rgba(40, 34, 26, 0)');
  g.addColorStop(1, 'rgba(40, 34, 26, 0.16)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, view.width, view.height);
}
