// Rae's story (D159): six missions, each putting right something she did when she kept the parcels.
// `needs` is the reputation that starts it. Whoever is waiting stands `beside` a front on one of the
// streets. A scene is a list of beats: `by` says who speaks, `me`, `them` and `all` (everyone else there) are faces, and a face, a
// distance (`near`) or something shown (`show`) stays as it is until a later beat changes it.

export const REPUTATION_FOR_MISSION = 20;

// What each guest says when you ask them to the sorry party.
export const COMING = {
  postmaster: "A party? I'll bring my dancing shoes!",
  boss: "For me too? I'd love to come!",
  neighbour: 'A party. Hmph. ...What time?',
};

// The people she let down. `tall` is how big they are beside a grown-up.
export const CAST = {
  girl: { name: 'the birthday girl', look: { skin: 'tan', hair: 'black', hairStyle: 'braids', top: 'dress', topColour: 'rose', trimColour: 'white', legs: 'leggings', legColour: 'cream', shoes: 'flat', shoeColour: 'pink', height: 0.72, build: 1, extras: [] } },
  postmaster: { name: 'the postmaster', look: { skin: 'deep', hair: 'grey', hairStyle: 'quiff', top: 'jacket', topColour: 'red', trimColour: 'white', legs: 'trousers', legColour: 'navy', shoes: 'shoe', shoeColour: 'black', height: 1.03, build: 1.1, extras: ['glasses'], extraColour: 'navy', badge: 'letter' } },
  boss: { name: 'your old boss', look: { skin: 'fair', hair: 'ginger', hairStyle: 'bun', top: 'jacket', topColour: 'olive', trimColour: 'mustard', legs: 'jeans', legColour: 'denim', shoes: 'boot', shoeColour: 'brown', height: 1.02, build: 1.04, extras: ['scarf', 'hoop'], extraColour: 'mustard' } },
  neighbour: { name: 'Mr Grumble', look: { skin: 'porcelain', hair: 'white', hairStyle: 'crop', top: 'coat', topColour: 'burgundy', trimColour: 'navy', legs: 'trousers', legColour: 'charcoal', shoes: 'shoe', shoeColour: 'black', height: 0.96, build: 1.12, extras: ['glasses', 'scarf'], extraColour: 'navy' } },
};

