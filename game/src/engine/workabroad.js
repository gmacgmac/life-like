// Jobs abroad (D136): a café or a stall in another country. You ask there, answer one money
// question in euros and one language question, and serve customers who say hello in their own
// language. Paid in euros, more than at home because it is harder, with a €1 tip for each
// customer greeted back in the right words; a wrong word is taught to you, with no tip.
// Pure, so each rule is pinned by a test.

import { ABROAD_JOBS, LANGUAGE_QUESTIONS } from '../../data/jobs.js';
import { shuffled } from './office.js';
import { euro } from './currency.js';

export const ABROAD_PAY = { lazy: 20, good: 30, great: 40 };
export const TIP = 1;
export const GREETINGS = { france: 'Bonjour', spain: 'Hola', italy: 'Ciao', england: 'Hello' };
export const TOURIST_CHANCE = 0.25;    // how often a customer is a tourist from England

const round2 = (n) => Math.round(n * 100) / 100;

export const abroadJob = (id) => ABROAD_JOBS.find((j) => j.id === id) ?? null;
export const abroadJobAt = (place) => ABROAD_JOBS.find((j) => j.place === place && j.open) ?? null;
export const hireAbroad = (job) => ({ id: job.id, mistakes: 0, shifts: 0 });

// A customer's hello: mostly the country's own word, sometimes a tourist's "Hello". You pick
// your answer from three words, one of them right.
export function makeGreeting(place, random) {
  const from = random() < TOURIST_CHANCE ? 'england' : place;
  const word = GREETINGS[from];
  const others = shuffled(Object.values(GREETINGS).filter((w) => w !== word), random).slice(0, 2);
  return { from, word, choices: shuffled([word, ...others], random) };
}
export const greetBack = (greeting, choice) => (choice === greeting.word ? TIP : 0);

// One money question from the menu (the change from a note), and one language question.
export function moneyQuestion(menu, random) {
  const item = menu[Math.floor(random() * menu.length)];
  const paid = random() < 0.5 ? 5 : 10;
  const change = round2(paid - item.price);
  const near = [round2(change + 0.5), round2(change > 1 ? change - 1 : change + 1)];
  return {
    ask: `A ${item.name.toLowerCase()} is ${euro(item.price)}. They pay with ${euro(paid)}. How much change?`,
    answers: shuffled([{ text: euro(change), good: true }, ...near.map((n) => ({ text: euro(n), good: false }))], random),
  };
}
export function languageQuestion(random) {
  const q = LANGUAGE_QUESTIONS[Math.floor(random() * LANGUAGE_QUESTIONS.length)];
  return { ask: q.ask, answers: shuffled(q.answers, random) };
}
export const pickAbroadQuestions = (job, random) => [moneyQuestion(job.menu, random), languageQuestion(random)];
// Only two questions, so both must be right.
export const abroadPassed = (chosen) => chosen.every((a) => a.good);
