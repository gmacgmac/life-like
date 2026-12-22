import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seasonOn, showerAt, SEASONS, SEASON_DAYS } from '../src/engine/seasons.js';

test('the game starts in winter, and each season lasts four days before the next', () => {
  assert.equal(seasonOn(1), 'winter');
  assert.equal(seasonOn(SEASON_DAYS), 'winter');
  assert.deepEqual([5, 9, 13].map(seasonOn), ['spring', 'summer', 'autumn']);
  assert.equal(seasonOn(1 + SEASON_DAYS * SEASONS.length), 'winter', 'and round again');
});

test('it only showers in spring, and never all day', () => {
  const day = Array.from({ length: 14 * 60 }, (_, i) => 480 + i);
  for (const d of [1, 9, 13]) assert.ok(day.every((m) => showerAt(d, m) === 0));
  for (const d of [5, 6, 7, 8]) {
    const wet = day.filter((m) => showerAt(d, m) > 0).length;
    assert.ok(wet > 0 && wet < day.length / 2, `day ${d} has showers and dry spells`);
  }
});
