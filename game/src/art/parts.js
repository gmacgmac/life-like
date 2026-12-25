// Clothes, hair and things people wear (D149), as SVG path data: tall, slim, soft shapes with no
// corners. Arms, legs and faces are drawn from the pose instead (character.js, face.js).
//
// Local space is 100 wide by 200 tall with the feet on y=200, facing right and turned a little
// towards us. The head is an oval at (51, 32); the near arm hangs over the left of the body, so
// badges sit to the right of x=43.

const round = (x, y, r) => `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`;

export const HEAD = { x: 51, y: 32, rx: 25.5, ry: 28, neck: [50, 62] };

const TRUNK = 'M50 63C60 63 66.5 67 67.5 78L67 119Q66 128 57 128H43Q34 128 33 119L32.5 78C33.5 67 40 63 50 63Z';
const COLLAR = 'M40.5 65.5Q51 76 61.5 65.5L59 62.5Q51 69 43 62.5Z';

// `sleeves`: long, short or none. `lines` are drawn as soft strokes.
export const TOP = {
  tee: { body: TRUNK, trim: COLLAR, sleeves: 'short' },
  hoodie: {
    body: TRUNK, sleeves: 'long',
    hood: 'M32.5 68C32 57 68 57 68.5 68C69 77 60 80 51 80C41 80 33 77 32.5 68Z',
    lines: ['M40 112Q41 103 47 103H56Q62 103 63 112'], cords: ['M46.5 78V89', 'M55.5 78V87'],
  },
  jacket: {
    body: TRUNK, sleeves: 'long', hem: 'M33 117.5Q50 121 67 117.5L66.6 123Q65 128 57 128H43Q35 128 33.4 123Z',
    lapel: 'M43 63L54 80L62 65L66 73L56 90L53.5 90L38 71Z', lines: ['M54.5 88V118'],
  },
  dress: {
    body: 'M50 63C60 63 66 67 67 78L66 101C68 115 73 130 76 142Q76 146 72 147Q51 151 30 147Q26 146 26 142C29 130 33 115 34 101L33 78C34 67 40 63 50 63Z',
    trim: COLLAR, sleeves: 'short', lines: ['M34 102Q50 106 66 102'],
  },
  vest: { body: 'M41 64Q43 76 51 76Q59 76 60 64H65Q67 74 67.5 82L67 119Q66 128 57 128H43Q34 128 33 119L32.5 82Q33 74 36 64Z', sleeves: 'none' },
  coat: {
    body: 'M50 62C61 62 68 66 69 78L70.5 141Q70.5 147 65 148Q50 151 35 148Q29.5 147 29.5 141L31 78C32 66 39 62 50 62Z', sleeves: 'long',
    lapel: 'M42 63L54 82L63 65L67.5 74L57 94L53.5 94L36.5 73Z', belt: 'M30.6 106Q50 110 69.6 106V113Q50 117 30.4 113Z',
    lines: ['M55 93V147'], buttons: [[60, 99], [60, 122], [60, 135]],
  },
  // The clothes from Sainsbury's (D158), `bought` so passers-by never turn up in sandals in the snow.
  // `marks` are painted in the trim colour, over the seams.
  puffer: {
    bought: true, body: 'M50 61C63 61 70 66 71 78Q74 84 71.5 91Q75 98 72 106Q75 113 72 121Q74 128 71 133Q69 138 63 138H37Q31 138 29 133Q26 128 28 121Q25 113 28 106Q25 98 28.5 91Q26 84 29 78C30 66 37 61 50 61Z', sleeves: 'long', puffy: true,
    lines: ['M28.6 91Q50 96 71.4 91', 'M28 106Q50 111 72 106', 'M28 121Q50 126 72 121', 'M55 76V137'],
    marks: [round(35, 68, 5.6), round(42, 72, 6), round(50, 74, 6.2), round(58, 72, 6), round(65, 67.5, 5.6)],
  },
  raincoat: {
    bought: true, body: 'M50 62C61 62 68 66 69 78L75 144Q75 150 69 150.5Q50 154 31 150.5Q25 150 25 144L31 78C32 66 39 62 50 62Z', sleeves: 'long',
    hood: 'M32 68C31 57 69 57 69 68C69 78 60 81 51 81C41 81 32 78 32 68Z',
    lines: ['M55 80V151', 'M34 122L45 124', 'M63 124L71.6 122.5'], buttons: [[60, 91], [60.5, 106], [61, 121], [61.6, 136]],
  },
  summer: {
    bought: true, body: TRUNK, trim: COLLAR, sleeves: 'short',
    marks: ['M33 84Q50 88 67.4 84V89.5Q50 93.5 33 89.5Z', 'M33 95.5Q50 99.5 67.3 95.5V101Q50 105 33 101Z', 'M33 107Q50 111 67.2 107V112.5Q50 116.5 33 112.5Z'],
  },
  jumper: {
    bought: true, body: 'M50 62C61 62 67.5 66 68.5 78L69 121Q69 130 60 130H40Q31 130 31 121L31.5 78C32.5 66 39 62 50 62Z', sleeves: 'long', knit: true,
    hem: 'M31 119Q50 123 69 119L68.8 124Q68 130 60 130H40Q32 130 31.2 124Z',
    marks: ['M37.5 66Q51 78 64.5 66L62 61.5Q51 69.5 40 61.5Z'],
    zigzag: 'M32 92L37.4 85.5L42.8 92L48.2 85.5L53.6 92L59 85.5L64.4 92L68.4 87.4',
  },
};

