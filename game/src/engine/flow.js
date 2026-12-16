// The rules for getting in and out: the door, the receipt, and what you carry onto the
// street. Pure, so the ways a run used to get lost are each pinned by a test.

export const DOOR_RANGE = 80;          // how close to a door counts as at it
export const RECEIPT_GUARD = 1.0;      // seconds the receipt ignores Enter, so it is read
export const STREET_SPAWN_GAP = 260;   // how far from the shop door you come out

// An empty trolley walks you out. A full one is told to pay; the door never restarts the
// game or sends you to character select, which used to lose the whole run.
export const doorAction = (bagLength) => (bagLength === 0 ? 'walk-out' : 'pay-first');

export const canLeaveReceipt = (shownAt, now) => now - shownAt >= RECEIPT_GUARD;

// Far enough from the door that a single step cannot put you back inside by accident.
export const streetSpawnX = (doorX) => doorX + STREET_SPAWN_GAP;
export const isAtDoor = (x, doorX) => Math.abs(x - doorX) < DOOR_RANGE;

// What you walk out with. With no receipt (you bought nothing) your money and stock are
// exactly what they were.
// A random list is someone else's shopping, so only the extras are yours to keep. A list you
// wrote yourself is your own shopping, so everything you paid for comes home with you.
export function leaveShop({ purse, stock }, receipt) {
  if (!receipt) return { purse, stock: [...stock] };
  const yours = receipt.ownList ? receipt.scanned.map((s) => s.product) : receipt.surplus;
  return {
    purse: round2(purse - receipt.spent),
    stock: [...stock, ...yours],
  };
}

// The three numbers you need at a till: what you had, what it comes to, and either the
// change or how far over you are.
export function tillSummary(had, total) {
  const diff = round2(had - total);
  return { had: round2(had), total: round2(total), change: Math.max(0, diff), over: Math.max(0, -diff) };
}

const round2 = (n) => Math.round(n * 100) / 100;
