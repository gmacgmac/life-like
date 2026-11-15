import test from 'node:test';
import assert from 'node:assert/strict';
import { wrapWords } from '../src/art/effects.js';

// A stand-in for the canvas: every character is 7 pixels wide.
const ctx = { measureText: (s) => ({ width: s.length * 7 }) };

test('a long sentence wraps into lines that fit, losing no words', () => {
  const text = "Can you get me Coconut shampoo, 250ml? I'll pay £5.50 and say thank you very much!";
  const lines = wrapWords(ctx, text, 150);
  assert.ok(lines.length > 1);
  for (const l of lines) assert.ok(l.length * 7 <= 150 || !l.includes(' '), l);
  assert.equal(lines.join(' '), text);
});

test('a short sentence stays on one line', () => {
  assert.deepEqual(wrapWords(ctx, 'Thank you!', 150), ['Thank you!']);
});
