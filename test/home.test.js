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

test("hero names the daily job: planned or not, the split ahead, and free on your machine", () => {
  const text = textOf(hero);
  assert.match(text, /Each day, see which charges you planned and whether the months ahead still balance\./);
  assert.match(text, /needs, wants and savings/i);
  assert.match(text, /50\/30\/20/);
  assert.match(text, /months ahead/i);
  assert.doesNotMatch(text, /checked every week|on the future too/i);
  assert.match(text, /your (own )?(machine|computer)/i);
  assert.match(text, /\bfree\b/i);
});

test("section heads name the household's jobs, and the description leads with the first", () => {
  const heads = [...body.matchAll(/<h2 class="section-title">([\s\S]*?)<\/h2>/g)].map((m) => textOf(m[1]).trim());
  assert.ok(heads.includes("Catch the unplanned charge while there's time to fix it"), heads.join(" | "));
  assert.ok(heads.includes("Know if the vacation fits before you book it"), heads.join(" | "));
  const desc = (html.match(/<meta name="description" content="([^"]+)"/) || [])[1];
  assert.match(desc, /^Catch the unplanned charge/);
  assert.doesNotMatch(html, /checked every week|on the future too/i);
});

test("hero has one primary CTA to download and a secondary to the weekly check-in", () => {
  const primary = hero.match(/class="btn btn-primary"/g) || [];
  assert.strictEqual(primary.length, 1);
  assert.match(hero, /<a href="download\.html" class="btn btn-primary">/);
  assert.match(hero, /<a href="#weekly-check-in" class="btn btn-secondary">See the weekly check-in<\/a>/);
});

test("sections follow the message order: plan, ratio, your machine, then who can read it", () => {
  const order = ['id="weekly-check-in"', 'id="ratio"', 'class="privacy-banner"', 'id="privacy"'].map((m) => body.indexOf(m));
  assert.ok(order.every((i) => i > 0), `missing section: ${order}`);
  assert.deepStrictEqual([...order].sort((a, b) => a - b), order);
});

test("Days and Months are the horizons shown; Years is not a feature card", () => {
  const text = textOf(body);
  assert.match(text, /\bDays\b/);
  assert.match(text, /\bMonths?\b/);
  assert.ok((text.match(/\bYears?\b/g) || []).length <= 1, "Years mentioned at most once");
  assert.doesNotMatch(body, /class="(job|feature)-card"/);
});

test("anchors other pages link to stay", () => {
  assert.match(html, /<section\b[^>]*id="privacy"/);
  assert.match(html, /id="no-trackers"/);
});

test("home copy passes the voice guard and makes no unmeasured claims", () => {
  const text = textOf(body);
  assert.doesNotMatch(text, BANNED);
  assert.doesNotMatch(text, /\bthe only\b|forever|end-to-end|open source today|code-signed installer/i);
});

test("home body carries no screenshots or third-party images", () => {
  for (const [, src] of body.matchAll(/<img\b[^>]*src="([^"]+)"/g)) {
    assert.strictEqual(src, "/brand/mark.svg");
  }
});

test("weekly check-in section names the Forward check once, with its definition and casing", () => {
  const section = body.match(/<section id="weekly-check-in"[\s\S]*?<\/section>/)[0];
  const text = textOf(section);
  assert.strictEqual((text.match(/Forward check/g) || []).length, 1);
  assert.match(text, /Once a week, check what happened against the plan\./);
  assert.doesNotMatch(textOf(body), /forward check|Forward Check/);
  assert.match(textOf(section), /check-in strip/);
});
