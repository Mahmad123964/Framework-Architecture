import { mountReactiveList } from '../data/reactive.js'

/**
 * FEATURE COMPONENT — uses the store (business rules) and the reactive layer (re-render
 * on change), and only ever renders through App-layer markup (`<app-button>`), never a
 * raw `<button>`.
 *
 * Rows are appended to the (connected) container *before* their click handlers are
 * wired up: an `<app-button>` only swaps itself for a real `<button>` once it's
 * connected to the document (see app-button.js), so a listener attached any earlier
 * would be thrown away along with the pre-swap element.
 */
export function mountTaskList(container, store, { onEdit }) {
  function appendRow(task) {
    const row = document.createElement('tr')
    row.innerHTML = `
      <td data-testid="task-list-row-${task.id}-title">${task.title}</td>
      <td data-testid="task-list-row-${task.id}-status">${task.status}</td>
      <td>
        <app-button data-testid="task-list-row-${task.id}-edit-button">Edit</app-button>
        <app-button data-testid="task-list-row-${task.id}-delete-button">Delete</app-button>
      </td>
    `
    container.appendChild(row)
    row.querySelector('[data-testid$="-edit-button"]').addEventListener('click', () => onEdit(task.id))
    row.querySelector('[data-testid$="-delete-button"]').addEventListener('click', () => store.remove(task.id))
  }

  return mountReactiveList(store, (tasks) => {
    container.innerHTML = ''
    for (const task of tasks) appendRow(task)
  })
}
