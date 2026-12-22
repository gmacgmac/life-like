// The office (job screen and interview) and a shift at the till. Drawing only: the rules are
// in engine/office.js and engine/calculator.js.

import { drawCharacter } from '../art/character.js';
import { drawProduct } from '../art/product.js';
import { lookFromSeed } from '../art/looks.js';
import { drawSpeech, drawGroundShadow } from '../art/effects.js';
import { money } from '../engine/catalogue.js';
import { MAX_MISTAKES, SHIFT_CUSTOMERS, LUNCH_SECONDS, lunchMinutesLeft } from '../engine/office.js';
import { JOBS, BOSS_LOOK, BODYGUARD_LOOK, INTERVIEWER_LOOK, LUNCH_MENU } from '../../data/jobs.js';
import { panel } from './hud.js';
import { tummy, paper } from './card.js';
import { drawSorting } from './sorting.js';
import { drawStacking } from './stacking.js';
import { drawDeliveries } from './deliveries.js';
import { drawTraining } from './training.js';
import { drawBaking } from './bakery.js';
import { drawVanRound } from './van.js';

const INK = '#2B2620';
const MUTED = '#6B6257';
const GOOD = '#1F7A5A';
const BAD = '#B5392F';
const FONT = 'ui-sans-serif, system-ui, sans-serif';
const FLOOR = 430;

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, s, x, y, { size = 14, weight = 400, colour = INK, align = 'left' } = {}) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
  ctx.textAlign = 'left';
}

// A numbered list of choices, the chosen one highlighted. Used for jobs, answers and sayings.
export function choices(ctx, items, index, x, y, w, { row = 34, label = (c) => c.text, muted = () => false } = {}) {
  items.forEach((c, i) => {
    const ry = y + i * row;
    const on = i === index;
    ctx.fillStyle = on ? '#FFF1C8' : 'rgba(255,255,255,0.7)';
    roundRect(ctx, x, ry, w, row - 6, 8); ctx.fill();
    if (on) { ctx.strokeStyle = '#C89A2A'; ctx.lineWidth = 2; ctx.stroke(); }
    text(ctx, String(i + 1), x + 16, ry + row / 2 + 2, { size: 13, weight: 700, colour: MUTED });
    text(ctx, label(c), x + 38, ry + row / 2 + 2, { size: 14, weight: on ? 600 : 400, colour: muted(c) ? MUTED : INK });
  });
}

// Inside the tower: a lift on one wall, and interviewers at their tables.
function officeRoom(ctx, view, t) {
  ctx.fillStyle = '#E9EEF2';
  ctx.fillRect(0, 0, view.width, FLOOR);
  ctx.fillStyle = '#C9D3DB';
  ctx.fillRect(0, FLOOR, view.width, view.height - FLOOR);
  ctx.fillStyle = '#B4C0CA';
  ctx.fillRect(0, FLOOR - 6, view.width, 6);
  // Big windows looking out over the town, far below.
  for (let i = 0; i < 4; i++) {
    const wx = 230 + i * 180;
    ctx.fillStyle = '#BFD8EA';
    ctx.fillRect(wx, 60, 150, 170);
    ctx.fillStyle = '#9FB8CC';
    for (let b = 0; b < 5; b++) ctx.fillRect(wx + 8 + b * 28, 180 - ((b * 37 + i * 11) % 60), 20, 50 + ((b * 37 + i * 11) % 60));
    ctx.strokeStyle = '#8A99A6'; ctx.lineWidth = 4;
    ctx.strokeRect(wx, 60, 150, 170);
  }
  // The lift, with its floor number counting.
  ctx.fillStyle = '#A8B2BA';
  ctx.fillRect(40, FLOOR - 250, 130, 250);
  ctx.fillStyle = '#C8D0D6';
  ctx.fillRect(50, FLOOR - 230, 54, 230);
  ctx.fillRect(108, FLOOR - 230, 54, 230);
  ctx.fillStyle = '#2B2B2E';
  ctx.fillRect(80, FLOOR - 270, 50, 18);
  text(ctx, `${1 + Math.floor(t / 2) % 12}  ▲`, 105, FLOOR - 256, { size: 12, weight: 700, colour: '#FFB54A', align: 'center' });
  text(ctx, 'LIFT', 105, FLOOR - 236, { size: 10, weight: 700, colour: '#5E6A74', align: 'center' });
}

