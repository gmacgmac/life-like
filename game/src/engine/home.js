// Life at home: the caravan in the park, the days, being hungry, the cupboard, the taxi and
// cooking dinner. Pure, so each rule the designer set is pinned by a test.

export const FULL = 100;
export const TAXI_FARE = 4;
// A full tummy lasts about ten minutes of play, so most days need a dinner (D90).
export const HUNGER_PER_SECOND = FULL / 600;
export const HUNGRY_BELOW = 30;
// A meal fills half your tummy and a snack a quarter, so a day wants three meals; you wake a
// quarter full, ready for breakfast (D115).
export const MEAL_FILL = FULL / 2;
export const SNACK_FILL = FULL / 4;
export const WAKE_HUNGER = FULL / 4;

export const getHungrier = (hunger, dt) => Math.max(0, hunger - HUNGER_PER_SECOND * dt);

// Hungry and you walk slowly; starving and you crawl (D90).
export const walkFactor = (hunger) => (hunger <= 0 ? 0.45 : hunger < HUNGRY_BELOW ? 0.65 : 1);

// True the moment the tummy crosses into hungry, so the warning is said once, not every frame.
export const justGotHungry = (before, after) => before >= HUNGRY_BELOW && after < HUNGRY_BELOW;

// Moving one thing between what you carry and the cupboard (D89).
export function moveItem(from, to, index) {
  if (index < 0 || index >= from.length) return { from, to };
  return { from: from.filter((_, i) => i !== index), to: [...to, from[index]] };
}

// You can cook with things you carry or things in the cupboard.
export const canCook = (recipe, stock, store) =>
  recipe.needs.every((f) => [...stock, ...store].some((p) => p.familyId === f));

const fill = (hunger, amount) => Math.min(FULL, hunger + amount);

// Takes one thing of a family, from the cupboard first.
function useOne(familyId, stock, store) {
  const inStore = store.findIndex((p) => p.familyId === familyId);
  if (inStore >= 0) return { stock, store: store.filter((_, i) => i !== inStore) };
  const i = stock.findIndex((p) => p.familyId === familyId);
  return { stock: stock.filter((_, j) => j !== i), store };
}

// Uses one of each ingredient, cupboard first, and fills half your tummy. Returns null if
// something is missing.
export function cook(recipe, { stock, store, hunger }) {
  if (!canCook(recipe, stock, store)) return null;
  let out = { stock, store };
  for (const f of recipe.needs) out = useOne(f, out.stock, out.store);
  return { ...out, hunger: fill(hunger, MEAL_FILL) };
}

// Eating a snack you have (a product, cupboard first) fills a quarter. A cake is cut into
// slices: the cake stays until its last slice is eaten.
export function eatSnack(snack, { stock, store, hunger }) {
  const all = [...store, ...stock];
  const item = all.find((p) => p.familyId === snack.familyId && (!snack.productId || p.id === snack.productId));
  if (!item) return null;
  const left = (item.slices ?? snack.slices ?? 1) - 1;
  const swap = (list) => list.flatMap((p) => (p !== item ? [p] : left > 0 ? [{ ...p, slices: left }] : []));
  return { stock: swap(stock), store: swap(store), hunger: fill(hunger, SNACK_FILL) };
}

// What the kitchen offers for what you typed (D115): each snack you have, by its own name;
// snacks you have none of; then every meal. Words match a name, its meal ("breakfast") or
// what goes in it ("cheese"). Things you can eat now come first.
export function kitchenChoices(search, { stock, store }, { recipes, snacks, nameOf, nounOf }) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const fits = (s) => words.every((w) => s.toLowerCase().includes(w));
  const all = [...store, ...stock];
  const out = [];
  for (const snack of snacks) {
    const have = [...new Map(all.filter((p) => p.familyId === snack.familyId).map((p) => [p.id, p])).values()];
    for (const p of have) {
      const name = nameOf(p);
      if (fits(`${name} snack`)) {
        out.push({ kind: 'snack', name, snack: { ...snack, productId: p.id }, can: true, slices: p.slices ?? snack.slices });
      }
    }
    const noun = nounOf(snack.familyId);
    if (!have.length && fits(`${noun} snack`)) out.push({ kind: 'snack', name: noun, snack, can: false });
  }
  for (const recipe of recipes) {
    if (fits(`${recipe.name} ${recipe.meal} ${recipe.needs.map(nounOf).join(' ')}`)) {
      out.push({ kind: 'meal', name: recipe.name, recipe, can: canCook(recipe, stock, store) });
    }
  }
  return [...out.filter((c) => c.can), ...out.filter((c) => !c.can)];
}

// Waking up: a new day, a quarter full whatever you went to bed on, and new people asking for things. Letters you are
// carrying are still yours to post (D91).
export function newDay({ day, letters }) {
  return {
    day: day + 1,
    hunger: WAKE_HUNGER,
    letters: letters.filter((l) => l.carried),
    requests: [],
  };
}

export const canTakeTaxi = (purse) => purse >= TAXI_FARE;

// Going to bed, in seconds (D116, D122): stand by the bed, lie down as the covers come up,
// close your eyes, the room goes dark for a night of about three minutes while the wall clock
// goes round, then the last half minute lightens into morning.
export const BEDTIME = { lie: 0.5, covered: 1.4, eyes: 2.0, dark: 3.4, night: 150, morning: 180 };
const DAY_MINUTES = 24 * 60;
const between = (t, from, to) => Math.max(0, Math.min(1, (t - from) / (to - from)));

// What the wall clock says `t` seconds into bedtime, having gone to bed at `from`: still
// `from` until your eyes close, then round through the night to 8:00 am.
export function nightClock(t, from, wake) {
  const p = between(t, BEDTIME.eyes, BEDTIME.morning);
  return (from + p * (wake + DAY_MINUTES - from)) % DAY_MINUTES;
}

export function bedtimeAt(t) {
  const B = BEDTIME;
  return {
    lying: t >= B.lie,
    cover: between(t, B.lie, B.covered),
    eyesClosed: t >= B.eyes,
    dark: t < B.night ? between(t, B.eyes, B.dark) : 1 - between(t, B.night, B.morning),
    dawn: between(t, B.night, B.morning),
    done: t >= B.morning,
  };
}

// Inside the caravan: walk to a thing and press Enter to use it.
export const HOME_SPOTS = [
  { id: 'bed', x: 170, label: 'Bed: press Enter to sleep' },
  { id: 'cupboard', x: 420, label: 'Cupboard: press Enter to put things away' },
  { id: 'cooker', x: 650, label: 'Kitchen: press Enter to eat or cook' },
  { id: 'door', x: 870, label: 'Door: press Enter to go outside' },
  { id: 'desk', x: 765, label: 'Desk: press Enter to write a shopping list' },
  // Just past the first screen, on the way to the space you fill yourself (D158).
  { id: 'wardrobe', x: 1020, label: 'Wardrobe: press Enter to change your clothes' },
  // Only in a home with a making table (D133).
  { id: 'table', x: 535, label: 'Making table: press Enter to make stamps', table: true },
];
export const spotAt = (x, table = false) => HOME_SPOTS.find((s) => (table || !s.table) && Math.abs(s.x - x) < 70) ?? null;
