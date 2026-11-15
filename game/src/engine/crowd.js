// Shoppers: how they get in the way, how they are pushed past, and how they shove back.
//
// They were a wall before, which made a crowded aisle impossible rather than hard. Now the
// aisle is negotiable: lean on someone and they give ground, but lean too long and they
// shove you off. Everyone wants the same last bath bomb.

export const SHOPPER_WIDTH = 34;
export const PLAYER_WIDTH = 30;
const CONTACT = (SHOPPER_WIDTH + PLAYER_WIDTH) / 2;

export const PUSH_SPEED = 138;     // how fast you can shift someone, vs 240 walking
export const SHOVE_AFTER = 2.4;    // seconds of shoving before they shove back
export const SHOVE_BACK = 44;      // how far they knock you
export const CALM_AFTER_SHOVE = 3.5; // they let you alone for a while afterwards
export const STAGGER_TIME = 0.42;  // how long you are off balance
export const REACH_RANGE = 82;     // how far you can reach along the aisle, arm's length
const SHOPPER_REACH = 0.9;

export const shopperAt = (world, x, dir, side = null) =>
  world.shoppers.find((s) =>
    (side === null || s.side === side) &&
    Math.abs(s.x - x) < CONTACT && Math.sign(s.x - x) === dir);

// Walking into someone pushes both of you, slowly. Returns what happened so the caller can
// play a sound and shake the view.
export function pushPast(player, shopper, dir, dt, world) {
  // Someone who has just shoved you backs off rather than shoving again immediately.
  if ((shopper.calm ?? 0) <= 0) shopper.annoy += dt;
  shopper.facing = -dir;
  shopper.target = shopper.x;          // they stop browsing to deal with you

  if (shopper.annoy >= SHOVE_AFTER) {
    shopper.annoy = 0;
    shopper.calm = CALM_AFTER_SHOVE;
    shopper.shoving = 0.3;
    player.stagger = STAGGER_TIME;
    player.x = clampToAisle(world, player.x - dir * SHOVE_BACK);
    return 'shoved';
  }

  const step = dir * PUSH_SPEED * dt;
  shopper.x = clampToAisle(world, shopper.x + step);
  player.x = clampToAisle(world, player.x + step);
  return 'pushing';
}

// A click shove: a single firm nudge rather than a lean. Cheap to use, but it annoys them
// faster, so spamming it gets you shoved.
export function nudge(player, shopper, world) {
  const dir = Math.sign(shopper.x - player.x) || 1;
  shopper.x = clampToAisle(world, shopper.x + dir * 64);
  shopper.facing = -dir;
  if ((shopper.calm ?? 0) <= 0) shopper.annoy += SHOVE_AFTER * 0.34;
  shopper.nudged = 0.25;
  if (shopper.annoy >= SHOVE_AFTER) {
    shopper.annoy = 0;
    shopper.calm = CALM_AFTER_SHOVE;
    shopper.shoving = 0.3;
    player.stagger = STAGGER_TIME;
    player.x = clampToAisle(world, player.x - dir * SHOVE_BACK);
    return 'shoved';
  }
  return 'nudged';
}

const clampToAisle = (world, x) => Math.min(world.width - 40, Math.max(40, x));

