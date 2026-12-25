// Places you can apply to at the office, and what they ask. `shopId` ties a job to the shop
// you work in, `counter` to a counter with its own things for sale; a job with neither is
// listed but not open yet.

export const JOBS = [
  {
    id: 'superdrug', name: 'Superdrug', shopId: 'superdrug-easy', open: true,
    // Superdrug is short of staff and sends out offers, so it asks fewer questions (D70).
    questions: 2,
    uniform: { top: 'tee', topColour: 'white', trimColour: 'sky', badge: 'pill' },
    signColour: '#1F7A5A',
  },
  {
    id: 'corner', name: 'Corner shop', shopId: 'corner-shop', open: true,
    questions: 3,
    uniform: { top: 'vest', topColour: 'blue', trimColour: 'white', badge: 'corner' },
    signColour: '#1F5FA8',
  },
  {
    id: 'waitrose', name: 'Waitrose', shopId: 'waitrose', open: true,
    questions: 3,
    // A big green W, Waitrose's own mark (D73).
    uniform: { top: 'tee', topColour: 'cream', trimColour: 'green', badge: 'w' },
    signColour: '#5A8F29',
  },
  {
    id: 'sainsburys', name: "Sainsbury's", shopId: 'sainsburys', open: true, dresses: true,
    questions: 3,
    // Orange, with a little orange on the chest (D158).
    uniform: { top: 'tee', topColour: 'orange', trimColour: 'white', badge: 'orange' },
    signColour: '#E07A2A',
  },
  {
    id: 'bakery', name: 'Bakery', shopId: 'bakery', open: true, bakes: true,
    questions: 3,
    // A white chef's hat and apron over a warm tan top, so the apron shows (D117).
    uniform: { top: 'tee', topColour: 'sand', trimColour: 'white', badge: 'apron', hat: 'chef' },
    signColour: '#8C4A2A',
  },
  {
    id: 'postoffice', name: 'Post office', counter: 'post', open: true,
    questions: 3,
    // Red, with a little letter sealed in rose on the chest.
    uniform: { top: 'tee', topColour: 'red', trimColour: 'white', badge: 'letter' },
    signColour: '#A8232A',
  },
];

// What people buy over the post office counter. Prices are the counter's own, not a shop's.
// The stamp matches the 50p one you buy to post a letter yourself.
export const POST_COUNTER = [
  { id: 'stamp', name: 'Stamp', price: 0.5, shape: 'stamp', colour: '#C0392B' },
  { id: 'stamp-book', name: 'Book of stamps', price: 4, shape: 'stamp', colour: '#7A1F2B' },
  { id: 'envelope', name: 'Envelope', price: 0.3, shape: 'envelope', colour: '#F4EEDF' },
  { id: 'padded-envelope', name: 'Padded envelope', price: 1.2, shape: 'envelope', colour: '#D9B77E' },
  { id: 'postcard', name: 'Postcard', price: 0.8, shape: 'envelope', colour: '#8EC3E0' },
  { id: 'parcel', name: 'Parcel postage', price: 3.5, shape: 'box', colour: '#B88A5A' },
];


