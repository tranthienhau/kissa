import { create } from 'zustand';
import { applyPurchase, checkIn, dayKey, newAccount, signAdToken, unlockWithCoins, verifyAdReward, type Account, type LedgerError } from '../logic/ledger';

export type Lang = 'en' | 'hi';
type Progress = { ep: number; pct: number };

type AppState = {
  account: Account;
  saved: string[];
  progress: Record<string, Progress>;
  history: string[];
  liked: Record<string, boolean>;
  lang: Lang;
  largeText: boolean;
  alerts: boolean;
  autoUnlock: boolean;
  toast: string | null;
  showToast: (msg: string | null) => void;
  setLang: (l: Lang) => void;
  setLargeText: (v: boolean) => void;
  setAlerts: (v: boolean) => void;
  setAutoUnlock: (v: boolean) => void;
  toggleSave: (seriesId: string) => void;
  toggleLike: (seriesId: string, ep: number) => void;
  watch: (seriesId: string, ep: number, pct?: number) => void;
  unlockCoins: (seriesId: string, ep: number) => LedgerError | null;
  // The ad SDK reports "finished"; the reward lands when the network's signed server callback
  // verifies (simulated here by signing the token the way the ad network would).
  adFinished: (placement: 'unlock' | 'coins', seriesId?: string, ep?: number) => LedgerError | null;
  // RevenueCat purchase -> webhook -> ledger. Simulated store transaction id.
  purchase: (productId: string) => LedgerError | null;
  checkIn: () => LedgerError | null;
};

let seq = 0;
const DAY = 86400000;
// Demo account: a returning viewer on a 2-day check-in streak who watched 2 rewarded ads today.
const seedAccount = (): Account => ({ ...newAccount(120), checkinStreak: 2, lastCheckin: dayKey(Date.now() - DAY), adDay: dayKey(Date.now()), adCoinViewsToday: 2 });
const token = () => `${Date.now().toString(36)}-${(seq++).toString(36)}`;

export const useApp = create<AppState>((set, get) => ({
  account: seedAccount(),
  saved: ['bride', 'second-wife', 'mother-in-law', 'millionaire'],
  progress: { bride: { ep: 10, pct: 0.15 }, 'second-wife': { ep: 12, pct: 0.4 }, 'mother-in-law': { ep: 1, pct: 0.3 }, millionaire: { ep: 40, pct: 1 } },
  history: ['bride', 'second-wife', 'mother-in-law', 'millionaire'],
  liked: {},
  lang: 'en',
  largeText: true,
  alerts: true,
  autoUnlock: false,
  toast: null,
  showToast: (toast) => set({ toast }),
  setLang: (lang) => set({ lang }),
  setLargeText: (largeText) => set({ largeText }),
  setAlerts: (alerts) => set({ alerts }),
  setAutoUnlock: (autoUnlock) => set({ autoUnlock }),
  toggleSave: (id) => set((s) => ({ saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [id, ...s.saved] })),
  toggleLike: (id, ep) => set((s) => ({ liked: { ...s.liked, [`${id}:${ep}`]: !s.liked[`${id}:${ep}`] } })),
  watch: (id, ep, pct = 0) =>
    set((s) => ({ progress: { ...s.progress, [id]: { ep, pct } }, history: [id, ...s.history.filter((x) => x !== id)] })),
  unlockCoins: (id, ep) => {
    const r = unlockWithCoins(get().account, id, ep, Date.now());
    if (!r.ok) return r.error;
    set({ account: r.account, toast: `Episode ${ep} unlocked - 30 coins` });
    return null;
  },
  adFinished: (placement, id, ep) => {
    const t = token();
    const r = verifyAdReward(get().account, { token: t, signature: signAdToken(t), placement, seriesId: id, ep }, Date.now());
    if (!r.ok) {
      set({ account: r.account });
      return r.error;
    }
    set({ account: r.account, toast: placement === 'unlock' ? `Episode ${ep} unlocked - thanks for watching` : '+15 coins added' });
    return null;
  },
  purchase: (productId) => {
    const r = applyPurchase(get().account, { transactionId: `GPA.${token()}`, productId, store: 'play' }, Date.now());
    if (!r.ok) return r.error;
    set({ account: r.account, toast: productId.startsWith('vip') ? 'Welcome to Kissa VIP' : 'Coins added to your balance' });
    return null;
  },
  checkIn: () => {
    const before = get().account.coins;
    const r = checkIn(get().account, Date.now());
    if (!r.ok) return r.error;
    set({ account: r.account, toast: `+${r.account.coins - before} coins - see you tomorrow` });
    return null;
  },
}));
