// A mistake in one frame must not stop the whole game. A one-off is skipped and the game carries
// on; a mistake that keeps happening (more than `limit` frames close together) means the game
// cannot carry on by itself, so it asks to start again from the last save.
export function createErrorGuard({ limit = 20, decay = 4 } = {}) {
  let level = 0;
  return {
    // A good frame lets the count fall away, so mistakes far apart never add up.
    ok: (dt) => { level = Math.max(0, level - dt * decay); },
    // Returns whether this is the first in a run (worth reporting) and whether to give up.
    failed: () => { const first = level === 0; level += 1; return { first, stuck: level > limit }; },
  };
}
