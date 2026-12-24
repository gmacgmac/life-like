// The twelve special things to spot while you ride (D153), two for each way of getting about.
// `ride` is the way (the river boat and the boat from France count as the boats), `clue` is all
// the spotting book says until you have seen it, and `chance` is how likely it is on one ride when
// it can come at all. Some come in one season, or only `from` a time of day (minutes). `secs` is
// how long it is there for.

// How long something standing beside the road or the rails takes to go past the window.
export const PASS_SECS = 3.4;

export const SIGHTINGS = [
  { id: 'cat', ride: 'bus', name: 'A cat asleep on a roof', clue: 'Curled up somewhere high. Look from the bus', chance: 0.55, secs: PASS_SECS },
  { id: 'band', ride: 'bus', name: 'A marching band', clue: 'Listen for drums from the bus in summer', season: 'summer', chance: 0.6, secs: 4 },
  { id: 'balloon', ride: 'taxi', name: 'A runaway balloon', clue: 'Somebody let go! Look up from an Uber', chance: 0.55, secs: 3.6 },
  { id: 'lights', ride: 'taxi', name: 'A house covered in lights', clue: 'The twinkliest house in winter. Take an Uber', season: 'winter', chance: 0.6, secs: PASS_SECS },
  { id: 'lambs', ride: 'train', name: 'Baby lambs', clue: 'Bouncing in the fields in spring. Take the train', season: 'spring', chance: 0.65, secs: PASS_SECS },
  { id: 'steam', ride: 'train', name: 'An old steam train', clue: 'Choo choo! Very rare, from another train', chance: 0.3, secs: 3.4 },
  { id: 'heart', ride: 'plane', name: 'A heart-shaped cloud', clue: 'The sky loves you. Look from the plane', chance: 0.55, secs: 3.6 },
  { id: 'star', ride: 'plane', name: 'A shooting star', clue: 'Quick! From a plane after 8 at night', from: 20 * 60, chance: 0.7, secs: 2.2 },
  { id: 'otter', ride: 'river', name: 'An otter', clue: 'Floating on its back by the river boat', chance: 0.55, secs: 4 },
  { id: 'whale', ride: 'boat', name: 'A whale', clue: 'Very rare. Paddle home from France', chance: 0.3, secs: 4.2 },
  { id: 'hedgehog', ride: 'walk', name: 'A hedgehog', clue: 'Snuffling in autumn leaves. Walk home', season: 'autumn', chance: 0.6, secs: 4.5 },
  { id: 'fox', ride: 'walk', name: 'A fox cub', clue: 'Shy. Walk home after 5 in the evening', from: 17 * 60, chance: 0.6, secs: 3.6 },
];
export const sightingOf = (id) => SIGHTINGS.find((s) => s.id === id);
export const RIDE_ICONS = { bus: '🚌', taxi: '🚗', train: '🚆', plane: '✈️', river: '🛶', boat: '⛵', walk: '🚶' };
