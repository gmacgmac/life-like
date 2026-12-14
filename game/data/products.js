// Product families, not individual products.
//
// A family expands into every variant x size x pack combination (see catalogue.js). That is
// what makes the shelves genuinely confusing per design decision D2: the decoys are the real
// siblings of the right answer, not hand-written near-misses. Families deliberately share
// variant names (Vanilla, Lavender, Coconut appear in three families) so a careless shopper
// grabs bubble bath instead of a bath bomb.

export const FAMILIES = [
  {
    id: 'bathbomb', noun: 'bath bomb', aisle: 'pamper', basePrice: 2.4, shape: 'ball',
    variants: [
      { name: 'Vanilla', colour: '#EFE0BC' }, { name: 'Lavender', colour: '#B9A6D9' },
      { name: 'Rose', colour: '#E79BB4' }, { name: 'Coconut', colour: '#F2EDE2' },
      { name: 'Cherry', colour: '#C8445A' },
    ],
    sizes: [{ label: '100g', mult: 1 }],
    packs: [1],
  },
  {
    id: 'bubblebath', noun: 'bubble bath', aisle: 'pamper', basePrice: 3.1, shape: 'bottle',
    variants: [
      { name: 'Vanilla', colour: '#E8D5A8' }, { name: 'Lavender', colour: '#A892CC' },
      { name: 'Coconut', colour: '#EFE8D8' },
    ],
    sizes: [{ label: '500ml', mult: 1 }],
    packs: [1],
  },
  {
    id: 'nailpolish', noun: 'nail polish', aisle: 'makeup', basePrice: 3.5, shape: 'vial',
    variants: [
      { name: 'Ruby Red', colour: '#B5192F' }, { name: 'Candy Pink', colour: '#E278A6' },
      { name: 'Midnight Blue', colour: '#1F2F5E' }, { name: 'Clear Gloss', colour: '#DCE6EC' },
      { name: 'Mint', colour: '#8FD4B4' },
    ],
    sizes: [{ label: '10ml', mult: 1 }],
    packs: [1],
  },
  {
    id: 'pampersocks', noun: 'pamper socks', aisle: 'pamper', basePrice: 4.0, shape: 'socks',
    variants: [
      { name: 'Aloe', colour: '#A8D49A' }, { name: 'Lavender', colour: '#B9A6D9' },
      { name: 'Peppermint', colour: '#8FD4C4' },
    ],
    sizes: [{ label: 'one size', mult: 1 }],
    packs: [1],
  },
  {
    id: 'footspa', noun: 'foot spa', aisle: 'pamper', basePrice: 24.0, shape: 'footspa',
    variants: [{ name: '', colour: '#6FA8D4' }],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'lipbalm', noun: 'lip balm', aisle: 'beauty', basePrice: 1.8, shape: 'tube',
    variants: [
      { name: 'Strawberry', colour: '#D4556B' }, { name: 'Honey', colour: '#E0A94A' },
      { name: 'Cocoa', colour: '#7A5236' }, { name: 'Original', colour: '#E8E2D4' },
    ],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'facemask', noun: 'face mask', aisle: 'beauty', basePrice: 1.5, shape: 'sachet',
    variants: [
      { name: 'Charcoal', colour: '#3E4247' }, { name: 'Cucumber', colour: '#A8C97A' },
      { name: 'Rose Clay', colour: '#D4909A' },
    ],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'shampoo', noun: 'shampoo', aisle: 'hair', basePrice: 3.2, shape: 'bottle',
    variants: [
      { name: 'Coconut', colour: '#F0E8D6' }, { name: 'Argan', colour: '#C8974A' },
      { name: 'Tea Tree', colour: '#6FA87A' },
    ],
    sizes: [{ label: '250ml', mult: 1 }],
    packs: [1],
  },
  {
    id: 'handcream', noun: 'hand cream', aisle: 'beauty', basePrice: 2.6, shape: 'tube',
    variants: [
      { name: 'Rose', colour: '#E09BAE' }, { name: 'Shea', colour: '#E6D2A8' },
      { name: 'Unscented', colour: '#E4E8EA' },
    ],
    sizes: [{ label: '50ml', mult: 1 }],
    packs: [1],
  },
  {
    id: 'toothpaste', noun: 'toothpaste', aisle: 'pharmacy', basePrice: 2.2, shape: 'carton',
    variants: [
      { name: 'Fresh Mint', colour: '#6FC4D4' }, { name: 'Whitening', colour: '#EFF2F4' },
      { name: 'Sensitive', colour: '#9AB8D4' },
    ],
    sizes: [{ label: '75ml', mult: 1 }],
    packs: [1],
  },
  {
    id: 'vitaminc', noun: 'vitamin C', aisle: 'pharmacy', basePrice: 3.0, shape: 'tub',
    variants: [{ name: '', colour: '#E8A33A' }],
    sizes: [{ label: '30 tablets', mult: 1 }],
    packs: [1],
  },
  {
    id: 'multivitamin', noun: 'multivitamin', aisle: 'pharmacy', basePrice: 4.5, shape: 'tub',
    variants: [
      { name: 'Kids', colour: '#E07AA8' }, { name: 'Adult', colour: '#4A8CC4' },
      { name: '50+', colour: '#8A8F96' },
    ],
    sizes: [{ label: '30 tablets', mult: 1 }],
    packs: [1],
  },
  {
    id: 'plasters', noun: 'plasters', aisle: 'pharmacy', basePrice: 1.9, shape: 'plasterbox',
    variants: [
      { name: 'Fabric', colour: '#D8B48A' }, { name: 'Waterproof', colour: '#7AB4D4' },
      { name: 'Kids', colour: '#E8C44A' },
    ],
    sizes: [{ label: '20 pack', mult: 1 }],
    packs: [1],
  },
  {
    id: 'cottonpads', noun: 'cotton pads', aisle: 'beauty', basePrice: 1.4, shape: 'pouch',
    variants: [{ name: '', colour: '#F2F0EA' }],
    sizes: [{ label: '80 pack', mult: 1 }],
    packs: [1],
  },
  {
    id: 'lipstick', noun: 'lipstick', aisle: 'makeup', basePrice: 6.5, shape: 'lipstick',
    variants: [
      { name: 'Scarlet', colour: '#C01F38' }, { name: 'Berry', colour: '#8C2A52' },
      { name: 'Nude', colour: '#C98F76' }, { name: 'Coral', colour: '#E0724F' },
    ],
    sizes: [{ label: '', mult: 1 }], packs: [1],
  },
  {
    id: 'mascara', noun: 'mascara', aisle: 'makeup', basePrice: 7.0, shape: 'vial',
    variants: [{ name: 'Black', colour: '#1E1C20' }, { name: 'Brown', colour: '#4A3222' }],
    sizes: [{ label: '', mult: 1 }], packs: [1],
  },
  {
    id: 'foundation', noun: 'foundation', aisle: 'makeup', basePrice: 8.0, shape: 'bottle',
    variants: [
      { name: 'Porcelain', colour: '#F0D8C4' }, { name: 'Sand', colour: '#D9B38C' },
      { name: 'Almond', colour: '#B58157' }, { name: 'Espresso', colour: '#6E4428' },
    ],
    sizes: [{ label: '30ml', mult: 1 }], packs: [1],
  },
  {
    id: 'conditioner', noun: 'conditioner', aisle: 'hair', basePrice: 3.4, shape: 'bottle',
    variants: [
      { name: 'Coconut', colour: '#EFE4CE' }, { name: 'Argan', colour: '#C8974A' },
      { name: 'Tea Tree', colour: '#6FA87A' },
    ],
    sizes: [{ label: '250ml', mult: 1 }], packs: [1],
  },
  {
    id: 'hairbrush', noun: 'hairbrush', aisle: 'hair', basePrice: 4.2, shape: 'brush',
    variants: [
      { name: 'Paddle', colour: '#6E4A33' }, { name: 'Round', colour: '#3E4247' },
      { name: 'Detangling', colour: '#D4537E' },
    ],
    sizes: [{ label: '', mult: 1 }], packs: [1],
  },
  {
    id: 'babywipes', noun: 'baby wipes', aisle: 'babycare', basePrice: 2.3, shape: 'pouch',
    variants: [
      { name: 'Sensitive', colour: '#A8D4E8' }, { name: 'Fragranced', colour: '#E8B4CC' },
      { name: 'Water', colour: '#CFE8EF' },
    ],
    sizes: [{ label: '60 pack', mult: 1 }], packs: [1],
  },
  {
    id: 'babylotion', noun: 'baby lotion', aisle: 'babycare', basePrice: 3.6, shape: 'bottle',
    variants: [{ name: 'Gentle', colour: '#F2E4D2' }, { name: 'Night', colour: '#B8C4E0' }],
    sizes: [{ label: '200ml', mult: 1 }], packs: [1],
  },
  {
    id: 'nappies', noun: 'nappies', aisle: 'babycare', basePrice: 6.0, shape: 'bale',
    variants: [
      { name: 'Size 3', colour: '#7FC4E0' }, { name: 'Size 4', colour: '#8CD4A8' },
      { name: 'Size 5', colour: '#E8C46A' },
    ],
    sizes: [{ label: '24 pack', mult: 1 }], packs: [1],
  },
  {
    id: 'painkillers', noun: 'painkillers', aisle: 'pharmacy', basePrice: 2.1, shape: 'plasterbox',
    variants: [
      { name: 'Paracetamol', colour: '#D4E4EF' }, { name: 'Ibuprofen', colour: '#EFD4D4' },
      { name: 'Soluble', colour: '#E4EFD4' },
    ],
    sizes: [{ label: '16 tablets', mult: 1 }], packs: [1],
  },
  {
    id: 'coughsyrup', noun: 'cough syrup', aisle: 'pharmacy', basePrice: 4.4, shape: 'bottle',
    variants: [
      { name: 'Honey', colour: '#D49A3A' }, { name: 'Blackcurrant', colour: '#6E2A5E' },
      { name: 'Non-drowsy', colour: '#4A8CC4' },
    ],
    sizes: [{ label: '100ml', mult: 1 }], packs: [1],
  },
  {
    id: 'eyeshadow', noun: 'eyeshadow palette', aisle: 'makeup', basePrice: 9.0, shape: 'box',
    variants: [
      { name: 'Smoke', colour: '#5E5A62' }, { name: 'Sunset', colour: '#D4733A' },
      { name: 'Rose Gold', colour: '#D49A8C' }, { name: 'Forest', colour: '#4A7A52' },
    ],
    sizes: [{ label: '', mult: 1 }], packs: [1],
  },
  {
    id: 'makeupbrush', noun: 'makeup brush', aisle: 'makeup', basePrice: 5.0, shape: 'brush',
    variants: [
      { name: 'Blusher', colour: '#D4749A' }, { name: 'Blending', colour: '#8C7A6B' },
      { name: 'Powder', colour: '#C8B49A' },
    ],
    sizes: [{ label: '', mult: 1 }], packs: [1],
  },
  {
    id: 'concealer', noun: 'concealer', aisle: 'makeup', basePrice: 6.0, shape: 'vial',
    variants: [
      { name: 'Light', colour: '#F0D8C4' }, { name: 'Medium', colour: '#D9B38C' },
      { name: 'Deep', colour: '#8C5A3C' },
    ],
    sizes: [{ label: '', mult: 1 }], packs: [1],
  },
  {
    id: 'hairband', noun: 'hair bands', aisle: 'hair', basePrice: 2.0, shape: 'pouch',
    variants: [
      { name: 'Black', colour: '#2B2B2E' }, { name: 'Bright', colour: '#E0724F' },
      { name: 'Pastel', colour: '#CFC0E8' },
    ],
    sizes: [{ label: '', mult: 1 }], packs: [1],
  },
  {
    id: 'headband', noun: 'headband', aisle: 'hair', basePrice: 3.5, shape: 'band',
    variants: [
      { name: 'Velvet', colour: '#6E2435' }, { name: 'Knotted', colour: '#D4A3B4' },
      { name: 'Sports', colour: '#3E6FA8' },
    ],
    sizes: [{ label: '', mult: 1 }], packs: [1],
  },
  {
    id: 'water', noun: 'water', aisle: 'drinks', basePrice: 1.1, shape: 'bottle',
    variants: [{ name: 'Still', colour: '#CFE8F2' }, { name: 'Sparkling', colour: '#A8D4E8' }],
    sizes: [{ label: '500ml', mult: 1 }], packs: [1],
  },
  {
    id: 'juice', noun: 'juice', aisle: 'drinks', basePrice: 1.8, shape: 'carton',
    variants: [
      { name: 'Orange', colour: '#E8963A' }, { name: 'Apple', colour: '#C8D46A' },
      { name: 'Berry', colour: '#A8395E' },
    ],
    sizes: [{ label: '', mult: 1 }], packs: [1],
  },
  {
    id: 'smoothie', noun: 'smoothie', aisle: 'drinks', basePrice: 2.6, shape: 'bottle',
    variants: [
      { name: 'Mango', colour: '#E8B03A' }, { name: 'Strawberry', colour: '#D4435E' },
      { name: 'Green', colour: '#7AB45E' },
    ],
    sizes: [{ label: '', mult: 1 }], packs: [1],
  },
  {
    id: 'minitree', noun: 'mini Christmas tree', aisle: 'christmas', basePrice: 8.0,
    shape: 'minitree', season: 'christmas',
    variants: [
      { name: 'Green', colour: '#2F6B46' }, { name: 'Snowy', colour: '#BFD8CC' },
      { name: 'Silver', colour: '#B4BCC4' },
    ],
    sizes: [{ label: '', mult: 1 }], packs: [1],
  },
  {
    id: 'decorations', noun: 'decorations', aisle: 'christmas', basePrice: 4.5,
    shape: 'baubles', season: 'christmas',
    variants: [
      { name: 'Baubles', colour: '#B5192F' }, { name: 'Tinsel', colour: '#D4A32A' },
      { name: 'Fairy lights', colour: '#E8D96A' },
    ],
    sizes: [{ label: '', mult: 1 }], packs: [1],
  },
  // Seasonal lines. A family with a `season` is only stocked when the shop is running that
  // season, which is how a Christmas update adds products without touching the shop code.
  {
    id: 'xmascandle', noun: 'scented candle', aisle: 'christmas', basePrice: 5.5,
    shape: 'candle', season: 'christmas',
    variants: [
      { name: 'Cinnamon', colour: '#B5552F' }, { name: 'Pine', colour: '#2F6B46' },
      { name: 'Gingerbread', colour: '#C08A4A' }, { name: 'Orange Spice', colour: '#D4772A' },
    ],
    sizes: [{ label: 'small', mult: 1 }],
    packs: [1],
  },
  {
    id: 'giftset', noun: 'gift set', aisle: 'christmas', basePrice: 7.0,
    shape: 'giftbox', season: 'christmas',
    variants: [
      { name: 'Rose', colour: '#C0395E' }, { name: 'Coconut', colour: '#2F6B46' },
      { name: 'Vanilla', colour: '#C8A23A' },
    ],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'advent', noun: 'advent calendar', aisle: 'christmas', basePrice: 9.0,
    shape: 'calendar', season: 'christmas',
    variants: [{ name: 'Beauty', colour: '#B5192F' }, { name: 'Pamper', colour: '#2F6B46' }],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  // Food, sold in Waitrose (D88). Families named by what they are, so a recipe can ask for
  // "any pasta" by family while the shopping list still wants the exact one.
  {
    id: 'pasta', noun: 'pasta', aisle: 'pasta', basePrice: 0.9, shape: 'pastabag',
    variants: [
      { name: 'Spaghetti', colour: '#E8C46A' }, { name: 'Penne', colour: '#E0B85A' },
      { name: 'Fusilli', colour: '#EFCF7A' },
    ],
    sizes: [{ label: '500g', mult: 1 }],
    packs: [1],
  },
  {
    id: 'pastasauce', noun: 'pasta sauce', aisle: 'pasta', basePrice: 1.6, shape: 'jar',
    variants: [
      { name: 'Tomato', colour: '#C0392B' }, { name: 'Tomato & Basil', colour: '#A8322A' },
      { name: 'Bolognese', colour: '#8C3A24' },
    ],
    sizes: [{ label: '350g', mult: 1 }],
    packs: [1],
  },
  {
    id: 'bread', noun: 'bread', aisle: 'bakery', basePrice: 1.2, shape: 'loaf',
    variants: [
      { name: 'White', colour: '#E8C48A' }, { name: 'Brown', colour: '#A8743E' },
      { name: 'Seeded', colour: '#B88A50' },
    ],
    sizes: [{ label: '400g', mult: 1 }],
    packs: [1],
  },
  // Food for breakfasts, lunches and dinners (D115). Waitrose adds a fifth to these prices.
  {
    id: 'cereal', noun: 'cereal', aisle: 'breakfast', basePrice: 1.5, shape: 'box',
    variants: [{ name: 'Corn flakes', colour: '#F2C94C' }, { name: 'Chocolate hoops', colour: '#6B3F22' }, { name: 'Fruit & fibre', colour: '#C0703A' }],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'oats', noun: 'porridge oats', aisle: 'breakfast', basePrice: 1.0, shape: 'box',
    variants: [{ name: 'Plain', colour: '#E8D8B0' }, { name: 'Golden syrup', colour: '#E0A830' }],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'jam', noun: 'jam', aisle: 'breakfast', basePrice: 1.25, shape: 'jar',
    variants: [{ name: 'Strawberry', colour: '#C0302A' }, { name: 'Raspberry', colour: '#A82050' }, { name: 'Apricot', colour: '#E8902A' }],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'eggs', noun: 'eggs', aisle: 'dairy', basePrice: 1.5, shape: 'eggbox',
    variants: [{ name: 'Free range', colour: '#C8A070' }, { name: 'Large', colour: '#E8D4B0' }],
    sizes: [{ label: 'x6', mult: 1 }],
    packs: [1],
  },
  {
    id: 'yoghurt', noun: 'yoghurt', aisle: 'dairy', basePrice: 0.8, shape: 'tub',
    variants: [{ name: 'Strawberry', colour: '#F4A0B0' }, { name: 'Vanilla', colour: '#F6E8C8' }, { name: 'Plain', colour: '#F4F4F0' }],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'flour', noun: 'flour', aisle: 'pasta', basePrice: 0.75, shape: 'pouch',
    variants: [{ name: 'Plain', colour: '#F4F0E4' }, { name: 'Self-raising', colour: '#E0D4B8' }],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'rice', noun: 'rice', aisle: 'pasta', basePrice: 1.0, shape: 'pastabag',
    variants: [{ name: 'Long grain', colour: '#E8E0C8' }, { name: 'Basmati', colour: '#D8C8A0' }],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'tuna', noun: 'tuna', aisle: 'tins', basePrice: 1.0, shape: 'tin',
    variants: [{ name: 'Chunky', colour: '#5A8CB8' }, { name: 'Flaked', colour: '#3E6E9A' }],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'potatoes', noun: 'potatoes', aisle: 'fruit', basePrice: 1.25, shape: 'pouch',
    variants: [{ name: 'White', colour: '#D8C890' }, { name: 'Red', colour: '#B85A4A' }],
    sizes: [{ label: '2kg', mult: 1 }],
    packs: [1],
  },
  {
    id: 'ham', noun: 'ham', aisle: 'meat', basePrice: 1.5, shape: 'pouch',
    variants: [{ name: 'Honey roast', colour: '#E8A0A0' }, { name: 'Smoked', colour: '#C87878' }],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'sausages', noun: 'sausages', aisle: 'meat', basePrice: 2.0, shape: 'pouch',
    variants: [{ name: 'Pork', colour: '#D88A7A' }, { name: 'Veggie', colour: '#B8A070' }, { name: 'Cumberland', colour: '#B8705A' }],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'chicken', noun: 'chicken', aisle: 'meat', basePrice: 3.5, shape: 'pouch',
    variants: [{ name: 'Free range', colour: '#F0C8A0' }, { name: 'Corn fed', colour: '#E8C070' }],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'peas', noun: 'peas', aisle: 'frozen', basePrice: 1.0, shape: 'pouch',
    variants: [{ name: 'Garden', colour: '#5AA040' }, { name: 'Sweet', colour: '#7AB850' }],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'fishfingers', noun: 'fish fingers', aisle: 'frozen', basePrice: 2.0, shape: 'box',
    variants: [{ name: 'Cod', colour: '#E8A040' }, { name: 'Haddock', colour: '#C88030' }],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'pizza', noun: 'pizza', aisle: 'frozen', basePrice: 2.5, shape: 'pizza',
    variants: [{ name: 'Cheese & tomato', colour: '#E8A040' }, { name: 'Pepperoni', colour: '#C04030' }, { name: 'Veggie', colour: '#78A848' }],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  // The bakery (D113). Flavours are the lookalikes: a jam doughnut next to a sugar one.
  {
    id: 'rolls', noun: 'rolls', aisle: 'bakery', basePrice: 1.0, shape: 'roll',
    variants: [
      { name: 'White', colour: '#E8C48A' }, { name: 'Brown', colour: '#A8743E' },
      { name: 'Seeded', colour: '#B88A50' },
    ],
    sizes: [{ label: 'x4', mult: 1 }],
    packs: [1],
  },
  {
    id: 'croissant', noun: 'croissant', aisle: 'pastries', basePrice: 0.8, shape: 'croissant',
    variants: [
      { name: 'Butter', colour: '#E0A850' }, { name: 'Chocolate', colour: '#B07A40' },
      { name: 'Almond', colour: '#E8C070' },
    ],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'doughnut', noun: 'doughnut', aisle: 'pastries', basePrice: 0.9, shape: 'doughnut',
    variants: [
      { name: 'Jam', colour: '#D89A5A' }, { name: 'Sugar', colour: '#E8C090' },
      { name: 'Chocolate', colour: '#6B3F22' }, { name: 'Pink iced', colour: '#F2A0C0' },
    ],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'cupcake', noun: 'cupcake', aisle: 'cakes', basePrice: 1.5, shape: 'cupcake',
    variants: [
      { name: 'Vanilla', colour: '#F6E8C8' }, { name: 'Chocolate', colour: '#7A4A2A' },
      { name: 'Strawberry', colour: '#F4A0B0' },
    ],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'birthdaycake', noun: 'birthday cake', aisle: 'cakes', basePrice: 12.0, shape: 'cake',
    variants: [
      { name: 'Chocolate', colour: '#7A4A2A' }, { name: 'Vanilla', colour: '#F6E8C8' },
      { name: 'Rainbow', colour: '#8EC5F0' },
    ],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'sausageroll', noun: 'sausage roll', aisle: 'savoury', basePrice: 1.1, shape: 'sausageroll',
    variants: [{ name: 'Pork', colour: '#D8A060' }, { name: 'Veggie', colour: '#C8A870' }],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'pie', noun: 'pie', aisle: 'savoury', basePrice: 2.5, shape: 'pie',
    variants: [
      { name: 'Steak', colour: '#C88848' }, { name: 'Chicken & Mushroom', colour: '#D8A058' },
      { name: 'Cheese & Onion', colour: '#E0B060' },
    ],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'cheese', noun: 'cheese', aisle: 'dairy', basePrice: 2.5, shape: 'cheese',
    variants: [
      { name: 'Cheddar', colour: '#F2C94C' }, { name: 'Red Leicester', colour: '#E0802A' },
      { name: 'Mozzarella', colour: '#F4F0E4' },
    ],
    sizes: [{ label: '200g', mult: 1 }],
    packs: [1],
  },
  {
    id: 'milk', noun: 'milk', aisle: 'dairy', basePrice: 1.0, shape: 'carton',
    variants: [
      { name: 'Whole', colour: '#3A72B8' }, { name: 'Semi-skimmed', colour: '#2E8B57' },
      { name: 'Skimmed', colour: '#C0392B' },
    ],
    sizes: [{ label: '1 pint', mult: 1 }],
    packs: [1],
  },
  {
    id: 'beans', noun: 'baked beans', aisle: 'tins', basePrice: 0.8, shape: 'tin',
    variants: [{ name: 'Original', colour: '#2F7FC0' }, { name: 'Reduced Sugar', colour: '#4AA0D8' }],
    sizes: [{ label: '415g', mult: 1 }],
    packs: [1],
  },
  {
    id: 'soup', noun: 'soup', aisle: 'tins', basePrice: 1.1, shape: 'tin',
    variants: [
      { name: 'Tomato', colour: '#C0392B' }, { name: 'Chicken', colour: '#E8D8A8' },
      { name: 'Vegetable', colour: '#5A8F29' },
    ],
    sizes: [{ label: '400g', mult: 1 }],
    packs: [1],
  },
  {
    id: 'apples', noun: 'apples', aisle: 'fruit', basePrice: 1.5, shape: 'fruit',
    variants: [{ name: 'Red', colour: '#C0392B' }, { name: 'Green', colour: '#7FB03A' }],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
  {
    id: 'bananas', noun: 'bananas', aisle: 'fruit', basePrice: 1.2, shape: 'fruit',
    variants: [{ name: '', colour: '#F2D04A' }],
    sizes: [{ label: '', mult: 1 }],
    packs: [1],
  },
];
