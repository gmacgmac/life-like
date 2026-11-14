// The storyboard: one entry per shot. Layers are stacked bottom to top.
// Every element SVG shares the same 1080x1920 (9:16) canvas, so layers line up automatically.
//
// Layer kinds:
//   { src: "elements/x.svg" }                  one drawing
//   { frames: [a, b, c], frame: (t, tick) => i } swaps drawings (flip book frames)
//   { rain: true }                              falling rain, drawn by flipbook.js
//   { tint: "#color" }                          a colour wash over everything below it
//
// anim: properties over the shot's time t (0 = start, 1 = end). Each is a number (constant),
// [from, to], or [[t, value], ...] keyframes. Props: x, y (canvas units), rotate, scale,
// opacity, amount (rain). origin: [x, y] point that rotate/scale pivot around.
//
// duration: seconds the shot runs (animated shots). No duration = a still.
// status: "drawn" = approved, "draft" = new, awaiting feedback, "planned" = not drawn yet.

const GLOOM = { name: "gloom", tint: "#3c4a60", anim: { opacity: 0.3 } };
const flap = (t, tick) => 1 + (Math.floor(tick / 2) % 2); // wings up/down every 2 frames

window.STORYBOARD = [
  {
    id: 1,
    status: "drawn",
    title: "Girl, tree, bird",
    note: "She stands in the field, looking up at a little bird in the tree.",
    layers: [
      { name: "sky", src: "elements/sky.svg" },
      { name: "sun", src: "elements/sun.svg" },
      { name: "clouds", src: "elements/clouds.svg" },
      { name: "hills", src: "elements/hills.svg" },
      { name: "tree", src: "elements/tree.svg" },
      { name: "bird", src: "elements/bird.svg" },
      { name: "girl", src: "elements/girl.svg" }
    ]
  },
  {
    id: 2,
    status: "draft",
    title: "Clouds roll in",
    note: "Storm clouds roll down over the sky, it goes grey and the sun is swallowed up.",
    duration: 3.5,
    layers: [
      { name: "sky", src: "elements/sky.svg" },
      { name: "sky-grey", src: "elements/sky-grey.svg", anim: { opacity: [0, 1] } },
      { name: "sun", src: "elements/sun.svg", anim: { opacity: [[0, 1], [0.75, 1], [1, 0]] } },
      { name: "clouds", src: "elements/clouds.svg", anim: { x: [0, -260], opacity: [[0, 1], [0.7, 0]] } },
      { name: "storm-clouds", src: "elements/storm-clouds.svg", anim: { y: [-640, 0] } },
      { name: "hills", src: "elements/hills.svg" },
      { name: "tree", src: "elements/tree.svg" },
      { name: "bird", src: "elements/bird.svg" },
      { name: "girl", src: "elements/girl.svg" },
      { ...GLOOM, anim: { opacity: [0, 0.3] } }
    ]
  },
  {
    id: 3,
    status: "draft",
    title: "The bird flies away",
    note: "The bird hops off the branch and flaps away over the treetop. She watches it go.",
    duration: 2.5,
    layers: [
      { name: "sky-grey", src: "elements/sky-grey.svg" },
      { name: "storm-clouds", src: "elements/storm-clouds.svg" },
      { name: "hills", src: "elements/hills.svg" },
      { name: "tree", src: "elements/tree.svg" },
      {
        name: "bird",
        frames: ["elements/bird.svg", "elements/bird-fly-up.svg", "elements/bird-fly-down.svg"],
        frame: (t, tick) => (t < 0.2 ? 0 : flap(t, tick)),
        origin: [570, 855],
        anim: {
          x: [[0, 0], [0.2, 0], [1, 720]],
          y: [[0, 0], [0.12, -12], [0.2, 0], [1, -900]],
          scale: [[0.2, 1], [1, 0.75]]
        }
      },
      { name: "girl", src: "elements/girl.svg" },
      GLOOM
    ]
  },
  {
    id: 4,
    status: "draft",
    title: "Rain starts",
    note: "A few drops... then proper rain. She jumps and covers her head.",
    duration: 3.5,
    layers: [
      { name: "sky-grey", src: "elements/sky-grey.svg" },
      { name: "storm-clouds", src: "elements/storm-clouds.svg" },
      { name: "hills", src: "elements/hills.svg" },
      { name: "tree", src: "elements/tree.svg" },
      {
        name: "girl",
        frames: ["elements/girl.svg", "elements/girl-rain.svg"],
        frame: (t) => (t < 0.35 ? 0 : 1),
        anim: { y: [[0.33, 0], [0.38, -28], [0.44, 0]] }
      },
      GLOOM,
      { name: "rain", rain: true, anim: { amount: [[0, 0.03], [0.3, 0.06], [0.7, 1]] } }
    ]
  },
  {
    id: 5,
    status: "planned",
    title: "She calls out and runs home",
    note: "\"Mum! Dad!\" in a speech bubble, then she runs; the camera slides along the wide field until the house comes into view.",
    layers: []
  },
  {
    id: 6,
    status: "draft",
    title: "Mum and Dad come out",
    note: "They hear her call. Dad has the big yellow umbrella; Mum calls back toward the field.",
    layers: [
      { name: "field-rain", src: "elements/field-rain.svg" },
      { name: "house", src: "elements/house.svg" },
      { name: "umbrella", src: "elements/umbrella.svg" },
      { name: "mum", src: "elements/mum.svg" },
      { name: "dad", src: "elements/dad.svg" },
      { name: "rain", rain: true }
    ]
  },
  {
    id: 7,
    status: "planned",
    title: "Under the umbrella",
    note: "They run a little way onto the field, reach her, and pull her under the umbrella.",
    layers: []
  },
  {
    id: 8,
    status: "planned",
    title: "Taking her inside",
    note: "The three of them walk back and go in through the front door.",
    layers: []
  },
  {
    id: 9,
    status: "planned",
    title: "And then something happened…",
    note: "To be decided.",
    layers: []
  }
];
