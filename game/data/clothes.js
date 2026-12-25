// The clothes in the corner of Sainsbury's (D158): one outfit for each season, in three pieces.
// `slot` is where a piece goes, and `look` is what it changes about you, in the words of the rig
// (art/parts.js). A scarf goes where the hats go, so an outfit is always three pieces.

export const SLOTS = ['hat', 'top', 'shoes'];

export const CLOTHES = [
  { id: 'cosy-coat', name: 'Cosy coat', season: 'winter', slot: 'top', price: 18, look: { top: 'puffer', topColour: 'red', trimColour: 'cream' } },
  { id: 'bobble-hat', name: 'Bobble hat', season: 'winter', slot: 'hat', price: 7, look: { hat: 'bobble' } },
  { id: 'snow-boots', name: 'Snow boots', season: 'winter', slot: 'shoes', price: 15, look: { shoes: 'snow', shoeColour: 'navy' } },
  { id: 'raincoat', name: 'Raincoat', season: 'spring', slot: 'top', price: 14, look: { top: 'raincoat', topColour: 'mustard', trimColour: 'white' } },
  { id: 'rain-hat', name: 'Rain hat', season: 'spring', slot: 'hat', price: 6, look: { hat: 'rain' } },
  { id: 'wellies', name: 'Wellies', season: 'spring', slot: 'shoes', price: 10, look: { shoes: 'welly', shoeColour: 'red' } },
  { id: 'summer-top', name: 'Summer top', season: 'summer', slot: 'top', price: 8, look: { top: 'summer', topColour: 'sky', trimColour: 'white' } },
  { id: 'sun-hat', name: 'Sun hat', season: 'summer', slot: 'hat', price: 6, look: { hat: 'sun' } },
  { id: 'sandals', name: 'Sandals', season: 'summer', slot: 'shoes', price: 7, look: { shoes: 'sandal', shoeColour: 'tan' } },
  { id: 'woolly-jumper', name: 'Woolly jumper', season: 'autumn', slot: 'top', price: 12, look: { top: 'jumper', topColour: 'rust', trimColour: 'cream' } },
  { id: 'scarf', name: 'Scarf', season: 'autumn', slot: 'hat', price: 5, look: { scarfColour: 'mustard' } },
  { id: 'brown-boots', name: 'Brown boots', season: 'autumn', slot: 'shoes', price: 13, look: { shoes: 'boot', shoeColour: 'brown' } },
];
