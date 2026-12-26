// The game: shared state, the frame loop, saving, and the scenes. Each place you can be (a
// shop, the street, the office and work, the post office, home) is a scene module in
// ./scenes/ that handles its own keys, drawing and clicks; this file decides which one runs.

import { rankOf, RANKS } from './promotion.js';
import { TRAIN_SHIFTS } from './training.js';
import { CHARACTERS } from '../../data/characters.js';
import { getShop, SHOPS } from '../../data/shops.js';
import { getJob } from '../../data/jobs.js';
import { catalogueFor } from './catalogue.js';
import { rng, generateList } from './list.js';
import { buildWorld } from './world.js';
import { createInput } from './input.js';
import { lookFromSeed } from '../art/looks.js';
import { drawToast, drawConfirm, drawHelp, HELP_BUTTON } from '../ui/hud.js';
import { buildStreet, placeRequesters, placeLetterPeople } from './street.js';
import { topUpRequests } from './requests.js';
import { snapshot, restore, readSave, writeSave } from './save.js';
import { staffShop } from './office.js';
import { topUpLetters } from './post.js';
import { getHungrier, walkFactor, justGotHungry } from './home.js';
import {
  WAKE, NIGHT, VERY_LATE, MIDNIGHT, FULL_ENERGY, TIRED_BELOW, advanceTime, crossed, getTireder, tiredFactor,
} from './daytime.js';
import { installShopScene } from './scenes/shop.js';
import { installStreetScene } from './scenes/street.js';
import { installWorkScene } from './scenes/work.js';
import { installPostScene } from './scenes/post.js';
import { installHomeScene } from './scenes/home.js';
import { installPlacesScene } from './scenes/places.js';
import { installHotelScene } from './scenes/hotel.js';
import { installRiverScene } from './scenes/river.js';
import { installHomesScene } from './scenes/homes.js';
import { installDriveScene } from './scenes/drive.js';
import { installHomeShopScene } from './scenes/homeshop.js';
import { installClothesScene } from './scenes/clothes.js';
import { newClothes } from './clothes.js';
import { installSpottingScene } from './scenes/spotting.js';
import { noDecor } from './decor.js';
import { installStoryScene } from './scenes/story.js';
import { installParcelsScene } from './scenes/parcels.js';
import { newStory } from './story.js';
import { newBook } from './recipebook.js';
import { moodOf, stepFeelings } from './mood.js';
import { stayOver } from './hotels.js';
import { createErrorGuard } from './guard.js';
import { PLACE_IDS } from './travel.js';

const VIEW = { width: 960, height: 540 };
const WALK_SPEED = 240;
const SAVE_EVERY = 1.5;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const round2 = (n) => Math.round(n * 100) / 100;

