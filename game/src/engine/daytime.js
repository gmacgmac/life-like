// The time of day and being tired (D110). Time is minutes since midnight. A day runs from
// waking at 8:00 am to 10:00 pm in about ten minutes of play, like a full tummy does. Pure, so
// each rule is pinned by a test.

export const WAKE = 8 * 60;
export const DUSK = 17 * 60 + 30;          // the sky starts to darken
export const BEDTIME_FROM = 19 * 60;       // you may go to bed from here
export const NIGHT = 21 * 60;              // dark, closed, nobody about
export const VERY_LATE = 23 * 60;
export const MIDNIGHT = 24 * 60;           // still up: you fall asleep where you are
const DAY_END = 22 * 60;
export const DAY_SECONDS = 600;
export const MINUTES_PER_SECOND = (DAY_END - WAKE) / DAY_SECONDS;

export const advanceTime = (time, dt) => Math.min(MIDNIGHT, time + dt * MINUTES_PER_SECOND);
export const isNight = (time) => time >= NIGHT;
export const crossed = (before, after, mark) => before < mark && after >= mark;

// How dark the outside is, 0 to MAX_DARK, getting darker from dusk until night.
export const MAX_DARK = 0.62;
export const darkness = (time) =>
  time <= DUSK ? 0 : Math.min(MAX_DARK, MAX_DARK * (time - DUSK) / (NIGHT - DUSK));

// "8:00 am", "12:30 pm", "9:05 pm".
export function clockText(time) {
  const t = Math.floor(time) % MIDNIGHT;
  const h = Math.floor(t / 60);
  const m = t % 60;
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

// Tiredness: full energy on waking, down to 20 by 10 pm. Tired and you walk slower; empty and
// you are too sleepy to work or shop.
export const FULL_ENERGY = 100;
export const TIRED_BELOW = 30;
export const WOKEN_OUTSIDE = 60;           // what a night asleep on the street leaves you
const ENERGY_PER_MINUTE = (FULL_ENERGY - 20) / (DAY_END - WAKE);

export const getTireder = (energy, minutes) => Math.max(0, energy - ENERGY_PER_MINUTE * minutes);
export const isTired = (energy) => energy < TIRED_BELOW;
export const tooSleepy = (energy) => energy <= 0;
export const tiredFactor = (energy) => (energy <= 0 ? 0.45 : energy < TIRED_BELOW ? 0.65 : 1);

// Bed is for the evening, or for whenever you are worn out.
export const canSleep = (time, energy) => time >= BEDTIME_FROM || isTired(energy);
