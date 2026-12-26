// What goes through Rae's own parcel shop (D159): the things to pack, the boxes, and who lives where
// on Rose Street. `wide` and `tall` are how big a thing is painted; a box's are the space inside it.

// The shop on the High Street: empty until Rae buys it, then hers.
export const EMPTY_SHOP = 'Empty shop';
export const OWN_SHOP = { name: "Rae's Parcels", colour: '#BFE3D2', signColour: '#E0637A', kind: 'parcelshop' };

export const BOXES = [
  { id: 'small', name: 'Small box', wide: 48, tall: 42 },
  { id: 'medium', name: 'Medium box', wide: 86, tall: 74 },
  { id: 'big', name: 'Big box', wide: 132, tall: 118 },
];

export const PARCEL_THINGS = [
  { id: 'ring', name: 'a ring', wide: 26, tall: 30 },
  { id: 'watch', name: 'a watch', wide: 40, tall: 24 },
  { id: 'cupcake', name: 'a cupcake', wide: 34, tall: 36 },
  { id: 'mug', name: 'a mug', wide: 58, tall: 48 },
  { id: 'book', name: 'a story book', wide: 50, tall: 64 },
  { id: 'cat', name: 'a cuddly cat', wide: 66, tall: 66, toy: true },
  { id: 'hat', name: 'a sun hat', wide: 80, tall: 38 },
  { id: 'lamp', name: 'a lamp', wide: 62, tall: 106 },
  { id: 'guitar', name: 'a guitar', wide: 120, tall: 48 },
  { id: 'dinosaur', name: 'a big dinosaur', wide: 100, tall: 92, toy: true },
  { id: 'ball', name: 'a beach ball', wide: 98, tall: 98 },
];

// The doors along Rose Street, in the order you pass them. The numbers are easy to mix up.
export const DOORS = [
  { number: 6, who: 'Miss Maple' }, { number: 9, who: 'Mr Button' }, { number: 12, who: 'Mrs Plum' }, { number: 21, who: 'Dr Finch' },
  { number: 16, who: 'Miss Poppy' }, { number: 61, who: 'Mr Grumble' }, { number: 19, who: 'Mrs Bell' }, { number: 91, who: 'Captain Teal' },
];
export const ROAD = 'Rose Street';
// Roads that sound nearly right, for the wrong labels.
export const NOT_ROADS = ['Rose Road', 'Nose Street', 'Rosie Street'];
