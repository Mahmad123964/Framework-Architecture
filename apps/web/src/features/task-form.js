/**
 * FEATURE COMPONENT — the create/edit form. Built from `<app-text-field>` and
 * `<app-button>` only; never a bare `<input>`/`<button>`. Errors from the store's
 * validation surface inline instead of throwing past the UI.
 */
export function mountTaskForm(container, store, { onDone }) {
  container.innerHTML = `
    <form data-testid="task-form">
      <app-text-field data-testid="task-form-title" name="title" label="Title"></app-text-field>
      <app-text-field data-testid="task-form-description" name="description" label="Description"></app-text-field>
      <p data-testid="task-form-error" class="error" hidden></p>
      <app-button type="submit" data-testid="task-form-save-button">Save</app-button>
      <app-button type="button" data-testid="task-form-cancel-button">Cancel</app-button>
    </form>
  `

  const form = container.querySelector('[data-testid="task-form"]')
  const errorEl = container.querySelector('[data-testid="task-form-error"]')
  let editingId

  function showError(message) {
    errorEl.textContent = message
    errorEl.hidden = false
  }

  function reset(task) {
    editingId = task?.id
    form.elements.title.value = task?.title ?? ''
    form.elements.description.value = task?.description ?? ''
    errorEl.hidden = true
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const fields = { title: form.elements.title.value, description: form.elements.description.value }
    try {
      if (editingId) await store.save(editingId, fields)
      else await store.create(fields)
      onDone()
    } catch (err) {
      showError(err.message)
    }
  })

  container
    .querySelector('[data-testid="task-form-cancel-button"]')
    .addEventListener('click', () => onDone())

  return { reset }
}
