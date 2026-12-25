// The pool in every Stay Away hotel (D154), seen from the side with the front cut away, so you can
// watch a dive go under. By the sea it is under a glass roof, in the town and in Paris it is up on
// the roof, in Italy between stone arches, and in Spain under the palms.

import { STYLE, GOLD, airOf, eveningOf, trough, shell } from './hotelstyle.js';
import { drawOutlook, outlookLight } from './outlook.js';
import { drawCharacter } from './character.js';
import { drawGroundShadow } from './effects.js';
import { lookFromSeed } from './looks.js';
import { signBoard } from './sign.js';
import { azulejos } from './spainhouses.js';
import { palm } from './spaincoast.js';
import { cypress } from './italyhills.js';
import { pot } from './italyhouses.js';
import { paintEiffel, eiffelLights } from './parishouses.js';
import { LOOK, drawSmoke, drawWeather, halo, snowCap } from './scenery.js';
import { twinkles, BULBS } from './abroad.js';
import { boardSag, hopHeight, heightAt, airSecs, DROP } from '../engine/diving.js';
import { SHADOW, alpha, mix, lighter, darker, rr, dot, ball, fade, sprite, scatter } from './paint.js';

// `deck` is where you walk, `water` the top of the pool, and `tip` the end of the diving board.
export const POOL = { width: 960, deck: 436, water: 440, edge: 424, liftX: 84, ladderX: 318, tip: 404, lands: 585, judges: 792 };
const BOARD = POOL.water - DROP, TALL = 158;   // how tall a grown person is here

// What you swim in: a stripy top and shorts, and bare feet.
export const swimLook = (look) => ({ ...look, top: 'tee', topColour: 'teal', trimColour: 'white', legs: 'shorts', legColour: 'navy', shoes: 'bare', hat: null, scarfColour: null, badge: null, feel: null, extras: (look.extras ?? []).filter((e) => ['beard', 'hoop'].includes(e)) });

export function drawPool(ctx, screen, { at, name, season, time, shower = 0, t, guests = 0, you, dive = null, busy = false }) {
  const view = { ...screen, camera: 0 }, S = STYLE[at], air = airOf(at, { season, time, shower, t }), evening = eveningOf(at, time), w = view.width;
  drawOutlook(ctx, view, at, air, { seaside: 396, high: 372, italy: 392, france: 386, spain: 398 }[at]);
  behind(ctx, view, at, air, t, evening);
  if (at !== 'seaside') drawWeather(ctx, view, air);
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = outlookLight(at, air); ctx.fillRect(0, 0, w, view.height); ctx.restore();
  if (at === 'france') eiffelLights(ctx, 700, 402, t, air.season);
  if (at === 'seaside') glassRoof(ctx, view, S);
  farDeck(ctx, view, at, S);
  judges(ctx, dive, t, S);
  water(ctx, view, t, evening);
  swimmers(ctx, guests, t);
  basin(ctx, view, at, S, t);
  liftDoor(ctx, at, S); signBoard(ctx, 236, 214, `${name} pool`, { h: 28, size: 14, colour: S.sign });
  board(ctx, S, dive);
  if (!dive && you) { drawGroundShadow(ctx, you.x, POOL.deck + 8, 24, 0.24); drawCharacter(ctx, you.look, { x: you.x, y: POOL.deck + 8, height: TALL, facing: you.facing, pose: { phase: you.phase, walk: you.walk, breath: you.breath, dance: you.dance ?? 0 } }); }
  lights(ctx, view, at, t, evening);
  if (dive) diver(ctx, dive, you.look, t);
  if (dive?.stage === 'splash') splash(ctx, dive);
}

