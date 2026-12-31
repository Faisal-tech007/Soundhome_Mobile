/**
 * What the app needs from the backend. Names follow the Music service's API definition.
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

export interface SoundHomeApi {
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
}
