// Inside a Stay Away hotel (D130, D131, D154): the lobby, the tiny lift, your room and the pool. Book
// at the front desk or on your phone for one night or more; check in at the desk for your key; the
// lift takes you to your room, or to the pool with its diving board. In your room you sleep, cook from the fridge (full again every morning) or
// your own shopping, watch TV; in the suite, dine at the posh table, ring for room service, sit
// in the garden and pick a flower. On the last morning you check out with your Loyds card.
// Installed by game.js.

import { HOTELS, ROOMS, guestsAt, isBusy, guestsText, roomPrice, bookRoom, bookedHere, stayOver, checkOut, bill, cardWorks, walletFor, fromWallet, cardName, hotelMoney,
  MAX_NIGHTS, fridgeFor, POSH_TABLE_BONUS, ROOM_SERVICE, payCardOrPurse, TV_CALM_PER_SECOND, CHANNELS } from '../hotels.js';
import { canSleep, FULL_ENERGY, MIDNIGHT, clockText, TIRED_BELOW } from '../daytime.js';
import { DIVE, POOL_SHUTS, newDive, diveStep, poolOpen, divesLeft, countDive, winNight } from '../diving.js';
import { seasonOn, showerAt } from '../seasons.js';
import { OFF_THE_BUS, passAWhile, restOnBench, doneToday, markDone } from '../travel.js';
import { cook, eatSnack, kitchenChoices } from '../home.js';
import { productName } from '../catalogue.js';
import { beep } from '../audio.js';
import { RECIPES, SNACKS } from '../../../data/recipes.js';
import { FAMILIES } from '../../../data/products.js';
import { LOBBY, ROOM_LAYOUT, TABLE_SEAT } from '../../art/hotel.js';
import { drawLobby, drawLiftRide } from '../../art/lobby.js';
import { drawRoom, drawPlate, drawWaiter } from '../../art/hotelroom.js';
import { POOL, CARDS_AT, MARK_AT, drawPool, swimLook } from '../../art/pool.js';
import { drawDiveCard, drawDiveMark } from '../../ui/diving.js';
import { drawStreetHud } from '../../ui/card.js';
import { drawWalker, drawHotelNight, HOTEL_NIGHT, drawListMenu, drawCardTap } from '../../ui/travel.js';

const NEAR = 70;
const LIFT_SECS = 2.4;
const TAP_SECS = 2;
const SERVICE = { walk: 3.5, eat: 2.5 };
// The stops of the lift from the bottom up: the pool is on the roof in the town and in Paris.
const STOPS = { lobby: { id: 'G', word: 'LOBBY' }, one: { id: '1', word: 'FLOOR 1' }, room: { id: '2', word: 'FLOOR 2' }, pool: { id: 'P', word: 'POOL' } };
const stopsOf = (at) => (['high', 'france'].includes(at) ? ['lobby', 'one', 'room', 'pool'] : ['pool', 'lobby', 'one', 'room']);
const CLIMB_SECS = 1, WALK_SECS = 0.7;
const nounOf = (id) => FAMILIES.find((f) => f.id === id)?.noun ?? id;

