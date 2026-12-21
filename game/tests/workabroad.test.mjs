import test from 'node:test';
import assert from 'node:assert/strict';
import { rng } from '../src/engine/list.js';
import { shiftPay, earlyPay, SHIFTS } from '../src/engine/office.js';
import {
  ABROAD_PAY, TIP, GREETINGS, abroadJob, abroadJobAt, makeGreeting, greetBack, moneyQuestion, pickAbroadQuestions, abroadPassed,
} from '../src/engine/workabroad.js';

test('a job in each country: the café in Paris, the churros stall in Spain, the gelato cart in Italy', () => {
  assert.equal(abroadJobAt('france').id, 'cafe-paris');
  assert.equal(abroadJobAt('spain').id, 'churros');
  assert.equal(abroadJobAt('italy').id, 'gelato');
  assert.equal(abroadJobAt('seaside'), null);
  for (const id of ['cafe-paris', 'churros', 'gelato']) {
    const menu = abroadJob(id).menu;
    assert.ok(menu.length >= 5 && menu.length <= 6, `${id}: a small menu of five or six things`);
    assert.ok(menu.every((m) => m.price >= 1 && m.price <= 4), `${id}: prices from €1 to €4`);
  }
});

test('a customer says hello in their language, mostly the country\'s own; one of your three words is right', () => {
  const random = rng(7), seen = new Set();
  for (let i = 0; i < 200; i++) {
    const gr = makeGreeting('france', random);
    seen.add(gr.word);
    assert.equal(gr.choices.length, 3);
    assert.equal(new Set(gr.choices).size, 3);
    assert.ok(gr.choices.includes(gr.word));
    assert.equal(gr.word, GREETINGS[gr.from]);
  }
  assert.deepEqual([...seen].sort(), ['Bonjour', 'Hello'], 'in France: Bonjour, or a tourist\'s Hello');
  assert.ok(Array.from({ length: 50 }, () => makeGreeting('italy', random).word).includes('Ciao'));
  assert.ok(Array.from({ length: 50 }, () => makeGreeting('spain', random).word).includes('Hola'));
});

test('the right word back earns a €1 tip; a wrong one earns nothing', () => {
  const gr = { from: 'spain', word: 'Hola', choices: ['Ciao', 'Hola', 'Hello'] };
  assert.equal(greetBack(gr, 'Hola'), TIP);
  assert.equal(TIP, 1);
  assert.equal(greetBack(gr, 'Ciao'), 0);
});

test('a shift abroad pays €20, €30 or €40, more than at home; going early pays half', () => {
  const pace = SHIFTS.counter;
  assert.equal(shiftPay({ mistakes: 0, seconds: 5 * pace.fast, pace, pays: ABROAD_PAY }).pay, 40);
  assert.equal(shiftPay({ mistakes: 2, seconds: 5 * pace.slow, pace, pays: ABROAD_PAY }).pay, 30);
  assert.equal(shiftPay({ mistakes: 5, seconds: 5 * pace.slow, pace, pays: ABROAD_PAY }).pay, 20);
  assert.equal(shiftPay({ mistakes: 0, seconds: 5 * pace.fast, pace }).pay, 30, 'home is unchanged');
  assert.equal(earlyPay({ mistakes: 0, seconds: pace.fast, served: 1, pace, pays: ABROAD_PAY }), 20);
});

test('the interview asks one money question in euros and one language question; both must be right', () => {
  const qs = pickAbroadQuestions(abroadJob('cafe-paris'), rng(3));
  assert.equal(qs.length, 2);
  assert.match(qs[0].ask, /€/);
  assert.equal(qs[0].answers.filter((a) => a.good).length, 1);
  assert.equal(qs[1].answers.filter((a) => a.good).length, 1);
  assert.equal(abroadPassed([{ good: true }, { good: true }]), true);
  assert.equal(abroadPassed([{ good: true }, { good: false }]), false);
});

test('the money question\'s right answer is the real change, and its wrong answers differ', () => {
  const menu = [{ name: 'Croissant', price: 1.5 }];
  for (let seed = 1; seed < 30; seed++) {
    const q = moneyQuestion(menu, rng(seed));
    const paid = Number(q.ask.match(/pay with €(\d+)/)[1]);
    assert.equal(q.answers.find((a) => a.good).text, `€${(paid - 1.5).toFixed(2)}`);
    assert.equal(new Set(q.answers.map((a) => a.text)).size, 3);
  }
});
