// The post office: choose a letter, buy a stamp, stick it on, copy the address.
// Installed by game.js, which owns the shared state and the frame loop.

import { scanBeep, takeBeep, tillDone, beep } from '../audio.js';
import { attempt, canBuyStamp, sent, keepLetter, topUpLetters, STAMP_PRICE } from '../post.js';
import { rng } from '../list.js';
import { placeLetterPeople } from '../street.js';
import { drawPost } from '../../ui/post.js';

export function installPostScene(core) {
  const { g, ctx, input, VIEW, round2, digitTapped, carriedLetters, makeLetterId } = core;

  // The keys that type an address, and the character each one makes.
  function typedChar() {
    for (let i = 0; i < 26; i++) {
      const c = String.fromCharCode(97 + i);
      if (input.tapped(`Key${c.toUpperCase()}`)) return c;
    }
    const d = digitTapped();
    if (d !== null) return String(d);
    if (input.tapped('Space')) return ' ';
    if (input.tapped('Comma')) return ',';
    return null;
  }

  // The post office: choose a letter, buy a stamp, stick it on, copy the address (D81–D84).
  function updatePost(dt) {
    const p = g.post;
    p.t += dt;
    const carried = carriedLetters();
    // More people are waiting with letters when you come out, so there is always post to do.
    const leave = () => {
      g.post = null;
      g.letters = topUpLetters(g.letters, rng(Date.now() & 0xffff), makeLetterId);
      placeLetterPeople(g.street, g.letters);
      g.state = 'street';
    };
    if (input.tapped('Escape')) { leave(); return; }
    const enter = input.tapped('Enter') || input.tapped('NumpadEnter');

    if (p.mode === 'pick') {
      if (!carried.length) { leave(); return; }
      if (input.tapped('ArrowUp')) p.index = (p.index + carried.length - 1) % carried.length;
      if (input.tapped('ArrowDown')) p.index = (p.index + 1) % carried.length;
      // A character whose bad habit this is can keep the letter instead (Rae kept parcels).
      if (g.character.habit === 'keepLetters' && input.tapped('KeyK')) {
        const letter = carried[p.index];
        const out = keepLetter({ purse: g.purse, reputation: g.reputation, letters: g.letters }, letter.id, Math.random);
        Object.assign(g, { purse: out.purse, reputation: out.reputation, letters: out.letters });
        core.keptLetter();
        Object.assign(p, { mode: 'kept', letter, inside: out.inside, t: 0 });
        beep({ freq: 180, length: 0.25, type: 'triangle', gain: 0.05 });
        return;
      }
      if (enter) {
        p.letter = carried[p.index];
        p.free = core.freePost();
        p.tries = 0;
        p.typed = '';
        p.message = null;
        p.mode = p.letter.stamped ? 'type' : 'stamp';
      }
    } else if (p.mode === 'stamp' && enter) {
      if (!p.free && !canBuyStamp(g.purse, p.letter)) { p.message = 'You need 50p for a stamp. A job pays!'; return; }
      if (!p.free) g.purse = round2(g.purse - STAMP_PRICE);
      p.letter = { ...p.letter, stamped: true };
      g.letters = g.letters.map((l) => (l.id === p.letter.id ? p.letter : l));
      scanBeep();
      p.mode = 'stick';
    } else if (p.mode === 'stick' && (input.tapped('Digit1') || input.tapped('Numpad1'))) {
      takeBeep();
      p.mode = 'type';
    } else if (p.mode === 'type') {
      if (input.tapped('Backspace')) p.typed = p.typed.slice(0, -1);
      const c = typedChar();
      if (c && p.typed.length < 40) p.typed += c;
      if (!enter || !p.typed.trim()) return;
      const result = attempt(p.letter, p.typed, p.tries);
      if (result === 'sent') {
        // Posted for your promise to the postmaster (D159), nobody pays you.
        const letters = p.free ? g.letters.map((l) => ({ ...l, pay: 0 })) : g.letters, left = g.letters.filter((l) => l.id !== p.letter.id);
        Object.assign(g, sent({ purse: g.purse, reputation: g.reputation, letters }, p.letter.id), { letters: left });
        if (p.free) core.postedFree();
        tillDone();
        p.mode = 'done';
      } else if (result === 'retry') {
        p.tries += 1;
        p.typed = '';
        beep({ freq: 220, length: 0.15, type: 'sawtooth', gain: 0.04 });
      } else {
        // Lost: no pay, a bonk, but your reputation is left alone (D84).
        g.letters = g.letters.filter((l) => l.id !== p.letter.id);
        p.mode = 'lost';
        p.t = 0;
        beep({ freq: 140, length: 0.3, type: 'sawtooth', gain: 0.06 });
      }
    } else if (['done', 'lost', 'kept'].includes(p.mode) && enter) {
      if (carried.length) Object.assign(p, { mode: 'pick', index: 0, letter: null, typed: '', tries: 0 });
      else leave();
    }
  }

  // The caravan desk types a search the same way (D114).
  core.typedChar = typedChar;

  return {
    update: { post: updatePost },
    draw: {
      post: () => drawPost(ctx, {
        post: g.post, carried: carriedLetters(), character: g.character, look: core.myLook(), purse: g.purse, view: VIEW, t: g.clock, free: core.freePost(), posted: core.lettersPosted(),
      }),
    },
    click: {},
  };
}
