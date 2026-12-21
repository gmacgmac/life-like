import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planMistakes, makeStep, afterTraining, helperPay, helperFree, traineeOf, TRAIN_STEPS, TRAIN_BONUS } from '../src/engine/training.js';
import { changeDue } from '../src/engine/office.js';
import { CHARACTERS } from '../data/characters.js';
import { rng } from '../src/engine/list.js';

const customer = { items: [{}, {}, {}], total: 7.5, paidWith: 10 };

test('the new worker makes 3, then 2, then 1 mistake a shift, at different steps', () => {
  const random = rng(3);
  [3, 2, 1, 1].forEach((n, shift) => {
    const plan = planMistakes(shift, random);
    assert.equal(plan.size, n);
    for (const slot of plan) assert.ok(slot >= 0 && slot < 5 * TRAIN_STEPS.length);
  });
});

test('every step has a tip with exactly one right choice out of three, and a wrong step looks wrong', () => {
  const random = rng(8);
  for (let i = 0; i < 100; i++) {
    for (const kind of TRAIN_STEPS) {
      for (const wrong of [false, true]) {
        const step = makeStep(kind, wrong, customer, random);
        assert.equal(step.tip.choices.length, 3);
        assert.equal(step.tip.choices.filter((c) => c.good).length, 1);
        assert.equal(new Set(step.tip.choices.map((c) => c.text)).size, 3);
        if (kind === 'change') assert.equal(step.says === `Here's £${changeDue(customer).toFixed(2)} change.`, !wrong);
        if (kind === 'scan') assert.equal(step.says.includes('All'), !wrong);
      }
    }
  }
});

test('three training shifts train a worker: a £50 bonus, a helper, and a new worker', () => {
  let job = { id: 'waitrose', rank: 3 };
  for (let i = 0; i < 2; i++) {
    const out = afterTraining(job);
    assert.equal(out.trained, false);
    job = out.job;
  }
  const out = afterTraining(job);
  assert.deepEqual([out.trained, out.bonus, out.job.helpers, out.job.trainee, out.job.trainShifts], [true, TRAIN_BONUS, 1, 1, 0]);
});

test('a helper works once a day for half a good shift at your step', () => {
  const job = { rank: 3, helpers: 1, helperDay: 4 };
  assert.equal(helperPay(job), 25);
  assert.equal(helperFree(job, 4), false);
  assert.equal(helperFree(job, 5), true);
  assert.equal(helperFree({ rank: 3 }, 5), false);
});

test('the new worker is never you, and the next one is someone new', () => {
  const me = CHARACTERS[0].id;
  const a = traineeOf({ trainee: 0 }, CHARACTERS, me), b = traineeOf({ trainee: 1 }, CHARACTERS, me);
  assert.notEqual(a.id, me);
  assert.notEqual(a.id, b.id);
});
