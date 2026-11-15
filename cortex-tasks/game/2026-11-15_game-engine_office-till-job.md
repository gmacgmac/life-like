# Office: interview, uniform and the till job

**Category**: game-engine · **Status**: done · **Decisions**: D68–D79 in the design doc

## Why
With no money and no stock the player is stuck. A job you play pays a wage.

## Scope (agreed with the designer, 2026-11-15)
1. An office tower on the street, tall, with a lift. Enter → a job screen.
2. Job screen: Superdrug and the corner shop open; Waitrose, Sainsbury's, Bakery, Post office
   shown as coming soon.
3. Interview: interviewer at a table asks questions, you choose an answer. Superdrug asks
   fewer. Fail → try again.
4. Uniform worn only in your workplace (Superdrug: white tee, tablet-box badge). Staff pay half
   price there.
5. Till shift, 5 customers: scan each item, choose a polite line (one of three), give change.
6. Calculator: digits, Q ×, W +, E −, Enter =, Backspace clear, key shown on top.
7. Bells: lunch after 2 customers, home after 5. Pay £10 / £20 / £30 by speed and mistakes.
8. Boss (smart, angry when you get it wrong, bodyguard with a suitcase). 10 mistakes → fired.

## Out of scope (Still to come)
Waitrose (3× Superdrug), stacking and selling jobs, post office, bakery, home, transport,
car park and car shop, phone, clothes shops, airport and holidays, church, richer characters.

## Done when
- Pure rules in `src/engine/office.js` and `src/engine/calculator.js`, covered by tests.
- Playable in the browser end to end; job and mistakes survive a refresh.
- Design doc, README and LOG updated.