// Shoppers browse their bay, then reach for something. The reach is visible and takes time,
// so you can watch someone going for the last one and try to get there first.
// Shoppers work their own list: head for the thing they want, reach for it, take it, move
// on. If the shelf is empty they give up on it, and that is what makes them a customer on
// the street later.
export function updateShoppers(world, dt, onTake) {
  for (const s of world.shoppers) {
    s.breath = (s.breath ?? Math.random() * 6) + dt * 2;
    s.shoving = Math.max(0, (s.shoving ?? 0) - dt);
    s.nudged = Math.max(0, (s.nudged ?? 0) - dt);
    s.annoy = Math.max(0, (s.annoy ?? 0) - dt * 0.35);
    s.calm = Math.max(0, (s.calm ?? 0) - dt);

    if (s.reach) {
      s.walk = (s.walk ?? 0) * (1 - Math.min(1, dt * 8));
      s.reach.t += dt;
      if (s.reach.t >= SHOPPER_REACH) {
        const slot = s.reach.slot;
        if (slot.count > 0) {
          slot.count -= 1;
          (s.got ??= []).push(slot.product);
          s.wants = (s.wants ?? []).filter((w) => w.id !== slot.product.id);
          onTake?.(s, slot);
        }
        s.reach = null;
        s.pause = 0.6 + Math.random() * 0.8;
      }
      continue;
    }

    s.pause = Math.max(0, (s.pause ?? 0) - dt);
    if (s.pause > 0) { s.walk = (s.walk ?? 0) * (1 - Math.min(1, dt * 8)); continue; }

    const hunt = nextWanted(world, s);
    s.hunting = hunt?.product ?? null;

    const target = hunt ? hunt.slot.x : browseTarget(world, s);
    const delta = target - s.x;
    const moving = Math.abs(delta) >= 5;
    if (moving) {
      s.facing = Math.sign(delta);
      s.x += Math.sign(delta) * s.speed * dt;
    } else if (hunt) {
      s.reach = { slot: hunt.slot, t: 0 };
    } else {
      s.target = browseTarget(world, s, true);
    }
    s.walk = (s.walk ?? 0) + ((moving ? 1 : 0) - (s.walk ?? 0)) * Math.min(1, dt * 7);
    s.phase = (s.phase ?? 0) + dt * (moving ? 5.2 : 0);
  }
}

// The next thing on their list that is actually in stock on their side of the aisle.
// Anything with nothing left is given up on and remembered.
function nextWanted(world, shopper) {
  for (const want of shopper.wants ?? []) {
    const slots = world.slots.filter((t) =>
      t.side === shopper.side && t.product?.id === want.id && t.count > 0);
    if (!slots.length) {
      shopper.gaveUpOn?.add(want.id);
      shopper.wants = shopper.wants.filter((w) => w.id !== want.id);
      continue;
    }
    const slot = slots.reduce((a, b) =>
      Math.abs(a.x - shopper.x) <= Math.abs(b.x - shopper.x) ? a : b);
    return { slot, product: want };
  }
  return null;
}

function browseTarget(world, shopper, renew = false) {
  if (renew || shopper.target === undefined) {
    const bay = world.bays[Math.floor(shopper.look) % world.bays.length];
    shopper.target = bay.x + Math.random() * bay.width;
  }
  return shopper.target;
}

// Staff keep the special offers on the shelf. That is the whole point of a special: the
// shop wants it gone, so it never runs out and never gets dear.
export function updateStaff(world, dt) {
  for (const w of world.staff ?? []) {
    w.breath = (w.breath ?? 0) + dt * 2;
    if (w.reach) {
      w.reach.t += dt;
      if (w.reach.t >= SHOPPER_REACH) {
        if (w.reach.slot.count < 3) w.reach.slot.count += 1;
        w.reach = null;
        w.pause = 0.5;
      }
      continue;
    }
    w.pause = Math.max(0, (w.pause ?? 0) - dt);
    if (w.pause > 0) continue;

    const needy = world.slots.filter((t) =>
      t.side === w.side && t.count < 3 && world.specials?.has(t.product?.id));
    if (!needy.length) { w.pause = 1.5; return; }
    const slot = needy.reduce((a, b) => Math.abs(a.x - w.x) <= Math.abs(b.x - w.x) ? a : b);
    const delta = slot.x - w.x;
    if (Math.abs(delta) < 5) {
      w.reach = { slot, t: 0 };
      w.walk = 0;
    } else {
      w.facing = Math.sign(delta);
      w.x += Math.sign(delta) * w.speed * dt;
      w.walk = (w.walk ?? 0) + (1 - (w.walk ?? 0)) * Math.min(1, dt * 7);
      w.phase = (w.phase ?? 0) + dt * 5.2;
    }
  }
}
