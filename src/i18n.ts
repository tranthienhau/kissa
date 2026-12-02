import { useApp, type Lang } from './store';

// Hindi first pass for the main labels; the full string table comes from the content team.
const STR = {
  home: ['Home', 'होम'],
  rewards: ['Rewards', 'इनाम'],
  myList: ['My List', 'मेरी सूची'],
  profile: ['Profile', 'प्रोफ़ाइल'],
  startWatching: ['Start watching', 'देखना शुरू करें'],
  haveAccount: ['I already have an account', 'मेरा खाता पहले से है'],
  tagline: ['Stories that stay with you', 'कहानियाँ जो दिल में रहें'],
  welcomeSub: ['Short drama episodes, 1 minute each. First 10 episodes free.', 'छोटे ड्रामा एपिसोड, हर एक 1 मिनट का। पहले 10 एपिसोड मुफ़्त।'],
  continueWatching: ['Continue watching', 'देखना जारी रखें'],
  trending: ['Trending in India', 'भारत में ट्रेंडिंग'],
  newSeries: ['New this week', 'इस हफ़्ते नया'],
  playEp: ['Play EP', 'चलाएँ EP'],
  all: ['All', 'सभी'],
  saved: ['Saved', 'सेव किए'],
  history: ['History', 'देखे गए'],
  episodes: ['episodes', 'एपिसोड'],
} satisfies Record<string, [string, string]>;

export type Key = keyof typeof STR;
export const tr = (lang: Lang, k: Key) => STR[k][lang === 'en' ? 0 : 1];
export function useT() {
  const lang = useApp((s) => s.lang);
  return (k: Key) => tr(lang, k);
}
