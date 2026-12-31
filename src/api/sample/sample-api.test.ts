import { createSampleApi } from './sample-api';

test('gives an ad before the third song, and again after two more', async () => {
  const api = createSampleApi();
  const kinds: string[] = [];
  for (let i = 0; i < 7; i++) {
    const { ad } = await api.startPlay('rice');
    kinds.push(ad ? 'ad' : 'song');
    if (ad) await api.completeAd(ad.id);
  }
  expect(kinds).toEqual(['song', 'song', 'ad', 'song', 'song', 'ad', 'song']);
});

test('following an artist changes their count and the Following feed', async () => {
  const api = createSampleApi();
  const before = await api.getArtist('kemi');
  await api.setFollowing('kemi', true);
  expect((await api.getArtist('kemi')).followers).toBe(before.followers + 1);
  expect((await api.getFeed('following')).items.some((p) => p.artist.id === 'kemi')).toBe(true);
});

test('hides the text of posts for subscribers', async () => {
  const locked = (await createSampleApi().getFeed('everyone')).items.filter((p) => p.locked);
  expect(locked.length).toBeGreaterThan(0);
  expect(locked.every((p) => p.text === null)).toBe(true);
});

test('a comment is added at the top and counted', async () => {
  const api = createSampleApi();
  await api.addComment('p4', 'Beautiful');
  expect((await api.listComments('p4')).items[0]).toMatchObject({ text: 'Beautiful', author: { name: 'You' } });
  expect((await api.getPost('p4')).comments).toBe(1);
});
