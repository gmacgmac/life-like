// Diving at the hotel pool (D154). Three bounces, each pressed just as the board dips, send you up;
// holding curls you into somersaults; letting go in time straightens you out before the water. One
// judge marks each part out of ten. Pure, so the timing and every mark are pinned by a test.

export const DIVES_A_DAY = 3;
export const POOL_SHUTS = 21 * 60;
export const DIVE = { minutes: 10, hunger: 4 };
export const BOUNCES = 3;

// One bounce: up off the board, then down on to it. It is at its lowest at `DIP`.
export const BOUNCE_SECS = 1.05, DIP = 0.84, OFF_BOARD = 0.62;
// A press this close to the dip is perfect, and one `SPREAD` further out is worth nothing.
const PERFECT = 0.075, SPREAD = 0.24;
export const pressWorth = (t) => Math.max(0, Math.min(1, 1 - (Math.abs(t - DIP) - PERFECT) / SPREAD));

// The way through the air. A better bounce gives longer up there.
export const DROP = 130, FALL = 300;           // the board's height over the water, and gravity, in pixels
export const airSecs = (power) => 1.3 + 0.9 * power;
export const heightAt = (power, t) => { const T = airSecs(power); return ((FALL * T) / 2 - DROP / T) * t - (FALL * t * t) / 2; };
// Turns are counted in whole somersaults: 0 is feet first and 0.5 head first, both straight in.
const TUCKED = 1 / 0.8, STRAIGHTEN = 0.18;     // turns a second curled up, and how fast you can put it right
export const offLine = (turns) => Math.abs(turns - Math.round(turns * 2) / 2);

// Where the board and your feet are as you bounce, in pixels: the hops get bigger with better presses.
const hopOf = (d) => 26 + 46 * (d.worth.at(-1) ?? 0);
export const hopHeight = (d) => (d.stage === 'bounce' && d.t < OFF_BOARD ? 4 * hopOf(d) * (d.t / OFF_BOARD) * (1 - d.t / OFF_BOARD) : 0);
export function boardSag(d) {
  if (d.stage === 'air') return 14 * Math.exp(-d.t * 4) * Math.cos(d.t * 26);
  if (d.stage !== 'bounce' || d.t < OFF_BOARD) return 0;
  const p = d.t < DIP ? (d.t - OFF_BOARD) / (DIP - OFF_BOARD) : (BOUNCE_SECS - d.t) / (BOUNCE_SECS - DIP);
  return (16 + hopOf(d) * 0.16) * Math.sin((p * Math.PI) / 2);
}

export const newDive = () => ({ stage: 'bounce', t: 0, n: 0, pressed: null, worth: [], turns: 0, tucked: false });

// `pressed` is a tap this frame and `held` whether the key is down.
export function diveStep(dive, dt, pressed, held) {
  const d = { ...dive, t: dive.t + dt };
  if (d.stage === 'bounce') {
    // Only the first press of a bounce counts, so tapping fast does not help.
    if (pressed && d.pressed === null) d.pressed = pressWorth(d.t);
    if (d.t < BOUNCE_SECS) return d;
    const worth = [...d.worth, d.pressed ?? 0];
    if (worth.length < BOUNCES) return { ...d, worth, n: d.n + 1, t: d.t - BOUNCE_SECS, pressed: null };
    return { ...d, worth, stage: 'air', t: 0, power: worth.reduce((a, b) => a + b, 0) / BOUNCES };
  }
  if (d.stage === 'air') {
    d.tucked = held;
    if (held) d.turns += TUCKED * dt;
    else {
      const to = Math.round(d.turns * 2) / 2, left = to - d.turns;
      d.turns += Math.sign(left) * Math.min(Math.abs(left), STRAIGHTEN * dt);
    }
    return d.t < airSecs(d.power) ? d : { ...d, stage: 'splash', t: 0, ...judge(d) };
  }
  return d;
}

// The judges, in the order they sit: the bounce, the somersaults and the splash. The mark is their
// average, rounded down, so a 10 needs all three to give a 10.
export function judge({ power, turns, tucked }) {
  const neat = offLine(turns), done = Math.round(turns * 2) / 2;
  const bounce = Math.max(1, Math.round(power * 10));
  const spin = Math.min(10, 2 + done * 4);
  // Still curled up is a cannonball: a lovely big splash, but not a neat one.
  const splash = Math.max(1, Math.min(tucked ? 4 : 10, Math.round(10 - Math.max(0, neat - 0.03) * 60)));
  const marks = [bounce, spin, splash];
  return { marks, mark: Math.floor(marks.reduce((a, b) => a + b, 0) / 3), entry: tucked ? 'cannonball' : neat > 0.14 ? 'flop' : neat > 0.06 ? 'wonky' : 'neat', somersaults: done };
}

export const poolOpen = (time) => time < POOL_SHUTS;
export const divesLeft = (booking, day) => DIVES_A_DAY - (booking?.dives?.day === day ? booking.dives.count : 0);
export const countDive = (booking, day) => ({ ...booking, dives: { day, count: DIVES_A_DAY - divesLeft(booking, day) + 1 } });

// A perfect 10 makes that night free, once a day. It comes off the bill, or, for a stay that is
// already paid for, back into the purse you paid from.
export function winNight({ booking, purse }, day) {
  if (booking.freeDay === day) return { booking, purse, won: false, back: 0 };
  const back = booking.paid ? booking.price ?? 0 : 0;
  return { booking: { ...booking, freeDay: day, free: (booking.free ?? 0) + (booking.paid ? 0 : 1) }, purse: Math.round((purse + back) * 100) / 100, won: true, back };
}