// ---- What each place has behind its pool
function behind(ctx, view, at, air, t) {
  const w = view.width, snow = LOOK[air.season].snow;
  if (at === 'high') {
    // Up among the chimneys.
    sprite(ctx, `pool-chimneys-${air.season}`, 0, 220, w, 200, (c) => {
      c.translate(0, -220);
      for (const [x, y, s] of [[300, 330, 1], [560, 306, 1.2], [880, 322, 1.05]]) { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -34, 0, 68, 110, 6, fade(c, -34, 0, 34, 0, '#F0C0AC', '#DB9C90', '#BE808A')); const next = scatter(x); for (let row = 0; row < 8; row++) for (let k = 0; k < 3; k++) if (next() < 0.6) rr(c, -30 + k * 21 + (row % 2) * 6, 14 + row * 12, 17, 8, 3, 'rgba(255,240,228,0.32)'); rr(c, -40, -7, 80, 13, 5, '#F6D9CB'); for (const dx of [-18, 0, 18]) { rr(c, dx - 7, -29, 14, 24, 4, fade(c, dx - 7, 0, dx + 7, 0, '#EBAE92', '#C5846F')); rr(c, dx - 8.6, -31, 17, 6, 3, '#F3C6AC'); } if (snow) { snowCap(c, -42, -5, 84, 7, 5); for (const dx of [-18, 0, 18]) dot(c, dx, -31, 9, '#FFFFFF', 3.6); } c.restore(); }
    });
    drawSmoke(ctx, 300, 296, t, 0.2); drawSmoke(ctx, 582, 268, t, 0.6); drawSmoke(ctx, 880, 288, t, 0.9);
  } else if (at === 'italy') {
    sprite(ctx, `pool-arches-${air.season}`, 0, 0, w, 420, (c) => {
      for (const [x, tall] of [[196, 168], [600, 190], [905, 150]]) cypress(c, x, 398, tall);
      // Three great stone arches, with vines along the top.
      const stone = '#F4DDBC'; c.fillStyle = fade(c, 0, 90, 0, 410, lighter(stone, 0.4), stone, darker(stone, 0.1)); c.beginPath(); c.rect(-10, 104, w + 20, 316); for (const x of [30, 344, 658]) { c.moveTo(x, 420); c.lineTo(x, 268); c.arc(x + 136, 268, 136, Math.PI, 0); c.lineTo(x + 272, 420); c.closePath(); } c.fill('evenodd');
      const next = scatter(161); for (const x of [30, 344, 658]) for (let k = 0; k <= 14; k++) { const a = Math.PI + (k / 14) * Math.PI; c.strokeStyle = alpha('#C99A74', 0.45); c.lineWidth = 2; c.beginPath(); c.moveTo(x + 136 + Math.cos(a) * 136, 268 + Math.sin(a) * 136); c.lineTo(x + 136 + Math.cos(a) * 156, 268 + Math.sin(a) * 156); c.stroke(); } for (let i = 0; i < 40; i++) { const x = next() * w; rr(c, x, 112 + next() * 14, 40, 12, 5, alpha(next() < 0.5 ? '#E3BE94' : '#FFF6E6', 0.4)); }
      rr(c, -10, 92, w + 20, 18, 7, '#FFF1DA'); const K = LOOK[air.season]; for (let i = 0; i < 120; i++) { const x = next() * w, y = 100 + next() ** 2 * 52; dot(c, x, y, 5 + next() * 6, alpha(K.leaf[Math.floor(next() * 3)], 0.95)); } if (air.season !== 'autumn') for (let i = 0; i < 46; i++) dot(c, next() * w, 102 + next() * 40, 3.4, K.blooms[i % K.blooms.length]);
    });
  } else if (at === 'france') sprite(ctx, `pool-eiffel-${air.season}`, 490, 402 - 450, 420, 460, (c) => { c.translate(210, 450); paintEiffel(c, air.season); });
  else if (at === 'spain') { for (const x of [236, 648, 930]) palm(ctx, x, 412, t + x); }
}

