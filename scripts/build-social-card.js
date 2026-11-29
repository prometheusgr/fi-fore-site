// Renders brand/social-card.svg to brand/social-card.png (1200x630) with Playwright's Chromium.
// Run: node scripts/build-social-card.js
// Playwright is not a site dependency. Set PLAYWRIGHT_PATH to a Playwright install
// (for example the fi-fore app repo's node_modules/playwright); otherwise a global one is used.
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const source = path.join(root, "brand/social-card.svg");
const output = path.join(root, "brand/social-card.png");

async function main() {
  const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.goto(require("node:url").pathToFileURL(source).href);
    fs.writeFileSync(output, await page.screenshot({ type: "png" }));
  } finally {
    await browser.close();
  }
  console.log(`wrote ${path.relative(root, output)}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
