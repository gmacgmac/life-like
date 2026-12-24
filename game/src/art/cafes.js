// Behind the counter abroad (D156): the café in Paris, the churros stall by the sea in Spain and
// the gelato cart in Italy. What you look out on is the place itself, a little further off, in its
// season and light, under your own striped awning.

import { FRANCE, drawFrance, franceGlow, franceWindows } from './france.js';
import { SPAIN, drawSpain, spainGlow, spainWindows } from './spain.js';
import { ITALY, drawItaly, italyGlow, italyWindows } from './italy.js';
import { drawWeather, lightStreet, lampsLit } from './scenery.js';
import { SUNSET_TIME, sunsetLight } from './sunset.js';
import { mildSeason } from '../engine/seasons.js';
import { cardOnSale } from '../engine/postcards.js';
import { churro, FLAVOUR, CHOCOLATE } from './food.js';
import { twinkles } from './abroad.js';
import { SHADOW, alpha, lighter, darker, rr, dot, ball, fade, sprite } from './paint.js';

// `from` is where in the place you are looking, clear of your own stall. `stripes` are the awning's.
const PLACE = {
  france: { from: FRANCE.towerX - 745, draw: drawFrance, glow: franceGlow, windows: franceWindows, stripes: ['#E98A8A', '#FFFBF4'], sunset: true },
  spain: { from: SPAIN.churrosX + 230, draw: drawSpain, glow: spainGlow, windows: spainWindows, stripes: ['#F6C75A', '#FFFBF2', '#F08F7E', '#FFFBF2'], mild: true },
  italy: { from: ITALY.pizzaX - 190, draw: drawItaly, glow: italyGlow, windows: italyWindows, stripes: ['#7CC59A', '#FFFBF2', '#F08A82', '#FFFBF2'], mild: true },
};
const FAR = 0.8;

export function drawCafe(ctx, view, place, { season, time, shower }, t) {
  const p = PLACE[place], light = p.sunset ? sunsetLight(season) : undefined, now = p.sunset ? SUNSET_TIME : time;
  const air = { season: p.mild ? mildSeason(season) : season, time: now, shower };
  const far = { ...view, width: view.width / FAR, height: view.height / FAR, camera: p.from };
  ctx.save(); ctx.scale(FAR, FAR);
  p.draw(ctx, far, t, { vanOpen: true, open: true, card: cardOnSale(place, season), ...air });
  drawWeather(ctx, far, { ...air, t });
  lightStreet(ctx, far, now, p.windows(far, { vanOpen: true, season: air.season }), light);
  p.glow(ctx, far, t, air);
  ctx.restore();
  // A little mist, so the counter and the people stand out from the view.
  ctx.fillStyle = fade(ctx, 0, 0, 0, view.height, 'rgba(255,248,240,0.05)', 'rgba(255,248,240,0.24)', 'rgba(255,248,240,0.1)'); ctx.fillRect(0, 0, view.width, view.height);
  awning(ctx, view, place, p.stripes);
  const lit = p.sunset ? 0.9 : lampsLit(time);
  for (const x of [26, 334, 642]) twinkles(ctx, x, 27, x + 300, 27, t, lit);
}

function awning(ctx, view, place, stripes) {
  const w = view.width, n = 24, step = w / n;
  sprite(ctx, `cafe-awning-${place}`, 0, 0, w, 470, (c) => {
    for (const x of [6, w - 18]) rr(c, x, 0, 12, 446, 5, fade(c, x, 0, x + 12, 0, '#FFF6E8', '#E3BE9C', '#B98A72'));
    c.fillStyle = alpha(SHADOW, 0.22); for (let k = 0; k < n; k++) { c.beginPath(); c.arc((k + 0.5) * step, 24, step / 2, 0, Math.PI); c.fill(); }
    for (let k = 0; k < n; k++) {
      const colour = stripes[k % stripes.length];
      c.fillStyle = fade(c, 0, 0, 0, 38, lighter(colour, 0.3), colour); c.fillRect(k * step, 0, step + 0.5, 20);
      c.beginPath(); c.arc((k + 0.5) * step, 19, step / 2, 0, Math.PI); c.fill();
    }
    c.fillStyle = fade(c, 0, 0, 0, 12, alpha(SHADOW, 0.22), alpha(SHADOW, 0)); c.fillRect(0, 0, w, 12);
  });
}

