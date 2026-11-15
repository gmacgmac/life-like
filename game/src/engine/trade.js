// Selling on the street. Pure functions: who wants what, what they will pay, and whether an
// offer is taken. The shop decides what things cost; the street decides what they are worth.


export const MISSED_PREMIUM = 0.55;   // most a desperate buyer pays over the usual price
export const STILL_WANTS_PREMIUM = 0.2;
export const HAGGLE_TRIES = 3;        // refusals before they walk off

// 'missed' is the strongest: they went for it in the shop and the shelf was empty.
export function interestIn(person, product) {
  if (person.missing?.some((p) => p.id === product.id)) return 'missed';
  if (person.wants?.some((p) => p.id === product.id)) return 'wants';
  return 'none';
}

// The most this person would pay. Never shown to the player: you learn it by being refused.
export function reservePrice(person, product, basePrice) {
  const interest = interestIn(person, product);
  if (interest === 'none') return 0;
  const premium = interest === 'missed'
    ? MISSED_PREMIUM * (person.eagerness ?? 1)
    : STILL_WANTS_PREMIUM * (person.eagerness ?? 1);
  const ceiling = Math.round(basePrice * (1 + premium) * 100) / 100;
  return Math.min(ceiling, person.money ?? ceiling);
}

// What happens when you ask for `asking`. A refusal costs patience; run out and they go.
export function offerOutcome(person, product, basePrice, asking) {
  if (interestIn(person, product) === 'none') return { result: 'not interested' };
  const reserve = reservePrice(person, product, basePrice);
  if (reserve <= 0) return { result: 'cannot afford' };
  if (asking <= reserve) return { result: 'sold', paid: asking };
  return { result: 'too much', patienceLeft: Math.max(0, (person.patience ?? HAGGLE_TRIES) - 1) };
}

// Where the asking price starts, as a markup on the shop's normal price. Low enough that
// anyone who missed out says yes within their three tries if you come down a step at a time;
// it used to start so high that buyers walked off before you reached their price.
export const OPENING_MARKUP = 0.45;

export const suggestedAsk = (basePrice) => Math.round(basePrice * (1 + OPENING_MARKUP) * 100) / 100;

// How far one press of up or down moves the price: about a twentieth of what the thing is
// worth, so a 50p lip balm and a £9 palette both take a few presses, not dozens.
export const priceStep = (basePrice) => Math.max(0.1, Math.round(basePrice * 0.05 * 10) / 10);

// The street measures everything against the thing's normal price: never what you paid,
// and never which shop it came from. Pay over the odds for the last one and you can lose
// money; buy it cheap in the corner shop and you can make some.
export const streetBase = (item) => item.price;

export const sellTo = (person, item, asking) =>
  offerOutcome(person, item, streetBase(item), asking);

// The second-hand shop buys anything, at half its normal price, no haggling. It is the floor
// under the street: nothing you carry is ever worthless, but finding the person who wants it
// always pays better.
export const SECONDHAND_RATE = 0.5;
export const secondhandOffer = (item) =>
  Math.max(0.1, Math.round(streetBase(item) * SECONDHAND_RATE * 20) / 20);

// Profit on a sale, against what the item actually cost in the shop.
export const profitOn = (product, soldFor) =>
  Math.round((soldFor - (product.paid ?? 0)) * 100) / 100;

// The one thing this person most wants: something they missed out on beats something they
// are still looking for. Shown above their head so the player can read the crowd.
export const wantedItem = (person) => person.missing?.[0] ?? person.wants?.[0] ?? null;

// What they would say if you walked up to them.
export function wantLine(person, name) {
  const want = wantedItem(person);
  if (!want) return 'Just looking, thanks!';
  return person.missing?.some((p) => p.id === want.id)
    ? `I really want ${name(want)}!`
    : `I'm looking for ${name(want)}.`;
}

// Which of your stock this person would buy at some price, so the selling box can mark them
// and open on one of them instead of on something they will refuse.
export const buyableFrom = (person, stock) =>
  stock.map((item, i) => (interestIn(person, item) === 'none' ? -1 : i)).filter((i) => i >= 0);
