// The in-shop overlay: the list, the trolley, what the hand is on, and help.
//
// Each panel is drawn to look like the real object it stands for: a shopping list on lined
// paper, a shelf-edge price tag, a till receipt. Flat panels read as a dashboard; these read
// as being in a shop.

import { swappedPrice } from '../engine/habits.js';
import { money, productName, shelfPrice } from '../engine/catalogue.js';
import { livePrice, priceState, demandFor } from '../engine/world.js';
import { tillSummary } from '../engine/flow.js';
import { drawProduct } from '../art/product.js';
import { ROUNDED, SHADOW, alpha, rr, dot, fade } from '../art/paint.js';
import { paper } from './card.js';

const INK = '#2B2620';
const MUTED = '#6B6257';
const PLUM = '#4A3F5C';
const HAND = "'Bradley Hand', 'Segoe Print', 'Chalkboard SE', 'Comic Sans MS', cursive";
const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
const PRICE_TAG = { normal: '#FFD84A', special: '#D92B3A', risen: '#2F6FC0' };
const PRICE_INK = { normal: '#3A2E10', special: '#FFFFFF', risen: '#FFFFFF' };

export function panel(ctx, x, y, w, h, alpha = 0.94) {
  const r = Math.min(18, h / 3);
  ctx.globalAlpha = alpha;
  rr(ctx, x, y + 4, w, h, r, 'rgba(110,95,158,0.26)');
  rr(ctx, x, y, w, h, r, '#FFFDF7');
  ctx.globalAlpha = 1;
  rr(ctx, x + 1.5, y + 1.5, w - 3, h - 3, r - 1.5);
  ctx.strokeStyle = '#EFE3E6';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

// The list never says right or wrong: that is the till's job (design decision D3). Crossing
// a line off means something from that family is in the trolley, as on a real list.
export function drawList(ctx, { list, bag, requests = [] }) {
  const w = 256;
  const x = 18;
  const y = 14;
  ctx.font = `400 15px ${HAND}`;
  const rows = list.map((item) => wrapLines(ctx, productName(item), w - 52));
  const asks = requests.filter((r) => r.product)
    .map((r) => wrapLines(ctx, `${productName(r.product)} → ${money(r.reward)}`, w - 52));
  const rule = 20;
  const lines = rows.reduce((n, r) => n + r.length, 0)
    + (asks.length ? 1 + asks.reduce((n, r) => n + r.length, 0) : 0);
  const h = 62 + lines * rule + 24;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.014);

  ctx.fillStyle = 'rgba(40, 34, 26, 0.18)';
  ctx.fillRect(4, 5, w, h);
  ctx.fillStyle = '#FFFEF5';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#C6DAEA';
  ctx.lineWidth = 1;
  for (let ry = 50; ry < h - 6; ry += rule) {
    ctx.beginPath(); ctx.moveTo(0, ry); ctx.lineTo(w, ry); ctx.stroke();
  }
  ctx.strokeStyle = '#EBA3A3';
  ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(30, h); ctx.stroke();

  // A bit of tape holding it on.
  ctx.fillStyle = 'rgba(250, 226, 150, 0.75)';
  ctx.save();
  ctx.translate(w / 2, -2);
  ctx.rotate(0.05);
  ctx.fillRect(-28, -7, 56, 16);
  ctx.restore();

  ctx.fillStyle = '#2A3A6E';
  ctx.font = `700 20px ${HAND}`;
  ctx.textAlign = 'left';
  ctx.fillText('Shopping list', 38, 38);

  ctx.font = `400 15px ${HAND}`;
  let ry = 50 + rule - 5;
  list.forEach((item, i) => {
    const taken = bag.some((p) => p.familyId === item.familyId);
    ctx.fillStyle = taken ? '#8E93A8' : '#22305E';
    rows[i].forEach((line, n) => {
      const ly = ry + n * rule;
      ctx.fillText(line, 38, ly);
      if (taken) {
        ctx.strokeStyle = 'rgba(70, 70, 80, 0.7)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(36, ly - 5);
        ctx.lineTo(38 + ctx.measureText(line).width + 2, ly - 6);
        ctx.stroke();
      }
    });
    ry += rows[i].length * rule;
  });

  // Requests from people on the street, in red pen so they stand apart from your own list.
  if (asks.length) {
    ctx.fillStyle = '#B5392F';
    ctx.font = `700 15px ${HAND}`;
    ctx.fillText('Requests:', 38, ry);
    ry += rule;
    ctx.font = `400 15px ${HAND}`;
    asks.forEach((lines) => {
      lines.forEach((line, n) => ctx.fillText(line, 38, ry + n * rule));
      ry += lines.length * rule;
    });
  }

  ctx.fillStyle = '#9A8F7E';
  ctx.font = `400 12px ${HAND}`;
  ctx.fillText('the till decides!', 38, h - 10);
  ctx.restore();
}

