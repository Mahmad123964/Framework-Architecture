/**
 * Client-side logic for the one interactive page. Reads its result template from
 * `data-template` (set server-side from the locale catalog) instead of hardcoding
 * English — a non-English visitor sees the calculator's own result in their language
 * without this script knowing any locale strings itself.
 */
const form = document.querySelector('[data-testid="estimate-form"]')
const result = document.querySelector('[data-testid="estimate-result"]')

function render() {
  const area = Number(form.elements.area.value) || 0
  const rate = Number(form.elements.rate.value) || 0
  const amount = (area * rate).toLocaleString(undefined, { style: 'currency', currency: 'USD' })
  result.textContent = result.dataset.template.replace('{amount}', amount)
}

form.addEventListener('input', render)
render()
window.__appBooted = true
