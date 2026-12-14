// Builds brand/social-card.svg (text outlined from the self-hosted Atkinson Hyperlegible Next, OFL) and renders it to brand/social-card.png (1200x630) with Playwright's Chromium.
// Run: node scripts/build-social-card.js
// Neither fontkit nor Playwright is a site dependency. Set FONTKIT_PATH and PLAYWRIGHT_PATH to installs of them; otherwise global ones are used.
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const FONT_FILE = path.join(root, "fonts/atkinson-hyperlegible-next/AtkinsonHyperlegibleNext-latin.woff2");
const SOURCE = path.join(root, "brand/social-card.svg");
const OUTPUT = path.join(root, "brand/social-card.png");
const ALT = "fi-fore: Your money plan for tomorrow, checked against today.";

const WORDMARK = { text: "fi-fore", size: 150, weight: 600, spacing: -3, x: 380, baseline: 240 };
const TAGLINE = [
  { text: "Your money plan for tomorrow,", size: 68, weight: 500, spacing: 0, x: 90, baseline: 450 },
  { text: "checked against today.", size: 68, weight: 500, spacing: 0, x: 90, baseline: 535 },
];

const round = (n) => Math.round(n * 100) / 100;
const COMMANDS = { moveTo: "M", lineTo: "L", quadraticCurveTo: "Q", bezierCurveTo: "C", closePath: "Z" };

function outline(font, { text, size, weight, spacing, x, baseline }) {
  const face = font.getVariation({ wght: weight });
  const scale = size / face.unitsPerEm;
  const run = face.layout(text);
  let cursor = x;
  let d = "";
  run.glyphs.forEach((glyph, i) => {
    const at = cursor + run.positions[i].xOffset * scale;
    for (const { command, args } of glyph.path.commands) {
      const pairs = [];
      for (let k = 0; k < args.length; k += 2) pairs.push(`${round(at + args[k] * scale)} ${round(baseline - args[k + 1] * scale)}`);
      d += COMMANDS[command] + pairs.join(" ");
    }
    cursor += run.positions[i].xAdvance * scale + spacing;
  });
  return `<path fill="#ffffff" d="${d}"/>`;
}

function buildSvg(font) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" role="img" aria-label="${ALT}">
  <rect width="1200" height="630" fill="#1d4e89"/>
  <g transform="translate(90 120) scale(3.75)">
    <rect width="64" height="64" rx="14" fill="#163e6e"/>
    <g fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9 45 L19 34 L26 39" stroke="#ffffff"/>
      <path d="M35.7 30.3 L40.1 26.3" stroke="#9cc3ef"/>
      <path d="M49.8 17.6 L54.5 13.4" stroke="#9cc3ef"/>
    </g>
  </g>
  ${outline(font, WORDMARK)}
  ${TAGLINE.map((line) => outline(font, line)).join("\n  ")}
</svg>
`;
}

async function main() {
  const font = require(process.env.FONTKIT_PATH || "fontkit").openSync(FONT_FILE);
  fs.writeFileSync(SOURCE, buildSvg(font));
  const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.goto(require("node:url").pathToFileURL(SOURCE).href);
    fs.writeFileSync(OUTPUT, await page.screenshot({ type: "png" }));
  } finally {
    await browser.close();
  }
  console.log(`wrote ${path.relative(root, SOURCE)} and ${path.relative(root, OUTPUT)}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
