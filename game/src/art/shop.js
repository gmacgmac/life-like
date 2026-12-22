// The shop interior, drawn side-on: the player walks left and right and the shelves stand
// beside them (design decision D1). Everything is positioned from world.js geometry.
//
// The look is soft (D144): papered walls in each aisle's own colour with cream pillars between
// them, warm hanging lamps with the light pooling on the floor, rounded wooden shelves, and a
// contact shadow under everything so nothing floats.

import { LAYOUT, levelHeight } from '../engine/world.js';
import { drawSlotStock } from './product.js';
import { money } from '../engine/catalogue.js';
import { livePrice, priceState } from '../engine/world.js';
import { signBoard } from './sign.js';
import { ROUNDED, SHADOW, alpha, mix, lighter, darker, rr, dot, fade, sprite, strip, scatter, seedOf, grain } from './paint.js';

const C = {
  wall: '#FBF1E4', cream: '#FFF9EF', floor: '#EBDFE4', wood: '#D9B392', woodDark: '#B98A72',
  label: '#FFFDF8', labelInk: '#33302A', labelFocus: '#FFE9A8', labelFocusEdge: '#C89A2A',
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
  paper(ctx, 'front', C.wall, 0, view.width);
  for (const bay of world.bays) {
    const x = bay.x - view.camera - LAYOUT.bayGap / 2, w = bay.width + LAYOUT.bayGap;
    if (x + w < -40 || x > view.width + 40) continue;
    // A shade apart on each side of the aisle, so turning round is obvious.
    const colour = mix(aisleOf(bay.aisle).wall, C.cream, 0.3);
    paper(ctx, `${bay.aisle}-${side}`, side === 1 ? darker(colour, 0.2) : colour, x, w);
  }
  world.bays.forEach((bay, i) => {
    pillar(ctx, bay.x - view.camera - LAYOUT.bayGap / 2, view);
    if (i === world.bays.length - 1) pillar(ctx, bay.x + bay.width - view.camera + LAYOUT.bayGap / 2, view);
  });
  ceiling(ctx, view);
  floor(ctx, view);
}

// Wallpaper, hung in strips the way real paper is: a soft stripe and little sprigs, lighter
// at the top, with a rounded skirting board at the foot.
const PAPER = 94;
function paper(ctx, key, colour, x, w) {
  ctx.save();
  ctx.beginPath(); ctx.rect(Math.round(x), 0, Math.round(w), LAYOUT.floorY); ctx.clip();
  for (let px = Math.round(x); px < x + w; px += PAPER) {
    sprite(ctx, `paper-${key}`, px, 0, PAPER, LAYOUT.floorY, (c) => {
      c.fillStyle = fade(c, 0, 0, 0, LAYOUT.floorY, lighter(colour, 0.5), lighter(colour, 0.16), colour);
      c.fillRect(0, 0, PAPER, LAYOUT.floorY);
      c.fillStyle = 'rgba(255,255,255,0.17)';
      c.fillRect(0, 0, PAPER / 2, LAYOUT.floorY);
      for (let k = 0; k < 14; k++) sprig(c, k % 2 ? PAPER * 0.75 : PAPER * 0.25, 20 + k * 33, k % 2 ? 'rgba(255,255,255,0.5)' : alpha(darker(colour, 0.3), 0.3));
      const y = LAYOUT.floorY - 15;
      c.fillStyle = fade(c, 0, y, 0, y + 15, '#FFFDF8', '#E9DCE4'); c.fillRect(0, y, PAPER, 15);
      c.fillStyle = alpha(SHADOW, 0.14); c.fillRect(0, y - 2, PAPER, 2);
    });
  }
  ctx.restore();
}
function sprig(c, x, y, colour) {
  c.fillStyle = colour;
  for (const a of [-0.7, 0.7]) { c.beginPath(); c.ellipse(x + a * 5, y, 4.6, 2, -a, 0, Math.PI * 2); c.fill(); }
  dot(c, x, y - 6, 2.4, colour);
}

