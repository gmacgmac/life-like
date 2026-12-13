// Life at home: the caravan in the park, the days, being hungry, the cupboard, the taxi and
// cooking dinner. Pure, so each rule the designer set is pinned by a test.

export const FULL = 100;
export const TAXI_FARE = 4;
// A full tummy lasts about ten minutes of play, so most days need a dinner (D90).
export const HUNGER_PER_SECOND = FULL / 600;
export const HUNGRY_BELOW = 30;
export const OVERNIGHT_HUNGER = 20;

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

// Uses one of each ingredient, from the cupboard first, and fills you up. Returns null if
// something is missing.
export function cook(recipe, { stock, store }) {
  if (!canCook(recipe, stock, store)) return null;
  let s = [...stock];
  let c = [...store];
  for (const f of recipe.needs) {
    const inStore = c.findIndex((p) => p.familyId === f);
    if (inStore >= 0) c = c.filter((_, i) => i !== inStore);
    else { const i = s.findIndex((p) => p.familyId === f); s = s.filter((_, j) => j !== i); }
  }
  return { stock: s, store: c, hunger: FULL };
}

// Waking up: a new day, a little hungrier, and new people asking for things. Letters you are
// carrying are still yours to post (D91).
export function newDay({ day, hunger, letters }) {
  return {
    day: day + 1,
    hunger: Math.max(0, hunger - OVERNIGHT_HUNGER),
    letters: letters.filter((l) => l.carried),
    requests: [],
  };
}

export const canTakeTaxi = (purse) => purse >= TAXI_FARE;

// Inside the caravan: walk to a thing and press Enter to use it.
export const HOME_SPOTS = [
  { id: 'bed', x: 170, label: 'Bed: press Enter to sleep' },
  { id: 'cupboard', x: 420, label: 'Cupboard: press Enter to put things away' },
  { id: 'cooker', x: 650, label: 'Cooker: press Enter to make dinner' },
  { id: 'door', x: 870, label: 'Door: press Enter to go outside' },
  { id: 'desk', x: 765, label: 'Desk: press Enter to write a shopping list' },
];
export const spotAt = (x) => HOME_SPOTS.find((s) => Math.abs(s.x - x) < 70) ?? null;
