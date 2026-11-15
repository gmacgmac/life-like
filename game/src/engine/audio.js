// Till sounds, made with an oscillator rather than audio files, so the game stays
// asset-free. The context is created on the first keypress because browsers refuse to
// start audio before the player has interacted with the page.

let ctx = null;

export function beep({ freq = 880, length = 0.07, type = 'square', gain = 0.05 } = {}) {
  try {
    ctx ??= new (window.AudioContext ?? window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    vol.gain.setValueAtTime(gain, ctx.currentTime);
    vol.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + length);
    osc.connect(vol).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + length);
  } catch { /* audio is a nicety; never let it break the game */ }
}

export const scanBeep = () => beep({ freq: 1180, length: 0.06 });
export const takeBeep = () => beep({ freq: 660, length: 0.05, type: 'triangle', gain: 0.04 });
export const tillDone = () => {
  beep({ freq: 523, length: 0.12, type: 'sine', gain: 0.06 });
  setTimeout(() => beep({ freq: 784, length: 0.18, type: 'sine', gain: 0.06 }), 120);
};
