// The office (choosing a job and the interview) and a shift at the till.
// Installed by game.js, which owns the shared state and the frame loop.

import { money } from '../catalogue.js';
import { rng } from '../list.js';
import { scanBeep, tillDone, beep, bellRing } from '../audio.js';
import { JOBS, getJob, LUNCH_MENU } from '../../../data/jobs.js';
import {
  workPlace, pickQuestions, interviewPassed, hire, addMistake, makeCustomer, rightChange, shiftPay, bellAfter, MAX_MISTAKES,
  LUNCH_SECONDS, eatLunch, earlyPay, SHIFTS,
} from '../office.js';
import { newCalc, press, calcValue } from '../calculator.js';
import { makeSortLetter, SORT_SACKS } from '../post.js';
import { makeRound, deliver, drive } from '../van.js';
import { makeOrder, addBowl, heatAt, takeOut, bakeOf, INGREDIENTS, BOWLS } from '../bakery.js';
import { doHabit, addToTab, FLOAT, BOX_PAY, REPUTATION_FOR_HABIT, REPUTATION_FOR_CAUGHT } from '../habits.js';
import { drawOffice, drawWork, calcButtons } from '../../ui/office.js';
import { abroadJob, pickAbroadQuestions, abroadPassed, hireAbroad, makeGreeting, greetBack, ABROAD_PAY } from '../workabroad.js';
import { euro } from '../currency.js';
import { planMistakes, makeStep, afterTraining, traineeOf, helperPay, TRAIN_STEPS, STEP_SECONDS } from '../training.js';
import { CHARACTERS } from '../../../data/characters.js';
import { gotCar, NEW_CAR } from '../driving.js';
import { seasonOn, showerAt } from '../seasons.js';
import { streetOf } from '../street.js';
import { STREET_NAMES } from '../travel.js';
import { planSurprise } from '../surprises.js';
import { installSurprises } from './surprises.js';
import { makeSpecial } from '../specials.js';
import { installSpecials } from './specials.js';
import { installRecipes } from './recipes.js';
import { SPECIALS } from '../../../data/specials.js';
import { RAILS, planCustomers, newFitting, pickPiece, unpick, fittingStep, sillyWords } from '../dressing.js';
import { afterShift, payFor, rankOf, isBoss, makeShelves, makeStackItem, rightShelf, makeDelivery, rightDeliveryAnswer, ALL_HERE } from '../promotion.js';

