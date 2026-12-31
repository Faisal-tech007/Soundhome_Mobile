import type { Ad, Song, StartPlay } from '@/api/types';

import { PlayerEngine, type AudioOutput, type AudioStatus } from './engine';

const song = (id: string, locked = false) =>
  ({ id, title: id, durationSeconds: 40, locked, artist: { name: 'Kemi' } }) as Song;
const [a, b, c] = [song('a'), song('b'), song('c')];
const ad: Ad = { id: 'ad1', seconds: 8, audioUrl: null, show: null };

function setup(answers: (StartPlay | Error)[] = []) {
  let send: (s: AudioStatus) => void = () => {};
  const output = {
    load: jest.fn(), play: jest.fn(), pause: jest.fn(), seek: jest.fn(), stop: jest.fn(),
    onStatus: (l: (s: AudioStatus) => void) => void (send = l),
  } satisfies AudioOutput;
  const api = {
    startPlay: jest.fn(async (id: string): Promise<StartPlay> => {
      const answer = answers.shift() ?? { ad: null, play: { id: `play-${id}`, streamUrl: `${id}.m3u8`, durationSeconds: 40 } };
      if (answer instanceof Error) throw answer;
      return answer;
    }),
    reportProgress: jest.fn(async () => {}),
    completeAd: jest.fn(async () => {}),
  };
  const engine = new PlayerEngine(output, api, 'jingle.mp3');
  const status = (s: Partial<AudioStatus>) =>
    send({ position: 0, duration: 40, playing: true, finished: false, failed: false, ...s });
  return { engine, output, api, status, loaded: () => output.load.mock.calls.map(([file]) => file) };
}
const settle = () => new Promise((resolve) => setImmediate(resolve));

test('plays a song, then moves to the next one when it ends', async () => {
  const { engine, status, loaded } = setup();
  engine.playFrom([a, b], a);
  await settle();
  status({ position: 10 });
  expect(engine.getState()).toMatchObject({ song: a, playing: true, position: 10 });
  status({ position: 40, playing: false, finished: true });
  await settle();
  expect(engine.getState().song).toBe(b);
  expect(loaded()).toEqual(['a.m3u8', 'b.m3u8']);
});

test('a late "finished" from the previous song does not skip the new one', async () => {
  const { engine, status } = setup();
  engine.playFrom([a, b, c], a);
  await settle();
  status({ position: 5 });
  engine.next();
  await settle();
  status({ position: 40, playing: false, finished: true });
  await settle();
  expect(engine.getState().song).toBe(b);
});

test('the X stops the sound and closes the player, even while a song is loading', async () => {
  const { engine, output, loaded } = setup();
  engine.playFrom([a], a);
  engine.close();
  await settle();
  expect(output.stop).toHaveBeenCalled();
  expect(loaded()).toEqual([]);
  expect(engine.getState()).toMatchObject({ song: null, playing: false });
});

test('an ad plays for its full time, is completed, and the chosen song follows', async () => {
  const { engine, api, status, loaded } = setup([{ play: null, ad }]);
  engine.playFrom([a, b], a);
  await settle();
  expect(engine.getState().ad).toBe(ad);
  engine.next();
  expect(engine.getState().ad).toBe(ad);
  // The jingle is 5 seconds long, so it plays again to fill 8.
  status({ position: 1, duration: 5 });
  status({ position: 5, duration: 5, playing: false, finished: true });
  expect(engine.getState()).toMatchObject({ ad, position: 5, playing: true });
  engine.playFrom([a, b], b);
  status({ position: 3, duration: 5 });
  await settle();
  expect(api.completeAd).toHaveBeenCalledWith('ad1');
  expect(engine.getState()).toMatchObject({ ad: null, song: b });
  expect(loaded()).toEqual(['jingle.mp3', 'b.m3u8']);
});

test('reports progress every 15 seconds, on pause and on skip', async () => {
  const { engine, api, status } = setup();
  engine.playFrom([a, b], a);
  await settle();
  for (let position = 1; position <= 20; position++) status({ position });
  engine.toggle();
  engine.next();
  expect(api.reportProgress.mock.calls).toEqual([['play-a', 15], ['play-a', 20], ['play-a', 20]]);
});

test('shows a failure when the song cannot start, and pressing play tries again', async () => {
  const { engine } = setup([new Error('offline')]);
  engine.playFrom([a], a);
  await settle();
  expect(engine.getState()).toMatchObject({ failed: true, playing: false });
  engine.toggle();
  await settle();
  expect(engine.getState()).toMatchObject({ failed: false, playing: true });
});

test('locked songs are never played or queued', async () => {
  const { engine } = setup();
  const locked = song('locked', true);
  engine.playFrom([a, locked, b], locked);
  expect(engine.getState().song).toBeNull();
  engine.playFrom([a, locked, b], a);
  engine.next();
  expect(engine.getState().song).toBe(b);
});
