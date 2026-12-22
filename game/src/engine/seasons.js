// The seasons (D144): the street changes as the days go by, four days to a season, starting in
// winter. Pure, so the order and the length are pinned by a test. How each one looks is in
// art/scenery.js.

export const SEASONS = ['winter', 'spring', 'summer', 'autumn'];
export const SEASON_DAYS = 4;

export const seasonOn = (day) => SEASONS[Math.floor(Math.max(0, day - 1) / SEASON_DAYS) % SEASONS.length];

// Spring has soft showers: 0 dry to 1 raining, easing in and out twice a day.
export function showerAt(day, time) {
  if (seasonOn(day) !== 'spring') return 0;
  const into = (time + day * 70) % 300;
  return Math.max(0, Math.min(1, into / 12, (70 - into) / 12));
}
