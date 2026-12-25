// Where every joint of a person is, for a walk, a mood, a dance or a yawn. Drawing only reads
// this, and so does anything a person carries, so a bag never comes away from its hand.
//
// Local space is 100 wide by 200 tall, feet on y=200, facing right and turned a little towards us:
// the near arm and leg are on the left, the far ones on the right. An angle of 0 hangs straight
// down; forwards (right) is negative.

const HIP = 122, THIGH = 34, SHIN = 34, UPPER = 23, FOREARM = 23;
const SHOULDERS = { near: [36.5, 75], far: [64, 75] };
const HIPS = { near: [43, HIP], far: [57, HIP] };

// Bouncy or gentle, depending on your mood (D149).
const GAITS = {
  bouncy: { hop: 5.5, leg: 0.44, arm: 0.52, knee: 1.1, nod: 0.06, hair: 0.14, squash: 0.03 },
  gentle: { hop: 1.2, leg: 0.25, arm: 0.17, knee: 0.6, nod: 0.02, hair: 0.04, squash: 0 },
};
export const gaitOf = (mood) => (mood === 'happy' || mood === 'glad' ? 'bouncy' : 'gentle');
// Diving (D154): curled up small with your arms round your knees, or stretched out long with your arms
// over your head. `pose.tuck` and `pose.stretch` run from 0 to 1.
const TUCK = { legFront: -1.95, legBack: -1.8, kneeFront: 2.35, kneeBack: 2.2, armFront: -0.75, armBack: -0.95, elbow: -0.55, bob: 0, squash: 0, head: 0.42, hair: -0.1 };
const STRETCH = { legFront: 0.04, legBack: -0.04, kneeFront: 0, kneeBack: 0, armFront: -2.95, armBack: -3.1, elbow: 0, bob: 0, squash: 0, head: -0.05, hair: 0.05 };
// Heads hang a little when you are tired, hungry, sad or cross.
const DROOP = { sleepy: 0.1, hungry: 0.07, cross: 0.05, sad: 0.12 };

// Turns for each joint. `bob` is how far the whole body is off its resting height; up is less.
export function poseAngles(pose, mood = 'happy') {
  const { phase = 0, walk = 0, breath = 0, dance = 0, tuck = 0, stretch = 0, crouch = 0 } = pose ?? {};
  if (crouch) return crouched(poseAngles({ phase, walk, breath, dance }, mood), crouch);
  if (tuck || stretch) return dived(poseAngles({ phase, walk, breath, dance }, mood), stretch, tuck);
  const gait = GAITS[gaitOf(mood)], step = Math.sin(phase), rise = Math.abs(Math.cos(phase));
  const sway = step * 0.35 * dance;
  return {
    legFront: step * gait.leg * walk, legBack: -step * gait.leg * walk,
    // The knee of the leg that is coming forwards bends, to clear the ground.
    kneeFront: Math.max(0, -Math.cos(phase)) * gait.knee * walk, kneeBack: Math.max(0, Math.cos(phase)) * gait.knee * walk,
    // Dancing (D128): both arms up and out in a V, clear of your head, swaying with the beat.
    armFront: 0.14 - step * gait.arm * walk * (1 - dance) + Math.sin(breath) * 0.02 + 2.3 * dance + sway,
    armBack: -0.1 + step * gait.arm * walk * (1 - dance) - 2.35 * dance + sway,
    elbow: -(0.2 + gait.arm * 0.8 * walk) * (1 - dance),
    // Legs apart are shorter, so the body sinks to keep a foot on the ground.
    bob: (THIGH + SHIN) * (1 - Math.cos(step * gait.leg * walk)) - rise * (gait.hop * walk + 7 * dance) - Math.sin(breath) * 0.5,
    squash: (1 - rise) * gait.squash * Math.max(walk, dance),
    head: Math.sin(phase * 2 - 0.7) * gait.nod * walk + step * 0.08 * dance + (DROOP[mood] ?? 0) + Math.sin(breath * 0.5) * 0.012,
    hair: Math.sin(phase * 2 - 1.4) * gait.hair * walk + Math.sin(breath * 0.7) * 0.012,
  };
}

// Knees bent on the board, about to spring.
const crouched = (a, f) => { const bend = 0.62 * f; return { ...a, legFront: -bend, legBack: -bend * 0.9, kneeFront: bend * 2, kneeBack: bend * 1.8, armFront: 0.5 * f, armBack: 0.35 * f, bob: (THIGH + SHIN) * (1 - Math.cos(bend)), head: a.head }; };
const dived = (a, stretch, tuck) => Object.fromEntries(Object.entries(a).map(([k, v]) => { const long = v + (STRETCH[k] - v) * stretch; return [k, long + (TUCK[k] - long) * tuck]; }));

const along = ([x, y], turn, long) => [x - Math.sin(turn) * long, y + Math.cos(turn) * long];
const between = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
// The elbow of an arm whose hand is at `hand`, bent out to one side.
function elbowFor(from, hand, side) {
  const dx = hand[0] - from[0], dy = hand[1] - from[1], d = Math.min(Math.hypot(dx, dy) || 1, UPPER + FOREARM - 0.1);
  const out = Math.sqrt(Math.max(0, UPPER * UPPER - (d / 2) ** 2)) * side, l = Math.hypot(dx, dy) || 1;
  return [from[0] + (dx / l) * (d / 2) - (dy / l) * out, from[1] + (dy / l) * (d / 2) + (dx / l) * out];
}

// What the hands do while you stand still in a mood: a hand on a rumbling tummy, hands on hips, a
// hand over a yawn.
const GESTURES = {
  hungry: { near: [[53, 103], 1] },
  cross: { near: [[37, 112], 1], far: [[65, 112], -1] },
  yawn: { far: [[67, 53], -1] },
};

// Every joint in local space, before `bob`. `busy` hands are carrying something, so they stay down;
// `hold` is a point both hands are on, such as a trolley's handle, even while walking.
export function jointsOf(pose, mood = 'happy', { busy = false, yawn = 0, hold = null } = {}) {
  const a = poseAngles(pose, mood), at = {};
  for (const [side, arm, leg, knee] of [['near', 'armFront', 'legFront', 'kneeFront'], ['far', 'armBack', 'legBack', 'kneeBack']]) {
    const shoulder = SHOULDERS[side], hip = HIPS[side];
    let elbow = along(shoulder, a[arm], UPPER), hand = along(elbow, a[arm] + a.elbow, FOREARM);
    const still = busy ? 0 : Math.max(0, 1 - (pose?.walk ?? 0) * 2.5) * (1 - (pose?.dance ?? 0));
    for (const [name, much] of [[mood, still * (1 - yawn)], ['yawn', still * yawn]]) {
      const gesture = GESTURES[name]?.[side];
      if (!gesture || !much) continue;
      const bent = elbowFor(shoulder, gesture[0], gesture[1]);
      elbow = between(elbow, bent, much); hand = between(hand, gesture[0], much);
    }
    if (hold) { elbow = elbowFor(shoulder, hold, 1); hand = hold; }
    const bend = along(hip, a[leg], THIGH);
    at[side] = { shoulder, elbow, hand, hip, knee: bend, foot: along(bend, a[leg] + a[knee], SHIN), sole: (a[leg] + a[knee]) * 0.7 };
  }
  return { ...at, turn: a };
}
