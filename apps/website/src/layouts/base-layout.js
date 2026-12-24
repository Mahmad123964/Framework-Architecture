/**
 * One layout every page renders through: nav (locale-aware, links to the same page in
 * the other locale rather than always back to its own home) + footer. A page module
 * only supplies its title and body — it never repeats the chrome around it.
 */
export function renderPage({ locale, page, title, bodyHtml, t }) {
  const otherLocale = locale === 'en' ? 'es' : 'en'
  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="UTF-8" />
  <title>${title}</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <header class="site-header">
    <nav>
      <a href="/${locale}/index.html" data-testid="nav-home-link">${t('nav.home')}</a>
      <a href="/${locale}/pricing.html" data-testid="nav-pricing-link">${t('nav.pricing')}</a>
      <a href="/${locale}/estimate.html" data-testid="nav-estimate-link">${t('nav.estimate')}</a>
    </nav>
    <a class="locale-switch" href="/${otherLocale}/${page}.html" data-testid="locale-switch-link">
      ${otherLocale.toUpperCase()}
    </a>
  </header>
  <main>${bodyHtml}</main>
  <footer class="site-footer">
    <small>Generic demo marketing site — part of this portfolio's framework architecture.</small>
  </footer>
</body>
</html>
`
}
