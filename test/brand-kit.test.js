const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { BLOCKS, root } = require("../scripts/layout");

const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const exists = (f) => fs.existsSync(path.join(root, f));
const css = BLOCKS.find(([name]) => name === "css")[3];

test("brand.html exists and is in the sitemap", () => {
  assert.ok(exists("brand.html"));
  assert.match(read("sitemap.xml"), /<loc>https:\/\/fi-fore\.com\/brand\.html<\/loc>/);
});

test("every local asset the page references is on disk", () => {
  const html = read("brand.html");
  const refs = [...html.matchAll(/(?:href|src)="(\/brand\/[^"#]+)"/g)].map((m) => m[1]);
  for (const f of ["mark.svg", "mark-512.png", "wordmark.svg", "wordmark.png", "wordmark-dark.svg", "wordmark-dark.png", "app-icon.svg", "app-icon-1024.png"]) {
    assert.ok(refs.includes(`/brand/${f}`), `${f} is offered`);
  }
  for (const ref of refs) assert.ok(exists(ref.slice(1)), ref);
});

test("downloads use the download attribute and PNGs have the stated size", () => {
  const html = read("brand.html");
  const downloads = [...html.matchAll(/<a [^>]*download[^>]*>/g)];
  assert.ok(downloads.length >= 8);
  const png = fs.readFileSync(path.join(root, "brand/app-icon-1024.png"));
  assert.strictEqual(png.readUInt32BE(16), 1024);
  assert.strictEqual(png.readUInt32BE(20), 1024);
});

test("palette swatches show each token with the hex from the shared css", () => {
  const html = read("brand.html");
  const tokens = [...css.matchAll(/(--[\w-]+): (#[0-9a-f]{6});/g)];
  assert.ok(tokens.length >= 14);
  for (const [, name, hex] of tokens) {
    assert.ok(html.includes(`<code>${name}</code>`), `${name} named`);
    assert.ok(html.includes(`<code>${hex}</code>`), `${hex} shown`);
    assert.ok(html.includes(`background: var(${name})`), `${name} swatch uses the token`);
  }
});

test("name rules follow docs/BRAND.md", () => {
  const html = read("brand.html");
  for (const s of [
    "Always lowercase",
    "fie-fore",
    "Your money plan for tomorrow, checked against today.",
    "Needs, wants, savings: your 50/30/20 split, on the plan and the actuals.",
    "Fi-Fore",
    "FiFore",
  ]) assert.ok(html.includes(s), s);
});

test("trademark policy is stated as not published, with no invented claim", () => {
  const html = read("brand.html");
  assert.match(html, /trademark policy is not published yet/i);
  assert.match(html, /github\.com\/prometheusgr\/fi-fore\/issues\/1195/);
  assert.doesNotMatch(html, /&trade;|&reg;|™|®|licensed under|all rights reserved/i);
});

test("footer links brand.html on every page", () => {
  for (const page of fs.readdirSync(root).filter((f) => f.endsWith(".html"))) {
    assert.match(read(page), /<a href="\/brand\.html">/, page);
  }
});

test("no third-party hosts in brand.html except the repo links", () => {
  const hosts = [...read("brand.html").matchAll(/https?:\/\/([^/"'\s)]+)/g)].map((m) => m[1]);
  for (const h of hosts) assert.ok(["fi-fore.com", "github.com"].includes(h), h);
});

test("name rules give the method name, casing, slug and definition", () => {
  const html = read("brand.html");
  assert.match(html, /<code>Forward check<\/code>/);
  assert.match(html, /<code>forward-check<\/code>/);
  assert.match(html, /Once a week, check what happened against the plan\./);
  assert.doesNotMatch(html.replace(/<li><strong>Method:<\/strong>.*/, ""), /forward check|Forward Check/);
});

test("wordmark SVGs are the outlined paths from the app: no text, 114 by 48", () => {
  for (const f of ["brand/wordmark.svg", "brand/wordmark-dark.svg"]) {
    const svg = read(f);
    assert.doesNotMatch(svg, /<text|font-family/, `${f} has no live text`);
    assert.match(svg, /viewBox="0 0 114 48"/, f);
  }
  assert.doesNotMatch(read("brand.html"), /system font/);
});

test("wordmark PNGs are 4x the 114 by 48 SVG, 456 by 192", () => {
  for (const f of ["brand/wordmark.png", "brand/wordmark-dark.png"]) {
    const png = fs.readFileSync(path.join(root, f));
    assert.strictEqual(png.readUInt32BE(16), 456, f);
    assert.strictEqual(png.readUInt32BE(20), 192, f);
  }
});