// Jobs abroad (D136): you ask at the place itself and have a short interview there. Paid in
// euros. The menus are the place's own prices, in euros, with cents so the change takes counting.
export const ABROAD_JOBS = [
  {
    id: 'cafe-paris', name: 'Café de Paris', place: 'france', open: true,
    uniform: { top: 'tee', topColour: 'white', trimColour: 'red', badge: 'apron' },
    signColour: '#C8322B',
    menu: [
      { id: 'hot-chocolate', name: 'Hot chocolate', price: 2.5, shape: 'tub', colour: '#6B3A1E' },
      { id: 'croissant', name: 'Croissant', price: 1.5, shape: 'croissant', colour: '#D9A04E' },
      { id: 'pain-au-chocolat', name: 'Pain au chocolat', price: 1.8, shape: 'roll', colour: '#C98B45' },
      { id: 'crepe', name: 'Crêpe', price: 3.2, shape: 'pie', colour: '#E8C27A' },
      { id: 'baguette', name: 'Baguette', price: 1.2, shape: 'loaf', colour: '#D6A35C' },
      { id: 'little-cake', name: 'Little cake', price: 2.2, shape: 'cupcake', colour: '#E7A3B5' },
    ],
  },
  {
    id: 'churros', name: 'Churros stall', place: 'spain', open: true,
    uniform: { top: 'tee', topColour: 'mustard', trimColour: 'red', badge: 'apron' },
    signColour: '#C8402A',
    menu: [
      { id: 'churros', name: 'Churros', price: 2, shape: 'sausageroll', colour: '#D9A04E' },
      { id: 'chocolate-dip', name: 'Chocolate dip', price: 1.5, shape: 'tub', colour: '#5A2E17' },
      { id: 'orange-juice', name: 'Orange juice', price: 2.2, shape: 'carton', colour: '#F2992E' },
      { id: 'paella', name: 'Paella', price: 4, shape: 'pizza', colour: '#E8B83A' },
      { id: 'ice-lolly', name: 'Ice lolly', price: 1.3, shape: 'candle', colour: '#E24A5A' },
    ],
  },
  {
    id: 'gelato', name: 'Gelato cart', place: 'italy', open: true,
    uniform: { top: 'tee', topColour: 'white', trimColour: 'teal', badge: 'apron' },
    signColour: '#2E8B6E',
    menu: [
      { id: 'gelato-strawberry', name: 'Strawberry gelato', price: 2, shape: 'tub', colour: '#E8889A' },
      { id: 'gelato-chocolate', name: 'Chocolate gelato', price: 2, shape: 'tub', colour: '#6B3A1E' },
      { id: 'gelato-lemon', name: 'Lemon gelato', price: 1.8, shape: 'tub', colour: '#F2E27A' },
      { id: 'gelato-pistachio', name: 'Pistachio gelato', price: 2.5, shape: 'tub', colour: '#A8C97A' },
      { id: 'gelato-vanilla', name: 'Vanilla gelato', price: 1.8, shape: 'tub', colour: '#F4EBCF' },
      { id: 'gelato-cone', name: 'Gelato cone', price: 2.3, shape: 'cupcake', colour: '#D9A86A' },
    ],
  },
];

// The language half of an interview abroad: only the hello words (D136).
export const LANGUAGE_QUESTIONS = [
  { ask: 'How do you say hello in France?', answers: [{ text: 'Bonjour', good: true }, { text: 'Hola', good: false }, { text: 'Ciao', good: false }] },
  { ask: 'How do you say hello in Spain?', answers: [{ text: 'Hola', good: true }, { text: 'Ciao', good: false }, { text: 'Bonjour', good: false }] },
  { ask: 'How do you say hello in Italy?', answers: [{ text: 'Ciao', good: true }, { text: 'Bonjour', good: false }, { text: 'Hola', good: false }] },
  { ask: 'What does "Bonjour" mean?', answers: [{ text: 'Hello', good: true }, { text: 'Thank you', good: false }, { text: 'Cheese', good: false }] },
  { ask: 'A tourist from England says "Hello". What do you say?', answers: [{ text: 'Hello', good: true }, { text: 'Hola', good: false }, { text: 'Ciao', good: false }] },
];

export const getJob = (id) => JOBS.find((j) => j.id === id) ?? null;
export const jobForShop = (shopId) => JOBS.find((j) => j.shopId === shopId) ?? null;

