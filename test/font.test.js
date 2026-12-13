const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { pages, BLOCKS, root } = require("../scripts/layout");

const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const FONT_DIR = "fonts/atkinson-hyperlegible-next";
const FILES = [
  "AtkinsonHyperlegibleNext-latin.woff2",
  "AtkinsonHyperlegibleNext-latin-ext.woff2",
  "AtkinsonHyperlegibleNext-Italic-latin.woff2",
  "AtkinsonHyperlegibleNext-Italic-latin-ext.woff2",
];
const css = BLOCKS.find(([name]) => name === "css")[3];

test("font files and OFL license are served from the site", () => {
  for (const f of [...FILES, "OFL.txt"]) {
    assert.ok(fs.existsSync(path.join(root, FONT_DIR, f)), f);
  }
  assert.match(read(`${FONT_DIR}/OFL.txt`), /SIL OPEN FONT LICENSE/i);
});

test("shared css declares four self-hosted @font-face rules with font-display swap", () => {
  const faces = css.match(/@font-face\s*\{[^}]*\}/g) || [];
  assert.strictEqual(faces.length, 4);
  for (const face of faces) {
    assert.match(face, /font-family:\s*'Atkinson Hyperlegible Next'/);
    assert.match(face, /font-display:\s*swap/);
    assert.match(face, /font-weight:\s*200 800/);
  }
  for (const f of FILES) {
    assert.ok(css.includes(`url('/${FONT_DIR}/${f}') format('woff2')`), f);
  }
});

test("body leads with Atkinson, falls back to the system stack, and uses tabular figures", () => {
  assert.match(css, /--font-sans:\s*'Atkinson Hyperlegible Next',\s*system-ui/);
  assert.match(css, /body\s*\{[^}]*font-family:\s*var\(--font-sans\)/);
  assert.match(css, /body\s*\{[^}]*font-variant-numeric:\s*tabular-nums/);
});

for (const page of pages()) {
  test(`${page} sets no other text font than the brand font`, () => {
    const html = read(page);
    const families = html.match(/font-family:[^;}]*/g) || [];
    for (const fam of families) {
      assert.ok(/var\(--font-sans\)|ui-monospace|Atkinson/.test(fam), `${page}: ${fam}`);
    }
  });

  test(`${page} requests no external font host or stylesheet`, () => {
    const html = read(page);
    assert.doesNotMatch(html, /fonts\.googleapis|fonts\.gstatic|typekit|use\.fontawesome|bunny\.net/i);
    assert.doesNotMatch(html, /<link[^>]+rel="stylesheet"[^>]+href="https?:/i);
    assert.doesNotMatch(html, /@import\s+url\(\s*['"]?https?:/i);
  });
}
