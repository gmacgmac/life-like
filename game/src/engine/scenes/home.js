// The park, the caravan (bed, cupboard, cooker), the phone and the taxi.
// Installed by game.js, which owns the shared state and the frame loop.

import { rankOf, toNext, isBoss } from '../promotion.js';
import { timetable, nextBuses, arrivesAt, STREET_NAMES, RIDES, PLACE_IDS, ABROAD, TAXI_SECS } from '../travel.js';
import { rng } from '../list.js';
import { HOTELS, HOTEL_IDS, ROOMS, guestsAt, isBusy, guestsText, roomPrice, bookRoom, MAX_NIGHTS, cardWorks, payBack, bill, CARD_LIMIT,
  walletFor, fromWallet, cardName, hotelMoney } from '../hotels.js';
import { takeBeep, tillDone, beep } from '../audio.js';
import { drawStreetHud, paper } from '../../ui/card.js';
import { topUpRequests } from '../requests.js';
import { getJob } from '../../../data/jobs.js';
import { topUpLetters } from '../post.js';
import { moveItem, cook, eatSnack, kitchenChoices, newDay, canTakeTaxi, spotAt, bedtimeAt, TAXI_FARE, HOME_SPOTS } from '../home.js';
import { money } from '../catalogue.js';
import { doHabit, addToTab, REPUTATION_FOR_HABIT } from '../habits.js';
import { WAKE, FULL_ENERGY, WOKEN_OUTSIDE, canSleep, clockText } from '../daytime.js';
import { RECIPES, SNACKS } from '../../../data/recipes.js';
import { FAMILIES } from '../../../data/products.js';
import { SHOPS, getShop } from '../../../data/shops.js';
import { catalogueFor, productName } from '../catalogue.js';
import { emptyHands, aislesOf, pickable, startWriting, toggleItem, MAX_ITEMS } from '../lists.js';
import { DESK_COLS } from '../../ui/desk.js';
import { drawPark, drawParkPeople, parkWindows, parkLamps, parkGlow, PARK } from '../../art/park.js';
import { drawLayer, lightStreet, lightLamps } from '../../art/scenery.js';
import { drawStreetFront, LAMP_HEAD } from '../../art/street.js';
import { seasonOn, showerAt } from '../seasons.js';
import { drawWalker } from '../../ui/travel.js';
import { homeOf, roomWidth, cupboardFull, isAbroad } from '../homes.js';
import { CAR_STOPS, VAN_ROUNDS_FOR_CAR } from '../driving.js';
import { SWAPS, SWAP_FEE, swapMoney, euro, E_CARD_LIMIT } from '../currency.js';
import { COUNTRIES } from '../../../data/postcards.js';
import { drawTaxiRide } from '../../ui/rides.js';
import { drawHome, drawPhone, phoneApps, TAXI_STOPS } from '../../ui/home.js';