// The list must say the whole thing: reading the name exactly is the game, so it wraps
// rather than clipping.
function wrapLines(ctx, text, max) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

// The trolley as a till receipt: what is in it, what it comes to, and what that leaves you.
export function drawPurse(ctx, { budget, bag, shop, view }) {
  const priced = bag.map((p) => ({ p, price: p.paid ?? shelfPrice(p, shop) }));
  const total = priced.reduce((n, r) => n + r.price, 0);
  const sum = tillSummary(budget, total);
  const shown = priced.slice(-5);
  const hidden = priced.length - shown.length;
  const w = 200;
  const x = view.width - w - 16;
  const y = 12;
  const line = 15;
  const h = 64 + Math.max(1, shown.length + (hidden ? 1 : 0)) * line + 62;

  ctx.save();
  ctx.fillStyle = 'rgba(40, 34, 26, 0.16)';
  ctx.fillRect(x + 3, y + 4, w, h);
  ctx.fillStyle = '#FDFDFA';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h);
  // A torn, zigzag bottom edge, the way a receipt comes off the roll.
  const teeth = 14;
  for (let i = teeth; i >= 0; i--) {
    ctx.lineTo(x + (w / teeth) * i, y + h + (i % 2 ? 6 : 0));
  }
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = `700 12px ${MONO}`;
  ctx.fillText(shop.name.toUpperCase(), x + w / 2, y + 22);
  ctx.font = `400 10px ${MONO}`;
  ctx.fillStyle = MUTED;
  ctx.fillText(shop.staff ? 'STAFF \u00B7 HALF PRICE' : 'YOUR TROLLEY', x + w / 2, y + 36);

  ctx.textAlign = 'left';
  ctx.font = `400 11px ${MONO}`;
  let ly = y + 58;
  if (!shown.length) {
    ctx.fillStyle = MUTED;
    ctx.fillText('nothing yet', x + 12, ly);
    ly += line;
  }
  if (hidden) {
    ctx.fillStyle = MUTED;
    ctx.fillText(`+ ${hidden} more`, x + 12, ly);
    ly += line;
  }
  for (const { p, price } of shown) {
    ctx.fillStyle = INK;
    ctx.fillText(fit(ctx, productName(p).toUpperCase(), w - 74), x + 12, ly);
    ctx.textAlign = 'right';
    ctx.fillText(money(price), x + w - 12, ly);
    ctx.textAlign = 'left';
    ly += line;
  }

  ctx.strokeStyle = '#BDB7AA';
  ctx.setLineDash([3, 3]);
  ctx.beginPath(); ctx.moveTo(x + 10, ly - 6); ctx.lineTo(x + w - 10, ly - 6); ctx.stroke();
  ctx.setLineDash([]);

  const row = (label, value, colour = INK, bold = false) => {
    ctx.font = `${bold ? 700 : 400} 11px ${MONO}`;
    ctx.fillStyle = colour;
    ctx.fillText(label, x + 12, ly + 8);
    ctx.textAlign = 'right';
    ctx.fillText(value, x + w - 12, ly + 8);
    ctx.textAlign = 'left';
    ly += line;
  };
  row(`TOTAL  ${bag.length} item${bag.length === 1 ? '' : 's'}`, money(sum.total), INK, true);
  row('MONEY', money(sum.had));
  if (sum.over > 0) row('OVER BY', money(sum.over), '#B5392F', true);
  else row('LEFT', money(sum.change), '#1F7A5A', true);
  ctx.restore();
}

