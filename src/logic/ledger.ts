// Money rules, written the way the server (Supabase Edge Function over Postgres) applies them.
// The app never changes a balance on its own: every coin, unlock and VIP change goes through
// one of these functions with a store receipt or a signed ad callback, and each is idempotent.
// In the POC they run in-process on mock data; the same rules port 1:1 to an Edge Function.

export const FREE_EPISODES = 10;
export const EPISODE_PRICE = 30;
export const AD_UNLOCKS_PER_DAY = 3;
export const AD_COIN_VIEWS_PER_DAY = 5;
export const AD_COIN_REWARD = 15;
export const CHECKIN_REWARDS = [5, 5, 10, 10, 15, 20, 40];

export type CoinPack = { id: string; coins: number; bonus: number; price: number; tag?: 'Popular' | 'Best value' };
export const COIN_PACKS: CoinPack[] = [
  { id: 'coins_100', coins: 100, bonus: 0, price: 49 },
  { id: 'coins_300', coins: 300, bonus: 30, price: 129 },
  { id: 'coins_500', coins: 500, bonus: 80, price: 199, tag: 'Popular' },
  { id: 'coins_1000', coins: 1000, bonus: 200, price: 399 },
  { id: 'coins_2000', coins: 2000, bonus: 500, price: 749 },
  { id: 'coins_5000', coins: 5000, bonus: 1500, price: 1799, tag: 'Best value' },
];

export type VipPlan = { id: 'vip_weekly' | 'vip_monthly' | 'vip_yearly'; label: string; price: number; per: string; days: number; save?: string };
export const VIP_PLANS: VipPlan[] = [
  { id: 'vip_weekly', label: 'Weekly', price: 199, per: 'week', days: 7 },
  { id: 'vip_monthly', label: 'Monthly', price: 599, per: 'month', days: 30, save: 'Save 30%' },
  { id: 'vip_yearly', label: 'Yearly', price: 4999, per: 'year', days: 365 },
];

export type TxKind = 'purchase' | 'unlock' | 'ad-unlock' | 'ad-reward' | 'check-in' | 'vip';
export type Tx = { id: string; kind: TxKind; coins: number; note: string; at: number };

export type Account = {
  coins: number;
  vipUntil: number | null;
  unlocks: Record<string, number[]>;
  adDay: string;
  adUnlocksToday: number;
  adCoinViewsToday: number;
  seenTokens: string[];
  checkinStreak: number;
  lastCheckin: string | null;
  txs: Tx[];
};

export const newAccount = (coins = 120): Account => ({
  coins,
  vipUntil: null,
  unlocks: {},
  adDay: '',
  adUnlocksToday: 0,
  adCoinViewsToday: 0,
  seenTokens: [],
  checkinStreak: 0,
  lastCheckin: null,
  txs: [],
});

export type Result = { ok: true; account: Account } | { ok: false; error: LedgerError; account: Account };
export type LedgerError = 'insufficient-coins' | 'already-unlocked' | 'free-episode' | 'duplicate' | 'bad-signature' | 'daily-limit' | 'unknown-product' | 'already-checked-in';

const fail = (account: Account, error: LedgerError): Result => ({ ok: false, error, account });
const tx = (a: Account, t: Omit<Tx, 'at'>, at: number): Tx[] => [{ ...t, at }, ...a.txs].slice(0, 50);
export const dayKey = (at: number) => new Date(at).toISOString().slice(0, 10);

export const isVip = (a: Account, now: number) => a.vipUntil !== null && a.vipUntil > now;

export function canWatch(a: Account, seriesId: string, ep: number, now: number): boolean {
  return ep <= FREE_EPISODES || isVip(a, now) || (a.unlocks[seriesId] ?? []).includes(ep);
}

function withUnlock(a: Account, seriesId: string, ep: number): Record<string, number[]> {
  const list = a.unlocks[seriesId] ?? [];
  return { ...a.unlocks, [seriesId]: [...list, ep].sort((x, y) => x - y) };
}

export function unlockWithCoins(a: Account, seriesId: string, ep: number, now: number): Result {
  if (ep <= FREE_EPISODES) return fail(a, 'free-episode');
  if (canWatch(a, seriesId, ep, now)) return fail(a, 'already-unlocked');
  if (a.coins < EPISODE_PRICE) return fail(a, 'insufficient-coins');
  return {
    ok: true,
    account: { ...a, coins: a.coins - EPISODE_PRICE, unlocks: withUnlock(a, seriesId, ep), txs: tx(a, { id: `unlock:${seriesId}:${ep}`, kind: 'unlock', coins: -EPISODE_PRICE, note: `EP ${ep} unlocked` }, now) },
  };
}

