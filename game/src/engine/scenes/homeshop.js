// The Big Home Shop on the High Street and its phone app, and decorating your home with what you
// bought (D146). Installed by game.js; the street, the phone and home reach it through core.
// The rules are in engine/decor.js.

import { FURNITURE, furnitureOf } from '../../../data/furniture.js';
import { TREASURES } from '../../../data/surprises.js';
import { POSTCARDS, COUNTRIES } from '../../../data/postcards.js';
import { collection, isGold } from '../postcards.js';
import { buyFurniture, deliver, statusOf, startSpot, keepInRoom, putOut, putAway, thingsOut, thingOf, funNear, cosyStars, toNextStar, restFactor } from '../decor.js';
import { homeOf, tireMinutes } from '../homes.js';
import { money } from '../catalogue.js';
import { beep, takeBeep, tillDone } from '../audio.js';
import { seasonOn } from '../seasons.js';
import { drawHomeShop, HOME_SHOP, SHOP_SPOTS } from '../../art/homeshop.js';
import { drawCharacter } from '../../art/character.js';
import { drawGroundShadow } from '../../art/effects.js';
import { lampsLit } from '../../art/scenery.js';
import { drawWalker } from '../../ui/travel.js';
import { drawStreetHud, paper } from '../../ui/card.js';
import { DECOR_COLS } from '../../ui/decor.js';

const REACH = 112;
// A gentle tune of our own for the music player: steps up from middle C, and rests.
const TUNE = [0, 4, 7, 4, 9, 7, 4, null, 2, 5, 9, 5, 7, 4, 0, null, 0, 4, 7, 12, 9, 7, 4, null, 5, 4, 2, 7, 0, null, null, null];
const BEAT = 0.34;
// A thing's name in the middle of a sentence: "the beanbag", but still "the TV".
const called = (item) => (item.name === item.name.toUpperCase() ? item.name : item.name.charAt(0).toLowerCase() + item.name.slice(1));