function fit(ctx, text, max) {
  if (ctx.measureText(text).width <= max) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > max) out = out.slice(0, -1);
  return `${out}…`;
}

// What the hand is on, as a shelf-edge price tag. The tag is yellow normally, red when on
// special, blue when the price has gone up.
export const SIDE_NAME = ['Left side', 'Right side'];

export function drawFocus(ctx, { slot, shop, world, view, canTake, side = 0, turning = false }) {
  const w = 396, h = 78;
  const x = view.width / 2 - w / 2;
  const y = 14;

  ctx.save();
  ctx.fillStyle = 'rgba(40, 34, 26, 0.16)';
  roundRect(ctx, x + 3, y + 4, w, h, 10); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, x, y, w, h, 10); ctx.fill();

  if (!slot) {
    ctx.fillStyle = MUTED;
    ctx.font = '400 13px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Walk along an aisle and reach for a shelf', x + w / 2, y + 36);
    ctx.font = '400 11px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText('C takes you straight to the till  ·  hover ? for keys', x + w / 2, y + 56);
    ctx.textAlign = 'left';
    ctx.restore();
    sideChip(ctx, view, side, turning);
    return;
  }

  const state = world ? priceState(world, slot.product) : 'normal';
  const wanted = world ? demandFor(world, slot.product.id) : 0;
  const live = world ? livePrice(world, slot.product) : shelfPrice(slot.product, shop);
  // A label Oz swapped shows the swapped price, which is what the till charges.
  const price = slot.swapped ? swappedPrice(live) : live;

  // The product, in a little window on the left of the tag.
  ctx.fillStyle = '#F4F1EA';
  roundRect(ctx, x + 10, y + 10, 58, 58, 8); ctx.fill();
  drawProduct(ctx, slot.product, x + 39, y + 60, 1.45);

  const tagW = 104;
  const tx = x + w - tagW - 10;
  ctx.fillStyle = PRICE_TAG[state];
  roundRect(ctx, tx, y + 10, tagW, 58, 8); ctx.fill();
  ctx.fillStyle = PRICE_INK[state];
  ctx.textAlign = 'center';
  ctx.font = '400 10px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(state === 'special' ? 'ON SPECIAL' : state === 'risen' ? 'PRICE UP' : 'PRICE', tx + tagW / 2, y + 26);
  ctx.font = '700 21px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(money(price), tx + tagW / 2, y + 50);
  ctx.font = '400 10px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(canTake ? 'Space to take' : 'none left', tx + tagW / 2, y + 63);

  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = '500 14px ui-sans-serif, system-ui, sans-serif';
  const nameMax = tx - (x + 78) - 8;
  const lines = wrapLines(ctx, productName(slot.product), nameMax).slice(0, 2);
  lines.forEach((l, i) => ctx.fillText(l, x + 78, y + 28 + i * 17));

  ctx.fillStyle = MUTED;
  ctx.font = '400 11px ui-sans-serif, system-ui, sans-serif';
  const stock = slot.count === 0 ? 'none left' : slot.count === 1 ? 'last one' : `${slot.count} on the shelf`;
  const crowd = wanted > 1 ? `  ·  ${wanted} want it` : '';
  ctx.fillText(`${stock}  ·  ${slot.aisle}${crowd}`, x + 78, y + 64);
  ctx.restore();

  sideChip(ctx, view, side, turning);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Which side of the aisle you face. Bottom-right, clear of the receipt, which now grows.
function sideChip(ctx, view, side, turning) {
  const w = 210;
  paper(ctx, view, view.height - 40, `${SIDE_NAME[side] ?? 'Side'}  ·  Shift to turn round`,
    { cx: view.width - w / 2 - 14, least: w, h: 26, size: 11, tone: turning ? 'peach' : 'cream' });
}

export function drawTillPrompt(ctx, view, message = 'Press Enter to go through the till') {
  paper(ctx, view, view.height - 72, message, { tone: 'mint', least: 320 });
}

// A message that comes and goes, for things like being told to pay before leaving.
export function drawToast(ctx, view, toast, y = view.height - 160) {
  if (!toast) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, toast.t * 2);
  paper(ctx, view, y, toast.text, { tone: 'peach' });
  ctx.restore();
}

