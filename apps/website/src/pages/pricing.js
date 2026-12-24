export function pricingPage(t) {
  return {
    page: 'pricing',
    title: t('pricing.headline'),
    bodyHtml: `
      <section class="pricing">
        <h1>${t('pricing.headline')}</h1>
        <div class="plans">
          <article data-testid="plan-free">
            <h2>${t('pricing.free.name')}</h2>
            <p>${t('pricing.free.desc')}</p>
          </article>
          <article data-testid="plan-pro">
            <h2>${t('pricing.pro.name')}</h2>
            <p>${t('pricing.pro.desc')}</p>
          </article>
        </div>
      </section>
    `,
  }
}
