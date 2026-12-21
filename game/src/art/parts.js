// Side-on body parts, facing right, authored as SVG path data.
//
// Local space is 100 wide x 200 tall with the feet on y=200 and the figure centred near
// x=50. Every part is drawn in this space and scaled by the rig, so a character's height is
// one number and the parts never need re-authoring.
//
// The shapes are deliberately chunky: a big round head, a body wide at the shoulders
// tapering to the waist, thick limbs, and a face of two or three marks. Flat colour, no
// outlines, no shading gradients. Detail does not survive at the size these are drawn.

export const HEAD = {
  // A big round skull with a small nose and chin, rather than a drawn profile.
  // The nose sits level with the eye and the mouth below it. They were the wrong way up.
  skull: 'M50 6C65 6 73 18 73 32C73 37 72 41 70 44L75 47L69 50L68 58C64 66 56 69 47 66C34 62 27 49 27 33C27 18 35 6 50 6Z',
  ear:   'M39 35C45 34 47 39 46 43C45 47 41 47 39 45Z',
  neck:  'M42 54H58V78H42Z',
};

// Two marks and a smile. Any more does not read at game size and stops it looking friendly.
export const FACE = {
  eye:   'M59 31A3.8 3.8 0 1 1 59 38.6A3.8 3.8 0 1 1 59 31Z',
  shine: 'M60.6 32.4A1.3 1.3 0 1 1 60.6 35A1.3 1.3 0 1 1 60.6 32.4Z',
  smile: 'M60 56Q64.5 60.5 68 55.5',
  cheek: 'M51 47A3.4 3.4 0 1 1 51 53.8A3.4 3.4 0 1 1 51 47Z',
  // Asleep: the eye becomes a soft downward curve, like a closed eyelid.
  closedEye: 'M55.4 34.6Q59 38 62.6 34.6',
};

// Tops. Shoulders at y=72, hip at y=136, wide at the top and tapering to the waist.
export const TOP = {
  tee: {
    body: 'M50 70C62 70 70 77 72 89L74 112L70 138H30L26 112L28 89C30 77 38 70 50 70Z',
    trim: 'M41 73C46 70 54 70 59 73L57 80C53 77 47 77 43 80Z',
  },
  hoodie: {
    hood: 'M37 73C41 63 59 63 63 73C65 80 60 87 56 84C54 77 46 77 44 84C40 87 35 80 37 73Z',
    body: 'M50 70C62 70 70 77 72 89L74 114L70 140H30L26 114L28 89C30 77 38 70 50 70Z',
    pocket: 'M38 116Q50 122 62 116',
  },
  jacket: {
    body: 'M50 70C62 70 70 77 72 89L74 112L70 138H30L26 112L28 89C30 77 38 70 50 70Z',
    lapel: 'M55 71L69 78L72 96L58 85Z',
    cuff: 'M27 110H73V115H27Z',
  },
  dress: {
    body: 'M50 70C61 70 69 77 71 89L72 110L80 150H20L28 110L29 89C31 77 39 70 50 70Z',
    trim: 'M41 73C46 70 54 70 59 73L57 80C53 77 47 77 43 80Z',
  },
  vest: {
    body: 'M50 74C60 74 68 79 70 90L72 112L68 138H32L28 112L30 90C32 79 40 74 50 74Z',
    strapA: 'M40 74H46V92H40Z',
    strapB: 'M55 74H61V92H55Z',
  },
  coat: {
    body: 'M50 68C63 68 72 76 74 89L76 118L72 156H28L24 118L26 89C28 76 37 68 50 68Z',
    lapel: 'M54 69L70 77L74 98L58 86Z',
    belt: 'M24 118H76V126H24Z',
  },
};

// Legs. Thick, straight, and drawn from the hip at y=130.
export const LEG = {
  trousers: {
    back:  'M31 128H48L47 160L46 188H32L31 160Z',
    front: 'M51 128H69L68 160L67 192H52L51 160Z',
  },
  jeans: {
    back:  'M31 128H48L47 160L46 188H32L31 160Z',
    front: 'M51 128H69L68 160L67 192H52L51 160Z',
  },
  shorts: {
    back:  'M31 128H48L47 152H32Z',
    front: 'M51 128H69L68 154H52Z',
    shinA: 'M34 150H46L45 188H34Z',
    shinB: 'M54 152H66L65 192H54Z',
  },
  leggings: {
    back:  'M33 128H48L47 160L46 188H34L33 160Z',
    front: 'M52 128H67L66 160L65 192H53L52 160Z',
  },
  skirt: {
    body:  'M27 124H73L79 156H21Z',
    shinA: 'M34 152H46L45 188H34Z',
    shinB: 'M54 154H66L65 192H54Z',
  },
};

