// The surprise box during a shift (D155): it starts to wobble, Space opens it, and what you choose
// happens at once. Used by the work scene; the rules are in engine/surprises.js.

import { choose } from '../surprises.js';
import { FULL } from '../home.js';
import { beep, tillDone } from '../audio.js';

export function installSurprises({ g, input, round2, digitTapped }) {
  const enter = () => input.tapped('Enter') || input.tapped('Space');

  // Whether the box has your attention, so the shift and its clock wait for you.
  function updateSurprise(dt) {
    const w = g.work, s = w.surprise;
    if (!s) return false;
    s.t = (s.t ?? 0) + dt;
    if (s.stage === 'open') {
      if (input.tapped('ArrowLeft') || input.tapped('ArrowUp')) s.index = 0;
      if (input.tapped('ArrowRight') || input.tapped('ArrowDown')) s.index = 1;
      const d = digitTapped();
      if (d === 1 || d === 2) s.index = d - 1;
      else if (!enter()) return true;
      const out = choose(s.id, s.index === 0, { decor: g.decor, shift: w.kind });
      // Yours the moment you choose, so a refresh cannot lose it.
      g.decor = out.decor;
      g.purse = round2(g.purse + out.money);
      g.hunger = Math.min(FULL, g.hunger + out.fill);
      w.pet = out.pet; w.mess = out.mess;
      Object.assign(s, { stage: 'after', out, t: 0 });
      if (out.won) tillDone(); else beep({ freq: out.pet ? 300 : 620, length: 0.16, type: 'triangle', gain: 0.045 });
      return true;
    }
    if (s.stage === 'after') {
      // A moment to see it first, so one press too many does not skip it.
      if (s.t > 0.5 && enter()) w.surprise = null;
      return true;
    }
    if (!s.stage && w.served >= s.at) { Object.assign(s, { stage: 'wobble', t: 0 }); for (const k of [0, 1, 2]) setTimeout(() => beep({ freq: 260 + k * 40, length: 0.06, type: 'triangle', gain: 0.04 }), k * 110); }
    if (s.stage !== 'wobble' || !input.tapped('Space')) return false;
    Object.assign(s, { stage: 'open', index: 0, t: 0 });
    beep({ freq: 780, length: 0.14, type: 'sine', gain: 0.045 });
    return true;
  }

  // One more thing done: something the animal knocked over, while there is any, or your own work.
  function tidied() {
    const w = g.work;
    if (!w.mess) return false;
    w.mess -= 1;
    if (!w.mess) w.pet = null;
    return true;
  }
  return { updateSurprise, tidied };
}
