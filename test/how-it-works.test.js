const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const file = path.join(__dirname, "..", "how-it-works.html");
const html = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
const main = (html.match(/<main>[\s\S]*<\/main>/) || [""])[0];
const text = main.replace(/<[^>]+>/g, " ").replace(/&rsquo;/g, "'").replace(/\s+/g, " ");

test("how-it-works.html answers a visitor's questions in order", () => {
  assert.match(main, /<h1>How fi-fore works<\/h1>/);
  const heads = [...main.matchAll(/<h2>([^<]*)<\/h2>/g)].map((m) => m[1]);
  assert.deepStrictEqual(heads, [
    "The weekly loop",
    "Where the data comes from",
    "What 50/30/20 means",
    "Before you decide",
    "See it on a made-up household first",
  ]);
});

test("the weekly loop is four steps, and the plan starts from a charge", () => {
  const steps = main.match(/<li class="step">[\s\S]*?<\/li>/g) || [];
  assert.strictEqual(steps.length, 4);
  assert.match(text, /1\. Charges come in .* 2\. Make a plan .* 3\. Check in .* 4\. See ahead/);
  assert.match(text, /Pick a charge that repeats, such as rent, and say how often\./);
  assert.match(text, /New charges come in each week, and you check in again\./);
});

test("bank data names SimpleFIN with its price, and CSV for every other bank", () => {
  assert.match(text, /SimpleFIN, for most US banks/);
  assert.match(text, /About \$15\/yr, paid to them/);
  assert.match(text, /A CSV file, for any other bank/);
});

test("the no-copy promise covers desktop and self-host only", () => {
  assert.match(text, /On desktop and self-host it stays on hardware you own\./);
  assert.match(text, /about three months of charges/);
});

test("drawings are inline SVG, named for screen readers, with no images or scripts", () => {
  const drawings = main.match(/<svg\b[^>]*>/g) || [];
  assert.strictEqual(drawings.length, 5);
  for (const svg of drawings) assert.match(svg, /role="img" aria-label="[^"]+"/);
  assert.doesNotMatch(html, /<script\b/i);
  assert.doesNotMatch(main, /<img\b/i);
});

test("the page passes the voice guard", () => {
  assert.doesNotMatch(text, /(?<![\w.-])(should(n't)?|try|consider(ing)?|cut(ting)?|reduce|save on|percentiles?|overspen(t|d|ding)|wasted?|splurg(e|ed|ing)|blew|guilt(y)?|irresponsible|bad|must|best|worst|avoid|beats)(?![\w-])/i);
});
