import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createErrorGuard } from '../src/engine/guard.js';

test('a one-off mistake is skipped and the game carries on', () => {
  const guard = createErrorGuard({ limit: 20 });
  assert.deepEqual(guard.failed(), { first: true, stuck: false });
  for (let i = 0; i < 60; i++) guard.ok(1 / 60);
  // Long after, a new mistake is the first of a new run, and still not stuck.
  assert.deepEqual(guard.failed(), { first: true, stuck: false });
});

test('a mistake every frame gets stuck, and is only reported once', () => {
  const guard = createErrorGuard({ limit: 20 });
  const runs = Array.from({ length: 21 }, () => guard.failed());
  assert.equal(runs.filter((r) => r.first).length, 1);
  assert.equal(runs.at(-1).stuck, true);
  assert.ok(runs.slice(0, 20).every((r) => !r.stuck));
});

test('mistakes far apart never add up to stuck', () => {
  const guard = createErrorGuard({ limit: 20 });
  for (let i = 0; i < 100; i++) {
    assert.equal(guard.failed().stuck, false);
    for (let f = 0; f < 30; f++) guard.ok(1 / 60);
  }
});
