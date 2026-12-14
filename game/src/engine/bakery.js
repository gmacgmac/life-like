// Baking at the bakery (D117): an order ticket names a bake; put its two ingredients in from
// four bowls, then take it out of the oven in the golden zone. Pure, so each rule is tested.

export const INGREDIENTS = {
  dough: 'Dough', pastry: 'Pastry', cakemix: 'Cake mix', jam: 'Jam', chocolate: 'Chocolate',
  butter: 'Butter', sausage: 'Sausage', meat: 'Meat and gravy', icing: 'Icing', candles: 'Candles',
  seeds: 'Seeds',
};

// Each bake looks like the bakery's own product, so `familyId` and `variant` pick its picture.
export const BAKES = [
  { id: 'jamdoughnut', name: 'Jam doughnuts', needs: ['dough', 'jam'], familyId: 'doughnut', variant: 'Jam' },
  { id: 'chocdoughnut', name: 'Chocolate doughnuts', needs: ['dough', 'chocolate'], familyId: 'doughnut', variant: 'Chocolate' },
  { id: 'croissant', name: 'Croissants', needs: ['pastry', 'butter'], familyId: 'croissant' },
  { id: 'sausageroll', name: 'Sausage rolls', needs: ['pastry', 'sausage'], familyId: 'sausageroll' },
  { id: 'pie', name: 'Pies', needs: ['pastry', 'meat'], familyId: 'pie' },
  { id: 'cupcake', name: 'Cupcakes', needs: ['cakemix', 'icing'], familyId: 'cupcake' },
  { id: 'birthdaycake', name: 'Birthday cake', needs: ['cakemix', 'candles'], familyId: 'birthdaycake' },
  { id: 'rolls', name: 'Bread rolls', needs: ['dough', 'seeds'], familyId: 'rolls' },
];
export const BOWLS = 4;

// How long the oven takes to go from cold to burnt, and how wide the golden zone is.
export const OVEN_SECONDS = 5;
export const ZONE = 0.18;

const pick = (list, random) => list[Math.floor(random() * list.length)];
function shuffled(list, random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// The bake's two ingredients and two others, in a random order, and where golden starts.
export function makeOrder(random) {
  const bake = pick(BAKES, random);
  const others = shuffled(Object.keys(INGREDIENTS).filter((i) => !bake.needs.includes(i)), random);
  return {
    bakeId: bake.id,
    bowls: shuffled([...bake.needs, ...others.slice(0, BOWLS - bake.needs.length)], random),
    added: [],
    zoneFrom: 0.55 + random() * 0.15,
  };
}

export const bakeOf = (order) => BAKES.find((b) => b.id === order.bakeId);

// One bowl pressed: in it goes, or it is the wrong thing, or it is already in.
// `ready` means everything is in and it can go in the oven.
export function addBowl(order, index) {
  const ingredient = order.bowls[index];
  if (!bakeOf(order).needs.includes(ingredient)) return { order, result: 'wrong' };
  if (order.added.includes(ingredient)) return { order, result: 'already' };
  const next = { ...order, added: [...order.added, ingredient] };
  return { order: next, result: next.added.length === bakeOf(order).needs.length ? 'ready' : 'added' };
}

export const heatAt = (seconds) => Math.min(1, seconds / OVEN_SECONDS);

// Space at this heat: still raw, just right, or burnt. Left in until full heat is burnt too.
export function takeOut(heat, order) {
  if (heat < order.zoneFrom) return 'raw';
  if (heat > order.zoneFrom + ZONE) return 'burnt';
  return 'golden';
}
