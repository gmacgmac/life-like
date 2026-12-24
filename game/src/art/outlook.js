// What each hotel looks out on (D154), full size: the sea, the rooftops, the Italian hills, Paris at
// sunset or the Spanish coast. Behind its pool, and over the wall of its garden.

import { drawSky, drawFar, lightAtTime } from './scenery.js';
import { drawSea, drawSand } from './coast.js';
import { drawSpanishHills } from './spaincoast.js';
import { drawItalianHills } from './italyhills.js';
import { drawPlains, drawSunset, drawFarParis, parisTwinkles, sunsetLight } from './sunset.js';

// `ground` is where the view meets whatever stands in front of it. `air` is already the hotel's own.
export function drawOutlook(ctx, view, at, air, ground) {
  const { season, t } = air;
  ctx.save(); ctx.translate(0, ground - 400);
  const up = { ...view, height: view.height + 400 };
  // The sky reaches above the picture when the view is pushed down.
  if (at === 'france') { drawSunset(ctx, up, { season, t }); drawPlains(ctx, up, 440, season, () => { drawFarParis(ctx, view.width * 0.3, season); parisTwinkles(ctx, view.width * 0.3, t, 0.8); }); }
  else {
    drawSky(ctx, up, 412, air);
    if (at === 'seaside' || at === 'spain') { drawSea(ctx, up, air, at === 'spain' ? drawSpanishHills : undefined); drawSand(ctx, up, 452, air); }
    else if (at === 'high') drawFar(ctx, up, 412, season); else drawItalianHills(ctx, up, 412, season);
  }
  ctx.restore();
}
export const outlookLight = (at, { season, time }) => (at === 'france' ? sunsetLight(season) : lightAtTime(time).light);
