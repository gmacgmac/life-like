// Where the customers in the clothes corner are going (D158), and what suits it. `says` gives a clue
// to each piece, `at` finishes "Sandals ...? That's silly!", and `fits` is every piece that would do.
// The easy ones are one season's outfit; the tricky ones mix two.

const outfit = (hat, top, shoes) => ({ hat: [].concat(hat), top: [].concat(top), shoes: [].concat(shoes) });
const SNOWY = outfit('bobble-hat', 'cosy-coat', 'snow-boots'), WET = outfit('rain-hat', 'raincoat', 'wellies');
const SUNNY = outfit('sun-hat', 'summer-top', 'sandals');

export const TRIPS = [
  { id: 'snowwalk', says: "I'm going on a snowy walk!", at: 'on a snowy walk', fits: SNOWY },
  { id: 'snowman', says: "It's snowing! I'm going to build a snowman.", at: 'to build a snowman', fits: SNOWY },
  { id: 'sledge', says: "I'm going sledging down a big snowy hill!", at: 'for sledging', fits: SNOWY },
  { id: 'beach', says: "I'm off to the beach. It's so sunny!", at: 'at the beach', fits: SUNNY },
  { id: 'picnic', says: "We're having ice cream in the hot sunshine!", at: 'in the hot sun', fits: SUNNY },
  { id: 'puddles', says: "It's pouring! I'm going to jump in the puddles.", at: 'in the pouring rain', fits: WET },
  { id: 'camping', says: "We're camping, and it's going to rain all day.", at: 'for camping in the rain', fits: WET },
  { id: 'leaves', says: "I'm going to kick the crunchy autumn leaves!", at: 'for kicking leaves', fits: outfit('scarf', 'woolly-jumper', 'brown-boots') },
  { id: 'conkers', says: "It's a breezy autumn day. I'm looking for conkers.", at: 'for finding conkers', fits: outfit('scarf', 'woolly-jumper', ['brown-boots', 'wellies']) },
  { id: 'farm', tricky: true, says: "It's hot and sunny, but the farm is very muddy!", at: 'on a sunny, muddy farm', fits: outfit('sun-hat', 'summer-top', 'wellies') },
  { id: 'carwash', tricky: true, says: "I'm washing the car in the hot sun. Keep my feet dry!", at: 'for washing the car in the sun', fits: outfit('sun-hat', 'summer-top', 'wellies') },
  { id: 'boat', tricky: true, says: "I'm going on a boat. It's sunny, but the waves splash me, and I want cool toes!", at: 'on a splashy, sunny boat', fits: outfit('sun-hat', 'raincoat', 'sandals') },
  { id: 'fireworks', tricky: true, says: "It's fireworks night! I want warm ears, a woolly top and no snow boots, please.", at: 'for the fireworks', fits: outfit('bobble-hat', 'woolly-jumper', 'brown-boots') },
  { id: 'snowneck', tricky: true, says: "It's snowing, and it's my neck that gets cold, not my ears!", at: 'for a cold neck in the snow', fits: outfit('scarf', 'cosy-coat', 'snow-boots') },
  { id: 'kite', tricky: true, says: "I'm flying my kite. I want a warm neck and a woolly top, and the grass is all puddles!", at: 'for flying a kite in the puddles', fits: outfit('scarf', 'woolly-jumper', 'wellies') },
  { id: 'dogwalk', tricky: true, says: "I'm walking the dog. It's raining on my head and my coat, but I hate wellies!", at: 'for a rainy dog walk', fits: outfit('rain-hat', 'raincoat', 'brown-boots') },
];