export function installWorkScene(core) {
  const { g, ctx, input, VIEW, say, round2, digitTapped, uniformLook } = core;
  const { updateSurprise, tidied } = installSurprises(core);
  const { updateMaking, putDown } = installSpecials(core);
  const { offerGo, updateGo, goView } = installRecipes(core);

  // A shift is for your job at home or for a job abroad (D136), kept apart so you can have both.
  // Abroad you are paid in euros, into the E-purse, and go back to the place you came from.
  const jobRec = () => (g.work?.abroad ? g.abroadJobs?.[g.work.abroad] : g.job);
  function setJobRec(job) {
    if (g.work?.abroad) g.abroadJobs = { ...g.abroadJobs, [g.work.abroad]: job };
    else g.job = job;
  }
  function loseJob() {
    if (!g.work?.abroad) { g.job = null; return; }
    const { [g.work.abroad]: _gone, ...rest } = g.abroadJobs;
    g.abroadJobs = rest;
  }
  const cash = (n) => (g.work?.abroad ? euro(n) : money(n));
  function earn(n) {
    if (g.work?.abroad) g.euros = round2((g.euros ?? 0) + n);
    else g.purse = round2(g.purse + n);
  }
  function endShift() {
    const back = g.work?.back ?? 'street';
    g.work = null;
    g.state = back;
  }

  // The office: pick a job on the screen, then answer the interviewer's questions.
  function updateOffice() {
    const o = g.office;
    if (input.tapped('Escape') || input.tapped('Backspace')) { g.state = o.back ?? 'street'; g.office = null; return; }
    if (o.mode === 'jobs') {
      if (input.tapped('ArrowUp')) o.index = (o.index + JOBS.length - 1) % JOBS.length;
      if (input.tapped('ArrowDown')) o.index = (o.index + 1) % JOBS.length;
      if (!input.tapped('Enter') && !input.tapped('Space')) return;
      const job = JOBS[o.index];
      if (!job.open) say(`${job.name} is coming soon!`);
      else if (g.job?.id === job.id) say(`You already work at ${job.name}. Go to its door on ${STREET_NAMES[streetOf(job.shopId)]}.`);
      else startInterview(job);
    } else if (o.mode === 'interview') {
      const answers = o.questions[o.q].answers;
      if (input.tapped('ArrowUp')) o.index = (o.index + answers.length - 1) % answers.length;
      if (input.tapped('ArrowDown')) o.index = (o.index + 1) % answers.length;
      const d = digitTapped();
      if (d >= 1 && d <= answers.length) o.index = d - 1;
      else if (!input.tapped('Enter') && !input.tapped('Space')) return;
      o.chosen.push(answers[o.index]);
      beep({ freq: 520, length: 0.06, type: 'sine', gain: 0.03 });
      o.q += 1;
      o.index = 0;
      if (o.q < o.questions.length) return;
      o.passed = (o.job.place ? abroadPassed : interviewPassed)(o.chosen);
      o.mode = 'result';
      if (o.passed && o.job.place) { g.abroadJobs = { ...g.abroadJobs, [o.job.id]: hireAbroad(o.job) }; tillDone(); }
      else if (o.passed) { g.job = hire(o.job); tillDone(); }
      else beep({ freq: 200, length: 0.2, type: 'sawtooth', gain: 0.04 });
    } else if (o.mode === 'result' && (input.tapped('Enter') || input.tapped('Space'))) {
      if (o.passed) { g.state = o.back ?? 'street'; g.office = null; } else startInterview(o.job, o.back);
    }
  }

  function startInterview(job, back) {
    const random = rng(Date.now());
    g.office = { mode: 'interview', job, questions: job.place ? pickAbroadQuestions(job, random) : pickQuestions(job, random),
      q: 0, index: 0, chosen: [], back };
    g.state = 'office';
  }

  // A shift at a café or stall abroad: the counter shift, with a hello first and euros.
  function startAbroadShift(id, back) {
    const job = abroadJob(id);
    g.work = {
      abroad: id, back, place: job.place, signColour: job.signColour, workShop: { priceMultiplier: 1 }, catalogue: job.menu,
      random: rng(Date.now()), served: 0, customer: null, phase: 'greet', scanned: 0, index: 0, calc: newCalc(),
      seconds: 0, mistakesToday: 0, scold: null, bell: null, thanks: 0, tips: 0, taught: null,
    };
    nextCustomer();
    g.state = 'work';
  }

  // A shift at the till: five customers, a bell for lunch and a bell for home (D74, D78).
  // At the post office the shift can instead be sorting letters into sacks (D100).
  function startShift(kind = 'counter') {
    const job = getJob(g.job.id);
    if (kind === 'van') {
      const random = rng(Date.now());
      g.work = {
        kind, signColour: job.signColour, random, served: 0, round: makeRound(random, SHIFTS.van.size),
        vanX: 160, facing: 1, moving: false, seconds: 0, mistakesToday: 0, scold: null, bell: null, thanks: null,
      };
      g.state = 'work';
      return;
    }
    if (kind === 'dress') {
      const random = rng(Date.now());
      g.work = {
        kind, signColour: job.signColour, served: 0, customers: planCustomers(SHIFTS.dress.size, SHIFTS.dress.lunch, random), fit: newFitting(),
        seconds: 0, mistakesToday: 0, scold: null, bell: null,
      };
      g.state = 'work';
      return;
    }
    if (kind === 'bake') {
      const random = rng(Date.now());
      g.work = {
        kind, signColour: job.signColour, random, served: 0, order: makeOrder(random), phase: 'bowls',
        oven: 0, shelf: [], seconds: 0, mistakesToday: 0, scold: null, bell: null, flash: null, out: null,
      };
      g.state = 'work';
      return;
    }
    if (kind === 'train') {
      const { shop: workShop, catalogue } = workPlace(job), random = rng(Date.now());
      const who = traineeOf(g.job, CHARACTERS, g.character.id);
      g.work = {
        kind, signColour: job.signColour, workShop, catalogue, random, served: 0,
        trainee: { name: who.name, look: { ...who.look, ...(job.uniform ?? {}) }, shift: (g.job.trainShifts ?? 0) + 1 },
        plan: planMistakes(g.job.trainShifts ?? 0, random), customer: null, step: null, stepIndex: 0, stepT: 0,
        asking: null, index: 0, praise: 0, seconds: 0, mistakesToday: 0, scold: null, bell: null,
      };
      newTrainCustomer();
      g.state = 'work';
      return;
    }
    if (kind === 'deliveries') {
      const random = rng(Date.now()), { catalogue } = workPlace(job);
      g.work = {
        kind, signColour: job.signColour, random, catalogue, delivery: makeDelivery(catalogue, random), served: 0,
        seconds: 0, mistakesToday: 0, scold: null, bell: null, flash: null,
        surprise: planSurprise(kind, SHIFTS[kind].size, g.decor, Math.random), pet: null, mess: 0,
      };
      g.state = 'work';
      return;
    }
    if (kind === 'stack') {
      const random = rng(Date.now()), { catalogue } = workPlace(job), shelves = makeShelves(catalogue, random);
      g.work = {
        kind, signColour: job.signColour, random, catalogue, shelves, item: makeStackItem(catalogue, shelves, random), served: 0,
        placed: shelves.map(() => []),
        seconds: 0, mistakesToday: 0, scold: null, bell: null, flash: null,
        surprise: planSurprise(kind, SHIFTS[kind].size, g.decor, Math.random), pet: null, mess: 0,
      };
      g.state = 'work';
      return;
    }
    if (kind === 'sort') {
      const random = rng(Date.now());
      g.work = {
        kind, signColour: job.signColour, random, served: 0, letter: makeSortLetter(random),
        seconds: 0, mistakesToday: 0, scold: null, bell: null, flash: null,
      };
      g.state = 'work';
      return;
    }
    const { shop: workShop, catalogue } = workPlace(job);
    const random = rng(Date.now());
    g.work = {
      signColour: job.signColour, workShop, catalogue, random,
      served: 0, customer: null, phase: 'scan', scanned: 0, index: 0, calc: newCalc(),
      seconds: 0, mistakesToday: 0, scold: null, bell: null, thanks: 0,
    };
    nextCustomer();
    g.state = 'work';
  }

  function nextCustomer() {
    const w = g.work;
    const special = w.abroad ? w.catalogue.find((p) => p.id === SPECIALS[w.abroad].item) : null;
    w.customer = makeCustomer(w.catalogue, w.workShop, w.random, Math.floor(w.random() * 1e6), special);
    if (w.abroad) {
      w.customer.greeting = makeGreeting(w.place, w.random);
      w.special = makeSpecial(w.abroad, w.random);
    }
    w.phase = w.abroad ? 'greet' : 'scan';
    w.scanned = 0;
    w.index = 0;
    w.calc = newCalc();
  }

  function mistake(text) {
    const w = g.work;
    const out = addMistake(jobRec());
    setJobRec(out.job);
    w.mistakesToday += 1;
    w.scold = { text: `${text} That's ${out.job.mistakes} of ${MAX_MISTAKES}!`, t: 3 };
    beep({ freq: 150, length: 0.25, type: 'sawtooth', gain: 0.05 });
    if (out.fired) { w.bell = { kind: 'fired' }; w.scold = null; }
  }

  // The calculator's own keys: Q W E for times, add and take away (D76).
  const CALC_KEYS = { KeyQ: '*', NumpadMultiply: '*', KeyW: '+', NumpadAdd: '+', KeyE: '-', NumpadSubtract: '-',
    Enter: '=', NumpadEnter: '=', Backspace: 'C', Period: '.', NumpadDecimal: '.' };

  function calcKey(key) {
    const w = g.work;
    if (key === 'give') { giveChange(); return; }
    w.calc = press(w.calc, key);
    beep({ freq: 900, length: 0.025, type: 'square', gain: 0.02 });
  }

  function giveChange() {
    const w = g.work;
    if (w.phase !== 'pay') return;
    if (!rightChange(calcValue(w.calc), w.customer)) {
      mistake('Wrong change! Count it again.');
      w.calc = newCalc();
      return;
    }
    tillDone();
    if (finishOne() !== 'home') nextCustomer();
    else w.customer = null;
  }

  // One more customer served or letter sorted; rings the bell when it is lunch or home time.
  function finishOne() {
    const w = g.work;
    const shift = SHIFTS[w.kind ?? 'counter'];
    w.served += 1;
    const bell = bellAfter(w.served, shift);
    if (bell) bellRing();
    if (bell === 'home') {
      w.bell = { kind: 'home', tips: w.tips ?? 0,
        ...shiftPay({ mistakes: w.mistakesToday, seconds: w.seconds, customers: shift.size, pace: shift, pays: w.abroad ? ABROAD_PAY : payFor(g.job) }) };
      // The boss says at home time if this shift moves you up or down a step (D138).
      if (!w.abroad) {
        const out = afterShift(g.job, w.bell.rating);
        if (out.change) w.bell.promo = { change: out.change, rank: rankOf(out.job).name };
      }
      // A finished training shift: one of three, or the worker is trained (D140).
      if (w.kind === 'train') w.bell.trained = { name: w.trainee.name, ...afterTraining(g.job) };
      // The fifth van round earns your own car (D141).
      if (w.kind === 'van' && !g.car && gotCar((g.vanRounds ?? 0) + 1)) w.bell.car = true;
      w.bell.hint = shiftHabitHint();
    } else if (bell === 'lunch') {
      const noun = { sort: 'letters', van: 'deliveries', bake: 'orders', stack: 'things to stack', deliveries: 'deliveries' }[w.kind] ?? 'customers';
      w.bell = { kind: 'lunch', left: shift.size - w.served, noun };
    }
    return bell;
  }

  // B at home time: Yemi takes from the till after a till or counter shift, Tev drops off a
  // secret box after a van round (D106).
  function shiftHabitKind() {
    if (g.work.abroad) return null;
    const kind = g.work.kind ?? 'counter';
    const habit = g.character.habit;
    if (habit === 'tillFloat' && kind === 'counter') return habit;
    if (habit === 'noQuestions' && kind === 'van') return habit;
    return null;
  }

  function shiftHabitHint() {
    const habit = shiftHabitKind();
    if (habit === 'tillFloat') return `B: slip ${money(FLOAT)} out of the till (\u2212${REPUTATION_FOR_HABIT} reputation, you might get caught)`;
    if (habit === 'noQuestions') return `A stranger has a box for you. B: deliver it, no questions (+${money(BOX_PAY)}, \u2212${REPUTATION_FOR_HABIT} reputation)`;
    return null;
  }

  function shiftHabit() {
    const w = g.work;
    const habit = shiftHabitKind();
    if (!habit || !w.bell.hint) return;
    const out = doHabit(habit, g.reputation, Math.random);
    g.reputation = out.reputation;
    w.bell.hint = null;
    if (habit === 'noQuestions') {
      g.purse = round2(g.purse + BOX_PAY);
      w.bell.note = `You dropped off the box. +${money(BOX_PAY)}`;
    } else if (out.caught) {
      w.bell.note = `The boss saw you! \u2212${REPUTATION_FOR_HABIT + REPUTATION_FOR_CAUGHT} reputation, and a mistake.`;
      const pay = w.bell;
      mistake('Hands off the till!');
      if (w.bell === pay) w.scold = null;
    } else {
      g.purse = round2(g.purse + FLOAT);
      g.tab = addToTab(g.tab, FLOAT);
      w.bell.note = `Nobody saw. +${money(FLOAT)} in your pocket. You owe it back.`;
    }
    beep({ freq: out.caught ? 150 : 700, length: 0.2, type: out.caught ? 'sawtooth' : 'triangle', gain: 0.04 });
  }

  // The van: drive along the street with the arrow keys, stop at the right door and press
  // Space. The wrong door is a mistake; nowhere near a door is just a reminder.
  function updateVan(dt) {
    const w = g.work;
    if (w.thanks) { w.thanks.t -= dt; if (w.thanks.t <= 0) w.thanks = null; }
    const dir = (input.down('ArrowRight') ? 1 : 0) - (input.down('ArrowLeft') ? 1 : 0);
    w.moving = dir !== 0;
    if (dir) w.facing = dir;
    w.vanX = drive(w.vanX, dir, dt);
    if (!input.tapped('Space')) return;
    const number = w.round.drops[w.served];
    const result = deliver(w.round, w.vanX, number);
    if (result === 'none') { say('Stop the van outside a front door first', 2); return; }
    if (result === 'wrong') { mistake(`Wrong house! It is for number ${number}.`); return; }
    w.thanks = { x: w.vanX, t: 1.6 };
    w.scold = null;
    tillDone();
    finishOne();
  }

  // Sorting: read the address, press 1-4 for its sack. A wrong sack is a mistake and the same
  // letter comes back to try again.
  function updateSort(dt) {
    const w = g.work;
    if (w.flash) { w.flash.t -= dt; if (w.flash.t <= 0) w.flash = null; }
    const d = digitTapped();
    if (!(d >= 1 && d <= SORT_SACKS.length)) return;
    const sack = SORT_SACKS[d - 1];
    if (sack.id !== w.letter.sack) {
      w.flash = { sack: d - 1, good: false, t: 0.6 };
      mistake(`Wrong sack! That does not go in ${sack.name}.`);
      return;
    }
    w.flash = { sack: d - 1, good: true, t: 0.6 };
    beep({ freq: 620, length: 0.06, type: 'triangle', gain: 0.04 });
    if (finishOne() !== 'home') w.letter = makeSortLetter(w.random);
    else w.letter = null;
  }

  // Stacking shelves (D138): press 1-4 for the shelf the thing on the trolley goes on. A wrong
  // shelf is a mistake and the same thing comes back to try again.
  function updateStack(dt) {
    const w = g.work;
    if (w.flash) { w.flash.t -= dt; if (w.flash.t <= 0) w.flash = null; }
    const d = digitTapped();
    if (!(d >= 1 && d <= w.shelves.length)) return;
    if (!rightShelf(w.item, w.shelves, d - 1)) {
      w.flash = { shelf: d - 1, good: false, t: 0.6 };
      mistake(`That doesn't go on that shelf!`);
      return;
    }
    w.flash = { shelf: d - 1, good: true, t: 0.6 };
    w.placed[d - 1].push(w.item);
    beep({ freq: 620, length: 0.06, type: 'triangle', gain: 0.04 });
    if (tidied() || finishOne() !== 'home') w.item = makeStackItem(w.catalogue, w.shelves, w.random);
    else w.item = null;
  }

  // Training new staff (D140): the new worker does each step on their own; you have a few
  // seconds to stop a wrong one with Space, then pick the tip that puts it right.
  function newTrainCustomer() {
    const w = g.work;
    w.customer = makeCustomer(w.catalogue, w.workShop, w.random, Math.floor(w.random() * 1e6));
    w.stepIndex = 0;
    trainStep();
  }

  function trainStep() {
    const w = g.work;
    const slot = w.served * TRAIN_STEPS.length + w.stepIndex;
    w.step = makeStep(TRAIN_STEPS[w.stepIndex], w.plan.has(slot), w.customer, w.random);
    w.stepT = STEP_SECONDS;
  }

  function nextTrainStep() {
    const w = g.work;
    w.stepIndex += 1;
    if (w.stepIndex < TRAIN_STEPS.length) { trainStep(); return; }
    if (finishOne() !== 'home') newTrainCustomer();
    else { w.customer = null; w.step = null; }
  }

  function updateTrain(dt) {
    const w = g.work;
    w.praise = Math.max(0, w.praise - dt);
    if (w.asking) {
      const n = w.asking.tip.choices.length;
      if (input.tapped('ArrowUp')) w.index = (w.index + n - 1) % n;
      if (input.tapped('ArrowDown')) w.index = (w.index + 1) % n;
      const d = digitTapped();
      if (d >= 1 && d <= n) w.index = d - 1;
      else if (!input.tapped('Enter') && !input.tapped('Space')) return;
      if (w.asking.tip.choices[w.index].good) { w.praise = 1.6; beep({ freq: 760, length: 0.1, type: 'sine', gain: 0.04 }); }
      else mistake('That is not the right way to do it!');
      w.asking = null;
      w.index = 0;
      nextTrainStep();
      return;
    }
    if (!w.step) return;
    if (input.tapped('Space')) {
      if (w.step.wrong) { w.asking = w.step; w.index = 0; beep({ freq: 520, length: 0.08, type: 'triangle', gain: 0.04 }); }
      else { mistake('They did that right!'); nextTrainStep(); }
      return;
    }
    w.stepT -= dt;
    if (w.stepT > 0) return;
    if (w.step.wrong) mistake(`You missed ${w.trainee.name}'s mistake!`);
    nextTrainStep();
  }

  // Checking deliveries (D138): count the boxes against the note, then press the number of
  // the line that is short, or 4 if everything is here. A wrong answer is a mistake and the
  // same delivery waits to be counted again.
  function updateDeliveries(dt) {
    const w = g.work;
    if (w.flash) { w.flash.t -= dt; if (w.flash.t <= 0) w.flash = null; }
    const d = digitTapped();
    if (!(d >= 1 && d <= ALL_HERE + 1)) return;
    if (d - 1 !== rightDeliveryAnswer(w.delivery)) {
      w.flash = { answer: d - 1, good: false, t: 0.8 };
      mistake(d - 1 === ALL_HERE ? 'Something is missing! Count again.' : 'That line is all there! Count again.');
      return;
    }
    w.flash = { answer: d - 1, good: true, t: 0.8 };
    beep({ freq: 620, length: 0.06, type: 'triangle', gain: 0.04 });
    if (tidied() || finishOne() !== 'home') w.delivery = makeDelivery(w.catalogue, w.random);
    else w.delivery = null;
  }

  // Baking: press 1-4 to put the ticket's two ingredients in, then Space to take it out of the
  // oven in the golden zone. Raw or burnt is a mistake and the same order goes back in.
  function updateBake(dt) {
    const w = g.work;
    if (w.flash) { w.flash.t -= dt; if (w.flash.t <= 0) w.flash = null; }
    if (w.out) { w.out.t -= dt; if (w.out.t <= 0) w.out = null; }
    if (w.phase === 'bowls') {
      const d = digitTapped();
      if (!(d >= 1 && d <= BOWLS)) return;
      const { order, result } = addBowl(w.order, d - 1);
      w.flash = { bowl: d - 1, good: result !== 'wrong', t: 0.6 };
      if (result === 'wrong') {
        mistake(`No ${INGREDIENTS[w.order.bowls[d - 1]].toLowerCase()} in ${bakeOf(w.order).name.toLowerCase()}!`);
        return;
      }
      w.order = order;
      if (result === 'already') return;
      beep({ freq: 560, length: 0.06, type: 'triangle', gain: 0.04 });
      if (result === 'ready') { w.phase = 'oven'; w.oven = 0; }
      return;
    }
    if (w.phase !== 'oven') return;
    w.oven += dt;
    const heat = heatAt(w.oven);
    if (!input.tapped('Space') && heat < 1) return;
    const result = heat >= 1 ? 'burnt' : takeOut(heat, w.order);
    w.out = { result, t: 1.2 };
    if (result !== 'golden') {
      mistake(result === 'raw' ? 'Still raw! Back in the oven.' : 'Burnt! Bake it again.');
      w.oven = 0;
      return;
    }
    w.scold = null;
    tillDone();
    w.shelf = [...w.shelf, w.order.bakeId];
    if (finishOne() !== 'home') { w.order = makeOrder(w.random); w.phase = 'bowls'; }
    else { w.order = null; w.phase = 'done'; }
  }

  // Dressing the customers (D158): 1-4 takes a piece off each rail. A silly outfit is a mistake,
  // and the same customer goes back in for the pieces that were wrong.
  function updateDress(dt) {
    const w = g.work, { trip } = w.customers[w.served] ?? {};
    if (!trip) return;
    if (w.fit.stage === 'choose') {
      const d = digitTapped();
      if (input.tapped('Backspace')) w.fit = unpick(w.fit);
      else if (d >= 1 && d <= RAILS[0].length) {
        w.fit = pickPiece(w.fit, d - 1);
        beep({ freq: w.fit.stage === 'change' ? 420 : 560, length: 0.06, type: 'triangle', gain: 0.04 });
      }
      return;
    }
    const out = fittingStep(w.fit, trip, dt);
    w.fit = out.fit;
    if (out.event === 'wrong') mistake(sillyWords(trip, w.fit.picks));
    else if (out.event === 'right') { w.scold = null; tillDone(); }
    else if (out.event === 'next') { w.fit = newFitting(); finishOne(); }
  }

  function updateWork(dt) {
    const w = g.work;
    // Paid and done for the day: your own go at a secret bake (D157), before you go home.
    if (w.go) {
      if (w.out) { w.out.t -= dt; if (w.out.t <= 0) w.out = null; }
      if (updateGo(dt)) endShift();
      return;
    }
    if (w.bell) {
      w.bell.t = (w.bell.t ?? 0) + dt;
      if (w.bell.kind === 'home' && input.tapped('KeyB')) { shiftHabit(); return; }
      if (!input.tapped('Enter') && !input.tapped('Space')) return;
      const { kind, pay, tips = 0, rating, promo, trained, car } = w.bell;
      w.bell = null;
      if (kind === 'lunch') { w.lunch = { left: LUNCH_SECONDS, index: 0, ate: null }; return; }
      if (kind === 'home') {
        earn(pay + tips + (trained?.bonus ?? 0));
        let job = w.abroad ? jobRec() : afterShift(g.job, rating).job;
        if (trained) job = afterTraining(job).job;
        setJobRec({ ...job, shifts: job.shifts + 1 });
        if (w.kind === 'van') g.vanRounds = (g.vanRounds ?? 0) + 1;
        if (car) g.car = { ...NEW_CAR };
        say(car ? `🚙 You earned ${cash(pay)}, and the post office gave you a car! Drive it from your phone (P).`
          : trained?.trained ? `🎓 ${trained.name} is trained! You earned ${cash(pay)} and a ${cash(trained.bonus)} bonus.`
          : promo?.change === 'up' ? `🎉 You earned ${cash(pay)}, and you're a ${promo.rank} now!`
          : `You earned ${cash(pay)}${tips ? ` and ${cash(tips)} in tips` : ''}!`, 3.5);
      } else {
        loseJob();
      }
      if (kind === 'home' && w.kind === 'bake' && offerGo()) return;
      endShift();
      return;
    }
    if (!w.lunch && updateSurprise(dt)) return;
    if (input.tapped('Escape')) {
      putDown();
      const pay = round2(earlyPay({ mistakes: w.mistakesToday, seconds: w.seconds, served: w.served,
        pace: SHIFTS[w.kind ?? 'counter'], pays: w.abroad ? ABROAD_PAY : payFor(g.job) }) + (w.tips ?? 0));
      g.confirm = {
        title: 'Go home early?',
        body: pay > 0 ? `You get half pay${w.tips ? ', and your tips' : ''}: ${cash(pay)}.` : 'You have not done any work yet, so there is no pay.',
        back: 'work',
        yes: () => {
          earn(pay);
          if (pay > 0) say(`You earned ${cash(pay)}. Half pay for going home early.`, 3);
          endShift();
        },
      };
      g.state = 'confirm';
      return;
    }
    // The break is not counted in the shift's time, so lunch never lowers the pay.
    if (w.lunch) { updateLunch(dt); return; }
    // Nor is tidying up after a surprise, making the food abroad, or the changing room.
    if (!w.mess && w.phase !== 'make' && (w.fit?.stage ?? 'choose') === 'choose') w.seconds += dt;
    if (w.scold) { w.scold.t -= dt; if (w.scold.t <= 0) w.scold = null; }
    if (w.kind === 'sort') { updateSort(dt); return; }
    if (w.kind === 'stack') { updateStack(dt); return; }
    if (w.kind === 'deliveries') { updateDeliveries(dt); return; }
    if (w.kind === 'train') { updateTrain(dt); return; }
    if (w.kind === 'van') { updateVan(dt); return; }
    if (w.kind === 'bake') { updateBake(dt); return; }
    if (w.kind === 'dress') { updateDress(dt); return; }
    w.thanks = Math.max(0, w.thanks - dt);
    if (w.taught) { w.taught.t -= dt; if (w.taught.t <= 0) w.taught = null; }
    const c = w.customer;

    // Abroad the customer says hello first: the right word back earns a tip; a wrong one is
    // taught to you, with no tip and no telling off (D136).
    if (w.phase === 'greet') {
      const gr = c.greeting;
      if (input.tapped('ArrowUp')) w.index = (w.index + gr.choices.length - 1) % gr.choices.length;
      if (input.tapped('ArrowDown')) w.index = (w.index + 1) % gr.choices.length;
      const d = digitTapped();
      if (d >= 1 && d <= gr.choices.length) w.index = d - 1;
      else if (!input.tapped('Enter') && !input.tapped('Space')) return;
      const tip = greetBack(gr, gr.choices[w.index]);
      if (tip) { w.tips += tip; w.thanks = 1.6; w.taught = null; beep({ freq: 880, length: 0.1, type: 'sine', gain: 0.04 }); }
      else w.taught = { word: gr.word, english: gr.from === 'england', t: 4 };
      w.phase = 'make';
      w.index = 0;
    } else if (w.phase === 'make') {
      updateMaking(dt);
    } else if (w.phase === 'scan' && input.tapped('Space')) {
      w.scanned += 1;
      scanBeep();
      if (w.scanned >= c.items.length) w.phase = w.abroad ? 'pay' : 'say';
    } else if (w.phase === 'say') {
      if (input.tapped('ArrowUp')) w.index = (w.index + c.saying.length - 1) % c.saying.length;
      if (input.tapped('ArrowDown')) w.index = (w.index + 1) % c.saying.length;
      const d = digitTapped();
      if (d >= 1 && d <= c.saying.length) w.index = d - 1;
      else if (!input.tapped('Enter') && !input.tapped('Space')) return;
      if (c.saying[w.index].good) { w.thanks = 1.4; beep({ freq: 660, length: 0.08, type: 'sine', gain: 0.03 }); }
      else mistake('Do not be rude to customers!');
      w.phase = 'pay';
    } else if (w.phase === 'pay') {
      const d = digitTapped();
      if (d !== null) calcKey(String(d));
      for (const [code, key] of Object.entries(CALC_KEYS)) if (input.tapped(code)) calcKey(key);
      if (input.tapped('Space')) giveChange();
    }
  }

  // The cafeteria: pick something to eat, or go back early; when the clock runs out you are
  // back at the till.
  function updateLunch(dt) {
    const l = g.work.lunch;
    l.left -= dt;
    if (l.left <= 0) { g.work.lunch = null; say('Lunch is over. Back to work!', 2.5); return; }
    if (l.ate) {
      if (input.tapped('Enter') || input.tapped('Space')) g.work.lunch = null;
      return;
    }
    const count = LUNCH_MENU.length + 1;   // the foods, then "back to work"
    if (input.tapped('ArrowUp')) l.index = (l.index + count - 1) % count;
    if (input.tapped('ArrowDown')) l.index = (l.index + 1) % count;
    const d = digitTapped();
    if (d >= 1 && d <= count) l.index = d - 1;
    else if (!input.tapped('Enter') && !input.tapped('Space')) return;
    const food = LUNCH_MENU[l.index];
    if (!food) { g.work.lunch = null; return; }
    g.hunger = eatLunch(g.hunger, food);
    l.ate = food;
    beep({ freq: 330, length: 0.08, type: 'triangle', gain: 0.04 });
    setTimeout(() => beep({ freq: 392, length: 0.1, type: 'triangle', gain: 0.04 }), 110);
  }

  const airNow = () => ({ season: seasonOn(g.day), time: g.time, shower: showerAt(g.day, g.time), t: g.clock });

  function drawWorkScene() {
    const job = (g.work?.abroad ? abroadJob(g.work.abroad) : getJob(g.job?.id)) ?? JOBS[0];
    drawWork(ctx, {
      work: g.work, job: { name: job.name, mistakes: jobRec()?.mistakes ?? 0, rank: g.work?.abroad ? null : rankOf(g.job).name,
        boss: !g.work?.abroad && isBoss(g.job), post: job.counter === 'post' }, hunger: g.hunger, day: g.day, energy: g.energy, time: g.time,
      look: uniformLook(job), view: VIEW, t: g.clock, cash, air: airNow(), go: g.work?.go ? goView() : null,
    });
  }

  // A worker you trained works today's shift for you, at half pay, once a day (D140).
  function helperShift() {
    const pay = helperPay(g.job);
    earn(pay);
    g.job = { ...g.job, helperDay: g.day, shifts: g.job.shifts + 1 };
    g.state = 'street';
    say(`Your helper worked your shift while you rested. You earned ${money(pay)} (half pay).`, 3.5);
  }

  Object.assign(core, { startShift, startAbroadShift, startInterview, helperShift });

  return {
    update: { office: updateOffice, work: updateWork },
    draw: {
      office: () => drawOffice(ctx, {
        office: g.office, look: core.myLook(), job: g.job, view: VIEW, t: g.clock,
        uniformLook: uniformLook(g.office.job), air: airNow(),
      }),
      work: drawWorkScene,
    },
    click: {
      work: (lx, ly) => {
        if (g.work.phase !== 'pay' || g.work.bell) return;
        const b = calcButtons().find((k) => lx >= k.x && lx <= k.x + k.w && ly >= k.y && ly <= k.y + k.h);
        if (b) calcKey(b.key);
      },
    },
  };
}
