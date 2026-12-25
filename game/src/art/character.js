// The person painter (D149): takes a character spec and a pose and paints somebody tall, slim and
// soft, whose face and walk show how they feel. This is the only place that knows the drawing
// order of a body.

import { SKIN, HAIR, CLOTH, SHOE } from './palette.js';
import { HEAD, TOP, LEG, SHOE_PART, HAIR_STYLE, EXTRA, BADGE, HAT, RANK_STAR, RANK_COLOUR } from './parts.js';
import { SHADOW, alpha, darker, dot, fade, lighter } from './paint.js';
import { drawFace } from './face.js';
import { jointsOf, poseAngles } from './pose.js';

const RIG_HEIGHT = 200;     // the local space every part is authored in
export const ARM_REACH = 112;       // shoulder to fingertips, in rig units: enough to
                                    // reach the top shelf when combined with the tiptoe lift
export const SHOULDER = [62, 76];   // inside the body, so a raised arm joins it

const paths = new Map();
const path = (d) => { if (!paths.has(d)) paths.set(d, new Path2D(d)); return paths.get(d); };
// A cloth or hair colour with the light on its top, kept because a crowd shares a few dozen.
const tones = new Map();
function tone(ctx, colour, top, bottom, light = 0.2, dark = 0.13) {
  const key = `${colour}${top},${bottom},${light}`;
  if (!tones.has(key)) tones.set(key, fade(ctx, 0, top, 0, bottom, lighter(colour, light), colour, darker(colour, dark)));
  return tones.get(key);
}
const fill = (ctx, d, colour) => { ctx.fillStyle = colour; ctx.fill(path(d)); };
const seam = (ctx, d, colour, width = 1.5) => { ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(path(d)); };

// A soft limb: one bend, no corners. `from` and `to` are how much of it to paint, 0 to 1.
function limb(ctx, a, bend, b, width, colour, to = 1) {
  const mid = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
  // The curve is pulled half way to its middle point, so that point is pushed out as far again.
  const pull = [bend[0] * 2 - (a[0] + b[0]) / 2, bend[1] * 2 - (a[1] + b[1]) / 2], c = mid(bend, pull, 0.55);
  const p = mid(a, c, to), q = mid(c, b, to), end = mid(p, q, to);
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(p[0], p[1], end[0], end[1]); ctx.stroke();
  return end;
}

function drawLeg(ctx, j, legs, shoes, { cloth, skin, shoe }) {
  if (legs.shin) limb(ctx, j.hip, j.knee, j.foot, legs.shin, skin);
  if (legs.cloth) limb(ctx, j.hip, j.knee, j.foot, legs.wide, cloth, legs.cloth);
  ctx.save();
  ctx.translate(j.foot[0], j.foot[1]);
  ctx.rotate(j.sole);
  if (legs.cuff) { ctx.fillStyle = lighter(cloth, 0.3); ctx.beginPath(); ctx.roundRect(-legs.wide / 2 - 0.5, -5, legs.wide + 1, 6, 2.5); ctx.fill(); }
  drawShoe(ctx, shoes, shoe, skin);
  ctx.restore();
}
// About the ankle. With no `skin` there is no foot in it.
function drawShoe(ctx, shoes, shoe, skin) {
  if (shoes.foot && skin) fill(ctx, SHOE_PART.bare.upper, skin);
  fill(ctx, shoes.upper, shoe);
  if (shoes.sole) fill(ctx, shoes.sole, lighter(shoe, 0.55));
  if (shoes.laces) seam(ctx, 'M3 -3L6 -1M6.5 -1L9.5 1', alpha(SHADOW, 0.45), 1.3);
  if (shoes.shine) seam(ctx, shoes.shine, 'rgba(255,255,255,0.5)', 2.2);
  // Standing empty on a shelf, a sandal shows its inside.
  if (shoes.foot && !skin) { fill(ctx, 'M-7 3Q-6 -5 -1 -4V4Q8 1 14 5V7.5H-7Z', darker(shoe, 0.34)); fill(ctx, 'M-7.5 5H16V8H-7.5Z', lighter(shoe, 0.3)); }
  for (const d of shoes.straps ?? []) seam(ctx, d, darker(shoe, 0.12), 3.2);
  for (const [fx, fy, r] of shoes.fluff ?? []) dot(ctx, fx, fy, r, '#FFF9EC');
}