// A cream pillar where one aisle's colour meets the next, so they never join in a hard line.
function pillar(ctx, x, view) {
  if (x < -40 || x > view.width + 40) return;
  sprite(ctx, 'pillar', x - 24, 0, 48, LAYOUT.floorY + 4, (c) => {
    const f = LAYOUT.floorY;
    c.fillStyle = fade(c, 34, 0, 46, 0, alpha(SHADOW, 0.2), alpha(SHADOW, 0)); c.fillRect(34, 30, 12, f - 34);
    rr(c, 12, 20, 24, f - 20, 4, fade(c, 12, 0, 36, 0, '#FFFDF8', '#F6EBE6', '#DDD0DC'));
    for (const gx of [19, 24, 29]) rr(c, gx - 0.8, 44, 1.6, f - 84, 0.8, alpha(SHADOW, 0.11));
    rr(c, 7, 24, 34, 12, 6, fade(c, 0, 24, 0, 36, '#FFFDF8', '#E6D8E0'));
    rr(c, 6, f - 24, 36, 26, 6, fade(c, 0, f - 24, 0, f, '#FFFBF4', '#DFD0DA'));
  });
}

// A cream ceiling with a rounded edge, and warm lamps hanging from it.
const LAMPS = 230;
const lampsIn = (view) => {
  const first = Math.floor(view.camera / LAMPS) * LAMPS - LAMPS;
  return Array.from({ length: Math.ceil(view.width / LAMPS) + 3 }, (_, i) => ({ x: first + i * LAMPS + 54 - view.camera, n: Math.round(first / LAMPS) + i }));
};
const SHADES = ['#F2A9B4', '#9CCFC0', '#F5C983', '#B9A6E0'];
function ceiling(ctx, view) {
  ctx.fillStyle = fade(ctx, 0, 16, 0, 34, alpha(SHADOW, 0.2), alpha(SHADOW, 0));
  ctx.fillRect(0, 16, view.width, 18);
  ctx.fillStyle = fade(ctx, 0, 0, 0, 18, '#F3E8EA', '#FFFBF4');
  ctx.fillRect(0, 0, view.width, 18);
  for (const { x, n } of lampsIn(view)) {
    const k = ((n % SHADES.length) + SHADES.length) % SHADES.length;
    sprite(ctx, `shop-lamp-${k}`, x - 170, 0, 340, 330, (c) => {
      c.save();
      c.translate(170, 74); c.scale(1, 1.45);
      const g = c.createRadialGradient(0, 0, 6, 0, 0, 168);
      g.addColorStop(0, 'rgba(255,240,196,0.75)'); g.addColorStop(0.3, 'rgba(255,240,200,0.34)'); g.addColorStop(1, 'rgba(255,240,206,0)');
      dot(c, 0, 0, 168, g);
      c.restore();
      rr(c, 169, 0, 2, 46, 1, '#A98FA8');
      dot(c, 170, 68, 9, '#FFF6D2', 10);
      c.fillStyle = fade(c, 140, 0, 200, 0, lighter(SHADES[k], 0.4), SHADES[k], darker(SHADES[k], 0.25));
      c.beginPath(); c.moveTo(141, 66); c.quadraticCurveTo(142, 42, 170, 41); c.quadraticCurveTo(198, 42, 199, 66); c.quadraticCurveTo(170, 73, 141, 66); c.fill();
      dot(c, 170, 41, 5, darker(SHADES[k], 0.2), 3.5);
    });
  }
}

