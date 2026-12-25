// Inside the post office: the letter you are posting, the counter, and the person who types
// the address in. Drawing only; the rules are in engine/post.js.

import { drawCharacter } from '../art/character.js';
import { lookFromSeed } from '../art/looks.js';
import { drawGroundShadow, drawShoveMark } from '../art/effects.js';
import { money } from '../engine/catalogue.js';
import { DISTANCES, STAMP_PRICE, REPUTATION_FOR_LETTER, REPUTATION_FOR_KEEPING } from '../engine/post.js';
import { LETTERS_TO_POST } from '../engine/story.js';
import { panel } from './hud.js';
import { roundRect, text, choices, bubble } from './office.js';

const INK = '#2B2620';
const MUTED = '#6B6257';
export const HAND = "'Bradley Hand', 'Segoe Print', 'Chalkboard SE', 'Comic Sans MS', cursive";
const FLOOR = 430;
const CLERK_X = 790;
const PLAYER_X = 420;

const CLERK = {
  skin: 'brown', hair: 'black', hairStyle: 'afro',
  top: 'jacket', topColour: 'red', trimColour: 'white',
  legs: 'trousers', legColour: 'navy', shoes: 'flat', shoeColour: 'black',
  height: 1, build: 1, extras: ['glasses'], extraColour: 'black',
};

const label = (l, free) => `${l.address}   ·  ${l.distance === 'near' ? 'nearby' : l.distance === 'van' ? 'van' : 'plane'}  ·  ${free ? 'for free' : money(l.pay)}`;

function room(ctx, view) {
  ctx.fillStyle = '#F3E6D6';
  ctx.fillRect(0, 0, view.width, FLOOR);
  ctx.fillStyle = '#A8232A';
  ctx.fillRect(0, 0, view.width, 10);
  ctx.fillRect(0, FLOOR - 140, view.width, 6);
  ctx.fillStyle = '#C9B9A2';
  ctx.fillRect(0, FLOOR, view.width, view.height - FLOOR);
  // A big red postbox by the wall, where the posted letters go.
  ctx.fillStyle = '#C0262E';
  roundRect(ctx, 880, FLOOR - 150, 60, 150, 14); ctx.fill();
  ctx.fillStyle = '#2B2B2E';
  ctx.fillRect(892, FLOOR - 112, 36, 6);
  ctx.fillStyle = '#E8C46A';
  ctx.fillRect(898, FLOOR - 92, 24, 10);
}

// The counter, with its glass screen and the computer the address is typed into.
function counter(ctx, typed, showScreen) {
  ctx.fillStyle = '#7A5A3E';
  ctx.fillRect(560, FLOOR - 80, 300, 80);
  ctx.fillStyle = '#9C7A58';
  ctx.fillRect(552, FLOOR - 88, 316, 12);
  ctx.fillStyle = 'rgba(200, 225, 240, 0.35)';
  ctx.fillRect(560, FLOOR - 270, 300, 182);
  ctx.strokeStyle = '#8A99A6'; ctx.lineWidth = 3;
  ctx.strokeRect(560, FLOOR - 270, 300, 182);
  if (!showScreen) return;
  ctx.fillStyle = '#2B2B2E';
  ctx.fillRect(590, FLOOR - 146, 150, 58);
  ctx.fillStyle = '#7FD4A8';
  ctx.font = `600 11px ui-monospace, Menlo, monospace`;
  ctx.textAlign = 'left';
  const shown = typed.length > 20 ? `…${typed.slice(-19)}` : typed;
  ctx.fillText('ADDRESS:', 598, FLOOR - 128);
  ctx.fillText(shown, 598, FLOOR - 110);
}