function drawArm(ctx, j, sleeves, cloth, skin) {
  limb(ctx, j.shoulder, j.elbow, j.hand, sleeves === 'long' ? 9 : 8.6, skin);
  if (sleeves === 'long') limb(ctx, j.shoulder, j.elbow, j.hand, 11, cloth, 0.93);
  else if (sleeves === 'short') limb(ctx, j.shoulder, j.elbow, j.hand, 12, cloth, 0.36);
  dot(ctx, j.hand[0], j.hand[1], 6, skin);
}

function drawHead(ctx, spec, { skin, hair, extra, style }, face) {
  const extras = spec.extras ?? [], { x, y, rx, ry } = HEAD;
  for (const d of style.knot ?? []) fill(ctx, d, tone(ctx, hair.base, -16, 20));
  dot(ctx, x, y, rx, tone(ctx, skin.base, 4, 60, 0.16, 0.07), ry);
  drawFace(ctx, { ...face, skin, hair, beard: extras.includes('beard') });
  const capped = extras.includes('cap');
  for (const d of style.front) fill(ctx, d, tone(ctx, hair.base, -8, 46, 0.22, 0.12));
  for (const d of style.folds ?? []) seam(ctx, d, alpha(hair.shade, 0.7), 1.8);
  if (style.band) fill(ctx, style.band, extra);
  if (style.ear) { dot(ctx, 31, 38, 4.4, skin.shade, 5.4); dot(ctx, 31.6, 38, 2.2, skin.base, 3); }
  if (extras.includes('hoop')) seam(ctx, EXTRA.hoop, '#F2BE4B', 1.8);
  if (extras.includes('glasses') || extras.includes('shades')) {
    const dark = extras.includes('shades');
    for (const [ex, r] of [[54.5, 8.8], [70.6, 7.9]]) {
      if (dark) dot(ctx, ex, 33, r, '#4A4458');
      ctx.strokeStyle = dark ? '#4A4458' : extra; ctx.lineWidth = 2.1; ctx.beginPath(); ctx.arc(ex, 33, r, 0, Math.PI * 2); ctx.stroke();
    }
    if (dark) seam(ctx, 'M49.5 31.5L54 28M66.5 31.5L70 28.5', 'rgba(255,255,255,0.4)', 1.8);
    seam(ctx, 'M45.7 32L33 34', dark ? '#4A4458' : extra, 2);
  }
  if (capped) { fill(ctx, EXTRA.capPeak, darker(extra, 0.25)); fill(ctx, EXTRA.capCrown, tone(ctx, extra, -10, 20)); }
  for (const [d, colour] of HAT[spec.hat] ?? []) fill(ctx, d, colour);
}

// The top half of the clothes, between the far arm and the near one.
function drawTop(ctx, spec, top, { cloth, trim, extra }) {
  const shade = darker(cloth, 0.2), extras = spec.extras ?? [];
  fill(ctx, top.body, tone(ctx, cloth, 60, 146));
  if (top.hem) fill(ctx, top.hem, shade);
  if (top.lapel) fill(ctx, top.lapel, lighter(cloth, 0.2));
  if (top.belt) fill(ctx, top.belt, shade);
  for (const d of top.lines ?? []) seam(ctx, d, alpha(darker(cloth, 0.45), 0.6));
  for (const [x, y] of top.buttons ?? []) dot(ctx, x, y, 1.9, trim);
  if (top.hood) fill(ctx, top.hood, shade);
  for (const d of top.cords ?? []) seam(ctx, d, trim, 1.9);
  if (top.trim) fill(ctx, top.trim, trim);
  for (const d of top.marks ?? []) fill(ctx, d, trim);
  if (top.zigzag) seam(ctx, top.zigzag, trim, 2.8);
  for (const [d, colour] of BADGE[spec.badge] ?? []) fill(ctx, d, colour);
  if (RANK_COLOUR[spec.rank]) fill(ctx, RANK_STAR, RANK_COLOUR[spec.rank]);
  // A scarf you bought (D158) has a colour of its own, whatever your glasses or your cap are.
  const wrap = CLOTH[spec.scarfColour] ?? (extras.includes('scarf') ? extra : null);
  if (wrap) drawScarf(ctx, wrap);
}
function drawScarf(ctx, colour) { fill(ctx, EXTRA.scarfTail, darker(colour, 0.15)); fill(ctx, EXTRA.scarf, colour); }

