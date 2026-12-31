const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const SITE = "https://fi-fore.com";
const IMAGE = `${SITE}/brand/social-card.png`;
const pages = fs.readdirSync(root).filter((f) => f.endsWith(".html") && !["404.html", "compare.html"].includes(f));
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const head = (f) => read(f).split("</head>")[0];
const meta = (h, attr, name) => {
  const m = h.match(new RegExp(`<meta[ ]+${attr}="${name}"[ ]+content="([^"]*)"`, "i"));
  return m && m[1];
};
const urlFor = (f) => (f === "index.html" ? `${SITE}/` : `${SITE}/${f}`);

test("site has pages to check", () => {
  assert.ok(pages.length >= 6);
});

for (const page of pages) {
  test(`${page} has description, canonical, Open Graph and Twitter tags`, () => {
    const h = head(page);
    const desc = meta(h, "name", "description");
    assert.ok(desc && desc.length >= 40 && desc.length <= 200, "description 40-200 chars");
    assert.match(h, new RegExp(`<link rel="canonical" href="${urlFor(page)}"`));
    assert.strictEqual(meta(h, "property", "og:title"), (h.match(/<title>([^<]*)<\/title>/) || [])[1]);
    assert.strictEqual(meta(h, "property", "og:description"), desc);
    assert.strictEqual(meta(h, "property", "og:url"), urlFor(page));
    assert.strictEqual(meta(h, "property", "og:image"), IMAGE);
    assert.strictEqual(meta(h, "property", "og:type"), "website");
    assert.strictEqual(meta(h, "name", "twitter:card"), "summary_large_image");
    assert.strictEqual(meta(h, "name", "twitter:image"), IMAGE);
    assert.strictEqual(meta(h, "property", "og:image:width"), "1200");
    assert.strictEqual(meta(h, "property", "og:image:height"), "630");
    assert.ok(meta(h, "property", "og:image:alt"), "og:image:alt present");
    assert.ok(meta(h, "name", "twitter:image:alt"), "twitter:image:alt present");
  });
}

test("descriptions and canonicals are unique", () => {
  const descs = pages.map((p) => meta(head(p), "name", "description"));
  assert.strictEqual(new Set(descs).size, pages.length);
  const urls = pages.map(urlFor);
  assert.strictEqual(new Set(urls).size, pages.length);
});

test("social card is a 1200x630 PNG in the repo", () => {
  const buf = fs.readFileSync(path.join(root, "brand/social-card.png"));
  assert.strictEqual(buf.subarray(1, 4).toString(), "PNG");
  assert.strictEqual(buf.readUInt32BE(16), 1200);
  assert.strictEqual(buf.readUInt32BE(20), 630);
  assert.ok(buf.length < 300 * 1024, "under 300 KB");
});

test("social card source is checked in", () => {
  assert.ok(fs.existsSync(path.join(root, "brand/social-card.svg")));
  assert.ok(fs.existsSync(path.join(root, "scripts/build-social-card.js")));
});

test("social card draws the current mark: deep tile, white line, light-blue dashes", () => {
  const svg = read("brand/social-card.svg");
  const mark = read("brand/mark.svg");
  for (const colour of ["#163e6e", "#9cc3ef"]) {
    assert.ok(mark.includes(colour) && svg.includes(colour), colour);
  }
  assert.doesNotMatch(svg, /<rect width="64" height="64" rx="14" fill="#ffffff"/, "no white tile");
  assert.doesNotMatch(svg, /stroke="#1976d2"/, "no accent-coloured line");
});

test("social card background is the brand blue, not the accent blue (#74)", () => {
  const svg = read("brand/social-card.svg");
  assert.match(svg, /<rect width="1200" height="630" fill="#1d4e89"\/>/);
  assert.doesNotMatch(svg, /#1976d2/i, "no accent blue");
});

test("sitemap.xml lists every page except 404 and the compare redirect", () => {
  const xml = read("sitemap.xml");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
  assert.deepStrictEqual(locs, pages.map(urlFor).sort());
});

test("robots.txt allows crawling and points at the sitemap", () => {
  const txt = read("robots.txt");
  assert.match(txt, /^User-agent: \*$/m);
  assert.match(txt, new RegExp(`^Sitemap: ${SITE}/sitemap.xml$`, "m"));
  assert.doesNotMatch(txt, /^Disallow: \/\s*$/m);
});

test("404 stays out of search results", () => {
  assert.match(head("404.html"), /name="robots" content="noindex"/);
});

test("social card text is outlined, so the PNG does not depend on the build machine's fonts (#71)", () => {
  const svg = read("brand/social-card.svg");
  assert.doesNotMatch(svg, /<text[\s>]/, "no live text");
  assert.doesNotMatch(svg, /font-family/, "no font stack");
  assert.match(svg, /<title>fi-fore: Your money plan for tomorrow, checked against today\.<\/title>|aria-label="fi-fore: Your money plan/, "still named for screen readers");
  const outlines = [...svg.matchAll(/<path [^>]*fill="#ffffff"[^>]*d="M[^"]{200,}"/g)];
  assert.ok(outlines.length >= 3, "wordmark and both tagline lines are paths");
});