// The letter, big, so the sticker is easy to read and copy.
function letterCard(ctx, letter, free) {
  const x = 30, y = 30, w = 340, h = 200;
  ctx.fillStyle = 'rgba(40, 34, 26, 0.15)';
  roundRect(ctx, x + 4, y + 5, w, h, 8); ctx.fill();
  ctx.fillStyle = '#FFFDF4';
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = '#D8CDB8'; ctx.lineWidth = 2; ctx.stroke();
  // The stamp corner: dashed until the stamp is on.
  if (letter.stamped) {
    ctx.fillStyle = '#C0262E';
    ctx.fillRect(x + w - 66, y + 14, 50, 58);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + w - 60, y + 20, 38, 46);
    ctx.fillStyle = '#C0262E';
    ctx.beginPath(); ctx.arc(x + w - 41, y + 40, 10, 0, Math.PI * 2); ctx.fill();
    text(ctx, '50p', x + w - 41, y + 62, { size: 10, weight: 700, colour: '#C0262E', align: 'center' });
  } else {
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#B8AC96';
    ctx.strokeRect(x + w - 66, y + 14, 50, 58);
    ctx.setLineDash([]);
    text(ctx, 'stamp', x + w - 41, y + 48, { size: 10, colour: MUTED, align: 'center' });
  }
  // The address sticker.
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, x + 30, y + 92, w - 60, 64, 6); ctx.fill();
  ctx.strokeStyle = '#E2D8C4'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.font = `700 21px ${HAND}`;
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.fillText(letter.address, x + w / 2, y + 132);
  ctx.textAlign = 'left';
  text(ctx, `${DISTANCES[letter.distance].label}  ·  ${free ? 'for free' : `pays ${money(letter.pay)}`}`, x + w / 2, y + 184, { size: 12, colour: MUTED, align: 'center' });
}

export function drawPost(ctx, { post, carried, character, look, purse, view, t, free = false, posted = 0 }) {
  room(ctx, view);
  drawCharacter(ctx, CLERK, { x: CLERK_X, y: FLOOR + 4, height: 192, facing: -1, pose: { breath: t * 2 } });
  counter(ctx, post.typed ?? '', post.mode === 'type');

  // Losing the letter: its owner comes in, cross, and bonks you (D84).
  const lost = post.mode === 'lost';
  const tilt = lost ? Math.sin(Math.min(1, post.t * 3) * Math.PI) * 0.18 : 0;
  drawGroundShadow(ctx, PLAYER_X, FLOOR + 6, 27, 0.24);
  ctx.save();
  ctx.translate(PLAYER_X, FLOOR);
  ctx.rotate(tilt);
  ctx.translate(-PLAYER_X, -FLOOR);
  drawCharacter(ctx, look, { x: PLAYER_X, y: FLOOR + 6, height: 196, facing: 1, pose: { breath: t * 2 },
    ...(lost && { mood: 'hungry', busy: true }) });   // a hungry face is a sorry one
  ctx.restore();
  if (lost) {
    drawCharacter(ctx, lookFromSeed(post.letter.look), { x: PLAYER_X - 90, y: FLOOR + 6, height: 186, facing: 1, pose: { breath: t * 3 }, mood: 'cross' });
    drawShoveMark(ctx, PLAYER_X - 10, FLOOR - 196, 0.8);
    bubble(ctx, PLAYER_X - 90, FLOOR - 200, 'You lost my letter! *bonk*', { max: 240, cross: true });
  }

  if (post.mode === 'kept') openedLetter(ctx, post.inside);
  else if (post.letter && !lost) letterCard(ctx, post.letter, post.free);
  const say = (words, cross = false) => bubble(ctx, CLERK_X - 10, FLOOR - 206, words, { max: 300, cross });

  if (post.mode === 'pick') {
    panel(ctx, 400, 24, 530, 64 + carried.length * 34);
    text(ctx, 'Which letter are you posting?', 416, 50, { size: 15, weight: 600 });
    choices(ctx, carried, post.index, 412, 62, 506, { label: (l) => label(l, free) });
    hint(ctx, view, character.habit === 'keepLetters'
      ? `↑ ↓ choose  ·  Enter: post it  ·  K: keep it for yourself (−${REPUTATION_FOR_KEEPING} reputation)  ·  Esc: leave`
      : '↑ ↓ to choose  ·  Enter to take it to the counter  ·  Esc to leave');
  } else if (post.mode === 'stamp') {
    say(post.free ? 'Hello! This stamp is a present, for your promise.' : `Hello! A stamp is ${money(STAMP_PRICE)}. You have ${money(purse)}.`);
    hint(ctx, view, post.message ?? (post.free ? 'Enter: take the stamp  ·  Esc: leave' : 'Enter: buy a stamp  ·  Esc: leave'));
  } else if (post.mode === 'stick') {
    say('Here is your stamp. Stick it on!');
    hint(ctx, view, 'Press 1 to stick the stamp on');
  } else if (post.mode === 'type') {
    say(post.tries ? "That's not right! Try once more." : 'Where is it going? Tell me the address on the sticker.', post.tries > 0);
    typingBox(ctx, view, post.typed, t);
  } else if (post.mode === 'done') {
    say('Thank you! It is on its way.');
    hint(ctx, view, post.free ? `Sent for free! That's ${posted} of ${LETTERS_TO_POST}. +${REPUTATION_FOR_LETTER} reputation.  Press Enter` : `Sent! You earned ${money(post.letter.pay)} and +${REPUTATION_FOR_LETTER} reputation.  Press Enter`);
  } else if (post.mode === 'kept') {
    say('Hmm. Was that letter not for posting?', true);
    hint(ctx, view, `You kept it. −${REPUTATION_FOR_KEEPING} reputation. Its owner will never get it.  Press Enter`);
  } else if (lost) {
    hint(ctx, view, 'The letter is lost. No pay this time.  Press Enter');
  }
}

