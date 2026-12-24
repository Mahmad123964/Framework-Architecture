import { adminFetch, getToken, setToken } from './api-client.js'

const tokenInput = document.getElementById('admin-token-input')
tokenInput.value = getToken()
tokenInput.addEventListener('change', () => {
  setToken(tokenInput.value.trim())
  refreshAll()
})

async function refreshAccounts() {
  const rows = document.getElementById('accounts-rows')
  rows.innerHTML = ''
  let accounts
  try {
    accounts = await adminFetch('/accounts')
  } catch (err) {
    rows.innerHTML = `<tr><td colspan="4">${err.message}</td></tr>`
    return
  }
  for (const account of accounts) {
    const tr = document.createElement('tr')
    tr.innerHTML = `
      <td data-testid="account-row-${account.id}-name">${account.name}</td>
      <td>${account.plan}</td>
      <td class="status-${account.status}" data-testid="account-row-${account.id}-status">${account.status}</td>
      <td>
        ${
          account.status === 'active'
            ? `<button data-testid="account-row-${account.id}-suspend-button" data-action="suspend" data-id="${account.id}">Suspend</button>`
            : `<button data-testid="account-row-${account.id}-reinstate-button" data-action="reinstate" data-id="${account.id}">Reinstate</button>`
        }
        <button data-testid="account-row-${account.id}-impersonate-button" data-action="impersonate" data-id="${account.id}">Impersonate (read-only)</button>
      </td>
    `
    rows.appendChild(tr)
  }
}

document.getElementById('accounts-rows').addEventListener('click', async (e) => {
  const button = e.target.closest('button[data-action]')
  if (!button) return
  const { action, id } = button.dataset
  try {
    if (action === 'suspend') await adminFetch(`/accounts/${id}/suspend`, { method: 'POST' })
    if (action === 'reinstate') await adminFetch(`/accounts/${id}/reinstate`, { method: 'POST' })
    if (action === 'impersonate') {
      const grant = await adminFetch(`/accounts/${id}/impersonate`, { method: 'POST' })
      alert(`Read-only impersonation token issued, expires ${grant.expiresAt}`)
    }
  } catch (err) {
    alert(err.message)
  }
  await refreshAll()
})

document.getElementById('account-create-form').addEventListener('submit', async (e) => {
  e.preventDefault()
  const name = document.querySelector('[data-testid="account-name-input"]').value
  try {
    await adminFetch('/accounts', { method: 'POST', body: JSON.stringify({ name, plan: 'free' }) })
    e.target.reset()
  } catch (err) {
    alert(err.message)
  }
  await refreshAll()
})

async function refreshFlags() {
  const rows = document.getElementById('flags-rows')
  rows.innerHTML = ''
  let flags
  try {
    flags = await adminFetch('/flags')
  } catch (err) {
    rows.innerHTML = `<tr><td colspan="3">${err.message}</td></tr>`
    return
  }
  for (const flag of flags) {
    const tr = document.createElement('tr')
    tr.innerHTML = `
      <td data-testid="flag-row-${flag.id}-key">${flag.key}</td>
      <td data-testid="flag-row-${flag.id}-enabled">${flag.enabled ? 'on' : 'off'}</td>
      <td><button data-testid="flag-row-${flag.id}-toggle-button" data-id="${flag.id}" data-enabled="${flag.enabled}">${flag.enabled ? 'Disable' : 'Enable'}</button></td>
    `
    rows.appendChild(tr)
  }
}

document.getElementById('flags-rows').addEventListener('click', async (e) => {
  const button = e.target.closest('button[data-id]')
  if (!button) return
  const { id, enabled } = button.dataset
  try {
    await adminFetch(`/flags/${id}`, { method: 'PATCH', body: JSON.stringify({ enabled: enabled !== 'true' }) })
  } catch (err) {
    alert(err.message)
  }
  await refreshAll()
})

async function refreshAudit() {
  const rows = document.getElementById('audit-rows')
  rows.innerHTML = ''
  let entries
  try {
    entries = await adminFetch('/audit')
  } catch (err) {
    rows.innerHTML = `<tr><td colspan="4">${err.message}</td></tr>`
    return
  }
  for (const entry of entries) {
    const tr = document.createElement('tr')
    tr.innerHTML = `
      <td>${entry.createdAt}</td>
      <td>${entry.actorId}</td>
      <td>${entry.action}</td>
      <td>${entry.targetType}/${entry.targetId}</td>
    `
    rows.appendChild(tr)
  }
}

async function refreshAll() {
  await Promise.all([refreshAccounts(), refreshFlags(), refreshAudit()])
}

refreshAll()
window.__appBooted = true
