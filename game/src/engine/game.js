// Chapter 1: choose a character, shop one Superdrug against an exact list, fight your way
// through the crowd, then find out at the till how you did.

import { CHARACTERS } from '../../data/characters.js';
import { getShop, SHOPS } from '../../data/shops.js';
import { catalogueFor, shelfPrice, money, productName } from './catalogue.js';
import { rng, generateList, buildReceipt } from './list.js';
import { buildWorld, slotUnderHand, slotAtPoint, livePrice, LAYOUT, SIDES } from './world.js';
import { updateShoppers, updateStaff, shopperAt, pushPast, nudge, REACH_RANGE } from './crowd.js';
import { createInput } from './input.js';
import { scanBeep, takeBeep, tillDone, beep } from './audio.js';
import { drawCharacter, shoulderPoint } from '../art/character.js';
import { CLOTH } from '../art/palette.js';
import { lookFromSeed } from '../art/looks.js';
import { drawShopBackground, drawBays, drawStock, drawTill, drawTrolley, drawVignette } from '../art/shop.js';
import {
  drawReachArm, spawnFlyer, drawFlyer, drawTrolleyLoad, drawShoveMark, drawGroundShadow,
  drawWantBubble, drawGlowRing, drawSpeech, drawRequestBadge, drawLetterBadge,
} from '../art/effects.js';
import { drawSeasonBackdrop, drawSeasonOverlay } from '../art/season.js';
import {
  drawList, drawPurse, drawFocus, drawTillPrompt, drawToast, drawConfirm, drawStreetBanner,
  drawHelp, HELP_BUTTON,
} from '../ui/hud.js';
import {
  drawSelect, drawScan, drawReceipt, drawPutBack, drawInfoCard,
  drawStreetHud, drawTradePanel, drawSecondhand,
} from '../ui/screens.js';
import { buildStreet, updateStreet, updateCars, nearestPerson, frontAt, placeRequesters, placeLetterPeople } from './street.js';
import { topUpRequests, deliver, deliverableIndex } from './requests.js';
import { drawStreet, STREET } from '../art/street.js';
import {
  sellTo, suggestedAsk, priceStep, streetBase, profitOn, wantedItem, wantLine, buyableFrom,
  secondhandOffer,
} from './trade.js';
import { doorAction, canLeaveReceipt, streetSpawnX, isAtDoor, leaveShop } from './flow.js';
import { snapshot, restore, readSave, writeSave } from './save.js';
import { JOBS, getJob } from '../../data/jobs.js';
import {
  pickQuestions, interviewPassed, hire, staffShop, addMistake, makeCustomer, rightChange,
  shiftPay, bellAfter, MAX_MISTAKES,
} from './office.js';
import { newCalc, press, calcValue } from './calculator.js';
import { drawOffice, drawWork, calcButtons } from '../ui/office.js';
import { topUpLetters, attempt, canBuyStamp, sent, STAMP_PRICE } from './post.js';
import { drawPost } from '../ui/post.js';
import {
  getHungrier, walkFactor, justGotHungry, moveItem, cook, newDay, canTakeTaxi, spotAt, TAXI_FARE,
} from './home.js';
import { RECIPES } from '../../data/recipes.js';
import { drawPark, PARK } from '../art/park.js';
import { drawHome, tummy, drawPhone, drawTaxiRide, PHONE_APPS, TAXI_STOPS } from '../ui/home.js';

const VIEW = { width: 960, height: 540 };
const WALK_SPEED = 240;
const SCAN_INTERVAL = 0.42;
const REACH_TIME = 0.44;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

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

