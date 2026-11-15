// The office (job screen and interview) and a shift at the till. Drawing only: the rules are
// in engine/office.js and engine/calculator.js.

import { drawCharacter } from '../art/character.js';
import { drawProduct } from '../art/product.js';
import { lookFromSeed } from '../art/looks.js';
import { drawSpeech, drawGroundShadow } from '../art/effects.js';
import { money } from '../engine/catalogue.js';
import { MAX_MISTAKES, SHIFT_CUSTOMERS } from '../engine/office.js';
import { JOBS, BOSS_LOOK, BODYGUARD_LOOK, INTERVIEWER_LOOK } from '../../data/jobs.js';
import { panel } from './hud.js';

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

// A speech bubble that wraps, for interview questions and the boss telling you off.
export function bubble(ctx, x, y, words, { max = 300, cross = false } = {}) {
  ctx.font = `600 14px ${FONT}`;
  const lines = [];
  let line = '';
  for (const word of words.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max - 28 && line) { lines.push(line); line = word; } else line = next;
  }
  lines.push(line);
  const w = Math.min(max, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 28);
  const h = 16 + lines.length * 19;
  const left = Math.max(8, Math.min(x - w / 2, 952 - w));
  const top = y - h;
  ctx.fillStyle = cross ? '#FFE3DF' : '#FFFFFF';
  ctx.strokeStyle = cross ? BAD : INK;
  ctx.lineWidth = cross ? 3 : 2;
  roundRect(ctx, left, top, w, h, 12); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 7, top + h - 1); ctx.lineTo(x, top + h + 11); ctx.lineTo(x + 7, top + h - 1);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 7, top + h); ctx.lineTo(x, top + h + 11); ctx.lineTo(x + 7, top + h); ctx.stroke();
  lines.forEach((l, i) => text(ctx, l, left + w / 2, top + 24 + i * 19, { size: 14, weight: 600, colour: cross ? BAD : INK, align: 'center' }));
}