// Chunky shoes with a rounded toe.
export const SHOE_PART = {
  trainer: { back: 'M30 180H48V196H29Q27 196 27 193V186Z', front: 'M51 180H68Q74 188 74 194V197H51Z' },
  boot:    { back: 'M30 172H48V196H28Q26 196 26 193V180Z', front: 'M51 172H69Q74 184 74 194V197H51Z' },
  flat:    { back: 'M31 186H48V196H29Q27 196 27 193Z', front: 'M51 186H68Q73 192 73 196V197H51Z' },
  heel:    { back: 'M33 184H47V196H32Q30 196 30 193Z', front: 'M51 184H66Q70 190 70 196H62L59 190H51Z' },
};

export const ARM = {
  // Thick limbs hanging from the shoulder at y=86.
  back:  'M33 84C39 84 42 92 41 103L39 126C38 133 28 133 28 126L29 103C29 92 27 84 33 84Z',
  front: 'M65 82C72 82 75 91 74 102L72 126C71 134 60 134 60 126L62 102C62 91 59 82 65 82Z',
  handBack:  'M28 124H40Q41 132 34.5 132Q28 132 28 124Z',
  handFront: 'M60 122H74Q75 131 67 131Q60 131 60 122Z',
};

// Hair, sized to the bigger skull. `back` is drawn behind the head for volume and length;
// `front` sits over the skull and must stay clear of the eye (around x 55-63, y 31-39).
export const HAIR_STYLE = {
  // The figure faces right, so hair belongs on the crown and BEHIND the head. Anything that
  // reaches past about x=74 below the eye line lands on the face and makes a profile read as
  // a front-facing portrait. `back` hangs on the left; `front` is a crescent over the crown.
  crop: {
    front: ['M50 4C67 4 76 17 75 33C71 23 64 15 50 15C36 15 28 23 25 36C24 18 33 4 50 4Z'],
  },
  buzz: {
    front: ['M50 7C65 7 74 18 73 31C69 23 62 16 50 16C38 16 31 23 27 32C26 19 35 7 50 7Z'],
  },
  quiff: {
    front: [
      'M48 4C65 1 77 13 75 33C71 23 64 15 50 15C36 15 28 23 25 36C24 16 32 6 48 4Z',
      'M54 3C64 -2 73 4 76 12C68 6 60 5 52 9Z',
    ],
  },
  longStraight: {
    back: ['M46 6C30 8 20 22 18 46C16 70 16 106 22 132H42C34 104 34 68 38 46C41 28 44 14 48 8Z'],
    front: ['M50 4C67 4 76 17 75 33C71 23 64 15 50 15C36 15 28 23 25 36C24 18 33 4 50 4Z'],
  },
  ponytail: {
    back: ['M38 18C24 22 16 36 14 54C12 72 18 86 28 92C23 76 24 56 30 42C32 32 35 23 38 18Z'],
    front: ['M50 4C67 4 76 17 75 33C71 23 64 15 50 15C36 15 28 23 25 36C24 18 33 4 50 4Z'],
  },
  bun: {
    back: ['M24 12A13 13 0 1 1 24 38A13 13 0 1 1 24 12Z'],
    front: ['M50 4C67 4 76 17 75 33C71 23 64 15 50 15C36 15 28 23 25 36C24 18 33 4 50 4Z'],
  },
  afro: {
    back: ['M46 -6C66 -6 78 8 77 28C76 40 70 48 60 51C54 52 50 52 44 51C26 48 14 38 14 22C14 4 28 -6 46 -6Z'],
    front: ['M50 8C63 8 72 17 72 29C68 21 61 16 50 16C39 16 32 21 28 31C28 18 37 8 50 8Z'],
  },
  bob: {
    back: ['M46 6C30 8 21 20 20 38C19 54 23 66 30 74H46C39 64 36 50 38 38C40 26 42 14 46 8Z'],
    front: ['M50 4C67 4 76 17 75 33C71 23 64 15 50 15C36 15 28 23 25 36C24 18 33 4 50 4Z'],
  },
  braids: {
    back: [
      'M36 20C24 24 17 36 17 54L20 120H31L27 54C27 40 31 27 36 20Z',
      'M44 18C34 24 27 36 27 54L30 114H39L35 54C35 40 39 25 44 18Z',
    ],
    front: ['M50 4C67 4 76 17 75 33C71 23 64 15 50 15C36 15 28 23 25 36C24 18 33 4 50 4Z'],
  },
  headwrap: {
    front: [
      'M50 4C68 4 77 18 76 34C72 26 65 18 50 18C35 18 29 26 27 38C26 18 34 4 50 4Z',
      'M27 32C34 23 64 23 76 34L75 44C66 34 38 34 29 43Z',
    ],
    knot: ['M22 26A8 8 0 1 1 22 42A8 8 0 1 1 22 26Z'],
  },
};

