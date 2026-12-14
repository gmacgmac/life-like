// Meals you can make at home (D115). An ingredient is a product family, so any pasta makes
// spaghetti: the exact-match puzzle is for shopping lists, not for cooking (D92). Any meal can
// be had at any time; `meal` only sorts them.

const m = (meal) => (id, name, needs) => ({ id, name, meal, needs });
const breakfast = m('breakfast');
const lunch = m('lunch');
const dinner = m('dinner');

export const RECIPES = [
  breakfast('cereal', 'Cereal', ['cereal', 'milk']),
  breakfast('toast', 'Toast', ['bread']),
  breakfast('porridge', 'Porridge', ['oats', 'milk']),
  breakfast('eggstoast', 'Eggs on toast', ['eggs', 'bread']),
  breakfast('scrambled', 'Scrambled eggs', ['eggs', 'milk']),
  breakfast('bananatoast', 'Banana on toast', ['bananas', 'bread']),
  breakfast('yoghurtapple', 'Yoghurt and apple', ['yoghurt', 'apples']),
  breakfast('croissantjuice', 'Croissant and juice', ['croissant', 'juice']),
  breakfast('jamtoast', 'Jam on toast', ['jam', 'bread']),
  breakfast('pancakes', 'Pancakes', ['eggs', 'milk', 'flour']),

  lunch('sandwich', 'Cheese sandwich', ['bread', 'cheese']),
  lunch('souproll', 'Soup and a roll', ['soup', 'rolls']),
  lunch('hamsandwich', 'Ham sandwich', ['bread', 'ham']),
  lunch('tunasandwich', 'Tuna sandwich', ['bread', 'tuna']),
  lunch('eggsandwich', 'Egg sandwich', ['bread', 'eggs']),
  lunch('hamcheeseroll', 'Ham and cheese roll', ['rolls', 'ham', 'cheese']),
  lunch('toastiesoup', 'Cheese toastie and soup', ['bread', 'cheese', 'soup']),
  lunch('tunapasta', 'Tuna pasta', ['pasta', 'tuna']),
  lunch('jacketpotato', 'Jacket potato and beans', ['potatoes', 'beans']),
  lunch('sausagerollapple', 'Sausage roll and an apple', ['sausageroll', 'apples']),

  dinner('spaghetti', 'Spaghetti', ['pasta', 'pastasauce']),
  dinner('beanstoast', 'Beans on toast', ['bread', 'beans']),
  dinner('piebeans', 'Pie and beans', ['pie', 'beans']),
  dinner('fishfingers', 'Fish fingers, chips and peas', ['fishfingers', 'potatoes', 'peas']),
  dinner('sausagemash', 'Sausages and mash', ['sausages', 'potatoes']),
  dinner('pizza', 'Pizza', ['pizza']),
  dinner('chickenrice', 'Chicken and rice', ['chicken', 'rice']),
  dinner('macaroni', 'Macaroni cheese', ['pasta', 'cheese', 'milk']),
  dinner('roastchicken', 'Roast chicken dinner', ['chicken', 'potatoes', 'peas']),
  dinner('friedrice', 'Egg fried rice', ['rice', 'eggs', 'peas']),
];

// Things you eat on their own. A birthday cake is cut into slices.
export const SNACKS = [
  { familyId: 'doughnut' }, { familyId: 'croissant' }, { familyId: 'cupcake' },
  { familyId: 'sausageroll' }, { familyId: 'apples' }, { familyId: 'bananas' },
  { familyId: 'birthdaycake', slices: 6 },
];
