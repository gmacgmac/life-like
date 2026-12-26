// Rae's story (D159): who is waiting on the street with a gold star, talking to them, the scenes
// people act out, the toy shop, the scooter, and the memory book on the phone. Installed by game.js;
// the street, the post office and the phone reach it through core. The rules are in engine/story.js.

import { CAST, COMING } from '../../../data/story.js';
import { TOYS } from '../../../data/toys.js';
import { EMPTY_SHOP, OWN_SHOP } from '../../../data/parcels.js';
import {
  offered, missionsOf, missionOf, nextMission, begin, finish, isReady, cluesFor, wrongAbout, takeToy, postedFree, keptOne, buyScooter,
  ownsShop, ownsScooter, giveFussy, stillWants, GUESTS, askGuest, favouriteOf, dishFor, cookFor, progressWords, SCOOTER_PRICE, LETTERS_TO_POST,
} from '../story.js';
import { clearOfDoors } from '../street.js';
import { roomWidth } from '../homes.js';
import { seasonOn, showerAt } from '../seasons.js';
import { money } from '../catalogue.js';
import { beep, chime, takeBeep, tillDone } from '../audio.js';
import { STREET } from '../../art/street.js';
import { CLOSE, WIDER, closeUp, drawActors, drawLine, drawMissionDone, drawMemoryBook, drawToyShop } from '../../ui/story.js';
import { drawRider, drawForSale } from '../../art/story.js';

const APART = 96, WALK = 210;
const hugGap = (them) => ((CAST[them].look.height ?? 1) < 0.85 ? 34 : 60);   // so both faces can be seen
const BESIDE = 140;             // how far from the front they wait, clear of its door
const RIDING = 1.6;             // how much faster than walking the scooter is
const MOMENT = 0.35;            // before Enter is listened to, so one press is one line

