// Shops carry their own difficulty (design decision D6) — there are no levels. Every number
// here is a difficulty axis from the design doc's shop difficulty model.

export const SHOPS = [
  {
    id: 'superdrug-easy',
    name: 'Superdrug',
    sign: 'superdrug',
    difficulty: 'easy',
    priceMultiplier: 1.0,   // posh/easy shops charge more; this one is the gentle starter
    slotWidth: 78,          // wider slots fit a readable label and are easier to stop at
    slotsPerBay: 6,
    shelfLevels: 3,
    labelScale: 1.15,       // bigger labels are easier to read
    shopperCount: 6,        // crowding, split across both sides of the aisle
    decoyChance: 0.5,       // share of filler slots that are siblings of a wanted item
    listSize: 5,
    specialCount: 8,       // lines on special, kept refilled by staff
    maxPerCustomer: 2,     // the till will not sell you more of one thing than this
    staffCount: 1,         // who refills the specials
    season: 'christmas',   // stocks seasonal families and dresses the shop
    // Makeup at the front, pharmacy at the back, the way a chemist is laid out.
    aisles: ['makeup', 'beauty', 'hair', 'pamper', 'christmas', 'drinks', 'babycare', 'pharmacy'],
  },
  {
    // The corner shop: everything cheaper, but tiny, packed, and full of lookalikes. The
    // design's easy-but-dear against hard-but-cheap trade-off (D7).
    id: 'corner-shop',
    name: 'Corner shop',
    sign: 'corner',
    difficulty: 'hard',
    priceMultiplier: 0.75,
    slotWidth: 70,
    slotsPerBay: 6,
    shelfLevels: 3,
    labelScale: 1.0,
    shopperCount: 5,
    decoyChance: 0.75,
    listSize: 4,
    specialCount: 3,
    maxPerCustomer: 2,
    staffCount: 1,
    season: 'christmas',
    aisles: ['drinks', 'beauty', 'pharmacy'],
  },
  {
    // Waitrose: posh and easy, three times the size of Superdrug, and the place that sells
    // food (D79, D88). Food aisles come round more than once so it is never far to bread.
    id: 'waitrose',
    name: 'Waitrose',
    sign: 'waitrose',
    difficulty: 'easy',
    priceMultiplier: 1.2,
    slotWidth: 78,
    slotsPerBay: 6,
    shelfLevels: 3,
    labelScale: 1.15,
    shopperCount: 14,
    decoyChance: 0.4,
    listSize: 6,
    specialCount: 18,
    maxPerCustomer: 2,
    staffCount: 3,
    season: 'christmas',
    listFrom: ['fruit', 'bakery', 'dairy', 'pasta', 'tins', 'drinks', 'breakfast', 'meat', 'frozen'],
    aisles: [
      'fruit', 'bakery', 'breakfast', 'dairy', 'meat', 'pasta', 'tins', 'frozen', 'drinks',
      'fruit', 'bakery', 'dairy', 'pasta', 'tins', 'christmas',
      'makeup', 'beauty', 'hair', 'pamper', 'babycare', 'pharmacy',
      'bakery', 'fruit', 'drinks',
    ],
  },
  {
    // The bakery (D113): small, like the corner shop, at the prices on the board. Each
    // thing comes in flavours, and those are the lookalikes.
    id: 'bakery',
    name: 'Bakery',
    sign: 'bakery',
    difficulty: 'easy',
    priceMultiplier: 1.0,
    slotWidth: 78,
    slotsPerBay: 6,
    shelfLevels: 3,
    labelScale: 1.15,
    shopperCount: 5,
    decoyChance: 0.5,
    listSize: 4,
    specialCount: 4,
    maxPerCustomer: 2,
    staffCount: 1,
    season: 'christmas',
    aisles: ['bakery', 'pastries', 'cakes', 'savoury'],
  },
  {
    // Sainsbury's (D158): as big as Waitrose and cheaper, but across town, so you pay for the bus
    // or walk. Its clothes corner is past the tills, in data/clothes.js.
    id: 'sainsburys',
    name: "Sainsbury's",
    sign: 'sainsburys',
    difficulty: 'easy',
    priceMultiplier: 1.0,
    slotWidth: 78,
    slotsPerBay: 6,
    shelfLevels: 3,
    labelScale: 1.15,
    shopperCount: 12,
    decoyChance: 0.45,
    listSize: 6,
    specialCount: 16,
    maxPerCustomer: 2,
    staffCount: 3,
    season: 'christmas',
    clothes: true,
    listFrom: ['fruit', 'bakery', 'dairy', 'pasta', 'tins', 'drinks', 'breakfast', 'meat', 'frozen'],
    aisles: [
      'bakery', 'fruit', 'dairy', 'breakfast', 'pasta', 'tins', 'meat', 'frozen', 'drinks',
      'cakes', 'fruit', 'bakery', 'dairy', 'christmas',
      'hair', 'beauty', 'babycare', 'pharmacy', 'drinks', 'fruit',
    ],
  },
];

export const getShop = (id) => SHOPS.find((s) => s.id === id) ?? SHOPS[0];
