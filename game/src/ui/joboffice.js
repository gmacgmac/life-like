// The job office (D155): a comfy waiting room up in the tower, where you choose a job from the board
// and answer the interviewer's questions at the big desk. Drawing only: the rules are in
// engine/office.js.

import { drawCharacter } from '../art/character.js';
import { lookFromSeed } from '../art/looks.js';
import { seatBack, seatFront, plant, seasonCorner, FLOOR as LOBBY_FLOOR } from '../art/hotelstyle.js';
import { sitter } from '../art/lobby.js';
import { signBoard } from '../art/sign.js';
import { SHADOW, alpha, lighter, darker, rr, dot, ball, fade, sprite } from '../art/paint.js';
import { FLOOR, workWalls, workWindow, hangingLamps, evening, person, write, card, options } from '../art/workroom.js';
import { JOBS, INTERVIEWER_LOOK } from '../../data/jobs.js';
import { streetOf } from '../engine/street.js';
import { bubble } from './office.js';
import { paper } from './card.js';

const COLOUR = '#7F9AD6', DESK = { x: 560, w: 220 }, LAMPS = [210, 530, 850];
const BOARD = { x: 440, y: 12, w: 492, row: 30 };

export function drawOffice(ctx, { office, look: mine, job, view, t, uniformLook, air }) {
  const jobs = office.mode === 'jobs', playerX = jobs ? 386 : 450, asker = DESK.x + 110;
  workWalls(ctx, view, COLOUR);
  lift(ctx, t);
  workWindow(ctx, { x: 206, y: 92, w: 104, h: 128 }, air);
  workWindow(ctx, { x: 560, y: 92, w: 176, h: 128 }, air);
  waiting(ctx, air.season, t);
  seated(ctx, INTERVIEWER_LOOK, asker, t);
  desk(ctx);
  hangingLamps(ctx, view, LAMPS);
  evening(ctx, view, LAMPS, air.time);
  person(ctx, office.mode === 'result' && office.passed ? uniformLook : mine, playerX, t, { height: 196, mood: office.mode === 'result' && office.passed ? 'glad' : undefined });

  if (jobs) jobBoard(ctx, office, job, view);
  else if (office.mode === 'interview') {
    const q = office.questions[office.q], h = 52 + q.answers.length * 34;
    bubble(ctx, asker + 30, FLOOR - 176, q.ask, { max: 340 });
    // Your answers, up in the corner clear of everybody.
    card(ctx, 134, 26, 400, h);
    write(ctx, `Question ${office.q + 1} of ${office.questions.length}: your answer`, 152, 52, { size: 15 });
    options(ctx, q.answers.map((a) => a.text), office.index, 146, 64, 376);
    paper(ctx, view, view.height - 60, 'Up and down arrows or a number to choose  ·  Enter to answer', { least: 440 });
  } else if (office.mode === 'result') {
    const { name, counter, place, shopId } = office.job;
    // A counter or a job abroad has nothing on shelves, so there is no staff discount to mention.
    const perk = counter || place ? 'Wear your uniform at work.' : 'Wear your uniform at work, and you pay half price there.';
    bubble(ctx, asker + 30, FLOOR - 176, office.passed ? `You're hired! Welcome to ${name}. ${perk}` : 'Sorry, not this time. You can try again!', { max: 360 });
    paper(ctx, view, view.height - 60, office.passed ? (place ? `Enter: back outside  ·  press Enter at ${name} to work a shift`
      : `Enter: back to the street  ·  go to work at the ${counter ? 'post office' : 'shop'} door${streetOf(shopId) === 'high' ? ' on the High Street' : ''}`)
      : 'Enter: try again  ·  Esc: leave', { least: 440, tone: office.passed ? 'mint' : 'cream' });
  }
}

// The board of jobs, hung in front of the big window.
function jobBoard(ctx, office, job, view) {
  const { x, y, w, row } = BOARD, h = 56 + JOBS.length * row;
  rr(ctx, x - 10, y - 4, w + 20, h + 20, 24, alpha(SHADOW, 0.3));
  rr(ctx, x - 10, y - 10, w + 20, h + 20, 24, fade(ctx, 0, y, 0, y + h, '#E9BE97', '#C9936F'));
  card(ctx, x, y, w, h);
  write(ctx, 'Which job would you like?', x + 20, y + 32, { size: 19 });
  options(ctx, JOBS.map((j) => (j.open ? `${j.name}${job?.id === j.id ? '   (your job)' : `   ·  ${j.questions} questions`}` : `${j.name}   ·  coming soon`)),
    office.index, x + 14, y + 46, w - 28, { row, muted: (i) => !JOBS[i].open });
  paper(ctx, view, view.height - 60, 'Up and down arrows to choose  ·  Enter to apply  ·  Esc to leave', { least: 440 });
}