// Everybody blinks, looks about and, when sleepy, yawns, each in their own time: the clock is
// their breathing, and how tall they are sets the beat.
function alive(breath, spec, mood) {
  const own = ((spec.height ?? 1) * 137.3 + (spec.build ?? 1) * 71.7) % 1, t = breath / 2 + own * 9, every = 2.8 + own * 2;
  const look = (t / (every * 1.9)) % 1, sigh = (t / 7) % 1;
  return {
    blink: t % every < 0.13,
    glance: look > 0.8 ? -1 : look > 0.55 ? 1 : 0.3,
    yawn: mood === 'sleepy' && sigh < 0.3 ? Math.min(1, Math.sin((sigh / 0.3) * Math.PI) * 1.6) : 0,
  };
}

const moodFor = (spec, mood) => mood ?? spec.mood ?? 'happy';
// Half of how wide the spec asks for: people are tall and slim, some a little less so.
const widthOf = (spec) => 1 + ((spec.build ?? 1) - 1) * 0.5;

// Everything that draws a person goes through here. `busy` is when their hands are full, and
// `reaching` when drawReachArm draws the arm they are using. `hold` is where both hands are, in
// pixels from the feet, for a trolley's handle or an oar.
export function drawCharacter(ctx, spec, { x, y, height = 160, facing = 1, pose, mood: feeling, busy = false, hold = null, reaching = false, eyesClosed = false }) {
  const scale = (height / RIG_HEIGHT) * (spec.height ?? 1), mood = moodFor(spec, feeling);
  const skin = SKIN[spec.skin] ?? SKIN.fair, hair = HAIR[spec.hair] ?? HAIR.brown;
  const top = TOP[spec.top] ?? TOP.tee, legs = LEG[spec.legs] ?? LEG.trousers, shoes = SHOE_PART[spec.shoes] ?? SHOE_PART.trainer;
  const style = HAIR_STYLE[spec.hairStyle] ?? HAIR_STYLE.crop;
  const cloth = CLOTH[spec.topColour] ?? CLOTH.grey, legCloth = CLOTH[spec.legColour] ?? CLOTH.denim;
  const shoe = spec.shoes === 'bare' ? skin.base : SHOE[spec.shoeColour] ?? SHOE.white, extra = CLOTH[spec.extraColour] ?? CLOTH.burgundy;
  const life = eyesClosed ? { blink: false, glance: 0, yawn: 0 } : alive(pose?.breath ?? 0, spec, mood);
  const still = Math.max(0, 1 - (pose?.walk ?? 0) * 3) * (1 - (pose?.dance ?? 0));
  // Lying down is no time for a hand on the tummy.
  const wide = scale * widthOf(spec), bob = hold ? poseAngles(pose, mood).bob : 0;
  const grip = hold && [50 + hold[0] / wide, RIG_HEIGHT + hold[1] / scale - bob];
  const { near, far, turn } = jointsOf(pose, mood, { hold: grip, busy: busy || eyesClosed, yawn: life.yawn * still });

  // In the wrong clothes for the weather (D158): shivering, or little drops of sweat.
  const beat = pose?.breath ?? 0, shiver = spec.feel === 'cold' ? Math.sin(beat * 22) * 1.3 * Math.max(0, Math.sin(beat * 1.1) + 0.45) : 0;

  ctx.save();
  ctx.translate(x + shiver, y);
  ctx.scale(facing * wide * (1 + turn.squash), scale * (1 - turn.squash));
  ctx.translate(-50, -RIG_HEIGHT + turn.bob);

  const aboutNeck = (angle, draw) => { ctx.save(); ctx.translate(...HEAD.neck); ctx.rotate(angle); ctx.translate(-HEAD.neck[0], -HEAD.neck[1]); draw(); ctx.restore(); };
  if (style.back) aboutNeck(turn.head * 0.6 + turn.hair, () => style.back.forEach((d) => fill(ctx, d, tone(ctx, hair.shade, 0, 116, 0.08, 0.08))));

  const farSkin = skin.shade, farCloth = darker(cloth, 0.3), nearCloth = darker(cloth, 0.13);
  // A yawning hand comes up in front of the face, so that arm waits until the head is on.
  const handUp = life.yawn * still > 0.02 && !busy && !hold && !reaching;
  if (!handUp && !reaching) drawArm(ctx, far, top.sleeves, farCloth, farSkin);
  drawLeg(ctx, far, legs, shoes, { cloth: darker(legCloth, 0.2), skin: skin.shade, shoe: darker(shoe, 0.18) });
  drawLeg(ctx, near, legs, shoes, { cloth: legCloth, skin: skin.base, shoe });
  if (legs.body) fill(ctx, legs.body, tone(ctx, legCloth, 110, 156));

  ctx.fillStyle = skin.shade; ctx.beginPath(); ctx.roundRect(45, 52, 11, 18, 5); ctx.fill();
  drawTop(ctx, spec, top, { cloth, trim: CLOTH[spec.trimColour] ?? CLOTH.white, extra });
  aboutNeck(turn.head, () => {
    drawHead(ctx, spec, { skin, hair, extra, style }, { mood, asleep: eyesClosed, blink: life.blink, glance: life.glance, yawn: life.yawn });
  });
  if (handUp) drawArm(ctx, far, top.sleeves, nearCloth, skin.base);
  drawArm(ctx, near, top.sleeves, nearCloth, skin.base);
  if (spec.feel === 'hot') for (const k of [0, 1, 2]) {
    const f = (beat * 0.35 + k / 3) % 1, s = Math.sin(f * Math.PI) * 4.4;
    ctx.fillStyle = '#7FC4EC'; ctx.beginPath(); ctx.ellipse(k === 1 ? 86 : 18 - k * 4, 12 + k * 7 + f * 22, s * 0.7, s, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// One piece of clothing with nobody in it (D158), for a rail or a card: `look` is what the piece
// changes, `x`, `y` its middle, and `size` how many pixels tall it is.
const LAID = { hat: [53, -2, 62], scarf: [51, 79, 42], top: [50, 104, 98], shoes: [4, -7, 38] };
export function drawGarment(ctx, look, x, y, size) {
  const [cx, cy, tall] = LAID[look.hat ? 'hat' : look.scarfColour ? 'scarf' : look.top ? 'top' : 'shoes'];
  ctx.save();
  ctx.translate(x, y); ctx.scale(size / tall, size / tall); ctx.translate(-cx, -cy);
  if (look.hat) for (const [d, colour] of HAT[look.hat]) fill(ctx, d, colour);
  else if (look.scarfColour) drawScarf(ctx, CLOTH[look.scarfColour]);
  else if (look.top) {
    const top = TOP[look.top], cloth = CLOTH[look.topColour], trim = CLOTH[look.trimColour], long = top.sleeves === 'long';
    for (const s of [-1, 1]) limb(ctx, [50 + s * 14, 74], [50 + s * 24, long ? 94 : 82], [50 + s * (long ? 28 : 27), long ? 116 : 90], long ? 12 : 13, darker(cloth, 0.14));
    drawTop(ctx, {}, top, { cloth, trim });
  } else {
    for (const [dx, dy, dark] of [[12, -4, 0.2], [-4, 0, 0]]) { ctx.save(); ctx.translate(dx, dy); drawShoe(ctx, SHOE_PART[look.shoes], darker(SHOE[look.shoeColour], dark), null); ctx.restore(); }
  }
  ctx.restore();
}

// Where each hand ends up on screen in a pose, so something carried hangs from it.
export function handPoints(spec, { x, y, height, facing, pose }) {
  const scale = (height / RIG_HEIGHT) * (spec.height ?? 1);
  const { near, far, turn } = jointsOf(pose, moodFor(spec), { busy: true });
  const at = ([hx, hy]) => ({
    x: x + facing * (hx - 50) * scale * widthOf(spec) * (1 + turn.squash),
    y: y + (hy - RIG_HEIGHT + turn.bob) * scale * (1 - turn.squash),
  });
  return { front: at(near.hand), back: at(far.hand) };
}

// Where a reaching arm starts from.
export function shoulderPoint(x, y, height, spec, facing) {
  const scale = (height / RIG_HEIGHT) * (spec.height ?? 1);
  return {
    x: x + facing * (SHOULDER[0] - 50) * scale * widthOf(spec),
    y: y - (RIG_HEIGHT - SHOULDER[1]) * scale,
    reach: ARM_REACH * scale,
  };
}