// Ad network server-to-server reward callback (AppLovin MAX / AdMob SSV). The client only
// reports "ad finished"; the reward is granted when the signed callback verifies.
const SSV_SECRET = 'mock-ssv-secret';
export function signAdToken(token: string): string {
  let h = 0x811c9dc5;
  for (const ch of token + SSV_SECRET) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  return h.toString(16);
}

export type AdCallback = { token: string; signature: string; placement: 'unlock' | 'coins'; seriesId?: string; ep?: number };

function rollAdDay(a: Account, now: number): Account {
  const d = dayKey(now);
  return a.adDay === d ? a : { ...a, adDay: d, adUnlocksToday: 0, adCoinViewsToday: 0 };
}

export function verifyAdReward(account: Account, cb: AdCallback, now: number): Result {
  let a = rollAdDay(account, now);
  if (signAdToken(cb.token) !== cb.signature) return fail(a, 'bad-signature');
  if (a.seenTokens.includes(cb.token)) return fail(a, 'duplicate');
  const seenTokens = [cb.token, ...a.seenTokens].slice(0, 200);
  if (cb.placement === 'unlock') {
    if (!cb.seriesId || !cb.ep) return fail(a, 'unknown-product');
    if (a.adUnlocksToday >= AD_UNLOCKS_PER_DAY) return fail(a, 'daily-limit');
    if (canWatch(a, cb.seriesId, cb.ep, now)) return fail(a, 'already-unlocked');
    a = { ...a, seenTokens, adUnlocksToday: a.adUnlocksToday + 1, unlocks: withUnlock(a, cb.seriesId, cb.ep) };
    return { ok: true, account: { ...a, txs: tx(a, { id: `ad:${cb.token}`, kind: 'ad-unlock', coins: 0, note: `EP ${cb.ep} unlocked by ad` }, now) } };
  }
  if (a.adCoinViewsToday >= AD_COIN_VIEWS_PER_DAY) return fail(a, 'daily-limit');
  a = { ...a, seenTokens, adCoinViewsToday: a.adCoinViewsToday + 1, coins: a.coins + AD_COIN_REWARD };
  return { ok: true, account: { ...a, txs: tx(a, { id: `ad:${cb.token}`, kind: 'ad-reward', coins: AD_COIN_REWARD, note: 'Rewarded ad' }, now) } };
}

export const adUnlocksLeft = (a: Account, now: number) => AD_UNLOCKS_PER_DAY - rollAdDay(a, now).adUnlocksToday;
export const adCoinViewsLeft = (a: Account, now: number) => AD_COIN_VIEWS_PER_DAY - rollAdDay(a, now).adCoinViewsToday;

// RevenueCat webhook: a verified store transaction credits coins once per transaction id.
export type StoreReceipt = { transactionId: string; productId: string; store: 'play' | 'app_store' };

export function applyPurchase(a: Account, r: StoreReceipt, now: number): Result {
  if (a.txs.some((t) => t.id === `store:${r.transactionId}`)) return fail(a, 'duplicate');
  const pack = COIN_PACKS.find((p) => p.id === r.productId);
  if (pack) {
    const coins = pack.coins + pack.bonus;
    return { ok: true, account: { ...a, coins: a.coins + coins, txs: tx(a, { id: `store:${r.transactionId}`, kind: 'purchase', coins, note: `${pack.coins} coins${pack.bonus ? ` +${pack.bonus} bonus` : ''}` }, now) } };
  }
  const plan = VIP_PLANS.find((p) => p.id === r.productId);
  if (plan) {
    const from = Math.max(now, a.vipUntil ?? 0);
    return { ok: true, account: { ...a, vipUntil: from + plan.days * 86400000, txs: tx(a, { id: `store:${r.transactionId}`, kind: 'vip', coins: 0, note: `VIP ${plan.label}` }, now) } };
  }
  return fail(a, 'unknown-product');
}

export function checkIn(a: Account, now: number): Result {
  const today = dayKey(now);
  if (a.lastCheckin === today) return fail(a, 'already-checked-in');
  const yesterday = dayKey(now - 86400000);
  const streak = a.lastCheckin === yesterday ? (a.checkinStreak % CHECKIN_REWARDS.length) + 1 : 1;
  const coins = CHECKIN_REWARDS[streak - 1];
  return { ok: true, account: { ...a, coins: a.coins + coins, checkinStreak: streak, lastCheckin: today, txs: tx(a, { id: `checkin:${today}`, kind: 'check-in', coins, note: `Day ${streak} check-in` }, now) } };
}

export const nextCheckinReward = (a: Account, now: number) => {
  const yesterday = dayKey(now - 86400000);
  const today = dayKey(now);
  if (a.lastCheckin === today) return { day: a.checkinStreak, coins: 0, done: true };
  const day = a.lastCheckin === yesterday ? (a.checkinStreak % CHECKIN_REWARDS.length) + 1 : 1;
  return { day, coins: CHECKIN_REWARDS[day - 1], done: false };
};