export function drawConfirm(ctx, view, confirm) {
  ctx.fillStyle = 'rgba(28, 24, 18, 0.5)';
  ctx.fillRect(0, 0, view.width, view.height);
  // Wide enough for its longest line: a work door can offer many kinds of work (D138, D140).
  const keys = confirm.keys ?? 'Enter  yes          Esc  no';
  ctx.font = '500 13px ui-sans-serif, system-ui, sans-serif';
  const w = Math.min(view.width - 40, Math.max(400, ctx.measureText(keys).width + 60)), h = 150;
  const x = view.width / 2 - w / 2;
  const y = view.height / 2 - h / 2;
  ctx.fillStyle = '#FFFDF7';
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '500 19px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(confirm.title, view.width / 2, y + 44);
  ctx.fillStyle = MUTED;
  ctx.font = '400 13px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(confirm.body, view.width / 2, y + 74);
  ctx.fillStyle = INK;
  ctx.font = '500 13px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(keys, view.width / 2, y + 116);
  ctx.textAlign = 'left';
}

// The moment you come out: tells you where you are and what this place is for.
export function drawStreetBanner(ctx, view, t) {
  if (!t) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, t);
  // Clear of the card in the top-left corner.
  const cx = view.width / 2 + 40;
  paper(ctx, view, 22, "You're outside!", { cx, tone: 'mint', least: 180, h: 32, size: 16 });
  paper(ctx, view, 60, "Sell what you don't need. The shop door is behind you.", { cx, h: 28, size: 12 });
  ctx.restore();
}

