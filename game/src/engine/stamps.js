// Making stamps at the table in a mobile home, and selling them (D133). Pure, so each rule
// is pinned by a test.
//
// The choice is a trade-off: a plain stamp is quick and cheap, a fancy one takes three times
// as long and sells for more. Each day people love one picture, and that one sells for double.
// Waitrose and the post office each buy a few a day, so making a pile does not pay.

export const PICTURES = [
  { id: 'cat', name: 'Cat', icon: '🐱' },
  { id: 'boat', name: 'Boat', icon: '⛵' },
  { id: 'flower', name: 'Flower', icon: '🌸' },
  { id: 'dog', name: 'Dog', icon: '🐶' },
  { id: 'star', name: 'Star', icon: '⭐' },
  { id: 'heart', name: 'Heart', icon: '❤️' },
];
export const COLOURS = [
  { id: 'red', name: 'Red', hex: '#D9534F' }, { id: 'blue', name: 'Blue', hex: '#4A8FD9' },
  { id: 'green', name: 'Green', hex: '#5CB85C' }, { id: 'yellow', name: 'Yellow', hex: '#F2C94C' },
  { id: 'pink', name: 'Pink', hex: '#F48FB1' }, { id: 'purple', name: 'Purple', hex: '#9B6BC9' },
];
export const BORDERS = [
  { id: 'plain', name: 'Plain', fancy: false, minutes: 20, price: 1 },
  { id: 'gold', name: 'Fancy gold', fancy: true, minutes: 60, price: 2.5 },
];
export const MAX_STAMPS = 12;
export const BUYS_A_DAY = 3;
export const BUYERS = { waitrose: 'Waitrose', post: 'The post office' };

const pictureOf = (id) => PICTURES.find((p) => p.id === id);
const borderOf = (id) => BORDERS.find((b) => b.id === id);

// The day's favourite picture: the same all day, never the same two days running.
// Each day steps on from the day before by a shuffled amount that is never a whole turn.
export function favouriteOn(day) {
  const n = PICTURES.length;
  let i = 0;
  for (let d = 1; d <= day; d++) i = (i + 1 + (((d * 2654435761) >>> 0) % (n - 1))) % n;
  return PICTURES[i];
}

export const isStamp = (s) => !!s && !!pictureOf(s.picture) && COLOURS.some((c) => c.id === s.colour) && !!borderOf(s.border);

// Making one takes the border's time; null if your hands are full.
export function makeStamp(stamps, design) {
  if (!isStamp(design) || stamps.length >= MAX_STAMPS) return null;
  const stamp = { picture: design.picture, colour: design.colour, border: design.border };
  return { stamps: [...stamps, stamp], minutes: borderOf(design.border).minutes };
}

export const stampPrice = (stamp, day) =>
  borderOf(stamp.border).price * (favouriteOn(day).id === stamp.picture ? 2 : 1);

// Today's sales to one buyer: a fresh count each day.
export const soldToday = (sales, buyer, day) => (sales?.day === day ? sales[buyer] ?? 0 : 0);

// Selling one stamp to a buyer, who takes up to BUYS_A_DAY a day.
export function sellStamp({ stamps, sales, purse }, index, buyer, day) {
  const stamp = stamps[index];
  if (!stamp || !BUYERS[buyer]) return null;
  const done = soldToday(sales, buyer, day);
  if (done >= BUYS_A_DAY) return { full: true };
  const paid = stampPrice(stamp, day);
  const today = sales?.day === day ? sales : { day };
  return {
    stamps: stamps.filter((_, i) => i !== index),
    sales: { ...today, [buyer]: done + 1 },
    purse: Math.round((purse + paid) * 100) / 100,
    paid,
  };
}

export function stampName(s) {
  const words = `${borderOf(s.border).fancy ? 'fancy ' : ''}${COLOURS.find((c) => c.id === s.colour).name} ${pictureOf(s.picture).name}`.toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