// Legs are drawn along the pose. `cloth` is how far down the leg the cloth reaches, 0 to 1.
export const LEG = {
  trousers: { wide: 12.6, cloth: 1 },
  jeans: { wide: 12, cloth: 1, cuff: true },
  shorts: { wide: 14, cloth: 0.44, shin: 8.6 },
  leggings: { wide: 9.6, cloth: 1 },
  skirt: { wide: 0, cloth: 0, shin: 8.6, body: 'M34 112H66C68 126 73 138 77 148Q77 152 73 153Q51 157 28 153Q24 152 24 148C28 138 32 126 34 112Z' },
};

// Shoes, about the ankle: toes to the right, the sole 10 below.
export const SHOE_PART = {
  trainer: { upper: 'M-8 -2Q-8 -6 -3 -6H4Q7 -6 9 -2Q17 -1 17 5V7H-8Z', sole: 'M-8 5H17V6.5Q17 10 13.5 10H-5Q-8.5 10 -8.5 6.5Z', laces: true },
  boot: { upper: 'M-8 -17Q-8 -20 -5 -20H5Q8 -20 8 -17V-3Q17 -1 17 6V8H-8Z', sole: 'M-8.5 6H17.5V7.5Q17.5 10 14.5 10H-5.5Q-8.5 10 -8.5 7Z' },
  flat: { upper: 'M-8 2Q-6 4 2 3Q9 1 14 5Q16 7 16 8.5Q16 10 14 10H-6Q-8 10 -8 8Z' },
  bare: { upper: 'M-4.6 -6H4.6Q6 1 12 4Q16 6 15.5 8.5Q15 10 13 10H-4Q-7 10 -7 6Z' },
  heel: { upper: 'M-7 -1Q-4 3 4 3Q12 3 16 8.5Q16 10 14 10H6Q2 5 -3 5V10H-7Z' },
  // Snow boots with a fluffy top, shiny wellies, and sandals you can see your toes in (D158).
  snow: { bought: true, upper: 'M-9 -18H8.5V-4Q18 -2 18.5 6V8H-9Z', sole: 'M-9.5 5.5H19V7.5Q19 10.5 15.5 10.5H-6Q-9.5 10.5 -9.5 7Z', fluff: [[-6, -19, 4.6], [0, -20, 5], [6, -19, 4.6]], laces: true },
  welly: { bought: true, upper: 'M-8.5 -24Q-8.5 -26 -6 -26H6Q8.5 -26 8.5 -24V-4Q18 -2.5 18 6V8H-8.5Z', sole: 'M-9 6H18.5V7.5Q18.5 10 15.5 10H-6Q-9 10 -9 7Z', shine: 'M-4 -20V-6' },
  sandal: { bought: true, foot: true, upper: 'M-7.5 7H17V8.5Q17 10.5 14 10.5H-5Q-7.5 10.5 -7.5 8.5Z', straps: ['M-5 -4.5Q0 -2 5 -4.5', 'M5.5 5.5Q8.5 -1 11.5 3.5'] },
};

