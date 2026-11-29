# fi-fore-site
This is the marketing and download site for fi-fore: Your money plan for tomorrow, checked against today.

## Social card

`brand/social-card.png` (1200x630) is rendered from `brand/social-card.svg`. Rebuild with Playwright's Chromium, which the site does not depend on: `PLAYWRIGHT_PATH=<path to a playwright install> node scripts/build-social-card.js` (a global install needs no variable).
