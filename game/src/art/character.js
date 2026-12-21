// The character rig: turns a character spec into an ordered list of drawable layers, then
// paints them. This is the only place that knows the drawing order of a body.

import { SKIN, HAIR, CLOTH, SHOE } from './palette.js';
import { HEAD, FACE, TOP, LEG, SHOE_PART, ARM, HAIR_STYLE, EXTRA, BADGE, HAT, RANK_STAR, RANK_COLOUR } from './parts.js';

const RIG_HEIGHT = 200;     // the local space every part is authored in
const pathCache = new Map();

// Where a limb turns. Legs swing from the hip, arms from the shoulder; anything tagged with
// one of these joints is rotated about it, which is what gives a walk cycle.
export const JOINTS = {
  legFront: [58, 130], legBack: [42, 130],
  armFront: [66, 88], armBack: [33, 88],
};

export const ARM_REACH = 112;       // shoulder to fingertips, in rig units: enough to
                                    // reach the top shelf when combined with the tiptoe lift
export const SHOULDER = [62, 88];   // inside the torso, so a raised arm joins the body

function path(d) {
  let p = pathCache.get(d);
  if (!p) { p = new Path2D(d); pathCache.set(d, p); }
  return p;
}

const fill = (d, colour, joint) => ({ d, fill: colour, joint });
const line = (d, colour, width = 1.3, joint) => ({ d, stroke: colour, width, joint });

// Ordered back-to-front. Order is the whole trick: hair volume and the back limbs go down
// first, the face goes on after the head, and the near arm goes on last so it reads as near.
export function characterLayers(spec, { eyesClosed = false } = {}) {
  const skin = SKIN[spec.skin] ?? SKIN.fair;
  const hair = HAIR[spec.hair] ?? HAIR.brown;
  const top = TOP[spec.top] ?? TOP.tee;
  const legs = LEG[spec.legs] ?? LEG.trousers;
  const shoes = SHOE_PART[spec.shoes] ?? SHOE_PART.trainer;
  const style = HAIR_STYLE[spec.hairStyle] ?? HAIR_STYLE.crop;
  const extras = spec.extras ?? [];

  const topC = CLOTH[spec.topColour] ?? CLOTH.grey;
  const trimC = CLOTH[spec.trimColour] ?? CLOTH.white;
  const legC = CLOTH[spec.legColour] ?? CLOTH.denim;
  const shoeC = SHOE[spec.shoeColour] ?? SHOE.white;
  const extraC = CLOTH[spec.extraColour] ?? CLOTH.black;

  const L = [];
  const add = (v) => { if (v) L.push(v); };
  const addAll = (list, colour) => (list ?? []).forEach((d) => add(fill(d, colour)));

  addAll(style.back, hair.shade);
  addAll(style.knot, hair.base);

  add(fill(shoes.back, shadeOf(shoeC), 'legBack'));
  add(fill(legs.back, shadeOf(legC), 'legBack'));
  add(fill(ARM.back, shadeOf(topC), 'armBack'));
  add(fill(ARM.handBack, skin.shade, 'armBack'));

  if (top.hood) add(fill(top.hood, shadeOf(topC)));

  // Every part of a leg must carry the same joint as the leg it belongs to, or the shoe
  // swings while the leg stands still. The back leg is drawn once, in the back group above;
  // drawing it again here was the third leg.
  if (legs.shinA) add(fill(legs.shinA, skin.shade, 'legBack'));
  add(fill(shoes.front, shoeC, 'legFront'));
  if (legs.shinB) add(fill(legs.shinB, skin.base, 'legFront'));
  if (legs.front) {
    add(fill(legs.front, legC, 'legFront'));
    add(line(legs.front, shadeOf(legC, 0.78), 1, 'legFront'));
  } else {
    add(fill(legs.body, legC));
    add(line(legs.body, shadeOf(legC, 0.78), 1));
  }

  add(fill(HEAD.neck, skin.shade));
  add(fill(top.body, topC));
  if (top.strapA) add(fill(top.strapA, shadeOf(topC)));
  if (top.strapB) add(fill(top.strapB, topC));
  if (top.trim) add(fill(top.trim, trimC));
  if (top.lapel) add(fill(top.lapel, shadeOf(topC)));
  if (top.pocket) add(line(top.pocket, shadeOf(topC, 0.86), 1.4));
  if (top.belt) add(fill(top.belt, shadeOf(topC)));
  if (top.cuff) add(fill(top.cuff, shadeOf(topC)));
  if (extras.includes('scarf')) add(fill(EXTRA.scarf, extraC));
  for (const [d, colour] of BADGE[spec.badge] ?? []) add(fill(d, colour));
  if (RANK_COLOUR[spec.rank]) add(fill(RANK_STAR, RANK_COLOUR[spec.rank]));

  add(fill(HEAD.skull, skin.base));
  add(fill(HEAD.ear, skin.shade));
  if (extras.includes('beard')) add(fill(EXTRA.beard, hair.base));
  add(fill(FACE.cheek, skin.shade));
  if (eyesClosed) add(line(FACE.closedEye, '#2E2520', 1.8));
  else {
    add(fill(FACE.eye, '#2E2520'));
    add(fill(FACE.shine, '#FFFFFF'));
  }
  add(line(FACE.smile, skin.line, 2));

  addAll(style.front, hair.base);
  for (const [d, colour] of HAT[spec.hat] ?? []) add(fill(d, colour));
  if (extras.includes('hoop')) add(line(EXTRA.hoop, CLOTH.mustard, 1.2));
  if (extras.includes('glasses')) {
    add(line(EXTRA.glassesRim, extraC, 1.3));
    add(line(EXTRA.glassesArm, extraC, 1.3));
  }
  if (extras.includes('shades')) {
    add(fill(EXTRA.glassesRim, '#1A1A1E'));
    add(line(EXTRA.glassesArm, '#1A1A1E', 1.6));
  }
  if (extras.includes('cap')) {
    add(fill(EXTRA.capCrown, extraC));
    add(fill(EXTRA.capPeak, shadeOf(extraC)));
  }

  add(fill(ARM.front, topC, 'armFront'));
  add(line(ARM.front, shadeOf(topC, 0.74), 1.1, 'armFront'));
  add(fill(ARM.handFront, skin.base, 'armFront'));
  add(line(ARM.handFront, skin.line, 0.9, 'armFront'));

  return L;
}

