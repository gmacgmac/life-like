// The bell in a shift (D74, D78, D156): lunch time, home time with your pay and any news, or ten
// mistakes. Drawing only; the rules are in engine/office.js.

import { money } from '../engine/catalogue.js';
import { GOOD, BAD, PLUM, write, card } from '../art/workroom.js';
import { SHADOW, alpha, rr, ball, dot, fade } from '../art/paint.js';
import { paper } from './card.js';

const SOFT = '#75668A';
const pace = { great: 'You worked really well.', good: 'You worked at a good pace.', lazy: 'You worked lazily.' };

export function drawBell(ctx, bell, view, cash = money) {
  ctx.fillStyle = alpha(SHADOW, 0.42); ctx.fillRect(0, 0, view.width, view.height);
  const news = bell.car ? { text: '🚙 The post office gives you your own car!', good: true }
    : bell.trained ? trainedNews(bell.trained) : bell.promo ? promoNews(bell.promo) : null;
  const extra = bell.note ?? bell.hint, fired = bell.kind === 'fired';
  const w = 600, h = 262 + (news ? 34 : 0) + (extra ? 26 : 0) - (fired ? 50 : 0), x = (view.width - w) / 2, y = (view.height - h) / 2, cx = view.width / 2;
  card(ctx, x, y, w, h, fired ? '#FFF4F0' : '#FFFBEE', fired ? '#FFDDE0' : '#FFEAF0');
  // Only the home bell carries pay, so each set of lines is built only for its own bell.
  const [title, one, two] = {
    lunch: () => ['Ding ding! Lunch time!', 'Off to the lunch room for 15 minutes.', `${bell.left} more ${bell.noun} after lunch.`],
    home: () => ['Ding ding! Home time!', pace[bell.rating] ?? pace.lazy,
      bell.tips ? `You get paid ${cash(bell.pay)}, and ${cash(bell.tips)} in tips.` : `You get paid ${cash(bell.pay)}.`],
    fired: () => ['You lost the job!', 'That was ten mistakes. The boss is very cross.', 'No pay today. Try the office for another job.'],
  }[bell.kind]();
  if (!fired) handbell(ctx, cx, y + 16, bell.t ?? 0);
  let at = y + (fired ? 58 : 124);
  write(ctx, title, cx, at, { size: 26, colour: fired ? BAD : GOOD, align: 'center' });
  write(ctx, one, cx, at += 32, { size: 15, weight: 500, colour: SOFT, align: 'center' });
  write(ctx, two, cx, at += 27, { size: 17, align: 'center', colour: PLUM });
  // A step up or down the ladder (D138), told by the boss at home time.
  // Training news (D140) comes first; a step down while training is told by the toast.
  if (news) {
    rr(ctx, x + 40, at + 12, w - 80, 32, 14, news.good ? '#DDF5E6' : '#FFDDDD');
    write(ctx, news.text, cx, at + 33, { size: 15.5, colour: news.good ? GOOD : BAD, align: 'center', most: w - 100 });
  }
  if (extra) write(ctx, extra, cx, y + h - 64, { size: 12.5, weight: 600, colour: BAD, align: 'center', most: w - 40 });
  paper(ctx, view, y + h - 50, 'Enter: carry on', { h: 34, size: 14 });
}

const promoNews = (promo) => (promo.change === 'up'
  ? { text: `🎉 You've been promoted to ${promo.rank}! £10 more a shift.`, good: true }
  : { text: `Four lazy shifts in a row: you're back to ${promo.rank}.`, good: false });

const trainedNews = (t) => (t.trained
  ? { text: `🎓 ${t.name} is trained! £${t.bonus} bonus, and a helper.`, good: true }
  : { text: `${t.name} has had ${t.job.trainShifts} of 3 training shifts.`, good: true });

// A gold handbell hung from its handle, swinging hard when rung and settling to a sway.
function handbell(ctx, cx, top, since) {
  const swing = Math.sin(since * 11) * (0.08 + 0.45 * Math.exp(-since * 1.6)), ring = Math.exp(-since * 1.2);
  if (ring > 0.05) for (const s of [-1, 1]) for (const k of [0, 1]) {
    ctx.strokeStyle = alpha('#F2B84B', ring * (0.8 - k * 0.3)); ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, top + 42, 48 + k * 13 + (since * 20) % 8, s > 0 ? -0.5 : Math.PI - 0.5, s > 0 ? 0.5 : Math.PI + 0.5); ctx.stroke();
  }
  ctx.save();
  ctx.translate(cx, top);
  ctx.rotate(swing);
  // The clapper lags the bell, so it shows below the rim on the swing.
  ball(ctx, -swing * 18, 72, 6.5, '#C98F4A');
  rr(ctx, -6, 0, 12, 22, 6, fade(ctx, -6, 0, 6, 0, '#E3BE9C', '#B98A72'));
  ctx.fillStyle = fade(ctx, -30, 0, 30, 0, '#FFE7A6', '#F8C964', '#E0A046');
  ctx.beginPath(); ctx.moveTo(-7, 20); ctx.bezierCurveTo(-24, 22, -22, 52, -31, 63); ctx.lineTo(31, 63); ctx.bezierCurveTo(22, 52, 24, 22, 7, 20); ctx.closePath(); ctx.fill();
  rr(ctx, -34, 60, 68, 9, 4.5, fade(ctx, 0, 60, 0, 69, '#FFE09A', '#E3A850'));
  dot(ctx, -12, 40, 3.4, 'rgba(255,255,255,0.65)', 12);
  ctx.restore();
}
