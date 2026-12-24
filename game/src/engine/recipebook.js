// Your own recipe book (D157): one go at a secret bake after each baking shift. Pick a riddle, mix
// two things from the pantry, and bake it. Pure, so each rule is pinned by a test. A book is
// { found, tries }: the ids you have found, and for each riddle the mixes that went wrong.

import { PANTRY, SECRET_BAKES, FLOPS, secretBakeOf } from '../../data/bakes.js';
import { BAKES, OVEN_SECONDS, takeOut } from './bakery.js';

export const THINGS = 2;             // how many things go in a mix
export const BAKE_PRICE = 0.5;       // what you get for each one the bakery sells
export const MOST_SOLD = 4;          // of each bake in a day; at least one always sells

export const newBook = () => ({ found: [], tries: {} });
export const bookFull = (book) => SECRET_BAKES.every((b) => book.found.includes(b.id));

const isThing = (id) => PANTRY.some((p) => p.id === id);
const same = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

// Anything in a save that is not a real bake or a real mix is dropped.
export function bookFrom(saved) {
  const found = (Array.isArray(saved?.found) ? saved.found : []).filter((id, i, all) => secretBakeOf(id) && all.indexOf(id) === i);
  const tries = {};
  for (const { id } of SECRET_BAKES) {
    const mine = (Array.isArray(saved?.tries?.[id]) ? saved.tries[id] : [])
      .filter((mix) => Array.isArray(mix) && mix.length === THINGS && mix.every(isThing));
    if (mine.length) tries[id] = mine.map((mix) => [...mix]);
  }
  return { found, tries };
}

export const triesAt = (book, id) => book.tries[id] ?? [];
// The clues you have for a riddle: one more, and a plainer one, each time a mix goes wrong.
export const cluesFor = (book, id) => secretBakeOf(id).clues.slice(0, 1 + triesAt(book, id).length);

// One go. `stage` goes riddle, mix, oven, done. It opens on the first riddle still to solve.
export function newGo(book, random) {
  const index = Math.max(0, SECRET_BAKES.findIndex((b) => !book.found.includes(b.id)));
  return { stage: 'riddle', index, picked: [], at: 0, oven: 0, zoneFrom: 0.5 + random() * 0.15, out: null, result: null };
}
export const riddleOf = (go) => SECRET_BAKES[go.index];

// Start on the riddle you are looking at; one already found has nothing left to solve.
export const startMix = (go, book) => (book.found.includes(riddleOf(go).id) ? go : { ...go, stage: 'mix', picked: [], at: 0 });

// Put a thing in, or take it out again. The second thing sends it to the oven, unless you have
// tried that very mix for this riddle before: that would waste your one go.
export function putIn(go, book, thing) {
  if (go.stage !== 'mix' || !isThing(thing)) return { go, event: null };
  if (go.picked.includes(thing)) return { go: { ...go, picked: go.picked.filter((p) => p !== thing) }, event: 'out' };
  const picked = [...go.picked, thing];
  if (picked.length < THINGS) return { go: { ...go, picked }, event: 'in' };
  if (triesAt(book, riddleOf(go).id).some((mix) => same(mix, picked))) return { go, event: 'tried' };
  return { go: { ...go, picked, stage: 'oven', oven: 0 }, event: 'ready' };
}

// What two things make: a secret bake, something the bakery bakes already, or a flop.
export function mixOf(picked) {
  const secret = SECRET_BAKES.find((b) => same(b.needs, picked));
  if (secret) return { kind: 'secret', id: secret.id };
  const known = BAKES.find((b) => same(b.needs, picked));
  if (known) return { kind: 'known', id: known.id, name: known.name };
  const n = picked.reduce((sum, p) => sum + PANTRY.findIndex((x) => x.id === p) * 5, 0);
  return { kind: 'flop', name: FLOPS[n % FLOPS.length] };
}

// The oven works as it does in a shift (D117), but raw or burnt only means baking it again.
export const heatOf = (go) => Math.min(1, go.oven / OVEN_SECONDS);
export function bakeStep(go, dt, pressed) {
  const next = { ...go, oven: go.oven + dt }, heat = heatOf(next);
  if (!pressed && heat < 1) return { go: next, event: null };
  const event = heat >= 1 ? 'burnt' : takeOut(heat, go);
  return { go: { ...next, oven: event === 'golden' ? next.oven : 0 }, event };
}

// Out of the oven, golden: what it was. A secret bake goes in the book, even if it answers another
// riddle. Anything else is remembered against this one, and `right` says how many things belonged.
export function openOven(go, book) {
  const made = mixOf(go.picked), riddle = riddleOf(go);
  if (made.kind === 'secret') {
    const fresh = !book.found.includes(made.id);
    return { go: { ...go, stage: 'done', result: { ...made, fresh, other: made.id !== riddle.id } }, book: fresh ? { ...book, found: [...book.found, made.id] } : book };
  }
  const tries = { ...book.tries, [riddle.id]: [...triesAt(book, riddle.id), go.picked] };
  return { go: { ...go, stage: 'done', result: { ...made, right: go.picked.filter((p) => riddle.needs.includes(p)).length } }, book: { ...book, tries } };
}

// What the bakery sold of yours in a day: some of every bake in your book.
export function sellBakes(book, random) {
  const sold = book.found.map((id) => ({ id, count: 1 + Math.floor(random() * MOST_SOLD) }));
  const count = sold.reduce((n, s) => n + s.count, 0);
  return { sold, count, money: count * BAKE_PRICE };
}
