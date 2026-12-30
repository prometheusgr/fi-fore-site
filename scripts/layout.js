const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");

const HEAD = `<link rel="icon" href="/favicon.ico" sizes="32x32" />
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png" />
  <link rel="icon" type="image/svg+xml" href="/brand/mark.svg" />
  <link rel="apple-touch-icon" href="/brand/mark-512.png" />`;

const HEADER = `<header class="site-header">
    <nav class="site-nav" aria-label="Main">
      <a class="site-brand" href="/"><img src="/brand/mark.svg" alt="" width="36" height="36" /><span class="site-wordmark">fi-fore</span></a>
      <span class="site-divider" aria-hidden="true"></span>
      <p class="site-tagline">Your money plan for tomorrow, checked against today.</p>
      <ul class="site-links">
        <li><a href="/how-it-works.html">How it works</a></li>
        <li><a href="/index.html#privacy">Privacy</a></li>
        <li><a href="/compare.html">Compare</a></li>
        <li><a href="/values.html">Values</a></li>
        <li><a class="site-download" href="/download.html">Download</a></li>
      </ul>
    </nav>
  </header>`;

const FOOTER = `<footer class="site-footer">
    <p>&copy; 2026 fi-fore. Your money plan for tomorrow, checked against today.</p>
    <p id="no-trackers">
      This site uses no trackers, cookies or analytics. Downloads are hosted on
      GitHub, which counts them. GitHub Pages keeps its own server logs.
    </p>
    <p>
      <a href="/compare.html">How fi-fore compares</a> &middot;
      <a href="/values.html">What we won&rsquo;t trade</a> &middot;
      <a href="/brand.html">Brand kit</a> &middot;
      <a href="/ask.html">We don&rsquo;t track you, so tell us</a>
    </p>
  </footer>`;

const CSS = `@font-face {
      font-family: 'Atkinson Hyperlegible Next';
      font-style: normal;
      font-weight: 200 800;
      font-display: swap;
      src: url('/fonts/atkinson-hyperlegible-next/AtkinsonHyperlegibleNext-latin-ext.woff2') format('woff2');
      unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;
    }
    @font-face {
      font-family: 'Atkinson Hyperlegible Next';
      font-style: normal;
      font-weight: 200 800;
      font-display: swap;
      src: url('/fonts/atkinson-hyperlegible-next/AtkinsonHyperlegibleNext-latin.woff2') format('woff2');
      unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
    }
    @font-face {
      font-family: 'Atkinson Hyperlegible Next';
      font-style: italic;
      font-weight: 200 800;
      font-display: swap;
      src: url('/fonts/atkinson-hyperlegible-next/AtkinsonHyperlegibleNext-Italic-latin-ext.woff2') format('woff2');
      unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;
    }
    @font-face {
      font-family: 'Atkinson Hyperlegible Next';
      font-style: italic;
      font-weight: 200 800;
      font-display: swap;
      src: url('/fonts/atkinson-hyperlegible-next/AtkinsonHyperlegibleNext-Italic-latin.woff2') format('woff2');
      unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
    }
    :root {
      --font-sans: 'Atkinson Hyperlegible Next', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      --surface: #ffffff;
      --page-bg: #f6f7f9;
      --surface-sunken: #eceff3;
      --border: #dde1e7;
      --border-strong: #8a939f;
      --text: #1f2933;
      --text-muted: #5b6573;
      --text-on-color: #ffffff;
      --accent: #1976d2;
      --accent-hover: #1565c0;
      --accent-tint: #e8f1fc;
      --accent-border: #9cc3ef;
      --brand: #1d4e89;
      --brand-deep: #163e6e;
      --text-on-brand-muted: #dce7f5;
      --attention: #8a5a00;
      --attention-tint: #fff6e0;
      --danger: #c62828;
    }
    body { font-family: var(--font-sans); font-variant-numeric: tabular-nums; }
    .site-header { background: var(--brand); color: var(--text-on-color); }
    .site-nav { max-width: 1200px; margin: 0 auto; padding: 0.75rem 1rem; display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 1rem; }
    .site-brand { display: inline-flex; align-items: center; gap: 0.75rem; flex: none; font-size: 1.5rem; font-weight: 700; letter-spacing: -0.02em; color: var(--text-on-color); text-decoration: none; }
    .site-brand:focus-visible { outline: 2px solid var(--text-on-color); outline-offset: 4px; border-radius: 4px; }
    .site-brand img { border-radius: 8px; }
    .site-divider { flex: none; width: 1px; height: 28px; background: color-mix(in srgb, var(--text-on-color) 30%, transparent); }
    .site-tagline { margin: 0; min-width: 0; color: var(--text-on-brand-muted); font-size: 0.95rem; }
    @media (max-width: 639.98px) {
      .site-tagline, .site-divider { display: none; }
    }
    .site-links { list-style: none; display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 1.25rem; margin: 0 0 0 auto; padding: 0; }
    .site-links a { color: var(--text-on-brand-muted); text-decoration: none; font-weight: 500; }
    .site-links a:hover { color: var(--text-on-color); text-decoration: underline; }
    .site-links a:focus-visible { outline: 2px solid var(--text-on-color); outline-offset: 2px; }
    .site-links a.site-download { background: var(--surface); color: var(--brand); padding: 0.45rem 1rem; border-radius: 6px; font-weight: 600; }
    .site-links a.site-download:hover { background: var(--accent-tint); color: var(--brand); text-decoration: none; }
    .site-footer { background: var(--text); color: var(--border); text-align: center; padding: 2rem 1rem; margin-top: 3rem; font-size: 0.9rem; line-height: 1.6; }
    .site-footer p { margin: 0 0 0.5rem; }
    .site-footer a { color: var(--text-on-color); }`;

const BLOCKS = [
  ["head", "<!-- layout:head -->", "<!-- /layout:head -->", "  " + HEAD],
  ["header", "<!-- layout:header -->", "<!-- /layout:header -->", "  " + HEADER],
  ["footer", "<!-- layout:footer -->", "<!-- /layout:footer -->", "  " + FOOTER],
  ["css", "/* layout:css */", "/* /layout:css */", "    " + CSS],
];

function pages() {
  return fs.readdirSync(root).filter((f) => f.endsWith(".html"));
}

function apply(html) {
  let out = html;
  for (const [, open, close, body] of BLOCKS) {
    const a = out.indexOf(open);
    const b = out.indexOf(close);
    if (a < 0 || b < a) throw new Error(`missing ${open} ... ${close}`);
    out = out.slice(0, a + open.length) + "\n  " + body + "\n  " + out.slice(b);
  }
  return out;
}

if (require.main === module) {
  for (const page of pages()) {
    const file = path.join(root, page);
    const before = fs.readFileSync(file, "utf8");
    const after = apply(before);
    if (after !== before) fs.writeFileSync(file, after);
  }
}

module.exports = { apply, pages, BLOCKS, root };
