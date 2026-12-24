// Your recipe book (D157): the go you get at a secret bake after a baking shift, the book on your
// phone, and what the bakery sold of yours by morning. The rules are in engine/recipebook.js.

import { PANTRY, SECRET_BAKES, secretBakeOf } from '../../../data/bakes.js';
import { bookFull, newBook, newGo, startMix, putIn, bakeStep, openOven, riddleOf, sellBakes, cluesFor, triesAt } from '../recipebook.js';
import { beep, tillDone, chime } from '../audio.js';

// The pantry shelves are this many things across, and the book on the phone this many bakes.
const ACROSS = 4, APP_ACROSS = 2;

export function installRecipes(core) {
  const { g, input, round2 } = core;
  const book = () => (g.recipes ??= newBook());
  const enter = () => input.tapped('Enter') || input.tapped('Space');
  const step = (a, b) => (input.tapped(b) ? 1 : 0) - (input.tapped(a) ? 1 : 0);

  // After the pay, at the end of a baking shift. False when there is nothing left to find.
  function offerGo() {
    if (bookFull(book())) return false;
    g.work.go = { ...newGo(book(), Math.random), t: 0 };
    return true;
  }

  // Returns true once you are finished in the kitchen.
  function updateGo(dt) {
    const w = g.work, go = w.go;
    go.t += dt;
    const turnTo = (next) => { w.go = { ...next, t: 0, note: null }; };
    if (go.stage === 'riddle') {
      if (input.tapped('Escape')) return true;
      const n = SECRET_BAKES.length, d = step('ArrowUp', 'ArrowDown');
      if (d) go.index = (go.index + d + n) % n;
      const digit = core.digitTapped();
      if (digit >= 1 && digit <= n) go.index = digit - 1;
      if (!enter()) return false;
      const next = startMix(go, book());
      if (next !== go) { turnTo(next); beep({ freq: 560, length: 0.07, type: 'triangle', gain: 0.04 }); }
    } else if (go.stage === 'mix') {
      if (input.tapped('Escape') || input.tapped('Backspace')) { turnTo({ ...go, stage: 'riddle' }); return false; }
      const n = PANTRY.length;
      go.at = (go.at + step('ArrowLeft', 'ArrowRight') + ACROSS * step('ArrowUp', 'ArrowDown') + n) % n;
      if (!enter()) return false;
      const { go: next, event } = putIn(go, book(), PANTRY[go.at].id);
      if (event === 'tried') { go.note = 'You tried that mix before. Pick something else!'; beep({ freq: 220, length: 0.12, type: 'triangle', gain: 0.04 }); return false; }
      if (event === 'ready') turnTo(next); else w.go = { ...next, note: null };
      beep({ freq: { in: 520, out: 380, ready: 660 }[event], length: 0.07, type: 'triangle', gain: 0.04 });
    } else if (go.stage === 'oven') {
      const { go: next, event } = bakeStep(go, dt, input.tapped('Space'));
      w.go = next;
      if (!event) return false;
      w.out = { result: event, t: 1.2 };
      if (event !== 'golden') { beep({ freq: 240, length: 0.16, type: 'triangle', gain: 0.045 }); return false; }
      const out = openOven(next, book());
      g.recipes = out.book;
      turnTo(out.go);
      if (out.go.result.fresh) chime([523, 659, 784, 1047, 1319], 120); else if (out.go.result.kind === 'flop') chime([330, 262, 196], 160); else tillDone();
    } else if (go.t > 0.6 && enter()) return true;
    return false;
  }

  // Each morning, wherever you woke up. Kept as words for the morning card or the hotel's hello.
  function sellMyBakes() {
    const { sold, count, money } = sellBakes(book(), Math.random);
    g.bakeSales = count ? { count, money, best: secretBakeOf(sold.reduce((a, b) => (b.count > a.count ? b : a)).id).name } : null;
    g.purse = round2(g.purse + money);
  }

  const rows = () => SECRET_BAKES.map((bake) => ({ bake, found: book().found.includes(bake.id), clues: cluesFor(book(), bake.id), tries: triesAt(book(), bake.id) }));
  const recipesView = (index) => ({ rows: rows(), index, count: book().found.length });
  function recipesApp(ph) {
    const n = SECRET_BAKES.length;
    ph.index = (ph.index + step('ArrowLeft', 'ArrowRight') + APP_ACROSS * step('ArrowUp', 'ArrowDown') + n) % n;
  }
  Object.assign(core, { sellMyBakes, recipesView, recipesApp });
  return { offerGo, updateGo, goView: () => ({ ...g.work.go, riddle: riddleOf(g.work.go), book: recipesView(g.work.go.index) }) };
}