function hint(ctx, view, words) {
  panel(ctx, 120, FLOOR + 30, view.width - 240, 44);
  text(ctx, words, view.width / 2, FLOOR + 58, { size: 15, weight: 600, align: 'center' });
}

// Where you type the address, with a blinking cursor so it is clear typing goes here.
function typingBox(ctx, view, typed, t) {
  const x = 120, y = FLOOR + 22, w = view.width - 240;
  panel(ctx, x, y, w, 76);
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, x + 14, y + 10, w - 28, 34, 6); ctx.fill();
  ctx.strokeStyle = '#C89A2A'; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = `600 18px ui-sans-serif, system-ui, sans-serif`;
  ctx.fillStyle = INK;
  ctx.fillText(typed, x + 26, y + 34);
  if (Math.floor(t * 2) % 2 === 0) {
    const cx = x + 28 + ctx.measureText(typed).width;
    ctx.fillRect(cx, y + 16, 2, 22);
  }
  text(ctx, 'Copy the address from the sticker  ·  Enter to send  ·  Backspace to rub out', view.width / 2, y + 64, { size: 12, colour: MUTED, align: 'center' });
}

// The letter you kept, torn open, and what was inside it.
function openedLetter(ctx, inside) {
  const x = 30, y = 30, w = 340, h = 200;
  ctx.fillStyle = 'rgba(40, 34, 26, 0.15)';
  roundRect(ctx, x + 4, y + 5, w, h, 8); ctx.fill();
  ctx.fillStyle = '#FFFDF4';
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  // The torn flap along the top.
  ctx.fillStyle = '#E8DCC4';
  ctx.beginPath();
  ctx.moveTo(x, y + 30);
  for (let i = 0; i <= 12; i++) ctx.lineTo(x + (w / 12) * i, y + (i % 2 ? 18 : 30));
  ctx.lineTo(x + w, y); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
  text(ctx, 'Inside the letter:', x + w / 2, y + 80, { size: 14, colour: MUTED, align: 'center' });
  ctx.font = `700 20px ${HAND}`;
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  const words = inside.text.split(' ');
  const half = Math.ceil(words.length / 2);
  ctx.fillText(words.slice(0, half).join(' '), x + w / 2, y + 120);
  ctx.fillText(words.slice(half).join(' '), x + w / 2, y + 148);
  ctx.textAlign = 'left';
  if (inside.money) text(ctx, `+${money(inside.money)}`, x + w / 2, y + 184, { size: 16, weight: 700, colour: '#1F7A5A', align: 'center' });
}
