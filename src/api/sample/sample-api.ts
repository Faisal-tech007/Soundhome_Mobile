import {
  ApiError,
  type Artist,
  type ArtistAccount,
  type ArtistRef,
  type ArtistShow,
  type AudioFile,
  type Checkout,
  type CheckoutRequest,
  type Comment,
  type EarningEntry,
  type EarningSource,
  type MySong,
  type Page,
  type PayoutAccount,
  type Post,
  type Show,
  type ShowRef,
  type Song,
  type SoundHomeApi,
  type Split,
  type Ticket,
  type User,
  type Withdrawal,
} from '../types';
import * as data from './data';

/** Free listeners hear one ad after every two songs. A guess for now. */
const SONGS_BETWEEN_ADS = 2;
const MONTH = 30 * 24 * 60 * 60_000;
const WEEK = 7 * 24 * 60 * 60_000;
const PROCESSING_MS = 3000;

export const KEMI_EMAIL = 'kemi@example.com';

type ArtistRow = ArtistAccount & { pictureUrl: string | null; followers: number };
type SongRow = {
  id: string; by: string; title: string; genre: string; seconds: number; plays: number; audio: AudioFile | null;
  coverUrl: string | null; readyAt: number; subscribersOnlyUntil: number; splits: Split[];
};
type ShowRow = {
  id: string; by: string; name: string; venue: string; city: string; startsAt: string; posterUrl: string | null; promotedKobo: number;
  tiers: { id: string; name: string; priceKobo: number; capacity: number; sold: number }[];
};
type PostRow = {
  id: string; by: string; at: number; text: string; subscribersOnly: boolean; likes: number; song?: string; show?: string; comments: Comment[];
};
type Account = {
  user: User; likedSongs: Set<string>; likedPosts: Set<string>; following: Set<string>;
  /** Artist id to when the subscription ends. */
  subscriptions: Map<string, number>;
  tickets: Ticket[]; songsSinceAd: number;
};

/**
 * Both services, pretended in memory. Everything resets when the app restarts.
 * What a fan pays really does reach the artist's sample account, so the two sides can be tried together.
 */
