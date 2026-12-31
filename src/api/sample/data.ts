import type { AudioFile, EarningSource } from '../types';
import { covers, faces } from './drawings';

// Invented artists, songs, shows and posts. Nobody here is real.

export type ArtistId = keyof typeof faces;
export type SongId = keyof typeof covers;

export const artists: { id: ArtistId; name: string; city: string; bio: string; followers: number }[] = [
  { id: 'kemi', name: 'Kemi Sundays', city: 'Yaba, Lagos', bio: 'Slow Sunday songs, recorded in a kitchen.', followers: 4210 },
  { id: 'obi', name: 'Obi Lantern', city: 'Enugu', bio: 'Highlife guitar for late streets.', followers: 12900 },
  { id: 'harm', name: 'DJ Harmattan', city: 'Kano', bio: 'Desert drums, stadium size.', followers: 1200000 },
  { id: 'night', name: 'Night Bus Choir', city: 'Surulere, Lagos', bio: 'Six friends and one last bus home.', followers: 318000 },
  { id: 'ebube', name: 'Ebube Rain', city: 'Port Harcourt', bio: 'Quiet songs for loud weather.', followers: 2040 },
];

export const songs: { id: SongId; by: ArtistId; title: string; genre: string; seconds: number; plays: number; audio: AudioFile }[] = [
  { id: 'rice', by: 'kemi', title: 'Sunday Rice', genre: 'Afrobeats', seconds: 40, plays: 41200, audio: require('@/assets/audio/rice.mp3') },
  { id: 'dust', by: 'harm', title: 'Dust Season', genre: 'Amapiano', seconds: 44, plays: 8400000, audio: require('@/assets/audio/dust.mp3') },
  { id: 'bus', by: 'night', title: 'Last Bus Home', genre: 'Gospel', seconds: 42, plays: 2100000, audio: require('@/assets/audio/bus.mp3') },
  { id: 'lantern', by: 'obi', title: 'Lantern Street', genre: 'Highlife', seconds: 38, plays: 96000, audio: require('@/assets/audio/lantern.mp3') },
  { id: 'rain', by: 'ebube', title: 'Rain on Zinc', genre: 'Alté', seconds: 43, plays: 11800, audio: require('@/assets/audio/rain.mp3') },
  { id: 'bridge', by: 'kemi', title: 'Third Mainland', genre: 'Afrobeats', seconds: 41, plays: 38700, audio: require('@/assets/audio/bridge.mp3') },
  { id: 'zobo', by: 'harm', title: 'Cold Zobo', genre: 'Amapiano', seconds: 45, plays: 5600000, audio: require('@/assets/audio/zobo.mp3') },
  { id: 'heart', by: 'obi', title: 'Danfo Love', genre: 'Highlife', seconds: 39, plays: 74000, audio: require('@/assets/audio/heart.mp3') },
];

export const adAudio: AudioFile = require('@/assets/audio/ad.mp3');

export const shows: { id: string; by: ArtistId; name: string; venue: string; city: string; startsAt: string; poster: SongId; tiers: { name: string; naira: number; capacity: number; sold: number }[]; promotedNaira: number }[] = [
  { id: 's1', by: 'kemi', name: 'Rooftop Sundays', venue: 'The Water Tank', city: 'Yaba, Lagos', startsAt: '2027-01-16T18:00:00+01:00', poster: 'rice', promotedNaira: 0, tiers: [{ name: 'Regular', naira: 5000, capacity: 260, sold: 120 }, { name: 'VIP', naira: 15000, capacity: 40, sold: 12 }] },
  { id: 's2', by: 'harm', name: 'Dust Season Live', venue: 'Eko Shore Grounds', city: 'Lagos', startsAt: '2027-01-29T20:00:00+01:00', poster: 'dust', promotedNaira: 40000, tiers: [{ name: 'Regular', naira: 12000, capacity: 8500, sold: 5900 }, { name: 'VIP', naira: 45000, capacity: 500, sold: 220 }] },
  { id: 's3', by: 'obi', name: 'Highlife by Lantern', venue: 'Coal City Courtyard', city: 'Enugu', startsAt: '2027-02-13T19:00:00+01:00', poster: 'lantern', promotedNaira: 0, tiers: [{ name: 'Regular', naira: 4000, capacity: 220, sold: 80 }, { name: 'VIP', naira: 10000, capacity: 30, sold: 8 }] },
];

export const posts: { id: string; by: ArtistId; minutesAgo: number; text: string; subscribersOnly?: boolean; likes: number; comments: { author: string; text: string }[]; song?: SongId; show?: string }[] = [
  { id: 'p1', by: 'harm', minutesAgo: 12, text: 'Lagos, the drums are already on the truck. Who is coming on the 29th?', likes: 18400, comments: [{ author: 'Tunde A.', text: 'Front row or nothing.' }, { author: 'Hauwa', text: 'Bring this to Kano next!' }], show: 's2' },
  { id: 'p2', by: 'kemi', minutesAgo: 60, text: 'Sunday Rice passed 40,000 plays. I cooked to celebrate, obviously.', likes: 312, comments: [{ author: 'Dami', text: 'Save me a plate.' }], song: 'rice' },
  { id: 'p3', by: 'kemi', minutesAgo: 300, text: 'Voice note for you only: the second verse of the next single, sung into my phone at 2 am.', subscribersOnly: true, likes: 47, comments: [{ author: 'Ife', text: 'The harmony at the end!' }] },
  { id: 'p4', by: 'obi', minutesAgo: 480, text: 'New strings, same old guitar. Lantern Street is out for everyone now.', likes: 940, comments: [], song: 'lantern' },
  { id: 'p5', by: 'ebube', minutesAgo: 1440, text: 'It rained during the take so we kept the rain.', likes: 128, comments: [{ author: 'Seyi', text: 'Best decision.' }], song: 'rain' },
];

/** Guesses, not decisions. The real numbers come from the Accounts service. */
export const pricing = {
  premiumMonthlyKobo: 150_000,
  fanSubscriptionMonthlyKobo: 100_000,
  premiumPlayKobo: 300,
  adPlayKobo: 80,
  streamCutPercent: 30,
  fanSubscriptionCutPercent: 10,
  ticketCutPercent: 5,
  minPromotionKobo: 500_000,
  adViewKobo: 111,
  minWithdrawalKobo: 10_000,
};

/** What Kemi's account starts with. */
export const kemiEarnings: { source: EarningSource; label: string; daysAgo: number; grossNaira: number; cutNaira: number }[] = [
  { source: 'tickets', label: 'Rooftop Sundays, 132 tickets', daysAgo: 1, grossNaira: 780_000, cutNaira: 39_000 },
  { source: 'fanSubscription', label: '84 subscribers', daysAgo: 3, grossNaira: 84_000, cutNaira: 8_400 },
  { source: 'playsPremium', label: '18,400 plays by paying listeners', daysAgo: 4, grossNaira: 55_200, cutNaira: 16_560 },
  { source: 'playsAds', label: '61,500 plays by free listeners', daysAgo: 4, grossNaira: 49_200, cutNaira: 14_760 },
  { source: 'withdrawal', label: 'To First Example Bank, account ending 4021', daysAgo: 11, grossNaira: -400_000, cutNaira: 0 },
];

/** Invented banks. The real list and codes come from the payment provider. */
export const banks = [
  { code: '900', name: 'First Example Bank' },
  { code: '901', name: 'Sample Trust Bank' },
  { code: '902', name: 'Test Mobile Bank' },
];