// Ribs of white iron over your head, and the panes between them.
function glassRoof(ctx, view, S) {
  sprite(ctx, 'pool-glass-roof', 0, 0, view.width, 420, (c) => {
    const w = view.width, top = (x) => 26 + ((x - w / 2) / (w / 2)) ** 2 * 92;
    c.fillStyle = fade(c, 0, 0, 0, 130, 'rgba(226,240,252,0.8)', 'rgba(240,248,255,0.16)'); c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, top(w)); for (let x = w; x >= 0; x -= 12) c.lineTo(x, top(x)); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.12)'; for (const x of [90, 380, 700]) { c.beginPath(); c.moveTo(x, 90); c.lineTo(x + 50, 80); c.lineTo(x - 20, 410); c.lineTo(x - 80, 410); c.closePath(); c.fill(); }
    c.strokeStyle = '#FFFFFF'; c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); for (let x = 0; x <= w; x += 12) c.lineTo(x, top(x)); c.stroke(); c.lineWidth = 3.4; c.beginPath(); for (let x = 0; x <= w; x += 12) c.lineTo(x, top(x) + 16); c.stroke();
    for (let k = 0; k <= 8; k++) { const x = k * 120; c.lineWidth = k % 2 ? 4 : 8; c.beginPath(); c.moveTo(x, top(x)); c.lineTo(x, 416); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, top(x)); c.stroke(); if (k < 8) { const m = x + 60; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, top(x) + 16); c.quadraticCurveTo(m, top(m) + 74, x + 120, top(x + 120) + 16); c.stroke(); shell(c, m, top(m) + 34, 8, lighter(S.accent, 0.2)); } }
    rr(c, 0, 300, w, 5, 2.5, '#FFFFFF');
  });
}

const DECK = { seaside: ['#F8FBFE', '#D4E5F5'], high: ['#E9C9AC', '#D6AC8E'], italy: ['#F6DFC0', '#E7C49C'], france: ['#FFF4F2', '#F3D3DA'], spain: ['#FFF6E6', '#F2C9A4'] };
// The far side of the pool, where the judges sit and the loungers are.
function farDeck(ctx, view, at, S) {
  const [light, dark] = DECK[at], w = view.width;
  sprite(ctx, `pool-far-${at}`, 0, 280, w, 160, (c) => {
    c.translate(0, -280);
    c.fillStyle = fade(c, 0, 386, 0, 428, darker(light, 0.08), light); c.fillRect(0, 388, w, 50); for (let k = -4; k < 24; k++) { c.strokeStyle = alpha(dark, 0.7); c.lineWidth = 1.6; c.beginPath(); c.moveTo(k * 48 + 60, 390); c.lineTo(k * 54 - 20, 428); c.stroke(); } c.fillStyle = fade(c, 0, 388, 0, 400, alpha(SHADOW, 0.2), alpha(SHADOW, 0)); c.fillRect(0, 388, w, 12);
    // A low rail or wall along the back.
    if (at === 'spain') azulejos(c, 0, 374, w, 16, 16); else { rr(c, -8, 374, w + 16, 16, 5, fade(c, 0, 374, 0, 390, lighter(light, 0.4), dark)); }
    // Two loungers with towels on, and a parasol between them.
    const lounger = (x, colour) => { dot(c, x + 4, 411, 46, alpha(SHADOW, 0.2), 4); for (const dx of [-32, 30]) rr(c, x + dx, 396, 5, 14, 2, '#B9A9C8'); rr(c, x - 40, 390, 82, 10, 5, '#FFFFFF'); c.save(); c.translate(x - 34, 393); c.rotate(-0.62); rr(c, -4, -36, 10, 40, 5, '#FFFFFF'); rr(c, -6, -35, 7, 36, 3.5, colour); c.restore(); rr(c, x - 28, 387, 66, 6, 3, colour); }; lounger(496, S.accent); lounger(626, lighter(S.second, 0.3));
    rr(c, 560, 300, 4, 108, 2, '#D9B392'); for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#FFFDF8' : S.accent; c.beginPath(); c.moveTo(562, 292); c.quadraticCurveTo(508 + k * 18 + (k < 3 ? -2 : 0), 296, 508 + k * 18, 326); c.quadraticCurveTo(517 + k * 18, 320, 526 + k * 18, 326); c.quadraticCurveTo(526 + k * 18 + (k > 2 ? 2 : 0), 296, 562, 292); c.fill(); } ball(c, 562, 291, 4, GOLD);
  });
}

