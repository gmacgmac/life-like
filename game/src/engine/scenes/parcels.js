// Running Rae's own parcel shop (D159): packing at the bench, then riding the parcels to their doors.
// There is no boss here, so nothing is counted against you: a parcel you get wrong is just not paid.
// Installed by game.js. The rules are in engine/parcels.js.

import { DOORS, BOXES } from '../../../data/parcels.js';
import {
  newRound, pickBox, pickLabel, swapHand, doorNear, deliverTo, inHand, RIDE_WIDTH, SHOP_PRICE,
} from '../parcels.js';
import { ownsShop, buyShop } from '../story.js';
import { money } from '../catalogue.js';
import { isNight, tooSleepy } from '../daytime.js';
import { seasonOn, showerAt } from '../seasons.js';
import { beep, chime, scanBeep, tillDone } from '../audio.js';
import { drawPacking, drawParcelRide, drawRoundDone } from '../../ui/parcels.js';

const RIDING = 1.6;             // the same as on the street
const SHOWN = 0.85;             // how long you see what your choice did
const THANKS = ['Thank you, Rae!', 'Ooh, my parcel!', 'You are so quick!', 'Just what I wanted!', 'Hooray, it came!'];
const SAYS = {
  small: "It won't close! It needs a bigger box.",
  big: 'Oh no! It rattled about and broke.',
  right: ['Snug as a bug!', 'Stuck on straight!'],
  wrong: 'Oh no, that label was not right!',
};

