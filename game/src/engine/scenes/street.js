// Out on the street: people to sell to, requests and letters to take, doors to go in by.
// Installed by game.js, which owns the shared state and the frame loop.

import { canDo } from '../promotion.js';
import { helperFree } from '../training.js';
import { money, productName, catalogueFor } from '../catalogue.js';
import { listForShop, LIST_NAMES } from '../lists.js';
import { describeList } from '../../ui/desk.js';
import { rng } from '../list.js';
import { scanBeep, takeBeep, tillDone, beep } from '../audio.js';
import { drawCharacter } from '../../art/character.js';
import {
  drawShoveMark, drawGroundShadow, drawWantBubble, drawGlowRing, drawSpeech, drawRequestBadge, drawLetterBadge,
} from '../../art/effects.js';
import { drawStreetBanner } from '../../ui/hud.js';
import { drawStreetHud } from '../../ui/card.js';
import { drawGoalSlip } from '../../ui/story.js';
import { drawMissionStar } from '../../art/story.js';
import { drawTradePanel, drawSecondhand } from '../../ui/screens.js';
import {
  buildStreet, updateStreet, updateCars, nearestPerson, frontAt, placeRequesters, placeLetterPeople,
} from '../street.js';
import { deliver, deliverableIndex } from '../requests.js';
import { trustsYou } from '../post.js';
import { canSpray, spray, wallAt, loseReputation, REPUTATION_FOR_GRAFFITI, SPRAY_COLOURS } from '../reputation.js';
import {
  doHabit, fakeFor, canSellVitamins, canTagFront, tagFront, addToTab, VITAMIN_PRICE, REPUTATION_FOR_HABIT,
} from '../habits.js';
import { drawStreet, drawStreetThings, drawStreetFront, streetWindows, STREET, lampXs, LAMP_HEAD } from '../../art/street.js';
import { lightStreet, lightLamps, drawLayer, lampsLit } from '../../art/scenery.js';
import { seasonOn, showerAt } from '../seasons.js';
import {
  sellTo, suggestedAsk, priceStep, streetBase, profitOn, wantedItem, wantLine, buyableFrom, secondhandOffer,
} from '../trade.js';
import { streetSpawnX, isAtDoor } from '../flow.js';
import { PARK } from '../../art/park.js';
import { isNight, tooSleepy, clockText, getTireder, MINUTES_PER_SECOND } from '../daytime.js';
import { getHungrier } from '../home.js';
import { topUpRequests } from '../requests.js';
import { RIVER, BUS_FARE, TRAIN_FARE, busAt, canPayFare, STREET_NAMES, timetable, nextBuses, arrivesAt, OFF_THE_BUS, RIDES, WALKS, walkClock, walkDone, PLACE_OF_STOP } from '../travel.js';
import { drawWaiting, drawSeated, drawWalker } from '../../ui/travel.js';
import { drawBusComing, drawBusRide, drawTrainComing, drawTrainRide, drawWalkHome, drawPlaneComing, drawFlight } from '../../ui/rides.js';

// The park gate and the bus never shut, so you can always get home at night.
const OPEN_LATE = ['park', 'bus', 'train', 'walk', 'hotel', 'river', 'mobile'];

// The jobs with a shift of their own as well as the till.
const SPECIAL = {
  bakery: { kind: 'bake', code: 'KeyK', words: 'K  bake', body: 'Work the till, bake in the kitchen, or go shopping at half price?' },
  sainsburys: { kind: 'dress', code: 'KeyC', words: 'C  clothes', body: 'Work the till, dress the customers, or go shopping at half price?' },
};
// "the Bakery", but just "Waitrose": a shop called by its own name takes no "the".
const OWN_NAME = ['superdrug-easy', 'waitrose', 'sainsburys'];
const called = (front, the = 'the') => (OWN_NAME.includes(front.shopId) || front.kind === 'parcelshop' ? front.name : `${the} ${front.name}`);