// The hotel's sofa and plants stand on a lower floor than the office's.
function waiting(ctx, season, t) {
  ctx.save(); ctx.translate(0, FLOOR - LOBBY_FLOOR);
  seatBack(ctx, 250, 132, '#F2A9B4');
  sitter(ctx, lookFromSeed(777), 250, t);
  seatFront(ctx, 250, 132, '#F2A9B4');
  plant(ctx, 838, 'high'); seasonCorner(ctx, 905, season, t, 'high');
  ctx.restore();
}

// Sitting is drawn as standing lower down, behind the desk, cut off at the floor.
function seated(ctx, look, x, t) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, 2000, FLOOR); ctx.clip();
  drawCharacter(ctx, look, { x, y: FLOOR + 26, height: 186, facing: -1, pose: { breath: t * 2 + x } });
  ctx.restore();
}

function desk(ctx) {
  const { x, w } = DESK, top = FLOOR - 90;
  dot(ctx, x + w / 2, FLOOR + 5, w / 2 + 6, alpha(SHADOW, 0.3), 10);
  sprite(ctx, 'job-desk', x - 16, top - 54, w + 32, 150, (c) => {
    c.translate(16, 54);
    rr(c, 4, 4, w - 8, 90, [8, 8, 20, 20], fade(c, 0, 0, 0, 94, '#EBCBAA', '#D9B392', '#B98A72'));
    for (let k = 0; k < 3; k++) rr(c, 18 + k * 63, 24, 56, 56, 14, alpha('#FFF6E6', 0.42));
    dot(c, w / 2, 52, 13, '#F2B84B'); dot(c, w / 2 - 1, 51, 9, '#FFE29A');
    rr(c, -8, -6, w + 16, 17, 8, fade(c, 0, -6, 0, 11, '#FFF8EC', '#EBCFB4'));
    // Her computer, a pot of pens and a bell to ring.
    rr(c, 30, -14, 24, 9, 4, '#9C8FBC'); rr(c, 12, -52, 62, 42, 10, fade(c, 0, -52, 0, -10, '#C9BEE0', '#9488B4')); dot(c, 43, -31, 6, '#E9E2F6');
    for (const [px, tall, colour] of [[170, 20, '#F28C98'], [176, 25, '#7DB8E8'], [182, 18, '#8FD0A0']]) rr(c, px, -10 - tall, 4, tall, 2, colour);
    rr(c, 166, -22, 24, 17, 5, fade(c, 0, -22, 0, -5, '#FFD9A0', '#F2B84B'));
    c.fillStyle = fade(c, 0, -20, 0, -6, '#FFE9B8', '#E5B24F'); c.beginPath(); c.arc(136, -7, 12, Math.PI, 0); c.fill(); ball(c, 136, -20, 2.8, '#F2B84B'); rr(c, 122, -8, 28, 4, 2, '#8A7EAE');
  });
}

// The lift you came up in, with its floor number counting.
function lift(ctx, t) {
  const x = 26, top = FLOOR - 236;
  sprite(ctx, 'job-lift', x - 8, top - 10, 136, 250, (c) => {
    c.translate(8, 10);
    rr(c, 0, 0, 120, 238, [26, 26, 6, 6], fade(c, 0, 0, 0, 238, '#FFF9F0', '#E3D3E0'));
    for (const s of [0, 1]) { const dx = 12 + s * 49; rr(c, dx, 14, 47, 222, s ? [4, 18, 3, 3] : [18, 4, 3, 3], fade(c, dx, 0, dx + 47, 0, lighter(COLOUR, 0.62), lighter(COLOUR, 0.25), darker(COLOUR, 0.02))); rr(c, dx + 9, 34, 29, 80, 10, 'rgba(255,255,255,0.3)'); rr(c, s ? dx + 5 : dx + 38, 122, 5, 30, 2.5, '#F3CF86'); }
  });
  signBoard(ctx, x + 60, top - 34, `${1 + (Math.floor(t / 2) % 12)}  ▲`, { w: 62, h: 26, size: 13, colour: '#5D5584', ink: '#FFD36E' });
}
