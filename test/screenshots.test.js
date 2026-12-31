const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const PAGES = {
  "index.html": { "check-in": ["needs-review"], balance: ["mix"] },
  "how-it-works.html": { loop: ["needs-review", "month"], ratio: ["mix"] },
};

const read = (page) => fs.readFileSync(path.join(root, page), "utf8");
const sectionOf = (html, id) => (html.match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`)) || [""])[0];
const figuresIn = (html) => html.match(/<figure class="shot">[\s\S]*?<\/figure>/g) || [];
const pngSize = (file) => {
  const png = fs.readFileSync(file);
  return [png.readUInt32BE(16), png.readUInt32BE(20)];
};

for (const [page, sections] of Object.entries(PAGES)) {
  test(`${page} shows each app screenshot beside the words it illustrates (#44)`, () => {
    const html = read(page);
    for (const [id, names] of Object.entries(sections)) {
      const shown = figuresIn(sectionOf(html, id)).map((f) => f.match(/src="\/screenshots\/([a-z-]+)-desktop\.png"/)?.[1]);
      assert.deepStrictEqual(shown, names, id);
    }
    assert.strictEqual(figuresIn(html).length, Object.values(sections).flat().length);
  });

  test(`${page} screenshots are local, sized, described and named as the sample household (#44)`, () => {
    const figures = figuresIn(read(page));
    assert.ok(figures.length > 0);
    for (const figure of figures) {
      const files = [...figure.matchAll(/(?:src|srcset)="([^"]+)"/g)].map((m) => m[1]);
      assert.strictEqual(files.length, 3);
      for (const file of files) {
        assert.match(file, /^\/screenshots\/[a-z-]+\.(webp|png)$/);
        assert.ok(fs.existsSync(path.join(root, file)), file);
      }
      assert.match(figure, /<source media="\(max-width: 640px\)" srcset="[^"]+-phone\.webp" width="\d+" height="\d+"/);
      const img = figure.match(/<img\b[^>]*>/)[0];
      assert.match(img, /loading="lazy"/);
      assert.ok(img.match(/alt="([^"]*)"/)[1].length > 40, "alt says what the shot shows");
      const size = [Number(img.match(/ width="(\d+)"/)[1]), Number(img.match(/ height="(\d+)"/)[1])];
      assert.deepStrictEqual(size, pngSize(path.join(root, img.match(/src="([^"]+)"/)[1])));
      assert.match(figure, /<figcaption>[\s\S]*made-up household[\s\S]*<\/figcaption>/);
    }
  });
}
