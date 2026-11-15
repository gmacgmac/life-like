// Places you can apply to at the office, and what they ask. `shopId` ties a job to the shop
// you work in; a job without one is listed but not open yet.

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
  { id: 'sainsburys', name: "Sainsbury's", open: false, signColour: '#E07A2A' },
  { id: 'bakery', name: 'Bakery', open: false, signColour: '#8C4A2A' },
  { id: 'postoffice', name: 'Post office', open: false, signColour: '#A8232A' },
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

// The boss dresses smartly and never goes anywhere without a bodyguard, who carries the
// suitcases (D76). Interviewers are ordinary office staff.
export const BOSS_LOOK = {
  skin: 'porcelain', hair: 'grey', hairStyle: 'quiff',
  top: 'jacket', topColour: 'black', trimColour: 'white',
  legs: 'trousers', legColour: 'black',
  shoes: 'flat', shoeColour: 'black',
  height: 1.02, build: 1, extras: ['glasses'], extraColour: 'black', badge: 'tie',
};

export const BODYGUARD_LOOK = {
  skin: 'deep', hair: 'black', hairStyle: 'buzz',
  top: 'jacket', topColour: 'charcoal', trimColour: 'white',
  legs: 'trousers', legColour: 'black',
  shoes: 'boot', shoeColour: 'black',
  height: 1.12, build: 1.22, extras: ['shades'],
};

export const INTERVIEWER_LOOK = {
  skin: 'tan', hair: 'auburn', hairStyle: 'bun',
  top: 'jacket', topColour: 'navy', trimColour: 'white',
  legs: 'skirt', legColour: 'navy',
  shoes: 'heel', shoeColour: 'black',
  height: 1, build: 1, extras: ['glasses'], extraColour: 'burgundy',
};
