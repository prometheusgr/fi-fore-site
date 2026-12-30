const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { pages, root } = require("../scripts/layout");

const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const head = (f) => read(f).split("</head>")[0];

// Values copied from fi-fore src/views/palette.ts (V1 identity, #1024).
const PALETTE = {
  "--surface": "#ffffff",
  "--page-bg": "#f6f7f9",
  "--surface-sunken": "#eceff3",
  "--border": "#dde1e7",
  "--border-strong": "#8a939f",
  "--text": "#1f2933",
  "--text-muted": "#5b6573",
  "--text-on-color": "#ffffff",
  "--accent": "#1976d2",
  "--accent-hover": "#1565c0",
  "--accent-tint": "#e8f1fc",
  "--accent-border": "#9cc3ef",
  "--brand": "#1d4e89",
  "--brand-deep": "#163e6e",
  "--text-on-brand-muted": "#dce7f5",
  "--attention": "#8a5a00",
  "--attention-tint": "#fff6e0",
  "--danger": "#c62828",
};

// The app's 50/30/20 bucket colors and its "matched" green, used in the drawings and the ratio bar.
const APP_COLORS = ["#225c60", "#65398f", "#b55386", "#2e7d32"];

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test("shared css declares the palette tokens with fi-fore's values", () => {
  const css = read("index.html").split("/* layout:css */")[1].split("/* /layout:css */")[0];
  for (const [name, value] of Object.entries(PALETTE)) {
    assert.ok(css.includes(`${name}: ${value};`), `${name}: ${value}`);
  }
});

test("pages use palette tokens, not ad-hoc colors or gradients", () => {
  for (const page of pages()) {
    const html = read(page).replace(/<!--[\s\S]*?-->/g, "");
    const style = (html.match(/<style>[\s\S]*?<\/style>/) || [""])[0];
    const hexes = (style.match(/#[0-9a-fA-F]{3,8}\b/g) || []).map((h) => h.toLowerCase());
    for (const hex of hexes) assert.ok([...Object.values(PALETTE), ...APP_COLORS].includes(hex), `${page}: ${hex} is not a palette value`);
    assert.doesNotMatch(style, /gradient/i, `${page} has a gradient`);
    assert.doesNotMatch(style, /\bwhite\b/i, `${page} uses a named color`);
  }
});

test("text and surface pairs meet WCAG AA (4.5:1)", () => {
  const pairs = [
    ["--text", "--surface"], ["--text", "--page-bg"], ["--text-muted", "--surface"], ["--text-muted", "--page-bg"],
    ["--text-muted", "--surface-sunken"], ["--text", "--accent-tint"], ["--text-muted", "--accent-tint"],
    ["--accent", "--surface"], ["--accent-hover", "--surface"], ["--accent-hover", "--page-bg"],
    ["--text-on-color", "--accent"], ["--text-on-color", "--accent-hover"], ["--accent-hover", "--accent-tint"],
    ["--border", "--text"], ["--attention", "--surface"], ["--attention", "--attention-tint"],
    ["--text-muted", "--attention-tint"], ["--danger", "--surface"],
    ["--text-on-color", "--brand"], ["--text-on-brand-muted", "--brand"], ["--brand", "--surface"],
  ];
  for (const [fg, bg] of pairs) assert.ok(contrast(PALETTE[fg], PALETTE[bg]) >= 4.5, `${fg} on ${bg}: ${contrast(PALETTE[fg], PALETTE[bg]).toFixed(2)}`);
});

for (const page of pages()) {
  test(`${page} links the favicon set`, () => {
    const h = head(page);
    assert.match(h, /<link rel="icon" href="\/favicon\.ico" sizes="32x32" \/>/);
    assert.match(h, /<link rel="icon" type="image\/png" sizes="16x16" href="\/favicon-16\.png" \/>/);
    assert.match(h, /<link rel="icon" type="image\/svg\+xml" href="\/brand\/mark\.svg" \/>/);
  });
}

test("brand assets are in the repo and the old icon is gone", () => {
  for (const f of ["favicon.ico", "favicon.png", "favicon-16.png", "brand/mark.svg", "brand/mark-16.svg", "brand/wordmark.svg", "brand/wordmark-dark.svg", "brand/mark-512.png"]) {
    assert.ok(fs.existsSync(path.join(root, f)), f);
  }
  assert.ok(!fs.existsSync(path.join(root, "fi-fore_icon_1024x1024.png")));
  for (const page of pages()) assert.doesNotMatch(read(page), /fi-fore_icon_1024x1024/);
});

test("header brand is the mark beside the wordmark text", () => {
  for (const page of pages()) {
    assert.match(read(page), /<a class="site-brand" href="\/"><img src="\/brand\/mark\.svg" alt="" width="36" height="36" \/><span class="site-wordmark">fi-fore<\/span><\/a>/, page);
  }
});

test("the mark file is the brand-deep tile with a white line and a light blue dashed plan", () => {
  const svg = read("brand/mark.svg");
  for (const token of ["--brand-deep", "--text-on-color", "--accent-border"]) assert.ok(svg.includes(PALETTE[token]), token);
  assert.ok(!svg.includes(PALETTE["--accent"]), "the old accent tile is gone");
});

test("the 16px mark and the app icon use the new mark colors", () => {
  for (const f of ["brand/mark-16.svg", "brand/app-icon.svg"]) assert.ok(read(f).includes(PALETTE["--brand-deep"]), f);
});