export function createGame(canvas) {
  const ctx = canvas.getContext('2d');
  const input = createInput(window);
  const ALL_PRODUCTS = [...new Map(SHOPS.flatMap(catalogueFor).map((p) => [p.id, p])).values()];
  let idCount = 0;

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
    day: 1, hunger: 100, store: [], homeUi: null, phone: null, taxi: null, graffiti: [], tab: null,
    time: WAKE, energy: FULL_ENERGY, lists: [null, null], ownList: null, planeTicket: false,
    home: 'caravan', stamps: [], stampSales: null, euros: 0, ecard: { owed: 0 }, abroadJobs: {}, moneyShop: null, cardStand: null,
    vanRounds: 0, car: false, fines: [], drive: null, decor: noDecor(), homeShop: null,
    // The spotting book, what this ride has to spot, and the fox cub it wins (D153).
    sightings: [], lookout: null, fox: null, foxWon: null,
    // Your own recipe book, and what the bakery sold from it last night (D157).
    recipes: newBook(), bakeSales: null,
    // The clothes you own and wear, the changing room you are in, and the last day the weather was too much (D158).
    clothes: newClothes(), fitting: null, felt: null,
    // The missions you have done, the scene being acted out, the toy shop, and the round of parcels you are on (D159).
    story: newStory(), scene: null, toys: null, parcels: null,
    clock: 0,
    view: { ...VIEW, camera: 0 },
  };

  function newPlayer() {
    return {
      x: 60, facing: 1, level: 1, side: 0, turn: 0, stagger: 0,
      reach: null, hit: null, phase: 0, walk: 0, breath: 0,
    };
  }

  // Everything the scenes share. `shop` and `catalogue` change as you go from shop to shop,
  // so scenes always read them from here rather than keeping their own copy.
  const core = {
    g, ctx, input, canvas, VIEW, clamp, round2, newPlayer, ALL_PRODUCTS,
    shop: getShop('superdrug-easy'),
    catalogue: null,
    productById: (id) => ALL_PRODUCTS.find((p) => p.id === id),
    makeRequestId: () => `req${Date.now().toString(36)}${idCount++}`,
    makeLetterId: () => `let${Date.now().toString(36)}${idCount++}`,
    carriedLetters: () => (g.letters ?? []).filter((l) => l.carried),
    say: (text, seconds = 2.6) => { g.toast = { text, t: seconds }; },
    // Hungry or tired and you walk slowly (D90, D110).
    walkSpeed: () => WALK_SPEED * Math.min(walkFactor(g.hunger), tiredFactor(g.energy)) * core.storySpeed(),
    // Everyone else gets a look of their own, made from a number they carry, so the crowd is
    // full of different people and nobody is a copy of you.
    npcLook: (i) => lookFromSeed(i),
    // Staff pay half price in the shop they work in (D72).
    shopFor: (id) => (g.job?.shopId === id ? staffShop(getShop(id)) : getShop(id)),
    // You, in your own clothes (D158), with how you feel on your face (D149).
    myLook: () => ({ ...core.inMyClothes(g.character.look), mood: moodOf(g, g.feelings) }),
    // You wear the uniform only in the place you work (D73), and not your own coat or hat with it.
    // Your step at your job at home dresses you up (D138); a job abroad keeps its own uniform.
    uniformLook: (job) => ({ ...g.character.look, mood: moodOf(g, g.feelings), ...(job?.uniform ?? {}), ...(job && g.job?.id === job.id ? rankOf(g.job).look ?? {} : {}) }),
    playerLook: () => (g.state !== 'street' && g.job?.shopId === core.shop.id
      ? core.uniformLook(getJob(g.job.id)) : core.myLook()),
    // Number keys on either the top row or the number pad, as the digit they stand for.
    digitTapped: () => {
      for (let d = 0; d <= 9; d++) if (input.tapped(`Digit${d}`) || input.tapped(`Numpad${d}`)) return d;
      return null;
    },
  };
  core.catalogue = catalogueFor(core.shop);

  // Each scene installs its actions on `core` and returns what it does in each state.
  const scenes = [installShopScene, installStreetScene, installWorkScene, installPostScene, installHomeScene, installPlacesScene, installHotelScene, installRiverScene, installHomesScene, installDriveScene, installClothesScene, installStoryScene, installParcelsScene, installHomeShopScene, installSpottingScene]
    .map((install) => install(core));
  const handlers = (kind) => Object.assign({}, ...scenes.map((s) => s[kind]));
  const UPDATE = handlers('update');
  const DRAW = handlers('draw');
  const CLICK = handlers('click');

  let saveIn = SAVE_EVERY;
  // A save runs inside the frame loop, so an error here would freeze the game. Saving is a
  // convenience: if it fails, the game carries on and tries again next time.
  const saveNow = () => {
    try { writeSave(snapshot(g)); } catch (e) { console.warn('save skipped:', e.message); }
  };

  // The day goes by and you get tired (D110): a warning at night and when very late, and at
  // midnight anyone still up falls asleep where they are. In a shift or a ride, that waits.
  function passTime(dt) {
    const was = { time: g.time, energy: g.energy };
    g.time = advanceTime(g.time, dt);
    g.energy = getTireder(g.energy, core.tire(g.time - was.time));
    if (crossed(was.time, g.time, NIGHT)) core.say("It's getting dark! The shops are closing. Go home to bed.", 4);
    else if (crossed(was.time, g.time, VERY_LATE)) core.say("It's very late! Go to bed, or you'll fall asleep where you are.", 4);
    else if (was.energy >= TIRED_BELOW && g.energy < TIRED_BELOW) core.say("You're getting sleepy. Bedtime soon!", 3.5);
    if (g.time >= MIDNIGHT && ['street', 'park', 'home', 'shop', 'homeshop', 'toyshop', 'walk', ...PLACE_IDS].includes(g.state)) core.fallAsleep();
  }

  function update(dt) {
    g.clock += dt;
    // Choosing who to be is not a feeling, and neither is the purse a new game starts with.
    g.feelings = g.state === 'select' ? null
      : stepFeelings(g.feelings, { purse: g.purse, euros: g.euros ?? 0, reputation: g.reputation, hunger: g.hunger, fine: g.fines?.at(-1), scold: g.work?.scold }, dt);
    // Asleep in bed or a hotel, the clock and the tummy stand still: the night is one picture (D116).
    const asleep = (g.state === 'home' && g.homeUi?.mode === 'bedtime') || (g.state === 'room' && g.hotel?.night != null);
    if (g.state !== 'select' && !asleep) {
      const before = g.hunger;
      g.hunger = getHungrier(g.hunger, dt);
      if (justGotHungry(before, g.hunger)) core.say('Your tummy is rumbling! Go home and make dinner', 3.5);
      passTime(dt);
      core.feelWeather();
    }
    if (input.tapped('KeyP') && (['street', 'park', 'garage', ...PLACE_IDS].includes(g.state)
      || (g.state === 'home' && g.homeUi?.mode === 'walk')
      || (['lobby', 'room', 'pool'].includes(g.state) && core.phoneFree()))) {
      g.phone = { back: g.state, app: null, index: 0, message: null };
      g.state = 'phone';
      input.endFrame();
      return;
    }
    if (g.toast) { g.toast.t -= dt; if (g.toast.t <= 0) g.toast = null; }
    // H pins the help, except while you are typing: an address, a list search, a kitchen search.
    const typing = g.post?.mode === 'type'
      || (g.state === 'home' && (g.homeUi?.mode === 'cook' || (g.homeUi?.mode === 'desk' && g.homeUi.step === 'pick')));
    if (input.tapped('KeyH') && !typing) g.helpPinned = !g.helpPinned;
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
    // A hotel stay that ended while you were away from that hotel goes on your card (D131).
    const where = g.state === 'phone' ? g.phone.back : g.state;
    const atHotel = ['lobby', 'lift', 'room', 'pool'].includes(where) && g.hotel?.at === g.booking?.hotel;
    if (g.booking && stayOver(g.booking, g.day) && !atHotel) core.settleStay();
    if (g.state === 'confirm') updateConfirm();
    else UPDATE[g.state]?.(dt);
    input.endFrame();
  }

  // A yes/no question asked from any scene. `alt` is another answer on its own key, or a list
  // of them.
  function updateConfirm() {
    const alt = [].concat(g.confirm.alt ?? []).find((a) => input.tapped(a.code));
    if (alt) { g.confirm = null; alt.run(); }
    else if (input.tapped('Enter') || input.tapped('Space')) { const yes = g.confirm.yes; g.confirm = null; yes(); }
    else if (input.tapped('Escape') || input.tapped('Backspace')) { g.state = g.confirm.back; g.confirm = null; }
  }

  function onPointer(e) {
    const rect = canvas.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * VIEW.width;
    const ly = ((e.clientY - rect.top) / rect.height) * VIEW.height;
    if (Math.hypot(lx - HELP_BUTTON.x, ly - (VIEW.height + HELP_BUTTON.y)) <= HELP_BUTTON.r + 4) {
      g.helpPinned = !g.helpPinned;
      return;
    }
    CLICK[g.state]?.(lx, ly);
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
    if (g.state === 'confirm') {
      // Drawn over wherever it was asked from.
      DRAW[g.confirm.back]?.();
      drawConfirm(ctx, VIEW, g.confirm);
    } else {
      DRAW[g.state]?.();
    }
    // Lower down while you drive, or the message covers your own car.
    drawToast(ctx, VIEW, g.toast, g.state === 'drive' ? VIEW.height - 54 : undefined);
    if (g.state !== 'select') {
      drawHelp(ctx, { view: VIEW, state: g.state, shift: g.work?.go ? 'recipes' : g.work?.kind, mouse: g.mouse, pinned: g.helpPinned });
    }
    ctx.restore();
  }

  // The loop always goes on (see guard.js). Once stuck, nothing is updated or saved any more, so
  // the last save is from before the trouble, and Enter reloads into it.
  const guard = createErrorGuard();
  let stuck = false;
  const OOPS = { title: 'Oops! Something went wrong 🙈', body: 'Your game was saved a moment ago.', keys: 'Enter  carry on from your save' };
  let last = performance.now();
  function frame(now) {
    // A frame's own time can be a hair before the page's clock was read, and time never runs backwards.
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    try {
      if (stuck) {
        if (input.tapped('Enter')) location.reload();
        input.endFrame();
        ctx.setTransform(canvas.width / VIEW.width, 0, 0, canvas.height / VIEW.height, 0, 0);
        drawConfirm(ctx, VIEW, OOPS);
      } else {
        update(dt);
        draw();
        guard.ok(dt);
        // Saved only after a whole frame went well, so a save never holds a game that breaks.
        saveIn -= dt;
        if (saveIn <= 0) { saveIn = SAVE_EVERY; saveNow(); }
      }
    } catch (err) {
      const { first, stuck: giveUp } = guard.failed();
      if (first) console.error(err);
      stuck = giveUp;
      input.endFrame();
      // A frame that broke part way leaves the drawing state half set up.
      if (ctx.reset) ctx.reset(); else ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Pick up where the last session left off: in a shop, on the street, or in the park.
  function resume() {
    const saved = readSave();
    // A job is only kept if it is still one you can have.
    g.job = getJob(saved?.job?.id)?.open ? saved.job : null;
    if (g.job) {
      const count = (n) => (Number.isInteger(n) && n >= 0 ? n : 0);
      g.job = { ...g.job, rank: Math.min(RANKS.length - 1, count(g.job.rank)), good: count(g.job.good), lazyRun: count(g.job.lazyRun),
        trainShifts: Math.min(TRAIN_SHIFTS - 1, count(g.job.trainShifts)), trainee: count(g.job.trainee), helpers: count(g.job.helpers), helperDay: count(g.job.helperDay) };
    }
    const r = restore(saved, {
      characters: CHARACTERS, getShop: core.shopFor, catalogueFor, allProducts: ALL_PRODUCTS,
      generateList, buildWorld, buildStreet, placeRequesters, rng,
    });
    if (!r) return false;
    core.shop = r.shop;
    core.catalogue = r.catalogue;
    Object.assign(g, {
      shopId: r.shop.id, streetFrom: r.streetFrom,
      reputation: r.reputation, requests: r.requests,
      character: r.character, list: r.list, world: r.world, street: r.street,
      purse: r.purse, budget: r.budget, budgetAtStart: r.budgetAtStart,
      shopSeed: r.shopSeed, streetSeed: r.streetSeed,
      stock: r.stock, bag: r.bag, flyers: [],
      player: { ...newPlayer(), ...r.player },
      state: r.place, camera: 0,
      day: r.day, hunger: r.hunger, store: r.store, graffiti: r.graffiti, tab: r.tab, time: r.time, energy: r.energy, lists: r.lists, ownList: r.ownList, planeTicket: r.planeTicket, booking: r.booking, card: r.card,
      home: r.home, decor: r.decor, sightings: r.sightings, story: r.story, recipes: r.recipes, clothes: r.clothes, stamps: r.stamps, stampSales: r.stampSales, euros: r.euros, ecard: r.ecard, abroadJobs: r.abroadJobs,
      vanRounds: r.vanRounds, car: r.car, fines: r.fines,
    });
    if (g.state === 'park' || PLACE_IDS.includes(g.state)) g.street = null;
    else if (g.state === 'street' && !g.street) core.arriveStreet(g.player.x);
    // Topped up on load too, so a save from before letters existed still has people waiting.
    g.letters = topUpLetters(r.letters, rng(Date.now()), core.makeLetterId);
    if (g.state === 'street') { g.street.bannerT = 0; placeLetterPeople(g.street, g.letters); }
    // Saved on the bus to the High Street, before anyone there had asked for anything.
    if (g.state === 'street' && g.street.id === 'high') {
      g.requests = topUpRequests(g.requests, ALL_PRODUCTS, rng(Date.now()), core.makeRequestId, 'high');
      placeRequesters(g.street, g.requests, core.productById);
    }
    return true;
  }
  resume();
  window.addEventListener('pagehide', () => { if (!stuck) saveNow(); });

  // step/draw are exposed so a frame can be advanced by hand. requestAnimationFrame does
  // not fire in a background tab, so this is the only way to drive or inspect the game
  // when the page is not on screen.
  g.step = update;
  g.draw = draw;
  g.click = onPointer;
  return g;
}
