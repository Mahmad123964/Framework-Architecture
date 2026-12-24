/**
 * APP LAYER — wraps the library/native <input> with a consistent label + spacing, and
 * forwards every other attribute straight through (the "attribute forwarding" pattern
 * in component-layering.md). A feature component sets `label` + whatever input
 * attributes it needs; it never reaches for a bare <input>.
 */
export class AppTextField extends HTMLElement {
  connectedCallback() {
    const label = this.getAttribute('label')
    this.removeAttribute('label')

    const wrapper = document.createElement('label')
    wrapper.className = 'app-text-field'

    const input = document.createElement('input')
    for (const attr of this.attributes) {
      input.setAttribute(attr.name, attr.value)
    }

    if (label) {
      const span = document.createElement('span')
      span.textContent = label
      wrapper.appendChild(span)
    }
    wrapper.appendChild(input)
    this.replaceWith(wrapper)
    this._input = input
  }
}

customElements.define('app-text-field', AppTextField)
