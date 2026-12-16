// Requests: people on the street who ask you to fetch one exact thing for a reward. They are
// the reason to go back into a shop with a purpose, and the way reputation goes up.

export const REQUEST_MARKUP = 0.7;          // reward over the item's normal price
export const MAX_REQUESTS = 2;              // how many people are asking at once
export const REPUTATION_FOR_REQUEST = 10;   // raised so reputation climbs at a pace a player notices (D86)
export const REQUEST_SPOTS = [760, 1360];   // where requesters stand on the street
const AFFORDABLE = 6;                       // only ask for things a player can buy

// Paid in whole 50ps and never less than £2, so the reward always feels worth the trip.
export const requestReward = (product) =>
  Math.max(2, Math.round(product.price * (1 + REQUEST_MARKUP) * 2) / 2);

// Top the requests back up to the limit, avoiding repeats and anything too dear to buy.
// Each street has its own people asking, `street` says which (D119).
export function topUpRequests(existing, products, random, makeId, street = 'home') {
  const out = [...existing];
  const here = out.filter((r) => (r.street ?? 'home') === street);
  const taken = new Set(out.map((r) => r.productId));
  const spots = REQUEST_SPOTS.filter((x) => !here.some((r) => r.x === x));
  const pool = products.filter((p) => p.price <= AFFORDABLE && !taken.has(p.id));
  let count = here.length;
  while (count < MAX_REQUESTS && pool.length && spots.length) {
    count += 1;
    const product = pool.splice(Math.floor(random() * pool.length), 1)[0];
    out.push({
      id: makeId(),
      productId: product.id,
      reward: requestReward(product),
      look: Math.floor(random() * 1e6),
      x: spots.shift(),
      ...(street === 'home' ? {} : { street }),
    });
  }
  return out;
}

// Exact match only, like the shopping list: Lavender is not Vanilla.
export const deliverableIndex = (request, stock) => stock.findIndex((p) => p.id === request.productId);

// Hand it over: the item leaves your stock, the reward goes in your purse, and your
// reputation goes up. Returns null if you have not got the thing.
export function deliver({ purse, stock, reputation, requests }, requestId) {
  const request = requests.find((r) => r.id === requestId);
  if (!request) return null;
  const at = deliverableIndex(request, stock);
  if (at === -1) return null;
  return {
    purse: Math.round((purse + request.reward) * 100) / 100,
    stock: stock.filter((_, i) => i !== at),
    reputation: Math.min(100, reputation + REPUTATION_FOR_REQUEST),
    requests: requests.filter((r) => r.id !== requestId),
    reward: request.reward,
  };
}
