/**
 * Static-site generator: renders every page in every locale to plain HTML ahead of
 * time (mirrors the original marketing site's prerendering — a crawler or a slow
 * connection never waits on client-side JS to see the content). Output goes to
 * `pages/<locale>/*.html`, served as-is; nothing here runs again at request time.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { renderPage } from './layouts/base-layout.js'
import { homePage } from './pages/home.js'
import { pricingPage } from './pages/pricing.js'
import { estimatePage } from './pages/estimate.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const OUT_DIR = path.join(ROOT, 'pages')
const PUBLIC_DIR = path.join(ROOT, 'public')

const locales = ['en', 'es']
const pageBuilders = [homePage, pricingPage, estimatePage]

function loadCatalog(locale) {
  const raw = fs.readFileSync(path.join(__dirname, 'i18n', `${locale}.json`), 'utf-8')
  return JSON.parse(raw)
}

function makeTranslate(catalog) {
  return (key, values) => {
    const template = catalog[key] ?? key
    if (!values) return template
    return template.replace(/\{(\w+)\}/g, (match, k) => String(values[k] ?? match))
  }
}

function copyPublicAssets() {
  for (const file of fs.readdirSync(PUBLIC_DIR)) {
    fs.copyFileSync(path.join(PUBLIC_DIR, file), path.join(OUT_DIR, file))
  }
}

function build() {
  fs.mkdirSync(OUT_DIR, { recursive: true })
  copyPublicAssets()

  for (const locale of locales) {
    const t = makeTranslate(loadCatalog(locale))
    const localeDir = path.join(OUT_DIR, locale)
    fs.mkdirSync(localeDir, { recursive: true })

    for (const build of pageBuilders) {
      const { page, title, bodyHtml } = build(t)
      const html = renderPage({ locale, page, title, bodyHtml, t })
      fs.writeFileSync(path.join(localeDir, `${page}.html`), html)
    }
  }

  // Root redirects to the default locale, matching a browser's expectation of `/`.
  fs.writeFileSync(
    path.join(OUT_DIR, 'index.html'),
    '<!DOCTYPE html><meta http-equiv="refresh" content="0; url=/en/index.html">',
  )

  console.log(`Built ${locales.length} locales × ${pageBuilders.length} pages into ${OUT_DIR}`)
}

build()