// A desk with a front panel, so whoever sits behind it shows from the waist up.
function desk(ctx, x, w = 220) {
  ctx.fillStyle = '#6E523A';
  ctx.fillRect(x + 6, FLOOR - 80, w - 12, 80);
  ctx.fillStyle = '#8C6A4A';
  ctx.fillRect(x, FLOOR - 92, w, 14);
  ctx.fillStyle = '#2B2B2E';
  ctx.fillRect(x + 14, FLOOR - 128, 46, 32);
  ctx.fillRect(x + 34, FLOOR - 96, 6, 6);
}

// Sitting is drawn as standing lower down, behind the desk, cut off at the floor.
function seated(ctx, look, x, t) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, 2000, FLOOR); ctx.clip();
  drawCharacter(ctx, look, { x, y: FLOOR + 22, height: 190, facing: -1, pose: { breath: t * 2 + x } });
  ctx.restore();
}

// Interview questions and the boss telling you off: the shared speech bubble, a size up.
export const bubble = (ctx, x, y, words, { max = 300, cross = false } = {}) =>
  drawSpeech(ctx, x, y, words, { max, cross, size: 14, weight: 600 });

export function drawOffice(ctx, { office, look: mine, job, view, t, uniformLook }) {
  officeRoom(ctx, view, t);
  const interviewerX = 660;
  const playerX = office.mode === 'jobs' ? 300 : 450;
  seated(ctx, INTERVIEWER_LOOK, interviewerX, t);
  desk(ctx, 560, 200);
  // A second table further along, with someone else being interviewed.
  seated(ctx, lookFromSeed(4242), 900, t);
  desk(ctx, 830, 120);
  drawCharacter(ctx, lookFromSeed(777), { x: 790, y: FLOOR + 4, height: 186, facing: 1, pose: { breath: t * 2 + 3 } });

  const look = office.mode === 'result' && office.passed ? uniformLook : mine;
  drawGroundShadow(ctx, playerX, FLOOR + 4, 27, 0.22);
  drawCharacter(ctx, look, { x: playerX, y: FLOOR + 4, height: 196, facing: 1, pose: { breath: t * 2 } });

  if (office.mode === 'jobs') jobScreen(ctx, office, job, view);
  else if (office.mode === 'interview') {
    const q = office.questions[office.q];
    bubble(ctx, interviewerX + 40, FLOOR - 186, q.ask, { max: 340 });
    // Your answers, up in the corner clear of everybody.
    panel(ctx, 140, 24, 390, 64 + q.answers.length * 34);
    text(ctx, `Question ${office.q + 1} of ${office.questions.length}: your answer`, 156, 48, { size: 13, weight: 600, colour: MUTED });
    choices(ctx, q.answers, office.index, 152, 60, 366);
    text(ctx, '↑ ↓ or a number to choose  ·  Enter to answer', 335, 76 + q.answers.length * 34, { size: 11, colour: MUTED, align: 'center' });
  } else if (office.mode === 'result') {
    const { name, counter, place } = office.job;
    // A counter or a job abroad has nothing on shelves, so there is no staff discount to mention.
    const perk = counter || place ? 'Wear your uniform at work.' : 'Wear your uniform at work, and you pay half price there.';
    bubble(ctx, interviewerX + 40, FLOOR - 186, office.passed
      ? `You're hired! Welcome to ${name}. ${perk}`
      : 'Sorry, not this time. You can try again!', { max: 360 });
    paper(ctx, view, view.height - 68, office.passed ? (place ? `Enter: back outside  ·  press Enter at ${name} to work a shift`
      : `Enter: back to the street  ·  go to work at the ${counter ? 'post office' : 'shop'} door`)
      : 'Enter: try again  ·  Esc: leave', { least: 440 });
  }
}