// Darken a hex by a fixed step, so a shaded part never needs its own palette entry.
export function shadeOf(hex, amount = 0.82) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * amount);
  const g = Math.round(((n >> 8) & 255) * amount);
  const b = Math.round((n & 255) * amount);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

// The sprite boundary. Everything that draws a character goes through here, so swapping
// code art for raster art later changes this function and nothing else.
export function drawCharacter(ctx, spec, { x, y, height = 160, facing = 1, pose, hideFrontArm = false, eyesClosed = false }) {
  const scale = (height / RIG_HEIGHT) * (spec.height ?? 1);
  const swing = poseAngles(pose);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  ctx.scale(spec.build ?? 1, 1);
  ctx.translate(-50, -RIG_HEIGHT + swing.bob);

  for (const layer of characterLayers(spec, { eyesClosed })) {
    if (hideFrontArm && layer.joint === 'armFront') continue;
    const angle = swing[layer.joint];
    if (angle) {
      const [jx, jy] = JOINTS[layer.joint];
      ctx.save();
      ctx.translate(jx, jy);
      ctx.rotate(angle);
      ctx.translate(-jx, -jy);
      paint(ctx, layer);
      ctx.restore();
    } else {
      paint(ctx, layer);
    }
  }
  ctx.restore();
}

function paint(ctx, layer) {
  const p = path(layer.d);
  if (layer.fill) { ctx.fillStyle = layer.fill; ctx.fill(p); }
  else {
    ctx.strokeStyle = layer.stroke;
    ctx.lineWidth = layer.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(p);
  }
}

// A walk is legs swinging in opposition, arms counter-swinging, and the body rising on each
// step. Standing still still breathes, because a figure that is perfectly rigid reads as a
// cardboard cut-out.
export function poseAngles(pose) {
  if (!pose) return { bob: 0 };
  const { phase = 0, walk = 0, breath = 0, dance = 0 } = pose;
  const leg = Math.sin(phase) * 0.3 * walk;
  const arm = -Math.sin(phase) * 0.26 * walk;
  // Dancing (D128): both arms up and out in a V, clear of your head, swaying with the beat, a
  // bounce in your step.
  const up = Math.sin(phase) * 0.35 * dance;
  return {
    legFront: leg,
    legBack: -leg,
    armFront: arm + Math.sin(breath) * 0.02 - 2.45 * dance + up,
    armBack: -arm + 2.45 * dance - up,
    bob: -Math.abs(Math.sin(phase)) * (2.4 * walk + 6 * dance) - Math.sin(breath) * 0.5,
  };
}

// Where each hand ends up on screen in a pose, so something carried hangs from it.
const HANDS = { armFront: [67, 128], armBack: [34, 128] };
export function handPoints(spec, { x, y, height, facing, pose }) {
  const scale = (height / RIG_HEIGHT) * (spec.height ?? 1);
  const swing = poseAngles(pose);
  const at = (joint) => {
    const [jx, jy] = JOINTS[joint], [hx, hy] = HANDS[joint];
    const a = swing[joint] ?? 0;
    const rx = jx + (hx - jx) * Math.cos(a) - (hy - jy) * Math.sin(a);
    const ry = jy + (hx - jx) * Math.sin(a) + (hy - jy) * Math.cos(a);
    return { x: x + facing * (rx - 50) * scale * (spec.build ?? 1), y: y + (ry - RIG_HEIGHT + swing.bob) * scale };
  };
  return { front: at('armFront'), back: at('armBack') };
}

// Where the near shoulder ends up on screen, so a reaching arm starts in the right place.
export function shoulderPoint(x, y, height, spec, facing) {
  const scale = (height / RIG_HEIGHT) * (spec.height ?? 1);
  return {
    x: x + facing * (SHOULDER[0] - 50) * scale * (spec.build ?? 1),
    y: y - (RIG_HEIGHT - SHOULDER[1]) * scale,
    reach: ARM_REACH * scale,
  };
}
