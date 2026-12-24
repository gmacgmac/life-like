// The secret bakes (D157): what is in the pantry, and the eight mixes nobody has written down. Each
// is two things from the pantry. `clues` go from a riddle to nearly telling you: you get the next
// one each time a mix goes wrong. No mix here is one the bakery already bakes (engine/bakery.js).

export const PANTRY = [
  { id: 'dough', name: 'Dough' }, { id: 'pastry', name: 'Pastry' }, { id: 'cakemix', name: 'Cake mix' }, { id: 'jam', name: 'Jam' },
  { id: 'chocolate', name: 'Chocolate' }, { id: 'butter', name: 'Butter' }, { id: 'icing', name: 'Icing' }, { id: 'seeds', name: 'Seeds' },
  { id: 'apples', name: 'Apples' }, { id: 'cinnamon', name: 'Cinnamon' }, { id: 'cheese', name: 'Cheese' }, { id: 'honey', name: 'Honey' },
];

export const SECRET_BAKES = [
  { id: 'applepuffs', name: 'Apple puffs', needs: ['pastry', 'apples'],
    clues: ['Crunchy on top, gooey in the middle. My inside grew on a tree!', 'Wrap up some fruit in something flaky.', 'You need pastry, and a fruit that can be red or green.'] },
  { id: 'cinnamonswirls', name: 'Cinnamon swirls', needs: ['dough', 'cinnamon'],
    clues: ['I curl round and round like a snail, and I smell like Christmas.', 'Roll up something stretchy with a brown spice.', 'You need dough, and a spice that comes in little sticks.'] },
  { id: 'cheesetwists', name: 'Cheese twists', needs: ['pastry', 'cheese'],
    clues: ['I am long and twisty, and mice dream about me.', 'Twist something flaky with something yellow from the fridge.', 'You need pastry, and what a mouse likes best.'] },
  { id: 'volcanocake', name: 'Volcano cake', needs: ['cakemix', 'chocolate'],
    clues: ['Cut me open, and watch out! Dark lava runs everywhere.', 'A soft sponge with a melted, dark brown middle.', 'You need cake mix, and something that melts in your hand.'] },
  { id: 'bumblebeecake', name: 'Bumblebee cake', needs: ['cakemix', 'honey'],
    clues: ['Bzzz! Tiny workers in stripy jumpers made my sweet part.', 'A soft sponge with something sticky from a hive.', 'You need cake mix, and what bees make.'] },
  { id: 'snowybuns', name: 'Snowy buns', needs: ['dough', 'icing'],
    clues: ['I am soft and round, and it has just snowed on my head.', 'A bready bun with something white and sweet on top.', 'You need dough, and what goes on top of a cupcake.'] },
  { id: 'cloudcake', name: 'Pink cloud cake', needs: ['cakemix', 'jam'],
    clues: ['Two fluffy clouds are stuck together with something red.', 'Two soft sponges, with what you put on toast in between.', 'You need cake mix, and the red sticky stuff in a jar.'] },
  { id: 'hedgehogs', name: 'Hedgehog bites', needs: ['pastry', 'seeds'],
    clues: ['I am small and prickly, but I never curl up. Crunch!', 'Something flaky, covered in tiny things that birds like.', 'You need pastry, and what you plant to grow a flower.'] },
];
export const secretBakeOf = (id) => SECRET_BAKES.find((b) => b.id === id) ?? null;
export const pantryName = (id) => PANTRY.find((p) => p.id === id)?.name ?? '';

// What a mix that is nobody's recipe comes out as.
export const FLOPS = ['wobbly splodge', 'soggy brick', 'burpy pancake', 'lumpy moon rock', 'droopy sock', 'squashed frog'];
