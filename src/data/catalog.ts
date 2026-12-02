import type { ImageSourcePropType } from 'react-native';
import { img } from './images';

export type Genre = 'Romance' | 'Family' | 'Revenge' | 'Billionaire' | 'Village';
export const GENRES: Genre[] = ['Romance', 'Family', 'Revenge', 'Billionaire', 'Village'];

export type Series = {
  id: string;
  title: string;
  titleHi: string;
  genres: Genre[];
  episodes: number;
  poster: ImageSourcePropType;
  // Episode frames rotate through these stills (the real app streams the delivered MP4s).
  frames: ImageSourcePropType[];
  synopsis: string;
  rating: number;
  views: string;
  isNew?: boolean;
};

// Mock catalog: the real one is a Postgres table filled from the delivered MP4s (Mux asset ids).
export const SERIES: Series[] = [
  {
    id: 'bride',
    title: 'The Bride Who Came Back',
    titleHi: 'लौटी हुई दुल्हन',
    genres: ['Romance', 'Revenge'],
    episodes: 60,
    poster: img.brideLetter,
    frames: [img.brideLetter, img.secondWife, img.staircase, img.heroWedding],
    synopsis: 'Abandoned on her wedding night, Meera returns five years later as the new owner of the family business. Now she wants the truth.',
    rating: 4.8,
    views: '2.1M',
    isNew: true,
  },
  {
    id: 'mother-in-law',
    title: "Mother-in-Law's Secret",
    titleHi: 'सास का राज़',
    genres: ['Family'],
    episodes: 50,
    poster: img.motherInLaw,
    frames: [img.motherInLaw, img.continueHaveli],
    synopsis: 'Savitri rules the haveli with an iron hand, until her new daughter-in-law finds the letter she buried thirty years ago.',
    rating: 4.7,
    views: '1.6M',
  },
  {
    id: 'second-wife',
    title: 'Second Wife',
    titleHi: 'दूसरी पत्नी',
    genres: ['Family', 'Revenge'],
    episodes: 72,
    poster: img.secondWife,
    frames: [img.secondWife, img.staircase],
    synopsis: 'Radha learns her husband has a second family in Pune. She stays quiet, and starts keeping accounts of her own.',
    rating: 4.6,
    views: '1.4M',
  },
  {
    id: 'millionaire',
    title: 'Millionaire in Disguise',
    titleHi: 'भेस में करोड़पति',
    genres: ['Billionaire', 'Romance'],
    episodes: 40,
    poster: img.millionaire,
    frames: [img.millionaire, img.continueOffice],
    synopsis: 'The heir to a Mumbai empire takes a job as a driver to find out who in the family is stealing from his father.',
    rating: 4.5,
    views: '980K',
    isNew: true,
  },
  {
    id: 'runaway-bride',
    title: 'Runaway Bride of Jaipur',
    titleHi: 'जयपुर की भागी दुल्हन',
    genres: ['Romance', 'Village'],
    episodes: 60,
    poster: img.runawayBride,
    frames: [img.runawayBride, img.heroWedding],
    synopsis: 'Kavya runs from her own wedding in Jaipur and hides in a village where nobody asks questions, until the groom arrives.',
    rating: 4.6,
    views: '870K',
  },
  {
    id: 'brides-revenge',
    title: "The Bride's Revenge",
    titleHi: 'दुल्हन का बदला',
    genres: ['Revenge'],
    episodes: 60,
    poster: img.bridesRevenge,
    frames: [img.bridesRevenge, img.staircase],
    synopsis: 'Pushed off a balcony on her wedding day, Anjali survives. A year later she walks into the same house as the new tenant.',
    rating: 4.7,
    views: '1.1M',
  },
];

export const seriesById = (id: string) => SERIES.find((s) => s.id === id) ?? SERIES[0];

const LINES = [
  'Meera finally learns who sent the letter...',
  'The family gathers, but one chair stays empty.',
  'A ring falls from the gift box. It is not hers.',
  'Devraj lies to his mother for the first time.',
  'The old servant recognises Meera at the gate.',
  'A signature on the deed does not match.',
  'Rain, a broken bangle and a name nobody says.',
  'The board meeting starts. Meera walks in late, on purpose.',
];

export const caption = (s: Series, ep: number) => LINES[(ep + s.id.length) % LINES.length];
export const duration = (ep: number) => 60 + ((ep * 7) % 31); // 1:00 to 1:30 per episode
export const frame = (s: Series, ep: number) => s.frames[(ep - 1) % s.frames.length];

export const fmtTime = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