// Big soft tiles leaning away from you, and a pool of light under each lamp.
function floor(ctx, view) {
  const top = LAYOUT.floorY, h = view.height - top, tile = 72, lean = 30;
  strip(ctx, `shop-floor-${h}`, view, { depth: 1, period: tile * 4, top, height: h }, (c) => {
    c.fillStyle = C.floor; c.fillRect(0, 0, tile * 4, h);
    const next = scatter(12), rows = [0, 20, 48, h + 4];
    rows.slice(1).forEach((bottom, r) => {
      const y = rows[r], slide = (d) => (-lean * d) / h;
      const tints = [0, 1, 2, 3].map(() => next());
      for (let i = -1; i < 5; i++) {
        const x = i * tile, tint = tints[(i + 4) % 4];
        c.fillStyle = tint < 0.5 ? mix('#F6ECEA', C.floor, tint * 1.4) : mix('#DFD2E2', C.floor, (tint - 0.5) * 1.6);
        c.strokeStyle = c.fillStyle; c.lineJoin = 'round'; c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x + 3 + slide(y), y + 3); c.lineTo(x + tile - 3 + slide(y), y + 3);
        c.lineTo(x + tile - 3 + slide(bottom), bottom - 2); c.lineTo(x + 3 + slide(bottom), bottom - 2); c.closePath(); c.fill(); c.stroke();
      }
    });
  });
  ctx.fillStyle = fade(ctx, 0, top, 0, top + 16, alpha(SHADOW, 0.28), alpha(SHADOW, 0));
  ctx.fillRect(0, top, view.width, 16);
  for (const { x } of lampsIn(view)) {
    sprite(ctx, 'lamp-pool', x - 140, top, 280, 70, (c) => {
      c.translate(140, 30); c.scale(1, 0.26);
      const g = c.createRadialGradient(0, 0, 6, 0, 0, 136);
      g.addColorStop(0, 'rgba(255,248,220,0.85)'); g.addColorStop(1, 'rgba(255,248,220,0)');
      dot(c, 0, 0, 136, g);
    });
  }
}

export function drawBays(ctx, world, view) {
  ctx.textBaseline = 'alphabetic';
  for (const bay of world.bays) {
    const x = bay.x - view.camera;
    if (x + bay.width < -60 || x > view.width + 60) continue;
    const look = aisleOf(bay.aisle);
    poster(ctx, x + bay.width / 2, LAYOUT.shelfTop - 109, look);
    sprite(ctx, `bay-${bay.aisle}-${bay.width}-${world.shop.shelfLevels}`, x - 20, LAYOUT.shelfTop - 20, bay.width + 40, LAYOUT.floorY - LAYOUT.shelfTop + 26, (c) => {
      c.translate(20, 20);
      paintBay(c, bay.width, levelHeight(world.shop), world.shop.shelfLevels, look, seedOf(bay.aisle));
    });
    sign(ctx, bay, x, look);
  }
}

// One run of shelves, its top left corner at 0,0: a wooden frame, a papered back in the
// aisle's colour, rounded boards with the shade under them, and a plinth down to the floor.
function paintBay(c, w, lh, levels, look, seed) {
  const h = lh * levels, foot = LAYOUT.floorY - LAYOUT.shelfTop;
  dot(c, w / 2, foot, w / 2 + 14, alpha(SHADOW, 0.3), 5);
  rr(c, -10, -9, w + 24, foot + 6, 14, alpha(SHADOW, 0.2));
  rr(c, -12, -12, w + 24, foot + 10, [16, 16, 5, 5], fade(c, 0, -12, 0, foot, lighter(C.wood, 0.3), C.wood, C.woodDark));
  rr(c, -2, 1, w + 4, h + 6, 9, fade(c, 0, 0, 0, h, lighter(look.tint, 0.25), look.tint));
  c.save();
  c.beginPath(); c.roundRect(-2, 1, w + 4, h + 6, 9); c.clip();
  for (let x = 26; x < w; x += 52) { c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x, 0, 26, h + 8); }
  // The frame's own shade falling on the back of the shelves.
  c.fillStyle = fade(c, 0, 0, 0, 16, alpha(SHADOW, 0.26), alpha(SHADOW, 0)); c.fillRect(-2, 0, w + 4, 18);
  c.fillStyle = fade(c, -2, 0, 12, 0, alpha(SHADOW, 0.22), alpha(SHADOW, 0)); c.fillRect(-2, 0, 14, h + 8);
  c.fillStyle = fade(c, w + 2, 0, w - 12, 0, alpha(SHADOW, 0.16), alpha(SHADOW, 0)); c.fillRect(w - 12, 0, 14, h + 8);
  for (let i = 1; i < levels; i++) { c.fillStyle = fade(c, 0, lh * i + 8, 0, lh * i + 24, alpha(SHADOW, 0.24), alpha(SHADOW, 0)); c.fillRect(-2, lh * i + 8, w + 4, 16); }
  c.restore();
  for (let i = 1; i <= levels; i++) rr(c, -5, lh * i - 1, w + 10, 9, 4, fade(c, 0, lh * i - 1, 0, lh * i + 8, '#FFFBF2', '#E9D2BC'));
  rr(c, -4, h + 11, w + 8, foot - h - 15, 6, alpha(mix(C.woodDark, SHADOW, 0.2), 0.45));
  grain(c, w + 20, foot, seed, 0.022);
}

