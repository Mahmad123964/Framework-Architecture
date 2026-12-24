/**
 * The one interactive page on an otherwise-static marketing site (mirrors `src/tools/*`
 * in the original: small, SEO-indexable calculators used as lead magnets). The markup
 * is still prerendered like every other page; only `/estimate-tool.js` runs client-side.
 */
export function estimatePage(t) {
  return {
    page: 'estimate',
    title: t('estimate.headline'),
    bodyHtml: `
      <section class="tool">
        <h1>${t('estimate.headline')}</h1>
        <form data-testid="estimate-form">
          <label>
            ${t('estimate.area.label')}
            <input data-testid="estimate-area-input" name="area" type="number" min="0" value="500" />
          </label>
          <label>
            ${t('estimate.rate.label')}
            <input data-testid="estimate-rate-input" name="rate" type="number" min="0" step="0.01" value="0.35" />
          </label>
        </form>
        <p data-testid="estimate-result" data-template="${t('estimate.result')}"></p>
      </section>
      <script src="/estimate-tool.js"></script>
    `,
  }
}
