// The food you make yourself at work abroad (D156). Each customer there wants one special thing:
// pick what goes in it, then hold Space and let go at the right moment. `item` is its name on the
// job's menu (jobs.js), so it is paid for with the rest of their shopping.

export const SPECIALS = {
  'cafe-paris': {
    item: 'crepe', groups: [
      { id: 'filling', count: 2, ask: 'What goes in the crêpe?', options: [
        { id: 'strawberries', name: 'Strawberries' }, { id: 'banana', name: 'Banana' },
        { id: 'chocolate', name: 'Chocolate' }, { id: 'lemon', name: 'Lemon' }] },
    ],
    verb: 'pour the batter', words: ([a, b]) => `A crêpe with ${a} and ${b}, please!`,
  },
  churros: {
    item: 'churros', groups: [
      { id: 'topping', count: 1, ask: 'What goes on top?', options: [
        { id: 'sugar', name: 'Sugar' }, { id: 'cinnamon', name: 'Cinnamon' },
        { id: 'sprinkles', name: 'Sprinkles' }, { id: 'nuts', name: 'Nuts' }] },
    ],
    verb: 'dip the churros', words: ([a]) => `Chocolate churros with ${a}, please!`,
  },
  gelato: {
    item: 'gelato-cone', groups: [
      { id: 'flavour', count: 2, ask: 'Which two flavours?', options: [
        { id: 'strawberry', name: 'Strawberry' }, { id: 'choc', name: 'Chocolate' },
        { id: 'lemon-ice', name: 'Lemon' }, { id: 'pistachio', name: 'Pistachio' }] },
      { id: 'top', count: 1, ask: 'What goes on top?', options: [
        { id: 'sprinkles', name: 'Sprinkles' }, { id: 'wafer', name: 'A wafer' },
        { id: 'cherry', name: 'A cherry' }, { id: 'sauce', name: 'Sauce' }] },
    ],
    verb: 'scoop the gelato', words: ([a, b, top]) => `${a[0].toUpperCase()}${a.slice(1)} and ${b} gelato, with ${top}, please!`,
  },
};
