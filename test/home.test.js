const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const body = html.split("<!-- /layout:header -->")[1].split("<!-- layout:footer -->")[0];
const textOf = (h) => h.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&rsquo;/g, "'").replace(/\s+/g, " ");
const hero = (body.match(/<section class="hero"[\s\S]*?<\/section>/) || [""])[0];

// fi-fore src/utils/voiceGuard.ts VOICE_BANNED_PHRASES, plus the site's own prescriptive words.
const BANNED = /(?<![\w.-])(should(n['’]t)?|try|consider(ing)?|cut(ting)?|reduce|save on|percentiles?|overspen(t|d|ding)|wasted?|splurg(e|ed|ing)|blew|guilt(y)?|irresponsible|bad|must|best|worst|avoid|beats)(?![\w-])/i;

test("hero says the slogan once, then what 50/30/20 is, and free on your computer (#76)", () => {
  const text = textOf(hero);
  assert.match(hero, /<h1>Your money plan for tomorrow, checked against today\.<\/h1>/);
  assert.strictEqual((text.match(/Your money plan for tomorrow/g) || []).length, 1);
  assert.match(text, /50\/30\/20 is your money ratio: needs, wants and savings\./);
  assert.match(text, /this month and the months ahead/);
  assert.match(text, /your own computer/i);
  assert.match(text, /\bfree\b/i);
});

test("section heads ask the household's questions, in order", () => {
  const heads = [...body.matchAll(/<h2 class="section-title">([\s\S]*?)<\/h2>/g)].map((m) => textOf(m[1]).trim());
  assert.deepStrictEqual(heads, [
    "Was this charge planned?",
    "Does my balance hold?",
    "What do the years ahead look like?",
    "Who can read your money, and for how long",
    "See it on a made-up household first",
  ]);
});

test("hero has one primary CTA to download and a secondary to How it works (#77)", () => {
  const primary = hero.match(/class="btn btn-primary"/g) || [];
  assert.strictEqual(primary.length, 1);
  assert.match(hero, /<a href="download\.html" class="btn btn-primary">/);
  assert.match(hero, /<a href="how-it-works\.html" class="btn btn-secondary">See how it works<\/a>/);
});

test("sections follow the message order: check-in, balance, outlook, your machine, who can read it, the sample", () => {
  const order = ['id="check-in"', 'id="balance"', 'id="outlook"', 'class="privacy-banner"', 'id="privacy"', 'id="try"'].map((m) => body.indexOf(m));
  assert.ok(order.every((i) => i > 0), `missing section: ${order}`);
  assert.deepStrictEqual([...order].sort((x, y) => x - y), order);
});

test("the sample comes first in its section, with its real size, then the visitor's concerns (#76)", () => {
  const section = body.match(/<section id="try"[\s\S]*?<\/section>/)[0];
  const text = textOf(section);
  assert.match(text, /about three months of charges/);
  assert.match(text, /before you link a bank or pay for anything/);
  assert.doesNotMatch(text, /a year of/);
  const heads = [...section.matchAll(/<h3>([^<]*)<\/h3>/g)].map((m) => m[1]);
  assert.deepStrictEqual(heads, ["Quick to keep up", "Open and honest", "Runs where you want it"]);
});

test("anchors other pages link to stay", () => {
  assert.match(html, /<section\b[^>]*id="privacy"/);
  assert.match(html, /id="no-trackers"/);
});

test("home copy passes the voice guard and makes no unmeasured claims", () => {
  const text = textOf(body);
  assert.doesNotMatch(text.replace(/try a change/gi, ""), BANNED);
  assert.doesNotMatch(text, /\bthe only\b|forever|end-to-end|open source today|code-signed installer/i);
});

test("home body images are the mark and our own app screenshots, never third-party", () => {
  for (const [, src] of body.matchAll(/<img\b[^>]*src="([^"]+)"/g)) {
    assert.match(src, /^\/(brand\/mark\.svg|screenshots\/[a-z-]+\.png)$/);
  }
});

test("weekly check-in section names the Forward check once, with its definition and casing", () => {
  const section = body.match(/<section id="check-in"[\s\S]*?<\/section>/)[0];
  const text = textOf(section);
  assert.strictEqual((text.match(/Forward check/g) || []).length, 1);
  assert.match(text, /Once a week, check what happened against the plan\./);
  assert.doesNotMatch(textOf(body), /forward check|Forward Check/);
  assert.match(text, /The strip at the top reads/);
});
