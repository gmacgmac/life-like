// The till's mini calculator. It works like a pocket one: a number, an operation, a number,
// equals. Keys are given as characters so the rules do not depend on the keyboard.

const MAX_DIGITS = 9;
const round2 = (n) => Math.round(n * 100) / 100;
const show = (n) => (Number.isFinite(n) ? String(round2(n)) : '0');

export const newCalc = () => ({ display: '0', acc: null, op: null, fresh: true });

const apply = (a, op, b) => (op === '+' ? a + b : op === '-' ? a - b : a * b);

export function press(calc, key) {
  if (key === 'C') return newCalc();
  if (/^[0-9.]$/.test(key)) {
    if (calc.fresh) return { ...calc, display: key === '.' ? '0.' : key, fresh: false };
    if (key === '.' && calc.display.includes('.')) return calc;
    if (calc.display.replace('.', '').length >= MAX_DIGITS) return calc;
    const display = calc.display === '0' && key !== '.' ? key : calc.display + key;
    return { ...calc, display };
  }
  const value = Number(calc.display);
  if (key === '=') {
    if (calc.op === null || calc.acc === null) return { ...calc, fresh: true };
    return { display: show(apply(calc.acc, calc.op, value)), acc: null, op: null, fresh: true };
  }
  if (['+', '-', '*'].includes(key)) {
    // A second operation finishes the first, so 20 - 5 - 2.5 works without pressing equals.
    const acc = calc.acc !== null && calc.op && !calc.fresh ? apply(calc.acc, calc.op, value) : value;
    return { display: show(acc), acc, op: key, fresh: true };
  }
  return calc;
}

export const calcValue = (calc) => Number(calc.display) || 0;
