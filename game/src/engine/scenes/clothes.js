// Your clothes (D158): the corner of Sainsbury's where you try them on and buy them, the wardrobe
// at home, and what the weather does to you in them. Installed by game.js; the shop, home and the
// street reach it through core. The rules are in engine/clothes.js.

import { owns, wears, change, buyClothes, weatherFor, dressed } from '../clothes.js';
import { seasonOn } from '../seasons.js';
import { STAFF_DISCOUNT } from '../office.js';
import { money } from '../catalogue.js';
import { beep, tillDone } from '../audio.js';
import { drawClothes, GRID, COLS } from '../../ui/clothes.js';

const SWISH = 0.55;   // seconds for the curtain to close and open again
const OUTDOORS = ['street', 'park', 'walk', 'seaside', 'italy', 'france', 'spain'];

export function installClothesScene(core) {
  const { g, ctx, input, VIEW, say, round2 } = core;
  const season = () => seasonOn(g.day);
  const it = (piece) => (piece.slot === 'shoes' ? 'them' : 'it');
  // Staff pay half price here too (D72).
  const price = (piece) => round2(piece.price * (core.shop.staff ? STAFF_DISCOUNT : 1));

  function openClothes(back) {
    // The first piece you see is one for the weather today.
    g.fitting = { back, index: GRID.findIndex((p) => p.season === season()), trial: { ...g.clothes.worn }, next: null, swish: 0 };
    g.state = 'clothes';
  }

  // The curtain closes, and opens again on you in something else.
  function swap(worn) {
    Object.assign(g.fitting, { next: worn, swish: SWISH });
    beep({ freq: 420, length: 0.12, type: 'sine', gain: 0.03 });
  }

  function choose() {
    const f = g.fitting, piece = GRID[f.index], shop = f.back === 'shop';
    if (owns(g.clothes, piece.id)) {
      const worn = change(f.trial, piece.id);
      g.clothes = { ...g.clothes, worn: { ...g.clothes.worn, [piece.slot]: worn[piece.slot] } };
      swap(worn);
    } else if (!shop) {
      say(`You haven't got the ${piece.name.toLowerCase()} yet. Sainsbury's sells ${it(piece)} for ${money(piece.price)}.`, 3);
    } else if (!wears(f.trial, piece.id)) {
      swap(change(f.trial, piece.id));
    } else {
      // What is in your trolley is spoken for, so clothes are bought with what is left.
      const out = buyClothes(round2(g.purse - core.spent()), g.clothes, piece.id, price(piece));
      if (!out.ok) {
        beep({ freq: 220, length: 0.18, type: 'sawtooth', gain: 0.04 });
        say(`You need ${money(out.short)} more${core.spent() ? ' after paying for your trolley' : ''}. Keep saving!`, 3);
        return;
      }
      g.purse = round2(g.purse - price(piece));
      g.budget = g.purse;
      g.clothes = out.clothes;
      tillDone();
      say(`You bought the ${piece.name.toLowerCase()}! Yours to keep, and you've got ${it(piece)} on.`, 3.5);
    }
  }

  function updateClothes(dt) {
    const f = g.fitting;
    if (f.swish > 0) {
      f.swish = Math.max(0, f.swish - dt);
      if (f.next && f.swish <= SWISH / 2) { f.trial = f.next; f.next = null; }
      return;
    }
    if (input.tapped('Escape') || input.tapped('Backspace')) { g.state = f.back; g.fitting = null; return; }
    const by = (n) => { f.index = (f.index + n + GRID.length) % GRID.length; };
    if (input.tapped('ArrowRight')) by(1);
    if (input.tapped('ArrowLeft')) by(-1);
    if (input.tapped('ArrowDown')) by(COLS);
    if (input.tapped('ArrowUp')) by(-COLS);
    if (input.tapped('Enter') || input.tapped('Space')) choose();
  }

  const weather = () => weatherFor(g.clothes.worn, season());
  // How the weather feels to you: only out of doors, however long you stand about there.
  const outside = () => OUTDOORS.includes({ phone: g.phone?.back, confirm: g.confirm?.back }[g.state] ?? g.state) || (g.state === 'bus' && !!g.bus?.waiting);
  const feeling = () => (outside() ? weather().feel : null);

  // Told once a day, the first time you step out in the wrong clothes.
  function feelWeather() {
    const feel = feeling();
    if (!feel || g.toast || g.felt === g.day) return;
    g.felt = g.day;
    say(feel === 'cold' ? `Brr! It's ${season()} and you're shivering. Change at your wardrobe, or you'll get tired sooner.`
      : `Phew! It's too hot for these clothes in ${season()}. Change at your wardrobe, or you'll get tired sooner.`, 4.5);
  }

  Object.assign(core, {
    openClothes, feelWeather,
    inMyClothes: (look) => ({ ...dressed(look, g.clothes.worn), feel: feeling() }),
    // At work you are in your uniform, so the weather leaves you alone.
    weatherTire: () => (g.state === 'work' ? 1 : weather().tire),
  });

  return {
    update: { clothes: updateClothes },
    draw: {
      clothes: () => {
        const f = g.fitting, half = SWISH / 2, shut = f.swish > 0 ? 1 - Math.abs(f.swish - half) / half : 0;
        drawClothes(ctx, VIEW, { shop: f.back === 'shop', clothes: g.clothes, trial: f.trial, index: f.index, season: season(), look: { ...g.character.look, mood: undefined }, shut, t: g.clock, purse: g.purse, price });
      },
    },
    click: {},
  };
}