export function installHomeShopScene(core) {
  const { g, ctx, input, VIEW, say, newPlayer, clamp } = core;
  const enterKey = () => input.tapped('Enter') || input.tapped('Space');
  const backKey = () => input.tapped('Escape') || input.tapped('Backspace');
  const stars = () => cosyStars(g.home, g.decor);
  const cards = () => FURNITURE.map((item) => ({ item, status: statusOf(g.decor, item.id) }));
  // Everything you can put up at home: the shop's things, the postcards (D150), then the
  // treasures from work (D155).
  const COLLECTION = [...FURNITURE, ...POSTCARDS, ...TREASURES];
  const mine = () => COLLECTION.map((item) => ({ item, status: statusOf(g.decor, item.id), gold: isGold(g.decor, item.id) }));
  const postcardView = () => ({ sets: Object.keys(COUNTRIES).map((country) => ({ country, cards: collection(g.decor, country) })), index: g.phone.index, season: seasonOn(g.day), t: g.clock });

  // Buying is the same in the shop and on the phone. Returns what went wrong, or null.
  function buy(id) {
    const item = furnitureOf(id), out = buyFurniture(g.purse, g.decor, id);
    if (out.why === 'yours') return 'You have that already!';
    if (!out.ok) return `You need ${money(out.short)} more. Keep saving!`;
    Object.assign(g, { purse: out.purse, decor: out.decor });
    tillDone();
    say(`You bought the ${called(item)}! The van brings it home tomorrow morning 🚚`, 4);
    return null;
  }

  function openHomeShop() {
    g.homeShop = { doorX: g.player.x };
    g.player = { ...newPlayer(), x: HOME_SHOP.doorX + 40 };
    g.state = 'homeshop';
  }
  function leave() {
    g.player = { ...newPlayer(), x: g.homeShop.doorX };
    g.homeShop = null;
    g.state = 'street';
  }

  const nearSpot = () => SHOP_SPOTS.filter((s) => Math.abs(s.x - g.player.x) < REACH)
    .sort((a, b) => Math.abs(a.x - g.player.x) - Math.abs(b.x - g.player.x))[0] ?? null;
  const atDoor = () => Math.abs(g.player.x - HOME_SHOP.doorX) < 70;

  function updateShop(dt) {
    core.walk(dt, 50, HOME_SHOP.width - 50);
    g.camera = clamp(g.player.x - VIEW.width / 2, 0, HOME_SHOP.width - VIEW.width);
    g.view.camera = g.camera;
    if (backKey()) { leave(); return; }
    if (!enterKey()) return;
    if (atDoor()) { leave(); return; }
    const spot = nearSpot();
    if (!spot) return;
    const item = furnitureOf(spot.id), try_ = buyFurniture(g.purse, g.decor, spot.id);
    if (!try_.ok) { say(try_.why === 'yours' ? 'You have that already!' : `The ${called(item)} is £${item.price}. You need ${money(try_.short)} more. Keep saving!`, 3); return; }
    g.confirm = { title: `Buy the ${called(item)} for £${item.price}?`, body: `You have ${money(g.purse)}. The van brings it home tomorrow morning.`,
      back: 'homeshop', yes: () => { g.state = 'homeshop'; buy(spot.id); } };
    g.state = 'confirm';
  }

  function shopPrompt() {
    if (atDoor()) return 'Press Enter to go back to the High Street';
    const spot = nearSpot();
    if (!spot) return 'Walk along to see everything  ·  Esc to leave';
    const item = furnitureOf(spot.id), status = statusOf(g.decor, spot.id);
    if (status === 'coming') return `${item.name}: the van is bringing yours tomorrow!`;
    if (status !== 'none') return `${item.name}: you have this one at home ✓`;
    return `${item.name}, £${item.price}  ·  ${'🌙'.repeat(item.cosy)} cosy  ·  Press Enter to buy it`;
  }

  // The shopkeeper at the till and three people having a look round, each up and down a room.
  const SHOPPERS = [{ look: 41, x: 860, span: 210, speed: 0.13 }, { look: 67, x: 1530, span: 260, speed: 0.1 }, { look: 85, x: 2330, span: 230, speed: 0.12 }];
  function person(look, x, facing, walk, breath) {
    if (x < -80 || x > VIEW.width + 80) return;
    drawGroundShadow(ctx, x, 446, 24, 0.2);
    drawCharacter(ctx, look, { x, y: 446, height: 186, facing, pose: { phase: g.clock * 5.4, walk, breath } });
  }
  function people(who, tillX) {
    if (who === 'till') {
      person({ ...core.npcLook(23), topColour: 'lilac' }, tillX, 1, 0, g.clock * 2);
      return;
    }
    for (const s of SHOPPERS) {
      const a = g.clock * s.speed + s.look, going = Math.cos(a);
      person(core.npcLook(s.look), s.x + Math.sin(a) * s.span - g.view.camera, going > 0 ? 1 : -1, Math.min(1, Math.abs(going) * 1.6), g.clock * 2 + s.look);
    }
  }

  function drawShop() {
    const spot = atDoor() ? null : nearSpot();
    drawHomeShop(ctx, g.view, {
      t: g.clock, time: g.time, season: seasonOn(g.day), near: spot?.id, people,
      items: Object.fromEntries(cards().map(({ item, status }) => [item.id, { status, price: `£${item.price}` }])),
      you: () => drawWalker(ctx, core.myLook(), g.player, g.stock, g.player.x - g.view.camera, HOME_SHOP.floor),
    });
    drawStreetHud(ctx, { stock: g.stock, purse: g.purse, reputation: g.reputation, hunger: g.hunger, day: g.day, energy: g.energy, time: g.time, view: g.view,
      prompt: g.state === 'homeshop' ? shopPrompt() : null, letters: core.carriedLetters().length });
  }

  // On the phone: Enter chooses, and Enter again buys, so nothing is bought by accident.
  function homeShopApp(ph, enter) {
    const n = FURNITURE.length;
    const step = (input.tapped('ArrowDown') ? 1 : 0) - (input.tapped('ArrowUp') ? 1 : 0);
    if (step) Object.assign(ph, { index: (ph.index + step + n) % n, message: null, sure: null });
    if (!enter) return;
    const item = FURNITURE[ph.index], check = buyFurniture(g.purse, g.decor, item.id);
    if (check.ok && ph.sure !== item.id) Object.assign(ph, { sure: item.id, message: `Enter again to buy it for £${item.price}` });
    else Object.assign(ph, { sure: null, message: buy(item.id) });
  }

  // The van comes in the night with everything you ordered.
  function deliverFurniture() {
    const { arrived, decor } = deliver(g.decor);
    g.decor = decor;
    return arrived.map((id) => called(furnitureOf(id)));
  }

  // At home: D opens your collection; pick a thing and move it anywhere (D146).
  function openDecor(ui, id = null) { Object.assign(ui, { mode: 'decor', index: Math.max(0, COLLECTION.findIndex((f) => f.id === id)) }); }

  function afterChange(before) {
    const now = stars();
    if (now > before) { tillDone(); say(`A new cosy star! ⭐ That makes ${now}. You'll get tired more slowly now.`, 4); } else takeBeep();
  }

  function updateDecor(ui) {
    if (backKey() || input.tapped('KeyD')) { ui.mode = 'walk'; return; }
    const step = (input.tapped('ArrowRight') ? 1 : 0) - (input.tapped('ArrowLeft') ? 1 : 0) + (input.tapped('ArrowDown') ? DECOR_COLS : 0) - (input.tapped('ArrowUp') ? DECOR_COLS : 0);
    if (step) ui.index = (ui.index + step + COLLECTION.length) % COLLECTION.length;
    const item = COLLECTION[ui.index], status = statusOf(g.decor, item.id), before = stars();
    if (input.tapped('KeyX') && status === 'out') { g.decor = putAway(g.decor, item.id); takeBeep(); return; }
    if (!enterKey()) return;
    if (status === 'coming') { say(`The van brings the ${called(item)} tomorrow morning.`, 3); return; }
    if (status === 'none' && item.country) { say(`${item.name}: get it at the postcard stand in ${COUNTRIES[item.country].name}, in ${item.season}.`, 3.5); return; }
    if (status === 'none' && item.treasure) { say('Look for a wobbly box when you stack shelves or check deliveries at work, and be kind!', 3.5); return; }
    if (status === 'none') { say(`The ${called(item)} is £${item.price} at the Big Home Shop on the High Street, or on your phone.`, 3.5); return; }
    if (item.place === 'bed') {
      // The quilt only goes on the bed, so there is nothing to move.
      g.decor = status === 'out' ? putAway(g.decor, item.id) : putOut(g.decor, item.id, 170, 440);
      afterChange(before);
      if (status !== 'out' && stars() === before) say(`Your ${called(item)} is on the bed!`, 2.5);
      return;
    }
    const at = status === 'out' ? g.decor.owned.find((o) => o.id === item.id) : startSpot(item, g.player.x, g.home);
    ui.mode = 'place';
    ui.hold = { id: item.id, x: at.x, y: at.y };
  }

  function updatePlace(ui, dt) {
    const h = ui.hold, item = thingOf(h.id), before = stars();
    const dx = (input.down('ArrowRight') ? 1 : 0) - (input.down('ArrowLeft') ? 1 : 0), dy = (input.down('ArrowDown') ? 1 : 0) - (input.down('ArrowUp') ? 1 : 0);
    Object.assign(h, keepInRoom(item, h.x + dx * 360 * dt, h.y + dy * (item.place === 'wall' ? 220 : 110) * dt, g.home));
    if (input.tapped('Escape')) { openDecor(ui, h.id); ui.hold = null; return; }
    if (input.tapped('KeyX') || input.tapped('Backspace')) { g.decor = putAway(g.decor, h.id); takeBeep(); openDecor(ui, h.id); ui.hold = null; return; }
    if (!enterKey()) return;
    g.decor = putOut(g.decor, h.id, h.x, h.y, g.home);
    Object.assign(ui, { mode: 'walk', hold: null });
    afterChange(before);
  }

  const SWITCH = { tv: { on: 'watch the TV', off: 'turn the TV off' }, music: { on: 'play some music', off: 'stop the music' }, train: { on: 'start the train', off: 'stop the train' } };
  const nearFun = () => funNear(g.decor, g.player.x);
  const funWords = () => { const f = nearFun(); return f ? SWITCH[f.id][g.homeUi.on?.[f.id] ? 'off' : 'on'] : null; };
  function useFun(ui) {
    const f = nearFun();
    if (!f) return false;
    const on = !ui.on?.[f.id];
    ui.on = { ...ui.on, [f.id]: on };
    if (f.id === 'train' && on) for (const k of [0, 1]) setTimeout(() => beep({ freq: 740, length: 0.22, type: 'triangle', gain: 0.045 }), k * 260);
    else beep({ freq: on ? 620 : 420, length: 0.08, type: 'triangle', gain: 0.04 });
    return true;
  }

  // The music player plays its tune for as long as it is on and you are at home awake.
  function playMusic(ui, dt) {
    if (!ui.on?.music || statusOf(g.decor, 'music') !== 'out') return;
    const was = Math.floor((ui.tune ?? 0) / BEAT);
    ui.tune = (ui.tune ?? 0) + dt;
    const now = Math.floor(ui.tune / BEAT), note = TUNE[now % TUNE.length];
    if (now !== was && note !== null) beep({ freq: 261.6 * 2 ** (note / 12), length: 0.5, type: 'triangle', gain: 0.03 });
  }

  // What the room needs to draw your things.
  function decorView() {
    const ui = g.homeUi, hold = ui?.mode === 'place' ? ui.hold : null;
    const shown = hold ? putOut(g.decor, hold.id, hold.x, hold.y, g.home) : g.decor;
    return {
      things: thingsOut(shown).filter((o) => o.item.place !== 'bed').map((o) => ({ ...o, gold: isGold(g.decor, o.id) })), on: ui?.on ?? {}, starry: statusOf(g.decor, 'quilt') === 'out',
      hold: hold && { ...hold, item: thingOf(hold.id) }, evening: lampsLit(g.time),
      panel: ui?.mode === 'decor' ? { cards: mine(), index: ui.index, t: g.clock, stars: stars(), most: homeOf(g.home).stars, next: toNextStar(g.home, g.decor) } : null,
    };
  }
  const placePrompt = () => paper(ctx, VIEW, VIEW.height - 62, 'Arrows move it  ·  Enter to put it here  ·  X for the box  ·  Esc to go back');

  Object.assign(core, { openHomeShop, homeShopApp, postcardView, homeShopView: () => ({ rows: cards() }), deliverFurniture, openDecor, updateDecor, updatePlace, useFun, funWords, playMusic, decorView, placePrompt,
    // How tired a stretch of the day makes you: this home, its cosy stars, and your clothes (D158).
    tire: (minutes) => tireMinutes(g.home, minutes, restFactor(stars()) * core.weatherTire()) });

  return { update: { homeshop: updateShop }, draw: { homeshop: drawShop }, click: {} };
}