// Hair. `back` hangs behind the whole body and swings; `front` sits on the head and stays clear of
// the eyes (above y=23 from x=46 on). `ear` styles show the near ear.
const FRINGE = 'M27 43C20 35 19 6 40 -3C61 -10 81 4 79 28C76 19 70 14 61 12C53 20 43 24 34.5 25C35 33 32 40 27 43Z';
const PLAIT = (x, y, lean) => Array.from({ length: 7 }, (_, i) => round(x + lean * i, y + i * 9, 5.6 - i * 0.25));
export const HAIR_STYLE = {
  crop: { front: ['M26 37C20 31 20 6 40 -2C61 -9 81 4 78.5 26C75 18 69 13 60 12C52 19 43 22 34.5 22C34.5 29 31 36 26 37Z'], ear: true },
  buzz: { front: ['M26 33C22 12 34 0 52 0C69 0 79 11 77.5 24C73 16 65 11 55 11C44 11 35 16 32 27C31 31 29 33 26 33Z'], ear: true },
  quiff: { front: ['M26 37C19 30 19 7 37 -2C43 -9 52 -8 58 -11C72 -16 88 -7 84 4C88 12 83 22 78.5 26C75 18 69 13 60 12C52 19 43 22 34.5 22C34.5 29 31 36 26 37Z'], ear: true },
  longStraight: {
    back: ['M46 -2C24 -2 15 16 15 40C15 66 12 90 15 112Q16 118 22 118Q42 122 62 116Q68 114 68 106C70 84 77 60 76 36Z'],
    front: ['M27 58C18 48 18 6 40 -3C61 -10 81 4 79 28C76 18 69 12 58 9C50 19 42 24 35 27C36 40 33 54 27 58Z'],
  },
  ponytail: { back: ['M33 4C18 2 5 12 4 32C3 52 8 66 5 80Q4 86 11 84C24 78 27 62 25 46C24 32 30 20 38 12Z'], front: [FRINGE], band: round(27, 10, 4.5), ear: true },
  bun: { knot: [round(29, -4, 12.5)], front: [FRINGE], ear: true },
  afro: {
    back: [[47, -4, 21], [23, 6, 18], [14, 27, 17], [22, 46, 14], [72, 1, 18], [84, 19, 14], [82, 37, 10], [48, 22, 34]].map((c) => round(...c)),
    front: ['M27 40C19 26 24 -2 51 -4C75 -5 84 14 78.5 27C76 23 74 19 70 20C67 14 61 13 57 17C52 12 46 14 43 19C38 17 33 21 34 27C34 33 31 39 27 40Z'],
  },
  bob: {
    back: ['M46 -2C24 -2 14 16 14 40C13 56 14 66 20 71Q26 76 48 75Q70 75 74 68C79 58 80 44 77 30Z'],
    front: ['M26.5 50C18 42 17 4 41 -4C63 -10 82 4 79.5 29C76 18 71 12 63 9C52 21 42 26 34.5 27C35.5 37 32 47 26.5 50Z'],
  },
  braids: { back: [...PLAIT(22, 40, -0.7), ...PLAIT(74, 48, 0.5)], front: ['M27 44C19 36 19 5 41 -3C62 -9 81 4 79 28C75 17 66 9 54 3C48 13 42 20 34.5 24C35 33 32 41 27 44Z'] },
  headwrap: {
    knot: [round(27, 1, 9.5), 'M22 6C12 12 8 24 10 34Q18 34 23 27C28 20 28 12 27 6Z'],
    front: ['M26 34C18 8 34 -9 54 -8C73 -8 83 7 79 25C66 14 41 16 26 34Z'], folds: ['M27 25C36 10 56 4 78 14', 'M29 12C38 1 54 -4 70 -1'], ear: true,
  },
};

// Hats sit over the hair, so they go on after it: [path, colour].
export const HAT = {
  chef: [
    [`${round(36, -12, 12)}${round(52, -18, 14)}${round(68, -12, 12)}M32 -14H72V2H32Z`, '#FFFDF8'],
    ['M29 -3Q52 -10 75 -2L75.5 7Q52 -1 28.5 6Z', '#EFE6DA'],
  ],
  // Pulled well down, so the hair peeps out below them (D158).
  bobble: [
    [round(53, -23, 9.5), '#FFF6E4'], [round(50, -26, 4.5), '#FFFFFF'],
    ['M24.5 13C20 -10 36 -18 53 -18C71 -18 85 -8 81 11Q53 3 24.5 13Z', '#DB5C52'],
    ['M26 1L32.5 -5L39 0L45.5 -6L52 -1.5L58.5 -6L65 -1.5L71.5 -6L79.6 0L80.6 4Q53 -4 25 6Z', '#F6C9C0'],
    ['M22.5 11Q22 5 28 4Q53 -3 78 2.5Q84 4 83.5 10Q83.5 15 78 14Q53 7 28.5 16.5Q23 18 22.5 11Z', '#FFF6E4'],
  ],
  rain: [
    ['M29 9C26 -11 38 -17 53 -17C69 -17 80 -10 78 8Q53 0 29 9Z', '#E9BE52'],
    ['M34 -2Q37 -12 47 -13.5', '#F6DC8E'],
    ['M10 22Q9 17 17 13Q51 -3 82 7Q99 12 100 17Q100 21 94 20Q78 14 53 14Q29 15 18 24Q11 27 10 22Z', '#DDAA3E'],
  ],
  sun: [
    ['M31 9C28 -8 38 -15 53 -15C68 -15 78 -8 76.5 7Q53 0 31 9Z', '#F2DBA2'],
    ['M30.4 6Q53 -4 76.8 4L76.6 -3Q53 -11 30.2 -1Z', '#E57BA0'],
    ['M2 17Q3 10 24 6Q53 -2 84 4Q104 8 104 14Q103 19 92 17Q53 8 16 20Q3 23 2 17Z', '#EBCE8C'],
    ['M12 15Q53 3 95 11.5Q53 6 12 15Z', '#FBEBC2'],
  ],
};