// Promotional boards on the wall above the shelving. Mostly they stop the wall being blank.
function poster(ctx, cx, y, look) {
  const w = 158, h = 64;
  rr(ctx, cx - w / 2, y + 4, w, h, 14, alpha(SHADOW, 0.25));
  rr(ctx, cx - w / 2, y, w, h, 14, '#FFFBF4');
  rr(ctx, cx - w / 2 + 6, y + 33, w - 12, h - 39, 9, look.tint);
  signBoard(ctx, cx, y + 5, look.offer ?? '3 FOR 2', { w: w - 12, h: 25, size: 14, colour: look.sign });
  ctx.fillStyle = look.sign;
  ctx.font = `700 14px ${ROUNDED}`;
  ctx.textAlign = 'center';
  ctx.fillText(look.name.toUpperCase(), cx, y + 51, w - 22);
  ctx.textAlign = 'left';
}

const sign = (ctx, bay, x, look) => signBoard(ctx, Math.round(x + bay.width / 2), LAYOUT.shelfTop - 38, look.name.toUpperCase(),
  { w: 140, h: 31, size: 14, colour: look.sign });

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
      dot(ctx, slot.x + 2, slot.y - 1, 11 + 5 * Math.min(slot.count, 3), alpha(SHADOW, 0.26), 3.4);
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

  rr(ctx, x, y + 1.6, w, h, 5, alpha(SHADOW, 0.26));
  rr(ctx, x, y, w, h, 5, focused ? C.labelFocus : C.label);
  if (focused) { ctx.strokeStyle = C.labelFocusEdge; ctx.lineWidth = 1.8; ctx.stroke(); }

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
  sprite(ctx, 'shop-till', x - 120, LAYOUT.floorY - 130, 240, 148, (c) => {
    c.translate(120, 130);
    dot(c, 0, 4, 112, alpha(SHADOW, 0.34), 10);
    rr(c, -94, -78, 188, 80, [6, 6, 12, 12], fade(c, 0, -78, 0, 0, lighter(C.wood, 0.25), C.wood, C.woodDark));
    for (const px of [-82, -26, 30]) {
      rr(c, px, -60, 52, 46, 9, alpha('#FFF6E6', 0.4));
      rr(c, px, -60, 52, 46, 9); c.strokeStyle = alpha(C.woodDark, 0.4); c.lineWidth = 1.4; c.stroke();
    }
    grain(c, 94, 2, 5, 0.03);
    rr(c, -102, -88, 204, 14, 7, fade(c, 0, -88, 0, -74, '#FFF6E8', '#E8CBB0'));
    rr(c, -86, -90, 126, 7, 3.5, fade(c, 0, -90, 0, -83, '#8A7FA6', '#655C8A'));
    // The till itself: a rounded screen on a stand, with its keys.
    rr(c, 60, -96, 22, 12, 4, '#9C8FBC');
    rr(c, 46, -124, 50, 34, 9, fade(c, 0, -124, 0, -90, '#B7ABD2', '#8A7EAE'));
    rr(c, 50.5, -119.5, 41, 24, 6, fade(c, 0, -119, 0, -96, '#4B4269', '#5C5484'));
    rr(c, 55, -115, 21, 3.4, 1.7, '#9DF2BE'); rr(c, 55, -109, 13, 3.4, 1.7, alpha('#FFFFFF', 0.55)); dot(c, 84, -101, 3, '#FFD36E');
  });
  sign(ctx, { x: world.tillX - 66, width: 132 }, x - 66, { sign: '#1F7A4F', name: 'Checkout' });
}