// The computer screen where you choose which job to apply for.
function jobScreen(ctx, office, job, view) {
  const w = 460;
  const h = 64 + JOBS.length * 38;
  const x = view.width - w - 40;
  const y = 40;
  ctx.fillStyle = '#2B2B2E';
  roundRect(ctx, x - 12, y - 12, w + 24, h + 24, 14); ctx.fill();
  ctx.fillStyle = '#F4F8FB';
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  text(ctx, 'Which job would you like?', x + 20, y + 32, { size: 18, weight: 600 });
  choices(ctx, JOBS, office.index, x + 14, y + 48, w - 28, {
    row: 38,
    label: (j) => j.open
      ? `${j.name}${job?.id === j.id ? '   (your job)' : `   ·  ${j.questions} questions`}`
      : `${j.name}   ·  coming soon`,
    muted: (j) => !j.open,
  });
  text(ctx, '↑ ↓ to choose  ·  Enter to apply  ·  Esc to leave', view.width / 2, view.height - 18, { size: 12, colour: MUTED, align: 'center' });
}

// The calculator's buttons, shared by the drawing and by clicks so they always line up.
const CALC = { x: 304, y: 12, w: 214 };
const GRID = [['7', '8', '9', '*'], ['4', '5', '6', '-'], ['1', '2', '3', '+'], ['0', '.', 'C', '=']];
const SHOWN = { '*': '×', '-': '−', '+': '+', '=': '=', C: 'C' };
export function calcButtons() {
  const out = [];
  GRID.forEach((row, r) => row.forEach((key, c) => out.push({
    key, label: SHOWN[key] ?? key, x: CALC.x + 10 + c * 50, y: CALC.y + 108 + r * 40, w: 44, h: 34,
  })));
  out.push({ key: 'give', label: 'Give change  (Space)', x: CALC.x + 10, y: CALC.y + 270, w: 194, h: 34 });
  return out;
}

function calculator(ctx, calc, canGive) {
  ctx.fillStyle = '#3A3F47';
  roundRect(ctx, CALC.x, CALC.y, CALC.w, 314, 14); ctx.fill();
  // The key, so the shortcuts never have to be remembered (D77).
  ctx.fillStyle = '#FFF4C8';
  roundRect(ctx, CALC.x + 8, CALC.y + 8, CALC.w - 16, 46, 7); ctx.fill();
  text(ctx, 'Q = ×    W = +    E = −', CALC.x + CALC.w / 2, CALC.y + 26, { size: 12, weight: 700, align: 'center' });
  text(ctx, 'Enter = equals    ⌫ = clear', CALC.x + CALC.w / 2, CALC.y + 45, { size: 12, weight: 600, colour: MUTED, align: 'center' });
  ctx.fillStyle = '#C8E6C9';
  ctx.fillRect(CALC.x + 10, CALC.y + 62, CALC.w - 20, 38);
  const pending = calc.op ? `${calc.acc} ${SHOWN[calc.op]}` : '';
  text(ctx, pending, CALC.x + 18, CALC.y + 76, { size: 11, colour: '#4A6A4C' });
  text(ctx, calc.display, CALC.x + CALC.w - 18, CALC.y + 93, { size: 22, weight: 700, colour: '#1E3A20', align: 'right' });
  for (const b of calcButtons()) {
    const give = b.key === 'give';
    ctx.fillStyle = give ? (canGive ? '#1F7A4F' : '#5A6068') : /[0-9.]/.test(b.key) ? '#F2EFE8' : '#E8A33A';
    roundRect(ctx, b.x, b.y, b.w, b.h, 7); ctx.fill();
    text(ctx, b.label, b.x + b.w / 2, b.y + 23, {
      size: give ? 13 : 17, weight: 700, colour: give ? '#FFFFFF' : INK, align: 'center',
    });
  }
}

export function shopWall(ctx, view, colour) {
  ctx.fillStyle = '#EDE6D8';
  ctx.fillRect(0, 0, view.width, FLOOR);
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, view.width, 8);
  ctx.fillStyle = '#D8CFBE';
  ctx.fillRect(0, FLOOR, view.width, view.height - FLOOR);
  ctx.fillStyle = '#DCD2BE';
  ctx.fillRect(0, FLOOR - 20, view.width, 20);
}

// The suitcase the bodyguard carries for the boss.
function suitcase(ctx, x, y) {
  ctx.fillStyle = '#6B4A33';
  roundRect(ctx, x, y, 40, 30, 4); ctx.fill();
  ctx.strokeStyle = '#3E2A1C'; ctx.lineWidth = 2;
  ctx.strokeRect(x + 14, y - 7, 12, 7);
  ctx.fillStyle = '#D9B468';
  ctx.fillRect(x + 6, y + 6, 4, 4); ctx.fillRect(x + 30, y + 6, 4, 4);
}

