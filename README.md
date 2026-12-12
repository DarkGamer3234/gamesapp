# GameHub

A responsive browser-game library built with React and Vite.

## Run locally

```bash
npm install
npm run dev
```

## Deploy to Vercel

Import this GitHub repository into Vercel. Use the Vite preset, build command `npm run build`, and output directory `dist`.

## Add the Eaglercraft 26.2 client

The GameHub library now loads Eaglercraft inside its built-in player from:

`public/eaglercraft.html`

Upload your Eaglercraft client HTML file into the repository's `public` folder and name it exactly `eaglercraft.html`. Do not put it in `src`. Vite copies files in `public` to the site root when building. After uploading, wait for Vercel to redeploy, then open Eaglercraft from the GameHub library.

## Included games

- Eaglercraft 26.2 — upload your client to `public/eaglercraft.html`.
- 2048 — built into GameHub; no external website needed.
- Cookie Clicker-style bakery game — built into GameHub; no external website needed.
- Hextris-style ring puzzle — built into GameHub; no external website needed.

## Features

- Play games in the in-site iframe player.
- Open a game in a separate tab if its website blocks embedding.
- Add custom games by URL.
- Search and remove games.
- Import small standalone HTML games for the current browser session.
- Responsive dark interface with orange accents.
- Custom game entries are stored in browser localStorage.

Browser storage does not automatically sync between devices. Only import HTML files you trust.
