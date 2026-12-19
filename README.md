# Velora Estates

Fictional architectural portfolio built with Next.js App Router, React, TypeScript, Tailwind CSS and Framer Motion. Use Node 22 and npm.

    npm ci
    npm run dev

Open http://localhost:3000. For production use `npm run build` then `npm start`.

## Villa Lume journey

`components/ui/estate-journey.tsx` presents one continuous paused take. `use-take.ts` maps native scroll to `round(progress × 287) / 24` seconds in either direction, coalesces seeks and preserves progress on rotation. Five landmarks change the overlay, not the film. Reduced motion and Save-Data use a poster and explicit Play/Pause. Without JavaScript or on media failure, the poster and links still work. The ambient loop is separate and opt-in.

### Import the verified native take locally

Use Node 22, `npm ci` and FFmpeg with libx264 on PATH (or set `FFMPEG` to its absolute path). Only after the renderer finishes successfully and `design/v4/final/verified.json` covers both views, run from the repository root with port 3148 free:

    npm run import:v4 && npm run qa:v4

The importer never starts Blender or changes the masters. It checks the report, SHA-256, frame-zero PNG identity, H.264, 288 timestamps, 24 fps, faststart, GOP ≤12 and no B-frames. It stages the matching 2560×1440 desktop and 810×1440 portrait MP4s and optimized WebP posters before replacing the generated `public/lume/v4/` directory. Videos above 18/8 MiB are re-encoded locally at native dimensions and rechecked. Poster limits are 400/180 KiB. Rebuild after import; source selection is baked into the static homepage.

Before import, the local prototype uses `public/lume/take.mp4` and `take.jpg` in both orientations. `npm run import:v4 -- --check-preview` only inspects the proof. `qa:v4` runs typecheck, build and Playwright with screenshots and requires the native URLs and dimensions; preview-only results are not final QA. Review the entrance, seating and pool on real phones before release.

Global styles live in `app/globals.css`; journey styles live alongside the component. The `@/components/ui` alias in `components.json` keeps reusable UI separate from routes.

## Verification

    npx playwright install chromium
    npm run check
    npm run build
    npm test

Playwright launches the production server on 127.0.0.1:3148. `QA=1 npm test` also writes desktop and mobile screenshots to ignored `design/v4/qa/`. Tests cover video requests, rotation, frame holds, navigation, theme persistence, responsive bounds, galleries, filters, demo preview, keyboard, touch and axe checks. Automated checks do not replace assistive technology or real-device testing.

## Behavior

- Dark by default. Only the theme preference uses local storage. Hero imagery keeps a dark scrim in both themes. Selected homes supports arrow keys, swipe and buttons. Reduced motion suppresses transitions.
- Search and filter criteria live in the collection URL. Price ranges apply within the selected currency, without conversion. Listings are defined in `app/residences.ts`.
- Viewing previews are local only. Use fictional entries. Close clears the form. There is no booking service, submission endpoint or email delivery.
- `public/brand` and `public/properties` contain the original outlined logo assets and WebP architectural visualizations from the Velora handoff. Next Image generates responsive variants locally. Installed Baskerville and Helvetica Neue take precedence over locally bundled Fontsource fallbacks. No external font or image service is required.
- The working design files are intentionally excluded from Git and not needed to run the site.
