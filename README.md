# HH Goa 2026 — Frame / ID Card Generator (React + Vite)

Upload a photo, get a branded HH Goa 2026 graphic — PFP frame, Builder ID card, or
a combined Squad frame for teammates. Renders on a `<canvas>`, entirely client-side.

## Run locally

```bash
npm install
npm run dev
```

Visit the local URL Vite prints (usually `http://localhost:5173`).

## Build for production

```bash
npm run build
```

Outputs static files to `dist/`.

## Deploy

This is a static site — any static host works.

- **Vercel**: `npx vercel` from this folder, or connect the repo in the Vercel
  dashboard and it auto-detects Vite (build command `npm run build`, output `dist`).
- **Netlify**: drag-and-drop the `dist/` folder after `npm run build`, or connect
  the repo (build command `npm run build`, publish directory `dist`).
- **GitHub Pages**: run `npm run build`, then publish `dist/` (e.g. via the
  `gh-pages` package or a GitHub Actions workflow). If deploying to a
  `username.github.io/repo-name` subpath, set `base: '/repo-name/'` in
  `vite.config.js` first.

No environment variables, no API keys, no backend required.

## Notes

- HEIC/HEIF photos are converted client-side via `heic2any`, loaded from a CDN
  only when a HEIC file is uploaded.
- Photo orientation (EXIF) is corrected via `createImageBitmap`, and large
  photos are downscaled to a 2200px max dimension before rendering, so big
  phone-camera photos stay fast.
- The QR code on the Builder ID and Squad outputs links to `window.location.href`
  — it'll point wherever you deploy this.
- Sharing prefers the Web Share API (attaches the actual PNG on supported
  mobile browsers); otherwise it downloads the PNG and opens a prefilled X
  intent with `#FrameInGoa`.