export function createGame(canvas) {
  const ctx = canvas.getContext('2d');
  const input = createInput(window);
  // Which shop you are in changes; the street and the requests know about all of them.
  let shop = getShop('superdrug-easy');
  let catalogue = catalogueFor(shop);
  const ALL_PRODUCTS = [...new Map(SHOPS.flatMap(catalogueFor).map((p) => [p.id, p])).values()];
  const productById = (id) => ALL_PRODUCTS.find((p) => p.id === id);
  let requestCount = 0;
  const makeRequestId = () => `req${Date.now().toString(36)}${requestCount++}`;
  const makeLetterId = () => `let${Date.now().toString(36)}${requestCount++}`;
  const carriedLetters = () => (g.letters ?? []).filter((l) => l.carried);

  const g = {
    state: 'select',
    pick: 0,
    character: null,
    world: null, list: null, bag: [], budget: 0,
    player: newPlayer(),
    flyers: [],
    camera: 0,
    scan: null, receipt: null, putBack: null, info: null,
    purse: 0, stock: [], street: null, trade: null, secondhand: null,
    reputation: 0, requests: [], shopId: 'superdrug-easy', streetFrom: null,
    toast: null, confirm: null, receiptAt: 0, mouse: { x: -99, y: -99 }, helpPinned: false,
    job: null, office: null, work: null, letters: [], post: null,
    day: 1, hunger: 100, store: [], homeUi: null, phone: null, taxi: null,
    clock: 0,
    view: { ...VIEW, camera: 0 },
  };

  function newPlayer() {
    return {
      x: 60, facing: 1, level: 1, side: 0, turn: 0, stagger: 0,
      reach: null, hit: null, phase: 0, walk: 0, breath: 0,
    };
  }

  function startRun(character, seed = Date.now(), keepPurse = false, shopId = 'superdrug-easy') {
    const random = rng(seed);
    if (!keepPurse) g.job = null;
    shop = shopFor(shopId);
    catalogue = catalogueFor(shop);
    g.shopId = shop.id;
    g.character = character;
    if (!keepPurse) {
      g.purse = character.startMoney;
      g.stock = [];
      g.reputation = character.reputation;
      g.requests = [];
      g.letters = [];
      Object.assign(g, { day: 1, hunger: 100, store: [] });
    }
    g.budget = g.purse;
    // Kept so a saved run can rebuild exactly this shop and this list.
    g.shopSeed = seed;
    g.budgetAtStart = g.budget;
    g.list = generateList(shop, catalogue, g.budget, random);
    g.world = buildWorld(shop, catalogue, g.list, random);
    g.bag = [];
    g.flyers = [];
    g.player = newPlayer();
    g.camera = 0;
    g.state = 'shop';
  }

  // Staff pay half price in the shop they work in (D72).
  const shopFor = (id) => (g.job?.shopId === id ? staffShop(getShop(id)) : getShop(id));
  // You wear the uniform only in the place you work (D73).
  const uniformLook = (job) => ({ ...g.character.look, ...(job?.uniform ?? {}) });
  const playerLook = () => (g.state !== 'street' && g.job?.shopId === shop.id
    ? uniformLook(getJob(g.job.id)) : g.character.look);

  const spent = () => Math.round(g.bag.reduce((n, p) => n + (p.paid ?? shelfPrice(p, shop)), 0) * 100) / 100;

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
    g.receipt = buildReceipt({ list: g.list, bag: g.bag, budget: g.budget, shop });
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
    // The price is taken before the count drops, so you pay what the label said.
    const taken = { ...slot.product, paid: livePrice(g.world, slot.product) };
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
  // A save runs inside the frame loop, so an error here would freeze the game. Saving is a
  // convenience: if it fails, the game carries on and tries again next time.
  const saveNow = () => {
    try { writeSave(snapshot(g)); } catch (e) { console.warn('save skipped:', e.message); }
  };

  // Hungry and you walk slowly (D90).
  const walkSpeed = () => WALK_SPEED * walkFactor(g.hunger);

  function update(dt) {
    g.clock += dt;
    if (g.state !== 'select') {
      const before = g.hunger;
      g.hunger = getHungrier(g.hunger, dt);
      if (justGotHungry(before, g.hunger)) say('Your tummy is rumbling! Go home and make dinner', 3.5);
    }
    if (input.tapped('KeyP') && (['street', 'park'].includes(g.state)
      || (g.state === 'home' && g.homeUi?.mode === 'walk'))) {
      g.phone = { back: g.state, app: null, index: 0, message: null };
      g.state = 'phone';
      input.endFrame();
      return;
    }
    saveIn -= dt;
    if (saveIn <= 0) { saveIn = 1.5; saveNow(); }
    if (g.toast) { g.toast.t -= dt; if (g.toast.t <= 0) g.toast = null; }
    if (input.tapped('KeyH') && g.post?.mode !== 'type') g.helpPinned = !g.helpPinned;
    // N starts a new game, after asking: with saving on, it is the only way to start over.
    if (input.tapped('KeyN') && ['shop', 'street'].includes(g.state)) {
      const back = g.state;
      g.confirm = {
        title: 'Start a new game?',
        body: 'You go back to choosing who you are. This run is lost.',
        back,
        yes: () => { g.state = 'select'; g.world = null; g.street = null; },
      };
      g.state = 'confirm';
      input.endFrame();
      return;
    }
    if (g.state === 'select') updateSelect();
    else if (g.state === 'info') updateInfo();
    else if (g.state === 'street') updateStreetState(dt);
    else if (g.state === 'confirm') updateConfirm();
    else if (g.state === 'secondhand') updateSecondhand();
    else if (g.state === 'trade') updateTrade();
    else if (g.state === 'shop') updateShop(dt);
    else if (g.state === 'putback') updatePutBack();
    else if (g.state === 'scan') updateScan(dt);
    else if (g.state === 'receipt') updateReceipt();
    else if (g.state === 'office') updateOffice();
    else if (g.state === 'work') updateWork(dt);
    else if (g.state === 'post') updatePost(dt);
    else if (g.state === 'park') updatePark(dt);
    else if (g.state === 'home') updateHome(dt);
    else if (g.state === 'phone') updatePhone();
    else if (g.state === 'taxi') updateTaxi(dt);
    input.endFrame();
  }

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

    if (input.tapped('ArrowUp')) player.level = clamp(player.level - 1, 0, shop.shelfLevels - 1);
    if (input.tapped('ArrowDown')) player.level = clamp(player.level + 1, 0, shop.shelfLevels - 1);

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
    else if (input.tapped('Enter') && (atDoor() || atTill())) useDoor();
    // C is checkout: straight to the till from anywhere, or out of the door if the trolley
    // is empty. Walking back the length of the shop was most of what made leaving hard.
    if (input.tapped('KeyC')) {
      if (g.bag.length) { player.x = g.world.tillX; player.reach = null; goToTill(); }
      else useDoor();
    }

    g.camera = clamp(player.x - VIEW.width / 2, 0, Math.max(0, world.width - VIEW.width));
    g.view.camera = g.camera;
  }

  // Everyone else gets a look of their own, made from a number they carry, so the crowd is
  // full of different people and nobody is a copy of you.
  const npcLook = (i) => lookFromSeed(i);

  const atTill = () => Math.abs(g.player.x - g.world.tillX) < 150;
  const atDoor = () => g.player.x < 150;

  function useDoor() {
    if (doorAction(g.bag.length) === 'walk-out') walkOutside(null);
    else say('Pay at the till first \u2014 press C to go straight there');
  }

  const say = (text, seconds = 2.6) => { g.toast = { text, t: seconds }; };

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
    const out = leaveShop({ purse: g.purse, stock: g.stock }, receipt);
    g.purse = out.purse;
    g.stock = out.stock;
    g.bag = [];
    g.streetSeed = Date.now() & 0xffff;
    g.streetFrom = shop.id;
    g.street = buildStreet(g.world, rng(g.streetSeed), shop.id);
    g.requests = topUpRequests(g.requests ?? [], ALL_PRODUCTS, rng(g.streetSeed + 1), makeRequestId);
    placeRequesters(g.street, g.requests, productById);
    g.letters = topUpLetters(g.letters ?? [], rng(g.streetSeed + 2), makeLetterId);
    placeLetterPeople(g.street, g.letters);
    g.street.bannerT = 4;
    g.player = { ...newPlayer(), x: streetSpawnX(g.street.doorX) };
    g.camera = 0;
    g.state = 'street';
  }

  function updateStreetState(dt) {
    const { player, street } = g;
    player.stagger = Math.max(0, player.stagger - dt);

    let dir = 0;
    if (input.down('ArrowLeft')) dir -= 1;
    if (input.down('ArrowRight')) dir += 1;
    const walking = dir !== 0;
    player.walk += ((walking ? 1 : 0) - player.walk) * Math.min(1, dt * 9);
    player.phase += dt * (walking ? 8.4 : 0);
    player.breath += dt * 2.1;
    if (walking) {
      player.facing = dir;
      player.x = clamp(player.x + dir * walkSpeed() * dt, 40, street.width - 40);
    }

    updateStreet(street, dt);
    updateCars(street, dt);
    for (const p of street.people) if (p.thanked > 0) p.thanked -= dt;
    street.people = street.people.filter((p) => !(p.thanked !== undefined && p.thanked <= 0));

    street.bannerT = Math.max(0, (street.bannerT ?? 0) - dt);
    const person = nearestPerson(street, player.x);
    const front = frontAt(street, player.x);
    if (input.tapped('Enter')) {
      if (front?.kind === 'park') {
        goToPark(PARK.gateX + 140);
      } else if (front?.kind === 'post') {
        if (carriedLetters().length) g.post = { mode: 'pick', index: 0, typed: '', tries: 0, t: 0 };
        if (g.post) g.state = 'post';
        else say('You have no letters to post. Find someone with an envelope \u2709');
      } else if (front?.kind === 'office') {
        g.office = { mode: 'jobs', index: 0 };
        g.state = 'office';
      } else if (front?.kind === 'shop' && g.job?.shopId === front.shopId) {
        g.confirm = {
          title: `${front.name}: you work here`,
          body: 'Work a shift at the till, or go shopping at half price?',
          keys: 'Enter  work          S  shop          Esc  back',
          back: 'street',
          yes: startShift,
          alt: { code: 'KeyS', run: () => startRun(g.character, Date.now(), true, front.shopId) },
        };
        g.state = 'confirm';
      } else if (front?.kind === 'shop') {
        g.confirm = {
          title: `Go into the ${front.name}?`,
          body: 'A new shopping list. Your money and stock come with you.',
          back: 'street',
          yes: () => startRun(g.character, Date.now(), true, front.shopId),
        };
        g.state = 'confirm';
      } else if (front?.kind === 'secondhand') {
        if (g.stock.length) { g.secondhand = { index: 0 }; g.state = 'secondhand'; }
        else say('You have nothing to sell them');
      } else if (person?.letter) {
        takeLetter(person);
      } else if (person?.request) {
        handOver(person);
      } else if (person && g.stock.length) {
        const first = buyableFrom(person, g.stock)[0] ?? 0;
        g.trade = {
          person,
          index: first,
          asking: suggestedAsk(streetBase(g.stock[first])),
          message: null,
        };
        g.state = 'trade';
      }
    }

    g.camera = clamp(player.x - VIEW.width / 2, 0, Math.max(0, street.width - VIEW.width));
    g.view.camera = g.camera;
  }

  const atShopDoor = () => isAtDoor(g.player.x, g.street.doorX);

  // A request is delivered only with the exact thing; otherwise they remind you what it is.
  function handOver(person) {
    const req = person.request;
    const out = deliver(
      { purse: g.purse, stock: g.stock, reputation: g.reputation, requests: g.requests }, req.id);
    if (!out) {
      say(`They need ${productName(req.product)} \u2014 it's on your list now`);
      return;
    }
    Object.assign(g, { purse: out.purse, stock: out.stock, reputation: out.reputation, requests: out.requests });
    person.request = null;
    person.thanked = 3;
    person.mood = 'happy';
    person.moodT = 2;
    tillDone();
    say(`Thank you! +${money(out.reward)}  \u00B7  reputation up`, 3);
  }

  // They hand you their letter; it is posted at the post office, which is where you are paid.
  function takeLetter(person) {
    const { id, pay } = person.letter;
    g.letters = g.letters.map((l) => (l.id === id ? { ...l, carried: true } : l));
    person.letter = null;
    person.thanked = 3;
    person.mood = 'happy';
    person.moodT = 2;
    takeBeep();
    say(`Letter taken! Post it at the post office for ${money(pay)}`, 3);
  }

  // The second-hand shop: it takes anything, at half price, no haggling.
  function updateSecondhand() {
    const n = g.stock.length;
    if (!n) { g.state = 'street'; return; }
    const sh = g.secondhand;
    if (input.tapped('ArrowUp') || input.tapped('ArrowLeft')) sh.index = (sh.index + n - 1) % n;
    if (input.tapped('ArrowDown') || input.tapped('ArrowRight')) sh.index = (sh.index + 1) % n;
    if (input.tapped('Escape') || input.tapped('Backspace')) { g.state = 'street'; return; }
    if (input.tapped('Enter') || input.tapped('Space')) {
      const item = g.stock[sh.index];
      const price = secondhandOffer(item);
      g.purse = round2(g.purse + price);
      g.stock.splice(sh.index, 1);
      sh.index = Math.max(0, Math.min(sh.index, g.stock.length - 1));
      scanBeep();
      say(`Sold for ${money(price)}`, 1.6);
    }
  }

  function updateConfirm() {
    if (g.confirm.alt && input.tapped(g.confirm.alt.code)) { const { run } = g.confirm.alt; g.confirm = null; run(); }
    else if (input.tapped('Enter') || input.tapped('Space')) { const yes = g.confirm.yes; g.confirm = null; yes(); }
    else if (input.tapped('Escape') || input.tapped('Backspace')) { g.state = g.confirm.back; g.confirm = null; }
  }

  function updateTrade() {
    const t = g.trade;
    const n = g.stock.length;
    if (!n) { leaveTrade(); return; }

    if (input.tapped('ArrowLeft')) { t.index = (t.index + n - 1) % n; resetAsk(); }
    if (input.tapped('ArrowRight')) { t.index = (t.index + 1) % n; resetAsk(); }
    const step = priceStep(streetBase(g.stock[t.index]));
    if (input.tapped('ArrowUp')) t.asking = round2(t.asking + step);
    if (input.tapped('ArrowDown')) t.asking = Math.max(0.1, round2(t.asking - step));
    if (input.tapped('Escape') || input.tapped('Backspace')) { leaveTrade(); return; }

    if (input.tapped('Enter') || input.tapped('Space')) {
      const item = g.stock[t.index];
      const out = sellTo(t.person, item, t.asking);
      if (out.result === 'sold') {
        g.purse = round2(g.purse + out.paid);
        t.person.bought.push(item);
        t.person.missing = t.person.missing.filter((p) => p.id !== item.id);
        t.person.wants = t.person.wants.filter((p) => p.id !== item.id);
        g.stock.splice(t.index, 1);
        t.index = Math.max(0, Math.min(t.index, g.stock.length - 1));
        t.person.mood = 'happy';
        t.person.moodT = 2;
        const gain = profitOn(item, out.paid);
        t.message = { text: `Sold for ${money(out.paid)} (${gain >= 0 ? '+' : ''}${money(gain)})`, good: true };
        tillDone();
        if (g.stock.length) resetAsk();
      } else if (out.result === 'too much') {
        t.person.patience = out.patienceLeft;
        t.person.mood = 'cross';
        t.person.moodT = 1.5;
        t.message = { text: t.person.patience ? 'Too much.' : 'Forget it.', good: false };
        beep({ freq: 200, length: 0.1, type: 'sawtooth', gain: 0.04 });
        if (!t.person.patience) leaveTrade();
      } else {
        t.message = { text: 'Not interested in that.', good: false };
        beep({ freq: 240, length: 0.08, type: 'square', gain: 0.03 });
      }
    }
  }

  // Number keys on either the top row or the number pad, as the digit they stand for.
  const digitTapped = () => {
    for (let d = 0; d <= 9; d++) if (input.tapped(`Digit${d}`) || input.tapped(`Numpad${d}`)) return d;
    return null;
  };

  // The office: pick a job on the screen, then answer the interviewer's questions.
  function updateOffice() {
    const o = g.office;
    if (input.tapped('Escape') || input.tapped('Backspace')) { g.office = null; g.state = 'street'; return; }
    if (o.mode === 'jobs') {
      if (input.tapped('ArrowUp')) o.index = (o.index + JOBS.length - 1) % JOBS.length;
      if (input.tapped('ArrowDown')) o.index = (o.index + 1) % JOBS.length;
      if (!input.tapped('Enter') && !input.tapped('Space')) return;
      const job = JOBS[o.index];
      if (!job.open) say(`${job.name} is coming soon!`);
      else if (g.job?.id === job.id) say(`You already work at ${job.name}. Go to its door on the street.`);
      else startInterview(job);
    } else if (o.mode === 'interview') {
      const answers = o.questions[o.q].answers;
      if (input.tapped('ArrowUp')) o.index = (o.index + answers.length - 1) % answers.length;
      if (input.tapped('ArrowDown')) o.index = (o.index + 1) % answers.length;
      const d = digitTapped();
      if (d >= 1 && d <= answers.length) o.index = d - 1;
      else if (!input.tapped('Enter') && !input.tapped('Space')) return;
      o.chosen.push(answers[o.index]);
      beep({ freq: 520, length: 0.06, type: 'sine', gain: 0.03 });
      o.q += 1;
      o.index = 0;
      if (o.q < o.questions.length) return;
      o.passed = interviewPassed(o.chosen);
      o.mode = 'result';
      if (o.passed) { g.job = hire(o.job); tillDone(); }
      else beep({ freq: 200, length: 0.2, type: 'sawtooth', gain: 0.04 });
    } else if (o.mode === 'result' && (input.tapped('Enter') || input.tapped('Space'))) {
      if (o.passed) { g.office = null; g.state = 'street'; } else startInterview(o.job);
    }
  }

  function startInterview(job) {
    g.office = { mode: 'interview', job, questions: pickQuestions(job, rng(Date.now())), q: 0, index: 0, chosen: [] };
  }

  // A shift at the till: five customers, a bell for lunch and a bell for home (D74, D78).
  function startShift() {
    const job = getJob(g.job.id);
    const workShop = getShop(job.shopId);
    const random = rng(Date.now());
    g.work = {
      signColour: job.signColour, workShop, catalogue: catalogueFor(workShop), random,
      served: 0, customer: null, phase: 'scan', scanned: 0, index: 0, calc: newCalc(),
      seconds: 0, mistakesToday: 0, scold: null, bell: null, thanks: 0,
    };
    nextCustomer();
    g.state = 'work';
  }

  function nextCustomer() {
    const w = g.work;
    w.customer = makeCustomer(w.catalogue, w.workShop, w.random, Math.floor(w.random() * 1e6));
    w.phase = 'scan';
    w.scanned = 0;
    w.index = 0;
    w.calc = newCalc();
  }

  function mistake(text) {
    const w = g.work;
    const out = addMistake(g.job);
    g.job = out.job;
    w.mistakesToday += 1;
    w.scold = { text: `${text} That's ${g.job.mistakes} of ${MAX_MISTAKES}!`, t: 3 };
    beep({ freq: 150, length: 0.25, type: 'sawtooth', gain: 0.05 });
    if (out.fired) { w.bell = { kind: 'fired' }; w.scold = null; }
  }

  const CALC_KEYS = { KeyQ: '*', NumpadMultiply: '*', KeyW: '+', NumpadAdd: '+', KeyE: '-', NumpadSubtract: '-',
    Enter: '=', NumpadEnter: '=', Backspace: 'C', Period: '.', NumpadDecimal: '.' };

  function calcKey(key) {
    const w = g.work;
    if (key === 'give') { giveChange(); return; }
    w.calc = press(w.calc, key);
    beep({ freq: 900, length: 0.025, type: 'square', gain: 0.02 });
  }

  function giveChange() {
    const w = g.work;
    if (w.phase !== 'pay') return;
    if (!rightChange(calcValue(w.calc), w.customer)) {
      mistake('Wrong change! Count it again.');
      w.calc = newCalc();
      return;
    }
    tillDone();
    w.served += 1;
    const bell = bellAfter(w.served);
    if (bell === 'home') {
      w.customer = null;
      w.bell = { kind: 'home', ...shiftPay({ mistakes: w.mistakesToday, seconds: w.seconds }) };
    } else {
      if (bell === 'lunch') w.bell = { kind: 'lunch' };
      nextCustomer();
    }
  }

  function updateWork(dt) {
    const w = g.work;
    if (w.bell) {
      if (!input.tapped('Enter') && !input.tapped('Space')) return;
      const { kind, pay } = w.bell;
      w.bell = null;
      if (kind === 'lunch') return;
      if (kind === 'home') {
        g.purse = round2(g.purse + pay);
        g.job = { ...g.job, shifts: g.job.shifts + 1 };
        say(`You earned ${money(pay)}!`, 3);
      } else {
        g.job = null;
      }
      g.work = null;
      g.state = 'street';
      return;
    }
    if (input.tapped('Escape')) {
      g.confirm = {
        title: 'Go home early?', body: 'You will not be paid for today.', back: 'work',
        yes: () => { g.work = null; g.state = 'street'; },
      };
      g.state = 'confirm';
      return;
    }
    w.seconds += dt;
    if (w.scold) { w.scold.t -= dt; if (w.scold.t <= 0) w.scold = null; }
    w.thanks = Math.max(0, w.thanks - dt);
    const c = w.customer;

    if (w.phase === 'scan' && input.tapped('Space')) {
      w.scanned += 1;
      scanBeep();
      if (w.scanned >= c.items.length) w.phase = 'say';
    } else if (w.phase === 'say') {
      if (input.tapped('ArrowUp')) w.index = (w.index + c.saying.length - 1) % c.saying.length;
      if (input.tapped('ArrowDown')) w.index = (w.index + 1) % c.saying.length;
      const d = digitTapped();
      if (d >= 1 && d <= c.saying.length) w.index = d - 1;
      else if (!input.tapped('Enter') && !input.tapped('Space')) return;
      if (c.saying[w.index].good) { w.thanks = 1.4; beep({ freq: 660, length: 0.08, type: 'sine', gain: 0.03 }); }
      else mistake('Do not be rude to customers!');
      w.phase = 'pay';
    } else if (w.phase === 'pay') {
      const d = digitTapped();
      if (d !== null) calcKey(String(d));
      for (const [code, key] of Object.entries(CALC_KEYS)) if (input.tapped(code)) calcKey(key);
      if (input.tapped('Space')) giveChange();
    }
  }

  // The keys that type an address, and the character each one makes.
  function typedChar() {
    for (let i = 0; i < 26; i++) {
      const c = String.fromCharCode(97 + i);
      if (input.tapped(`Key${c.toUpperCase()}`)) return c;
    }
    const d = digitTapped();
    if (d !== null) return String(d);
    if (input.tapped('Space')) return ' ';
    if (input.tapped('Comma')) return ',';
    return null;
  }

  // The post office: choose a letter, buy a stamp, stick it on, copy the address (D81–D84).
  function updatePost(dt) {
    const p = g.post;
    p.t += dt;
    const carried = carriedLetters();
    const leave = () => { g.post = null; g.state = 'street'; };
    if (input.tapped('Escape')) { leave(); return; }
    const enter = input.tapped('Enter') || input.tapped('NumpadEnter');

    if (p.mode === 'pick') {
      if (!carried.length) { leave(); return; }
      if (input.tapped('ArrowUp')) p.index = (p.index + carried.length - 1) % carried.length;
      if (input.tapped('ArrowDown')) p.index = (p.index + 1) % carried.length;
      if (enter) {
        p.letter = carried[p.index];
        p.tries = 0;
        p.typed = '';
        p.message = null;
        p.mode = p.letter.stamped ? 'type' : 'stamp';
      }
    } else if (p.mode === 'stamp' && enter) {
      if (!canBuyStamp(g.purse, p.letter)) { p.message = 'You need 50p for a stamp. A job pays!'; return; }
      g.purse = round2(g.purse - STAMP_PRICE);
      p.letter = { ...p.letter, stamped: true };
      g.letters = g.letters.map((l) => (l.id === p.letter.id ? p.letter : l));
      scanBeep();
      p.mode = 'stick';
    } else if (p.mode === 'stick' && (input.tapped('Digit1') || input.tapped('Numpad1'))) {
      takeBeep();
      p.mode = 'type';
    } else if (p.mode === 'type') {
      if (input.tapped('Backspace')) p.typed = p.typed.slice(0, -1);
      const c = typedChar();
      if (c && p.typed.length < 40) p.typed += c;
      if (!enter || !p.typed.trim()) return;
      const result = attempt(p.letter, p.typed, p.tries);
      if (result === 'sent') {
        Object.assign(g, sent({ purse: g.purse, reputation: g.reputation, letters: g.letters }, p.letter.id));
        tillDone();
        p.mode = 'done';
      } else if (result === 'retry') {
        p.tries += 1;
        p.typed = '';
        beep({ freq: 220, length: 0.15, type: 'sawtooth', gain: 0.04 });
      } else {
        // Lost: no pay, a bonk, but your reputation is left alone (D84).
        g.letters = g.letters.filter((l) => l.id !== p.letter.id);
        p.mode = 'lost';
        p.t = 0;
        beep({ freq: 140, length: 0.3, type: 'sawtooth', gain: 0.06 });
      }
    } else if ((p.mode === 'done' || p.mode === 'lost') && enter) {
      if (carried.length) Object.assign(p, { mode: 'pick', index: 0, letter: null, typed: '', tries: 0 });
      else leave();
    }
  }

  // Walking left and right, shared by the park and the caravan.
  function walk(dt, min, max) {
    const { player } = g;
    let dir = 0;
    if (input.down('ArrowLeft')) dir -= 1;
    if (input.down('ArrowRight')) dir += 1;
    player.walk += ((dir ? 1 : 0) - player.walk) * Math.min(1, dt * 9);
    player.phase += dt * (dir ? 8.4 : 0);
    player.breath += dt * 2.1;
    if (dir) { player.facing = dir; player.x = clamp(player.x + dir * walkSpeed() * dt, min, max); }
  }

  function goToPark(x) {
    g.player = { ...newPlayer(), x };
    g.homeUi = null;
    g.state = 'park';
  }

  // Back on the street. A new day or a reload may have left no street built yet.
  function arriveStreet(x) {
    if (!g.street) {
      g.streetSeed = Date.now() & 0xffff;
      g.street = buildStreet(g.world, rng(g.streetSeed), g.streetFrom ?? shop.id);
    }
    placeRequesters(g.street, g.requests, productById);
    placeLetterPeople(g.street, g.letters);
    g.player = { ...newPlayer(), x: x ?? streetSpawnX(g.street.doorX) };
    g.street.bannerT = 0;
    g.state = 'street';
  }

  function updatePark(dt) {
    walk(dt, 40, PARK.width - 40);
    const x = g.player.x;
    if (input.tapped('Enter')) {
      if (Math.abs(x - PARK.gateX) < 80) {
        arriveStreet(null);
        const gate = g.street.fronts.find((f) => f.kind === 'park');
        g.player.x = gate.doorX - 160;
      } else if (Math.abs(x - PARK.caravanX) < 70) {
        g.player = { ...newPlayer(), x: 800, facing: -1 };
        g.homeUi = { mode: 'walk' };
        g.state = 'home';
      }
    }
    g.camera = clamp(x - VIEW.width / 2, 0, PARK.width - VIEW.width);
    g.view.camera = g.camera;
  }

  const parkPrompt = () => {
    const x = g.player.x;
    if (Math.abs(x - PARK.gateX) < 80) return 'Press Enter to walk back to the shops';
    if (Math.abs(x - PARK.caravanX) < 70) return 'Your caravan! Press Enter to go in';
    return 'P for your phone';
  };

  // Inside the caravan: walk to the bed, cupboard, cooker or door (D89).
  function updateHome(dt) {
    const ui = g.homeUi;
    const enter = input.tapped('Enter') || input.tapped('Space');
    const back = input.tapped('Escape') || input.tapped('Backspace');
    if (ui.mode === 'walk') {
      walk(dt, 60, 900);
      if (!enter) return;
      const spot = spotAt(g.player.x);
      if (spot?.id === 'bed') sleep();
      else if (spot?.id === 'cupboard') Object.assign(ui, { mode: 'cupboard', col: 0, index: 0 });
      else if (spot?.id === 'cooker') Object.assign(ui, { mode: 'cook', index: 0 });
      else if (spot?.id === 'door') goToPark(PARK.caravanX + 60);
    } else if (ui.mode === 'cupboard') {
      if (back) { ui.mode = 'walk'; return; }
      if (input.tapped('ArrowLeft') || input.tapped('ArrowRight')) { ui.col = 1 - ui.col; ui.index = 0; }
      const list = ui.col === 0 ? g.stock : g.store;
      if (input.tapped('ArrowUp')) ui.index = Math.max(0, ui.index - 1);
      if (input.tapped('ArrowDown')) ui.index = Math.min(Math.max(0, list.length - 1), ui.index + 1);
      if (enter && list.length) {
        const out = moveItem(list, ui.col === 0 ? g.store : g.stock, ui.index);
        if (ui.col === 0) { g.stock = out.from; g.store = out.to; } else { g.store = out.from; g.stock = out.to; }
        ui.index = Math.min(ui.index, Math.max(0, out.from.length - 1));
        takeBeep();
      }
    } else if (ui.mode === 'cook') {
      if (back) { ui.mode = 'walk'; return; }
      if (input.tapped('ArrowUp')) ui.index = (ui.index + RECIPES.length - 1) % RECIPES.length;
      if (input.tapped('ArrowDown')) ui.index = (ui.index + 1) % RECIPES.length;
      if (!enter) return;
      const recipe = RECIPES[ui.index];
      const out = cook(recipe, { stock: g.stock, store: g.store });
      if (!out) { say(`You need the food for ${recipe.name}. Waitrose sells it!`); return; }
      Object.assign(g, out);
      tillDone();
      say(`Yum! ${recipe.name}. Your tummy is full.`, 3);
      ui.mode = 'walk';
    } else if (ui.mode === 'morning' && enter) {
      ui.mode = 'walk';
    }
  }

  // Sleeping starts a new day: new people with requests and letters, a new crowd (D91).
  function sleep() {
    Object.assign(g, newDay({ day: g.day, hunger: g.hunger, letters: g.letters ?? [] }));
    const seed = Date.now() & 0xffff;
    g.requests = topUpRequests([], ALL_PRODUCTS, rng(seed + 1), makeRequestId);
    g.letters = topUpLetters(g.letters, rng(seed + 2), makeLetterId);
    g.street = null;
    g.homeUi.mode = 'morning';
    beep({ freq: 660, length: 0.2, type: 'sine', gain: 0.04 });
  }

  const phoneHere = () => (g.phone.back === 'street' ? 'street' : 'park');

  function updatePhone() {
    const ph = g.phone;
    const close = () => { const back = ph.back; g.phone = null; g.state = back; };
    const enter = input.tapped('Enter') || input.tapped('Space');
    if (!ph.app) {
      if (input.tapped('Escape') || input.tapped('KeyP') || input.tapped('Backspace')) { close(); return; }
      if (input.tapped('ArrowUp')) ph.index = (ph.index + PHONE_APPS.length - 1) % PHONE_APPS.length;
      if (input.tapped('ArrowDown')) ph.index = (ph.index + 1) % PHONE_APPS.length;
      if (enter) Object.assign(ph, { app: PHONE_APPS[ph.index].id, index: 0, message: null });
      return;
    }
    if (input.tapped('Escape') || input.tapped('Backspace')) { Object.assign(ph, { app: null, index: 0, message: null }); return; }
    if (input.tapped('KeyP')) { close(); return; }
    if (ph.app !== 'taxi') { if (enter) Object.assign(ph, { app: null, index: 0 }); return; }
    if (input.tapped('ArrowUp') || input.tapped('ArrowDown')) ph.index = 1 - ph.index;
    if (!enter) return;
    const stop = TAXI_STOPS[ph.index];
    if (stop.id === phoneHere()) ph.message = "You're already here!";
    else if (!canTakeTaxi(g.purse)) ph.message = 'Not enough money. You can walk!';
    else {
      g.purse = round2(g.purse - TAXI_FARE);
      g.taxi = { to: stop.id, t: 0 };
      g.phone = null;
      g.state = 'taxi';
      beep({ freq: 520, length: 0.12, type: 'square', gain: 0.03 });
    }
  }

  function updateTaxi(dt) {
    g.taxi.t += dt;
    if (g.taxi.t < 2.2 && !input.tapped('Enter')) return;
    const to = g.taxi.to;
    g.taxi = null;
    if (to === 'street') arriveStreet(null);
    else goToPark(PARK.caravanX - 120);
  }

  function drawHomeScene() {
    drawHome(ctx, {
      ui: g.homeUi, player: g.player, look: g.character.look, stock: g.stock, store: g.store,
      hunger: g.hunger, day: g.day, view: VIEW, t: g.clock,
    });
    if (g.homeUi.mode !== 'walk') return;
    const spot = spotAt(g.player.x);
    drawTillPrompt(ctx, VIEW, spot?.label ?? 'Walk to the bed, cupboard or cooker  \u00B7  P for your phone');
  }

  function drawParkScene() {
    const view = g.view;
    drawPark(ctx, view, g.clock);
    const px = g.player.x - view.camera;
    drawGroundShadow(ctx, px, PARK.groundY + 14, 27, 0.26);
    drawCharacter(ctx, g.character.look, {
      x: px, y: PARK.groundY + 14, height: 196, facing: g.player.facing,
      pose: { phase: g.player.phase, walk: g.player.walk, breath: g.player.breath },
    });
    drawStreetHud(ctx, {
      stock: g.stock, purse: g.purse, reputation: g.reputation, view,
      prompt: parkPrompt(), letters: carriedLetters().length,
    });
    tummy(ctx, 16, carriedLetters().length ? 162 : 128, g.hunger, g.day);
  }

  const resetAsk = () => {
    const item = g.stock[g.trade.index];
    if (item) g.trade.asking = suggestedAsk(streetBase(item));
    g.trade.message = null;
  };
  const leaveTrade = () => { g.trade = null; g.state = 'street'; };
  const round2 = (n) => Math.round(n * 100) / 100;

  // Clicking is the second way to reach: point at a product within arm's length and take
  // it, or point at a shopper and nudge them aside.
  function onPointer(e) {
    const rect = canvas.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * VIEW.width;
    const ly = ((e.clientY - rect.top) / rect.height) * VIEW.height;
    if (Math.hypot(lx - HELP_BUTTON.x, ly - (VIEW.height + HELP_BUTTON.y)) <= HELP_BUTTON.r + 4) {
      g.helpPinned = !g.helpPinned;
      return;
    }

    if (g.state === 'select') {
      const slot = (VIEW.width - 80) / CHARACTERS.length;
      const i = Math.floor((lx - 40) / slot);
      if (i >= 0 && i < CHARACTERS.length) {
        if (i === g.pick) startRun(CHARACTERS[i]); else g.pick = i;
      }
      return;
    }
    if (g.state === 'receipt') {
      if (canLeaveReceipt(g.receiptAt, g.clock)) walkOutside(g.receipt);
      return;
    }
    if (g.state === 'confirm') return;
    if (g.state === 'work') {
      if (g.work.phase !== 'pay' || g.work.bell) return;
      const b = calcButtons().find((k) => lx >= k.x && lx <= k.x + k.w && ly >= k.y && ly <= k.y + k.h);
      if (b) calcKey(b.key);
      return;
    }
    if (g.state !== 'shop') return;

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
  canvas.addEventListener('pointerdown', onPointer);
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    g.mouse = {
      x: ((e.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((e.clientY - rect.top) / rect.height) * VIEW.height,
    };
  });
  canvas.addEventListener('pointerleave', () => { g.mouse = { x: -99, y: -99 }; });

  function draw() {
    ctx.save();
    ctx.scale(canvas.width / VIEW.width, canvas.height / VIEW.height);
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);

    if (g.state === 'select') drawSelect(ctx, { characters: CHARACTERS, index: g.pick, view: VIEW });
    else if (g.state === 'shop') drawShop();
    else if (g.state === 'info') { drawShop(); drawInfoCard(ctx, { slot: g.info, shop, view: VIEW }); }
    else if (g.state === 'putback') {
      drawShop();
      drawPutBack(ctx, { bag: g.bag, index: g.putBack.index, budget: g.budget, spent: spent(), shop, view: VIEW });
    } else if (g.state === 'scan') {
      drawScan(ctx, {
        scan: g.scan, shop, view: VIEW, character: g.character, cashier: CASHIER,
        had: g.budget, total: g.receipt?.spent ?? 0,
      });
    } else if (g.state === 'receipt') {
      drawReceipt(ctx, { receipt: g.receipt, shop, view: VIEW });
    } else if (g.state === 'street') {
      drawStreetScene();
    } else if (g.state === 'trade') {
      drawStreetScene();
      drawTradePanel(ctx, {
        person: g.trade.person, stock: g.stock, index: g.trade.index,
        asking: g.trade.asking, message: g.trade.message, view: VIEW,
        wanted: buyableFrom(g.trade.person, g.stock),
      });
    } else if (g.state === 'secondhand') {
      drawStreetScene();
      drawSecondhand(ctx, { stock: g.stock, index: g.secondhand.index, offer: secondhandOffer, view: VIEW });
    } else if (g.state === 'office') {
      drawOffice(ctx, {
        office: g.office, character: g.character, job: g.job, view: VIEW, t: g.clock,
        uniformLook: uniformLook(g.office.job),
      });
    } else if (g.state === 'work') {
      drawWorkScene();
    } else if (g.state === 'park') {
      drawParkScene();
    } else if (g.state === 'home') {
      drawHomeScene();
    } else if (g.state === 'taxi') {
      drawTaxiRide(ctx, { view: VIEW, t: g.clock, to: g.taxi.to });
    } else if (g.state === 'phone') {
      const back = g.phone.back;
      if (back === 'street') drawStreetScene(); else if (back === 'park') drawParkScene(); else drawHomeScene();
      drawPhone(ctx, {
        phone: g.phone, here: phoneHere(), purse: g.purse, reputation: g.reputation, day: g.day,
        hunger: g.hunger, job: getJob(g.job?.id)?.name ?? null, stock: g.stock,
        letters: carriedLetters(), view: VIEW,
      });
    } else if (g.state === 'post') {
      drawPost(ctx, {
        post: g.post, carried: carriedLetters(), character: g.character, purse: g.purse, view: VIEW, t: g.clock,
      });
    } else if (g.state === 'confirm') {
      // Drawn over wherever it was asked from: the shop has no street behind it.
      if (g.confirm.back === 'shop') drawShop();
      else if (g.confirm.back === 'work') drawWorkScene();
      else drawStreetScene();
      drawConfirm(ctx, VIEW, g.confirm);
    }

    drawToast(ctx, VIEW, g.toast);
    if (g.state !== 'select') {
      drawHelp(ctx, { view: VIEW, state: g.state, mouse: g.mouse, pinned: g.helpPinned });
    }
    ctx.restore();
  }

  function drawWorkScene() {
    const job = getJob(g.job?.id) ?? JOBS[0];
    drawWork(ctx, {
      work: g.work, job: { name: job.name, mistakes: g.job?.mistakes ?? 0 },
      look: uniformLook(job), view: VIEW, t: g.clock,
    });
  }

  function drawShop() {
    const view = g.view;
    const { player, world } = g;
    const slot = slotUnderHand(world, player.x, player.level, player.side);

    drawShopBackground(ctx, world, view, player.side);
    drawSeasonBackdrop(ctx, world, view, g.clock);
    drawBays(ctx, world, view);
    drawSeasonOverlay(ctx, world, view, g.clock);
    drawStock(ctx, world, view, slot, player.side);
    drawTill(ctx, world, view);

    for (const s of world.shoppers) {
      if (s.side !== player.side) continue;
      const look = npcLook(s.look);
      const sx = s.x - view.camera;
      const pose = { phase: s.phase ?? 0, walk: s.walk ?? 0, breath: s.breath ?? 0 };
      drawGroundShadow(ctx, sx, LAYOUT.floorY + 12, 24, 0.2);
      drawCharacter(ctx, look, {
        x: sx, y: LAYOUT.floorY + 12, height: 186, facing: s.facing,
        pose, hideFrontArm: !!s.reach,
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
        hideFrontArm: !!w.reach,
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
      hideFrontArm: !!player.reach,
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

    drawTrolley(ctx, px, LAYOUT.floorY + 16, player.facing);
    drawTrolleyLoad(ctx, g.bag.slice(0, g.bag.length - g.flyers.length), px, LAYOUT.floorY + 16, player.facing);
    ctx.save();
    ctx.translate(-view.camera, 0);
    for (const f of g.flyers) drawFlyer(ctx, f);
    ctx.restore();

    drawVignette(ctx, view);

    drawList(ctx, {
      list: g.list, bag: g.bag,
      requests: (g.requests ?? []).map((r) => ({ ...r, product: productById(r.productId) })),
    });
    drawPurse(ctx, { budget: g.budget, bag: g.bag, shop, view });
    if (atTill() && g.bag.length) drawTillPrompt(ctx, view, 'Press Enter to pay at the till');
    else if (atDoor() || atTill()) {
      drawTillPrompt(ctx, view, g.bag.length ? 'Pay at the till first' : 'Press Enter to leave the shop');
    }
    drawFocus(ctx, { slot, shop, world, view, canTake: !!slot && slot.count > 0, side: player.side, turning: player.turn > 0 });
  }

  function drawStreetScene() {
    const view = g.view;
    const { player, street } = g;
    drawStreet(ctx, street, view, g.clock);
    const front = frontAt(street, player.x);
    const target = g.state === 'trade' ? g.trade.person : front ? null : nearestPerson(street, player.x);

    for (const p of street.people) {
      const px = p.x - view.camera;
      if (px < -80 || px > view.width + 80) continue;
      const look = npcLook(p.look);
      if (p === target) drawGlowRing(ctx, px, STREET.groundY + 10, g.clock);
      drawGroundShadow(ctx, px, STREET.groundY + 10, 24, 0.2);
      drawCharacter(ctx, look, {
        x: px, y: STREET.groundY + 10, height: 186, facing: p.facing,
        pose: { phase: p.phase, walk: p.walk, breath: p.breath },
      });
      // Everyone shows what they are after, so the crowd can be read at a glance. The
      // person you are next to says it in words instead.
      const want = p.request?.product ?? wantedItem(p);
      if (want && p.patience > 0 && p !== target) drawWantBubble(ctx, px, STREET.groundY - 196, want);
      if (p.request && p !== target) drawRequestBadge(ctx, px + 16, STREET.groundY - 228);
      if (p.letter && p !== target) drawLetterBadge(ctx, px, STREET.groundY - 214);
      if (p.mood) drawShoveMark(ctx, px, STREET.groundY - 206, p.mood === 'cross' ? 0.6 : 0.2);
    }

    const px = player.x - view.camera;
    drawGroundShadow(ctx, px, STREET.groundY + 14, 27, 0.26);
    drawCharacter(ctx, g.character.look, {
      x: px, y: STREET.groundY + 14, height: 196, facing: player.facing,
      pose: { phase: player.phase, walk: player.walk, breath: player.breath },
    });
    drawTrolley(ctx, px, STREET.groundY + 14, player.facing);
    drawTrolleyLoad(ctx, g.stock, px, STREET.groundY + 14, player.facing);

    if (target && g.state !== 'trade') {
      drawSpeech(ctx, target.x - view.camera, STREET.groundY - 200, speechFor(target));
    }

    drawStreetHud(ctx, {
      stock: g.stock, purse: g.purse, reputation: g.reputation, view,
      prompt: streetPrompt(front, target), letters: carriedLetters().length,
    });
    tummy(ctx, 16, carriedLetters().length ? 162 : 128, g.hunger, g.day);
    drawStreetBanner(ctx, view, street.bannerT ?? 0);
  }

  function speechFor(person) {
    if (person.thanked > 0) return 'Thank you so much!';
    if (person.letter) return `Can you post my letter? I'll pay ${money(person.letter.pay)}!`;
    const req = person.request;
    if (!req) return wantLine(person, productName);
    return deliverableIndex(req, g.stock) >= 0
      ? 'You got it! Can I have it?'
      : `Can you get me ${productName(req.product)}? I'll pay ${money(req.reward)}!`;
  }

  function streetPrompt(front, target) {
    if (front?.kind === 'shop' && g.job?.shopId === front.shopId) return `Your work! Press Enter to work or shop at ${front.name}`;
    if (front?.kind === 'shop') return `Press Enter to go into the ${front.name}`;
    if (front?.kind === 'secondhand') return 'Second-hand shop: they buy anything. Press Enter';
    if (front?.kind === 'office') return 'The office: press Enter to get a job';
    if (front?.kind === 'post') return 'Post office: press Enter to post your letters';
    if (front?.kind === 'park') return 'The park: press Enter to walk home';
    if (!target) return null;
    if (target.letter) return 'Press Enter to take their letter';
    if (target.request) {
      return deliverableIndex(target.request, g.stock) >= 0
        ? 'Press Enter to give it to them' : 'Get this from a shop for them';
    }
    if (buyableFrom(target, g.stock).length) return 'You have something they want! Press Enter';
    return g.stock.length ? 'You have nothing they want' : 'Nothing left to sell';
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
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Pick up where the last session left off: in the shop or out on the street.
  function resume() {
    const saved = readSave();
    // A job is only kept if it is still one you can have.
    g.job = getJob(saved?.job?.id)?.open ? saved.job : null;
    const r = restore(saved, {
      characters: CHARACTERS, getShop: shopFor, catalogueFor, allProducts: ALL_PRODUCTS,
      generateList, buildWorld, buildStreet, placeRequesters, rng,
    });
    if (!r) return false;
    shop = r.shop;
    catalogue = r.catalogue;
    Object.assign(g, {
      shopId: r.shop.id, streetFrom: r.streetFrom,
      reputation: r.reputation, requests: r.requests,
      character: r.character, list: r.list, world: r.world, street: r.street,
      purse: r.purse, budget: r.budget, budgetAtStart: r.budgetAtStart,
      shopSeed: r.shopSeed, streetSeed: r.streetSeed,
      stock: r.stock, bag: r.bag, flyers: [],
      player: { ...newPlayer(), ...r.player },
      state: r.place, camera: 0,
    });
    Object.assign(g, { day: r.day, hunger: r.hunger, store: r.store });
    if (g.state === 'park') g.street = null;
    else if (g.state === 'street' && !g.street) arriveStreet(g.player.x);
    // Topped up on load too, so a save from before letters existed still has people waiting.
    g.letters = topUpLetters(r.letters, rng(Date.now()), makeLetterId);
    if (g.state === 'street') { g.street.bannerT = 0; placeLetterPeople(g.street, g.letters); }
    return true;
  }
  resume();
  window.addEventListener('pagehide', saveNow);

  // step/draw are exposed so a frame can be advanced by hand. requestAnimationFrame does
  // not fire in a background tab, so this is the only way to drive or inspect the game
  // when the page is not on screen.
  g.step = update;
  g.draw = draw;
  g.click = onPointer;
  return g;
}
