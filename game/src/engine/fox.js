// The fox cub at home (D153): it trots about your room, sits down for a while, comes over to see
// you, and curls up by the bed in the evening. Pure, so a test can watch a whole day of it.

// Clear of the bed's own end, where you can see it.
export const FOX_BED = 312;
const SPEED = 92, SIDE = 60, NAP = 19 * 60, UP = 8 * 60;
export const STROKE_REACH = 80;

export const newFox = () => ({ x: FOX_BED, to: FOX_BED, facing: 1, mode: 'sit', wait: 1.5, stroked: 0 });
export const foxSleepy = (time) => time >= NAP || time < UP;
export const nearFox = (fox, x) => !!fox && Math.abs(fox.x - x) < STROKE_REACH;

export function stepFox(fox, dt, { x, width, time, random }) {
  const f = { ...fox, wait: fox.wait - dt, stroked: Math.max(0, fox.stroked - dt) };
  // It stays still to be stroked.
  if (f.stroked > 0) return { ...f, mode: f.mode === 'trot' ? 'sit' : f.mode, wait: Math.max(f.wait, 0.6) };
  const sleepy = foxSleepy(time);
  if (sleepy && f.to !== FOX_BED) Object.assign(f, { to: FOX_BED, mode: 'trot' });
  if (f.mode === 'trot') {
    const left = f.to - f.x, step = Math.min(Math.abs(left), SPEED * dt);
    if (Math.abs(left) > 1) return { ...f, x: f.x + Math.sign(left) * step, facing: Math.sign(left) };
    return { ...f, x: f.to, mode: sleepy ? 'sleep' : 'sit', wait: 2 + random() * 5 };
  }
  if (sleepy) return { ...f, mode: 'sleep' };
  if (f.mode === 'sleep') return { ...f, mode: 'sit', wait: 1.5 };
  if (f.wait > 0) return f;
  // Half the time it comes to see you, and the other half it goes exploring.
  const to = random() < 0.5 ? x + (random() < 0.5 ? -62 : 62) : SIDE + random() * (width - SIDE * 2);
  return { ...f, mode: 'trot', to: Math.max(SIDE, Math.min(width - SIDE, to)) };
}
export const strokeFox = (fox) => ({ ...fox, stroked: 2.4 });