export function installParcelsScene(core) {
  const { g, ctx, input, VIEW, say, clamp } = core;
  const enter = () => input.tapped('Enter') || input.tapped('Space');
  const wrongSound = () => beep({ freq: 220, length: 0.2, type: 'sawtooth', gain: 0.04 });

  function startRound() {
    g.parcels = { round: newRound(Math.random), index: 0, said: 'What shall we pack?', result: null, wait: 0, next: null,
      x: 60, facing: 1, camera: 0, answer: null, t: 0 };
    g.toast = null;
    g.state = 'parcels';
  }
  // On the High Street: hers to work in, or to buy while the last mission is on.
  function openParcelShop() {
    if (ownsShop(g.story)) { startRound(); return; }
    const short = SHOP_PRICE - g.purse;
    g.confirm = {
      title: 'Buy this shop?', back: 'street',
      body: `It's £1,000. You have ${money(g.purse)}.${short > 0 ? ` You need ${money(short)} more.` : ' It will be yours for ever!'}`,
      keys: short > 0 ? 'Esc  keep saving' : 'Enter  buy it     Esc  not yet',
      yes: () => {
        g.state = 'street';
        const out = buyShop(g.purse, g.story.on);
        if (!out.ok) { say(`You need ${money(out.short)} more. Work, trade and save up!`, 3.5); return; }
        Object.assign(g, { purse: out.purse, budget: out.purse, story: { ...g.story, on: out.on } });
        tillDone();
        core.grandOpening();
      },
    };
    g.state = 'confirm';
  }
  function leave() {
    const { earned } = g.parcels.round;
    g.parcels = null;
    g.state = 'street';
    if (earned) say(`You earned ${money(earned)} in your own shop!`, 3.5);
  }
  const canGoOn = () => !isNight(g.time) && !tooSleepy(g.energy);

  function updateParcels(dt) {
    const ui = g.parcels;
    ui.t += dt;
    if (ui.round.step === 'done') {
      // Whoever had the last one says so before the card comes up.
      if (ui.answer) { ui.answer.t += dt; if (ui.answer.t > 1.2) Object.assign(ui, { answer: null, t: 0 }); return; }
      if (input.tapped('Escape') || input.tapped('Backspace')) leave();
      else if (ui.t > 0.6 && enter()) { if (canGoOn()) startRound(); else leave(); }
      return;
    }
    if (input.tapped('Escape') || input.tapped('Backspace')) { leave(); return; }
    if (ui.round.step === 'ride') ride(ui, dt);
    else pack(ui, dt);
  }

  // What your choice did is shown for a moment before the next thing comes.
  function pack(ui, dt) {
    if (ui.wait > 0) {
      ui.wait -= dt;
      if (ui.wait > 0) return;
      if (ui.next) Object.assign(ui, { round: ui.next, next: null, index: 0, said: null, t: 0 });
      ui.result = null;
      return;
    }
    const step = (input.tapped('ArrowRight') || input.tapped('ArrowDown') ? 1 : 0) - (input.tapped('ArrowLeft') || input.tapped('ArrowUp') ? 1 : 0);
    if (step) { ui.index = (ui.index + step + BOXES.length) % BOXES.length; beep({ freq: 480, length: 0.04, type: 'triangle', gain: 0.03 }); }
    const digit = core.digitTapped(), picked = digit >= 1 && digit <= 3 ? digit - 1 : enter() ? ui.index : null;
    if (picked === null) return;
    const label = ui.round.step === 'label', out = (label ? pickLabel : pickBox)(ui.round, picked);
    const said = out.result === 'right' ? SAYS.right[label ? 1 : 0] : SAYS[out.result];
    Object.assign(ui, { index: picked, result: out.result, said, wait: out.result === 'right' ? SHOWN : SHOWN * 2, next: out.result === 'small' ? null : out.round });
    if (out.result === 'right') scanBeep(); else wrongSound();
  }

  function ride(ui, dt) {
    ui.round = { ...ui.round, seconds: ui.round.seconds + dt };
    const dir = (input.down('ArrowRight') ? 1 : 0) - (input.down('ArrowLeft') ? 1 : 0);
    if (dir) { ui.facing = dir; ui.x = clamp(ui.x + dir * core.walkSpeed() * RIDING * dt, 40, RIDE_WIDTH - 40); }
    ui.camera = clamp(ui.x - VIEW.width / 2, 0, RIDE_WIDTH - VIEW.width);
    if (ui.answer) { ui.answer.t += dt; if (ui.answer.t > 1.6) ui.answer = null; }
    const swap = (input.tapped('ArrowDown') ? 1 : 0) - (input.tapped('ArrowUp') ? 1 : 0);
    if (swap) { ui.round = swapHand(ui.round, swap); beep({ freq: 480, length: 0.04, type: 'triangle', gain: 0.03 }); }
    if (!enter()) return;
    const door = doorNear(ui.x);
    if (!door) return;
    const mine = inHand(ui.round), out = deliverTo(ui.round, door), good = out.result === 'right';
    ui.answer = { i: DOORS.indexOf(door), good, pay: out.pay, t: 0,
      said: door.who === 'Mr Grumble' ? (good ? 'Hmph! EXACTLY the right door.' : `WRONG! I am not ${mine.door.who}!`) : good ? THANKS[Math.floor(Math.random() * THANKS.length)] : `Oh. I'm not ${mine.door.who}...` };
    // Paid at the door, so what you have earned is safe whenever you stop.
    if (good) { g.purse = core.round2(g.purse + out.pay); g.budget = g.purse; chime([660, 880]); } else wrongSound();
    ui.round = out.round;
    if (ui.round.step === 'done') { ui.t = 0; if (ui.round.parcels.every((p) => p.state === 'delivered')) chime([523, 659, 784, 1047], 120); }
  }

  Object.assign(core, { openParcelShop, parcelPrompt: () => (ownsShop(g.story) ? 'Your very own shop! Press Enter to pack parcels' : `An empty shop, £1,000: press Enter to buy it`) });
  const air = () => ({ season: seasonOn(g.day), time: g.time, shower: showerAt(g.day, g.time) });
  return {
    update: { parcels: updateParcels },
    draw: {
      parcels: () => {
        const ui = g.parcels, more = { ui, look: core.myLook(), t: g.clock, air: air() };
        // The last look of the round stays behind the card.
        const { round } = ui, rode = round.step === 'ride' || round.seconds > 0;
        if (rode) drawParcelRide(ctx, VIEW, more); else if (round.step === 'done') core.drawStreetScene(); else drawPacking(ctx, VIEW, more);
        if (round.step === 'done' && !ui.answer) drawRoundDone(ctx, VIEW, { round, t: ui.t, again: canGoOn() });
      },
    },
    click: {},
  };
}
