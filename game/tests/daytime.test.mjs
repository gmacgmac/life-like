import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  WAKE, NIGHT, MIDNIGHT, BEDTIME_FROM, DAY_SECONDS, MAX_DARK, FULL_ENERGY, TIRED_BELOW,
  advanceTime, isNight, crossed, darkness, clockText, getTireder, isTired, tooSleepy, tiredFactor, canSleep,
} from '../src/engine/daytime.js';

test('a day runs from 8 am to 10 pm in about ten minutes, and the clock stops at midnight', () => {
  assert.equal(advanceTime(WAKE, DAY_SECONDS), 22 * 60);
  assert.equal(advanceTime(23 * 60, 9999), MIDNIGHT);
  assert.equal(isNight(NIGHT - 1), false);
  assert.equal(isNight(NIGHT), true);
});

test('the clock reads like a real one', () => {
  assert.equal(clockText(WAKE), '8:00 am');
  assert.equal(clockText(12 * 60 + 30), '12:30 pm');
  assert.equal(clockText(21 * 60 + 5.9), '9:05 pm');
  assert.equal(clockText(MIDNIGHT), '12:00 am');
});

test('it is light all day, gets darker from dusk, and is darkest from night', () => {
  assert.equal(darkness(WAKE), 0);
  assert.equal(darkness(17 * 60), 0);
  const evening = darkness(19 * 60);
  assert.ok(evening > 0 && evening < MAX_DARK);
  assert.equal(darkness(NIGHT), MAX_DARK);
  assert.equal(darkness(23 * 60), MAX_DARK);
});

test('a warning is said once, when the time passes its mark', () => {
  assert.equal(crossed(NIGHT - 1, NIGHT, NIGHT), true);
  assert.equal(crossed(NIGHT, NIGHT + 1, NIGHT), false);
});

test('you are rested all day and tired by the evening, and slow down when tired', () => {
  const at = (minutes) => getTireder(FULL_ENERGY, minutes);
  assert.ok(!isTired(at(18 * 60 - WAKE)), 'tired by 6 pm');
  assert.ok(isTired(at(NIGHT - WAKE)), 'not tired by night');
  assert.equal(getTireder(5, 9999), 0);
  assert.equal(tiredFactor(FULL_ENERGY), 1);
  assert.ok(tiredFactor(TIRED_BELOW - 1) < 1);
  assert.ok(tiredFactor(0) < tiredFactor(TIRED_BELOW - 1));
  assert.equal(tooSleepy(0), true);
  assert.equal(tooSleepy(1), false);
});

test('no bed in the daytime unless you are tired; any bed from 7 pm', () => {
  assert.equal(canSleep(12 * 60, FULL_ENERGY), false);
  assert.equal(canSleep(BEDTIME_FROM, FULL_ENERGY), true);
  assert.equal(canSleep(12 * 60, TIRED_BELOW - 1), true);
});
