// What the Big Home Shop sells (D146), in the shop and on the phone alike: one of each, so it is
// a collection to finish. `cosy` is how many cosy points it gives while it is out in your home,
// `place` where it can go, `w` and `h` its size on screen, and `does` what Enter makes it do.

export const ROOMS = [
  { id: 'comfy', name: 'Comfy things' },
  { id: 'fun', name: 'Fun things' },
  { id: 'pretty', name: 'Pretty things' },
];

export const FURNITURE = [
  { id: 'rug', name: 'Fluffy rug', room: 'comfy', price: 20, cosy: 1, place: 'floor', w: 180, h: 44 },
  { id: 'armchair', name: 'Armchair', room: 'comfy', price: 40, cosy: 2, place: 'floor', w: 116, h: 118 },
  { id: 'beanbag', name: 'Beanbag', room: 'comfy', price: 15, cosy: 1, place: 'floor', w: 96, h: 74 },
  { id: 'quilt', name: 'Starry quilt', room: 'comfy', price: 18, cosy: 1, place: 'bed', w: 156, h: 62 },
  { id: 'tv', name: 'TV', room: 'fun', price: 80, cosy: 3, place: 'floor', w: 128, h: 130, does: 'tv' },
  { id: 'music', name: 'Music player', room: 'fun', price: 45, cosy: 2, place: 'floor', w: 84, h: 104, does: 'music' },
  { id: 'dollshouse', name: "Dolls' house", room: 'fun', price: 30, cosy: 2, place: 'floor', w: 104, h: 128 },
  { id: 'train', name: 'Train set', room: 'fun', price: 60, cosy: 3, place: 'floor', w: 190, h: 60, does: 'train' },
  { id: 'picture', name: 'Picture', room: 'pretty', price: 8, cosy: 1, place: 'wall', w: 92, h: 72 },
  { id: 'poster', name: 'Poster', room: 'pretty', price: 5, cosy: 1, place: 'wall', w: 62, h: 86 },
  { id: 'lights', name: 'Twinkly lights', room: 'pretty', price: 12, cosy: 1, place: 'wall', w: 190, h: 44 },
  { id: 'lamp', name: 'Funny lamp', room: 'pretty', price: 10, cosy: 1, place: 'floor', w: 66, h: 128 },
];

export const furnitureOf = (id) => FURNITURE.find((f) => f.id === id);