// Each answer is good or not. There is always more than one good answer, because what you
// are best at is your choice; the poor ones are the silly ones.
export const QUESTIONS = [
  {
    ask: "Hello! We're looking for fresh talent. What can you do to impress us?",
    answers: [
      { text: 'I am fast and polite at the till', good: true },
      { text: 'I keep shelves full and neat', good: true },
      { text: 'I can eat ten biscuits at once', good: false },
    ],
  },
  {
    ask: 'What are you best at?',
    answers: [
      { text: 'Selling, and telling people about products', good: true },
      { text: 'Restocking shelves and keeping them tidy', good: true },
      { text: 'Working the till and being polite', good: true },
      { text: 'Sleeping', good: false },
    ],
  },
  {
    ask: 'A customer is rude to you. What do you do?',
    answers: [
      { text: 'Stay calm and kind', good: true },
      { text: 'Be rude back', good: false },
      { text: 'Walk off and go home', good: false },
    ],
  },
  {
    ask: 'Why do you want to work here?',
    answers: [
      { text: 'I love helping people find things', good: true },
      { text: 'I want to take the stock home for free', good: false },
      { text: 'I want to learn and work hard', good: true },
    ],
  },
  {
    ask: 'You give a customer the wrong change. What do you do?',
    answers: [
      { text: 'Say sorry and count it again', good: true },
      { text: 'Pretend it did not happen', good: false },
      { text: 'Check it on the calculator', good: true },
    ],
  },
  {
    ask: 'Can you get to work on time?',
    answers: [
      { text: 'Yes, I will always be on time', good: true },
      { text: 'Only if I wake up', good: false },
      { text: 'Yes, I will leave home early', good: true },
    ],
  },
];

// What you can say to a customer at the till. One line in each set is polite; saying either
// of the others is a mistake the boss tells you off for (D74).
export const SAYINGS = [
  [
    { text: 'Would you like a bag?', good: true },
    { text: 'Hurry up, I am busy.', good: false },
    { text: 'Bags are for babies.', good: false },
  ],
  [
    { text: 'Have a lovely day!', good: true },
    { text: 'Go away now.', good: false },
    { text: 'Why did you buy that?', good: false },
  ],
  [
    { text: 'Hello! Did you find everything?', good: true },
    { text: 'Ugh, another one.', good: false },
    { text: 'You are too slow.', good: false },
  ],
  [
    { text: 'Would you like your receipt?', good: true },
    { text: 'No receipts, sorry, not sorry.', good: false },
    { text: 'I am on my break in a minute.', good: false },
  ],
  [
    { text: 'Thank you for shopping with us!', good: true },
    { text: 'Do not come back.', good: false },
    { text: 'Whatever.', good: false },
  ],
];

// The staff cafeteria at lunch. Free, because the boss pays; each fills the tummy by `fill`.
export const LUNCH_MENU = [
  { id: 'sandwich', name: 'Cheese sandwich', fill: 35, shape: 'cheese', colour: '#E6CF98' },
  { id: 'soup', name: 'Tomato soup', fill: 30, shape: 'tub', colour: '#D9603A' },
  { id: 'potato', name: 'Jacket potato', fill: 45, shape: 'loaf', colour: '#B98A4E' },
  { id: 'apple', name: 'Apple', fill: 15, shape: 'fruit', colour: '#C0392B' },
];

// The boss dresses smartly and never goes anywhere without a bodyguard, who carries the
// suitcases (D76). Interviewers are ordinary office staff.
export const BOSS_LOOK = {
  skin: 'porcelain', hair: 'grey', hairStyle: 'quiff',
  top: 'jacket', topColour: 'black', trimColour: 'white',
  legs: 'trousers', legColour: 'black',
  shoes: 'flat', shoeColour: 'black',
  height: 1.02, build: 1, extras: ['glasses'], extraColour: 'black', badge: 'tie', mood: 'calm',
};

export const BODYGUARD_LOOK = {
  skin: 'deep', hair: 'black', hairStyle: 'buzz',
  top: 'jacket', topColour: 'charcoal', trimColour: 'white',
  legs: 'trousers', legColour: 'black',
  shoes: 'boot', shoeColour: 'black',
  height: 1.12, build: 1.22, extras: ['shades'], mood: 'calm',
};

export const INTERVIEWER_LOOK = {
  skin: 'tan', hair: 'auburn', hairStyle: 'bun',
  top: 'jacket', topColour: 'navy', trimColour: 'white',
  legs: 'skirt', legColour: 'navy',
  shoes: 'heel', shoeColour: 'black',
  height: 1, build: 1, extras: ['glasses'], extraColour: 'burgundy',
};
