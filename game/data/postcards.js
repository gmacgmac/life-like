// The season postcards (D150): one for each season in each country, sold only in that season, so
// a full set takes you back all through the year. They hang on the wall at home like a picture;
// `cosy`, `place`, `w` and `h` mean what they do in furniture.js.

export const POSTCARD_PRICE = 1;   // euros

const card = (country, season, name, near) => ({ id: `card-${country}-${season}`, name, near, country, season, cosy: 1, place: 'wall', w: 104, h: 78 });

export const POSTCARDS = [
  card('italy', 'winter', 'Winter in Italy', 'twinkly lights and a Christmas tree'),
  card('italy', 'spring', 'Spring in Italy', 'pink blossom by the fountain'),
  card('italy', 'summer', 'Summer in Italy', 'sunflowers in the sunshine'),
  card('italy', 'autumn', 'Autumn in Italy', 'golden hills and pumpkins'),
  card('spain', 'winter', 'Winter in Spain', 'fairy lights on the palm trees'),
  card('spain', 'spring', 'Spring in Spain', 'kites and orange blossom'),
  card('spain', 'summer', 'Summer in Spain', 'umbrellas by the sparkly sea'),
  card('spain', 'autumn', 'Autumn in Spain', 'surfers and paper lanterns'),
];

export const COUNTRIES = { italy: { name: 'Italy', flag: '🇮🇹' }, spain: { name: 'Spain', flag: '🇪🇸' } };
export const postcardOf = (id) => POSTCARDS.find((c) => c.id === id);
