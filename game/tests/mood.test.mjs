import test from 'node:test';
import assert from 'node:assert/strict';
import { moodOf, stepFeelings, whatHappened, FEELING_SECONDS } from '../src/engine/mood.js';
import { HUNGRY_BELOW } from '../src/engine/home.js';
import { TIRED_BELOW } from '../src/engine/daytime.js';
import { gaitOf, poseAngles, jointsOf } from '../src/art/pose.js';
import { lookFromSeed } from '../src/art/looks.js';

const well = { hunger: 80, energy: 80 };
const day = { purse: 20, euros: 0, reputation: -40, hunger: 80, fine: undefined };

test('your bars set your mood: happy when they are fine, sleepy or hungry when one is low', () => {
  assert.equal(moodOf(well), 'happy');
  assert.equal(moodOf({ ...well, hunger: HUNGRY_BELOW - 1 }), 'hungry');
  assert.equal(moodOf({ ...well, energy: TIRED_BELOW - 1 }), 'sleepy');
  assert.equal(moodOf({ hunger: 5, energy: 5 }), 'sleepy');
});

test('being paid, eating and being trusted more make you glad; a fine or losing trust makes you cross', () => {
  assert.equal(whatHappened(day, { ...day, purse: 50 }), 'glad');
  assert.equal(whatHappened(day, { ...day, euros: 30 }), 'glad');
  assert.equal(whatHappened({ ...day, hunger: 40 }, { ...day, hunger: 65 }), 'glad');
  assert.equal(whatHappened(day, { ...day, reputation: -35 }), 'glad');
  assert.equal(whatHappened(day, { ...day, reputation: -45 }), 'cross');
  assert.equal(whatHappened(day, { ...day, purse: 10, fine: { day: 2 } }), 'cross');
  assert.equal(whatHappened(day, { ...day, scold: { t: 2 } }), 'cross', 'the boss tells you off');
  assert.equal(whatHappened(day, { ...day, reputation: -45, purse: 30 }), 'cross', 'a bad thing that pays is still bad');
});

test('spending, swapping money and getting slowly hungrier are nothing to remark on', () => {
  assert.equal(whatHappened(day, { ...day, purse: 5 }), null);
  assert.equal(whatHappened(day, { ...day, purse: 10, euros: 11 }), null);
  assert.equal(whatHappened({ ...day, euros: 11 }, { ...day, purse: 30, euros: 0 }), null);
  assert.equal(whatHappened(day, { ...day, hunger: 79.9 }), null);
});

test('a feeling lasts a few seconds, then your bars show again; opening a save is not a feeling', () => {
  let f = stepFeelings(null, { ...day, purse: 900 }, 0.1);
  assert.equal(moodOf(well, f), 'happy');
  f = stepFeelings(f, { ...day, purse: 930 }, 0.1);
  assert.equal(moodOf({ hunger: 80, energy: 5 }, f), 'glad', 'even when you are tired');
  for (let t = 0; t < FEELING_SECONDS - 0.5; t += 0.1) f = stepFeelings(f, { ...day, purse: 930 }, 0.1);
  assert.equal(moodOf(well, f), 'glad');
  for (let t = 0; t < 1; t += 0.1) f = stepFeelings(f, { ...day, purse: 930 }, 0.1);
  assert.equal(moodOf(well, f), 'happy');
});

test('happy people bounce as they walk; sleepy, hungry and cross ones go gently', () => {
  assert.deepEqual(['happy', 'glad', 'sleepy', 'hungry', 'cross'].map(gaitOf), ['bouncy', 'bouncy', 'gentle', 'gentle', 'gentle']);
  const most = (mood, part) => Math.max(...Array.from({ length: 60 }, (_, i) => Math.abs(poseAngles({ phase: i / 9, walk: 1 }, mood)[part])));
  for (const part of ['bob', 'legFront', 'armFront', 'hair']) assert.ok(most('happy', part) > most('sleepy', part) * 1.4, part);
});

test('a hand goes to a hungry tummy when you stand still, but not while walking or carrying', () => {
  const hand = (pose, busy) => jointsOf(pose, 'hungry', { busy }).near.hand;
  const [x, y] = hand({ walk: 0 });
  assert.ok(x > 45 && x < 60 && y > 90 && y < 115, 'on the tummy');
  assert.deepEqual(hand({ walk: 1 }), hand({ walk: 1 }, true));
  assert.ok(hand({ walk: 0 }, true)[0] < 45, 'a bag stays at your side');
});

test('no arm or leg ever stretches, whatever you are doing', () => {
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (const mood of ['happy', 'glad', 'sleepy', 'hungry', 'cross']) {
    for (const pose of [{}, { walk: 1, phase: 2 }, { walk: 0.2, phase: 4 }, { dance: 1, phase: 1 }]) {
      for (const yawn of [0, 0.5, 1]) for (const side of ['near', 'far']) {
        const j = jointsOf(pose, mood, { yawn })[side];
        assert.ok(far(j.shoulder, j.hand) < 46.1 && far(j.hip, j.foot) < 68.1, `${mood} ${side}`);
      }
    }
  }
});

test('the crowd has moods too: most are cheerful, a few are sleepy or grumpy, and each keeps theirs', () => {
  const moods = Array.from({ length: 400 }, (_, i) => lookFromSeed(i).mood);
  const share = (m) => moods.filter((x) => x === m).length / moods.length;
  assert.ok(share('happy') + share('calm') > 0.65);
  assert.ok(share('sleepy') > 0.03 && share('cross') > 0.03);
  assert.equal(lookFromSeed(7).mood, moods[7]);
});