// The till close up, while your things are scanned: the same wall and floor as the shop, with
// the counter and its belt between you and the cashier (who is drawn in between the two).
export function drawTillWall(ctx, view, ground) {
  const up = LAYOUT.floorY - ground;
  ctx.save();
  ctx.translate(0, -up);
  paper(ctx, 'front', C.wall, 0, view.width);
  floor(ctx, { ...view, camera: 0, height: view.height + up });
  ctx.restore();
}
export function drawCounter(ctx, x, belt, w, ground) {
  const h = ground - belt;
  dot(ctx, x + w / 2, ground + 3, w / 2 + 10, alpha(SHADOW, 0.3), 10);
  sprite(ctx, `counter-${w}-${h}`, x - 10, belt - 10, w + 20, h + 14, (c) => {
    c.translate(10, 10);
    rr(c, 4, 4, w - 8, h - 4, [6, 6, 16, 16], fade(c, 0, 0, 0, h, lighter(C.wood, 0.25), C.wood, C.woodDark));
    const n = 5, pw = (w - 40) / n;
    for (let i = 0; i < n; i++) {
      rr(c, 20 + i * pw + 6, 24, pw - 12, h - 44, 12, alpha('#FFF6E6', 0.4));
      rr(c, 20 + i * pw + 6, 24, pw - 12, h - 44, 12); c.strokeStyle = alpha(C.woodDark, 0.4); c.lineWidth = 1.6; c.stroke();
    }
    rr(c, -4, -4, w + 8, 16, 8, fade(c, 0, -4, 0, 12, '#FFF6E8', '#E8CBB0'));
    rr(c, 20, -7, w - 140, 8, 4, fade(c, 0, -7, 0, 1, '#8A7FA6', '#655C8A'));
  });
}
export function drawRegister(ctx, x, belt, words) {
  rr(ctx, x + 24, belt - 14, 28, 14, 4, '#9C8FBC');
  rr(ctx, x, belt - 78, 76, 66, 14, fade(ctx, 0, belt - 78, 0, belt - 12, '#B7ABD2', '#8A7EAE'));
  rr(ctx, x + 7, belt - 71, 62, 40, 9, '#4B4269');
  for (let i = 0; i < 4; i++) rr(ctx, x + 10 + i * 15, belt - 25, 11, 6, 3, i === 3 ? '#FFD36E' : '#D9CFEA');
  ctx.fillStyle = '#9DF2BE';
  ctx.font = `700 13px ${ROUNDED}`;
  ctx.textAlign = 'right';
  ctx.fillText(words, x + 63, belt - 46);
  ctx.textAlign = 'left';
}

// The trolley is drawn in front of the player, which is why the player is drawn facing the
// way they last walked.
export const TROLLEY_AHEAD = 15;           // how far in front of you it rolls
export const TROLLEY_HANDLE = [-3, -93];   // where your hands go
export function drawTrolley(ctx, x, y, facing) {
  ctx.save();
  ctx.translate(x, y);
  dot(ctx, facing * 24, 0, 30, alpha(SHADOW, 0.3), 6);
  ctx.scale(facing, 1);
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.strokeStyle = '#8D84AE'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.moveTo(4, -46); ctx.lineTo(17, -46); ctx.lineTo(39, -15); ctx.lineTo(12, -15); ctx.closePath();
  ctx.fillStyle = 'rgba(238,232,248,0.74)'; ctx.fill(); ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(14, -31); ctx.lineTo(28, -31); ctx.moveTo(17, -44); ctx.lineTo(24, -16); ctx.stroke();
  ctx.strokeStyle = '#E58FAE'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(4, -47); ctx.lineTo(TROLLEY_HANDLE[0], TROLLEY_HANDLE[1]); ctx.stroke();
  dot(ctx, TROLLEY_HANDLE[0], TROLLEY_HANDLE[1], 3.4, '#C9587F');
  for (const wx of [16, 36]) { dot(ctx, wx, -6, 5.4, '#6C6485'); dot(ctx, wx, -6, 2.2, '#E3DCEF'); }
  ctx.restore();
}

// A soft darkening at the edges, so the eye settles on the middle of the aisle.
export function drawVignette(ctx, view) {
  const g = ctx.createLinearGradient(0, 0, view.width, 0);
  for (const [at, much] of [[0, 0.2], [0.14, 0], [0.86, 0], [1, 0.2]]) g.addColorStop(at, alpha(SHADOW, much));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, view.width, view.height);
}
