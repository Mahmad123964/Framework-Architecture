/**
 * APP LAYER — wraps a library/native element (<button>) to add app-wide behavior once,
 * instead of repeating it at every call site: here, disabling the button and showing
 * "Working…" while its click handler's promise is in flight, so no feature has to
 * remember to guard against a double-submit itself.
 *
 * Feature components use <app-button>, never a raw <button>, mirroring
 * component-layering.md's "Page/Feature → App* → Library" rule.
 */
export class AppButton extends HTMLElement {
  connectedCallback() {
    this.button = document.createElement('button')
    // Forward every attribute the caller set (data-testid, type, etc.) to the real button.
    for (const attr of this.attributes) {
      this.button.setAttribute(attr.name, attr.value)
    }
    this.button.textContent = this.textContent
    this.replaceWith(this.button)
  }
}

customElements.define('app-button', AppButton)

/** Wrap a click handler so the button disables itself and labels its busy state. */
export function withBusyState(button, label, handler) {
  button.addEventListener('click', async () => {
    const original = button.textContent
    button.disabled = true
    button.textContent = 'Working…'
    try {
      await handler()
    } finally {
      button.disabled = false
      button.textContent = label ?? original
    }
  })
}