// ---- The three judges at their table, each with a card to hold up
const JUDGE = [{ seed: 401, topColour: 'purple' }, { seed: 417, topColour: 'mustard' }, { seed: 433, topColour: 'rose' }];
export const CARDS_AT = [1.5, 1.9, 2.3], MARK_AT = 2.9;
function judges(ctx, dive, t, S) {
  const x = POOL.judges, seat = 346, shown = dive?.stage === 'splash' ? CARDS_AT.filter((at) => dive.t > at).length : 0;
  // Up on a platform, so they see every dive over the heads of the swimmers.
  sprite(ctx, `judges-stand-${S.accent}`, x - 140, seat, 280, 424 - seat, (c) => { c.translate(140, 0); const low = 414 - seat; dot(c, 0, low, 128, alpha(SHADOW, 0.24), 6); rr(c, -122, 12, 244, low - 12, [6, 6, 10, 10], fade(c, 0, 12, 0, low, '#FFFFFF', '#E6DBEC')); for (let k = 0; k < 11; k++) rr(c, -116 + k * 21.4, 30, 17, low - 36, 6, k % 2 ? lighter(S.accent, 0.3) : lighter(S.second, 0.45)); });
  for (const [i, { seed, topColour }] of JUDGE.entries()) {
    const jx = x + (i - 1) * 72, up = i < shown, mark = dive?.marks?.[i], glad = up && mark >= 8;
    const look = { ...lookFromSeed(seed), top: 'jacket', topColour, extras: i === 1 ? ['glasses'] : [], mood: up ? (glad ? 'glad' : mark < 4 ? 'cross' : 'calm') : 'happy' };
    ctx.save(); ctx.beginPath(); ctx.rect(jx - 60, 120, 120, seat - 120); ctx.clip(); drawCharacter(ctx, look, { x: jx, y: seat + 62, height: 146, facing: -1, pose: { breath: t + i * 2 }, hold: up ? [-6, -152] : [-14, -86] }); ctx.restore();
    if (up) { const k = Math.min(1, (dive.t - CARDS_AT[i]) * 6), size = 0.6 + 0.4 * k + Math.sin(k * Math.PI) * 0.16; ctx.save(); ctx.translate(jx - 4, seat - 102); ctx.scale(size, size); ctx.rotate(Math.sin(t * 2 + i) * 0.04); rr(ctx, -2.5, 0, 5, 24, 2.5, '#C99878'); rr(ctx, -22, -41, 46, 46, 13, alpha(SHADOW, 0.25)); rr(ctx, -23, -44, 46, 46, 13, mark >= 8 ? '#FFE79A' : '#FFFDF8'); ctx.strokeStyle = mark >= 8 ? '#F0B94E' : lighter(S.accent, 0.1); ctx.lineWidth = 3; rr(ctx, -20, -41, 40, 40, 10); ctx.stroke(); ctx.fillStyle = '#4A3F5C'; ctx.font = "800 26px ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif"; ctx.textAlign = 'center'; ctx.fillText(mark, 0, -12); ctx.restore(); ctx.textAlign = 'left'; }
  }
  sprite(ctx, `judges-table-${S.accent}`, x - 126, seat - 24, 252, 50, (c) => { c.translate(126, 24); rr(c, -116, -8, 232, 30, [4, 4, 12, 12], fade(c, 0, -8, 0, 22, lighter(S.accent, 0.35), S.accent)); for (let k = 0; k < 9; k++) { c.fillStyle = k % 2 ? '#FFFFFF' : lighter(S.second, 0.2); c.beginPath(); c.moveTo(-112 + k * 25, -4); c.lineTo(-88 + k * 25, -4); c.lineTo(-100 + k * 25, 12); c.closePath(); c.fill(); } rr(c, -122, -16, 244, 12, 6, fade(c, 0, -16, 0, -4, '#FFFFFF', '#EADFEF')); for (const s of [-1, 0, 1]) { rr(c, s * 72 + 14, -29, 9, 15, 3, 'rgba(190,226,244,0.9)'); } });
  signBoard(ctx, x, seat + 2, 'JUDGES', { h: 18, size: 10, colour: S.sign });
}

