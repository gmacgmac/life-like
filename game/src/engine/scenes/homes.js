// Moving up from the caravan (D133): the estate agent on the High Street, going in and out of
// a mobile home, the stamp table inside it, and selling stamps at Waitrose and the post office.
// Installed by game.js; the street, the seaside, the caravan and the phone reach it through core.

import { HOMES, FOR_SALE, homeOf, buyHome, tireMinutes, moveCost, isAbroad } from '../homes.js';
import { STREET_NAMES } from '../travel.js';
import { PICTURES, COLOURS, BORDERS, BUYERS, BUYS_A_DAY, MAX_STAMPS, favouriteOn, makeStamp, sellStamp, soldToday, stampPrice, stampName } from '../stamps.js';
import { MIDNIGHT, getTireder } from '../daytime.js';
import { money } from '../catalogue.js';
import { beep, takeBeep, tillDone } from '../audio.js';
import { drawListMenu } from '../../ui/travel.js';
import { PARK } from '../../art/park.js';

// Six rows show at once; the window follows the chosen one.
function windowed(rows, index) {
  const start = Math.max(0, Math.min(index - 2, rows.length - 6));
  return { rows: rows.slice(start, start + 6), index: index - start };
}

export function installHomesScene(core) {
  const { g, ctx, input, VIEW, say, newPlayer } = core;
  const enter = () => input.tapped('Enter') || input.tapped('Space');
  const back = () => input.tapped('Escape') || input.tapped('Backspace');

  function enterHome() {
    g.player = { ...newPlayer(), x: 800, facing: -1 };
    g.homeUi = { mode: 'walk' };
    g.state = 'home';
  }

  // Out of the front door, or off the Uber outside it.
  function goHomeOutside(fromDoor = false) {
    const place = homeOf(g.home).place;
    if (place === 'street') core.arriveOn('home', 'mobile');
    else if (place) core.arrivePlace(place, 'home');
    else core.goToPark(PARK.caravanX + (fromDoor ? 60 : -120));
  }

  // The caravan you moved out of is someone else's now.
  const notYours = () => say(`This isn't your home any more! You live in your ${homeOf(g.home).name.toLowerCase()} now.`, 3.5);

  // At a mobile home: in if it is yours, else what moving here costs, van and all.
  function atMobileHome(id) {
    if (g.home === id) { enterHome(); return; }
    say(`Moving here costs ${money(moveCost(g.home, id).total)}, the van included. The estate agent on the High Street sells it.`, 4);
  }
  const mobilePrompt = (id) => (g.home === id ? `Your mobile home! Press Enter to go in${core.chargeWords()}`
    : `A mobile home: ${money(moveCost(g.home, id).total)} to move here. Press Enter`);

  // The estate agent (D133): the homes for sale, and buying one.
  function openEstate() { g.estate = { index: 0 }; g.state = 'estate'; }

  function updateEstate() {
    const e = g.estate;
    if (back()) { g.estate = null; g.state = 'street'; return; }
    if (input.tapped('ArrowUp')) e.index = (e.index + FOR_SALE.length - 1) % FOR_SALE.length;
    if (input.tapped('ArrowDown')) e.index = (e.index + 1) % FOR_SALE.length;
    if (!enter()) return;
    const id = FOR_SALE[e.index];
    const out = buyHome(g.purse, g.home, id);
    if (!out.ok) {
      say({ yours: 'You live here already!', short: `You need ${money(out.short)} more. Keep saving!` }[out.why] ?? 'Not for sale.', 3);
      return;
    }
    Object.assign(g, { purse: out.purse, home: out.home });
    tillDone();
    const where = HOMES[id].place;
    say(isAbroad(id)
      ? `🎉 It's yours! The van is taking your things to ${STREET_NAMES[where]}. Fly there from the airport to move in!`
      : `🎉 It's yours! Your ${HOMES[id].name.toLowerCase()}. The van has moved your things in.`, 5);
  }

  function drawEstate() {
    core.drawStreetScene();
    drawListMenu(ctx, VIEW, {
      title: '🏡 Estate agent',
      subtitle: `You have ${money(g.purse)}`,
      note: 'The van brings your things: £10 in England, £40 abroad',
      index: g.estate.index,
      rows: FOR_SALE.map((id) => {
        const cost = moveCost(g.home, id);
        return { icon: '🏠', name: HOMES[id].name, right: g.home === id ? '' : money(cost.total),
          note: g.home === id ? 'Your home ✓' : `${HOMES[id].note} · ${cost.home ? `${money(cost.home)} + ` : ''}${money(cost.van)} van` };
      }),
      keys: '↑ ↓ choose  ·  Enter to buy  ·  Esc back',
    });
  }

  // The making table (D133): pick a picture, a colour and a border, then make it.
  const TABLE_ROWS = [['picture', PICTURES], ['colour', COLOURS], ['border', BORDERS]];
  function openTable(ui) {
    Object.assign(ui, { mode: 'table', row: 0, picture: 0, colour: 0, border: 0 });
  }

  function updateTable(ui) {
    if (back()) { ui.mode = 'walk'; return; }
    if (input.tapped('ArrowUp')) ui.row = (ui.row + 2) % 3;
    if (input.tapped('ArrowDown')) ui.row = (ui.row + 1) % 3;
    const [key, list] = TABLE_ROWS[ui.row];
    if (input.tapped('ArrowLeft')) ui[key] = (ui[key] + list.length - 1) % list.length;
    if (input.tapped('ArrowRight')) ui[key] = (ui[key] + 1) % list.length;
    if (!input.tapped('Enter')) return;
    const design = { picture: PICTURES[ui.picture].id, colour: COLOURS[ui.colour].id, border: BORDERS[ui.border].id };
    const out = makeStamp(g.stamps ?? [], design);
    if (!out) { say(`You can carry ${MAX_STAMPS} stamps. Sell some at Waitrose or the post office!`, 3.5); return; }
    g.stamps = out.stamps;
    g.time = Math.min(MIDNIGHT, g.time + out.minutes);
    g.energy = getTireder(g.energy, tireMinutes(g.home, out.minutes));
    takeBeep();
    say(`You made a ${stampName(design).toLowerCase()} stamp! It took ${out.minutes} minutes.`, 3);
  }

  const tableView = (ui) => ({
    design: { picture: PICTURES[ui.picture], colour: COLOURS[ui.colour], border: BORDERS[ui.border] },
    row: ui.row, favourite: favouriteOn(g.day), stamps: g.stamps ?? [],
    price: stampPrice({ picture: PICTURES[ui.picture].id, border: BORDERS[ui.border].id }, g.day),
  });

  // Selling stamps (D133): Waitrose and the post office each buy three a day.
  function openStampSale(buyer) {
    if (!g.stamps?.length) { say('You have no stamps to sell. Make them at the table in a mobile home!', 3.5); return; }
    g.stampSale = { buyer, index: 0 };
    g.state = 'stampsell';
  }

  function updateStampSale() {
    const s = g.stampSale;
    if (back() || !g.stamps.length) { g.stampSale = null; g.state = 'street'; return; }
    if (input.tapped('ArrowUp')) s.index = Math.max(0, s.index - 1);
    if (input.tapped('ArrowDown')) s.index = Math.min(g.stamps.length - 1, s.index + 1);
    if (!enter()) return;
    const out = sellStamp({ stamps: g.stamps, sales: g.stampSales, purse: g.purse }, s.index, s.buyer, g.day);
    if (!out) return;
    if (out.full) { say(`${BUYERS[s.buyer]} has bought ${BUYS_A_DAY} today. Come back tomorrow!`, 3); return; }
    Object.assign(g, { stamps: out.stamps, stampSales: out.sales, purse: out.purse });
    s.index = Math.min(s.index, Math.max(0, g.stamps.length - 1));
    beep({ freq: 880, length: 0.12, type: 'sine', gain: 0.05 });
    say(`Sold for ${money(out.paid)}!`, 2);
  }

  function drawStampSale() {
    core.drawStreetScene();
    const s = g.stampSale, fav = favouriteOn(g.day);
    const left = BUYS_A_DAY - soldToday(g.stampSales, s.buyer, g.day);
    const shown = windowed(g.stamps.map((st) => ({
      icon: PICTURES.find((p) => p.id === st.picture).icon, name: stampName(st),
      note: st.picture === fav.id ? "⭐ Today's favourite: double!" : '', right: money(stampPrice(st, g.day)),
    })), s.index);
    drawListMenu(ctx, VIEW, {
      title: `📮 Sell stamps to ${BUYERS[s.buyer]}`,
      subtitle: left > 0 ? `They'll buy ${left} more today` : 'They have bought enough today',
      warn: left <= 0,
      note: `Today people love ${fav.icon} ${fav.name.toLowerCase()}s`,
      ...shown,
      keys: '↑ ↓ choose  ·  Enter to sell  ·  Esc back',
    });
  }

  Object.assign(core, { enterHome, goHomeOutside, notYours, atMobileHome, mobilePrompt, openEstate, openTable, updateTable, tableView, openStampSale });

  return {
    update: { estate: updateEstate, stampsell: updateStampSale },
    draw: { estate: drawEstate, stampsell: drawStampSale },
    click: {},
  };
}
