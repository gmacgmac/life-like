import test from 'node:test';
import assert from 'node:assert/strict';
import {
  doorAction, canLeaveReceipt, streetSpawnX, isAtDoor, leaveShop, tillSummary,
  RECEIPT_GUARD, DOOR_RANGE,
} from '../src/engine/flow.js';

test('a full trolley at the door is told to pay; it never walks out or restarts', () => {
  assert.equal(doorAction(1), 'pay-first');
  assert.equal(doorAction(12), 'pay-first');
});

test('an empty trolley walks straight out', () => {
  assert.equal(doorAction(0), 'walk-out');
});

test('leaving with nothing bought keeps your money and your stock exactly', () => {
  // Leaving empty-handed used to send you to character select, which wiped the run.
  const before = { purse: 13.45, stock: [{ id: 'a', paid: 1 }] };
  const after = leaveShop(before, null);
  assert.equal(after.purse, 13.45);
  assert.deepEqual(after.stock, before.stock);
  assert.notEqual(after.stock, before.stock, 'a copy, so the old list is not shared');
});

test('leaving after the till takes the bill from your money and adds the surplus to stock', () => {
  const receipt = { spent: 6.46, surplus: [{ id: 'b', paid: 1.26 }] };
  const after = leaveShop({ purse: 18, stock: [{ id: 'a', paid: 1 }] }, receipt);
  assert.equal(after.purse, 11.54);
  assert.deepEqual(after.stock.map((p) => p.id), ['a', 'b']);
});

test('a list you wrote yourself comes home with you; a random list is someone else\'s shopping', () => {
  const scanned = [{ product: { id: 'milk', paid: 1 }, correct: true }, { product: { id: 'jam', paid: 1.5 }, correct: false }];
  const receipt = { spent: 2.5, scanned, surplus: [scanned[1].product] };
  const random = leaveShop({ purse: 10, stock: [] }, receipt);
  assert.deepEqual(random.stock.map((p) => p.id), ['jam']);
  const own = leaveShop({ purse: 10, stock: [] }, { ...receipt, ownList: true });
  assert.deepEqual(own.stock.map((p) => p.id), ['milk', 'jam']);
  assert.equal(own.purse, 7.5);
});

test('the receipt cannot be skipped in the first moment it is on screen', () => {
  assert.equal(canLeaveReceipt(10, 10), false);
  assert.equal(canLeaveReceipt(10, 10 + RECEIPT_GUARD / 2), false);
  assert.equal(canLeaveReceipt(10, 10 + RECEIPT_GUARD), true);
});

test('you come out onto the street clear of the shop door', () => {
  // One step used to put you back in the doorway, where Enter started a new shop.
  const doorX = 240;
  const x = streetSpawnX(doorX);
  assert.equal(isAtDoor(x, doorX), false);
  assert.ok(x - doorX > DOOR_RANGE * 2, 'more than a step or two away');
});

test('the till summary shows change when you can afford it and the overspend when not', () => {
  assert.deepEqual(tillSummary(18, 11.5), { had: 18, total: 11.5, change: 6.5, over: 0 });
  assert.deepEqual(tillSummary(18, 23.4), { had: 18, total: 23.4, change: 0, over: 5.4 });
});