// ---- The water
const surface = (x, t, k = 0) => Math.sin(x / 38 + t * 1.5 + k) * 1.7 + Math.sin(x / 15 - t * 1.1 + k * 2) * 0.8;
function water(ctx, view, t, evening) {
  const { edge, water: top, tip } = POOL, from = tip - 14, w = view.width;
  ctx.fillStyle = fade(ctx, 0, edge, 0, top + 4, '#B4E8F2', '#83D0EA'); ctx.beginPath(); ctx.moveTo(from, top + 6); ctx.lineTo(from, edge); ctx.lineTo(w, edge); ctx.lineTo(w, top + 6); ctx.closePath(); ctx.fill();
  ctx.lineCap = 'round'; for (let k = 0; k < 24; k++) { const y = edge + 3 + (k % 4) * 4, x = from + ((k * 61 + t * 9) % (w - from)); ctx.strokeStyle = `rgba(255,255,255,${0.45 + 0.3 * Math.sin(t + k)})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 9, y - 2, x + 18, y); ctx.stroke(); }
  if (evening > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let k = 0; k < 7; k++) halo(ctx, from + 40 + k * 84, edge + 8, 34, '#FFD9A0', 0.35 * evening); ctx.restore(); }
}
// Hotel guests having a swim at the far end, only their heads and shoulders out, and a duck.
function swimmers(ctx, guests, t) {
  const line = POOL.water + 2;
  for (const [i, x] of [708, 884].slice(0, Math.min(2, Math.floor(guests / 2))).entries()) {
    const at = x + Math.sin(t * 0.4 + i * 2) * 22, bob = Math.sin(t * 2 + i) * 2;
    ctx.save(); ctx.beginPath(); ctx.rect(at - 60, 300, 120, line - 300); ctx.clip(); drawCharacter(ctx, swimLook(lookFromSeed(230 + i * 9)), { x: at, y: line + 104 + bob, height: 150, facing: Math.cos(t * 0.4 + i * 2) > 0 ? 1 : -1, pose: { breath: t, phase: t * 3, walk: 0.3 } }); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.2; for (const r of [24, 36]) { ctx.beginPath(); ctx.ellipse(at, line - 3, r + Math.sin(t * 3 + i) * 2, 3.4, 0, 0, Math.PI * 2); ctx.stroke(); }
  }
  const dx = 640 + Math.sin(t * 0.3) * 16, dy = POOL.edge + 6 + Math.sin(t * 2.2) * 1.5; ball(ctx, dx, dy, 11, '#FFD75E', 7.5); ball(ctx, dx + 7, dy - 10, 7, '#FFD75E'); rr(ctx, dx + 12, dy - 10, 7, 4, 2, '#FF9F5E'); dot(ctx, dx + 9, dy - 12, 1.2, '#4A3F5C'); dot(ctx, dx - 3, dy - 1, 5.5, '#FFE79A', 3.4);
}
// The front of the pool, cut away like a glass tank, and the deck you walk on.
function basin(ctx, view, at, S, t) {
  const { water: top, deck, tip } = POOL, from = tip - 14, w = view.width, h = view.height, [light, dark] = DECK[at];
  ctx.fillStyle = fade(ctx, 0, top, 0, h, 'rgba(116,204,234,0.9)', '#5BB2E2', '#4C94D4'); ctx.beginPath(); ctx.moveTo(from, h); for (let x = from; x <= w + 6; x += 6) ctx.lineTo(x, top + surface(x, t)); ctx.lineTo(w + 6, h); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round'; for (let k = 0; k < 9; k++) { const x = from + 40 + k * 66 + Math.sin(t * 0.5 + k) * 14; ctx.fillStyle = fade(ctx, 0, top, 0, h, 'rgba(255,255,255,0.2)', 'rgba(255,255,255,0)'); ctx.beginPath(); ctx.moveTo(x, top + 3); ctx.lineTo(x + 26, top + 3); ctx.lineTo(x + 4, h); ctx.lineTo(x - 40, h); ctx.closePath(); ctx.fill(); }
  for (let k = 0; k < 18; k++) { const x = from + 14 + ((k * 47) % (w - from)), y = h - 20 + Math.sin(k * 2.1) * 8; ctx.strokeStyle = `rgba(220,248,255,${0.24 + 0.16 * Math.sin(t * 1.3 + k)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 12, y - 6 + Math.sin(t + k) * 3, x + 24, y); ctx.stroke(); } ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.6; ctx.beginPath(); for (let x = from; x <= w + 6; x += 6) ctx.lineTo(x, top + surface(x, t)); ctx.stroke();
  sprite(ctx, `pool-deck-${at}`, 0, deck - 14, from + 14, h - deck + 14, (c) => {
    c.translate(0, 14 - deck);
    rr(c, -20, deck - 12, from + 26, h - deck + 40, [0, 12, 0, 0], fade(c, 0, deck, 0, h, light, dark)); for (let row = 0; row < 3; row++) for (let k = 0; k < 9; k++) rr(c, k * 50 - (row % 2) * 25 + 2, deck + 24 + row * 27, 46, 23, 6, alpha('#FFFFFF', 0.24));
    rr(c, -20, deck - 12, from + 34, 24, [0, 12, 12, 0], fade(c, 0, deck - 12, 0, deck + 12, lighter(light, 0.6), light)); if (at === 'spain') azulejos(c, 0, deck + 13, from, 14, 14); else rr(c, -10, deck + 13, from + 12, 7, 3, alpha(S.accent, 0.6));
  });
}

function liftDoor(ctx, at, S) {
  const x = POOL.liftX, g = POOL.deck;
  sprite(ctx, `pool-lift-${at}`, x - 66, g - 232, 132, 240, (c) => {
    c.translate(66, 232); dot(c, 0, 1, 60, alpha(SHADOW, 0.24), 5);
    rr(c, -58, -214, 116, 215, [24, 24, 4, 4], fade(c, -58, 0, 58, 0, lighter(S.wall, 0.4), S.wall, darker(S.wall, 0.12))); rr(c, -64, -222, 128, 16, 8, S.accent); rr(c, -42, -170, 84, 171, [16, 16, 0, 0], '#FFFFFF');
    for (const s of [-1, 1]) { rr(c, s < 0 ? -36 : 1, -164, 35, 165, s < 0 ? [12, 2, 0, 0] : [2, 12, 0, 0], fade(c, s < 0 ? -36 : 1, 0, s < 0 ? -1 : 36, 0, '#FBE2A8', '#DDAE6A')); rr(c, s < 0 ? -30 : 7, -150, 23, 62, 7, 'rgba(255,255,255,0.32)'); }
  });
  signBoard(ctx, x, g - 200, 'LIFT', { h: 22, size: 12, colour: S.sign });
}

// The diving board on its stand, with a ladder up to it. It bends with you.
function board(ctx, S, dive) {
  const { ladderX: x, tip, deck } = POOL, sag = dive ? boardSag(dive) : 0;
  sprite(ctx, `diving-stand-${S.accent}`, x - 60, BOARD - 74, 100, deck - BOARD + 82, (c) => {
    c.translate(60 - x, 74 - BOARD); dot(c, x - 6, deck + 2, 46, alpha(SHADOW, 0.28), 5);
    for (const dx of [-42, -20]) rr(c, x + dx, BOARD - 60, 6, deck - BOARD + 60, 3, fade(c, x + dx, 0, x + dx + 6, 0, '#FFFFFF', '#B7BEDA')); for (let y = BOARD + 10; y < deck - 8; y += 20) rr(c, x - 40, y, 22, 5, 2.5, '#D5DAEC'); c.strokeStyle = '#E6EAF6'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 17, BOARD - 58); c.quadraticCurveTo(x + 6, BOARD - 62, x + 14, BOARD - 40); c.lineTo(x + 14, BOARD - 4); c.stroke();
    rr(c, x - 6, BOARD + 6, 26, deck - BOARD - 4, 7, fade(c, x - 6, 0, x + 20, 0, lighter(S.second, 0.4), S.second, darker(S.second, 0.14)));
  });
  ctx.lineCap = 'round'; for (const [dy, width, colour] of [[5, 11, darker(S.accent, 0.24)], [2, 9, '#FFFFFF']]) { ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(x - 34, BOARD + dy); ctx.quadraticCurveTo(x + 24, BOARD + dy - sag * 0.1, tip + 8, BOARD + dy + sag); ctx.stroke(); }
  ball(ctx, x + 8, BOARD + 9, 7, GOLD);
}

