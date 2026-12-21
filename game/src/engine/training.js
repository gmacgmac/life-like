// Training new staff (D140), the Boss's work. You watch a new worker serve at the till. Each
// customer is three steps: scanning, a word to the customer, and the change. Some steps are
// wrong: stop them with Space and pick the right tip from three. They make fewer mistakes each
// shift; after three shifts they are trained, you get a bonus, they can work a shift for you
// at half pay, and a new worker arrives. Pure, so every rule is pinned by a test.

import { SAYINGS } from '../../data/jobs.js';
import { changeDue, shuffled, SHIFT_CUSTOMERS } from './office.js';
import { payFor } from './promotion.js';

export const TRAIN_SHIFTS = 3;
export const TRAIN_BONUS = 50;
export const TRAINEE_MISTAKES = [3, 2, 1];   // a shift's mistakes, getting better each shift
export const STEP_SECONDS = 3;               // how long you have to spot each step
export const TRAIN_STEPS = ['scan', 'say', 'change'];

const round2 = (n) => Math.round(n * 100) / 100;
const pounds = (n) => `£${n.toFixed(2)}`;

// Which steps of the shift go wrong: this many, spread over the customers at random.
export function planMistakes(trainShifts, random, customers = SHIFT_CUSTOMERS) {
  const count = TRAINEE_MISTAKES[Math.min(trainShifts, TRAINEE_MISTAKES.length - 1)];
  const slots = shuffled(Array.from({ length: customers * TRAIN_STEPS.length }, (_, i) => i), random);
  return new Set(slots.slice(0, count));
}

const tip = (question, good, bad, random) =>
  ({ question, choices: shuffled([{ text: good, good: true }, ...bad.map((text) => ({ text, good: false }))], random) });

// One step as the new worker does it, right or wrong, and the tip that puts a wrong one right.
export function makeStep(kind, wrong, customer, random) {
  const count = customer.items.length;
  if (kind === 'scan') {
    return { kind, wrong, says: wrong ? `Beep! ${count - 1} of ${count} things scanned.` : `Beep! All ${count} things scanned.`,
      tip: tip('Oops! What should I do?', 'Scan every thing', ['Skip the heavy ones', 'Only scan the first one'], random) };
  }
  if (kind === 'say') {
    const set = SAYINGS[Math.floor(random() * SAYINGS.length)];
    const good = set.find((s) => s.good), rude = set.filter((s) => !s.good);
    return { kind, wrong, says: wrong ? rude[Math.floor(random() * rude.length)].text : good.text,
      tip: tip('What should I have said?', good.text, rude.map((s) => s.text), random) };
  }
  const due = changeDue(customer);
  const offs = shuffled([0.5, 1, 0.1, -0.5, -1, -0.1].filter((d) => due + d >= 0), random);
  const given = wrong ? round2(due + offs[0]) : due;
  return { kind, wrong, says: `Here's ${pounds(given)} change.`, paid: `Paid ${pounds(customer.paidWith)} for ${pounds(customer.total)}`,
    tip: tip('What change should I have given?', pounds(due), [pounds(given === due ? round2(due + offs[1]) : given), pounds(round2(due + offs[wrong ? 1 : 2]))], random) };
}

// What one training shift does to your job: one more shift with this worker, and when they
// are trained, a bonus, one more helper and a new worker to train.
export function afterTraining(job) {
  const trainShifts = (job.trainShifts ?? 0) + 1;
  if (trainShifts < TRAIN_SHIFTS) return { job: { ...job, trainShifts }, trained: false, bonus: 0 };
  return { job: { ...job, trainShifts: 0, trainee: (job.trainee ?? 0) + 1, helpers: (job.helpers ?? 0) + 1 }, trained: true, bonus: TRAIN_BONUS };
}

// A trained helper works one shift a day for you, at half the pay of a good shift.
export const helperPay = (job) => payFor(job).good / 2;
export const helperFree = (job, day) => (job?.helpers ?? 0) > 0 && job.helperDay !== day;

// Who the new worker is: the town's people in turn, never the player.
export const traineeOf = (job, characters, playerId) => {
  const others = characters.filter((c) => c.id !== playerId);
  return others[(job.trainee ?? 0) % others.length];
};
