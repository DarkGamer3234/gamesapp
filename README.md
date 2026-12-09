# GameHub

A responsive browser-game library built with React and Vite.

## Included games
- Eaglercraft — https://eaglercraft.com/play
- Cookie Clicker — https://orteil.dashnet.org/cookieclicker/
- 2048 — https://play2048.co/
- Hextris — https://hextris.io/

## Run locally
```bash
npm install
npm run dev
```

## Deploy to Vercel
Import this GitHub repository into Vercel. Use the Vite preset, build command `npm run build`, and output directory `dist`.

## Features
- Default games included.
- Add games by title and URL.
- Import standalone HTML games up to 1.5 MB.
- Search, launch and remove games.
- Responsive dark interface with orange accents.
- Custom games are stored in the current browser using localStorage.

Game links open in a new tab because some websites block embedding. Browser storage does not automatically sync between devices. Only import HTML files you trust.
