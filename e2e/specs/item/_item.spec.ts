import { test, expect } from '../../fixtures/test.fixture'
import { ItemScenarios } from './item.scenarios'
import { createItemData, seededItems } from './item.testdata'

test.use({ seedFile: 'item.seed.json' })

test.describe('Item CRUD', () => {
  test('E2E-ITEM-001 creates a new item from the list view', async ({ page }) => {
    const item = new ItemScenarios(page)
    const data = createItemData()

    await item.navigateAndCreate(data)
    await item.saveAndReturnToList()

    // The new row should now be in the list (its id is generated client-side,
    // so we assert by the name we just gave it instead of a known id).
    await expect(page.getByText(data.name)).toBeVisible()
  })

  test('E2E-ITEM-002 shows seeded items in the list', async ({ page }) => {
    const item = new ItemScenarios(page)
    await item.goto('/')
    await item.navigateToList()
    await item.expectRowVisible(seededItems.widget.id)
    await item.expectRowVisible(seededItems.gadget.id)
  })

  test('E2E-ITEM-003 edits an existing item', async ({ page }) => {
    const item = new ItemScenarios(page)
    await item.goto('/')
    await item.navigateToList()
    await item.clickEdit(seededItems.widget.id)
    await item.expectFieldValue('name', seededItems.widget.name)

    await item.fillForm({ name: 'Updated Widget Name' })
    await item.saveAndReturnToList()

    await expect(page.getByText('Updated Widget Name')).toBeVisible()
  })

  test('E2E-ITEM-004 cancels a delete without removing the row', async ({ page }) => {
    const item = new ItemScenarios(page)
    await item.goto('/')
    await item.navigateToList()
    await item.cancelDelete(seededItems.gadget.id)
    await item.expectRowVisible(seededItems.gadget.id)
  })

  test('E2E-ITEM-005 deletes an item after confirmation', async ({ page }) => {
    const item = new ItemScenarios(page)
    await item.goto('/')
    await item.navigateToList()
    await item.delete(seededItems.gadget.id)
    await item.expectRowNotVisible(seededItems.gadget.id)
  })
})
