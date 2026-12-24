export function homePage(t) {
  return {
    page: 'index',
    title: t('home.headline'),
    bodyHtml: `
      <section class="hero">
        <h1>${t('home.headline')}</h1>
        <p>${t('home.subhead')}</p>
        <a class="cta-button" href="#" data-testid="home-cta-link">${t('home.cta')}</a>
      </section>
    `,
  }
}
