# fi-fore-site
This is the marketing and download site for fi-fore: Your money plan for tomorrow, checked against today.

## Social card

`brand/social-card.png` (1200x630) and `brand/social-card.svg` are built by `scripts/build-social-card.js`: it outlines the wordmark and tagline from the self-hosted Atkinson Hyperlegible Next (so no build machine's fonts matter) and renders the PNG with Playwright's Chromium. The site depends on neither: `FONTKIT_PATH=<fontkit entry, e.g. node_modules/fontkit/dist/node/index.js> PLAYWRIGHT_PATH=<path to a playwright install> node scripts/build-social-card.js` (global installs need no variable).