export function createSampleApi(now: () => number = Date.now): SoundHomeApi {
  let lastId = 0;
  const newId = (kind: string) => `${kind}-${++lastId}`;
  const iso = (time: number) => new Date(time).toISOString();
  const started = now();

  const artists: ArtistRow[] = data.artists.map((a) => ({ ...a, handle: a.id, pictureUrl: `sample:faces/${a.id}` }));
  const songs: SongRow[] = data.songs.map((s) => ({ ...s, coverUrl: `sample:covers/${s.id}`, readyAt: 0, subscribersOnlyUntil: 0, splits: [] }));
  const shows: ShowRow[] = data.shows.map(({ poster, promotedNaira, tiers, ...s }) => ({
    ...s,
    posterUrl: `sample:covers/${poster}`,
    promotedKobo: promotedNaira * 100,
    tiers: tiers.map((t) => ({ id: `${s.id}-${t.name}`, name: t.name, priceKobo: t.naira * 100, capacity: t.capacity, sold: t.sold })),
  }));
  const posts: PostRow[] = data.posts.map(({ minutesAgo, comments, subscribersOnly, ...p }) => ({
    ...p,
    subscribersOnly: !!subscribersOnly,
    at: started - minutesAgo * 60_000,
    comments: comments.map((c, i) => ({
      id: newId('comment'),
      author: { id: c.author, name: c.author },
      text: c.text,
      createdAt: iso(started - (minutesAgo * 60_000 * (i + 1)) / (comments.length + 1)),
    })),
  }));
  const ledgers = new Map<string, EarningEntry[]>();
  const payoutAccounts = new Map<string, PayoutAccount>();
  const withdrawals = new Map<string, Withdrawal[]>();
  const checkouts = new Map<string, { checkout: Checkout; request: CheckoutRequest; account: Account; key: string }>();
  const plays = new Map<string, { song: SongRow; premium: boolean; counted: boolean }>();
  const usedKeys = new Set<string>();

  const newAccount = (email: string, displayName: string, artist: ArtistAccount | null = null): Account => ({
    user: { id: newId('user'), email, displayName, premium: { active: false, expiresAt: null }, artist },
    likedSongs: new Set(), likedPosts: new Set(), following: new Set(), subscriptions: new Map(), tickets: [], songsSinceAd: 0,
  });
  const toAccount = ({ id, name, handle, city, bio }: ArtistRow): ArtistAccount => ({ id, name, handle, city, bio });
  const accounts = new Map<string, Account>([[KEMI_EMAIL, newAccount(KEMI_EMAIL, 'Kemi', toAccount(artists[0]))]]);
  ledgers.set('kemi', data.kemiEarnings.map((e) => ({
    id: newId('entry'),
    source: e.source,
    label: e.label,
    occurredAt: iso(started - e.daysAgo * 24 * 60 * 60_000),
    grossKobo: e.grossNaira * 100,
    cutKobo: e.cutNaira * 100,
    netKobo: (e.grossNaira - e.cutNaira) * 100,
  })));
  payoutAccounts.set('kemi', { bankName: 'First Example Bank', accountEnding: '4021', accountName: 'Kemi Sundays' });

  let current: Account | null = null;

  // ---- who is asking ----
  const signedIn = (): Account => {
    if (!current) throw new ApiError('unauthorized', 'Sign in first.');
    return current;
  };
  const myArtist = (): ArtistRow => {
    const id = signedIn().user.artist?.id;
    if (!id) throw new ApiError('artist_only', 'Open an artist account first.');
    return find(artists, id);
  };
  const isMine = (artistId: string) => current?.user.artist?.id === artistId;
  const subscribed = (artistId: string) => isMine(artistId) || (current?.subscriptions.get(artistId) ?? 0) > now();

  function find<T extends { id: string }>(list: T[], id: string): T {
    const item = list.find((x) => x.id === id);
    if (!item) throw new ApiError('not_found', 'We could not find that.');
    return item;
  }
  const page = <T>(items: T[]): Page<T> => ({ items, nextCursor: null });
  const mark = (set: Set<string>, id: string, on: boolean) => void (on ? set.add(id) : set.delete(id));

  // ---- money ----
  const ledger = (artistId: string) => {
    if (!ledgers.has(artistId)) ledgers.set(artistId, []);
    return ledgers.get(artistId)!;
  };
  const balance = (artistId: string) => ledger(artistId).reduce((sum, e) => sum + e.netKobo, 0);
  const cutOf = (kobo: number, percent: number) => Math.round((kobo * percent) / 100);
  const record = (artistId: string, source: EarningSource, label: string, grossKobo: number, cutKobo = 0) =>
    ledger(artistId).unshift({ id: newId('entry'), source, label, occurredAt: iso(now()), grossKobo, cutKobo, netKobo: grossKobo - cutKobo });
  const countPlay = (song: SongRow, premium: boolean) => {
    song.plays++;
    const gross = premium ? data.pricing.premiumPlayKobo : data.pricing.adPlayKobo;
    let left = gross;
    for (const split of song.splits) {
      const share = cutOf(gross, split.percent);
      left -= share;
      const partner = artists.find((a) => a.handle === split.handle);
      if (partner) recordPlay(partner.id, song, premium, share);
    }
    recordPlay(song.by, song, premium, left);
  };
  const recordPlay = (artistId: string, song: SongRow, premium: boolean, gross: number) =>
    record(artistId, premium ? 'playsPremium' : 'playsAds', `1 play of ${song.title}`, gross, cutOf(gross, data.pricing.streamCutPercent));

  // ---- shapes the app sees ----
  const toRef = (id: string): ArtistRef => {
    const a = find(artists, id);
    return { id: a.id, name: a.name, handle: a.handle, pictureUrl: a.pictureUrl };
  };
  const toArtist = (a: ArtistRow): Artist => ({
    ...toRef(a.id),
    city: a.city,
    bio: a.bio,
    followers: a.followers,
    following: !!current?.following.has(a.id),
    subscribed: subscribed(a.id),
  });
  const isPublic = (s: SongRow) => s.audio !== null && s.readyAt <= now();
  const toSong = (s: SongRow): Song => ({
    id: s.id,
    title: s.title,
    genre: s.genre,
    artist: toRef(s.by),
    durationSeconds: s.seconds,
    plays: s.plays,
    coverUrl: s.coverUrl,
    liked: !!current?.likedSongs.has(s.id),
    locked: s.subscribersOnlyUntil > now() && !subscribed(s.by),
  });
  const toMySong = (s: SongRow): MySong => ({
    id: s.id,
    title: s.title,
    genre: s.genre,
    status: s.audio === null ? 'awaitingAudio' : isPublic(s) ? 'ready' : 'processing',
    failure: null,
    plays: s.plays,
    coverUrl: s.coverUrl,
    subscribersOnlyUntil: s.subscribersOnlyUntil > now() ? iso(s.subscribersOnlyUntil) : null,
    splits: s.splits,
  });
  const toShow = (s: ShowRow): Show => ({
    id: s.id,
    name: s.name,
    venue: s.venue,
    city: s.city,
    startsAt: s.startsAt,
    posterUrl: s.posterUrl,
    artist: toRef(s.by),
    fromPriceKobo: Math.min(...s.tiers.map((t) => t.priceKobo)),
    remaining: s.tiers.reduce((sum, t) => sum + t.capacity - t.sold, 0),
    tiers: s.tiers.map((t) => ({ id: t.id, name: t.name, priceKobo: t.priceKobo, remaining: t.capacity - t.sold })),
  });
  const toShowRef = (s: ShowRow): ShowRef => {
    const { remaining, tiers, ...show } = toShow(s);
    return { ...show, artist: toRef(s.by) };
  };
  const comingShows = () => shows.filter((s) => Date.parse(s.startsAt) > now()).sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const toPost = (p: PostRow): Post => {
    const locked = p.subscribersOnly && !subscribed(p.by);
    const song = songs.find((s) => s.id === p.song);
    const show = shows.find((s) => s.id === p.show);
    return {
      id: p.id,
      artist: toRef(p.by),
      audience: p.subscribersOnly ? 'subscribers' : 'everyone',
      locked,
      promoted: false,
      text: locked ? null : p.text,
      song: song && isPublic(song) ? toSong(song) : null,
      show: show ? toShowRef(show) : null,
      likes: p.likes,
      liked: !!current?.likedPosts.has(p.id),
      comments: p.comments.length,
      following: !!current?.following.has(p.by),
      createdAt: iso(p.at),
    };
  };
  const newestPosts = () => [...posts].sort((a, b) => b.at - a.at);
  const readablePost = (id: string) => {
    const post = find(posts, id);
    if (post.subscribersOnly && !subscribed(post.by)) throw new ApiError('subscribers_only', 'This post is for subscribers.');
    return post;
  };

  const finish = ({ checkout, request, account }: { checkout: Checkout; request: CheckoutRequest; account: Account }) => {
    checkout.status = 'paid';
    if (request.kind === 'premium') {
      account.user.premium = { active: true, expiresAt: iso(now() + MONTH) };
    } else if (request.kind === 'fanSubscription') {
      account.subscriptions.set(request.artistId, now() + MONTH);
      if (!account.following.has(request.artistId)) find(artists, request.artistId).followers++;
      account.following.add(request.artistId);
      record(request.artistId, 'fanSubscription', 'New subscriber', checkout.amountKobo, checkout.amountKobo - checkout.artistKeepsKobo!);
    } else {
      const show = find(shows, request.showId);
      const tier = find(show.tiers, request.tierId);
      const { id, name, venue, city, startsAt, posterUrl, artist } = toShow(show);
      for (let i = 0; i < request.quantity; i++) {
        const number = ++lastId;
        account.tickets.unshift({
          id: `ticket-${number}`,
          code: `SH-${4100 + number * 37}`,
          tierName: tier.name,
          priceKobo: tier.priceKobo,
          show: { id, name, venue, city, startsAt, posterUrl, artistName: artist.name },
        });
      }
      const label = `${show.name}, ${request.quantity} ${request.quantity === 1 ? 'ticket' : 'tickets'}`;
      record(show.by, 'tickets', label, checkout.amountKobo, checkout.amountKobo - checkout.artistKeepsKobo!);
    }
  };

  return {
    signInHint: `This is a sample version. Any email and an 8-letter password work. To see an artist's side with earnings, use ${KEMI_EMAIL}.`,

    // ---- Music service ----
    async listArtists() {
      return page(artists.map(toArtist));
    },
    async getArtist(id) {
      return toArtist(find(artists, id));
    },
    async listArtistPosts(id) {
      return page(newestPosts().filter((p) => p.by === id).map(toPost));
    },
    async setFollowing(id, following) {
      const mine = signedIn().following;
      if (mine.has(id) !== following) find(artists, id).followers += following ? 1 : -1;
      mark(mine, id, following);
    },
    async listFollowing() {
      const mine = signedIn().following;
      return page(artists.filter((a) => mine.has(a.id)).map(toArtist));
    },
    async listSongs(filter) {
      return page(songs.filter((s) => isPublic(s) && (!filter?.artistId || s.by === filter.artistId)).map(toSong));
    },
    async search(query) {
      const q = query.trim().toLowerCase();
      const matches = (...words: string[]) => words.join(' ').toLowerCase().includes(q);
      return {
        songs: songs.filter(isPublic).map(toSong).filter((s) => matches(s.title, s.artist.name, s.genre)),
        artists: artists.map(toArtist).filter((a) => matches(a.name)),
      };
    },
    async setSongLiked(id, liked) {
      mark(signedIn().likedSongs, id, liked);
    },
    async listLikedSongs() {
      const mine = signedIn().likedSongs;
      return page(songs.filter((s) => mine.has(s.id)).map(toSong));
    },

    async startPlay(songId) {
      const me = signedIn();
      const song = find(songs, songId);
      if (toSong(song).locked) throw new ApiError('subscribers_only', 'This song is out for subscribers first.');
      if (!me.user.premium.active && me.songsSinceAd >= SONGS_BETWEEN_ADS) {
        const promoted = comingShows().sort((a, b) => b.promotedKobo - a.promotedKobo)[0];
        const show = promoted?.promotedKobo ? toShowRef(promoted) : null;
        return { play: null, ad: { id: newId('ad'), seconds: 8, audioUrl: data.adAudio, show } };
      }
      me.songsSinceAd++;
      const id = newId('play');
      plays.set(id, { song, premium: me.user.premium.active, counted: false });
      return { ad: null, play: { id, streamUrl: song.audio!, durationSeconds: song.seconds } };
    },
    async reportProgress(playId, position) {
      const play = plays.get(playId);
      if (!play || play.counted || position < 30) return;
      play.counted = true;
      countPlay(play.song, play.premium);
    },
    async completeAd() {
      signedIn().songsSinceAd = 0;
    },

    async getFeed(scope) {
      const mine = scope === 'following' ? signedIn().following : null;
      return page(newestPosts().filter((p) => !mine || mine.has(p.by)).map(toPost));
    },
    async getPost(id) {
      return toPost(find(posts, id));
    },
    async setPostLiked(id, liked) {
      const mine = signedIn().likedPosts;
      if (mine.has(id) !== liked) find(posts, id).likes += liked ? 1 : -1;
      mark(mine, id, liked);
    },
    async listComments(postId) {
      return page([...readablePost(postId).comments]);
    },
    async addComment(postId, text) {
      const { user } = signedIn();
      const author = { id: user.id, name: user.artist?.name ?? user.displayName };
      readablePost(postId).comments.unshift({ id: newId('comment'), author, text, createdAt: iso(now()) });
    },

    async listMySongs() {
      const { id } = myArtist();
      return { items: songs.filter((s) => s.by === id).map(toMySong) };
    },
    async createSong(input) {
      const me = myArtist();
      for (const split of input.splits) {
        if (split.handle === me.handle || !artists.some((a) => a.handle === split.handle)) {
          throw new ApiError('unknown_collaborator', `There is no other artist called @${split.handle} on SoundHome.`);
        }
      }
      if (input.splits.reduce((sum, s) => sum + s.percent, 0) >= 100) {
        throw new ApiError('bad_split', 'The shares must leave something for you.');
      }
      const song: SongRow = {
        id: newId('song'), by: me.id, title: input.title, genre: input.genre, seconds: 0, plays: 0, audio: null, coverUrl: null,
        readyAt: Infinity, subscribersOnlyUntil: input.subscribersFirst ? now() + WEEK : 0, splits: input.splits,
      };
      songs.unshift(song);
      return toMySong(song);
    },
    async uploadAudio(songId, file) {
      const song = find(songs, songId);
      song.audio = file.uri;
      song.readyAt = now() + PROCESSING_MS;
    },
    async uploadCover(songId, file) {
      find(songs, songId).coverUrl = file.uri;
    },
    async uploadPoster(showId, file) {
      find(shows, showId).posterUrl = file.uri;
    },
    async uploadPicture(artistId, file) {
      find(artists, artistId).pictureUrl = file.uri;
    },
    async createPost(input) {
      const post: PostRow = {
        id: newId('post'), by: myArtist().id, at: now(), text: input.text, subscribersOnly: input.audience === 'subscribers',
        likes: 0, song: input.songId, show: input.showId, comments: [],
      };
      posts.unshift(post);
      return toPost(post);
    },
    async deletePost(id) {
      const { id: me } = myArtist();
      const at = posts.findIndex((p) => p.id === id && p.by === me);
      if (at >= 0) posts.splice(at, 1);
    },

    // ---- Accounts service ----
    async getMe() {
      return current && { ...current.user };
    },
    async signUp({ email, displayName }) {
      const key = email.toLowerCase();
      if (accounts.has(key)) throw new ApiError('email_taken', 'That email already has an account. Sign in instead.');
      current = newAccount(email, displayName);
      accounts.set(key, current);
    },
    async signIn({ email }) {
      const key = email.toLowerCase();
      current = accounts.get(key) ?? newAccount(email, email.split('@')[0]);
      accounts.set(key, current);
    },
    async signOut() {
      current = null;
    },
    async becomeArtist(input) {
      const me = signedIn();
      if (me.user.artist) throw new ApiError('already_artist', 'You already have an artist account.');
      if (artists.some((a) => a.handle === input.handle)) throw new ApiError('handle_taken', 'That handle is taken. Try another.');
      const artist: ArtistRow = { ...input, id: newId('artist'), pictureUrl: null, followers: 0 };
      artists.push(artist);
      me.user.artist = toAccount(artist);
    },
    async updateArtist(input) {
      const artist = Object.assign(myArtist(), input);
      signedIn().user.artist = toAccount(artist);
    },

    async getPricing() {
      return data.pricing;
    },
    async createCheckout(request, key) {
      const account = signedIn();
      const before = [...checkouts.values()].find((c) => c.key === key);
      if (before) return { ...before.checkout };
      const { pricing } = data;
      let description = 'SoundHome Premium, one month';
      let amountKobo = pricing.premiumMonthlyKobo;
      let artistKeepsKobo: number | null = null;
      if (request.kind === 'fanSubscription') {
        if (isMine(request.artistId)) throw new ApiError('own_artist', 'This is your own artist account.');
        description = `Subscription to ${find(artists, request.artistId).name}, one month`;
        amountKobo = pricing.fanSubscriptionMonthlyKobo;
        artistKeepsKobo = amountKobo - cutOf(amountKobo, pricing.fanSubscriptionCutPercent);
      } else if (request.kind === 'tickets') {
        const show = find(shows, request.showId);
        const tier = find(show.tiers, request.tierId);
        if (isMine(show.by)) throw new ApiError('own_artist', 'This is your own show.');
        if (tier.capacity - tier.sold < request.quantity) throw new ApiError('sold_out', 'There are not enough tickets left.');
        tier.sold += request.quantity;
        description = `${show.name}, ${request.quantity} × ${tier.name}`;
        amountKobo = tier.priceKobo * request.quantity;
        artistKeepsKobo = amountKobo - cutOf(amountKobo, pricing.ticketCutPercent);
      }
      const checkout: Checkout = {
        id: newId('checkout'), kind: request.kind, status: 'pending', description, amountKobo, artistKeepsKobo,
        payUrl: null, sandbox: true, expiresAt: iso(now() + 15 * 60_000),
      };
      checkouts.set(checkout.id, { checkout, request, account, key });
      return { ...checkout };
    },
    async getCheckout(id) {
      const found = checkouts.get(id);
      if (!found) throw new ApiError('not_found', 'We could not find that payment.');
      return { ...found.checkout };
    },
    async sandboxPay(id) {
      const found = checkouts.get(id);
      if (!found) throw new ApiError('not_found', 'We could not find that payment.');
      if (found.checkout.status === 'pending') finish(found);
      return { ...found.checkout };
    },
    async listSubscriptions() {
      const mine = [...signedIn().subscriptions].filter(([, ends]) => ends > now());
      return {
        items: mine.map(([artistId, ends]) => {
          const { name, handle } = find(artists, artistId);
          return { artistId, artistName: name, artistHandle: handle, priceKobo: data.pricing.fanSubscriptionMonthlyKobo, expiresAt: iso(ends) };
        }),
      };
    },

    async listShows(filter) {
      return page(comingShows().filter((s) => !filter?.artistId || s.by === filter.artistId).map(toShow));
    },
    async getShow(id) {
      return toShow(find(shows, id));
    },
    async listTickets() {
      return { items: [...signedIn().tickets] };
    },
    async listMyShows() {
      const { id } = myArtist();
      const items = shows.filter((s) => s.by === id).map((s): ArtistShow => ({
        ...toShow(s),
        sold: s.tiers.reduce((sum, t) => sum + t.sold, 0),
        capacity: s.tiers.reduce((sum, t) => sum + t.capacity, 0),
        promotedKobo: s.promotedKobo,
      }));
      return { items };
    },
    async createShow(input) {
      const show: ShowRow = {
        ...input, id: newId('show'), by: myArtist().id, posterUrl: null, promotedKobo: 0,
        tiers: input.tiers.map((t) => ({ ...t, id: newId('tier'), sold: 0 })),
      };
      shows.push(show);
      // The Music service also tells fans about every new show.
      posts.unshift({
        id: newId('post'), by: show.by, at: now(), text: `New show: ${show.name}. Tickets are open.`, subscribersOnly: false,
        likes: 0, show: show.id, comments: [],
      });
      return toShow(show);
    },
    async promoteShow(showId, budgetKobo, key) {
      if (usedKeys.has(key)) return;
      const me = myArtist();
      const show = find(shows, showId);
      if (budgetKobo > balance(me.id)) throw new ApiError('balance_too_low', 'That is more than your balance.');
      usedKeys.add(key);
      show.promotedKobo += budgetKobo;
      record(me.id, 'promotion', show.name, -budgetKobo);
    },

    async getEarningsSummary() {
      const { id } = myArtist();
      const lagosMonth = (time: number) => iso(time + 60 * 60_000).slice(0, 7);
      const month = lagosMonth(now());
      const sources: EarningSource[] = ['tickets', 'fanSubscription', 'playsPremium', 'playsAds'];
      const bySource = sources.map((source) => {
        const entries = ledger(id).filter((e) => e.source === source && lagosMonth(Date.parse(e.occurredAt)) === month);
        const sum = (pick: (e: EarningEntry) => number) => entries.reduce((total, e) => total + pick(e), 0);
        return { source, grossKobo: sum((e) => e.grossKobo), cutKobo: sum((e) => e.cutKobo), netKobo: sum((e) => e.netKobo) };
      });
      return { availableKobo: balance(id), month, earnedKobo: bySource.reduce((sum, s) => sum + s.netKobo, 0), bySource };
    },
    async listEarnings(source) {
      return page(ledger(myArtist().id).filter((e) => !source || e.source === source));
    },
    async listBanks() {
      return { items: data.banks };
    },
    async getPayoutAccount() {
      return payoutAccounts.get(myArtist().id) ?? null;
    },
    async setPayoutAccount({ bankName, accountNumber, accountName }) {
      payoutAccounts.set(myArtist().id, { bankName, accountEnding: accountNumber.slice(-4), accountName });
    },
    async withdraw(amountKobo, key) {
      if (usedKeys.has(key)) return;
      const { id } = myArtist();
      const bank = payoutAccounts.get(id);
      if (!bank) throw new ApiError('no_payout_account', 'Add your bank account first.');
      if (amountKobo > balance(id)) throw new ApiError('balance_too_low', 'That is more than your balance.');
      usedKeys.add(key);
      record(id, 'withdrawal', `To ${bank.bankName}, account ending ${bank.accountEnding}`, -amountKobo);
      const { bankName, accountEnding } = bank;
      withdrawals.set(id, [
        { id: newId('withdrawal'), amountKobo, status: 'processing', bankName, accountEnding, createdAt: iso(now()) },
        ...(withdrawals.get(id) ?? []),
      ]);
    },
    async listWithdrawals() {
      return { items: withdrawals.get(myArtist().id) ?? [] };
    },
  };
}