// Hats sit over the hair, so they go on after it.
export const HAT = {
  chef: [
    ['M32 15C29 6 32 1 36 -1C30 -8 35 -20 43 -17C45 -26 56 -26 58 -17C66 -20 71 -8 65 -1C69 1 71 6 68 15Z', '#FBFAF6'],
    ['M32 10H68V16H32Z', '#E4DED2'],
  ],
};

export const EXTRA = {
  glassesRim: 'M53 27H66Q68 27 68 29.5V39Q68 41.5 65.5 41.5H54Q52 41.5 52 39V29.5Q52 27 53 27Z',
  glassesArm: 'M52 31H44',
  beard: 'M45 52C54 60 62 58 67 51L68 58C65 68 53 72 43 64Z',
  hoop: 'M48 44A4.6 4.6 0 1 1 48 53.2A4.6 4.6 0 1 1 48 44Z',
  capCrown: 'M48 4C66 4 75 14 75 24H25C25 13 34 4 48 4Z',
  capPeak: 'M72 18H92L88 27H72Z',
  scarf: 'M40 64H62L65 78H37Z',
};

// A star on the chest, clear of the near arm, for a step up at work (D138): silver for a Supervisor, gold above.
export const RANK_STAR = 'M34.0 80.5L35.6 84.7L40.2 85.0L36.7 87.9L37.8 92.3L34.0 89.8L30.2 92.3L31.3 87.9L27.8 85.0L32.4 84.7Z';
export const RANK_COLOUR = { silver: '#9EA6B0', gold: '#E2B33C' };

// Uniform badges and the like, worn on the chest clear of the near arm. Each is a list of
// [path, colour] so a badge can carry its own brand colours whatever the top is.
export const BADGE = {
  // A little tablet box: Superdrug's uniform (D73).
  pill: [
    ['M42 90H57V102H42Z', '#1D9E75'],
    ['M45 94H54Q56 96 54 98H45Q43 96 45 94Z', '#FFFFFF'],
    ['M49.5 94H54Q56 96 54 98H49.5Z', '#D4537E'],
  ],
  corner: [
    ['M42 90H57V100H42Z', '#FFFFFF'],
    ['M42 90H57V93H42Z', '#C0392B'],
  ],
  w: [
    ['M39 86H44.5L47 97L49.5 89H51.5L54 97L56.5 86H62L56 107H52.5L50.5 99L48.5 107H45Z', '#4A8C2A'],
  ],
  // An envelope sealed with a rose-coloured blob: the post office uniform.
  letter: [
    ['M41 90H58V101H41Z', '#FFFFFF'],
    ['M41 90L49.5 96.5L58 90Z', '#E3DCCB'],
    ['M47.5 96.5A2 2 0 1 1 51.5 96.5A2 2 0 1 1 47.5 96.5Z', '#D4749A'],
  ],
  // A bib apron from the chest to below the hips: the bakery uniform.
  apron: [
    ['M43 78H57V91C62 91 67 95 68 102L70 146H30L32 102C33 95 38 91 43 91Z', '#FBFAF6'],
    ['M30 110H70V113H30Z', '#E4DED2'],
  ],
  tie: [
    ['M47 72H54L52.5 78H48.5Z', '#B5192F'],
    ['M48.5 78H52.5L55 104L50.5 110L46 104Z', '#B5192F'],
  ],
};