export function drawOffice(ctx, { office, character, job, view, t, uniformLook }) {
  officeRoom(ctx, view, t);
  const interviewerX = 660;
  const playerX = office.mode === 'jobs' ? 300 : 450;
  seated(ctx, INTERVIEWER_LOOK, interviewerX, t);
  desk(ctx, 560, 200);
  // A second table further along, with someone else being interviewed.
  seated(ctx, lookFromSeed(4242), 900, t);
  desk(ctx, 830, 120);
  drawCharacter(ctx, lookFromSeed(777), { x: 790, y: FLOOR + 4, height: 186, facing: 1, pose: { breath: t * 2 + 3 } });

  const look = office.mode === 'result' && office.passed ? uniformLook : character.look;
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
    const name = office.job.name;
    bubble(ctx, interviewerX + 40, FLOOR - 186, office.passed
      ? `You're hired! Welcome to ${name}. Wear your uniform at work, and you pay half price there.`
      : 'Sorry, not this time. You can try again!', { max: 360 });
    panel(ctx, view.width / 2 - 220, view.height - 74, 440, 52);
    text(ctx, office.passed ? 'Enter: back to the street  ·  go to work at your shop door'
      : 'Enter: try again  ·  Esc: leave', view.width / 2, view.height - 43, { size: 13, weight: 500, align: 'center' });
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

function shopWall(ctx, view, colour) {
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

export function drawWork(ctx, { work, job, look, view, t }) {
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
    text(ctx, money(Math.round(running * 100) / 100), 627, BELT - 46, { size: 14, weight: 700, colour: '#7FD4A8', align: 'right' });
    c.items.forEach((item, i) => {
      const done = i < work.scanned;
      const x = done ? 520 - (work.scanned - 1 - i) * 56 : 220 + (i - work.scanned) * 60;
      drawProduct(ctx, item.product, x, BELT - 6, 1.4);
      if (done) text(ctx, money(item.price), x, BELT + 22, { size: 11, weight: 700, align: 'center' });
    });
  }

  drawGroundShadow(ctx, 690, FLOOR + 4, 27, 0.24);
  drawCharacter(ctx, look, { x: 690, y: FLOOR + 4, height: 196, facing: -1, pose: { breath: t * 2 } });

  // The boss shakes when cross; the bodyguard just stands there holding the case.
  const cross = work.scold?.t > 0;
  const shake = cross ? Math.sin(t * 40) * 3 : 0;
  drawCharacter(ctx, BOSS_LOOK, { x: 800 + shake, y: FLOOR + 4, height: 192, facing: -1, pose: { breath: t * 2 } });
  drawCharacter(ctx, BODYGUARD_LOOK, { x: 892, y: FLOOR + 4, height: 192, facing: -1, pose: { breath: t * 2 + 2 } });
  suitcase(ctx, 900, FLOOR - 96);
  if (cross) bubble(ctx, 800, 200, work.scold.text, { max: 300, cross: true });
  else if (c && work.phase === 'pay') bubble(ctx, 120, 210, `Here's ${money(c.paidWith)}!`, { max: 200 });
  else if (c && work.thanks > 0) bubble(ctx, 120, 210, 'Thank you!', { max: 200 });

  calculator(ctx, work.calc, work.phase === 'pay');

  panel(ctx, 16, 14, 272, 100);
  text(ctx, `${job.name}  ·  Customer ${Math.min(work.served + 1, SHIFT_CUSTOMERS)} of ${SHIFT_CUSTOMERS}`, 32, 40, { size: 15, weight: 600 });
  text(ctx, `Mistakes: ${job.mistakes} of ${MAX_MISTAKES}`, 32, 64, { size: 13, weight: 600, colour: job.mistakes >= 7 ? BAD : MUTED });
  const s = Math.floor(work.seconds);
  text(ctx, `Time: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 32, 86, { size: 13, colour: MUTED });
  text(ctx, 'Esc: go home early (no pay)', 32, 106, { size: 11, colour: MUTED });

  workPrompt(ctx, work, view);
  if (work.bell) bellPanel(ctx, work.bell, view);
}

function workPrompt(ctx, work, view) {
  const c = work.customer;
  if (!c || work.bell) return;
  const y = FLOOR + 14;
  if (work.phase === 'scan') {
    panel(ctx, 180, y, 600, 40);
    text(ctx, `Press Space to scan the next thing  (${c.items.length - work.scanned} left)`, 480, y + 26, { size: 15, weight: 600, align: 'center' });
  } else if (work.phase === 'say') {
    choices(ctx, c.saying, work.index, 180, y - 4, 600, { row: 32 });
  } else if (work.phase === 'pay') {
    panel(ctx, 150, y, 660, 58);
    text(ctx, `The total is ${money(c.total)}. They gave you ${money(c.paidWith)}.`, 480, y + 24, { size: 15, weight: 600, align: 'center' });
    text(ctx, 'Work out the change on the calculator, then press Space to give it.', 480, y + 46, { size: 13, colour: MUTED, align: 'center' });
  }
}

function bellPanel(ctx, bell, view) {
  ctx.fillStyle = 'rgba(28, 24, 18, 0.45)';
  ctx.fillRect(0, 0, view.width, view.height);
  const w = 460, h = 190;
  const x = view.width / 2 - w / 2, y = view.height / 2 - h / 2;
  ctx.fillStyle = '#FFFDF7';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  // Only the home bell carries pay, so each set of lines is built only for its own bell.
  const lines = {
    lunch: () => ['🔔  Ding! Lunch time!', 'You have a sandwich and a rest.', 'Three more customers after lunch.'],
    home: () => ['🔔  Ding! Home time!', `You worked ${bell.rating === 'great' ? 'really well' : bell.rating === 'good' ? 'at a good pace' : 'lazily'}.`,
      `You get paid ${money(bell.pay)}.`],
    fired: () => ['You lost the job!', 'That was ten mistakes. The boss is very cross.', 'No pay today. Try the office for another job.'],
  }[bell.kind]();
  text(ctx, lines[0], view.width / 2, y + 50, { size: 24, weight: 700, colour: bell.kind === 'fired' ? BAD : GOOD, align: 'center' });
  text(ctx, lines[1], view.width / 2, y + 88, { size: 15, align: 'center' });
  text(ctx, lines[2], view.width / 2, y + 114, { size: 16, weight: 600, align: 'center' });
  text(ctx, 'Press Enter', view.width / 2, y + 160, { size: 13, colour: MUTED, align: 'center' });
}
