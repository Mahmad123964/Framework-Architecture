# @framework/website

A static-site generator for the marketing site: every page is rendered to plain HTML
*ahead of time*, so a crawler or a slow connection sees full content with zero
client-side JavaScript required — the one exception being the interactive tool page,
which still ships prerendered markup and only adds a calculator on top.

## How it works

```
src/
├── i18n/
│   ├── en.json              # English string catalog
│   └── es.json               # Spanish string catalog — same keys, translated values
├── layouts/
│   └── base-layout.js        # Nav + footer every page renders through
├── pages/
│   ├── home.js                 # Page content as a function of a translate function `t`
│   ├── pricing.js
│   └── estimate.js             # The one interactive page
└── build.js                   # The generator: locale × page → pages/<locale>/<page>.html

public/
├── style.css
└── estimate-tool.js            # Client-side calculator, loaded only by the estimate page

pages/                          # BUILD OUTPUT — generated, do not hand-edit (see build.js)
```

### Locale routing

`build.js` renders every page in `src/pages/` once per locale into `pages/<locale>/<page>.html`
(e.g. `pages/en/pricing.html`, `pages/es/pricing.html`). `base-layout.js`'s "locale
switch" link in the header points at the *same page* in the other locale
(`/es/pricing.html` → `/en/pricing.html`), not back to that locale's home — so
switching language never loses your place.

### Why the calculator reads its result text from a `data-` attribute

`public/estimate-tool.js` is one script shared by every locale's `estimate.html`. It
never hardcodes an English string: `pages/estimate.js` renders the localized result
template (e.g. `"Estimated cost: {amount}"` / `"Costo estimado: {amount}"`) into a
`data-template` attribute at build time, and the client script just fills in
`{amount}`. The script stays locale-agnostic; the locale-specific text lives only in
`src/i18n/*.json`.

## Running it

```bash
cd apps/website
npm run build    # regenerates pages/ from src/
npm run dev       # build, then serve pages/ at http://localhost:4321
```

Visit `http://localhost:4321/en/index.html` (or let `/` redirect you there).

## Verifying it works

This exact sequence was driven headlessly with Playwright while the site was built:
load the English home page and read its prerendered `<h1>` with no JS running, click
the locale switch and confirm the URL changes to the Spanish version of the *same*
page, navigate to the estimate tool, type into the area/rate inputs, and read back a
correctly computed, correctly localized result (`"Costo estimado: $500.00"` for
1000 × 0.50 in the Spanish locale).
