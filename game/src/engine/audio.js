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

// A handbell: a long sine with two shorter, out-of-tune partials on top, which is what makes
// metal ring rather than beep. Struck twice: ding-ding.
const strike = () => {
  beep({ freq: 1046, length: 1.4, type: 'sine', gain: 0.08 });
  beep({ freq: 2770, length: 0.5, type: 'sine', gain: 0.025 });
  beep({ freq: 5600, length: 0.15, type: 'sine', gain: 0.01 });
};
export const bellRing = () => { strike(); setTimeout(strike, 380); };

// A little tune, one note after another.
export const chime = (notes, gap = 90) => notes.forEach((freq, k) => setTimeout(() => beep({ freq, length: 0.2, type: 'sine', gain: 0.045 }), k * gap));