// The counter, with today's good things behind the glass in its front.
export function cafeCounter(ctx, place, x, belt, w, ground) {
  const h = ground - belt;
  dot(ctx, x + w / 2, ground + 3, w / 2 + 10, alpha(SHADOW, 0.3), 10);
  sprite(ctx, `cafe-counter-${place}`, x - 12, belt - 12, w + 24, h + 20, (c) => {
    c.translate(12, 12);
    const body = { france: ['#FBD9DE', '#E9A9B6'], spain: ['#FFE6AE', '#F2B45E'], italy: ['#D5F0DE', '#8CCBA6'] }[place];
    rr(c, 2, 2, w - 4, h - 2, [8, 8, 18, 18], fade(c, 0, 0, 0, h, ...body));
    const gx = 18, gw = w - 36, gy = 17, gh = h - 33;
    rr(c, gx - 4, gy - 4, gw + 8, gh + 8, 13, '#FFFBF4'); rr(c, gx, gy, gw, gh, 10, fade(c, 0, gy, 0, gy + gh, darker(body[1], 0.3), lighter(body[0], 0.4)));
    c.save(); rr(c, gx, gy, gw, gh, 10); c.clip(); GOODS[place](c, gx, gy + gh - 3, gw); c.restore();
    c.save(); rr(c, gx, gy, gw, gh, 10); c.clip(); c.fillStyle = 'rgba(255,255,255,0.22)'; for (const s of [40, 190, 340]) { c.beginPath(); c.moveTo(gx + s, gy); c.lineTo(gx + s + 34, gy); c.lineTo(gx + s + 12, gy + gh); c.lineTo(gx + s - 22, gy + gh); c.closePath(); c.fill(); } c.restore();
    rr(c, -6, -6, w + 12, 16, 8, fade(c, 0, -6, 0, 10, '#FFFDF6', '#EBCFB4'));
  });
}

const GOODS = {
  france(c, x, y, w) {
    for (let k = 0; k < 11; k++) {
      const px = x + 24 + k * ((w - 48) / 10), kind = k % 4;
      if (kind === 0) { c.fillStyle = fade(c, 0, y - 22, 0, y, '#F7CE8E', '#D9955A'); c.beginPath(); c.moveTo(px - 19, y); c.quadraticCurveTo(px, y - 34, px + 19, y); c.quadraticCurveTo(px, y - 11, px - 19, y); c.fill(); }
      else if (kind === 1) { for (const [dx, dy, colour] of [[-9, 0, '#F7A6BA'], [9, 0, '#B9D993'], [0, -14, '#C6B5EE']]) { rr(c, px + dx - 9, y - 14 + dy, 18, 6, 3, colour); rr(c, px + dx - 8, y - 9 + dy, 16, 3, 1.5, '#FFFDF6'); rr(c, px + dx - 9, y - 6 + dy, 18, 6, 3, colour); } }
      else if (kind === 2) { rr(c, px - 13, y - 17, 26, 17, 4, '#FFF3DF'); rr(c, px - 13, y - 21, 26, 7, 3.5, '#F7A6BA'); ball(c, px, y - 25, 4.5, '#E4526A'); }
      else { rr(c, px - 18, y - 12, 36, 12, 6, '#EDB878'); rr(c, px - 16, y - 15, 32, 7, 3.5, CHOCOLATE); }
    }
  },
  spain(c, x, y, w) {
    for (let k = 0; k < 9; k++) {
      const px = x + 26 + k * ((w - 52) / 8);
      if (k % 3 === 2) { rr(c, px - 16, y - 20, 32, 20, [4, 4, 9, 9], '#8FC3DC'); dot(c, px, y - 20, 16, CHOCOLATE, 4); continue; }
      for (const d of [-9, 0, 9]) churro(c, px + d, y - 8, 27 - Math.abs(d) * 0.4);
      c.fillStyle = '#FFFDF6'; c.beginPath(); c.moveTo(px - 21, y - 19); c.lineTo(px + 21, y - 19); c.lineTo(px + 12, y + 4); c.lineTo(px - 12, y + 4); c.closePath(); c.fill(); rr(c, px - 17, y - 14, 34, 4, 2, '#F08F7E');
    }
  },
  italy(c, x, y, w) {
    const tubs = [...Object.values(FLAVOUR), '#FFF6E2', '#A8D8F0', '#F9B27C'];
    tubs.forEach((colour, k) => {
      const tw = w / tubs.length, px = x + (k + 0.5) * tw;
      for (const [d, r] of [[-15, 11], [14, 11], [0, 15]]) ball(c, px + d, y - 19, r, colour);
      rr(c, px - tw / 2 + 4, y - 15, tw - 8, 18, 5, fade(c, 0, y - 15, 0, y, '#FFFFFF', '#D9CFEA'));
    });
  },
};
