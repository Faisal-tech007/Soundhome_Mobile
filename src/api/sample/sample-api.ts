import type { Artist, ArtistRef, Comment, Page, Post, ShowRef, Song, SoundHomeApi } from '../types';
import * as data from './data';

/** Free listeners hear one ad after every two songs. A guess for now, like the server's setting will be. */
const SONGS_BETWEEN_ADS = 2;

function find<T extends { id: string }>(list: T[], id: string, what: string): T {
  const item = list.find((x) => x.id === id);
  if (!item) throw new Error(`${what} not found`);
  return item;
}

const page = <T>(items: T[]): Page<T> => ({ items, nextCursor: null });

/** The Music service, pretended in memory. Likes, follows and comments last until the app restarts. */
export function createSampleApi(now: () => number = Date.now): SoundHomeApi {
  const startedAt = now();
  const minutesAgo = (minutes: number) => new Date(startedAt - minutes * 60_000).toISOString();

  const likedSongs = new Set<string>(['rice']);
  const likedPosts = new Set<string>();
  // The follower counts in the data already include these two.
  const followedAtStart = ['obi', 'harm'];
  const followed = new Set<string>(followedAtStart);
  const extraPlays = new Map<string, number>();
  let songsSinceAd = 0;
  let nextId = 1;
  const comments = new Map<string, Comment[]>(
    data.posts.map((p) => [
      p.id,
      p.comments.map((c, i) => ({
        id: `${p.id}-${i}`,
        author: { id: c.author, name: c.author },
        text: c.text,
        createdAt: minutesAgo((p.minutesAgo * (i + 1)) / (p.comments.length + 1)),
      })),
    ]),
  );

  const toRef = (id: string): ArtistRef => {
    const a = find(data.artists, id, 'Artist');
    return { id: a.id, name: a.name, handle: a.id, pictureUrl: `sample:faces/${a.id}` };
  };
  const toArtist = (a: (typeof data.artists)[number]): Artist => ({
    ...toRef(a.id),
    city: a.city,
    bio: a.bio,
    followers: a.followers + Number(followed.has(a.id)) - Number(followedAtStart.includes(a.id)),
    following: followed.has(a.id),
    subscribed: false,
  });
  const toSong = (s: (typeof data.songs)[number]): Song => ({
    id: s.id,
    title: s.title,
    genre: s.genre,
    artist: toRef(s.by),
    durationSeconds: s.seconds,
    plays: s.plays + (extraPlays.get(s.id) ?? 0),
    coverUrl: `sample:covers/${s.id}`,
    liked: likedSongs.has(s.id),
    locked: false,
  });
  const toShow = (id: string): ShowRef => {
    const { by, poster, fromPriceNaira, ...show } = find(data.shows, id, 'Show');
    return { ...show, artist: toRef(by), posterUrl: `sample:covers/${poster}`, fromPriceKobo: fromPriceNaira * 100 };
  };
  const toPost = (p: (typeof data.posts)[number]): Post => ({
    id: p.id,
    artist: toRef(p.by),
    audience: p.subscribersOnly ? 'subscribers' : 'everyone',
    locked: !!p.subscribersOnly,
    promoted: false,
    text: p.subscribersOnly ? null : p.text,
    song: p.song ? toSong(find(data.songs, p.song, 'Song')) : null,
    show: p.show ? toShow(p.show) : null,
    likes: p.likes + Number(likedPosts.has(p.id)),
    liked: likedPosts.has(p.id),
    comments: comments.get(p.id)?.length ?? 0,
    following: followed.has(p.by),
    createdAt: minutesAgo(p.minutesAgo),
  });
  const mark = (set: Set<string>, id: string, on: boolean) => void (on ? set.add(id) : set.delete(id));

  return {
    async listArtists() {
      return page(data.artists.map(toArtist));
    },
    async getArtist(id) {
      return toArtist(find(data.artists, id, 'Artist'));
    },
    async listArtistPosts(id) {
      return page(data.posts.filter((p) => p.by === id).map(toPost));
    },
    async setFollowing(id, following) {
      mark(followed, id, following);
    },
    async listFollowing() {
      return page(data.artists.filter((a) => followed.has(a.id)).map(toArtist));
    },

    async listSongs(filter) {
      return page(data.songs.filter((s) => !filter?.artistId || s.by === filter.artistId).map(toSong));
    },
    async search(query) {
      const q = query.trim().toLowerCase();
      const matches = (...words: string[]) => words.join(' ').toLowerCase().includes(q);
      return {
        songs: data.songs.map(toSong).filter((s) => matches(s.title, s.artist.name, s.genre)),
        artists: data.artists.map(toArtist).filter((a) => matches(a.name)),
      };
    },
    async setSongLiked(id, liked) {
      mark(likedSongs, id, liked);
    },
    async listLikedSongs() {
      return page(data.songs.filter((s) => likedSongs.has(s.id)).map(toSong));
    },

    async startPlay(songId) {
      const song = find(data.songs, songId, 'Song');
      if (songsSinceAd >= SONGS_BETWEEN_ADS) {
        return { play: null, ad: { id: `ad-${nextId++}`, seconds: 8, audioUrl: data.adAudio, show: toShow('s2') } };
      }
      songsSinceAd++;
      extraPlays.set(songId, (extraPlays.get(songId) ?? 0) + 1);
      return { ad: null, play: { id: `play-${nextId++}`, streamUrl: song.audio, durationSeconds: song.seconds } };
    },
    async reportProgress() {},
    async completeAd() {
      songsSinceAd = 0;
    },

    async getFeed(scope) {
      return page(data.posts.map(toPost).filter((p) => scope === 'everyone' || p.following));
    },
    async getPost(id) {
      return toPost(find(data.posts, id, 'Post'));
    },
    async setPostLiked(id, liked) {
      mark(likedPosts, id, liked);
    },
    async listComments(postId) {
      return page(comments.get(postId) ?? []);
    },
    async addComment(postId, text) {
      const comment = { id: `c-${nextId++}`, author: { id: 'you', name: 'You' }, text, createdAt: new Date(now()).toISOString() };
      comments.set(postId, [comment, ...(comments.get(postId) ?? [])]);
    },
  };
}