export const EXTRA = {
  beard: 'M27 39C34 47 42 44 48 41C57 38 68 38 76 41C77 54 67 64 52 64C36 64 27 53 27 39Z',
  hoop: 'M27.8 47A4 4 0 1 0 35.8 47A4 4 0 1 0 27.8 47Z',
  capCrown: 'M25 21C22 0 37 -10 53 -10C70 -10 81 2 79.5 15Q52 6 25 21Z',
  capPeak: 'M66 10C80 5 95 9 100 15Q101 19 96 19C86 17 77 17 69 18Z',
  scarf: 'M35 62Q51 71 67 62Q71 68 67 73Q51 82 35 73Q31 68 35 62Z',
  scarfTail: 'M57 74L67 72L69 96Q64 99 58 97Z',
};

const star = (x, y, r) => `M${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.5 : r; return `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join('L')}Z`;
// A star on the chest for a step up at work (D138): silver for a Supervisor, gold above.
export const RANK_STAR = star(60, 82, 6);
export const RANK_COLOUR = { silver: '#A9B3C4', gold: '#F2BE4B' };

// Uniform badges, worn on the chest clear of the near arm: [path, colour], so a badge keeps its
// own colours whatever the top is.
export const BADGE = {
  // A little tablet box: Superdrug's uniform (D73).
  pill: [
    ['M48 91Q48 89 50 89H62Q64 89 64 91V101Q64 103 62 103H50Q48 103 48 101Z', '#3FAF88'],
    ['M53 93H59Q61.5 93 61.5 96Q61.5 99 59 99H53Q50.5 99 50.5 96Q50.5 93 53 93Z', '#FFFFFF'],
    ['M56 93H59Q61.5 93 61.5 96Q61.5 99 59 99H56Z', '#E57BA0'],
  ],
  corner: [
    ['M48 91Q48 89 50 89H62Q64 89 64 91V99Q64 101 62 101H50Q48 101 48 99Z', '#FFFFFF'],
    ['M48 91Q48 89 50 89H62Q64 89 64 91V93H48Z', '#D9544B'],
  ],
  w: [['M45 87H50L52 97L54 90H57L59 97L61 87H66L61.5 105H57.5L55.5 98L53.5 105H49.5Z', '#5FA046']],
  // An orange with a leaf on it: the Sainsbury's uniform (D158).
  orange: [[round(56, 96, 8.6), '#FFFBF2'], [round(56, 97.4, 5.6), '#F08A3C'], ['M56 92.4Q57 87.6 62 88.4Q61 93 56 92.4Z', '#6FAE6B']],
  // An envelope sealed with a rose-coloured blob: the post office uniform.
  letter: [
    ['M47 92Q47 90 49 90H63Q65 90 65 92V101Q65 103 63 103H49Q47 103 47 101Z', '#FFFDF8'],
    ['M47.5 91Q56 101 64.5 91L63 90H49Z', '#EADFCB'],
    [round(56, 97, 2.2), '#E57BA0'],
  ],
  // A bib apron from the chest to below the hips: the bakery uniform.
  apron: [
    ['M43 74Q51 80 60 74L62 90Q68 93 68.5 101L70 138Q70 142 66 143Q50 146 35 143Q31 142 31 138L32.5 101Q33 93 40 90Z', '#FFFDF8'],
    ['M32.4 102Q50 106 68.6 102L68.8 106Q50 110 32.3 106Z', '#EADFD0'],
    ['M44 118H60V126Q60 131 55 131H49Q44 131 44 126Z', '#F3EADC'],
  ],
  tie: [
    ['M48 67H56L54.5 73H49.5Z', '#C94456'],
    ['M49.5 73H54.5L57.5 101L52 107L46.5 101Z', '#D9544B'],
  ],
};