export function installHomeScene(core) {
  const { g, ctx, input, VIEW, say, newPlayer, clamp, round2, walkSpeed, carriedLetters, ALL_PRODUCTS, makeRequestId, makeLetterId } = core;
  // Defined by other scenes, which may be installed after this one.
  const arriveStreet = (...a) => core.arriveStreet(...a);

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

  // At the door of the caravan while it is still your home.
  const atCaravan = () => Math.abs(g.player.x - PARK.caravanX) < 70 && (g.home ?? 'caravan') === 'caravan';

  function updatePark(dt) {
    walk(dt, 40, PARK.width - 40);
    const x = g.player.x;
    if (input.tapped('Enter')) {
      if (Math.abs(x - PARK.gateX) < 80) {
        arriveStreet(null);
        const gate = g.street.fronts.find((f) => f.kind === 'park');
        g.player.x = gate.doorX - 160;
      } else if (Math.abs(x - PARK.caravanX) < 70) {
        if (g.home && g.home !== 'caravan') { core.notYours(); return; }
        g.player = { ...newPlayer(), x: 800, facing: -1 };
        g.homeUi = { mode: 'walk' };
        g.state = 'home';
      }
    }
    if (input.tapped('KeyC') && atCaravan()) core.plugInCar();
    g.camera = clamp(x - VIEW.width / 2, 0, PARK.width - VIEW.width);
    g.view.camera = g.camera;
  }

  const parkPrompt = () => {
    const x = g.player.x;
    if (Math.abs(x - PARK.gateX) < 80) return 'Press Enter to walk back to the shops';
    if (Math.abs(x - PARK.caravanX) < 70) return g.home && g.home !== 'caravan' ? 'Your old caravan' : `Your caravan! Press Enter to go in${core.chargeWords()}`;
    return 'P for your phone';
  };

  // Inside the caravan: walk to the bed, cupboard, cooker or door (D89).
  // The screen follows you along the room (D148), or the thing you are moving. It glides, so
  // putting a thing down far from you is not a sudden jump back.
  function updateHome(dt) {
    const free = g.homeUi.mode === 'walk';
    stepHome(dt);
    if (g.state === 'home') core.updateFox(dt, free);
    const ui = g.homeUi;
    if (!ui) return;
    const to = clamp((ui.mode === 'place' ? ui.hold.x : g.player.x) - VIEW.width / 2, 0, roomWidth(g.home) - VIEW.width);
    ui.camera = ui.camera === undefined ? to : ui.camera + (to - ui.camera) * Math.min(1, dt * 7);
  }

  function stepHome(dt) {
    const ui = g.homeUi;
    const enter = input.tapped('Enter') || input.tapped('Space');
    const back = input.tapped('Escape') || input.tapped('Backspace');
    if (ui.mode !== 'bedtime') core.playMusic(ui, dt);
    if (ui.mode === 'walk') {
      walk(dt, 60, roomWidth(g.home) - 60);
      if (input.tapped('KeyD')) { core.openDecor(ui); return; }
      if (input.tapped('KeyE') && core.useFun(ui)) return;
      if (!enter) return;
      const spot = spotAt(g.player.x, homeOf(g.home).table);
      if (!spot) core.useFun(ui);
      if (spot?.id === 'bed') goToBed();
      else if (spot?.id === 'cupboard') Object.assign(ui, { mode: 'cupboard', col: 0, index: 0 });
      else if (spot?.id === 'cooker') Object.assign(ui, { mode: 'cook', index: 0, search: '' });
      else if (spot?.id === 'door') { if (core.partyReady()) core.startParty(); else core.goHomeOutside(true); }
      else if (spot?.id === 'table') core.openTable(ui);
      else if (spot?.id === 'wardrobe') core.openClothes('home');
      else if (spot?.id === 'desk') Object.assign(ui, { mode: 'desk', step: 'hand', index: 0 });
    } else if (ui.mode === 'cupboard') {
      if (back) { ui.mode = 'walk'; return; }
      if (input.tapped('ArrowLeft') || input.tapped('ArrowRight')) { ui.col = 1 - ui.col; ui.index = 0; }
      const list = ui.col === 0 ? g.stock : g.store;
      if (input.tapped('ArrowUp')) ui.index = Math.max(0, ui.index - 1);
      if (input.tapped('ArrowDown')) ui.index = Math.min(Math.max(0, list.length - 1), ui.index + 1);
      if (enter && list.length && ui.col === 0 && cupboardFull(g.home, g.store)) {
        say(`Your cupboard is full! It holds ${homeOf(g.home).cupboard} things. A bigger home has a bigger cupboard.`, 3.5);
      } else if (enter && list.length) {
        const out = moveItem(list, ui.col === 0 ? g.store : g.stock, ui.index);
        if (ui.col === 0) { g.stock = out.from; g.store = out.to; } else { g.store = out.from; g.stock = out.to; }
        ui.index = Math.min(ui.index, Math.max(0, out.from.length - 1));
        takeBeep();
      }
    } else if (ui.mode === 'cook') {
      updateKitchen(ui);
    } else if (ui.mode === 'bedtime') {
      ui.t += dt;
      if (bedtimeAt(ui.t).done || input.tapped('Enter')) sleep(FULL_ENERGY);
    } else if (ui.mode === 'desk') {
      updateDesk(ui);
    } else if (ui.mode === 'decor') {
      core.updateDecor(ui);
    } else if (ui.mode === 'place') {
      core.updatePlace(ui, dt);
    } else if (ui.mode === 'table') {
      core.updateTable(ui);
    } else if (ui.mode === 'morning' && enter) {
      ui.mode = 'walk';
    }
  }

  // The kitchen (D115): type to search, Enter to eat or make the chosen thing. Space types a
  // space, so only Enter eats.
  const nounOf = (id) => FAMILIES.find((f) => f.id === id)?.noun ?? id;
  // What the guests at the sorry party like comes first (D159).
  const kitchenFor = (ui) => {
    const all = kitchenChoices(ui.search, { stock: g.stock, store: g.store }, { recipes: RECIPES, snacks: SNACKS, nameOf: productName, nounOf })
      .map((c) => (c.recipe && core.partyDish(c.recipe) ? { ...c, party: true } : c));
    return [...all.filter((c) => c.party), ...all.filter((c) => !c.party)];
  };

  function updateKitchen(ui) {
    if (input.tapped('Escape')) { ui.mode = 'walk'; return; }
    const typed = core.typedChar?.();
    if (typed) { ui.search = (ui.search + typed).slice(0, 24); ui.index = 0; }
    if (input.tapped('Backspace')) { ui.search = ui.search.slice(0, -1); ui.index = 0; }
    const shown = kitchenFor(ui);
    if (input.tapped('ArrowUp')) ui.index = Math.max(0, ui.index - 1);
    if (input.tapped('ArrowDown')) ui.index = Math.min(Math.max(0, shown.length - 1), ui.index + 1);
    const pick = shown[ui.index];
    if (!input.tapped('Enter') || !pick) return;
    const have = { stock: g.stock, store: g.store, hunger: g.hunger };
    if (pick.kind === 'snack') {
      const out = pick.can ? eatSnack(pick.snack, have) : null;
      if (!out) { say(`You have no ${pick.name}. The bakery, Waitrose or Sainsbury's sells it!`, 3); return; }
      Object.assign(g, out);
      say(`Yum! ${pick.slices ? `A slice of ${pick.name}` : pick.name}. A snack fills a quarter of your tummy.`, 3);
    } else {
      const out = cook(pick.recipe, have);
      if (!out) {
        const missing = pick.recipe.needs.filter((f) => ![...g.stock, ...g.store].some((p) => p.familyId === f));
        say(`For ${pick.name} you still need: ${missing.map(nounOf).join(', ')}`, 3.5);
        return;
      }
      if (core.partyDish(pick.recipe)) {
        Object.assign(g, { stock: out.stock, store: out.store });
        core.cookForParty(pick.recipe);
      } else {
        Object.assign(g, out);
        say(`Yum! ${pick.name}. A meal fills half your tummy.`, 3);
      }
    }
    tillDone();
    ui.index = Math.min(ui.index, Math.max(0, kitchenFor(ui).length - 1));
  }

  // The desk (D114): choose List A or B, then its shop, then tick things from pictures. Space
  // types a space in the search, so only Enter ticks.
  const hands = () => g.lists ?? emptyHands();
  const setHand = (i, list) => { const h = [...hands()]; h[i] = list; g.lists = h; };
  const deskShown = (ui) => pickable(ui.catalogue, ui.aisles[ui.aisle], ui.search);

  function updateDesk(ui) {
    const enter = input.tapped('Enter');
    const esc = input.tapped('Escape');
    if (ui.step === 'hand') {
      if (esc) { ui.mode = 'walk'; return; }
      if (input.tapped('ArrowUp') || input.tapped('ArrowDown')) ui.index = 1 - ui.index;
      if (input.tapped('KeyX') && hands()[ui.index]) { setHand(ui.index, null); say('You tore up the list'); }
      if (!enter) return;
      ui.hand = ui.index;
      ui.shops = SHOPS;
      ui.index = Math.max(0, SHOPS.findIndex((s) => s.id === hands()[ui.hand]?.shopId));
      ui.step = 'shop';
    } else if (ui.step === 'shop') {
      if (esc) { Object.assign(ui, { step: 'hand', index: ui.hand }); return; }
      if (input.tapped('ArrowUp')) ui.index = (ui.index + SHOPS.length - 1) % SHOPS.length;
      if (input.tapped('ArrowDown')) ui.index = (ui.index + 1) % SHOPS.length;
      if (!enter) return;
      const shop = SHOPS[ui.index];
      setHand(ui.hand, startWriting(hands()[ui.hand], shop.id));
      const catalogue = catalogueFor(getShop(shop.id));
      Object.assign(ui, { step: 'pick', catalogue, aisles: aislesOf(catalogue), aisle: 0, search: '', cursor: 0, focus: 'grid' });
    } else {
      if (esc) { Object.assign(ui, { step: 'hand', index: ui.hand }); return; }
      const typed = core.typedChar?.();
      if (typed) { ui.search = (ui.search + typed).slice(0, 24); ui.cursor = 0; ui.focus = 'grid'; }
      if (input.tapped('Backspace')) { ui.search = ui.search.slice(0, -1); ui.cursor = 0; }
      const shown = deskShown(ui);
      if (ui.focus === 'aisles') {
        const step = (input.tapped('ArrowRight') ? 1 : 0) - (input.tapped('ArrowLeft') ? 1 : 0);
        if (step) { ui.aisle = (ui.aisle + step + ui.aisles.length) % ui.aisles.length; ui.cursor = 0; }
        if (input.tapped('ArrowDown') || enter) ui.focus = 'grid';
        return;
      }
      const last = Math.max(0, shown.length - 1);
      if (input.tapped('ArrowRight')) ui.cursor = Math.min(last, ui.cursor + 1);
      if (input.tapped('ArrowLeft')) ui.cursor = Math.max(0, ui.cursor - 1);
      if (input.tapped('ArrowDown')) ui.cursor = Math.min(last, ui.cursor + DESK_COLS);
      if (input.tapped('ArrowUp')) {
        if (ui.cursor < DESK_COLS) ui.focus = 'aisles';
        else ui.cursor -= DESK_COLS;
      }
      const p = shown[ui.cursor];
      if (!enter || !p) return;
      const before = hands()[ui.hand];
      const after = toggleItem(before, p.id);
      if (after === before) { say(`Your list is full: ${MAX_ITEMS} things is the most`, 2.5); return; }
      setHand(ui.hand, after);
      takeBeep();
    }
  }

  // Bed only in the evening, or when you are worn out (D110).
  function goToBed() {
    if (canSleep(g.time, g.energy)) {
      g.toast = null;
      g.player.x = HOME_SPOTS.find((s) => s.id === 'bed').x;
      g.player.walk = 0;
      g.homeUi = { mode: 'bedtime', t: 0, from: g.time };
      return;
    }
    say(`It's ${clockText(g.time)}, still daytime! You're not sleepy. Bed is from 7:00 pm.`, 3);
  }

  // Still up at midnight: you fall asleep where you are and wake at home, not quite rested.
  function fallAsleep() {
    g.bag = [];
    g.trade = null;
    g.player = { ...newPlayer(), x: 170, facing: 1 };
    g.homeUi = { mode: 'walk' };
    g.state = 'home';
    sleep(WOKEN_OUTSIDE);
    g.homeUi.fellAsleep = true;
  }

  // Sleeping starts a new day at 8:00 am: new people with requests and letters, a new crowd
  // (D91), and as rested as the night allowed.
  function sleep(energy) {
    g.homeUi.arrived = startDay(energy);
    g.homeUi.sold = g.bakeSales;
    g.homeUi.mode = 'morning';
  }

  // A new day wherever you slept: at home, or in a hotel abroad (D128).
  function startDay(energy) {
    g.toast = null;
    g.time = WAKE;
    g.energy = energy;
    Object.assign(g, newDay({ day: g.day, hunger: g.hunger, letters: g.letters ?? [] }));
    // The council scrubs the walls overnight, so each day starts clean.
    g.graffiti = [];
    const seed = Date.now() & 0xffff;
    g.requests = topUpRequests([], ALL_PRODUCTS, rng(seed + 1), makeRequestId);
    g.letters = topUpLetters(g.letters, rng(seed + 2), makeLetterId);
    g.street = null;
    beep({ freq: 660, length: 0.2, type: 'sine', gain: 0.04 });
    core.sellMyBakes();
    // The van has been to your home in the night, wherever you slept (D146).
    return core.deliverFurniture();
  }

  const apps = () => phoneApps(core.hasStory());
  // Where the phone was taken out, as Uber's stops name it: the caravan counts as the park.
  const phoneHere = () => {
    if (g.phone.back === 'street') return g.street?.id === 'high' ? 'high' : 'street';
    if (['lobby', 'room', 'pool'].includes(g.phone.back)) return g.hotel.at;
    return g.phone.back === 'home' ? 'park' : g.phone.back;
  };
  // Uber's Home stop is wherever you live (D133): once you have moved, the park is not home.
  const uberHere = () => (g.phone.back === 'park' && homeOf(g.home).place ? 'old-park' : phoneHere());

  // Your own car (D141) goes anywhere there is a road; home is not one of them once you live
  // over the sea.
  const CAR_FROM = { street: 'street', high: 'high', seaside: 'sea', airport: 'airport', park: 'home', home: 'home', garage: 'garage' };
  const carHere = () => CAR_FROM[phoneHere()] ?? null;
  const carStops = () => CAR_STOPS.filter((s) => s.id !== 'home' || !isAbroad(g.home));
  const carView = () => ({ has: !!g.car, rounds: g.vanRounds ?? 0, stops: carStops(), here: carHere(), fines: g.fines ?? [], car: g.car ? core.myCar() : null });
  // While it is charging the car is outside your home, not with you (D143).
  const besideHome = () => g.phone.back === 'home' || phoneHere() === (homeOf(g.home).place ?? 'park');

  function carApp(ph, enter) {
    const stops = carStops();
    if (input.tapped('ArrowUp')) ph.index = (ph.index + stops.length - 1) % stops.length;
    if (input.tapped('ArrowDown')) ph.index = (ph.index + 1) % stops.length;
    if (!enter) return;
    const stop = stops[ph.index], from = carHere();
    if (!g.car) ph.message = `Do ${VAN_ROUNDS_FOR_CAR} van rounds at the post office to get a car.`;
    else if (['lobby', 'room', 'pool'].includes(ph.back)) ph.message = 'Walk outside the hotel to your car.';
    else if (ABROAD.includes(phoneHere())) ph.message = "Your car is at home: it can't cross the sea!";
    else if (!from) ph.message = 'Get back to a street to drive.';
    else if (stop.id === from) ph.message = "You're already here!";
    else if (g.car.pluggedAt != null && !besideHome() && !isAbroad(g.home)) ph.message = 'Your car is plugged in at home. Go and get it!';
    else { g.phone = null; core.startDriving(from, stop.id, ph.back, stops.map((s) => s.id)); }
  }

  function updatePhone() {
    const ph = g.phone;
    const close = () => { const back = ph.back; g.phone = null; g.state = back; };
    const enter = input.tapped('Enter') || input.tapped('Space');
    if (!ph.app) {
      if (input.tapped('Escape') || input.tapped('KeyP') || input.tapped('Backspace')) { close(); return; }
      if (input.tapped('ArrowUp')) ph.index = (ph.index + apps().length - 1) % apps().length;
      if (input.tapped('ArrowDown')) ph.index = (ph.index + 1) % apps().length;
      if (enter) Object.assign(ph, { app: apps()[ph.index].id, index: 0, message: null });
      if (enter && ph.app === 'stayaway') Object.assign(ph, { hotel: null, nights: 1, index: Math.max(0, HOTEL_IDS.indexOf(phoneHere())) });
      if (enter && ph.app === 'taxi' && skipsFares()) ph.message = `B: ride without paying (\u2212${REPUTATION_FOR_HABIT} reputation)`;
      return;
    }
    if (ph.app === 'stayaway') { stayAway(ph, enter, close); return; }
    if (ph.app === 'loyds') { loyds(ph, enter, close); return; }
    if (input.tapped('Escape') || input.tapped('Backspace')) { Object.assign(ph, { app: null, index: 0, message: null }); return; }
    if (input.tapped('KeyP')) { close(); return; }
    if (ph.app === 'wallet') { swapIn(ph, enter, SWAP_FEE); return; }
    if (ph.app === 'car') { carApp(ph, enter); return; }
    if (ph.app === 'homeshop') { core.homeShopApp(ph, enter); return; }
    // One page for each country; any arrow turns it.
    if (ph.app === 'postcards') {
      const n = Object.keys(COUNTRIES).length, turn = (input.tapped('ArrowRight') || input.tapped('ArrowDown')) - (input.tapped('ArrowLeft') || input.tapped('ArrowUp'));
      ph.index = (ph.index + n + turn) % n;
    }
    if (ph.app === 'spotting') core.spottingApp(ph);
    if (ph.app === 'recipes') core.recipesApp(ph);
    if (ph.app === 'memories') core.memoryApp(ph);
    if (ph.app === 'bustum' && input.tapped('ArrowLeft')) ph.index = (ph.index + KINDS.length - 1) % KINDS.length;
    if (ph.app === 'bustum' && input.tapped('ArrowRight')) ph.index = (ph.index + 1) % KINDS.length;
    if (ph.app !== 'taxi') { if (enter) Object.assign(ph, { app: null, index: 0 }); return; }
    if (input.tapped('ArrowUp')) ph.index = (ph.index + TAXI_STOPS.length - 1) % TAXI_STOPS.length;
    if (input.tapped('ArrowDown')) ph.index = (ph.index + 1) % TAXI_STOPS.length;
    const skip = input.tapped('KeyB') && skipsFares();
    if (!enter && !skip) return;
    const stop = TAXI_STOPS[ph.index];
    // An Uber comes to the street, not into a hotel.
    if (['lobby', 'room', 'pool'].includes(ph.back)) ph.message = 'Walk outside the hotel to get an Uber.';
    else if (ABROAD.includes(phoneHere())) ph.message = "Uber can't drive over the sea! Fly home from the airport.";
    else if (stop.id === uberHere()) ph.message = "You're already here!";
    else if (stop.id === 'park' && isAbroad(g.home)) ph.message = `Your home is in ${STREET_NAMES[homeOf(g.home).place]}! Fly there from the airport.`;
    else if (skip) {
      // Nella's habit (D106): the ride, and no fare.
      g.reputation = doHabit('skipFares', g.reputation, Math.random).reputation;
      g.tab = addToTab(g.tab, TAXI_FARE);
      g.taxi = { to: stop.id, t: 0 };
      g.phone = null;
      core.startLookout('taxi');
      g.state = 'taxi';
      say(`You jumped out without paying the driver. Another ${money(TAXI_FARE)} owed. \u2212${REPUTATION_FOR_HABIT} reputation`, 3.5);
    }
    else if (!canTakeTaxi(g.purse)) ph.message = 'Not enough money. You can walk!';
    else {
      g.purse = round2(g.purse - TAXI_FARE);
      g.taxi = { to: stop.id, t: 0 };
      g.phone = null;
      core.startLookout('taxi');
      g.state = 'taxi';
      beep({ freq: 520, length: 0.12, type: 'square', gain: 0.03 });
    }
  }

  // Stay Away (D130): pick a hotel, then a room, and it is yours for tonight. Check in at the
  // hotel's front desk for the key.
  function stayAway(ph, enter, close) {
    if (input.tapped('KeyP')) { close(); return; }
    if (input.tapped('Escape') || input.tapped('Backspace')) {
      Object.assign(ph, ph.hotel ? { hotel: null, index: HOTEL_IDS.indexOf(ph.hotel) } : { app: null, index: 0 }, { message: null });
      return;
    }
    const n = ph.hotel ? ROOMS.length : HOTEL_IDS.length;
    if (input.tapped('ArrowUp')) ph.index = (ph.index + n - 1) % n;
    if (input.tapped('ArrowDown')) ph.index = (ph.index + 1) % n;
    if (ph.hotel && input.tapped('ArrowLeft')) ph.nights = Math.max(1, ph.nights - 1);
    if (ph.hotel && input.tapped('ArrowRight')) ph.nights = Math.min(MAX_NIGHTS, ph.nights + 1);
    if (!enter) return;
    if (!ph.hotel) { Object.assign(ph, { hotel: HOTEL_IDS[ph.index], index: 0, message: null }); return; }
    const room = ROOMS[ph.index], out = bookRoom(walletFor(g, ph.hotel), ph.hotel, room.id, g.day, g.time, ph.nights);
    if (out.why === 'booked') ph.message = `You already have a stay at ${HOTELS[g.booking.hotel].name}!`;
    else if (out.why === 'money') ph.message = `${cardName(ph.hotel)} stopped, and that's ${hotelMoney(ph.hotel, out.price)}.`;
    else {
      Object.assign(g, { ...fromWallet(ph.hotel, out), booking: out.booking });
      beep({ freq: 1320, length: 0.2, type: 'sine', gain: 0.04 });
      const when = ph.nights === 1 ? 'tonight' : `for ${ph.nights} nights`;
      say(`Booked! A ${room.short} at ${HOTELS[ph.hotel].name} ${when}. ${out.onCard ? `You pay with your ${cardName(ph.hotel)} card at check-out. ` : ''}Check in at the front desk for your key 🔑`, 4.5);
      close();
    }
  }
  const stayAwayView = () => {
    const ph = g.phone;
    if (ph?.app !== 'stayaway') return null;
    const busyAt = (id) => { const guests = guestsAt(id, g.day, g.time); return { guests, busy: isBusy(guests) }; };
    if (ph.hotel) {
      const { guests, busy } = busyAt(ph.hotel);
      return { chosen: { name: HOTELS[ph.hotel].name, guests: guestsText(guests), busy, nights: ph.nights, max: MAX_NIGHTS,
        rooms: ROOMS.map((r) => ({ name: r.name, note: `${hotelMoney(ph.hotel, roomPrice(ph.hotel, r.id, busy))} a night`, price: roomPrice(ph.hotel, r.id, busy) * ph.nights })) } };
    }
    return {
      booked: g.booking ? `Your stay: ${HOTELS[g.booking.hotel].name}` : null,
      list: HOTEL_IDS.map((id) => {
        const { guests, busy } = busyAt(id);
        return { name: HOTELS[id].name, busy, note: `${HOTELS[id].place} · ${busy ? 'Busy' : 'Quiet'}, ${guestsText(guests)}${id === phoneHere() ? ' · here' : ''}` };
      }),
    };
  };

  // Loyds (D131) is paid back from your purse in pounds; E-Loyds (D135) from your E-purse in euros.
  const CARDS = [
    { name: 'LOYDS', card: 'card', purse: 'purse', limit: CARD_LIMIT, cash: money, empty: 'Your purse is empty.' },
    { name: 'E-LOYDS', card: 'ecard', purse: 'euros', limit: E_CARD_LIMIT, cash: euro, empty: 'Your E-purse is empty. Swap some pounds!' },
  ];
  const LOYDS_ROWS = CARDS.flatMap((c) => [5, Infinity].map((amount) => ({ c, amount,
    name: `${c.name === 'LOYDS' ? 'Loyds' : 'E-Loyds'}: pay back ${amount === Infinity ? 'all of it' : c.cash(amount)}` })));
  function loyds(ph, enter, close) {
    if (input.tapped('KeyP')) { close(); return; }
    if (input.tapped('Escape') || input.tapped('Backspace')) { Object.assign(ph, { app: null, index: 0, message: null }); return; }
    if (input.tapped('ArrowUp')) ph.index = (ph.index + LOYDS_ROWS.length - 1) % LOYDS_ROWS.length;
    if (input.tapped('ArrowDown')) ph.index = (ph.index + 1) % LOYDS_ROWS.length;
    if (!enter) return;
    const { c, amount } = LOYDS_ROWS[ph.index];
    if (!(g[c.card]?.owed > 0)) { ph.message = "You don't owe anything on that card!"; return; }
    if (!(g[c.purse] > 0)) { ph.message = c.empty; return; }
    const out = payBack({ purse: g[c.purse], card: g[c.card] }, amount);
    Object.assign(g, { [c.purse]: out.purse, [c.card]: out.card });
    beep({ freq: 980, length: 0.15, type: 'sine', gain: 0.04 });
    ph.message = null;
    say(`Paid back ${c.cash(out.pay)}. ${out.card.owed ? `You still owe ${c.cash(out.card.owed)}.` : 'All paid off! 🎉'}`, 3);
  }
  const loydsView = () => ({
    cards: CARDS.map((c) => ({ name: `💳 ${c.name}`, owed: c.cash(g[c.card]?.owed ?? 0),
      works: cardWorks(g[c.card], c.limit), limit: c.cash(c.limit) })),
    stay: g.booking && bill(g.booking) ? `${HOTELS[g.booking.hotel].name}: ${hotelMoney(g.booking.hotel, bill(g.booking))} at check-out${g.booking.free ? ` (${g.booking.free} free 🌟)` : ''}` : null,
    rows: LOYDS_ROWS.map((r) => r.name),
  });

  const skipsFares = () => g.character.habit === 'skipFares';

  // What Bustum shows: the next buses, trains (D124) or flights (D126) on each route, by the
  // time they will really come. The more routes a tab has, the fewer of each fit.
  const ROUTES = {
    bus: [['home', 'high'], ['high', 'home']],
    train: [['high', 'sea'], ['sea', 'high'], ['high', 'airport'], ['airport', 'high']],
    plane: [['airport', 'italy'], ['italy', 'airport'], ['airport', 'france'], ['france', 'airport'], ['airport', 'spain'], ['spain', 'airport']],
  };
  const KINDS = Object.keys(ROUTES);
  const bustum = () => {
    const kind = KINDS[g.phone.index] ?? 'bus';
    return {
      kind,
      why: RIDES[kind].why,
      stops: ROUTES[kind].map(([from, to]) => ({
        from: STREET_NAMES[from].replace(/^\w/, (c) => c.toUpperCase()),
        to: STREET_NAMES[to],
        next: nextBuses(timetable(g.day, from, kind, to), g.time, ROUTES[kind].length > 4 ? 1 : ROUTES[kind].length > 2 ? 2 : 3)
          .map((b) => ({ time: clockText(arrivesAt(b)), late: b.delay > 0 })),
      })),
    };
  };

  // Swapping pounds and euros (D134): the phone takes a fee, the airport money shop does not.
  function swapIn(ui, enter, fee) {
    if (input.tapped('ArrowUp')) ui.index = (ui.index + SWAPS.length - 1) % SWAPS.length;
    if (input.tapped('ArrowDown')) ui.index = (ui.index + 1) % SWAPS.length;
    if (!enter) return;
    const s = SWAPS[ui.index];
    const out = swapMoney({ purse: g.purse, euros: g.euros ?? 0 }, s, fee);
    if (!out) { ui.message = s.toEuros ? `You need ${money(s.pounds + fee)} in your purse` : `You need ${euro(s.euros)} in your E-purse`; return; }
    Object.assign(g, out);
    ui.message = null;
    beep({ freq: 880, length: 0.1, type: 'sine', gain: 0.04 });
    say(s.toEuros ? `Swapped ${money(s.pounds)} for ${euro(s.euros)}` : `Swapped ${euro(s.euros)} for ${money(s.pounds)}`, 2);
  }

  function updateTaxi(dt) {
    g.taxi.t += dt;
    core.lookOutside(dt);
    if (g.taxi.t < TAXI_SECS && !input.tapped('Enter')) return;
    const to = g.taxi.to;
    g.taxi = null;
    if (to === 'street') arriveStreet(null);
    else if (to === 'airport') core.arrivePlace('airport', 'uber');
    else core.goHomeOutside();
    core.endLookout();
  }

  function drawHomeScene() {
    drawHome(ctx, {
      ui: g.homeUi, player: g.player, look: core.myLook(), stock: g.stock, store: g.store,
      hunger: g.hunger, day: g.day, energy: g.energy, time: g.time, view: VIEW, t: g.clock,
      hands: hands(),
      kitchen: g.homeUi.mode === 'cook' ? kitchenFor(g.homeUi) : [],
      nounOf,
      shown: g.homeUi.step === 'pick' ? deskShown(g.homeUi) : [],
      chosen: new Set(g.homeUi.step === 'pick' ? hands()[g.homeUi.hand]?.ids ?? [] : []),
      home: g.home ?? 'caravan', season: seasonOn(g.day), shower: showerAt(g.day, g.time), cupboardSize: homeOf(g.home).cupboard,
      table: g.homeUi.mode === 'table' ? core.tableView(g.homeUi) : null, decor: core.decorView(), clothes: g.clothes.owned, fox: g.fox, room: roomWidth(g.home), camera: g.homeUi.camera ?? 0,
      actors: g.state === 'scene' ? core.drawActors : null,
    });
    if (g.state === 'scene') return;
    if (g.homeUi.mode === 'place') core.placePrompt();
    if (g.homeUi.mode !== 'walk') return;
    const table = homeOf(g.home).table;
    const spot = spotAt(g.player.x, table);
    const fun = core.funWords(), fox = core.foxWords();
    if (fox) paper(ctx, VIEW, VIEW.height - 108, `Press ${fox}`, { tone: 'peach', h: 34, size: 13 });
    paper(ctx, VIEW, VIEW.height - 62, spot?.id === 'door' && core.partyReady() ? 'Everybody is outside! Press Enter to start the party' : spot ? `${spot.label}${fun ? `  \u00B7  E to ${fun}` : ''}` : fun ? `Press Enter to ${fun}  \u00B7  D to decorate`
      : g.player.x > VIEW.width ? 'Lots of space to fill!  \u00B7  D to decorate  \u00B7  P for your phone'
      : `Walk to the bed, cupboard, cooker${table ? ', table' : ''}, desk or wardrobe  \u00B7  D to decorate  \u00B7  P for your phone`);
  }

  function drawParkScene() {
    const view = g.view;
    const mine = (g.home ?? 'caravan') === 'caravan';
    const air = { season: seasonOn(g.day), time: g.time, shower: showerAt(g.day, g.time), mine };
    drawPark(ctx, view, g.clock, air);
    if (mine) core.drawCarAtHome(PARK.caravanX - 250 - view.camera, PARK.groundY, 1);
    lightStreet(ctx, view, g.time, parkWindows(view, air));
    parkGlow(ctx, view, g.clock, air);
    // Everyone stands on their own layer, in front of the lit windows.
    drawLayer(ctx, view, g.time, (pen) => {
      drawParkPeople(pen, view, g.clock, air);
      drawWalker(pen, core.myLook(), g.player, g.stock, g.player.x - view.camera, PARK.groundY);
      drawStreetFront(pen, view, g.clock, air);
    });
    lightLamps(ctx, g.time, parkLamps(view), LAMP_HEAD);
    drawStreetHud(ctx, {
      stock: g.stock, purse: g.purse, reputation: g.reputation, hunger: g.hunger, day: g.day, energy: g.energy, time: g.time, view,
      prompt: parkPrompt(), letters: carriedLetters().length,
    });
  }

  Object.assign(core, { drawHomeScene, goToPark, fallAsleep, walk, startDay, swapIn });

  // The phone is drawn over wherever you took it out.
  function drawPhoneScene() {
    const back = g.phone.back;
    if (back === 'street') core.drawStreetScene();
    else if (back === 'garage') core.drawGarage();
    else if (PLACE_IDS.includes(back)) core.drawPlace();
    else if (back === 'park') drawParkScene();
    else if (['lobby', 'room', 'pool'].includes(back)) core.drawHotel(back);
    else drawHomeScene();
    drawPhone(ctx, {
      phone: g.phone, here: uberHere(), purse: g.purse, reputation: g.reputation, day: g.day,
      hunger: g.hunger, job: g.job ? `${getJob(g.job.id)?.name} · ${rankOf(g.job).name}${toNext(g.job) === null ? '' : ` (${toNext(g.job)} to go)`}${isBoss(g.job) ? ` · Training ${g.job.trainShifts ?? 0}/3${g.job.helpers ? ` · Helpers ${g.job.helpers}` : ''}` : ''}` : null, stock: g.stock,
      letters: carriedLetters(), view: VIEW, buses: bustum(), hotels: stayAwayView(), bank: loydsView(), home: g.home ?? 'caravan', euros: g.euros ?? 0, car: carView(), homeShop: g.phone.app === 'homeshop' ? core.homeShopView() : null, postcards: g.phone.app === 'postcards' ? core.postcardView() : null, spotting: g.phone.app === 'spotting' ? core.spottingView() : null, story: core.hasStory(), memories: g.phone.app === 'memories' ? core.memoryView() : null, recipes: g.phone.app === 'recipes' ? core.recipesView(g.phone.index) : null,
    });
  }

  return {
    update: { park: updatePark, home: updateHome, phone: updatePhone, taxi: updateTaxi },
    draw: {
      park: drawParkScene,
      home: drawHomeScene,
      taxi: () => {
        drawTaxiRide(ctx, { view: VIEW, s: g.taxi.t, t: g.clock, to: g.taxi.to, look: core.myLook(), spot: core.spot(), air: { season: seasonOn(g.day), time: g.time, shower: showerAt(g.day, g.time) } });
        core.drawLooking('Enter to get there sooner');
      },
      phone: drawPhoneScene,
    },
    click: {},
  };
}
