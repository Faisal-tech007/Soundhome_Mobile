import { createSampleApi, KEMI_EMAIL } from './sample-api';

const password = 'password';
async function asFan() {
  const api = createSampleApi();
  await api.signIn({ email: 'fan@example.com', password });
  return api;
}
async function buy(api: ReturnType<typeof createSampleApi>, request: Parameters<typeof api.createCheckout>[0], key: string) {
  const checkout = await api.createCheckout(request, key);
  await api.sandboxPay(checkout.id);
  return checkout;
}

test('browsing works signed out, but playing does not', async () => {
  const api = createSampleApi();
  expect((await api.listSongs()).items.length).toBeGreaterThan(0);
  await expect(api.startPlay('rice')).rejects.toMatchObject({ code: 'unauthorized' });
});

test('free listeners get an ad before every third song, and Premium ends that', async () => {
  const api = await asFan();
  const kinds: string[] = [];
  const play = async () => {
    const { ad } = await api.startPlay('rice');
    kinds.push(ad ? 'ad' : 'song');
    if (ad) await api.completeAd(ad.id);
  };
  for (let i = 0; i < 7; i++) await play();
  expect(kinds).toEqual(['song', 'song', 'ad', 'song', 'song', 'ad', 'song']);
  await buy(api, { kind: 'premium' }, 'key-premium');
  kinds.length = 0;
  for (let i = 0; i < 4; i++) await play();
  expect(kinds).toEqual(['song', 'song', 'song', 'song']);
});

test('subscribing opens the artist’s private posts and pays them after the cut', async () => {
  const api = await asFan();
  expect(await api.getPost('p3')).toMatchObject({ locked: true, text: null });
  await expect(api.listComments('p3')).rejects.toMatchObject({ code: 'subscribers_only' });
  await buy(api, { kind: 'fanSubscription', artistId: 'kemi' }, 'key-sub');
  expect((await api.getPost('p3')).text).toContain('Voice note');
  expect((await api.getArtist('kemi')).following).toBe(true);

  await api.signIn({ email: KEMI_EMAIL, password });
  expect((await api.listEarnings()).items[0]).toMatchObject({ source: 'fanSubscription', grossKobo: 100_000, netKobo: 90_000 });
});

test('tickets: the same key never charges twice, and stock goes down', async () => {
  const api = await asFan();
  const tier = (await api.getShow('s1')).tiers[0];
  const request = { kind: 'tickets', showId: 's1', tierId: tier.id, quantity: 2 } as const;
  const first = await buy(api, request, 'key-1');
  const again = await buy(api, request, 'key-1');
  expect(again.id).toBe(first.id);
  expect((await api.listTickets()).items).toHaveLength(2);
  expect((await api.getShow('s1')).tiers[0].remaining).toBe(tier.remaining - 2);
  await expect(api.createCheckout({ ...request, quantity: 10_000 }, 'key-2')).rejects.toMatchObject({ code: 'sold_out' });
});

test('a play pays once after 30 seconds, split with collaborators', async () => {
  let time = Date.parse('2027-01-10T12:00:00Z');
  const api = createSampleApi(() => time);
  await api.signIn({ email: KEMI_EMAIL, password });
  const song = await api.createSong({ title: 'New', genre: 'Highlife', subscribersFirst: false, rightsConfirmed: true, splits: [{ handle: 'obi', percent: 25 }] });
  await api.uploadAudio(song.id, { uri: 'file:///new.mp3', name: 'new.mp3', mimeType: 'audio/mpeg' });
  expect((await api.listMySongs()).items[0].status).toBe('processing');
  expect((await api.listSongs()).items.some((s) => s.id === song.id)).toBe(false);
  time += 5000;
  expect((await api.listSongs()).items.some((s) => s.id === song.id)).toBe(true);

  await api.signIn({ email: 'fan@example.com', password });
  const { play } = await api.startPlay(song.id);
  for (const position of [15, 30, 35]) await api.reportProgress(play!.id, position);
  await api.signIn({ email: KEMI_EMAIL, password });
  const entries = (await api.listEarnings('playsAds')).items.filter((e) => e.label.includes('New'));
  expect(entries).toMatchObject([{ grossKobo: 60, netKobo: 42 }]);
});

test('withdrawals and promotions come out of the balance and cannot exceed it', async () => {
  const api = createSampleApi();
  await api.signIn({ email: KEMI_EMAIL, password });
  const { availableKobo } = await api.getEarningsSummary();
  await api.promoteShow('s1', 500_000, 'promo');
  await api.withdraw(1_000_000, 'out');
  await api.withdraw(1_000_000, 'out');
  expect((await api.getEarningsSummary()).availableKobo).toBe(availableKobo - 1_500_000);
  await expect(api.withdraw(availableKobo, 'too-much')).rejects.toMatchObject({ code: 'balance_too_low' });
});

test('a new artist starts with an empty account and can post', async () => {
  const api = await asFan();
  await expect(api.listMySongs()).rejects.toMatchObject({ code: 'artist_only' });
  await expect(api.becomeArtist({ name: 'K', handle: 'kemi', city: '', bio: '' })).rejects.toMatchObject({ code: 'handle_taken' });
  await api.becomeArtist({ name: 'Ada', handle: 'ada_sings', city: 'Aba', bio: '' });
  expect((await api.getEarningsSummary()).availableKobo).toBe(0);
  await api.createPost({ text: 'Hello', audience: 'everyone' });
  expect((await api.getFeed('everyone')).items[0]).toMatchObject({ text: 'Hello', artist: { name: 'Ada' } });
});
