// The surprise boxes at work (D155): what is hiding inside, the two things you can do about it, and
// the treasure for home that the kind one wins. `cosy`, `place`, `w` and `h` mean what they do in
// furniture.js. A cheeky choice gives `money`, fills your tummy, or leaves an animal playing about
// (`pet`), which makes a mess to tidy.

const treasure = (id, name, does) => ({ id: `treasure-${id}`, name, treasure: true, cosy: 1, ...does });

export const TREASURES = [
  treasure('kitten', 'Kitten photo', { place: 'wall', w: 96, h: 112 }),
  treasure('duckling', 'Duckling light', { place: 'floor', w: 74, h: 92 }),
  treasure('rubber-duck', 'Giant rubber duck', { place: 'floor', w: 150, h: 142, cosy: 2 }),
  treasure('teddy', 'Teddy chair', { place: 'floor', w: 138, h: 150, cosy: 2 }),
  treasure('mug', 'Best Boss mug', { place: 'floor', w: 74, h: 106 }),
  treasure('vase', 'Flower vase', { place: 'floor', w: 74, h: 142 }),
];

export const SURPRISES = [
  { id: 'kitten', treasure: 'treasure-kitten', title: 'A sleepy kitten!', body: 'It must have climbed in for a nap.',
    kind: { text: 'Find its owner', after: 'Its owner is so happy to have it back!' },
    cheeky: { text: 'Let it play in the staff room', after: 'It is having a lovely time, and it has knocked things over!', pet: 'kitten' } },
  { id: 'duckling', treasure: 'treasure-duckling', title: 'A lost duckling!', body: 'Peep peep! It wants its mum.',
    kind: { text: 'Take it to the pond', after: 'Its mum was waiting for it. Quack!' },
    cheeky: { text: 'Let it splash in the sink', after: 'Splash, splash! There is water everywhere!', pet: 'duckling' } },
  { id: 'ducks', treasure: 'treasure-rubber-duck', title: '100 rubber ducks!', body: 'You only ordered one. What a mix-up!',
    kind: { text: 'Send them back', after: 'The duck factory says thank you, with a very big duck!' },
    cheeky: { text: 'Sell them for £10', after: 'Everybody wanted a duck!', money: 10 } },
  { id: 'teddy', treasure: 'treasure-teddy', title: 'A teddy as big as you!', body: 'Somebody wrote down the wrong size.',
    kind: { text: 'Send it back', after: 'The toy maker made one into a chair, just for you!' },
    cheeky: { text: 'Sell it for £10', after: 'It only just fitted through the door!', money: 10 } },
  { id: 'chocolates', treasure: 'treasure-mug', title: 'A box of chocolates!', body: 'It says: thank you, from a happy customer.',
    kind: { text: 'Share them with your staff', after: 'Your staff love them, and they got you a present too!' },
    cheeky: { text: 'Eat them all yourself', after: 'Yum yum yum! Your tummy is full.', fill: 100 } },
  { id: 'flowers', treasure: 'treasure-vase', title: 'A bunch of flowers!', body: 'It says: thank you for being so helpful.',
    kind: { text: 'Share them with your staff', after: 'The staff room looks lovely, and they saved you some!' },
    cheeky: { text: 'Sell them for £5', after: 'Somebody bought them for their granny.', money: 5 } },
];

export const treasureOf = (id) => TREASURES.find((t) => t.id === id);
export const surpriseOf = (id) => SURPRISES.find((s) => s.id === id);
