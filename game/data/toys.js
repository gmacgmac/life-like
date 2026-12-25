// The toy shop's shelves in Rae's first mission (D159). Each toy is soft or on wheels, red or blue,
// stripy or spotty, and no two are the same, so three clues always point to exactly one.

export const TOYS = [
  { id: 'tiger', name: 'Cuddly tiger', kind: 'soft', colour: 'red', pattern: 'stripes' },
  { id: 'octopus', name: 'Cuddly octopus', kind: 'soft', colour: 'red', pattern: 'spots' },
  { id: 'cat', name: 'Cuddly cat', kind: 'soft', colour: 'blue', pattern: 'stripes' },
  { id: 'dinosaur', name: 'Cuddly dinosaur', kind: 'soft', colour: 'blue', pattern: 'spots' },
  { id: 'fire-engine', name: 'Fire engine', kind: 'wheels', colour: 'red', pattern: 'stripes' },
  { id: 'car', name: 'Racing car', kind: 'wheels', colour: 'red', pattern: 'spots' },
  { id: 'train', name: 'Little train', kind: 'wheels', colour: 'blue', pattern: 'stripes' },
  { id: 'bus', name: 'Wooden bus', kind: 'wheels', colour: 'blue', pattern: 'spots' },
];
export const TOY_PRICE = 10;

// What she remembers from her one little peek.
export const TOY_CLUES = {
  soft: 'It was soft. I could cuddle it all night!', wheels: 'It had wheels that go round and round!',
  red: 'It was the same colour as strawberries.', blue: 'It was the same colour as the sky.',
  stripes: 'It was stripy, like a bee.', spots: 'It had lots of spots on it.',
};
export const TOY_WRONG = {
  soft: 'mine was soft and cuddly', wheels: 'mine had wheels', red: 'mine was red like strawberries',
  blue: 'mine was blue like the sky', stripes: 'mine was stripy', spots: 'mine was spotty',
};
