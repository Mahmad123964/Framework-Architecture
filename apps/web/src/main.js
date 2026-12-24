import './components/app-button.js'
import './components/app-text-field.js'
import { createLocalStorageAdapter } from './data/adapter.js'
import { createCollection } from './data/collection.js'
import { createTaskStore } from './data/store.js'
import { mountTaskList } from './features/task-list.js'
import { mountTaskForm } from './features/task-form.js'

const adapter = createLocalStorageAdapter('tasks')
const collection = createCollection(adapter)
const store = createTaskStore(collection)

const listView = document.getElementById('task-list-view')
const formView = document.getElementById('task-form-view')
const tableBody = document.getElementById('task-rows')

function showList() {
  formView.hidden = true
  listView.hidden = false
}

function showForm(taskId) {
  listView.hidden = true
  formView.hidden = false
  form.reset(taskId ? store.get(taskId) : undefined)
}

const form = mountTaskForm(formView, store, { onDone: showList })

mountTaskList(tableBody, store, { onEdit: showForm })

document.getElementById('task-create-button').addEventListener('click', () => showForm())

await store.init()
window.__appBooted = true
