# Focus

A pomodoro timer that stays out of the way. Runs fully in the browser: no accounts, no server, no analytics. Everything you do is stored on your own device.

Live: https://focus.saiff.cyou

## What it does

- Pomodoro cycle with a 25 / 5 default, a long break every 4 sessions, and every length adjustable.
- A short task list. Pick a task and the sessions you finish are counted against it.
- Stats for the last 7 days: focus time per day, sessions today, total focus time, and a streak.
- Optional sounds at the start and end of a session, plus browser notifications when a session finishes.
- Installable PWA. The service worker caches the whole app, so it keeps working offline and a running timer survives a reload.
- English by default with a full Arabic interface (RTL, Arabic numerals and dates). Light and dark themes, following the system on first visit.
- Keyboard: `space` start / pause, `r` reset, `s` skip.

## Screenshots

| Desktop | Mobile |
| --- | --- |
| ![English, light](docs/focus-desktop-en.png) | ![English, dark](docs/focus-mobile-en.png) |
| ![Arabic, dark](docs/focus-desktop-ar.png) | ![Arabic, light](docs/focus-mobile-ar.png) |

## Stack

Vite, React, TypeScript and Tailwind CSS. Static output deployed to Cloudflare Pages. State lives in `localStorage`; there is no backend.

Type: Instrument Serif, Inter Tight and IBM Plex Sans Arabic, all self-hosted, all under the SIL Open Font License.

## Run it

```bash
npm install
npm run dev
```

Build and preview the production bundle:

```bash
npm run build
npm run preview
```

Deploy (Cloudflare Pages project `focus`):

```bash
npx wrangler pages deploy dist --project-name=focus
```
