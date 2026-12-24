/**
 * Minimal "Item" CRUD app, stored in localStorage under key "items".
 * Stands in for a real app's frontend so the example E2E test has something real to drive.
 */

const STORAGE_KEY = 'items'

function getItems() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
}

function setItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

function genId() {
  return `item-${Math.random().toString(36).slice(2, 10)}`
}

function renderList() {
  const rows = document.getElementById('item-rows')
  rows.innerHTML = ''
  for (const item of getItems()) {
    const tr = document.createElement('tr')
    tr.innerHTML = `
      <td data-testid="item-list-row-${item.id}-name">${item.name}</td>
      <td data-testid="item-list-row-${item.id}-description">${item.description || ''}</td>
      <td>
        <button data-testid="item-list-row-${item.id}-edit-button">Edit</button>
        <button data-testid="item-list-row-${item.id}-delete-button">Delete</button>
      </td>
    `
    rows.appendChild(tr)
  }
}

function showListView() {
  document.getElementById('item-list-view').hidden = false
  document.getElementById('item-form-view').hidden = true
  renderList()
}

function showFormView(editId) {
  document.getElementById('item-list-view').hidden = true
  const formView = document.getElementById('item-form-view')
  formView.hidden = false
  formView.dataset.editId = editId || ''
  const form = document.getElementById('item-form')
  form.reset()
  document.getElementById('item-form-title').textContent = editId ? 'Edit Item' : 'Add Item'
  if (editId) {
    const item = getItems().find((i) => i.id === editId)
    if (item) {
      form.elements.name.value = item.name
      form.elements.description.value = item.description || ''
    }
  }
}

document.getElementById('nav-item-link').addEventListener('click', showListView)
document.getElementById('item-create-button').addEventListener('click', () => showFormView())
document.getElementById('item-form-cancel-button').addEventListener('click', showListView)

document.getElementById('item-form').addEventListener('submit', (e) => {
  e.preventDefault()
  const form = e.target
  const editId = document.getElementById('item-form-view').dataset.editId
  const items = getItems()
  if (editId) {
    const item = items.find((i) => i.id === editId)
    item.name = form.elements.name.value
    item.description = form.elements.description.value
  } else {
    items.push({
      id: genId(),
      name: form.elements.name.value,
      description: form.elements.description.value,
    })
  }
  setItems(items)
  showListView()
})

let pendingDeleteId = null

document.getElementById('item-rows').addEventListener('click', (e) => {
  const editBtn = e.target.closest('[data-testid$="-edit-button"]')
  const deleteBtn = e.target.closest('[data-testid$="-delete-button"]')
  if (editBtn) {
    const id = editBtn.dataset.testid.replace('item-list-row-', '').replace('-edit-button', '')
    showFormView(id)
  } else if (deleteBtn) {
    pendingDeleteId = deleteBtn.dataset.testid
      .replace('item-list-row-', '')
      .replace('-delete-button', '')
    document.getElementById('delete-confirm-dialog').hidden = false
  }
})

document.getElementById('confirm-delete-button').addEventListener('click', () => {
  if (pendingDeleteId) {
    setItems(getItems().filter((i) => i.id !== pendingDeleteId))
    pendingDeleteId = null
  }
  document.getElementById('delete-confirm-dialog').hidden = true
  renderList()
})

document.getElementById('cancel-delete-button').addEventListener('click', () => {
  pendingDeleteId = null
  document.getElementById('delete-confirm-dialog').hidden = true
})

// Signals to the test fixtures that the app has finished booting (see helpers/app-ready.helper.ts).
window.__appBooted = true
showListView()