const BELT = 366;

// How a thank-you sounds in each customer's language (D136).
const THANKS = { france: 'Merci!', spain: '¡Gracias!', italy: 'Grazie!', england: 'Thank you!' };

export function drawWork(ctx, { work, job, look, view, t, hunger, day, energy, time, cash = money }) {
  if (work.lunch) { drawLunch(ctx, { lunch: work.lunch, look, view, t, hunger, day, energy, time }); return; }
  const screen = { sort: drawSorting, van: drawVanRound, bake: drawBaking, stack: drawStacking, deliveries: drawDeliveries, train: drawTraining }[work.kind];
  if (screen) {
    screen(ctx, { work, job, look, view, t });
    if (work.bell) bellPanel(ctx, work.bell, view, cash);
    return;
  }
  const c = work.customer;
  shopWall(ctx, view, work.signColour);

  // The customer, then the belt with what they are buying, then you behind the till.
  if (c) {
    drawGroundShadow(ctx, 110, FLOOR + 4, 26, 0.2);
    drawCharacter(ctx, lookFromSeed(c.look), { x: 110, y: FLOOR + 4, height: 186, facing: 1, pose: { breath: t * 2 } });
  }
  ctx.fillStyle = '#BFA887';
  ctx.fillRect(180, BELT + 6, 470, FLOOR - BELT - 6);
  ctx.fillStyle = '#44464B';
  ctx.fillRect(186, BELT - 6, 360, 8);
  ctx.fillStyle = '#9C8768';
  ctx.fillRect(556, BELT - 86, 84, 86);
  ctx.fillStyle = '#2B2B2E';
  ctx.fillRect(564, BELT - 78, 68, 40);
  if (c) {
    const running = c.items.slice(0, work.scanned).reduce((n, i) => n + i.price, 0);
    text(ctx, 'TOTAL', 570, BELT - 64, { size: 9, weight: 700, colour: '#7FD4A8' });
    text(ctx, cash(Math.round(running * 100) / 100), 627, BELT - 46, { size: 14, weight: 700, colour: '#7FD4A8', align: 'right' });
    c.items.forEach((item, i) => {
      const done = i < work.scanned;
      const x = done ? 520 - (work.scanned - 1 - i) * 56 : 220 + (i - work.scanned) * 60;
      drawProduct(ctx, item.product, x, BELT - 6, 1.4);
      if (done) text(ctx, cash(item.price), x, BELT + 22, { size: 11, weight: 700, align: 'center' });
    });
  }

  drawGroundShadow(ctx, 690, FLOOR + 4, 27, 0.24);
  drawCharacter(ctx, look, { x: 690, y: FLOOR + 4, height: 196, facing: -1, pose: { breath: t * 2 } });

  // The boss shakes when cross; the bodyguard just stands there holding the case.
  const cross = work.scold?.t > 0;
  const shake = cross ? Math.sin(t * 40) * 3 : 0;
  // As Boss (D138) you run the place: the old boss and the bodyguard step aside.
  if (!job.boss) {
    drawCharacter(ctx, BOSS_LOOK, { x: 800 + shake, y: FLOOR + 4, height: 192, facing: -1, pose: { breath: t * 2 }, mood: cross ? 'cross' : undefined });
    drawCharacter(ctx, BODYGUARD_LOOK, { x: 892, y: FLOOR + 4, height: 192, facing: -1, pose: { breath: t * 2 + 2 } });
    suitcase(ctx, 900, FLOOR - 96);
  }
  if (cross) bubble(ctx, job.boss ? 690 : 800, 200, work.scold.text, { max: 300, cross: true });
  else if (c && work.phase === 'greet') bubble(ctx, 120, 210, `${c.greeting.word}!`, { max: 200 });
  else if (c && work.taught) bubble(ctx, 120, 210, work.taught.english ? `I'm from England: we say "${work.taught.word}"!`
    : `Here we say "${work.taught.word}"!`, { max: 230 });
  else if (c && work.phase === 'pay') bubble(ctx, 120, 210, `Here's ${cash(c.paidWith)}!`, { max: 200 });
  else if (c && work.thanks > 0) bubble(ctx, 120, 210, work.abroad ? `${THANKS[c.greeting?.from] ?? 'Thank you!'} Here's a ${cash(1)} tip` : 'Thank you!', { max: 230 });

  calculator(ctx, work.calc, work.phase === 'pay');

  panel(ctx, 16, 14, 272, 100);
  text(ctx, `${job.name}${job.rank && job.rank !== 'Staff' ? ` (${job.rank})` : ''}  ·  Customer ${Math.min(work.served + 1, SHIFT_CUSTOMERS)} of ${SHIFT_CUSTOMERS}`, 32, 40, { size: 15, weight: 600 });
  text(ctx, `Mistakes: ${job.mistakes} of ${MAX_MISTAKES}`, 32, 64, { size: 13, weight: 600, colour: job.mistakes >= 7 ? BAD : MUTED });
  const s = Math.floor(work.seconds);
  text(ctx, `Time: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 32, 86, { size: 13, colour: MUTED });
  text(ctx, work.abroad ? `Tips: ${cash(work.tips)}  ·  Esc: go home early` : 'Esc: go home early (half pay)', 32, 106, { size: 11, colour: MUTED });

  workPrompt(ctx, work, view, cash);
  if (work.bell) bellPanel(ctx, work.bell, view, cash);
}

function workPrompt(ctx, work, view, cash) {
  const c = work.customer;
  if (!c || work.bell) return;
  const y = FLOOR + 14;
  if (work.phase === 'greet') {
    panel(ctx, 180, y - 30, 600, 26);
    text(ctx, 'Say hello back in their language: pick the right word', 480, y - 12, { size: 13, weight: 600, align: 'center' });
    choices(ctx, c.greeting.choices.map((w) => ({ text: w })), work.index, 180, y - 4, 600, { row: 32 });
  } else if (work.phase === 'scan') {
    panel(ctx, 180, y, 600, 40);
    text(ctx, `Press Space to scan the next thing  (${c.items.length - work.scanned} left)`, 480, y + 26, { size: 15, weight: 600, align: 'center' });
  } else if (work.phase === 'say') {
    choices(ctx, c.saying, work.index, 180, y - 4, 600, { row: 32 });
  } else if (work.phase === 'pay') {
    panel(ctx, 150, y, 660, 58);
    text(ctx, `The total is ${cash(c.total)}. They gave you ${cash(c.paidWith)}.`, 480, y + 24, { size: 15, weight: 600, align: 'center' });
    text(ctx, 'Work out the change on the calculator, then press Space to give it.', 480, y + 46, { size: 13, colour: MUTED, align: 'center' });
  }
}

function bellPanel(ctx, bell, view, cash = money) {
  ctx.fillStyle = 'rgba(28, 24, 18, 0.45)';
  ctx.fillRect(0, 0, view.width, view.height);
  const news = bell.car ? { text: '🚙 The post office gives you your own car!', good: true }
    : bell.trained ? trainedNews(bell.trained) : bell.promo ? promoNews(bell.promo) : null;
  const w = 580, h = news ? 284 : 250;
  const x = view.width / 2 - w / 2, y = view.height / 2 - h / 2;
  ctx.fillStyle = '#FFFDF7';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  // Only the home bell carries pay, so each set of lines is built only for its own bell.
  const lines = {
    lunch: () => ['Ding ding! Lunch time!', 'Off to the cafeteria for 15 minutes.', `${bell.left} more ${bell.noun} after lunch.`],
    home: () => ['Ding ding! Home time!', `You worked ${bell.rating === 'great' ? 'really well' : bell.rating === 'good' ? 'at a good pace' : 'lazily'}.`,
      bell.tips ? `You get paid ${cash(bell.pay)}, and ${cash(bell.tips)} in tips.` : `You get paid ${cash(bell.pay)}.`],
    fired: () => ['You lost the job!', 'That was ten mistakes. The boss is very cross.', 'No pay today. Try the office for another job.'],
  }[bell.kind]();
  if (bell.kind !== 'fired') handbell(ctx, view.width / 2, y + 14, bell.t ?? 0);
  const top = bell.kind === 'fired' ? y + 50 : y + 110;
  text(ctx, lines[0], view.width / 2, top, { size: 24, weight: 700, colour: bell.kind === 'fired' ? BAD : GOOD, align: 'center' });
  text(ctx, lines[1], view.width / 2, top + 38, { size: 15, align: 'center' });
  text(ctx, lines[2], view.width / 2, top + 64, { size: 16, weight: 600, align: 'center' });
  // A step up or down the ladder (D138), told by the boss at home time.
  // Training news (D140) comes first; a step down while training is told by the toast.
  if (news) text(ctx, news.text, view.width / 2, top + 98, { size: 16, weight: 700, colour: news.good ? GOOD : BAD, align: 'center' });
  const extra = bell.note ?? bell.hint;
  if (extra) text(ctx, extra, view.width / 2, y + h - 48, { size: 12, weight: 600, colour: BAD, align: 'center' });
  text(ctx, 'Press Enter', view.width / 2, y + h - 22, { size: 13, colour: MUTED, align: 'center' });
}

const promoNews = (promo) => (promo.change === 'up'
  ? { text: `🎉 You've been promoted to ${promo.rank}! £10 more a shift.`, good: true }
  : { text: `Four lazy shifts in a row: you're back to ${promo.rank}.`, good: false });

const trainedNews = (t) => (t.trained
  ? { text: `🎓 ${t.name} is trained! £${t.bonus} bonus, and a helper.`, good: true }
  : { text: `${t.name} has had ${t.job.trainShifts} of 3 training shifts.`, good: true });

// A gold handbell hung from its handle, swinging hard when rung and settling to a sway.
function handbell(ctx, cx, top, since) {
  const swing = Math.sin(since * 11) * (0.08 + 0.45 * Math.exp(-since * 1.6));
  ctx.save();
  ctx.translate(cx, top);
  ctx.rotate(swing);
  ctx.fillStyle = '#6B4A33';
  roundRect(ctx, -5, 0, 10, 18, 4); ctx.fill();
  ctx.fillStyle = '#E2AE3A';
  ctx.beginPath();
  ctx.moveTo(-6, 18);
  ctx.bezierCurveTo(-22, 20, -22, 52, -30, 62);
  ctx.lineTo(30, 62);
  ctx.bezierCurveTo(22, 52, 22, 20, 6, 18);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#C98F22';
  roundRect(ctx, -32, 60, 64, 7, 3); ctx.fill();
  ctx.fillStyle = '#F5D27A';
  ctx.fillRect(-12, 26, 4, 26);
  // The clapper lags the bell, so it shows below the rim on the swing.
  ctx.fillStyle = '#7A5A1E';
  ctx.beginPath(); ctx.arc(-swing * 18, 72, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// The staff cafeteria at lunch: tables, a serving counter with today's food, and a wall clock
// counting down the break.
const SERVER_LOOK = 70417;
const DINERS = [
  { seed: 5113, x: 76, facing: 1, food: 0 },
  { seed: 90211, x: 164, facing: -1, food: 1 },
  { seed: 33870, x: 256, facing: 1, food: 2 },
  { seed: 61442, x: 344, facing: -1, food: 3 },
];
const CHATTER = ['Busy morning?', 'This soup is yummy!', 'Only three more customers!', 'Love your uniform!', 'The boss is cross today.'];
function drawLunch(ctx, { lunch, look, view, t, hunger, day, energy, time }) {
  ctx.fillStyle = '#F3E9D6';
  ctx.fillRect(0, 0, view.width, FLOOR);
  for (let i = 0; i * 40 < view.width; i++) {
    for (let j = 0; FLOOR + j * 40 < view.height; j++) {
      ctx.fillStyle = (i + j) % 2 ? '#E2D6BF' : '#D3C4A8';
      ctx.fillRect(i * 40, FLOOR + j * 40, 40, 40);
    }
  }
  ctx.fillStyle = '#C9563C';
  ctx.fillRect(0, 0, view.width, 8);
  text(ctx, 'STAFF CAFETERIA', 480, 52, { size: 22, weight: 800, colour: '#C9563C', align: 'center' });

  lunchClock(ctx, 480, 136, lunch.left);

  // Co-workers on lunch too, drawn before the tables so the table tops hide their laps.
  for (const d of DINERS) {
    drawCharacter(ctx, lookFromSeed(d.seed), { x: d.x, y: FLOOR + 6, height: 150, facing: d.facing, pose: { breath: t * 2 + d.x } });
  }
  // Round tables with a stool each side.
  for (const tx of [120, 300]) {
    ctx.fillStyle = '#8C6A4A';
    for (const sx of [-44, 44]) ctx.fillRect(tx + sx - 12, FLOOR - 34, 24, 34);
    ctx.fillStyle = '#6E523A';
    ctx.fillRect(tx - 5, FLOOR - 70, 10, 70);
    ctx.fillStyle = '#B88A5A';
    ctx.beginPath(); ctx.ellipse(tx, FLOOR - 72, 56, 12, 0, 0, Math.PI * 2); ctx.fill();
  }

  for (const d of DINERS) drawProduct(ctx, LUNCH_MENU[d.food], d.x + d.facing * 22, FLOOR - 78, 1.1);

  // The server stands behind the counter, so the counter is drawn over her.
  drawCharacter(ctx, lookFromSeed(SERVER_LOOK), { x: 880, y: FLOOR - 10, height: 180, facing: -1, pose: { breath: t * 2 } });
  ctx.fillStyle = '#B9BFC4';
  ctx.fillRect(600, FLOOR - 100, 340, 14);
  ctx.fillStyle = '#9AA1A7';
  ctx.fillRect(606, FLOOR - 86, 328, 86);
  LUNCH_MENU.forEach((food, i) => drawProduct(ctx, food, 640 + i * 60, FLOOR - 100, 1.8));

  drawGroundShadow(ctx, 540, FLOOR + 4, 26, 0.22);
  drawCharacter(ctx, look, { x: 540, y: FLOOR + 4, height: 190, facing: 1, pose: { breath: t * 2 } });

  // On the right, clear of the menu.
  ctx.save();
  ctx.translate(view.width - 282, 0);
  tummy(ctx, 16, { hunger, day, energy, time });
  ctx.restore();

  if (lunch.ate) {
    // With the menu put away there is room for the co-workers to chat, a new line every few
    // seconds.
    const n = Math.floor(t / 3);
    if (n % 2 === 0) bubble(ctx, DINERS[n % DINERS.length].x, FLOOR - 170, CHATTER[n % CHATTER.length], { max: 170 });
    bubble(ctx, 540, FLOOR - 196, `Yum! Lovely ${lunch.ate.name.toLowerCase()}!`, { max: 260 });
    panel(ctx, 280, FLOOR + 20, 400, 44);
    text(ctx, 'Rest until the clock runs out, or press Enter to go back early', 480, FLOOR + 47, { size: 13, weight: 600, align: 'center' });
    return;
  }
  bubble(ctx, 860, FLOOR - 206, 'What would you like? It is free for staff!', { max: 200 });
  const options = [
    ...LUNCH_MENU.map((f) => ({ text: `${f.name}   ·   tummy +${f.fill}` })),
    { text: 'No thanks, back to work' },
  ];
  panel(ctx, 16, 84, 330, 196);
  text(ctx, 'Lunch menu', 30, 108, { size: 14, weight: 700 });
  choices(ctx, options, lunch.index, 24, 118, 314, { row: 30 });
  text(ctx, '↑ ↓ or a number  ·  Enter to choose', 181, 272, { size: 11, colour: MUTED, align: 'center' });
}

// A wall clock: the red slice is the lunch break left, a quarter of the clock face for 15
// minutes, shrinking as the minutes go.
function lunchClock(ctx, cx, cy, secondsLeft) {
  const r = 44;
  const minutes = lunchMinutesLeft(secondsLeft);
  const share = Math.max(0, secondsLeft) / LUNCH_SECONDS;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2B2620'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = 'rgba(201, 86, 60, 0.35)';
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, r - 6, -Math.PI / 2, -Math.PI / 2 + share * (Math.PI / 2));
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillStyle = '#2B2620';
    ctx.beginPath(); ctx.arc(cx + Math.sin(a) * (r - 10), cy - Math.cos(a) * (r - 10), 2.5, 0, Math.PI * 2); ctx.fill();
  }
  const hand = -Math.PI / 2 + share * (Math.PI / 2);
  ctx.strokeStyle = '#2B2620'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hand) * (r - 14), cy + Math.sin(hand) * (r - 14)); ctx.stroke();
  ctx.lineCap = 'butt';
  text(ctx, `${minutes} minute${minutes === 1 ? '' : 's'} of lunch left`, cx, cy - r - 10, { size: 15, weight: 700, align: 'center' });
}
