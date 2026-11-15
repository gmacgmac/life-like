// Keyboard only, by design: the whole game is playable on the arrow keys.

const WATCHED = [
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
  'Space', 'Enter', 'Backspace', 'Escape', 'KeyR', 'KeyX',
  'ShiftLeft', 'ShiftRight', 'KeyT', 'KeyI', 'KeyC', 'KeyH', 'KeyN',
  // The till calculator and numbered choices.
  'KeyQ', 'KeyW', 'KeyE', 'KeyS', 'Period', 'NumpadDecimal', 'NumpadEnter',
  'NumpadAdd', 'NumpadSubtract', 'NumpadMultiply',
  ...Array.from({ length: 10 }, (_, d) => [`Digit${d}`, `Numpad${d}`]).flat(),
  // Typing an address at the post office.
  ...Array.from({ length: 26 }, (_, i) => `Key${String.fromCharCode(65 + i)}`),
  'Comma',
];

export function createInput(target = window) {
  const held = new Set();
  const pressed = new Set();   // cleared every frame, so a key fires once per press

  target.addEventListener('keydown', (e) => {
    if (!WATCHED.includes(e.code)) return;
    e.preventDefault();
    if (!held.has(e.code)) pressed.add(e.code);
    held.add(e.code);
  });
  target.addEventListener('keyup', (e) => {
    if (!WATCHED.includes(e.code)) return;
    e.preventDefault();
    held.delete(e.code);
  });
  target.addEventListener('blur', () => held.clear());

  return {
    down: (code) => held.has(code),
    tapped: (code) => pressed.has(code),
    endFrame: () => pressed.clear(),
  };
}