export const STORY = {
  rae: [
    {
      id: 'present', name: 'The birthday present', needs: -30, who: 'girl', street: 'home', beside: 'Cafe',
      goal: 'Find her present in the toy shop on the High Street, then bring it to her',
      hello: [
        { by: 'them', say: 'Are you Rae? It was my birthday... and my present never came.', them: 'sad', me: 'happy' },
        { by: 'me', say: 'Oh no. That was me. I kept it, and I am so sorry.', me: 'sad' },
        { by: 'me', say: "I'll find you the very same one. What was it?" },
        { by: 'them', say: "I don't know! But I had one tiny peek...", them: 'calm' },
      ],
      scene: [
        { by: 'me', say: 'This is for you. Sorry it is so late!', me: 'happy', them: 'calm', show: 'box' },
        { by: 'them', say: 'For me? Can I open it now?', them: 'happy' },
        { by: 'them', say: "It's the very same one! You found it!", them: 'glad', me: 'glad', show: 'toy', fx: 'sparkles' },
        { by: 'them', say: 'This is my best birthday ever!', hug: true, fx: 'hearts', tears: 'me' },
      ],
    },
    {
      id: 'freepost', name: 'Free post', needs: 0, who: 'postmaster', street: 'home', beside: 'Post office',
      goal: 'Post five letters for no money. The stamps are free',
      hello: [
        { by: 'them', say: 'Rae! You used to keep what was not yours.', them: 'cross', me: 'sad' },
        { by: 'me', say: "I don't any more. Let me show you!", me: 'happy' },
        { by: 'them', say: 'Hmm. Post five letters for people, and take no money for it.', them: 'calm' },
        { by: 'them', say: "I'll give you the stamps. But keep even ONE letter, and we start again!" },
      ],
      scene: [
        { by: 'them', say: 'Five letters, all sent! And you kept nothing.', them: 'happy', me: 'happy', show: 'letters' },
        { by: 'them', say: 'One was for my mum. She rang me up, so happy she cried!', tears: 'them' },
        { by: 'me', say: 'It feels much nicer than keeping them.', me: 'glad' },
        { by: 'them', say: "I'm proud of you, Rae.", them: 'glad', hug: true, fx: 'hearts' },
      ],
    },
    {
      id: 'scooter', name: 'The lost scooter', needs: 50, who: 'boss', street: 'high', beside: 'Station',
      goal: 'Buy your old scooter back from the second-hand shop (£40), and bring it here',
      hello: [
        { by: 'them', say: 'Well, well. My old parcel girl!', them: 'cross', me: 'happy' },
        { by: 'them', say: 'The day you left, my best scooter went too. I loved that scooter.', them: 'sad' },
        { by: 'me', say: 'I sold it to the second-hand shop. I am really sorry.', me: 'sad' },
        { by: 'me', say: "I'll get it back for you. I promise.", me: 'happy' },
      ],
      scene: [
        { by: 'me', say: 'Beep beep! Look who is home!', me: 'glad', them: 'calm', show: 'scooter' },
        { by: 'them', say: 'My scooter! You even polished it!', them: 'glad', fx: 'sparkles', tears: 'them' },
        { by: 'me', say: 'I should never have taken it. Sorry, boss.', me: 'calm' },
        { by: 'them', say: 'Come here, you. All forgiven!', me: 'glad', hug: true, fx: 'hearts' },
      ],
    },
    {
      id: 'grumble', name: 'The angry neighbour', needs: 75, who: 'neighbour', street: 'home', beside: 'Corner shop',
      hello: [
        { by: 'them', say: 'YOU! You had my parcel! I waited in ALL WEEK!', them: 'cross', me: 'sad' },
        { by: 'me', say: 'I am so sorry, Mr Grumble. Can I get you anything?', me: 'sad' },
        { by: 'them', say: 'Hmph. Three things. And they must be EXACTLY right!', them: 'cross' },
      ],
      scene: [
        { by: 'them', say: 'Three things. Three RIGHT things.', them: 'calm', me: 'happy' },
        { by: 'them', say: 'Nobody ever listens to what I say. But you did.', them: 'sad' },
        { by: 'me', say: "I'm listening now. And I'm sorry about your parcel.", me: 'calm' },
        { by: 'them', say: "Bah! I'm not crying. It's the snow. Or the sun. Or something.", them: 'glad', tears: 'them' },
        { by: 'them', say: 'One hug. ONE. And tell nobody!', me: 'glad', hug: true, fx: 'hearts' },
      ],
    },
    {
      id: 'party', name: 'The sorry party', needs: 90, who: 'girl', street: 'home', beside: 'Cafe',
      hello: [
        { by: 'them', say: 'Rae! Everybody is talking about you. Nice things!', them: 'glad', me: 'happy' },
        { by: 'them', say: "Let's have a party! A sorry party, for everyone you let down!" },
        { by: 'me', say: "At my home? I'll cook everybody their favourite!", me: 'glad' },
        { by: 'them', say: 'Yes! You ask the others. I bet they all say yes!', them: 'happy' },
      ],
      // Who is there besides the one you hug, and how far from the middle they stand.
      hug: 'neighbour', others: [['boss', -318], ['girl', -226], ['postmaster', 236]],
      scene: [
        { by: 'neighbour', say: 'Hmph. I only came for the food.', them: 'cross', me: 'happy', all: 'happy' },
        { by: 'me', say: "Everybody... I kept your parcels, and I hurt you. I'm really sorry.", me: 'sad', all: 'calm', them: 'calm' },
        { by: 'girl', say: 'We know, silly! That is why we all came!', all: 'glad', me: 'happy' },
        { by: 'boss', say: 'You put it right, one by one. That takes a big heart.' },
        { by: 'postmaster', say: 'Three cheers for Rae! Hip hip...', me: 'glad', fx: 'sparkles', tears: 'me' },
        { by: 'neighbour', say: 'HOORAY! There. I said it. Now come here!', them: 'glad', hug: true, fx: 'hearts' },
      ],
    },
    {
      id: 'shop', name: "Rae's Parcels opens", title: 'Your very own shop!', needs: 100, who: 'boss', street: 'high', beside: 'Empty shop',
      hello: [
        { by: 'them', say: 'Rae! Do you see this empty shop?', them: 'happy', me: 'happy' },
        { by: 'them', say: 'This town needs somebody to take its parcels. Somebody we trust.' },
        { by: 'me', say: 'You mean... me? My own shop?', me: 'glad' },
        { by: 'them', say: "It costs £1,000. Save up, and I'll be first at the door!", them: 'glad' },
      ],
      others: [['postmaster', -330], ['girl', -238], ['neighbour', 236]],
      scene: [
        { by: 'boss', say: "Everybody ready? Three, two, one...", them: 'happy', me: 'happy', all: 'happy' },
        { by: 'girl', say: "RAE'S PARCELS IS OPEN!", all: 'glad', them: 'glad', me: 'glad', fx: 'sparkles' },
        { by: 'neighbour', say: 'Hmph. Took you long enough. Well done, Rae.' },
        { by: 'postmaster', say: 'You kept parcels once. Now everyone brings you theirs!' },
        { by: 'boss', say: 'And a boss needs a scooter. This one is yours, for ever.', show: 'gift', fx: 'sparkles' },
        { by: 'me', say: "Thank you! I'll never let you down again.", hug: true, fx: 'hearts', tears: 'me' },
      ],
    },
  ],
};