export function installHotelScene(core) {
  const { g, ctx, input, VIEW, say, newPlayer, clamp, carriedLetters } = core;
  const hotel = () => HOTELS[g.hotel.at];
  const guests = () => guestsAt(g.hotel.at, g.day, g.time);
  const mine = () => bookedHere(g.booking, g.hotel.at, g.day);
  const due = () => g.booking?.hotel === g.hotel.at && stayOver(g.booking, g.day);
  const ding = () => beep({ freq: 1320, length: 0.25, type: 'sine', gain: 0.05 });
  const H = () => g.hotel;
  const liftStops = () => stopsOf(g.hotel.at).map((s) => STOPS[s]);
  const air = () => ({ season: seasonOn(g.day), time: g.time, shower: showerAt(g.day, g.time) });
  const nightsLeft = () => g.booking.day + g.booking.nights - g.day;

  // In through the hotel's door. `outside` is where you go back to: a place, or the High Street.
  function enterHotel(at, outside) {
    g.hotel = { at, outside, lift: null, night: null, desk: null, menu: null, tap: null, doing: null, plate: null, roomType: null, stops: null, dive: null };
    g.player = { ...newPlayer(), x: LOBBY.doorX + 70, facing: 1 };
    g.state = 'lobby';
    say(`Welcome to ${hotel().name}! ${isBusy(guests()) ? "It's busy today: look at the staff rushing about!" : "It's nice and quiet today."}`, 3);
  }

  // A stay that is over and not checked out goes on your card: walking out on the last
  // morning, or never coming back to the hotel.
  function settleStay() {
    const id = g.booking.hotel, out = checkOut(walletFor(g, id));
    Object.assign(g, { booking: out.booking, ...fromWallet(id, out) });
    if (out.due) say(`Your stay at ${HOTELS[id].name} is over: ${hotelMoney(id, out.due)} went on your ${cardName(id)} card 💳`, 3.5);
  }

  function leave() {
    if (due()) settleStay();
    const out = g.hotel.outside;
    g.hotel = null;
    if (out.state !== 'street') {
      g.player = { ...newPlayer(), x: out.x + OFF_THE_BUS, facing: 1 };
      g.state = out.state;
    } else if (g.street?.id === 'high') {
      g.player = { ...newPlayer(), x: g.street.fronts.find((f) => f.kind === 'hotel').doorX + OFF_THE_BUS, facing: 1 };
      g.state = 'street';
    } else {
      // A new day clears the street: build the High Street again outside the hotel.
      core.arriveOn('high', 'hotel');
    }
  }

  function lift(to) {
    const order = stopsOf(g.hotel.at);
    g.hotel.lift = { t: 0, to, from: order.indexOf(g.state), at: order.indexOf(to) };
    g.state = 'lift';
    beep({ freq: 880, length: 0.12, type: 'sine', gain: 0.04 });
  }

  // The front desk: check out on your last morning, check in for the key, or book a stay.
  function desk() {
    if (due()) {
      const amount = bill(g.booking);
      if (amount > 0) { H().tap = { t: 0, amount }; return; }
      say(`${g.booking.free ? 'Nothing to pay: you won it all by diving! 🌟' : 'All paid already.'} Thank you for staying at ${hotel().name}! 👋`, 3);
      g.booking = null;
    } else if (g.booking && !mine()) {
      say(`You already have a stay booked at ${HOTELS[g.booking.hotel].name}!`, 3);
    } else if (mine()) {
      if (!g.booking.key) say('Checked in! Here is your key 🔑. Take the lift to your room, or the pool!', 3);
      else say('You have your key 🔑. The lift is on the right!', 2.5);
      g.booking = { ...g.booking, key: true };
      ding();
    } else {
      H().desk = { index: 0, nights: 1 };
    }
  }

  // Check-out: your card comes out of your purse and taps the little machine. Beep!
  function updateTap(dt) {
    const tap = H().tap;
    const was = tap.t;
    tap.t += dt;
    if (was < TAP_SECS * 0.6 && tap.t >= TAP_SECS * 0.6) beep({ freq: 1760, length: 0.15, type: 'square', gain: 0.03 });
    if (tap.t < TAP_SECS) return;
    H().tap = null;
    const id = g.booking.hotel, out = checkOut(walletFor(g, id));
    Object.assign(g, { booking: out.booking, ...fromWallet(id, out) });
    say(`Beep! ✔ ${hotelMoney(id, tap.amount)} on your ${cardName(id)} card. Thank you for staying at ${hotel().name}! 👋`, 3.5);
  }

  function updateDesk() {
    const d = H().desk;
    if (input.tapped('Escape') || input.tapped('Backspace')) { H().desk = null; return; }
    if (input.tapped('ArrowUp')) d.index = (d.index + ROOMS.length - 1) % ROOMS.length;
    if (input.tapped('ArrowDown')) d.index = (d.index + 1) % ROOMS.length;
    if (input.tapped('ArrowLeft')) d.nights = Math.max(1, d.nights - 1);
    if (input.tapped('ArrowRight')) d.nights = Math.min(MAX_NIGHTS, d.nights + 1);
    if (!input.tapped('Enter') && !input.tapped('Space')) return;
    const at = g.hotel.at, wallet = walletFor(g, at), out = bookRoom(wallet, at, ROOMS[d.index].id, g.day, g.time, d.nights);
    if (out.why === 'money') { say(`Your ${cardName(at)} card isn't working, and that's ${hotelMoney(at, out.price)}. You have ${hotelMoney(at, wallet.purse)}.`, 3.5); return; }
    Object.assign(g, fromWallet(at, out));
    g.booking = { ...out.booking, key: true };
    H().desk = null;
    ding();
    const nights = d.nights === 1 ? 'tonight' : `for ${d.nights} nights`;
    say(`Booked ${nights}! ${out.onCard ? `You pay with your ${cardName(at)} card when you check out.` : 'Paid.'} Here is your key 🔑`, 4);
  }

  function liftDoor() {
    if (!mine() && !due()) say('You need a room first! Book one at the front desk, or on Stay Away on your phone.', 3.5);
    else if (due()) say('Your stay is over. Check out at the front desk with your card 💳', 3);
    else if (!g.booking.key) say('Check in at the front desk first to get your key 🔑', 3);
    else H().stops = { index: 0 };
  }
  // The lift asks where to: everywhere it goes, except where you are.
  const stopRows = () => [
    { to: 'room', icon: '🛏️', name: 'Your room', note: `Your ${ROOMS.find((r) => r.id === g.booking.room).short}` },
    { to: 'pool', icon: '🏊', name: 'The pool', note: poolOpen(g.time) ? `Diving board! Open until ${clockText(POOL_SHUTS)}, and free for you` : `Shut for the night. It opens again in the morning` },
    { to: 'lobby', icon: '🛎️', name: 'The lobby', note: 'The front desk and the way out' },
  ].filter((r) => r.to !== g.state);
  function updateStops() {
    const m = H().stops, rows = stopRows();
    if (input.tapped('Escape') || input.tapped('Backspace')) { H().stops = null; return; }
    if (input.tapped('ArrowUp')) m.index = (m.index + rows.length - 1) % rows.length;
    if (input.tapped('ArrowDown')) m.index = (m.index + 1) % rows.length;
    if (!input.tapped('Enter') && !input.tapped('Space')) return;
    const { to } = rows[m.index];
    if (to === 'pool' && !poolOpen(g.time)) { say(`The pool shuts at ${clockText(POOL_SHUTS)}. Come back in the morning! 🏊`, 3); return; }
    H().stops = null;
    lift(to);
  }

  // What is where: walk up to it and press Enter.
  const LOBBY_SPOTS = [
    { x: LOBBY.doorX, act: leave, prompt: () => (due() ? 'The way out: your stay goes on your card as you leave' : 'The way out: press Enter to go back outside') },
    { x: LOBBY.deskX - 60, act: desk, prompt: () => (due() ? 'Front desk: press Enter to check out with your card 💳'
      : mine() ? 'Front desk: press Enter to check in' : 'Front desk: press Enter to book a room') },
    { x: LOBBY.liftX, act: liftDoor, prompt: () => 'The lift: press Enter for your room or the pool' },
  ];
  function roomSpots() {
    const L = ROOM_LAYOUT[H().roomType], down = { x: L.doorX, act: () => { if (mine()) H().stops = { index: 0 }; else lift('lobby'); }, prompt: () => 'The door: press Enter for the lift' };
    if (!mine()) return [{ ...down, prompt: () => 'Your stay is over: take the lift down and check out at the desk' }];
    const plate = H().plate;
    return [
      down,
      { x: L.bedX, act: goToBed, prompt: () => 'Your bed: press Enter to sleep' },
      { x: L.kitchenX, act: openKitchen, prompt: () => (plate ? 'Take your plate to the posh table to eat it' : 'Your kitchen: press Enter to eat or cook something') },
      ...(L.sofaX ? [{ x: L.sofaX + 40, act: () => sit('tv'), prompt: () => 'The sofa: press Enter to watch TV' }] : []),
      ...(L.tableX ? [{ x: L.tableX + TABLE_SEAT, act: dine, key: roomService,
        prompt: () => (plate ? `Posh table: press Enter to sit and eat ${plate.name}` : `Posh table: R for room service (${hotelMoney(g.hotel.at, ROOM_SERVICE.price)}), or bring food from the kitchen`) }] : []),
      ...(L.benchX ? [{ x: L.benchX, act: () => sit('rest'), prompt: () => `Garden bench: press Enter to sit ${sunny() ? 'in the sunshine' : 'under the stars'}` }] : []),
      ...(L.flowersX ? [{ x: L.flowersX, act: pickFlower, prompt: () => (g.booking.flowerDay === g.day ? 'You picked a flower today. More tomorrow!' : 'Flowers: press Enter to pick one for your room') }] : []),
    ];
  }
  const sunny = () => g.time < 19 * 60;
  const spotAt = (spots) => spots.find((s) => Math.abs(g.player.x - s.x) < NEAR) ?? null;

  function goToBed() {
    if (!canSleep(g.time, g.energy)) { say(`It's ${clockText(g.time)}, too early for bed! Bed is from 7:00 pm, or when you're sleepy.`, 3); return; }
    H().night = 0;
  }

  // The kitchen: the fridge (food from here, full again every morning) and your own shopping.
  function kitchenRows() {
    const ate = doneToday(g.booking.ate, g.day);
    const fridge = fridgeFor(g.hotel.at, H().roomType).filter((f) => !ate.includes(f.id))
      .map((f) => ({ kind: 'fridge', food: f, name: f.name, note: 'From the fridge', icon: '🧊' }));
    const mine = kitchenChoices('', { stock: g.stock, store: [] }, { recipes: RECIPES, snacks: SNACKS, nameOf: productName, nounOf })
      .filter((c) => c.can).map((c) => ({ kind: c.kind, pick: c, name: c.name, note: c.kind === 'meal' ? 'Cook from your shopping' : 'From your shopping', icon: '🛍️' }));
    return [...fridge, ...mine];
  }
  function openKitchen() {
    if (H().plate) { say('Take your plate to the posh table first!', 2.5); return; }
    if (!kitchenRows().length) { say("The fridge is empty for today, and you've no shopping to cook. It fills up again in the morning!", 3.5); return; }
    H().menu = { index: 0 };
  }
  function updateKitchen() {
    const m = H().menu, rows = kitchenRows();
    if (input.tapped('Escape') || input.tapped('Backspace') || !rows.length) { H().menu = null; return; }
    if (input.tapped('ArrowUp')) m.index = (m.index + rows.length - 1) % rows.length;
    if (input.tapped('ArrowDown')) m.index = (m.index + 1) % rows.length;
    if (!input.tapped('Enter') && !input.tapped('Space')) return;
    const row = rows[Math.min(m.index, rows.length - 1)];
    let fill;
    if (row.kind === 'fridge') {
      g.booking = { ...g.booking, ate: markDone(g.booking.ate, g.day, row.food.id) };
      fill = row.food.fill;
    } else {
      const have = { stock: g.stock, store: [], hunger: 0 };
      const out = row.kind === 'snack' ? eatSnack(row.pick.snack, have) : cook(row.pick.recipe, have);
      g.stock = out.stock;
      fill = out.hunger;
    }
    H().menu = null;
    beep({ freq: 880, length: 0.12, type: 'sine', gain: 0.04 });
    // In the suite you carry it to the posh table; anywhere else you eat it there and then.
    if (H().roomType === 'suite') { H().plate = { name: row.name, fill }; say(`Mmm, ${row.name}! Take it to the posh table 🍽️`, 3); return; }
    g.hunger = Math.min(100, g.hunger + fill);
    say(`Yum! ${row.name}.`, 2.5);
  }

  // Sitting down: on the sofa watching TV (it calms you down: the Awake bar goes down), on the
  // garden bench in the sunshine (it goes up a little), or at the posh table to eat.
  function sit(what) { H().doing = { what, t: 0, channel: 0 }; }
  function dine() {
    if (!H().plate) { say(`Cook something in the kitchen and bring it here, or press R for room service (${hotelMoney(g.hotel.at, ROOM_SERVICE.price)})`, 3.5); return; }
    sit('dine');
  }
  function roomService() {
    if (H().plate) { say('Eat your plate first!', 2); return; }
    const at = g.hotel.at, wallet = walletFor(g, at), out = payCardOrPurse(wallet, ROOM_SERVICE.price);
    if (!out) { say(`Room service is ${hotelMoney(at, ROOM_SERVICE.price)}. Your ${cardName(at)} card isn't working and you have ${hotelMoney(at, wallet.purse)}.`, 3.5); return; }
    Object.assign(g, fromWallet(at, out));
    ding();
    say(`🛎️ Room service is on its way! ${out.onCard ? `(on your ${cardName(at)} card)` : ''}`, 3);
    sit('service');
  }
  function pickFlower() {
    if (g.booking.flowerDay === g.day) { say('You picked a flower today. More tomorrow!', 2.5); return; }
    g.booking = { ...g.booking, flowers: (g.booking.flowers ?? 0) + 1, flowerDay: g.day };
    say('🌷 A flower for the vase in your room!', 2.5);
  }

  function updateDoing(dt) {
    const d = H().doing;
    d.t += dt;
    g.player.breath += dt * 2.1;
    if (d.what === 'tv') {
      if (input.tapped('ArrowLeft')) d.channel = (d.channel + CHANNELS.length - 1) % CHANNELS.length;
      if (input.tapped('ArrowRight')) d.channel = (d.channel + 1) % CHANNELS.length;
      const before = g.energy;
      g.energy = Math.max(0, g.energy - TV_CALM_PER_SECOND * dt);
      if (before >= TIRED_BELOW && g.energy < TIRED_BELOW) say('You feel nice and sleepy. Time for bed! 😴', 3);
      if (input.tapped('Escape') || input.tapped('Enter')) H().doing = null;
      return;
    }
    if (d.what !== 'service' && input.tapped('Escape')) { H().doing = null; return; }
    if (d.what === 'rest' && d.t >= 3) {
      Object.assign(g, restOnBench(g));
      H().doing = null;
      say(sunny() ? '☀️ Lovely sunshine. You feel a bit more awake.' : '✨ What a lot of stars! You feel a bit more awake.', 2.5);
    } else if (d.what === 'dine' && d.t >= 3) {
      g.hunger = Math.min(100, g.hunger + H().plate.fill + POSH_TABLE_BONUS);
      say(`🍽️ What a posh dinner! ${H().plate.name}, eaten properly at the table: it fills you up more.`, 3.5);
      Object.assign(H(), { plate: null, doing: null });
    } else if (d.what === 'service' && d.t >= SERVICE.walk + SERVICE.eat) {
      g.hunger = Math.min(100, g.hunger + ROOM_SERVICE.fill);
      H().doing = null;
      say('🛎️ A posh meal from room service! Your tummy is full.', 3);
    }
  }

  function updateNight(dt) {
    H().night += dt;
    if (H().night < HOTEL_NIGHT.morning && !(H().night > 1 && input.tapped('Enter'))) return;
    const name = hotel().name;
    const van = core.startDay(FULL_ENERGY).length ? ' The van has left your new things at home 🚚' : '';
    const sold = g.bakeSales ? ` The bakery sold ${g.bakeSales.count} of your bakes: £${g.bakeSales.money.toFixed(2)} 🧁` : '';
    H().night = null;
    if (due()) say(`Good morning at ${name}! ☀️ Your stay is over: check out at the front desk with your card.${van}${sold}`, 4);
    else say(`Good morning at ${name}! ☀️ The fridge is full again. ${nightsLeft()} more night${nightsLeft() === 1 ? '' : 's'} here.${van}${sold}`, 4);
  }

  function updateLobby(dt) {
    // Still up at midnight: to bed if you have a room here, or asleep where you stand.
    if (g.time >= MIDNIGHT) {
      if (mine()) { Object.assign(H(), { roomType: g.booking.room, night: 0, desk: null }); g.state = 'room'; g.player.x = ROOM_LAYOUT[g.booking.room].bedX; } else core.fallAsleep();
      return;
    }
    if (H().tap) { updateTap(dt); return; }
    if (H().desk) { updateDesk(); return; }
    if (H().stops) { updateStops(); return; }
    core.walk(dt, 40, LOBBY.width - 40);
    if (input.tapped('Enter')) spotAt(LOBBY_SPOTS)?.act?.();
  }

  function updateLift(dt) {
    const l = H().lift;
    l.t += dt;
    if (l.t < LIFT_SECS) return;
    ding();
    H().lift = null;
    if (l.to === 'pool') {
      g.player = { ...newPlayer(), x: POOL.liftX + 70, facing: 1 };
      g.state = 'pool';
      say('The pool! 🏊 Climb up to the diving board if you dare.', 3);
    } else if (l.to === 'room') {
      H().roomType = g.booking.room;
      g.player = { ...newPlayer(), x: ROOM_LAYOUT[H().roomType].doorX + 70, facing: 1 };
      g.state = 'room';
      say(`Your ${ROOMS.find((r) => r.id === H().roomType).short}! 🛏️`, 2.5);
    } else {
      g.player = { ...newPlayer(), x: LOBBY.liftX - 80, facing: -1 };
      g.state = 'lobby';
    }
  }

  function updateRoom(dt) {
    if (H().night !== null) { updateNight(dt); return; }
    if (g.time >= MIDNIGHT && mine()) { Object.assign(H(), { night: 0, doing: null, menu: null }); return; }
    if (H().doing) { updateDoing(dt); return; }
    if (H().menu) { updateKitchen(); return; }
    if (H().stops) { updateStops(); return; }
    core.walk(dt, 40, ROOM_LAYOUT[H().roomType].width - 40);
    const spot = spotAt(roomSpots());
    if (input.tapped('Enter')) spot?.act?.();
    if (input.tapped('KeyR')) spot?.key?.();
  }

  // ---- The pool (D154)
  const dives = () => divesLeft(g.booking, g.day);
  function startDive() {
    if (!dives()) { say("That's all three dives for today. Your legs are wobbly! More tomorrow 🏊", 3); return; }
    // Counted on the way up, so a refresh half way through does not give it back.
    g.booking = countDive(g.booking, g.day);
    H().dive = { stage: 'climb', t: 0, curl: 0 };
  }
  const POOL_SPOTS = [
    { x: POOL.liftX, act: () => { if (mine()) H().stops = { index: 0 }; else lift('lobby'); }, prompt: () => 'The lift: press Enter to go to your room or the lobby' },
    { x: POOL.ladderX - 22, act: startDive, prompt: () => (dives() ? `Diving board: press Enter to climb up (${dives()} dive${dives() === 1 ? '' : 's'} left today)` : 'No more dives today. Three more tomorrow!') },
  ];
  const spring = (freq, length = 0.1, type = 'sine') => beep({ freq, length, type, gain: 0.05 });
  // Into the water: the time it takes, the tummy, and the free night if it was a perfect 10.
  function land(d) {
    const after = passAWhile(g, { minutes: DIVE.minutes, energy: 0 });
    Object.assign(g, after, { hunger: Math.max(0, after.hunger - DIVE.hunger) });
    spring(d.entry === 'neat' ? 420 : 160, d.entry === 'neat' ? 0.15 : 0.4, 'triangle');
    if (d.mark < 10) return { won: false };
    const at = g.hotel.at, already = g.booking.freeDay === g.day, out = winNight({ booking: g.booking, purse: walletFor(g, at).purse }, g.day);
    g.booking = out.booking;
    Object.assign(g, fromWallet(at, { purse: out.purse }));
    return { won: out.won, already, back: out.back ? hotelMoney(at, out.back) : null };
  }
  function updateDive(dt) {
    const was = H().dive;
    if (was.stage === 'climb' || was.stage === 'walk') {
      const long = was.stage === 'climb' ? CLIMB_SECS : WALK_SECS, t = was.t + dt / long;
      H().dive = t < 1 ? { ...was, t } : was.stage === 'climb' ? { ...was, stage: 'walk', t: 0 } : { ...newDive(), curl: 0 };
      return;
    }
    if (was.stage === 'splash') {
      const d = H().dive = { ...was, t: was.t + dt }, passed = (at) => was.t < at && d.t >= at;
      CARDS_AT.forEach((at, i) => { if (passed(at)) spring(560 + d.marks[i] * 60); });
      if (passed(MARK_AT)) { if (d.mark === 10) [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => spring(f, 0.22), i * 110)); else spring(d.mark > 6 ? 990 : 520, 0.2); }
      if (d.t < MARK_AT + 0.4 || !(input.tapped('Enter') || input.tapped('Space'))) return;
      H().dive = null;
      g.player = { ...newPlayer(), x: POOL.ladderX - 90, facing: -1 };
      if (d.mark === 10 && d.prize.won) say(d.prize.back ? `🌟 A perfect 10! Tonight is free: ${d.prize.back} back for you!` : '🌟 A perfect 10! Tonight is free: it is off your bill!', 4);
      else say(dives() ? `${d.mark} out of 10! ${dives()} more dive${dives() === 1 ? '' : 's'} today.` : `${d.mark} out of 10! That was your last dive today.`, 3);
      return;
    }
    const key = input.tapped('Space'), next = diveStep(was, dt, key, input.down('Space'));
    if (key && was.stage === 'bounce' && was.pressed === null) spring(300 + 500 * next.pressed, 0.12);
    if (next.stage === 'air' && was.stage === 'bounce') spring(700, 0.25);
    const curl = was.curl + ((next.tucked ? 1 : 0) - was.curl) * Math.min(1, dt * 13);
    H().dive = { ...next, curl, ...(next.stage === 'splash' && { prize: land(next) }) };
  }
  function updatePool(dt) {
    if (H().dive) { updateDive(dt); return; }
    if (!poolOpen(g.time)) { H().stops = null; lift('lobby'); say('The pool is shutting for the night 🌙 Back down to the lobby!', 3); return; }
    if (H().stops) { updateStops(); return; }
    core.walk(dt, 40, POOL.tip - 60);
    if (input.tapped('Enter')) spotAt(POOL_SPOTS)?.act();
  }
  function drawPoolScene() {
    const { dive } = H(), look = swimLook(core.myLook());
    drawPool(ctx, VIEW, { at: g.hotel.at, name: hotel().name, ...air(), t: g.clock, guests: guests(), dive, you: { ...g.player, look } });
    hud(dive || H().stops ? null : spotAt(POOL_SPOTS)?.prompt() ?? null);
    if (dive) { drawDiveCard(ctx, VIEW, dive); drawDiveMark(ctx, VIEW, dive, dive.prize ?? {}); }
    drawStops();
  }
  function drawStops() {
    if (!H().stops) return;
    drawListMenu(ctx, VIEW, { title: '🛗 Where to?', subtitle: 'The lift goes to', index: H().stops.index, rows: stopRows(), keys: '↑ ↓ to choose  ·  Enter to go  ·  Esc back' });
  }

  function hud(prompt) {
    drawStreetHud(ctx, {
      stock: g.stock, purse: g.purse, reputation: g.reputation, hunger: g.hunger, day: g.day, energy: g.energy, time: g.time, view: VIEW, prompt, letters: carriedLetters().length,
      euros: HOTELS[g.hotel?.at]?.abroad || g.euros > 0 ? g.euros ?? 0 : null,
    });
  }

  function drawLobbyScene() {
    const n = guests();
    const nearLift = Math.abs(g.player.x - LOBBY.liftX) < 160 && mine() && g.booking.key;
    drawLobby(ctx, VIEW, { at: g.hotel.at, stops: liftStops(), ...air(), t: g.clock, name: hotel().name, guests: n, busy: isBusy(n), liftOpen: nearLift ? 1 : 0 });
    drawWalker(ctx, core.myLook(), g.player, g.stock, g.player.x, LOBBY.groundY);
    const busy = H().desk || H().tap || H().stops;

    hud(busy ? null : spotAt(LOBBY_SPOTS)?.prompt() ?? null);
    if (H().tap) drawCardTap(ctx, VIEW, { f: H().tap.t / TAP_SECS, amount: hotelMoney(g.hotel.at, H().tap.amount), name: hotel().name });
    if (H().desk) {
      const d = H().desk, busyNow = isBusy(n), at = g.hotel.at, wallet = walletFor(g, at), card = cardWorks(wallet.card, wallet.limit);
      const cash = (v) => hotelMoney(at, v);
      drawListMenu(ctx, VIEW, {
        title: `🛎️ ${hotel().name}: book a stay`,
        subtitle: `${busyNow ? 'Busy' : 'Quiet'}, ${guestsText(n)}${busyNow ? ` (${cash(1)} extra a night)` : ''}`,
        warn: busyNow,
        note: card ? `You pay with your ${cardName(at)} card when you check out 💳`
          : `Your ${cardName(at)} card has stopped: you pay now from your ${at && HOTELS[at].abroad ? 'E-purse' : 'purse'} (${cash(wallet.purse)})`,
        nights: { nights: d.nights, max: MAX_NIGHTS },
        index: d.index,
        rows: ROOMS.map((r, i) => {
          const price = roomPrice(g.hotel.at, r.id, busyNow);
          return { icon: ['🛏️', '📺', '👑'][i], name: r.name, note: `${r.has} · ${cash(price)} a night`, right: cash(price * d.nights) };
        }),
        keys: '← → how many nights  ·  ↑ ↓ room  ·  Enter to book  ·  Esc back',
      });
    }
    drawStops();
  }

  const DOING_WORDS = {
    tv: (d) => `Watching ${CHANNELS[d.channel]} 📺  ← → change channel · Esc to get up`,
    rest: () => `Sitting ${sunny() ? 'in the sunshine' : 'under the stars'}... (Esc to get up)`,
    dine: () => 'Eating at the posh table... (Esc to stop)',
    service: (d) => (d.t < SERVICE.walk ? 'Room service is coming... 🛎️' : 'Eating a posh meal...'),
  };

  function drawRoomScene() {
    const type = H().roomType, L = ROOM_LAYOUT[type], d = H().doing;
    const camera = clamp(g.player.x - VIEW.width / 2, 0, L.width - VIEW.width);
    const look = core.myLook(), seat = { tv: L.sofaX - 6, rest: L.benchX, dine: L.tableX + TABLE_SEAT, service: L.tableX + TABLE_SEAT };
    drawRoom(ctx, VIEW, { at: g.hotel.at, room: type, t: g.clock, camera, ...air(),
      channel: d?.what === 'tv' ? d.channel : null, flowers: g.booking?.flowers ?? 0, asleep: H().night !== null ? look : null,
      sat: d ? { what: d.what === 'service' ? 'dine' : d.what, x: seat[d.what], look, breath: g.player.breath } : null });
    ctx.save(); ctx.translate(-camera, 0);
    if (d?.what === 'dine' || d?.what === 'service') {
      if (d.what === 'dine' || d.t >= SERVICE.walk) drawPlate(ctx, L.tableX + 44, g.clock);
      if (d.what === 'service' && d.t < SERVICE.walk) drawWaiter(ctx, L.doorX + (L.tableX - 60 - L.doorX) * (d.t / SERVICE.walk), g.clock, 1);
    } else if (!d && H().night === null) {
      drawWalker(ctx, look, g.player, g.stock, g.player.x, LOBBY.groundY);
      if (H().plate) drawPlate(ctx, g.player.x + g.player.facing * 34, g.clock);
    }
    ctx.restore();
    hud(H().night !== null || H().menu || H().stops ? null : d ? DOING_WORDS[d.what](d) : spotAt(roomSpots())?.prompt() ?? null);
    if (H().menu) {
      drawListMenu(ctx, VIEW, {
        title: '🍳 Your kitchen', subtitle: 'The fridge fills up again every morning', index: H().menu.index,
        rows: kitchenRows(), keys: '↑ ↓ to choose  ·  Enter to eat  ·  Esc back',
      });
    }
    drawStops();
    if (H().night !== null) drawHotelNight(ctx, VIEW, H().night, hotel().name);
  }

  // The phone works in the lobby, your room and by the pool, but not in the middle of something: at the
  // desk, the kitchen, sitting down, or asleep.
  const phoneFree = () => !H().desk && !H().tap && !H().menu && !H().stops && !H().dive && !H().doing && H().night == null;
  const drawHotel = (where) => ({ lobby: drawLobbyScene, room: drawRoomScene, pool: drawPoolScene })[where]();

  Object.assign(core, { enterHotel, settleStay, phoneFree, drawHotel });

  return {
    update: { lobby: updateLobby, lift: updateLift, room: updateRoom, pool: updatePool },
    draw: {
      lobby: drawLobbyScene,
      lift: () => { const l = H().lift; drawLiftRide(ctx, VIEW, { at: g.hotel.at, f: l.t / LIFT_SECS, from: l.from, to: l.at, stops: liftStops(), look: core.myLook(), t: g.clock }); },
      room: drawRoomScene,
      pool: drawPoolScene,
    },
    click: {},
  };
}
