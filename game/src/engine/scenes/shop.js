// Inside a shop: choosing who you are, walking the aisles, the till and the receipt.
// Installed by game.js, which owns the shared state and the frame loop.

import { noDecor } from '../decor.js';
import { newBook } from '../recipebook.js';
import { CHARACTERS } from '../../../data/characters.js';
import { catalogueFor, shelfPrice, money } from '../catalogue.js';
import { rng, generateList, buildReceipt } from '../list.js';
import { buildWorld, slotUnderHand, slotAtPoint, livePrice, isSpecial, LAYOUT, SIDES } from '../world.js';
import { updateShoppers, updateStaff, shopperAt, pushPast, nudge, REACH_RANGE } from '../crowd.js';
import { scanBeep, takeBeep, tillDone, beep } from '../audio.js';
import { drawCharacter, shoulderPoint } from '../../art/character.js';
import { CLOTH } from '../../art/palette.js';
import {
  drawShopBackground, drawBays, drawStock, drawTill, drawTrolley, drawVignette,
  TROLLEY_AHEAD, TROLLEY_HANDLE,
} from '../../art/shop.js';
import {
  drawReachArm, spawnFlyer, drawFlyer, drawTrolleyLoad, drawShoveMark, drawGroundShadow, drawWantBubble,
} from '../../art/effects.js';
import { drawBakeStand } from '../../art/bakestand.js';
import { drawClothesCorner } from '../../art/clothes.js';
import { newClothes } from '../clothes.js';
import { newStory } from '../story.js';
import { CLOTHES, SLOTS } from '../../../data/clothes.js';
import { seasonOn } from '../seasons.js';
import { drawSeasonBackdrop, drawSeasonOverlay } from '../../art/season.js';
import { drawList, drawPurse, drawFocus, drawTillPrompt } from '../../ui/hud.js';
import { drawSelect, drawScan, drawReceipt, drawPutBack, drawInfoCard } from '../../ui/screens.js';
import { buildStreet, streetOf, placeRequesters, placeLetterPeople } from '../street.js';
import { topUpRequests } from '../requests.js';
import { doorAction, canLeaveReceipt, streetSpawnX, leaveShop } from '../flow.js';
import { topUpLetters } from '../post.js';
import { WAKE, FULL_ENERGY } from '../daytime.js';
import { emptyHands, listForShop } from '../lists.js';
import { steal, REPUTATION_FOR_STEALING } from '../reputation.js';
import {
  doHabit, swappedPrice, canPutOnTab, canGrabAll, addToTab, payTab, newTab, payBackHere, differenceOwed, DEBTS,
  REPUTATION_FOR_HABIT, REPUTATION_FOR_CAUGHT, TAB_SHOP, TAB_LIMIT,
} from '../habits.js';

const SCAN_INTERVAL = 0.42;
const REACH_TIME = 0.44;
const BAKE_STAND_X = 236;   // between the door and the till

// The cashier is staff, not one of the ten, so they get their own look rather than
// borrowing a character the player might also be playing as.
// Shelf-fillers wear the shop's own colours so they read as staff, not shoppers.
const STAFF_LOOK = {
  skin: 'tan', hair: 'black', hairStyle: 'crop',
  top: 'vest', topColour: 'teal', trimColour: 'white',
  legs: 'trousers', legColour: 'charcoal',
  shoes: 'trainer', shoeColour: 'black',
  height: 1, build: 1.02, extras: [],
};

const CASHIER = {
  skin: 'olive', hair: 'darkBrown', hairStyle: 'bun',
  top: 'vest', topColour: 'teal', trimColour: 'white',
  legs: 'trousers', legColour: 'charcoal',
  shoes: 'flat', shoeColour: 'black',
  height: 1, build: 1, extras: [],
};