export function installStoryScene(core) {
  const { g, ctx, input, VIEW, say, clamp } = core;
  const who = () => g.character?.id;
  const on = () => g.story?.on ?? null;
  const doing = (id) => on()?.id === id;
  const enter = () => input.tapped('Enter') || input.tapped('Space');
  const waitingMission = () => (on() ? missionOf(who(), on().id) : offered(g.story, who(), g.reputation));

  // Who has something to say to you, and where: whoever the mission is about, or everyone still to be
  // asked to the party, each back where you first met them.
  const spotOf = (guest) => missionsOf(who()).find((m) => m.who === guest);
  function waitingPeople() {
    const m = waitingMission();
    if (!m) return [];
    if (!doing('party')) return [{ story: m.id, who: m.who, street: m.street, beside: m.beside }];
    return GUESTS.filter((w) => !on().asked.includes(w)).map((w) => ({ story: m.id, who: w, street: spotOf(w).street, beside: spotOf(w).beside }));
  }
  // The empty shop is only scenery until your last mission; then you can buy it, and it becomes yours.
  function dressShop(street) {
    const front = street.fronts.find((f) => f.name === EMPTY_SHOP || f.kind === OWN_SHOP.kind);
    if (!front || front.name === OWN_SHOP.name) return;
    if (ownsShop(g.story)) Object.assign(front, OWN_SHOP);
    else front.kind = doing('shop') ? OWN_SHOP.kind : undefined;
  }
  function placeStoryPeople(street) {
    dressShop(street);
    const here = waitingPeople().filter((p) => p.street === (street.id ?? 'home')), now = street.people.filter((p) => p.story);
    for (const p of now) if (Math.abs(p.x - g.player.x) > 8) p.facing = Math.sign(g.player.x - p.x);
    const key = (list) => list.map((p) => p.story + p.who).join();
    if (key(now) === key(here)) return;
    street.people = street.people.filter((p) => !p.story);
    for (const h of here) {
      const front = street.fronts.find((f) => f.name === h.beside) ?? street.fronts.find((f) => f.kind === OWN_SHOP.kind);
      // Whichever side of the door has the most room from the others who stand and wait.
      const room = (at) => Math.min(...street.people.filter((p) => !p.speed).map((p) => Math.abs(p.x - at)), 200);
      const x = [BESIDE, -BESIDE].map((d) => clearOfDoors(street, front.doorX + d)).sort((a, b) => room(b) - room(a))[0];
      street.people.push({ story: h.story, who: h.who, look: 0, missing: [], wants: [], x, home: x, target: x, facing: -1, speed: 0,
        phase: 0, walk: 0, breath: 0, eagerness: 1, money: 0, patience: 3, mood: null, moodT: 0, bought: [] });
    }
  }
  const storyLook = (person) => CAST[person.who].look;
  const wrongToy = () => doing('present') && on().held && !isReady(on());

  const READY_WORDS = { present: 'Is that for me?', freepost: 'Five letters! Well, well!', scooter: 'Is that... my scooter?!', grumble: 'Hmm. Hmm! Come here, you.', shop: 'Your shop! Shall we open it?' };
  const READY_PROMPT = { present: 'to give her the present', freepost: 'to tell him', scooter: 'to give the scooter back', shop: 'to open your shop' };
  function storySpeech(person) {
    if (!on()) return person.who === 'neighbour' ? 'Oi! YOU! Parcel girl!' : 'Rae? Can I talk to you?';
    if (isReady(on())) return READY_WORDS[on().id];
    return {
      present: () => (wrongToy() ? 'Ooh, is that it?' : 'Have you found my present?'),
      freepost: () => `${on().sent} of ${LETTERS_TO_POST} posted so far`,
      scooter: () => 'I do miss my scooter...',
      grumble: () => 'Well? Have you got my things?',
      shop: () => 'Have you got the £1,000 yet?',
      party: () => (person.who === 'neighbour' ? 'What is it NOW?' : 'Hello again, Rae!'),
    }[on().id]();
  }
  const storyPrompt = () => `Press Enter ${doing('party') ? 'to ask them to the party' : (isReady(on()) && READY_PROMPT[on().id]) || 'to talk'}`;

  // People act it out right where they are. `then` runs after the last line.
  function play(person, beats, then) {
    const right = g.player.x > person.x ? 1 : -1;
    g.toast = null;
    g.scene = { back: g.state, who: person.who, close: CLOSE, side: right, meX: g.player.x, themX: person.x, near: APART,
      beats, i: -1, t: 0, me: 'happy', them: 'happy', walk: 1, zoom: 0, then, toy: on()?.held ?? null };
    g.state = 'scene';
    nextBeat();
  }
  function nextBeat() {
    const s = g.scene, beat = s.beats[s.i + 1];
    if (!beat) { s.then(); return; }
    Object.assign(s, { fx: null, tears: null }, beat, { i: s.i + 1, t: 0 });
    if (beat.fx) chime(beat.fx === 'hearts' ? [523, 659, 784] : [660, 880, 1100]);
    else beep({ freq: beat.by === 'me' ? 520 : 430, length: 0.07, type: 'triangle', gain: 0.03 });
  }
  function leaveScene() {
    const s = g.scene;
    Object.assign(g.player, { x: s.meX, facing: s.meX < s.themX ? 1 : -1, walk: 0 });
    g.state = s.back;
    g.scene = null;
  }

  function updateScene(dt) {
    const s = g.scene;
    s.t += dt;
    s.zoom += (s.close - s.zoom) * Math.min(1, dt * 3);
    if (s.done) {
      if (s.t > 0.8 && enter()) { leaveScene(); say(nextWords(), 4); }
      return;
    }
    const goal = s.themX + s.side * (s.hug ? hugGap(s.who) : s.near), gap = goal - s.meX;
    s.walk = Math.abs(gap) > 3 ? 1 : 0;
    s.meX = s.walk ? s.meX + Math.sign(gap) * Math.min(Math.abs(gap), WALK * dt) : goal;
    if (s.back === 'home') return void (!s.walk && s.t > MOMENT && enter() && nextBeat());
    if (g.street) {
      const want = clamp((s.middle ?? (s.meX + s.themX) / 2) - VIEW.width / 2, 0, Math.max(0, g.street.width - VIEW.width));
      g.camera += (want - g.camera) * Math.min(1, dt * 5);
      g.view.camera = g.camera;
    }
    if (!s.walk && s.t > MOMENT && enter()) nextBeat();
  }
  const nextWords = () => {
    const next = nextMission(g.story, who());
    if (!next) return 'Go into your shop to pack your first parcels! S hops on your scooter.';
    return g.reputation >= next.needs ? 'Somebody else is waiting for you. Look for the gold star!' : `The next mission starts at ${next.needs} reputation. Keep being kind!`;
  };

  // The last scene. Kept before anybody acts it out, so a refresh in the middle never loses it.
  const allDone = () => { Object.assign(g.scene, { done: true, t: 0 }); chime([523, 659, 784, 1047], 120); };
  const putRight = () => { const out = finish(g.story, g.reputation, seasonOn(g.day)); g.scene.won = out.reputation - g.reputation; Object.assign(g, out); };
  const setOn = (now) => { g.story = { ...g.story, on: now }; };

  function talk(person) {
    const m = missionOf(who(), person.story);
    if (!on()) {
      // What they ask for is chosen before they speak, so that they can tell you.
      const next = begin(g.story, m.id, Math.random);
      const extra = ({
        present: () => cluesFor(next.on.toy),
        grumble: () => stillWants(next.on).map((w) => w.say),
        party: () => [`And my favourite is ${favouriteOf(next.on, 'girl').name.toLowerCase()}!`],
      }[m.id]?.() ?? []).map((line) => ({ by: 'them', say: line }));
      play(person, [...m.hello, ...extra], () => {
        g.story = next;
        leaveScene();
        chime([660, 880]);
        say(`⭐ A new mission: ${m.name}!`, 4);
      });
    } else if (isReady(on())) {
      open(person, m);
    } else if (wrongToy()) {
      play(person, [{ by: 'me', say: 'Is this the one?', me: 'happy', them: 'happy', show: 'toy' },
        { by: 'them', say: `Aw, that's lovely! But ${wrongAbout(on())}.`, them: 'sad' },
        { by: 'me', say: "I'll swap it. I won't give up!", me: 'happy' }], leaveScene);
    } else if (m.id === 'grumble') giveGrumble(person);
    else if (m.id === 'party') {
      play(person, [{ by: 'me', say: "I'm having a sorry party at my home. Will you come?", me: 'happy', them: person.who === 'neighbour' ? 'cross' : 'happy' },
        { by: 'them', say: COMING[person.who], them: person.who === 'neighbour' ? 'calm' : 'glad' },
        { by: 'them', say: `My favourite is ${favouriteOf(on(), person.who).name.toLowerCase()}!`, them: 'happy', me: 'glad' }], () => {
        setOn(askGuest(on(), person.who));
        leaveScene();
        const left = GUESTS.length - on().asked.length;
        say(left ? `They're coming! ${left} more to ask` : 'Everybody is coming! Now cook for them at home', 4);
      });
    } else {
      const again = { shop: () => ['A thousand pounds is a lot. But look how far you have come!'], present: () => cluesFor(on().toy), freepost: () => [on().sent ? `That's ${on().sent}. Keep going!` : 'Take a letter from someone, and post it for nothing.'], scooter: () => ['The second-hand shop is on your own street, isn’t it?'] }[m.id]();
      play(person, again.map((line) => ({ by: 'them', say: line, them: 'calm' })), leaveScene);
    }
  }

  // The last scene of a mission. The shop's has everyone there, on the pavement in front of it.
  const GROUP = 260;
  function open(person, m) {
    play(person, m.scene, allDone);
    if (m.others) {
      const s = g.scene, front = g.street.fronts.find((f) => f.kind === OWN_SHOP.kind), middle = Math.max(420, front.doorX);
      Object.assign(s, { close: WIDER, side: -1, near: GROUP, middle, themX: middle + GROUP / 2, balloons: true, others: m.others.map(([w, dx]) => ({ who: w, x: middle + dx })) });
    }
    putRight();
  }
  function grandOpening() {
    dressShop(g.street);
    placeStoryPeople(g.street);
    talk(g.street.people.find((p) => p.story === 'shop'));
  }

  // He looks at whatever you have brought, one thing at a time.
  function giveGrumble(person) {
    const out = giveFussy(on(), g.stock, g.purse), beats = [];
    for (const w of out.took) beats.push({ by: 'them', say: `Let me see. ${w.variant}... Hmm. That is RIGHT. Here's your money.`, them: 'calm', me: 'glad' });
    if (out.wrong) beats.push({ by: 'them', say: `WRONG! That is NOT what I said! I said: ${out.wrong.say}`, them: 'cross', me: 'sad' });
    if (!beats.length) beats.push(...stillWants(on()).map((w) => ({ by: 'them', say: w.say, them: 'cross' })));
    play(person, beats, () => { leaveScene(); if (isReady(on())) talk(person); });
    Object.assign(g, { stock: out.stock, purse: out.purse, budget: out.purse });
    setOn(out.on);
  }

  // ---- The sorry party, in the empty part of your own room
  // Cooking somebody's favourite puts it on the party table, not in your tummy.
  const partyDish = (recipe) => dishFor(on(), recipe.id);
  function cookForParty(recipe) {
    const guest = partyDish(recipe);
    setOn(cookFor(on(), guest));
    say(isReady(on()) ? '🎉 Everything is ready! Go to your front door to start the party' : `🎉 ${recipe.name} for ${CAST[guest].name}! ${on().cooked.length} of ${GUESTS.length} dishes`, 4);
  }
  const partyReady = () => doing('party') && isReady(on());
  function startParty() {
    const m = missionOf(who(), 'party'), middle = Math.min(1560, roomWidth(g.home) - VIEW.width / 2), feast = GUESTS.map((w) => favouriteOf(on(), w).needs);
    g.toast = null;
    g.homeUi.camera = middle - VIEW.width / 2;
    g.scene = { back: 'home', who: m.hug, close: WIDER, side: -1, middle, meX: middle - 200, themX: middle + 122, near: 236, beats: m.scene, i: -1, t: 0,
      me: 'happy', them: 'cross', walk: 1, zoom: 0, then: allDone, feast, others: m.others.map(([w, dx]) => ({ who: w, x: middle + dx })) };
    g.state = 'scene';
    putRight();
    nextBeat();
  }

  // ---- The toy shop, open for the present
  const toyShopOpen = () => doing('present');
  function openToyShop() {
    g.toys = { index: Math.max(0, TOYS.findIndex((x) => x.id === on().held)), say: on().held ? 'Was it the wrong one? Swap it for nothing!' : 'Hello! What are we looking for?' };
    g.toast = null;
    g.state = 'toyshop';
  }
  function updateToyShop() {
    const shop = g.toys, n = TOYS.length;
    if (input.tapped('Escape') || input.tapped('Backspace')) { g.toys = null; g.state = 'street'; return; }
    const step = (input.tapped('ArrowRight') ? 1 : 0) - (input.tapped('ArrowLeft') ? 1 : 0) + (input.tapped('ArrowDown') ? 4 : 0) - (input.tapped('ArrowUp') ? 4 : 0);
    if (step) { shop.index = (shop.index + step + n) % n; beep({ freq: 480, length: 0.04, type: 'triangle', gain: 0.03 }); }
    if (!enter()) return;
    const out = takeToy(g.purse, on(), TOYS[shop.index].id);
    if (out.why === 'yours') { shop.say = 'You have this one. Take it to her!'; return; }
    if (!out.ok) { shop.say = `You need ${money(out.short)} more. A job pays!`; beep({ freq: 220, length: 0.18, type: 'sawtooth', gain: 0.04 }); return; }
    Object.assign(g, { purse: out.purse, budget: out.purse, story: { ...g.story, on: out.on } });
    tillDone();
    shop.say = out.price ? 'All wrapped up! Is it the right one? Take it to her and see.' : 'Swapped! Take it to her and see.';
  }

  // ---- The scooter, outside the second-hand shop until you buy it back
  const scooterForSale = () => doing('scooter') && !on().scooter;
  function askScooter(sell) {
    g.confirm = {
      title: 'Your old scooter!', back: 'street',
      body: `It's £${SCOOTER_PRICE}. You have ${money(g.purse)}.`,
      keys: `Enter  buy it back     ${g.stock.length ? 'S  sell my things     ' : ''}Esc  leave`,
      yes: () => {
        g.state = 'street';
        const out = buyScooter(g.purse, on());
        if (!out.ok) { say(`You need ${money(out.short)} more. Work, trade and save up!`, 3.5); return; }
        Object.assign(g, { purse: out.purse, budget: out.purse, story: { ...g.story, on: out.on } });
        tillDone();
        say('Vroom! Your old scooter! Ride it to your old boss, by the station.', 4);
      },
      alt: g.stock.length ? [{ code: 'KeyS', run: sell }] : [],
    };
    g.state = 'confirm';
  }
  // Once it is hers to keep, S hops on and off.
  let hopped = false;
  const riding = () => ((doing('scooter') && on().scooter) || (hopped && ownsScooter(g.story))) && g.state !== 'scene';
  function hopOnScooter() {
    if (!ownsScooter(g.story)) return;
    hopped = !hopped;
    beep(hopped ? { freq: 340, length: 0.16, type: 'triangle', gain: 0.05 } : { freq: 240, length: 0.1, type: 'triangle', gain: 0.04 });
  }

  // ---- The memory book
  function memoryView() {
    const all = missionsOf(who()), waiting = waitingMission();
    return {
      look: g.character.look, index: g.phone.index, goal: goalWords(),
      missions: all.map((mission, i) => ({ mission, photo: g.story.photos[mission.id], done: i < g.story.done.length, on: on()?.id === mission.id, waiting: waiting?.id === mission.id, next: i === g.story.done.length })),
    };
  }
  function memoryApp(ph) {
    const n = missionsOf(who()).length, step = (input.tapped('ArrowRight') ? 1 : 0) - (input.tapped('ArrowLeft') ? 1 : 0) + (input.tapped('ArrowDown') ? 2 : 0) - (input.tapped('ArrowUp') ? 2 : 0);
    ph.index = (ph.index + step + n) % n;
  }
  const WHERE = { home: 'on your own street', high: 'on the High Street' };
  function goalWords() {
    if (on()) return progressWords(on());
    const m = waitingMission();
    if (m && !core.peopleOut()) return 'Somebody wants to see you. Look for the gold star in the morning!';
    return m ? `Somebody is waiting for you ${WHERE[m.street]}, by the ${m.beside.toLowerCase()}. Look for the gold star!` : null;
  }

  // Beside the second-hand shop's door with its price on, so you can see what you are saving for.
  function drawScooterForSale(pen) {
    const front = scooterForSale() && g.street.fronts.find((f) => f.kind === 'secondhand');
    if (front) drawForSale(pen, front.doorX + 128 - g.view.camera, STREET.groundY + 6, money(SCOOTER_PRICE), g.clock);
  }

  Object.assign(core, {
    grandOpening, hopOnScooter,
    partyDish, cookForParty, partyReady, startParty, placeStoryPeople, storyLook, storySpeech, storyPrompt, talkStory: talk, goalWords, toyShopOpen, openToyShop, scooterForSale, askScooter, drawScooterForSale, riding,
    hasStory: () => missionsOf(who()).length > 0, memoryView, memoryApp,
    drawRiding: (pen, look, x) => drawRider(pen, look, x, STREET.groundY + 16, { facing: g.player.facing, roll: g.player.x / 15, breath: g.player.breath }),
    storySpeed: () => (g.state === 'street' && riding() ? RIDING : 1),
    // Free post (D159): the postmaster gives the stamps, and nobody pays you.
    freePost: () => doing('freepost') && !isReady(on()),
    postedFree: () => { g.story = { ...g.story, on: postedFree(on()) }; },
    keptLetter: () => { if (doing('freepost')) g.story = { ...g.story, on: keptOne(on()) }; },
    lettersPosted: () => (doing('freepost') ? on().sent : 0),
    drawActors: (pen) => drawActors(pen, { s: g.scene, me: { ...core.myLook(), feel: null }, them: CAST[g.scene.who].look, ...stage(), t: g.clock }),
  });

  const HOME_GROUND = 432;   // the same feet as walking round your home
  function stage() { return g.scene.back === 'home' ? { ground: HOME_GROUND, camera: g.homeUi.camera } : { ground: STREET.groundY, camera: g.view.camera }; }
  const air = () => ({ season: seasonOn(g.day), time: g.time, shower: showerAt(g.day, g.time), t: g.clock });
  return {
    update: { scene: updateScene, toyshop: updateToyShop },
    draw: {
      scene: () => {
        const s = g.scene;
        const { ground, camera } = stage(), middle = (s.middle ?? (s.meX + s.themX) / 2) - camera;
        const at = closeUp(ctx, s.zoom, middle, ground, s.back === 'home' ? core.drawHomeScene : core.drawStreetScene);
        if (s.done) drawMissionDone(ctx, VIEW, { mission: missionOf(who(), g.story.done.at(-1)), look: g.character.look, photo: g.story.photos[g.story.done.at(-1)], won: s.won, t: s.t });
        else drawLine(ctx, VIEW, { s, ground, camera, at });
      },
      toyshop: () => drawToyShop(ctx, VIEW, { index: g.toys.index, words: g.toys.say, held: on().held, clues: cluesFor(on().toy), look: core.myLook(), purse: g.purse, t: g.clock, air: air() }),
    },
    click: {},
  };
}
