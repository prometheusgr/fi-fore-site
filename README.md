# fi-fore-site
This is the marketing and download site for fi-fore: Your money plan for tomorrow, checked against today.

## Social card

`brand/social-card.png` (1200x630) and `brand/social-card.svg` are built by `scripts/build-social-card.js`: it outlines the wordmark and tagline from the self-hosted Atkinson Hyperlegible Next (so no build machine's fonts matter) and renders the PNG with Playwright's Chromium. The site depends on neither: `FONTKIT_PATH=<fontkit entry, e.g. node_modules/fontkit/dist/node/index.js> PLAYWRIGHT_PATH=<path to a playwright install> node scripts/build-social-card.js` (global installs need no variable).

## App screenshots

`screenshots/` holds crops of the app showing its sample household, never a real one. When a release changes how these screens look, retake them from a scratch database with the screenshot script in the app's repository, crop to the part a page talks about, and save each as `<name>-desktop.webp` and `<name>-phone.webp` at twice the shown size, plus `<name>-desktop.png` at the shown size for browsers without WebP.
