// Inside a Stay Away hotel (D130): the lobby, the tiny lift and your room. You book at the
// front desk, or check in there if you booked on your phone, and get your key; the lift takes
// you up; you sleep in your room and wake there the next morning. Installed by game.js.

import { HOTELS, ROOMS, guestsAt, isBusy, guestsText, roomPrice, bookRoom, bookedHere } from '../hotels.js';
import { canSleep, FULL_ENERGY, MIDNIGHT, clockText } from '../daytime.js';
import { OFF_THE_BUS } from '../travel.js';
import { money } from '../catalogue.js';
import { beep } from '../audio.js';
import { LOBBY, ROOM_LAYOUT, drawLobby, drawLiftRide, drawRoom } from '../../art/hotel.js';
import { drawStreetHud } from '../../ui/screens.js';
import { tummy } from '../../ui/home.js';
import { drawWalker, drawHotelNight, HOTEL_NIGHT, drawRoomMenu } from '../../ui/travel.js';

const NEAR = 70;
const LIFT_SECS = 2.4;

export function installHotelScene(core) {
  const { g, ctx, input, VIEW, say, newPlayer, clamp, carriedLetters } = core;
  const hotel = () => HOTELS[g.hotel.at];
  const guests = () => guestsAt(g.hotel.at, g.day, g.time);
  const mine = () => bookedHere(g.booking, g.hotel.at, g.day);
  const ding = () => beep({ freq: 1320, length: 0.25, type: 'sine', gain: 0.05 });

  // In through the hotel's door. `outside` is where you go back to: a place, or the High Street.
  function enterHotel(at, outside) {
    g.hotel = { at, outside, lift: null, night: null, desk: null, roomType: null };
    g.player = { ...newPlayer(), x: LOBBY.doorX + 70, facing: 1 };
    g.state = 'lobby';
    say(`Welcome to ${hotel().name}! ${isBusy(guests()) ? "It's busy today: look at the staff rushing about!" : "It's nice and quiet today."}`, 3);
  }

  function leave() {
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

  function lift(up) {
    g.hotel.lift = { t: 0, up };
    g.state = 'lift';
    beep({ freq: 880, length: 0.12, type: 'sine', gain: 0.04 });
  }

  // The front desk: check in with the room you booked on your phone, or book one here.
  function desk() {
    if (g.booking?.day === g.day && !mine()) {
      say(`You already have a room tonight at ${HOTELS[g.booking.hotel].name}!`, 3);
    } else if (mine()) {
      if (!g.booking.key) say('Checked in! Here is your key 🔑. Take the lift up to your room.', 3);
      else say('You have your key 🔑. The lift is on the right!', 2.5);
      g.booking = { ...g.booking, key: true };
      ding();
    } else {
      g.hotel.desk = { index: 0 };
    }
  }

  function updateDesk() {
    const d = g.hotel.desk;
    if (input.tapped('Escape') || input.tapped('Backspace')) { g.hotel.desk = null; return; }
    if (input.tapped('ArrowUp')) d.index = (d.index + ROOMS.length - 1) % ROOMS.length;
    if (input.tapped('ArrowDown')) d.index = (d.index + 1) % ROOMS.length;
    if (!input.tapped('Enter') && !input.tapped('Space')) return;
    const out = bookRoom(g, g.hotel.at, ROOMS[d.index].id, g.day, g.time);
    if (out.why === 'money') { say(`That room is ${money(out.price)}. You have ${money(g.purse)}.`, 3); return; }
    g.purse = out.purse;
    g.booking = { ...out.booking, key: true };
    g.hotel.desk = null;
    ding();
    say(`Booked! Here is your key 🔑. Take the lift up to your ${ROOMS[d.index].short}.`, 3.5);
  }

  function liftDoor() {
    if (!mine()) say('You need a room first! Book one at the front desk, or on Stay Away on your phone.', 3.5);
    else if (!g.booking.key) say('Check in at the front desk first to get your key 🔑', 3);
    else lift(true);
  }

  // What is where: walk up to it and press Enter.
  const LOBBY_SPOTS = [
    { x: LOBBY.doorX, act: leave, prompt: () => 'The way out: press Enter to go back outside' },
    { x: LOBBY.deskX - 60, act: desk, prompt: () => (mine() ? 'Front desk: press Enter to check in' : 'Front desk: press Enter to book a room') },
    { x: LOBBY.liftX, act: liftDoor, prompt: () => 'The lift: press Enter to go up to your room' },
  ];
  function roomSpots() {
    const L = ROOM_LAYOUT[g.hotel.roomType];
    return [
      { x: L.doorX, act: () => lift(false), prompt: () => 'The door: press Enter to take the lift back down' },
      { x: L.bedX, act: goToBed, prompt: () => 'Your bed: press Enter to sleep' },
      { x: L.kitchenX, prompt: () => 'Your little kitchen: cooking here is coming next!' },
      ...(L.tvX ? [{ x: L.tvX, prompt: () => 'Your TV: watching it is coming next!' }] : []),
      ...(L.tableX ? [{ x: L.tableX, prompt: () => 'The posh dinner table, under a sparkling chandelier ✨' }] : []),
      ...(L.gardenX ? [{ x: L.gardenX, prompt: () => 'Your very own garden 🌸' }] : []),
    ];
  }
  const spotAt = (spots) => spots.find((s) => Math.abs(g.player.x - s.x) < NEAR) ?? null;

  function goToBed() {
    if (!canSleep(g.time, g.energy)) { say(`It's ${clockText(g.time)}, too early for bed! Bed is from 7:00 pm.`, 3); return; }
    g.hotel.night = 0;
  }

  function updateNight(dt) {
    g.hotel.night += dt;
    if (g.hotel.night < HOTEL_NIGHT.morning && !(g.hotel.night > 1 && input.tapped('Enter'))) return;
    const name = hotel().name;
    core.startDay(FULL_ENERGY);
    g.booking = null;
    g.hotel.night = null;
    say(`Good morning at ${name}! ☀️ Time to check out.`, 3);
  }

  function updateLobby(dt) {
    // Still up at midnight: to bed if you have a room here, or asleep where you stand.
    if (g.time >= MIDNIGHT) {
      if (mine()) { Object.assign(g.hotel, { roomType: g.booking.room, night: 0 }); g.state = 'room'; g.player.x = ROOM_LAYOUT[g.booking.room].bedX; } else core.fallAsleep();
      return;
    }
    if (g.hotel.desk) { updateDesk(); return; }
    core.walk(dt, 40, LOBBY.width - 40);
    if (input.tapped('Enter')) spotAt(LOBBY_SPOTS)?.act?.();
  }

  function updateLift(dt) {
    const l = g.hotel.lift;
    l.t += dt;
    if (l.t < LIFT_SECS) return;
    ding();
    g.hotel.lift = null;
    if (l.up) {
      g.hotel.roomType = g.booking.room;
      g.player = { ...newPlayer(), x: ROOM_LAYOUT[g.booking.room].doorX + 70, facing: 1 };
      g.state = 'room';
      say(`Your ${ROOMS.find((r) => r.id === g.hotel.roomType).short}! 🛏️`, 2.5);
    } else {
      g.player = { ...newPlayer(), x: LOBBY.liftX - 80, facing: -1 };
      g.state = 'lobby';
    }
  }

  function updateRoom(dt) {
    if (g.hotel.night !== null) { updateNight(dt); return; }
    if (g.time >= MIDNIGHT) { g.hotel.night = 0; return; }
    // After the night the room is no longer yours: only the way out works.
    const L = ROOM_LAYOUT[g.hotel.roomType];
    core.walk(dt, 40, L.width - 40);
    if (input.tapped('Enter')) spotAt(g.booking ? roomSpots() : [{ x: L.doorX, act: () => lift(false) }])?.act?.();
  }

  function hud(prompt) {
    drawStreetHud(ctx, {
      stock: g.stock, purse: g.purse, reputation: g.reputation, view: VIEW, prompt, letters: carriedLetters().length,
    });
    tummy(ctx, 16, carriedLetters().length ? 162 : 128, g.hunger, g.day, g.energy, g.time);
  }

  function drawLobbyScene() {
    const n = guests();
    const nearLift = Math.abs(g.player.x - LOBBY.liftX) < 160 && mine() && g.booking.key;
    drawLobby(ctx, VIEW, { t: g.clock, name: hotel().name, guests: n, busy: isBusy(n), liftOpen: nearLift ? 1 : 0 });
    drawWalker(ctx, g.character.look, g.player, g.stock, g.player.x, LOBBY.groundY);
    hud(g.hotel.desk ? null : spotAt(LOBBY_SPOTS)?.prompt() ?? null);
    if (g.hotel.desk) {
      const busy = isBusy(n);
      drawRoomMenu(ctx, VIEW, {
        title: `${hotel().name}: a room for tonight`,
        busy, guests: guestsText(n), index: g.hotel.desk.index, purse: g.purse,
        rooms: ROOMS.map((r) => ({ ...r, price: roomPrice(g.hotel.at, r.id, busy) })),
      });
    }
  }

  function drawRoomScene() {
    const type = g.hotel.roomType;
    const L = ROOM_LAYOUT[type];
    const camera = clamp(g.player.x - VIEW.width / 2, 0, L.width - VIEW.width);
    drawRoom(ctx, VIEW, { room: type, t: g.clock, camera, dark: g.time >= 19 * 60 ? 1 : 0 });
    if (g.hotel.night === null) drawWalker(ctx, g.character.look, g.player, g.stock, g.player.x - camera, LOBBY.groundY);
    hud(g.hotel.night !== null ? null
      : spotAt(g.booking ? roomSpots() : [{ x: L.doorX, prompt: () => 'The door: press Enter to take the lift down and check out' }])?.prompt() ?? null);
    if (g.hotel.night !== null) drawHotelNight(ctx, VIEW, g.hotel.night, hotel().name);
  }

  Object.assign(core, { enterHotel });

  return {
    update: { lobby: updateLobby, lift: updateLift, room: updateRoom },
    draw: {
      lobby: drawLobbyScene,
      lift: () => drawLiftRide(ctx, VIEW, { f: g.hotel.lift.t / LIFT_SECS, up: g.hotel.lift.up, look: g.character.look, t: g.clock }),
      room: drawRoomScene,
    },
    click: {},
  };
}
