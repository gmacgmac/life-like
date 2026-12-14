---
task_name: Meals, Snacks and a Kitchen You Can Search
created: 2026-12-14
completed: 2026-12-14
status: completed
categories: [game-engine, game-content, game-ui]
type: implementation
model: strong
persona:
skills: []
tracker:
---

# Task: Meals, Snacks and a Kitchen You Can Search

## Problem Statement

The cooker knows three dinners and nothing else, so bakery food (a jam doughnut) cannot be eaten
at all. The designer wants breakfasts, lunches and dinners, snacks, and a kitchen you search.

## Agreed with the designer

- At the cooker you type to search ("jam doughnut", "cheese sandwich"): it lets you eat a snack
  you have, or tells you whether you can make a meal.
- A snack fills a quarter of your tummy; a meal fills half.
- Ten breakfasts, ten lunches, ten dinners (the menu in the design doc, D115).
- Snacks: doughnuts, croissants, cupcakes, sausage rolls, apples, bananas, birthday cake slices.
- You wake up a quarter full.
- Fifteen new foods in Waitrose at agreed prices: cereal £1.80, porridge oats £1.20, eggs £1.80,
  yoghurt 96p, jam £1.50, flour 90p, ham £1.80, tuna £1.20, potatoes £1.50, peas £1.20,
  fish fingers £2.40, sausages £2.40, pizza £3.00, chicken £4.20, rice £1.20.

## Design (defaults, to check with the designer)

- A meal uses one of each thing in it, cupboard first, as cooking does now.
- A birthday cake gives six slices.
- Any meal at any time; they are sorted by breakfast, lunch and dinner. Eating is at the cooker.
- The tummy never goes over full.
- New Waitrose aisles: Breakfast (cereal, oats, jam), Meat (ham, sausages, chicken), Frozen
  (peas, fish fingers, pizza); eggs and yoghurt in Dairy, flour and rice with the pasta, tuna in
  Tins, potatoes with the fruit ("Fruit & veg").
- The going-to-bed picture and morning light are the next task, not this one.

## Steps

1. Foods (`game/data/products.js`), aisles (`game/data/shops.js`, `game/src/art/shop.js`), two
   new shapes (`eggbox`, `pizza` in `game/src/art/product.js`).
2. Menu (`game/data/recipes.js` `RECIPES` with `meal`, `SNACKS`).
3. Rules (`game/src/engine/home.js`: `cook`, `eatSnack`, `kitchenChoices`, `newDay`), tests in
   `game/tests/home.test.mjs`.
4. The kitchen screen (`game/src/ui/home.js` `cookPanel`, `game/src/engine/scenes/home.js`).
5. Cake slices saved (`game/src/engine/save.js`).

## Done when

A jam doughnut can be eaten for a quarter; all thirty meals can be made from food the shops sell
and fill half; searching finds meals and snacks; waking leaves you a quarter full; tests pass;
played in a test tab.
