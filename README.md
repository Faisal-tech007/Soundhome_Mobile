# SoundHome mobile

The SoundHome phone app for Android and iPhone, built with [Expo](https://expo.dev) (React Native) and TypeScript.

## What works now

- **Listen:** browse and search songs and artists, and play them. Music keeps playing with the phone locked.
- **Player:** a small bar and a full screen, with next, previous, seek, and an X that stops and closes it.
- **Ads:** free listeners hear an ad between songs.
- **Feed:** posts from everyone or only artists you follow, with likes and comments.
- **You:** liked songs and followed artists.

All content is invented sample data, and likes and comments are forgotten when the app restarts. Not built yet: sign-in,
Premium, artist subscriptions, tickets, and the artist side (uploads and earnings).

## Run it

You need [Node 22.13 or newer](https://nodejs.org).

```sh
npm install
npm start
```

Then, on your phone, install **Expo Go** and scan the QR code. On iPhone, also sign in to the same free Expo account in
Expo Go and in the terminal (`npx expo login`). The phone and computer must be on the same Wi-Fi.

Press `w` in the terminal to open the app in a browser instead.

Expo Go is for trying the app out. Lock screen controls and background play need a
[development build](https://docs.expo.dev/develop/development-builds/introduction/) to test properly.

## Where things are

| Folder | What is in it |
| --- | --- |
| `src/app` | One file per screen. The file path is the address. |
| `src/components` | Pieces the screens share |
| `src/player` | The music player: `engine.ts` decides what plays next, `audio-output.ts` makes the sound |
| `src/api` | The backend, as the app sees it. `index.ts` chooses between sample data and the real one |
| `src/theme.ts` | Every colour, font and text style |

## Check it

```sh
npm run typecheck
npm run lint
npm test
```

GitHub runs the same three on every pull request.
