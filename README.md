# Velora Estates

Fictional architectural portfolio built with Next.js App Router, React, TypeScript, Tailwind CSS and Framer Motion. Use Node 22 and npm.

    npm ci
    npm run dev

Open http://localhost:3000. For production use `npm run build` then `npm start`.

## Villa Lume journey

`components/ui/estate-journey.tsx` uses native scroll and five original layered renders, not a video. Responsive plates and synthesized opt-in ambient audio are under `public/lume`. Reduced motion uses stacked images. Global styles live in `app/globals.css`; journey styles live alongside the component. The `@/components/ui` alias in `components.json` keeps reusable UI separate from routes and gives the shadcn CLI a consistent destination. After `npm ci`, use `npx shadcn@latest info` to inspect the configuration. No extra provider is required.

## Verification

    npx playwright install chromium
    npm run check
    npm run build
    npm test

Playwright launches the production server on 127.0.0.1:3148. `QA=1 npm test` also writes desktop and mobile screenshots to ignored `design/qa/`. Tests cover navigation, theme persistence, responsive bounds, galleries, filters, demo preview, keyboard, touch, slideshow controls and axe checks. Automated checks do not replace assistive technology or real-device testing.

## Behavior

- Dark by default. Only the theme preference uses local storage. Hero imagery keeps a dark scrim in both themes. Playback is opt-in; manual slides pause it. Use left/right, swipe or the buttons. Reduced motion suppresses transitions.
- Search and filter criteria live in the collection URL. Price ranges apply within the selected currency, without conversion. Listings are defined in `app/residences.ts`.
- Viewing previews are local only. Use fictional entries. Close clears the form. There is no booking service, submission endpoint or email delivery.
- `public/brand` and `public/properties` contain the original outlined logo assets and WebP architectural visualizations from the Velora handoff. Next Image generates responsive variants locally. Installed Baskerville and Helvetica Neue take precedence over locally bundled Fontsource fallbacks. No external font or image service is required.
- The working design files are intentionally excluded from Git and not needed to run the site.