// Key commands, behind a question mark in the bottom-left corner. Hover it, or press H.
const SHIFT_END = [
  ['B', 'at home time: your bad habit, if it is a work one'],
  ['Esc', 'go home early'],
];
const HELP = {
  shop: [
    ['← →', 'walk (into people to push past)'],
    ['↑ ↓', 'reach a higher or lower shelf'],
    ['Space', 'take what your hand is on'],
    ['Click', 'take a product, or read about one'],
    ['I', 'read the label'],
    ['Shift', 'turn round to the other side'],
    ['X', 'shove the nearest shopper'],
    ['C', 'go straight to the till'],
    ['Enter', 'pay at the till, or leave by the door'],
    ['Enter', "in Sainsbury's: the clothes corner, past the tills"],
    ['S', 'at the door: sneak out without paying (bad!)'],
    ['B', 'your bad habit, where you can do it (bad!)'],
    ['N', 'start a new game'],
  ],
  street: [
    ['← →', 'walk along the street'],
    ['Enter', 'talk to the person with the yellow circle'],
    ['Enter', 'at a door: go into that shop'],
    ['T K C', 'work door: the till; bake; dress the customers'],
    ['A', 'work door, Supervisor: stack shelves'],
    ['D', 'work door, Manager: check deliveries'],
    ['N', 'work door, Boss: train new staff'],
    ['R', 'work door: your helper works (half pay)'],
    ['!', 'someone with a request: bring it for a reward'],
    ['\u2605', 'somebody in your story is waiting: Enter to talk'],
    ['P', 'your phone: Uber, Bustum, Stay Away, Loyds, Homes, shop, wallet, things'],
    ['G', 'by a brick wall: spray your name (bad!)'],
    ['B', 'your bad habit, where you can do it (bad!)'],
    ['M', 'at Waitrose or the post office: sell your stamps'],
    ['C', 'at your own door: plug in your electric car'],
    ['S', 'your own scooter, once you have it: hop on or off'],
    ['N', 'start a new game'],
  ],
  scene: [['Enter', 'hear what they say next']],
  parcels: [['1 2 3', 'pick the box, then the label'], ['\u2190 \u2192', 'choose, or ride down the street'], ['\u2191 \u2193', 'riding: swap the parcel in your hand'], ['Enter', 'choose it, or give the parcel to this house'], ['Esc', 'stop, and keep what you earned']],
  toyshop: [['\u2190 \u2191 \u2192 \u2193', 'look at the toys'], ['Enter', 'buy it, or swap yours for it'], ['Esc', 'go back outside']],
  homeshop: [
    ['\u2190 \u2192', 'walk round the shop'],
    ['Enter', 'buy the thing you are next to, or go out of the door'],
    ['Esc', 'leave the shop'],
  ],
  estate: [
    ['\u2191 \u2193', 'choose a home'],
    ['Enter', 'buy it'],
    ['Esc', 'back'],
  ],
  moneyshop: [
    ['\u2191 \u2193', 'choose how much to swap'],
    ['Enter', 'swap it (no fee here)'],
    ['Esc', 'back'],
  ],
  cardstand: [
    ['Enter', 'buy the postcard'],
    ['Esc', 'back'],
  ],
  stampsell: [
    ['\u2191 \u2193', 'choose a stamp'],
    ['Enter', "sell it (today's favourite sells for double)"],
    ['Esc', 'back'],
  ],
  secondhand: [
    ['↑ ↓', 'choose something'],
    ['Enter', 'sell it for half price'],
    ['Esc', 'leave the shop'],
  ],
  trade: [
    ['← →', 'choose what to offer'],
    ['↑ ↓', 'raise or lower your price'],
    ['Enter', 'make the offer'],
    ['Esc', 'walk away'],
  ],
  office: [
    ['\u2191 \u2193', 'choose a job or an answer'],
    ['1 2 3', 'pick an answer'],
    ['Enter', 'apply, or answer'],
    ['Esc', 'leave the office'],
  ],
  counter: [
    ['Space', 'scan the next thing'],
    ['1 2 3', 'say something to the customer'],
    ['1 2 3', 'abroad: say hello back in their language (a \u20AC1 tip)'],
    ['1 2 3 4', 'abroad: pick what goes in the food you make'],
    ['Space', 'abroad: hold it to pour, dip or scoop, and let go in time'],
    ['0\u20139 .', 'type on the calculator'],
    ['Q W E', 'times, add, take away'],
    ['Enter', 'equals'],
    ['\u232B', 'clear the calculator'],
    ['Space', 'give the change'],
    ...SHIFT_END,
  ],
  sort: [['1 2 3 4', 'drop the letter in that sack'], ...SHIFT_END],
  stack: [['1 2 3 4', 'put it on that shelf'], ['Space', 'open a wobbly box'], ...SHIFT_END],
  deliveries: [['1 2 3 4', 'the short line, or 4 if all there'], ['Space', 'open a wobbly box'], ...SHIFT_END],
  train: [['Space', 'stop the new worker going wrong'], ['1 2 3', 'pick the right way to teach them'], ...SHIFT_END],
  bake: [['1 2 3 4', 'put it in the mix'], ['Space', 'take it out of the oven when it is golden'], ...SHIFT_END],
  dress: [['1 2 3 4', 'pick a hat, then a top, then shoes'], ['\u232B', 'put the last one back'], ...SHIFT_END],
  recipes: [
    ['\u2191 \u2193', 'choose a riddle'],
    ['Arrows', 'move round the pantry'],
    ['Enter', 'try that riddle, or put that thing in (or take it out)'],
    ['Space', 'take it out of the oven when it is golden'],
    ['Esc', 'back to the book, or go home'],
  ],
  van: [['\u2190 \u2192', 'drive along the street'], ['Space', 'deliver at this door'], ...SHIFT_END],
  park: [
    ['\u2190 \u2192', 'walk around the park'],
    ['Enter', 'at the caravan: go home; at the gate: the shops'],
    ['C', 'at your own door: plug in your electric car'],
    ['P', 'your phone: Uber, Bustum, Stay Away, Loyds, Homes, shop, wallet, things'],
  ],
  seaside: [
    ['\u2190 \u2192', 'walk along the seafront'],
    ['Enter', 'at the van: an ice cream; at the station: the train back'],
    ['Enter', 'at the footpath: walk home (free, takes ages)'],
    ['C', 'at your own door: plug in your electric car'],
    ['P', 'your phone: Uber home, Bustum, wallet, your things'],
  ],
  places: [
    ['\u2190 \u2192', 'walk along, or paddle a boat'],
    ['Enter', 'at a gate, a station or a stall: use it'],
    ['J  W', 'at the café, the churros stall or the gelato cart: ask for a job, then work'],
    ['Esc', 'stand up from a seat or a bench'],
    ['P', 'your phone: Uber, Bustum, Stay Away, Loyds, Homes, shop, wallet, things'],
  ],
  ride: [
    ['Space', 'you spotted something special: put it in your book'],
    ['Enter', 'get there sooner (not when you walk)'],
  ],
  boat: [
    ['\u2190 \u2192', 'paddle: press them in turn, fast'],
    ['Space', 'you spotted something special: put it in your book'],
  ],
  foxwon: [
    ['Enter', 'carry on'],
  ],
  river: [
    ['\u2190 \u2192', 'paddle: press them in turn, fast'],
    ['\u2191 \u2193', 'steer round ducks, rocks and logs'],
    ['Space', 'you spotted something special: put it in your book'],
  ],
  dock: [
    ['\u2191 \u2193', 'a calm ride or a race'],
    ['Enter', 'set off'],
    ['Esc', 'back'],
  ],
  hotel: [
    ['\u2190 \u2192', 'walk; nights at the desk; TV channels'],
    ['Enter', 'book, check in or out, lift, sleep, eat, TV, sit'],
    ['\u2191 \u2193', 'choose a room, a lift stop, or kitchen food'],
    ['R', 'room service, at the suite\'s posh table'],
    ['Esc', 'leave the desk or kitchen, or get up'],
    ['P', 'your phone'],
  ],
  pool: [
    ['\u2190 \u2192', 'walk to the diving board or the lift'],
    ['Enter', 'climb up to dive, or call the lift'],
    ['Space', 'on the board: press just as it dips, three times'],
    ['Space', 'in the air: hold to spin, let go to go in straight'],
    ['P', 'your phone'],
  ],
  clothes: [
    ['\u2190 \u2191 \u2192 \u2193', 'choose a hat, a top or shoes'],
    ['Enter', 'try it on; once more to buy it'],
    ['Enter', 'one you own: put it on, or take it off'],
    ['Esc', 'go back'],
  ],
  home: [
    ['\u2190 \u2192', 'walk to the bed, cooker, desk, door or wardrobe'],
    ['Enter', 'use it; at the table, make a stamp'],
    ['\u2191 \u2193', 'choose in the cupboard, a dinner, or the stamp part'],
    ['\u2190 \u2192', 'at the table: change the picture, colour or border'],
    ['D', 'decorate: your things, and your cosy stars'],
    ['\u2190 \u2191 \u2192 \u2193', 'move a thing anywhere; Enter puts it down'],
    ['X', 'put a thing back in the box'],
    ['E', 'turn on the TV, the music or the train'],
    ['S', 'stroke your fox cub, once it lives with you'],
    ['Esc', 'close the cupboard, cooker or table'],
    ['P', 'your phone'],
  ],
  phone: [
    ['\u2191 \u2193', 'choose'],
    ['Enter', 'open, ride, drive, book, pay back, swap money'],
    ['\u2190 \u2192', 'nights in Stay Away; bus or train'],
    ['\u2190 \u2191 \u2192 \u2193', 'move about your spotting book and recipe book'],
    ['Esc', 'back'],
    ['P', 'put the phone away'],
  ],
  drive: [
    ['\u2190 \u2192', 'steer: keep the car in its lane'],
    ['\u2191', 'go faster; let go when it says Slow down!'],
    ['\u2193', 'brake: stop at red lights (the top of the road warns you)'],
    ['Lanes', 'the blue sign says where each lane goes'],
    ['Esc', 'park and get out'],
    ['Enter', 'stuck: phone the breakdown truck'],
  ],
  garage: [
    ['\u2191 \u2193', 'petrol or charge, tyres, engine, drive on'],
    ['1 2 3 4', 'choose by number'],
    ['Enter', 'buy it, or drive on'],
    ['P', 'your phone'],
  ],
  post: [
    ['\u2191 \u2193', 'choose a letter'],
    ['Enter', 'take it to the counter, buy a stamp'],
    ['1', 'stick the stamp on'],
    ['a\u2013z 0\u20139', 'type the address from the sticker'],
    ['Enter', 'send it'],
    ['Esc', 'leave the post office'],
  ],
  till: [
    ['Enter', 'speed up the scanner'],
    ['Space', 'put an item back (if over budget)'],
    ['Esc', 'keep shopping'],
  ],
};
const HELP_FOR = {
  homeshop: 'homeshop', clothes: 'clothes', scene: 'scene', toyshop: 'toyshop', parcels: 'parcels',
  shop: 'shop', info: 'shop', putback: 'till', scan: 'till', receipt: 'till',
  street: 'street', confirm: 'street', trade: 'trade', secondhand: 'secondhand',
  office: 'office', post: 'post', park: 'park', home: 'home', phone: 'phone', taxi: 'ride', bus: 'ride', seaside: 'seaside', walk: 'ride', airport: 'places', italy: 'places', france: 'places', spain: 'places', lobby: 'hotel', lift: 'hotel', room: 'hotel', pool: 'pool', boat: 'boat', foxwon: 'foxwon', river: 'river', dock: 'dock', estate: 'estate', stampsell: 'stampsell', moneyshop: 'moneyshop', cardstand: 'cardstand', drive: 'drive', garage: 'garage',
};