export function installShopScene(core) {
  const { g, ctx, input, VIEW, say, newPlayer, clamp, walkSpeed, productById, ALL_PRODUCTS, makeRequestId, makeLetterId, npcLook, shopFor, playerLook } = core;

  // `hand` is the list you wrote at the desk (D114), or null for a new random one. Your own
  // list goes into the shop with you and is used up; the random draw still happens first, so
  // a saved trip rebuilds the same shelves either way.
  function startRun(character, seed = Date.now(), keepPurse = false, shopId = 'superdrug-easy', hand = null) {
    const random = rng(seed);
    if (!keepPurse) g.job = null;
    core.shop = shopFor(shopId);
    core.catalogue = catalogueFor(core.shop);
    g.shopId = core.shop.id;
    g.character = character;
    if (!keepPurse) {
      g.purse = character.startMoney;
      g.stock = [];
      g.reputation = character.reputation;
      g.requests = [];
      g.letters = [];
      Object.assign(g, {
        feelings: null, day: 1, hunger: 100, time: WAKE, energy: FULL_ENERGY, store: [], graffiti: [], home: 'caravan', stamps: [], stampSales: null, euros: 0, ecard: { owed: 0 }, abroadJobs: {}, vanRounds: 0, car: false, fines: [], drive: null, decor: noDecor(), homeShop: null, sightings: [], story: newStory(), scene: null, toys: null, parcels: null, recipes: newBook(), bakeSales: null, clothes: newClothes(), fitting: null, felt: null, lookout: null, fox: null, foxWon: null,
        card: { owed: 0 }, booking: null,
        tab: character.owes ? newTab(character.owes) : null, lists: emptyHands(),
      });
    }
    g.budget = g.purse;
    // Kept so a saved run can rebuild exactly this shop and this list.
    g.shopSeed = seed;
    g.budgetAtStart = g.budget;
    g.list = generateList(core.shop, core.catalogue, g.budget, random);
    g.ownList = hand === null ? null : g.lists[hand];
    if (g.ownList) {
      g.list = listForShop(g.ownList, core.catalogue).list;
      const h = [...g.lists]; h[hand] = null; g.lists = h;
    }
    g.world = buildWorld(core.shop, core.catalogue, g.list, random);
    g.bag = [];
    g.flyers = [];
    g.player = newPlayer();
    g.camera = 0;
    g.state = 'shop';
  }

  const spent = () => Math.round(g.bag.reduce((n, p) => n + (p.paid ?? shelfPrice(p, core.shop)), 0) * 100) / 100;

  // You can only leave with what you can pay for, so an over-budget trolley stops at the
  // put-back screen and the player chooses what goes back (design decision from the
  // second interview).
  function goToTill() {
    if (spent() > g.budget) {
      g.putBack = { index: 0 };
      g.state = 'putback';
      beep({ freq: 220, length: 0.18, type: 'sawtooth', gain: 0.04 });
      return;
    }
    g.receipt = { ...buildReceipt({ list: g.list, bag: g.bag, budget: g.budget, shop: core.shop }), ownList: !!g.ownList };
    g.scan = { items: g.receipt.scanned, shown: 0, timer: 0, running: 0, done: false };
    g.state = 'scan';
  }

  const trolleyPoint = () => ({
    x: g.player.x + g.player.facing * 26,
    y: LAYOUT.floorY - 20,
  });

  function takeFrom(slot) {
    const { player } = g;
    if (!slot || slot.count <= 0 || player.stagger > 0) return;
    // The price is taken before the count drops, so you pay what the label said, even a
    // label Oz swapped.
    const price = livePrice(g.world, slot.product);
    const taken = slot.swapped
      ? { ...slot.product, paid: swappedPrice(price), full: price }
      : { ...slot.product, paid: price };
    slot.count -= 1;
    player.reach = { slot, t: 0 };
    player.facing = slot.x >= player.x ? 1 : -1;
    const to = trolleyPoint();
    g.flyers.push(spawnFlyer(taken, slot.x, slot.y - 10, to.x, to.y));
    g.bag.push(taken);
    takeBeep();
  }

  function advanceFlyers(dt) {
    for (const f of g.flyers) f.t += dt;
    g.flyers = g.flyers.filter((f) => f.t < f.dur);
  }

  let saveIn = 1.5;

  function updateSelect() {
    if (input.tapped('ArrowLeft')) g.pick = (g.pick + CHARACTERS.length - 1) % CHARACTERS.length;
    if (input.tapped('ArrowRight')) g.pick = (g.pick + 1) % CHARACTERS.length;
    if (input.tapped('Enter') || input.tapped('Space')) startRun(CHARACTERS[g.pick]);
  }

  function updateInfo() {
    if (input.tapped('Escape') || input.tapped('Backspace') || input.tapped('Enter')
      || input.tapped('Space') || input.tapped('KeyI')) {
      g.info = null;
      g.state = 'shop';
    }
  }

  function updateShop(dt) {
    const { player, world } = g;
    player.stagger = Math.max(0, player.stagger - dt);
    if (player.hit) {
      player.hit.t += dt;
      if (player.hit.t > 0.3) player.hit = null;
    }
    if (player.reach) {
      player.reach.t += dt;
      if (player.reach.t > REACH_TIME) player.reach = null;
    }
    advanceFlyers(dt);

    if (input.tapped('ArrowUp')) player.level = clamp(player.level - 1, 0, core.shop.shelfLevels - 1);
    if (input.tapped('ArrowDown')) player.level = clamp(player.level + 1, 0, core.shop.shelfLevels - 1);

    if (input.tapped('KeyX')) shoveNearest();
    // Turning to face the other side of the aisle. The shelving you cannot see is still
    // there, which is why a list item can be behind you.
    if (input.tapped('ShiftLeft') || input.tapped('ShiftRight') || input.tapped('KeyT')) {
      player.side = (player.side + 1) % SIDES;
      player.turn = 0.3;
      player.reach = null;
      beep({ freq: 520, length: 0.06, type: 'sine', gain: 0.03 });
    }
    player.turn = Math.max(0, player.turn - dt);

    let dir = 0;
    if (input.down('ArrowLeft')) dir -= 1;
    if (input.down('ArrowRight')) dir += 1;
    const walking = dir !== 0 && player.stagger <= 0;
    player.walk += ((walking ? 1 : 0) - player.walk) * Math.min(1, dt * 9);
    player.phase += dt * (walking ? 8.4 : 0);
    player.breath += dt * 2.1;
    if (dir !== 0 && player.stagger <= 0) {
      player.facing = dir;
      const next = player.x + dir * walkSpeed() * dt;
      const blocker = shopperAt(world, next, dir, player.side);
      if (blocker) {
        if (pushPast(player, blocker, dir, dt, world) === 'shoved') {
          beep({ freq: 170, length: 0.14, type: 'sawtooth', gain: 0.05 });
        }
      } else {
        player.x = clamp(next, 40, world.width - 40);
      }
    }

    updateShoppers(world, dt);
    updateStaff(world, dt);

    if (input.tapped('Space') && player.turn <= 0) takeFrom(slotUnderHand(world, player.x, player.level, player.side));
    if (input.tapped('KeyI')) {
      const here = slotUnderHand(world, player.x, player.level, player.side);
      if (here) { g.info = here; g.state = 'info'; }
    }
    // The tills are by the door: with a trolley Enter pays, without one it walks you out.
    if (input.tapped('Enter') && atTill() && g.bag.length) goToTill();
    else if (input.tapped('Enter') && atClothes()) { core.openClothes('shop'); return; }
    else if (input.tapped('Enter') && (atDoor() || atTill())) useDoor();
    if (input.tapped('KeyS') && atDoor() && g.bag.length) sneakOut();
    if (input.tapped('KeyB')) shopHabit();
    // C is checkout: straight to the till from anywhere, or out of the door if the trolley
    // is empty. Walking back the length of the shop was most of what made leaving hard.
    if (input.tapped('KeyC')) {
      if (g.bag.length) { player.x = g.world.tillX; player.reach = null; goToTill(); }
      else useDoor();
    }

    g.camera = clamp(player.x - VIEW.width / 2, 0, Math.max(0, world.width - VIEW.width));
    g.view.camera = g.camera;
  }

  const atTill = () => Math.abs(g.player.x - g.world.tillX) < 150;

  const atDoor = () => g.player.x < 150;
  const atClothes = () => !!g.world.clothesX && Math.abs(g.player.x - g.world.clothesX) < 130;

  // Stealing: out of the door without paying (D103). Caught, the staff take it all back and
  // you stay in the shop; not caught, it is all yours. Reputation drops either way.
  function sneakOut() {
    const out = steal({ stock: g.stock, reputation: g.reputation, bag: g.bag }, Math.random);
    g.reputation = out.reputation;
    if (out.caught) {
      // What the staff take back goes back on its shelf.
      for (const item of g.bag) {
        const slot = g.world.slots.find((sl) => sl.product.id === item.id);
        if (slot) slot.count += 1;
      }
      g.bag = [];
      beep({ freq: 150, length: 0.35, type: 'sawtooth', gain: 0.06 });
      say(`Stop, thief! The staff take it all back. \u2212${REPUTATION_FOR_STEALING} reputation`, 3.5);
      return;
    }
    g.stock = out.stock;
    g.bag = [];
    walkOutside(null);
    say(`You got away with it... but people saw. \u2212${REPUTATION_FOR_STEALING} reputation`, 3.5);
  }

  // B: the habits that happen in a shop (D106).
  const habit = () => g.character.habit;
  const slotHere = () => slotUnderHand(g.world, g.player.x, g.player.level, g.player.side);
  const lose = (caught) => `\u2212${REPUTATION_FOR_HABIT + (caught ? REPUTATION_FOR_CAUGHT : 0)} reputation`;

  function shopHabit() {
    const slot = slotHere();
    if (atTill() && !g.bag.length && owesHere()) payBack();
    else if (habit() === 'tab' && atTill() && g.bag.length) putOnTab();
    else if (habit() === 'swapLabels' && slot?.count > 0 && !slot.swapped) swapLabel(slot);
    else if (habit() === 'grabOffers' && canGrabAll(slot, isSpecial(g.world, slot?.product.id))) grabAll(slot);
    else {
      const how = {
        tab: 'Bring your trolley to the corner shop till to put it on your tab',
        swapLabels: 'Reach a shelf to swap its price label',
        grabOffers: 'Reach a shelf that is on offer, with more than one left',
      }[habit()];
      if (how) say(how, 2.5);
    }
  }

  // Oz: the label goes down to a fifth, unless a worker sees and puts it back.
  function swapLabel(slot) {
    const out = doHabit('swapLabels', g.reputation, Math.random);
    g.reputation = out.reputation;
    if (out.caught) {
      beep({ freq: 150, length: 0.35, type: 'sawtooth', gain: 0.06 });
      say(`Oi! A worker saw you swap the label and put it back. ${lose(true)}`, 3.5);
      return;
    }
    slot.swapped = true;
    g.tab = addToTab(g.tab, 0);
    beep({ freq: 900, length: 0.06, type: 'square', gain: 0.03 });
    say(`You swapped the label: now ${money(swappedPrice(livePrice(g.world, slot.product)))}. ${lose(false)}`, 3.5);
  }

  // Prim: every one left on an offer shelf, so nobody else gets any.
  function grabAll(slot) {
    const n = slot.count;
    g.reputation = doHabit('grabOffers', g.reputation, Math.random).reputation;
    for (let i = 0; i < n; i++) takeFrom(slot);
    say(`You grabbed all ${n}! Nobody else gets any. ${lose(false)}`, 3.5);
  }

  // Baz: "put it on my tab" at the corner shop, and out of the door without paying.
  function putOnTab() {
    const total = spent();
    if (!canPutOnTab(core.shop.id, total)) {
      say(core.shop.id === TAB_SHOP ? `Your tab only goes up to ${money(TAB_LIMIT)}. Put something back.`
        : 'Only the corner shop keeps a tab for you', 3);
      return;
    }
    g.reputation = doHabit('tab', g.reputation, Math.random).reputation;
    g.tab = addToTab(g.tab, total);
    g.stock = [...g.stock, ...g.bag.map((p) => ({ ...p, paid: 0 }))];
    g.bag = [];
    walkOutside(null);
    say(`"Put it on my tab!" You now owe ${money(g.tab.owed)}. ${lose(false)}`, 3.5);
  }

  // Paying back the notebook at the corner shop till, as much as you can afford.
  const owesHere = () => payBackHere(habit(), core.shop.id) && g.tab?.owed > 0;

  function payBack() {
    const out = payTab(g.tab, g.purse);
    if (!out.paid) { say('You have no money to pay back with', 2.5); return; }
    g.purse = Math.round((g.purse - out.paid) * 100) / 100;
    g.budget = g.purse;
    g.reputation = Math.min(100, g.reputation + out.gained);
    g.tab = out.tab;
    tillDone();
    const done = DEBTS[habit()]?.done ?? 'It is all paid back!';
    say(g.tab?.owed > 0
      ? `You paid back ${money(out.paid)}. Still owe ${money(g.tab.owed)}. +${out.gained} reputation`
      : `You paid back ${money(out.paid)}. ${done} +${out.gained} reputation`, 4);
  }

  // What B would do here, if anything, for the prompt.
  function habitHint(slot) {
    if (habit() === 'swapLabels' && slot?.count > 0 && !slot.swapped) {
      return `B: swap the price label (${lose(false)}, and you might get caught)`;
    }
    if (habit() === 'grabOffers' && canGrabAll(slot, isSpecial(g.world, slot?.product.id))) {
      return `B: grab every one on offer (${lose(false)})`;
    }
    return null;
  }

  function useDoor() {
    if (doorAction(g.bag.length) === 'walk-out') walkOutside(null);
    else say('Pay at the till first \u2014 press C to go straight there');
  }

  // X shoves whoever is closest. Clicking does the same, but a key means you can shove while
  // walking, which is the whole point of fighting for the last one.
  function shoveNearest() {
    const near = g.world.shoppers
      .filter((s) => s.side === g.player.side && Math.abs(s.x - g.player.x) < REACH_RANGE + 14)
      .sort((a, b) => Math.abs(a.x - g.player.x) - Math.abs(b.x - g.player.x))[0];
    if (!near) return;
    g.player.facing = near.x >= g.player.x ? 1 : -1;
    g.player.hit = { x: near.x, t: 0 };
    if (nudge(g.player, near, g.world) === 'shoved') {
      beep({ freq: 170, length: 0.14, type: 'sawtooth', gain: 0.05 });
    } else {
      beep({ freq: 430, length: 0.05, type: 'square', gain: 0.035 });
    }
  }

  function updatePutBack() {
    const n = g.bag.length;
    if (!n) { g.state = 'shop'; return; }
    if (input.tapped('ArrowLeft') || input.tapped('ArrowUp')) g.putBack.index = (g.putBack.index + n - 1) % n;
    if (input.tapped('ArrowRight') || input.tapped('ArrowDown')) g.putBack.index = (g.putBack.index + 1) % n;
    if (input.tapped('Space')) {
      g.bag.splice(g.putBack.index, 1);
      g.putBack.index = Math.max(0, Math.min(g.putBack.index, g.bag.length - 1));
      beep({ freq: 300, length: 0.07, type: 'triangle', gain: 0.04 });
    }
    if (input.tapped('Escape') || input.tapped('Backspace')) g.state = 'shop';
    if (input.tapped('Enter') && spent() <= g.budget) goToTill();
  }

  function updateScan(dt) {
    const scan = g.scan;
    if (input.tapped('Enter')) scan.timer = SCAN_INTERVAL;
    if (scan.shown < scan.items.length) {
      scan.timer += dt;
      if (scan.timer >= SCAN_INTERVAL) {
        scan.timer = 0;
        scan.running = Math.round((scan.running + scan.items[scan.shown].price) * 100) / 100;
        scan.shown += 1;
        scanBeep();
      }
      return;
    }
    if (!scan.done) { scan.done = true; scan.timer = 0; tillDone(); return; }
    scan.timer += dt;
    if (scan.timer > 0.9 || input.tapped('Enter')) { g.state = 'receipt'; g.receiptAt = g.clock; }
  }

  function updateReceipt() {
    // The receipt ignores keys for a moment, so hurrying the scan cannot skip it unread.
    if (!canLeaveReceipt(g.receiptAt, g.clock)) return;
    if (input.tapped('KeyR')) { g.state = 'select'; return; }
    if (input.tapped('Enter') || input.tapped('Space')) walkOutside(g.receipt);
  }

  // Out of the shop with the change in your pocket and the surplus in your bag. With no
  // receipt you bought nothing, and your money and stock are untouched.
  function walkOutside(receipt) {
    // Paying for swapped-label things at the till is when Oz comes to owe the difference.
    const difference = receipt ? differenceOwed(receipt.scanned) : 0;
    if (difference > 0) g.tab = addToTab(g.tab, difference, 0);
    const out = leaveShop({ purse: g.purse, stock: g.stock }, receipt);
    g.purse = out.purse;
    g.stock = out.stock;
    g.bag = [];
    g.streetSeed = Date.now() & 0xffff;
    g.streetFrom = core.shop.id;
    const street = streetOf(core.shop.id);
    g.street = buildStreet(g.world, rng(g.streetSeed), core.shop.id, street);
    g.requests = topUpRequests(g.requests ?? [], ALL_PRODUCTS, rng(g.streetSeed + 1), makeRequestId, street);
    placeRequesters(g.street, g.requests, productById);
    g.letters = topUpLetters(g.letters ?? [], rng(g.streetSeed + 2), makeLetterId);
    placeLetterPeople(g.street, g.letters);
    g.street.bannerT = 4;
    g.player = { ...newPlayer(), x: streetSpawnX(g.street.doorX) };
    g.camera = 0;
    g.state = 'street';
  }

  function drawShop() {
    const view = g.view;
    const { player, world } = g;
    const slot = slotUnderHand(world, player.x, player.level, player.side);

    drawShopBackground(ctx, world, view, player.side);
    drawSeasonBackdrop(ctx, world, view, g.clock, seasonOn(g.day));
    drawBays(ctx, world, view);
    drawSeasonOverlay(ctx, world, view, g.clock, seasonOn(g.day));
    drawStock(ctx, world, view, slot, player.side);
    drawTill(ctx, world, view);
    // The secret bakes you have found are for sale here, under your name (D157).
    if (core.shop.id === 'bakery') drawBakeStand(ctx, BAKE_STAND_X - view.camera, LAYOUT.floorY + 2, g.recipes.found, g.character.name);

    if (world.clothesX) drawClothesCorner(ctx, world.clothesX - view.camera, LAYOUT.floorY + 2, seasonOn(g.day), SLOTS.map((slot) => CLOTHES.find((c) => c.slot === slot && c.season === seasonOn(g.day))));

    for (const s of world.shoppers) {
      if (s.side !== player.side) continue;
      const look = npcLook(s.look);
      const sx = s.x - view.camera;
      const pose = { phase: s.phase ?? 0, walk: s.walk ?? 0, breath: s.breath ?? 0 };
      drawGroundShadow(ctx, sx, LAYOUT.floorY + 12, 24, 0.2);
      drawCharacter(ctx, look, {
        x: sx, y: LAYOUT.floorY + 12, height: 186, facing: s.facing,
        pose, reaching: !!s.reach, mood: s.shoving > 0 || s.nudged > 0 ? 'cross' : undefined,
      });
      if (s.reach) {
        const sh = shoulderPoint(sx, LAYOUT.floorY + 12, 186, look, s.facing);
        drawReachArm(ctx, {
          shoulder: sh,
          toX: s.reach.slot.x - view.camera, toY: s.reach.slot.y - 12,
          t: s.reach.t / 0.9, skin: look.skin, sleeve: CLOTH[look.topColour],
        });
      }
      if (s.shoving > 0 || s.nudged > 0) {
        drawShoveMark(ctx, sx, LAYOUT.floorY - 186, Math.max(s.shoving, s.nudged));
      }
      if (s.hunting && !s.reach) drawWantBubble(ctx, sx, LAYOUT.floorY - 196, s.hunting);
    }

    for (const w of world.staff ?? []) {
      if (w.side !== player.side) continue;
      const sx = w.x - view.camera;
      drawGroundShadow(ctx, sx, LAYOUT.floorY + 12, 24, 0.2);
      drawCharacter(ctx, STAFF_LOOK, {
        x: sx, y: LAYOUT.floorY + 12, height: 190, facing: w.facing,
        pose: { phase: w.phase ?? 0, walk: w.walk ?? 0, breath: w.breath ?? 0 },
        reaching: !!w.reach,
      });
      if (w.reach) {
        const sh = shoulderPoint(sx, LAYOUT.floorY + 12, 190, STAFF_LOOK, w.facing);
        drawReachArm(ctx, {
          shoulder: sh,
          toX: w.reach.slot.x - view.camera, toY: w.reach.slot.y - 12,
          t: w.reach.t / 0.9, skin: STAFF_LOOK.skin, sleeve: CLOTH[STAFF_LOOK.topColour],
        });
      }
    }

    if (slot && !player.reach) drawReachLine(ctx, player, slot, view);

    const px = player.x - view.camera;
    const tilt = player.stagger > 0 ? player.stagger * 0.5 : 0;
    const reachT = player.reach ? Math.min(1, player.reach.t / REACH_TIME) : 0;
    const baseY = LAYOUT.floorY + 16;
    const look = playerLook();
    const shoulder = shoulderPoint(px, baseY, 196, look, player.facing);
    // Rising on the toes for a high shelf, so the arm is not asked to do it all.
    const lift = player.reach
      ? Math.max(0, Math.min(14, (shoulder.y - (player.reach.slot.y - 12)) / 7)) * reachT
      : 0;

    drawGroundShadow(ctx, px, LAYOUT.floorY + 16, 27, 0.26);
    ctx.save();
    if (tilt) {
      ctx.translate(px, LAYOUT.floorY);
      ctx.rotate(-player.facing * tilt);
      ctx.translate(-px, -LAYOUT.floorY);
    }
    drawCharacter(ctx, look, {
      x: px, y: baseY - lift, height: 196, facing: player.facing,
      pose: { phase: player.phase, walk: player.walk, breath: player.breath },
      reaching: !!player.reach || !!player.hit, hold: [TROLLEY_AHEAD + TROLLEY_HANDLE[0], TROLLEY_HANDLE[1] + lift],
    });
    ctx.restore();

    if (player.reach) {
      drawReachArm(ctx, {
        shoulder: { ...shoulder, y: shoulder.y - lift },
        toX: player.reach.slot.x - view.camera, toY: player.reach.slot.y - 12,
        t: reachT, skin: look.skin, sleeve: CLOTH[look.topColour],
      });
    } else if (player.hit) {
      // The whack, so a shove is something you watch rather than just hear.
      const swing = Math.sin((player.hit.t / 0.3) * Math.PI);
      drawReachArm(ctx, {
        shoulder,
        toX: player.hit.x - view.camera, toY: LAYOUT.floorY - 100,
        t: swing, skin: look.skin, sleeve: CLOTH[look.topColour],
      });
    }

    const trolleyX = px + player.facing * TROLLEY_AHEAD;
    drawTrolley(ctx, trolleyX, LAYOUT.floorY + 16, player.facing);
    drawTrolleyLoad(ctx, g.bag.slice(0, g.bag.length - g.flyers.length), trolleyX, LAYOUT.floorY + 16, player.facing);
    ctx.save();
    ctx.translate(-view.camera, 0);
    for (const f of g.flyers) drawFlyer(ctx, f);
    ctx.restore();

    drawVignette(ctx, view);

    drawList(ctx, {
      list: g.list, bag: g.bag,
      requests: (g.requests ?? []).map((r) => ({ ...r, product: productById(r.productId) })),
    });
    drawPurse(ctx, { budget: g.budget, bag: g.bag, shop: core.shop, view });
    const tab = habit() === 'tab' && core.shop.id === TAB_SHOP;
    const hint = habitHint(slot);
    if (atTill() && g.bag.length) {
      drawTillPrompt(ctx, view, tab ? `Press Enter to pay, or B to put it on your tab (${lose(false)})` : 'Press Enter to pay at the till');
    }
    else if (atDoor() || atTill()) {
      drawTillPrompt(ctx, view, !g.bag.length && atTill() && owesHere() ? `Press Enter to leave, or B to pay back ${DEBTS[habit()]?.name ?? 'what you owe'} (${money(g.tab.owed)} owed)`
        : !g.bag.length ? 'Press Enter to leave the shop'
        : atDoor() ? `Pay at the till first, or S to sneak out without paying (\u2212${REPUTATION_FOR_STEALING} reputation)`
          : 'Pay at the till first');
    } else if (atClothes()) drawTillPrompt(ctx, view, 'Clothes corner: press Enter to try things on');
    else if (hint) drawTillPrompt(ctx, view, hint);
    drawFocus(ctx, { slot, shop: core.shop, world, view, canTake: !!slot && slot.count > 0, side: player.side, turning: player.turn > 0 });
  }

  // A faint line from the shoulder to the slot the hand is on, so it is obvious what Space
  // would take before you press it.
  function drawReachLine(ctx, player, slot, view) {
    ctx.save();
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = '#A99E88';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(player.x - view.camera, LAYOUT.floorY - 90);
    ctx.lineTo(slot.x - view.camera, slot.y - 10);
    ctx.stroke();
    ctx.restore();
  }

  let last = performance.now();

  Object.assign(core, { startRun, spent });

  // Clicking is the second way to reach: point at a product within arm's length and take
  // it, or point at a shopper and nudge them aside.
  function clickShop(lx, ly) {
    const worldX = lx + g.camera;
    const target = g.world.shoppers.find((s) =>
      s.side === g.player.side &&
      Math.abs(s.x - worldX) < 26 && ly > LAYOUT.floorY - 180 &&
      Math.abs(s.x - g.player.x) < REACH_RANGE);
    if (target) {
      g.player.facing = target.x >= g.player.x ? 1 : -1;
      g.player.hit = { x: target.x, t: 0 };
      if (nudge(g.player, target, g.world) === 'shoved') {
        beep({ freq: 170, length: 0.14, type: 'sawtooth', gain: 0.05 });
      } else {
        beep({ freq: 420, length: 0.05, type: 'square', gain: 0.03 });
      }
      return;
    }

    const slot = slotAtPoint(g.world, worldX, ly, g.player.side);
    if (slot && Math.abs(slot.x - g.player.x) <= REACH_RANGE) {
      g.player.level = slot.level;
      takeFrom(slot);
    } else if (slot) {
      // Out of arm's reach: show what it is rather than doing nothing.
      g.player.level = slot.level;
      g.info = slot;
      g.state = 'info';
    }
  }

  function clickSelect(lx) {
    const slot = (VIEW.width - 80) / CHARACTERS.length;
    const i = Math.floor((lx - 40) / slot);
    if (i >= 0 && i < CHARACTERS.length) {
      if (i === g.pick) startRun(CHARACTERS[i]); else g.pick = i;
    }
  }

  return {
    update: {
      select: updateSelect, info: updateInfo, shop: updateShop,
      putback: updatePutBack, scan: updateScan, receipt: updateReceipt,
    },
    draw: {
      select: () => drawSelect(ctx, { characters: CHARACTERS, index: g.pick, view: VIEW, t: g.clock }),
      shop: drawShop,
      info: () => { drawShop(); drawInfoCard(ctx, { slot: g.info, shop: core.shop, view: VIEW }); },
      putback: () => {
        drawShop();
        drawPutBack(ctx, { bag: g.bag, index: g.putBack.index, budget: g.budget, spent: spent(), shop: core.shop, view: VIEW });
      },
      scan: () => drawScan(ctx, {
        scan: g.scan, shop: core.shop, view: VIEW, t: g.clock, look: core.myLook(), cashier: CASHIER,
        had: g.budget, total: g.receipt?.spent ?? 0,
      }),
      receipt: () => drawReceipt(ctx, { receipt: g.receipt, shop: core.shop, view: VIEW }),
    },
    click: {
      select: clickSelect,
      receipt: () => { if (canLeaveReceipt(g.receiptAt, g.clock)) walkOutside(g.receipt); },
      shop: clickShop,
    },
  };
}
