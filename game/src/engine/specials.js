// Making the food at work abroad (D156): pick the right things, then stop at the right moment.
// A better one earns a bigger tip; a messy one earns none, and is never a mistake.
// Pure, so each rule is pinned by a test.

import { SPECIALS } from '../../data/specials.js';
import { shuffled } from './office.js';

export const SPECIAL_TIPS = { perfect: 2, nearly: 1, messy: 0 };
export const CLOSE = { perfect: 0.07, nearly: 0.22 };   // how far from exactly full, where full is 1
export const SPILL = 1.35;                              // it goes everywhere, whether you let go or not
const SLIP = 0.12;                                      // a tap this short is not a try
const SPEED = { least: 0.5, most: 0.75 };               // how much of it fills in a second

const optionsOf = (special) => SPECIALS[special.id].groups.flatMap((group) => Array.from({ length: group.count }, () => group));

export function makeSpecial(id, random) {
  const want = SPECIALS[id].groups.flatMap((group) => shuffled(group.options, random).slice(0, group.count).map((o) => o.id));
  return { id, want, picked: [], stage: 'pick', level: 0, speed: SPEED.least + random() * (SPEED.most - SPEED.least), result: null };
}

// Which of the food's lists you are picking from now, or null once you have everything.
export const nowPicking = (special) => optionsOf(special)[special.picked.length] ?? null;

// Things from one list go in whichever order you like, but the same thing never goes in twice.
const picksIn = (special, group, from) => from.filter((_, i) => optionsOf(special)[i] === group);
export function pick(special, i) {
  const group = nowPicking(special), option = group?.options[i];
  if (special.stage !== 'pick' || !option || picksIn(special, group, special.picked).includes(option.id)) return special;
  const picked = [...special.picked, option.id];
  return { ...special, picked, stage: picked.length === special.want.length ? 'fill' : 'pick' };
}
export const rightThings = (special) => SPECIALS[special.id].groups.every((group) => {
  const want = picksIn(special, group, special.want), got = picksIn(special, group, special.picked);
  return want.every((id) => got.includes(id));
});

export const fill = (special, dt) => ({ ...special, level: Math.min(SPILL, special.level + special.speed * dt) });

// You let go, or it spilled. A slip of the finger empties it, to try again.
export function letGo(special) {
  if (special.level < SLIP) return { ...special, level: 0 };
  const off = Math.round(Math.abs(special.level - 1) * 1000) / 1000;
  const result = !rightThings(special) ? 'messy' : off <= CLOSE.perfect ? 'perfect' : off <= CLOSE.nearly ? 'nearly' : 'messy';
  return { ...special, stage: 'done', result };
}

const nameOf = (special, id, i) => optionsOf(special)[i].options.find((o) => o.id === id).name.toLowerCase();
export const orderWords = (special) => SPECIALS[special.id].words(special.want.map((id, i) => nameOf(special, id, i)));