export const HELP_BUTTON = { x: 30, y: -30, r: 15 };   // y is measured from the bottom

export function drawHelp(ctx, { view, state, shift, mouse, pinned }) {
  const bx = HELP_BUTTON.x;
  const by = view.height + HELP_BUTTON.y;
  const hover = Math.hypot(mouse.x - bx, mouse.y - by) <= HELP_BUTTON.r + 4;

  ctx.save();
  const on = hover || pinned;
  dot(ctx, bx, by + 2.5, HELP_BUTTON.r + 0.5, alpha(SHADOW, 0.35));
  dot(ctx, bx, by, HELP_BUTTON.r, on ? '#2B7F5F' : '#FFFBF4');
  dot(ctx, bx, by, HELP_BUTTON.r - 2, on ? '#4FA583' : fade(ctx, 0, by - 14, 0, by + 14, '#FFE3EA', '#D8F2E4'));
  ctx.fillStyle = on ? '#FFFFFF' : PLUM;
  ctx.font = `700 16px ${ROUNDED}`;
  ctx.textAlign = 'center';
  ctx.fillText('?', bx, by + 6);
  ctx.textAlign = 'left';
  ctx.restore();

  if (!hover && !pinned) return;
  // At work, only the keys for the job in hand: all of them together are taller than the screen.
  const rows = state === 'work' ? HELP[shift] ?? HELP.counter : HELP[HELP_FOR[state] ?? 'shop'];
  const keyFont = `600 12px ${MONO}`, wordFont = `400 12px ${ROUNDED}`;
  const wide = (face, words) => { ctx.font = face; return ctx.measureText(words).width; };
  // As wide as its longest line.
  const w = Math.max(300, ...rows.map(([key, what]) => wide(keyFont, key) + wide(wordFont, what) + 56));
  const h = 46 + rows.length * 22;
  const x = 14;
  const y = by - HELP_BUTTON.r - 10 - h;
  ctx.save();
  rr(ctx, x + 1, y + 5, w, h, 18, alpha(SHADOW, 0.28));
  rr(ctx, x, y, w, h, 18, '#FFFBF6');
  rr(ctx, x + 2.5, y + 2.5, w - 5, h - 5, 15.5, fade(ctx, x, y, x + w * 0.4, y + h, '#FFE6ED', '#FFF9F4', '#E2F6EA'));
  ctx.fillStyle = PLUM;
  ctx.font = `500 14px ${ROUNDED}`;
  ctx.fillText('Keys', x + 16, y + 26);
  ctx.font = `400 11px ${ROUNDED}`;
  ctx.textAlign = 'right';
  ctx.fillText('H to keep this open', x + w - 16, y + 26);
  ctx.textAlign = 'left';
  rows.forEach(([key, what], i) => {
    const ry = y + 50 + i * 22, kw = wide(keyFont, key) + 14;
    rr(ctx, x + 16, ry - 12, kw, 18, 6, alpha(SHADOW, 0.35));
    rr(ctx, x + 16, ry - 13.5, kw, 18, 6, '#FFFFFF');
    ctx.fillStyle = '#7A5AA8';
    ctx.fillText(key, x + 23, ry);
    ctx.font = wordFont;
    ctx.fillStyle = PLUM;
    ctx.fillText(what, x + 16 + kw + 10, ry);
  });
  ctx.restore();
}
