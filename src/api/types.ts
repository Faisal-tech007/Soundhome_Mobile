/**
 * What the app needs from the backend. Names follow the API definitions of the two services:
 * Music (songs, playback, feed) and Accounts (sign-in, payments, shows, earnings).
 * Money is whole kobo, times are ISO strings.
 */

/** An address, or a file bundled with the app (a number once Metro has packed it). */
export type AudioFile = string | number;

export type Page<T> = { items: T[]; nextCursor: string | null };

export type ArtistRef = { id: string; name: string; handle: string; pictureUrl: string | null };

export type Artist = ArtistRef & {
  city: string;
  bio: string;
  followers: number;
  following: boolean;
  subscribed: boolean;
};

export type Song = {
  id: string;
  title: string;
  genre: string;
  artist: ArtistRef;
  durationSeconds: number;
  plays: number;
  coverUrl: string | null;
  liked: boolean;
  /** This listener can't play it yet: it is out for subscribers first. */
  locked: boolean;
};

/** A show as it appears inside a post or an ad. */
export type ShowRef = {
  id: string;
  name: string;
  venue: string;
  city: string;
  startsAt: string;
  fromPriceKobo: number;
  posterUrl: string | null;
  artist: ArtistRef;
};

export type Post = {
  id: string;
  artist: ArtistRef;
  audience: 'everyone' | 'subscribers';
  /** Only subscribers can read it. `text` is then null. */
  locked: boolean;
  promoted: boolean;
  text: string | null;
  song: Song | null;
  show: ShowRef | null;
  likes: number;
  liked: boolean;
  comments: number;
  following: boolean;
  createdAt: string;
};

export type Comment = { id: string; author: { id: string; name: string }; text: string; createdAt: string };

export type Play = { id: string; streamUrl: AudioFile; durationSeconds: number };

/** `show` is null for our own Premium ad. */
export type Ad = { id: string; seconds: number; audioUrl: AudioFile | null; show: ShowRef | null };

/** The server decides when a listener is due an ad, so the rule can change without an app update. */
export type StartPlay = { play: Play; ad: null } | { play: null; ad: Ad };

export type FeedScope = 'everyone' | 'following';

/** A file picked on the phone. `file` is only there in a browser. */
export type PickedFile = { uri: string; name: string; mimeType: string; file?: File };

export type Split = { handle: string; percent: number };
export type SongInput = { title: string; genre: string; subscribersFirst: boolean; rightsConfirmed: true; splits: Split[] };
export type MySong = {
  id: string;
  title: string;
  genre: string;
  status: 'awaitingAudio' | 'processing' | 'ready' | 'failed';
  failure: string | null;
  plays: number;
  coverUrl: string | null;
  subscribersOnlyUntil: string | null;
  splits: Split[];
};
export type PostInput = { text: string; audience: 'everyone' | 'subscribers'; songId?: string; showId?: string };

export interface MusicApi {
  listArtists(): Promise<Page<Artist>>;
  getArtist(id: string): Promise<Artist>;
  listArtistPosts(id: string): Promise<Page<Post>>;
  setFollowing(artistId: string, following: boolean): Promise<void>;
  listFollowing(): Promise<Page<Artist>>;

  listSongs(filter?: { artistId?: string }): Promise<Page<Song>>;
  search(query: string): Promise<{ songs: Song[]; artists: Artist[] }>;
  setSongLiked(songId: string, liked: boolean): Promise<void>;
  listLikedSongs(): Promise<Page<Song>>;

  /** Ask before every song. An answer with an ad means: play it, complete it, then ask again. */
  startPlay(songId: string): Promise<StartPlay>;
  /** The server uses these to decide when a play counts and pays the artist. */
  reportProgress(playId: string, positionSeconds: number): Promise<void>;
  completeAd(adId: string): Promise<void>;

  getFeed(scope: FeedScope, cursor?: string): Promise<Page<Post>>;
  getPost(id: string): Promise<Post>;
  setPostLiked(postId: string, liked: boolean): Promise<void>;
  listComments(postId: string): Promise<Page<Comment>>;
  addComment(postId: string, text: string): Promise<void>;

  listMySongs(): Promise<{ items: MySong[] }>;
  createSong(input: SongInput): Promise<MySong>;
  uploadAudio(songId: string, file: PickedFile): Promise<void>;
  uploadCover(songId: string, file: PickedFile): Promise<void>;
  uploadPoster(showId: string, file: PickedFile): Promise<void>;
  uploadPicture(artistId: string, file: PickedFile): Promise<void>;
  createPost(input: PostInput): Promise<Post>;
  deletePost(id: string): Promise<void>;
}

export type ArtistAccount = { id: string; name: string; handle: string; city: string; bio: string };
export type ArtistInput = Omit<ArtistAccount, 'id'>;

export type User = {
  id: string;
  email: string;
  displayName: string;
  premium: { active: boolean; expiresAt: string | null };
  /** Set once the person has opened an artist account. */
  artist: ArtistAccount | null;
};