function lights(ctx, view, at, t, evening) {
  const much = 0.3 + 0.7 * evening; if (at !== 'seaside') { twinkles(ctx, 250, 60, 600, 40, t, much * 0.9); twinkles(ctx, 600, 40, view.width + 10, 74, t, much * 0.9); }
  if (evening <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'screen'; halo(ctx, POOL.liftX, 220, 170, '#FFC77E', 0.5 * evening); halo(ctx, POOL.judges, 280, 210, '#FFC77E', 0.4 * evening);
  // Lamps under the water.
  for (let k = 0; k < 4; k++) halo(ctx, 460 + k * 140, 500, 74, '#D6F8FF', 0.55 * evening); ctx.restore();
}

// ---- You, from the board to the water
const smooth = (f) => { const k = Math.max(0, Math.min(1, f)); return k * k * (3 - 2 * k); };
function diver(ctx, dive, look, t) {
  const half = TALL / 2;
  if (dive.stage === 'climb') { drawCharacter(ctx, look, { x: POOL.ladderX - 26, y: POOL.deck - 4 - smooth(dive.t) * (POOL.deck - BOARD - 4), height: TALL, facing: 1, pose: { phase: t * 9, walk: 0.5, breath: t } }); return; }
  if (dive.stage === 'walk') { drawCharacter(ctx, look, { x: POOL.ladderX - 26 + smooth(dive.t) * (POOL.tip - POOL.ladderX + 14), y: BOARD, height: TALL, facing: 1, pose: { phase: t * 9, walk: 0.7, breath: t } }); return; }
  if (dive.stage === 'bounce') {
    const up = hopHeight(dive), sag = boardSag(dive);
    drawCharacter(ctx, look, { x: POOL.tip - 12, y: BOARD + sag - up, height: TALL, facing: 1, pose: { breath: t, dance: up > 2 ? 0.6 : 0, crouch: sag / 26 } }); return;
  }
  const f = dive.stage === 'air' ? dive.t / airSecs(dive.power) : 1, x = POOL.tip - 12 + f * (POOL.lands - POOL.tip + 12);
  const turn = dive.turns * Math.PI * 2, reach = half * Math.abs(Math.cos(turn)) + 16 * Math.abs(Math.sin(turn)), mid = half + (reach - half) * f * f * f;
  let y = BOARD - heightAt(dive.power, dive.t) - mid;
  if (dive.stage === 'splash') {
    // Under, then up again with a smile (or a sore tummy).
    if (dive.t > 1.05) { const rise = smooth((dive.t - 1.05) / 0.5); waist(ctx, () => drawCharacter(ctx, { ...look, mood: dive.mark >= 7 ? 'glad' : dive.entry === 'flop' ? 'cross' : 'happy' }, { x: x + 26, y: POOL.water + 190 - rise * 92 + Math.sin(t * 3) * 2, height: TALL, facing: 1, pose: { breath: t, dance: dive.mark === 10 && dive.t > MARK_AT ? 1 : 0 } })); return; }
    const down = Math.min(1, dive.t / 0.45); y = POOL.water - mid + down * (mid + 64) - Math.max(0, dive.t - 0.45) * 40; if (dive.t > 0.95) return;
    ctx.save(); ctx.globalAlpha = 1 - 0.45 * down;
  } else ctx.save();
  ctx.translate(x, y); ctx.rotate(turn); drawCharacter(ctx, look, { x: 0, y: half, height: TALL, facing: 1, pose: { breath: t, stretch: 1, tuck: dive.curl ?? 0 } }); ctx.restore();
}
const waist = (ctx, paint) => { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, POOL.width, POOL.water + 2); ctx.clip(); paint(); ctx.restore(); };

