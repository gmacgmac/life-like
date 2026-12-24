// The till's calculator (D77, D156): soft round buttons, a screen, and a note of the key for each
// sign so the shortcuts never have to be remembered. The sums are in engine/calculator.js.

import { PLUM, write } from '../art/workroom.js';
import { SHADOW, alpha, lighter, rr, fade, sprite } from '../art/paint.js';

const CALC = { x: 304, y: 34, w: 214, h: 276 };
const GRID = [['7', '8', '9', '*'], ['4', '5', '6', '-'], ['1', '2', '3', '+'], ['0', '.', 'C', '=']];
const SHOWN = { '*': '×', '-': '−', '+': '+', '=': '=', C: 'C' };

// Shared by the drawing and by clicks, so they always line up.
export function calcButtons() {
  const out = GRID.flatMap((row, r) => row.map((key, c) => ({
    key, label: SHOWN[key] ?? key, x: CALC.x + 11 + c * 49, y: CALC.y + 91 + r * 36, w: 45, h: 31,
  })));
  out.push({ key: 'give', label: 'Give change  (Space)', x: CALC.x + 11, y: CALC.y + 236, w: 192, h: 31 });
  return out;
}

const colourOf = (key) => (/[0-9.]/.test(key) ? '#FFFBF4' : key === 'C' ? '#F7B3B8' : key === '=' ? '#A9DDC0' : '#FBD08A');

export function drawCalculator(ctx, calc, canGive) {
  const { x, y, w, h } = CALC;
  sprite(ctx, 'calculator', x - 6, y - 4, w + 12, h + 16, (c) => {
    c.translate(6, 4);
    rr(c, 0, 5, w, h, 22, alpha(SHADOW, 0.34));
    rr(c, 0, 0, w, h, 22, fade(c, 0, 0, 0, h, '#C9BEE4', '#A294C8'));
    rr(c, 3, 3, w - 6, h - 6, 19); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 2; c.stroke();
    rr(c, 10, 9, w - 20, 36, 12, '#FFF6DC');
    write(c, 'Q ×     W +     E −', w / 2, 24, { size: 12.5, align: 'center' });
    write(c, 'Enter =     ⌫ clear', w / 2, 39, { size: 11.5, weight: 600, colour: '#75668A', align: 'center' });
    rr(c, 10, 50, w - 20, 36, 12, fade(c, 0, 50, 0, 86, '#CFEFD9', '#E6F8EA'));
    for (const b of calcButtons().slice(0, -1)) {
      const bx = b.x - x, by = b.y - y, colour = colourOf(b.key);
      rr(c, bx, by + 3, b.w, b.h, 12, alpha(SHADOW, 0.4));
      rr(c, bx, by, b.w, b.h, 12, fade(c, 0, by, 0, by + b.h, lighter(colour, 0.5), colour));
      write(c, b.label, bx + b.w / 2, by + 22, { size: 18, align: 'center' });
    }
  });
  if (calc.op) write(ctx, `${calc.acc} ${SHOWN[calc.op]}`, x + 20, y + 63, { size: 11, weight: 600, colour: '#5E8A72' });
  write(ctx, calc.display, x + w - 20, y + 77, { size: 22, colour: '#2F5B47', align: 'right', most: w - 90 });
  const give = calcButtons().at(-1);
  rr(ctx, give.x, give.y + 3, give.w, give.h, 13, alpha(SHADOW, 0.4));
  rr(ctx, give.x, give.y, give.w, give.h, 13, canGive ? fade(ctx, 0, give.y, 0, give.y + give.h, '#8FDCAE', '#55B486') : '#C6BBDC');
  write(ctx, give.label, give.x + give.w / 2, give.y + 21, { size: 14, colour: canGive ? '#FFFFFF' : alpha(PLUM, 0.6), align: 'center' });
}