export type Pricing = {
  premiumMonthlyKobo: number;
  fanSubscriptionMonthlyKobo: number;
  fanSubscriptionCutPercent: number;
  ticketCutPercent: number;
  minPromotionKobo: number;
  adViewKobo: number;
  minWithdrawalKobo: number;
};

export type CheckoutRequest =
  | { kind: 'premium' }
  | { kind: 'fanSubscription'; artistId: string }
  | { kind: 'tickets'; showId: string; tierId: string; quantity: number };

export type Checkout = {
  id: string;
  kind: CheckoutRequest['kind'];
  status: 'pending' | 'paid' | 'expired';
  description: string;
  amountKobo: number;
  /** What reaches the artist after our cut. Null for Premium. */
  artistKeepsKobo: number | null;
  /** The payment page. Null while payments are pretend. */
  payUrl: string | null;
  sandbox: boolean;
  expiresAt: string;
};

export type Subscription = { artistId: string; artistName: string; artistHandle: string; priceKobo: number; expiresAt: string };

export type Tier = { id: string; name: string; priceKobo: number; remaining: number };
export type Show = Omit<ShowRef, 'artist'> & { artist: Omit<ArtistRef, 'pictureUrl'>; remaining: number; tiers: Tier[] };
export type ArtistShow = Show & { sold: number; capacity: number; promotedKobo: number };
export type ShowInput = {
  name: string;
  venue: string;
  city: string;
  startsAt: string;
  tiers: { name: string; priceKobo: number; capacity: number }[];
};

export type Ticket = {
  id: string;
  code: string;
  tierName: string;
  priceKobo: number;
  show: Pick<Show, 'id' | 'name' | 'venue' | 'city' | 'startsAt' | 'posterUrl'> & { artistName: string };
};

export type EarningSource = 'playsPremium' | 'playsAds' | 'fanSubscription' | 'tickets' | 'promotion' | 'withdrawal';
export type EarningsSummary = {
  availableKobo: number;
  /** YYYY-MM in Lagos time. */
  month: string;
  earnedKobo: number;
  bySource: { source: EarningSource; grossKobo: number; cutKobo: number; netKobo: number }[];
};
export type EarningEntry = {
  id: string;
  source: EarningSource;
  label: string;
  occurredAt: string;
  grossKobo: number;
  cutKobo: number;
  /** Change to the balance. Negative for money going out. */
  netKobo: number;
};

export type Bank = { code: string; name: string };
export type PayoutAccount = { bankName: string; accountEnding: string; accountName: string };
export type PayoutAccountInput = { bankCode: string; bankName: string; accountNumber: string; accountName: string };
export type Withdrawal = {
  id: string;
  amountKobo: number;
  status: 'processing' | 'paid' | 'failed';
  bankName: string;
  accountEnding: string;
  createdAt: string;
};

export interface AccountsApi {
  /** Null when signed out. */
  getMe(): Promise<User | null>;
  signUp(input: { email: string; password: string; displayName: string }): Promise<void>;
  signIn(input: { email: string; password: string }): Promise<void>;
  signOut(): Promise<void>;
  becomeArtist(input: ArtistInput): Promise<void>;
  updateArtist(input: Omit<ArtistInput, 'handle'>): Promise<void>;

  getPricing(): Promise<Pricing>;
  /** `key` is made once per payment. Sending it again returns the same checkout, so nobody pays twice. */
  createCheckout(request: CheckoutRequest, key: string): Promise<Checkout>;
  getCheckout(id: string): Promise<Checkout>;
  sandboxPay(checkoutId: string): Promise<Checkout>;
  listSubscriptions(): Promise<{ items: Subscription[] }>;

  listShows(filter?: { artistId?: string }): Promise<Page<Show>>;
  getShow(id: string): Promise<Show>;
  listTickets(): Promise<{ items: Ticket[] }>;

  listMyShows(): Promise<{ items: ArtistShow[] }>;
  createShow(input: ShowInput): Promise<Show>;
  promoteShow(showId: string, budgetKobo: number, key: string): Promise<void>;

  getEarningsSummary(): Promise<EarningsSummary>;
  listEarnings(source?: EarningSource, cursor?: string): Promise<Page<EarningEntry>>;
  listBanks(): Promise<{ items: Bank[] }>;
  getPayoutAccount(): Promise<PayoutAccount | null>;
  setPayoutAccount(input: PayoutAccountInput): Promise<void>;
  withdraw(amountKobo: number, key: string): Promise<void>;
  listWithdrawals(): Promise<{ items: Withdrawal[] }>;
}

export interface SoundHomeApi extends MusicApi, AccountsApi {
  /** Shown on the sign-in screen while the app runs on sample data. */
  signInHint?: string;
}

/** `message` is written for people and can be shown as it is. Branch on `code`. */
export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}