const SPLASH = { neat: [34, 0.5, 120], wonky: [54, 1.1, 130], flop: [110, 2.3, 150], cannonball: [130, 1.9, 220] };
function splash(ctx, { t, entry, mark }) {
  const [n, wide, tall] = SPLASH[entry], next = scatter(171), x = POOL.lands, top = POOL.water;
  for (let i = 0; i < n; i++) {
    const vx = (next() - 0.5) * 130 * wide, vy = tall * (0.9 + next() * 0.9), r = 2 + next() * (entry === 'neat' ? 2.6 : 5), at = t - next() * 0.12, y = top - vy * at + 190 * at * at; if (at < 0 || y > top + 2) continue; dot(ctx, x + vx * at, y, r, next() < 0.5 ? '#FFFFFF' : '#BFECF8', r * 1.2);
  }
  // A crown of water, and rings going out.
  const crown = Math.sin(Math.min(1, t / 0.6) * Math.PI) * tall * 0.42; if (crown > 1) { ctx.fillStyle = 'rgba(236,250,255,0.85)'; ctx.beginPath(); const half = 26 * wide + 12; ctx.moveTo(x - half, top + 3); for (let k = 0; k <= 8; k++) { const px = x - half + (k / 8) * half * 2, up = crown * (0.5 + 0.5 * ((k * 5) % 3) / 2); ctx.quadraticCurveTo(px - half / 8, top - up * 1.2, px, top - up * 0.4); } ctx.lineTo(x + half, top + 3); ctx.closePath(); ctx.fill(); }
  ctx.lineWidth = 2.6; for (let k = 0; k < 3; k++) { const p = t * 0.9 - k * 0.22; if (p <= 0 || p > 1.3) continue; ctx.strokeStyle = `rgba(255,255,255,${0.85 * (1 - p / 1.3)})`; ctx.beginPath(); ctx.ellipse(x, top - 6, 20 + p * 90 * (0.7 + wide * 0.4), 3 + p * 5, 0, 0, Math.PI * 2); ctx.stroke(); }
  for (let k = 0; k < 12; k++) { const p = t * 0.7 + k * 0.09 - 0.1; if (p < 0.1 || p > 1) continue; dot(ctx, x + Math.sin(k * 2.7) * 30 * wide, top + 86 - p * 80, 2 + (k % 3) * 1.6, 'rgba(255,255,255,0.6)'); }
  if (mark === 10 && t > MARK_AT) for (let k = 0; k < 60; k++) { const p = ((t - MARK_AT) * 0.4 + next()) % 1; ctx.save(); ctx.translate(next() * POOL.width + Math.sin(t * 2 + k) * 14, -20 + p * 460); ctx.rotate(t * 3 + k); rr(ctx, -4, -2.6, 8, 5.2, 2, BULBS[k % 5]); ctx.restore(); }
}
