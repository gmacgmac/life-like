// Rae's story (D159): six missions, each putting right something she did when she kept the parcels.
// `needs` is the reputation that starts it. Whoever is waiting stands `beside` a front on one of the
// streets. A scene is a list of beats: `by` says who speaks, `me` and `them` are faces, and a face, a
// distance (`near`) or something shown (`show`) stays as it is until a later beat changes it.

export const REPUTATION_FOR_MISSION = 20;

// The people she let down. `tall` is how big they are beside a grown-up.
export const CAST = {
  girl: { name: 'the birthday girl', look: { skin: 'tan', hair: 'black', hairStyle: 'braids', top: 'dress', topColour: 'rose', trimColour: 'white', legs: 'leggings', legColour: 'cream', shoes: 'flat', shoeColour: 'pink', height: 0.72, build: 1, extras: [] } },
  postmaster: { name: 'the postmaster', look: { skin: 'deep', hair: 'grey', hairStyle: 'quiff', top: 'jacket', topColour: 'red', trimColour: 'white', legs: 'trousers', legColour: 'navy', shoes: 'shoe', shoeColour: 'black', height: 1.03, build: 1.1, extras: ['glasses'], extraColour: 'navy', badge: 'letter' } },
  boss: { name: 'your old boss', look: { skin: 'fair', hair: 'ginger', hairStyle: 'bun', top: 'jacket', topColour: 'olive', trimColour: 'mustard', legs: 'jeans', legColour: 'denim', shoes: 'boot', shoeColour: 'brown', height: 1.02, build: 1.04, extras: ['scarf', 'hoop'], extraColour: 'mustard' } },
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
  ],
};
