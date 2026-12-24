// Making the food for a customer abroad (D156): number keys to pick what goes in it, then hold
// Space and let go in time. Used by the work scene; the rules are in engine/specials.js.

import { pick, fill, letGo, SPILL, SPECIAL_TIPS } from '../specials.js';
import { beep, tillDone } from '../audio.js';

// How long the finished food is shown before the shopping, if you do not press on sooner.
const SHOWN = 2.8;

export function installSpecials({ g, input, digitTapped }) {
  function updateMaking(dt) {
    const w = g.work, s = w.special;
    s.t = (s.t ?? 0) + dt;
    if (s.stage === 'pick') {
      const d = digitTapped(), next = d === null ? s : pick(s, d - 1);
      if (next === s) return;
      w.special = { ...next, t: 0 };
      beep({ freq: 520 + next.picked.length * 70, length: 0.07, type: 'triangle', gain: 0.04 });
    } else if (s.stage === 'fill') {
      if (!s.holding) {
        if (input.tapped('Space')) s.holding = true;
        return;
      }
      if (input.down('Space') && s.level < SPILL) {
        w.special = fill(s, dt);
        // A note that climbs as it fills, so you can hear it coming too.
        if (Math.floor(w.special.level * 8) > Math.floor(s.level * 8)) beep({ freq: 300 + w.special.level * 320, length: 0.05, type: 'sine', gain: 0.025 });
        return;
      }
      const out = letGo({ ...s, holding: false });
      w.special = { ...out, t: 0 };
      if (out.stage !== 'done') return;
      w.tips += SPECIAL_TIPS[out.result];
      if (out.result === 'perfect') tillDone();
      else beep({ freq: out.result === 'nearly' ? 620 : 240, length: 0.16, type: 'triangle', gain: 0.045 });
    } else if (s.t > SHOWN || (s.t > 0.5 && (input.tapped('Enter') || input.tapped('Space')))) w.phase = 'scan';
  }

  // Asked to go home half way through a pour: nothing is judged, and it starts again if you stay.
  function putDown() {
    const s = g.work.special;
    if (s?.stage === 'fill') Object.assign(s, { level: 0, holding: false });
  }
  return { updateMaking, putDown };
}
