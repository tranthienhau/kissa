/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyPurchase, canWatch, checkIn, newAccount, signAdToken, unlockWithCoins, verifyAdReward, EPISODE_PRICE } from './ledger.ts';

const NOW = Date.UTC(2026, 11, 2, 9, 0);
const DAY = 86400000;

test('first 10 episodes are free, 11 is locked', () => {
  const a = newAccount();
  assert.equal(canWatch(a, 'bride', 10, NOW), true);
  assert.equal(canWatch(a, 'bride', 11, NOW), false);
});

test('unlock with coins spends the price once', () => {
  const r = unlockWithCoins(newAccount(120), 'bride', 11, NOW);
  assert.ok(r.ok);
  assert.equal(r.account.coins, 120 - EPISODE_PRICE);
  assert.equal(canWatch(r.account, 'bride', 11, NOW), true);
  const again = unlockWithCoins(r.account, 'bride', 11, NOW);
  assert.equal(again.ok, false);
  assert.equal(again.account.coins, 90);
});

test('not enough coins leaves the balance untouched', () => {
  const r = unlockWithCoins(newAccount(20), 'bride', 11, NOW);
  assert.deepEqual([r.ok, r.ok ? '' : r.error, r.account.coins], [false, 'insufficient-coins', 20]);
});

test('ad unlock needs a valid signed callback and is idempotent', () => {
  const a = newAccount();
  const forged = verifyAdReward(a, { token: 't1', signature: 'bad', placement: 'unlock', seriesId: 'bride', ep: 11 }, NOW);
  assert.equal(forged.ok, false);
  const cb = { token: 't1', signature: signAdToken('t1'), placement: 'unlock' as const, seriesId: 'bride', ep: 11 };
  const ok = verifyAdReward(a, cb, NOW);
  assert.ok(ok.ok);
  assert.equal(canWatch(ok.account, 'bride', 11, NOW), true);
  const replay = verifyAdReward(ok.account, { ...cb, ep: 12 }, NOW);
  assert.deepEqual([replay.ok, replay.ok ? '' : replay.error], [false, 'duplicate']);
});

test('ad unlocks stop at the daily limit and reset the next day', () => {
  let a = newAccount();
  for (let ep = 11; ep <= 13; ep++) {
    const t = `u${ep}`;
    const r = verifyAdReward(a, { token: t, signature: signAdToken(t), placement: 'unlock', seriesId: 'bride', ep }, NOW);
    assert.ok(r.ok);
    a = r.account;
  }
  const blocked = verifyAdReward(a, { token: 'u14', signature: signAdToken('u14'), placement: 'unlock', seriesId: 'bride', ep: 14 }, NOW);
  assert.deepEqual([blocked.ok, blocked.ok ? '' : blocked.error], [false, 'daily-limit']);
  const tomorrow = verifyAdReward(a, { token: 'u14', signature: signAdToken('u14'), placement: 'unlock', seriesId: 'bride', ep: 14 }, NOW + DAY);
  assert.ok(tomorrow.ok);
});

test('store purchase credits coins plus bonus once per transaction', () => {
  const r = applyPurchase(newAccount(120), { transactionId: 'GPA.1', productId: 'coins_500', store: 'play' }, NOW);
  assert.ok(r.ok);
  assert.equal(r.account.coins, 120 + 580);
  const dup = applyPurchase(r.account, { transactionId: 'GPA.1', productId: 'coins_500', store: 'play' }, NOW);
  assert.equal(dup.ok, false);
  assert.equal(dup.account.coins, 700);
});

test('VIP unlocks every episode until it expires', () => {
  const r = applyPurchase(newAccount(), { transactionId: 'GPA.2', productId: 'vip_weekly', store: 'play' }, NOW);
  assert.ok(r.ok);
  assert.equal(canWatch(r.account, 'bride', 60, NOW), true);
  assert.equal(canWatch(r.account, 'bride', 60, NOW + 8 * DAY), false);
});

test('check-in streak grows day by day and resets after a missed day', () => {
  let a = newAccount(0);
  for (const [i, coins] of [5, 5, 10].entries()) {
    const r = checkIn(a, NOW + i * DAY);
    assert.ok(r.ok);
    assert.equal(r.account.coins - a.coins, coins);
    a = r.account;
  }
  assert.equal(checkIn(a, NOW + 2 * DAY).ok, false);
  const late = checkIn(a, NOW + 5 * DAY);
  assert.ok(late.ok);
  assert.equal(late.account.checkinStreak, 1);
});