export function installStreetScene(core) {
  const { g, ctx, input, VIEW, say, newPlayer, clamp, round2, walkSpeed, carriedLetters, productById, npcLook, ALL_PRODUCTS, makeRequestId } = core;
  // Defined by other scenes, which may be installed after this one.
  const goToPark = (...a) => core.goToPark(...a);
  // The toy shop only opens for the present in Rae's story (D159); until then its door is a wall.
  const frontHere = () => { const x = g.player.x, f = frontAt(g.street, x);
    if (f?.kind === 'toyshop' && !core.toyShopOpen()) return null;
    // Right beside somebody in your story, Enter is for them and not for the door behind.
    return f && peopleOut() && g.street.people.some((p) => p.story && Math.abs(p.x - x) < Math.min(90, Math.abs(f.doorX - x))) ? null : f;
  };
  const startRun = (...a) => core.startRun(...a);
  const startShift = (...a) => core.startShift(...a);
  // Work your step has unlocked (D138), offered at your work door beside the usual.
  const STEP_WORK = [
    { work: 'stack', code: 'KeyA', words: 'A  stack' },
    { work: 'deliveries', code: 'KeyD', words: 'D  deliveries' },
    { work: 'train', code: 'KeyN', words: 'N  train' },
  ];
  const unlocked = () => STEP_WORK.filter((s) => canDo(g.job, s.work));
  // A worker you trained can work a shift for you, once a day (D140). R for rest: H pins the help.
  const helper = () => (helperFree(g.job, g.day) ? [{ code: 'KeyR', run: () => core.helperShift() }] : []);
  const stackAlt = () => [...unlocked().map((s) => ({ code: s.code, run: () => startShift(s.work) })), ...helper()];
  const stackKey = () => [...unlocked().map((s) => s.words), ...(helper().length ? ['R  helper'] : [])].map((w) => `${w}     `).join('');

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
    core.placeStoryPeople(street);
    for (const p of street.people) if (p.thanked > 0) p.thanked -= dt;
    street.people = street.people.filter((p) => !(p.thanked !== undefined && p.thanked <= 0));

    street.bannerT = Math.max(0, (street.bannerT ?? 0) - dt);
    const person = peopleOut() ? nearestPerson(street, player.x) : null;
    const front = frontHere();
    if (input.tapped('KeyG')) sprayHere();
    if (input.tapped('KeyC') && front?.kind === 'mobile' && g.home === front.home) core.plugInCar();
    if (input.tapped('KeyB')) streetHabit(person);
    if (input.tapped('KeyS')) core.hopOnScooter();
    // Waitrose and the post office buy the stamps you make (D133).
    if (input.tapped('KeyM') && stampBuyer(front) && !closedWhy(front)) core.openStampSale(stampBuyer(front));
    if (input.tapped('Enter')) {
      const shut = front && !OPEN_LATE.includes(front.kind) && closedWhy(front);
      if (shut) {
        say(shut, 3);
      } else if (front?.kind === 'park') {
        goToPark(PARK.gateX + 140);
      } else if (front?.kind === 'bus') {
        waitFor('bus', front.to);
      } else if (front?.kind === 'train') {
        chooseTrain();
      } else if (front?.kind === 'walk') {
        walkHome('high');
      } else if (front?.kind === 'river') {
        core.openDock('high');
      } else if (front?.kind === 'mobile') {
        core.atMobileHome(front.home);
      } else if (front?.kind === 'estate') {
        core.openEstate();
      } else if (front?.kind === 'homeshop') {
        core.openHomeShop();
      } else if (front?.kind === 'hotel') {
        core.enterHotel(front.hotel, { state: 'street' });
      } else if (front?.kind === 'post' && g.job?.id === 'postoffice') {
        g.confirm = {
          title: 'Post office: you work here',
          body: 'Which job today? Or post your own letters.',
          keys: `Enter  counter     S  sorting     V  van     ${stackKey()}P  post     Esc  back`,
          back: 'street',
          yes: () => startShift('counter'),
          alt: [
            { code: 'KeyS', run: () => startShift('sort') },
            { code: 'KeyV', run: () => startShift('van') },
            { code: 'KeyP', run: () => { g.state = 'street'; postLetters(); } },
            ...stackAlt(),
          ],
        };
        g.state = 'confirm';
      } else if (front?.kind === 'post') {
        postLetters();
      } else if (front?.kind === 'office') {
        g.office = { mode: 'jobs', index: 0 };
        g.state = 'office';
      } else if (front?.kind === 'shop' && g.job?.shopId === front.shopId && SPECIAL[g.job.id]) {
        const { body, code, words, kind } = SPECIAL[g.job.id];
        g.confirm = {
          title: `${front.name}: you work here`,
          body,
          keys: `Enter / T  till     ${words}     ${stackKey()}S  shop     Esc  back`,
          back: 'street',
          yes: () => startShift('counter'),
          alt: [
            { code: 'KeyT', run: () => startShift('counter') },
            { code, run: () => startShift(kind) },
            { code: 'KeyS', run: () => shopWith(front) },
            ...stackAlt(),
          ],
        };
        g.state = 'confirm';
      } else if (front?.kind === 'shop' && g.job?.shopId === front.shopId) {
        g.confirm = {
          title: `${front.name}: you work here`,
          body: 'Work a shift at the till, or go shopping at half price?',
          keys: `Enter  work     ${stackKey()}S  shop     Esc  back`,
          back: 'street',
          yes: () => startShift('counter'),
          alt: [{ code: 'KeyS', run: () => shopWith(front) }, ...stackAlt()],
        };
        g.state = 'confirm';
      } else if (front?.kind === 'shop' && (g.lists ?? []).some(Boolean)) {
        shopWith(front);
      } else if (front?.kind === 'shop') {
        g.confirm = {
          title: `Go into ${called(front)}?`,
          body: 'A new shopping list. Your money and stock come with you.',
          back: 'street',
          yes: () => startRun(g.character, Date.now(), true, front.shopId),
        };
        g.state = 'confirm';
      } else if (front?.kind === 'parcelshop') {
        core.openParcelShop();
      } else if (front?.kind === 'toyshop') {
        core.openToyShop();
      } else if (front?.kind === 'secondhand') {
        const sell = () => { g.secondhand = { index: 0 }; g.state = 'secondhand'; };
        if (core.scooterForSale()) core.askScooter(sell);
        else if (g.stock.length) sell();
        else say('You have nothing to sell them');
      } else if (person?.story) {
        core.talkStory(person);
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

  // Which list to shop with (D114): one you wrote at the desk, or a new random one.
  function shopWith(front) {
    const held = (g.lists ?? []).map((list, i) => ({ list, i })).filter((h) => h.list);
    if (!held.length) { startRun(g.character, Date.now(), true, front.shopId); return; }
    const letter = (i) => 'AB'[i];
    g.confirm = {
      title: `Go into ${called(front)}: which list?`,
      body: held.map(({ list, i }) => `${LIST_NAMES[i]}: ${describeList(list)}`).join('   \u00b7   '),
      keys: `Enter  random list     ${held.map(({ i }) => `${letter(i)}  ${LIST_NAMES[i]}`).join('     ')}     Esc  back`,
      back: 'street',
      yes: () => startRun(g.character, Date.now(), true, front.shopId),
      alt: held.map(({ i }) => ({ code: `Key${letter(i)}`, run: () => shopWithList(front, i) })),
    };
    g.state = 'confirm';
  }

  function shopWithList(front, hand) {
    const own = g.lists[hand];
    const { list, notSold } = listForShop(own, catalogueFor(core.shopFor(front.shopId)));
    if (!list.length) {
      g.state = 'street';
      say(own.ids.length ? `${called(front, 'The')} doesn't sell anything on ${LIST_NAMES[hand]}` : `${LIST_NAMES[hand]} is empty. Write on it at your desk`, 3);
      return;
    }
    startRun(g.character, Date.now(), true, front.shopId, hand);
    if (notSold) say(`${notSold} thing${notSold === 1 ? '' : 's'} on ${LIST_NAMES[hand]} ${notSold === 1 ? "isn't" : "aren't"} sold here`, 3);
  }

  // At night everyone has gone home and every door but the park gate is shut (D110); worn
  // out, you are too sleepy to shop or work.
  const peopleOut = () => !isNight(g.time);
  function closedWhy(front) {
    if (isNight(g.time)) return `${called(front, 'The')} is closed for the night. Go home to bed!`;
    if (tooSleepy(g.energy)) return "You're too sleepy to shop or work. Go home to bed!";
    return null;
  }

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
    if (!trustsYou(g.reputation)) {
      person.mood = 'cross';
      person.moodT = 2;
      beep({ freq: 200, length: 0.15, type: 'sawtooth', gain: 0.04 });
      say("I don't trust you with my letter! Your reputation is too low.", 3);
      return;
    }
    const { id, pay } = person.letter;
    g.letters = g.letters.map((l) => (l.id === id ? { ...l, carried: true } : l));
    person.letter = null;
    person.thanked = 3;
    person.mood = 'happy';
    person.moodT = 2;
    takeBeep();
    say(core.freePost() ? 'Letter taken! Post it for free, for your promise.' : `Letter taken! Post it at the post office for ${money(pay)}`, 3);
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

  const resetAsk = () => {
    const item = g.stock[g.trade.index];
    if (item) g.trade.asking = suggestedAsk(streetBase(item));
    g.trade.message = null;
  };

  const leaveTrade = () => { g.trade = null; g.state = 'street'; };

  function drawStreetScene() {
    const view = g.view;
    const { player, street } = g;
    for (const f of street.fronts) {
      if (f.kind === 'mobile') Object.assign(f, { forSale: (g.home ?? 'caravan') === 'caravan', lit: g.home === f.home && lampsLit(g.time) > 0.6 });
    }
    const air = airNow();
    drawStreet(ctx, street, view, g.clock, g.graffiti ?? [], air);
    const mine = street.fronts.find((f) => f.kind === 'mobile' && f.home === g.home);
    if (mine) core.drawCarAtHome(mine.doorX + 210 - view.camera, STREET.groundY, -1);
    lightStreet(ctx, view, g.time, streetWindows(street, view));
    const front = frontHere();
    const acting = g.state === 'scene';
    const target = acting ? null : g.state === 'trade' ? g.trade.person : front || !peopleOut() ? null : nearestPerson(street, player.x);

    // Everything out on the pavement, on its own layer so it stands in front of the lit windows.
    drawLayer(ctx, view, g.time, (pen) => {
      drawStreetThings(pen, street, view, g.clock, air, !acting);
      core.drawScooterForSale(pen);
      for (const p of peopleOut() && !acting ? street.people : []) {
        const px = p.x - view.camera;
        if (px < -80 || px > view.width + 80) continue;
        const look = p.story ? core.storyLook(p) : npcLook(p.look);
        if (p === target) drawGlowRing(pen, px, STREET.groundY + 10, g.clock);
        drawGroundShadow(pen, px, STREET.groundY + 10, 24, 0.2);
        drawCharacter(pen, look, {
          x: px, y: STREET.groundY + 10, height: 186, facing: p.facing,
          pose: { phase: p.phase, walk: p.walk, breath: p.breath }, mood: p.mood === 'happy' ? 'glad' : p.mood ?? undefined,
        });
        // Everyone shows what they are after, so the crowd can be read at a glance. The
        // person you are next to says it in words instead.
        const want = p.request?.product ?? wantedItem(p);
        if (want && p.patience > 0 && p !== target) drawWantBubble(pen, px, STREET.groundY - 196, want);
        if (p.request && p !== target) drawRequestBadge(pen, px + 16, STREET.groundY - 228);
        if (p.story) drawMissionStar(pen, px, STREET.groundY - (p === target ? 268 : 186 * (look.height ?? 1) + 22), g.clock);
        if (p.letter && p !== target) drawLetterBadge(pen, px, STREET.groundY - 214);
        if (p.mood) drawShoveMark(pen, px, STREET.groundY - 206, p.mood === 'cross' ? 0.6 : 0.2);
      }

      const px = player.x - view.camera;
      if (g.state === 'bus' && g.bus?.waiting) {
        drawSeated(pen, core.myLook(), px, STREET.groundY, player.breath);
      } else if (acting) core.drawActors(pen);
      else if (core.riding()) core.drawRiding(pen, core.myLook(), px);
      else drawWalker(pen, core.myLook(), player, g.stock, px, STREET.groundY);
      drawStreetFront(pen, view, g.clock, air);
    });
    lightLamps(ctx, g.time, lampXs(view), LAMP_HEAD);
    if (target && g.state !== 'trade') {
      drawSpeech(ctx, target.x - view.camera, STREET.groundY - 200, target.story ? core.storySpeech(target) : speechFor(target));
    }
    if (acting) return;

    drawStreetHud(ctx, {
      stock: g.stock, purse: g.purse, reputation: g.reputation, hunger: g.hunger, day: g.day, energy: g.energy, time: g.time, view, euros: g.euros > 0 ? g.euros : null,
      prompt: ['bus', 'dock', 'estate', 'stampsell'].includes(g.state) ? null : streetPrompt(front, target), letters: carriedLetters().length,
    });
    const goal = core.goalWords();
    if (goal && g.state !== 'bus') drawGoalSlip(ctx, goal, carriedLetters().length ? 246 : 220);
    drawStreetBanner(ctx, view, street.bannerT ?? 0);
  }

  // Graffiti: your name on the wall you are standing at, and a little less reputation (D103).
  function sprayHere() {
    const tags = g.graffiti ?? [];
    if (!wallAt(g.street, g.player.x)) { say('Stand by one of the brick walls between the shops to spray it'); return; }
    if (!canSpray(g.street, tags, g.player.x)) { say('That wall already has a tag on it'); return; }
    g.graffiti = spray(g.street, tags, g.player.x, g.character.name, Math.random);
    g.reputation = loseReputation(g.reputation, REPUTATION_FOR_GRAFFITI);
    beep({ freq: 1400, length: 0.35, type: 'sawtooth', gain: 0.012 });
    say(`Psssht! You sprayed your name on the wall. \u2212${REPUTATION_FOR_GRAFFITI} reputation`, 3);
  }

  // B on the street (D106): Dom sells a fake of what someone wants, Marla sells "magic
  // vitamins" to anyone, Kit tags the shop front he is standing at.
  const habitCost = `\u2212${REPUTATION_FOR_HABIT} reputation`;

  function streetHabitHere(person) {
    const habit = g.character.habit;
    const front = frontHere();
    if (habit === 'tagFronts' && canTagFront(g.street, g.graffiti ?? [], g.player.x)) return 'tag';
    if (front || !person) return null;
    if (habit === 'fakes' && fakeFor(person, wantedItem(person))) return 'fake';
    if (habit === 'sugarPills' && canSellVitamins(person)) return 'vitamins';
    return null;
  }

  function streetHabit(person) {
    const what = streetHabitHere(person);
    const front = frontHere();
    if (!what) {
      const how = {
        fakes: 'Stand by someone who wants something (not someone with a request) to sell them a fake',
        sugarPills: 'Stand by someone (not someone with a request or a letter) to sell them "magic vitamins"',
        tagFronts: front && front.kind !== 'park'
          ? 'You already tagged this front. Find one without your tag'
          : 'Stand at a shop door to tag the shop front',
      }[g.character.habit];
      if (how) say(how, 2.5);
      return;
    }
    g.reputation = doHabit(g.character.habit, g.reputation, Math.random).reputation;
    if (what === 'tag') {
      const colour = SPRAY_COLOURS[Math.floor(Math.random() * SPRAY_COLOURS.length)];
      g.graffiti = tagFront(g.street, g.graffiti ?? [], g.player.x, g.character.name, colour);
      beep({ freq: 1400, length: 0.35, type: 'sawtooth', gain: 0.012 });
      say(`Psssht! You tagged the whole shop front. ${habitCost}`, 3);
      return;
    }
    const want = wantedItem(person);
    const price = what === 'fake' ? fakeFor(person, want) : VITAMIN_PRICE;
    g.purse = round2(g.purse + price);
    person.fooled = true;
    if (what === 'vitamins') g.tab = addToTab(g.tab, price);
    if (what === 'fake') {
      person.missing = person.missing.filter((p) => p.id !== want.id);
      person.wants = person.wants.filter((p) => p.id !== want.id);
    }
    person.mood = 'happy';
    person.moodT = 2;
    tillDone();
    say(what === 'fake'
      ? `You sold them a fake ${productName(want)} for ${money(price)}. ${habitCost}`
      : `You sold them "magic vitamins" (really sugar) for ${money(price)}. ${habitCost}`, 3.5);
  }

  function habitPrompt(person) {
    const what = streetHabitHere(person);
    if (what === 'tag') return `B: tag this shop front (${habitCost})`;
    if (what === 'fake') return `B: sell them a fake for ${money(fakeFor(person, wantedItem(person)))} (${habitCost})`;
    if (what === 'vitamins') return `B: sell them "magic vitamins" for ${money(VITAMIN_PRICE)} (${habitCost})`;
    return null;
  }

  function postLetters() {
    if (carriedLetters().length) g.post = { mode: 'pick', index: 0, typed: '', tries: 0, t: 0 };
    if (g.post) g.state = 'post';
    else say('You have no letters to post. Find someone with an envelope \u2709');
  }

  function speechFor(person) {
    if (person.thanked > 0) return 'Thank you so much!';
    if (person.letter) {
      return trustsYou(g.reputation)
        ? core.freePost() ? 'Can you post my letter? Oh, for free? Thank you!' : `Can you post my letter? I'll pay ${money(person.letter.pay)}!`
        : "I need this posted... but not by you.";
    }
    const req = person.request;
    if (!req) return wantLine(person, productName);
    return deliverableIndex(req, g.stock) >= 0
      ? 'You got it! Can I have it?'
      : `Can you get me ${productName(req.product)}? I'll pay ${money(req.reward)}!`;
  }

  function streetPrompt(front, target) {
    const habit = habitPrompt(target);
    const sell = g.stamps?.length && stampBuyer(front) && !closedWhy(front) ? 'M to sell your stamps' : null;
    const main = [mainPrompt(front, target), sell].filter(Boolean).join('  \u00b7  ') || null;
    return habit && main ? `${main}  \u00b7  ${habit}` : habit ?? main;
  }

  const stampBuyer = (front) => (front?.shopId === 'waitrose' ? 'waitrose' : front?.kind === 'post' ? 'post' : null);

  function mainPrompt(front, target) {
    const shut = front && !OPEN_LATE.includes(front.kind) && closedWhy(front);
    if (shut) return shut;
    if (front?.kind === 'shop' && g.job?.shopId === front.shopId) return `Your work! Press Enter to work or shop at ${front.name}`;
    if (front?.kind === 'shop') return `Press Enter to go into ${called(front)}`;
    if (front?.kind === 'parcelshop') return core.parcelPrompt();
    if (front?.kind === 'toyshop') return 'The toy shop: press Enter to find her present';
    if (front?.kind === 'secondhand' && core.scooterForSale()) return 'Your old scooter! Press Enter to buy it back';
    if (front?.kind === 'secondhand') return 'Second-hand shop: they buy anything. Press Enter';
    if (front?.kind === 'office') return 'The office: press Enter to get a job';
    if (front?.kind === 'post' && g.job?.id === 'postoffice') return 'Your work! Press Enter to work or post letters';
    if (front?.kind === 'post') return 'Post office: press Enter to post your letters';
    if (front?.kind === 'park') return 'The park: press Enter to walk home';
    if (front?.kind === 'bus') return `Bus stop: press Enter to sit and wait for the bus to ${STREET_NAMES[front.to]} (${money(BUS_FARE)})`;
    if (front?.kind === 'hotel') return `${front.name}: press Enter to go in`;
    if (front?.kind === 'mobile') return core.mobilePrompt(front.home);
    if (front?.kind === 'estate') return 'Estate agent: press Enter to buy a home';
    if (front?.kind === 'homeshop') return 'The Big Home Shop: press Enter to look round';
    if (front?.kind === 'river') return `River boat: press Enter to row to the seaside (${money(RIVER.fare)})`;
    if (front?.kind === 'walk') return 'Footpath: press Enter to walk home (free, but it takes a while)';
    if (front?.kind === 'train') return `Station: press Enter for trains to the seaside or the airport (${money(TRAIN_FARE)})`;
    if (!target && canSpray(g.street, g.graffiti ?? [], g.player.x)) {
      return `G: spray your name on this wall (\u2212${REPUTATION_FOR_GRAFFITI} reputation)`;
    }
    if (!target) return null;
    if (target.story) return core.storyPrompt();
    if (target.letter) return trustsYou(g.reputation) ? 'Press Enter to take their letter' : 'They do not trust you with their letter';
    if (target.request) {
      return deliverableIndex(target.request, g.stock) >= 0
        ? 'Press Enter to give it to them' : 'Get this from a shop for them';
    }
    if (buyableFrom(target, g.stock).length) return 'You have something they want! Press Enter';
    return g.stock.length ? 'You have nothing they want' : 'Nothing left to sell';
  }

  // The bus, the train and the plane (D119, D120, D124, D126): sit and wait for the next one
  // on the timetable, pay as you get on, ride, and get off at the other end. `from` is where
  // you are waiting: a street, or a place such as the seaside.
  const PLURAL = { bus: 'buses', train: 'trains', plane: 'flights' };
  const stopX = (kind, from, to) => (PLACE_OF_STOP[from] ? core.placeStopX(from, kind, to)
    : g.street.fronts.find((f) => f.kind === kind).doorX);
  const waitingAt = () => PLACE_OF_STOP[g.bus.from] ?? 'street';
  function waitFor(kind, to, from = g.street?.id ?? 'home', fare = RIDES[kind].fare) {
    const [next] = nextBuses(timetable(g.day, from, kind, to), g.time, 1);
    if (!next) { say(`No more ${PLURAL[kind]} today.${kind === 'plane' ? '' : ' Book an Uber on your phone (P).'}`, 3); return; }
    if (!canPayFare(g.purse, fare)) { say(`The ${kind} is ${money(fare)}. You have ${money(g.purse)}.`, 3); return; }
    Object.assign(g.player, { x: stopX(kind, from, to) - (kind === 'bus' ? 10 : 70), facing: 1, walk: 0 });
    if (g.street) g.street.bannerT = 0;
    g.bus = { kind, from, to, fare, t: 0, waiting: true, at: arrivesAt(next), late: next.delay > 0 };
    g.state = 'bus';
  }

  // The High Street station has two lines (D126): the seaside, and the airport.
  function chooseTrain() {
    const take = (to) => () => { g.state = 'street'; waitFor('train', to); };
    g.confirm = {
      title: 'Which train?',
      body: `Both are ${money(TRAIN_FARE)}. You have ${money(g.purse)}.`,
      keys: 'Enter  the seaside     A  the airport     Esc  back',
      back: 'street',
      yes: take('sea'),
      alt: [{ code: 'KeyA', run: take('airport') }],
    };
    g.state = 'confirm';
  }

  function updateBus(dt) {
    g.player.breath += dt * 2.1;
    if (!PLACE_OF_STOP[g.bus.from]) updateStreet(g.street, dt);
    if (g.bus.waiting) {
      if (input.tapped('Escape')) { g.state = waitingAt(); g.bus = null; return; }
      if (g.time < g.bus.at) return;
      // Here it is: pay as you get on.
      g.purse = round2(g.purse - (g.bus.fare ?? RIDES[g.bus.kind ?? 'bus'].fare));
      g.bus.waiting = false;
      g.lookout = null;
      return;
    }
    g.bus.t += dt;
    const { phase } = busAt(g.bus.t, RIDES[g.bus.kind ?? 'bus'].timing);
    if (phase === 'riding') { if (!g.lookout) core.startLookout(g.bus.kind ?? 'bus'); core.lookOutside(dt); }
    if (phase !== 'there' && !input.tapped('Enter')) return;
    const { to, kind } = g.bus;
    g.bus = null;
    if (PLACE_OF_STOP[to]) core.arrivePlace(PLACE_OF_STOP[to], kind);
    else arriveOn(to, kind);
    core.endLookout();
  }

  // Walking home (D125): free, and slow. The clock runs on faster than usual, so a long walk
  // costs hours of the day and leaves you hungrier and sleepier; Enter does not skip it.
  function walkHome(from) {
    g.walkHome = { from, t: 0, start: g.time };
    g.player.walk = 1;
    core.startLookout('walk');
    g.state = 'walk';
  }

  function updateWalk(dt) {
    const w = g.walkHome, walk = WALKS[w.from];
    w.t += dt;
    core.lookOutside(dt);
    Object.assign(g.player, { walk: 1, facing: 1 });
    g.player.phase += dt * 8.4;
    g.player.breath += dt * 2.1;
    const extra = walkClock(w.start, walk, w.t) - g.time;
    if (extra > 0) {
      g.energy = getTireder(g.energy, core.tire(extra));
      g.hunger = getHungrier(g.hunger, extra / MINUTES_PER_SECOND);
      g.time += extra;
    }
    if (!walkDone(walk, w.t)) return;
    g.walkHome = null;
    arriveOn('home', 'bus');
    say('Home at last! What a long walk.', 3);
    core.endLookout();
  }

  // Off the bus on the other street. Each street has its own people asking for things.
  function arriveOn(id, kind = 'bus') {
    g.streetSeed = Date.now() & 0xffff;
    g.street = buildStreet(g.world, rng(g.streetSeed), g.streetFrom ?? core.shop.id, id);
    g.requests = topUpRequests(g.requests ?? [], ALL_PRODUCTS, rng(g.streetSeed + 1), makeRequestId, id);
    placeRequesters(g.street, g.requests, productById);
    placeLetterPeople(g.street, g.letters);
    // You step off just past the bus stop, wherever the shop you last came out of is.
    g.street.doorX = g.street.fronts.find((f) => f.kind === kind).doorX;
    g.player = { ...newPlayer(), x: g.street.doorX + OFF_THE_BUS };
    g.street.bannerT = 0;
    g.state = 'street';
    say(`Welcome to ${STREET_NAMES[id]}!`, 2.5);
  }

  const airNow = () => ({ season: seasonOn(g.day), time: g.time, shower: showerAt(g.day, g.time) });
  // What a ride is drawn from. `s` is how long you have been moving, once it has picked you up.
  const onBoard = () => ({ view: VIEW, s: g.bus.t - RIDES[g.bus.kind ?? 'bus'].timing.arrives, t: g.clock, air: airNow(), look: core.myLook(), spot: core.spot(), from: g.bus.from, to: g.bus.to, name: STREET_NAMES[g.bus.to] });

  function drawBusScene() {
    const kind = g.bus.kind ?? 'bus', ride = RIDES[kind];
    const here = () => (PLACE_OF_STOP[g.bus.from] ? core.drawPlace() : drawStreetScene());
    if (g.bus.waiting) {
      here();
      const late = g.bus.late ? `  (late: ${ride.why})` : '';
      drawWaiting(ctx, {
        view: g.view, now: clockText(g.time), next: `${clockText(g.bus.at)}${late}`,
        to: STREET_NAMES[g.bus.to], kind, icon: ride.icon,
      });
      return;
    }
    const at = busAt(g.bus.t, RIDES[g.bus.kind ?? 'bus'].timing);
    if (at.phase === 'coming') {
      here();
      const coming = { view: g.view, stopX: stopX(kind, g.bus.from, g.bus.to), come: at.come, t: g.clock, ...airNow() };
      if (kind === 'train') drawTrainComing(ctx, coming);
      else if (kind === 'plane') drawPlaneComing(ctx, { ...coming, time: g.bus.from === 'airport' ? g.time : 12 * 60 });
      else drawBusComing(ctx, coming);
    } else if (kind === 'plane') {
      drawFlight(ctx, { ...onBoard(), ride: at.ride });
    } else if (kind === 'train') {
      drawTrainRide(ctx, onBoard());
    } else {
      drawBusRide(ctx, onBoard());
    }
    if (at.phase === 'riding') core.drawLooking(`Enter to ${kind === 'plane' ? 'land' : 'get off'} sooner`);
  }

  // Back on your own street. A new day or a reload may have left no street built yet, and
  // the taxi or the park gate from the High Street brings you home to your own.
  function arriveStreet(x) {
    if (!g.street || (g.street.id ?? 'home') !== 'home') {
      g.streetSeed = Date.now() & 0xffff;
      g.street = buildStreet(g.world, rng(g.streetSeed), g.streetFrom ?? core.shop.id);
    }
    placeRequesters(g.street, g.requests, productById);
    placeLetterPeople(g.street, g.letters);
    g.player = { ...newPlayer(), x: x ?? streetSpawnX(g.street.doorX) };
    g.street.bannerT = 0;
    g.state = 'street';
  }

  Object.assign(core, { peopleOut, drawStreetScene, arriveStreet, waitFor, arriveOn, walkHome });

  return {
    update: { street: updateStreetState, secondhand: updateSecondhand, trade: updateTrade, bus: updateBus, walk: updateWalk },
    draw: {
      street: drawStreetScene,
      bus: drawBusScene,
      walk: () => {
        drawWalkHome(ctx, {
          view: VIEW, s: g.walkHome.t, t: g.clock, walk: WALKS[g.walkHome.from], from: g.walkHome.from, air: airNow(), spot: core.spot(),
          look: core.myLook(), player: g.player, stock: g.stock, now: clockText(g.time),
        });
        core.drawLooking();
      },
      trade: () => {
        drawStreetScene();
        drawTradePanel(ctx, {
          person: g.trade.person, stock: g.stock, index: g.trade.index,
          asking: g.trade.asking, message: g.trade.message, view: VIEW,
          wanted: buyableFrom(g.trade.person, g.stock),
        });
      },
      secondhand: () => {
        drawStreetScene();
        drawSecondhand(ctx, { stock: g.stock, index: g.secondhand.index, offer: secondhandOffer, view: VIEW });
      },
    },
    click: {},
  };
}
