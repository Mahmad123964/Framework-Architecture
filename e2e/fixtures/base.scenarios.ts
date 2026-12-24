import type { Page } from '@playwright/test'
import { expect } from '@playwright/test'
import { waitForAppReady } from '../helpers/app-ready.helper'
import { waitForRecordList } from '../helpers/record-list.helper'
import { expectFormClosed } from '../helpers/discard.helper'
import { extractFromUrl } from '../helpers/url.helper'
import type { ScenarioConfig, ScenarioFormData } from '../types/scenarios.types'

/**
 * Abstract base class for entity scenarios: the reusable CRUD/navigation flows every entity
 * needs, so a concrete `*Scenarios` class only implements what's specific to that entity
 * (its form fields). Used instead of plain Page Objects for entities, because the flow (not
 * the page) is the unit tests compose.
 *
 * Design principles carried over from the original framework:
 * - All element selection uses testid, never localized copy.
 * - No `waitForTimeout()` — every wait is a condition (`waitForAppReady`, `expect(...).toBeVisible()`).
 * - Navigation waits for the app to boot, never for `networkidle`.
 */
export abstract class BaseScenarios<TFormData extends ScenarioFormData> {
  protected readonly page: Page
  protected readonly config: ScenarioConfig

  constructor(page: Page, config: ScenarioConfig) {
    this.page = page
    this.config = config
  }

  // ============================================================
  // NAVIGATION
  // ============================================================

  async goto(path = '/'): Promise<void> {
    await this.page.goto(path)
    await waitForAppReady(this.page)
  }

  async navigateToList(): Promise<void> {
    await this.page.getByTestId(`nav-${this.config.entity}-link`).click()
    await waitForRecordList(this.page, this.config.entity)
  }

  /** Full flow: open the app, go to the entity list, open the create form, fill it in. */
  async navigateAndCreate(formData: TFormData): Promise<void> {
    await this.goto()
    await this.navigateToList()
    await this.clickCreate()
    await this.fillForm(formData)
  }

  // ============================================================
  // FORM
  // ============================================================

  async clickCreate(): Promise<void> {
    await this.page.getByTestId(`${this.config.entity}-create-button`).click()
  }

  /** Implement per entity: map form data onto that entity's own fields. */
  abstract fillForm(formData: TFormData): Promise<void>

  protected async fillTextField(name: string, value: string): Promise<void> {
    await this.page.getByTestId(`${this.config.entity}-form-${name}`).fill(value)
  }

  async save(): Promise<void> {
    await this.page.getByTestId(`${this.config.entity}-form-save-button`).click()
  }

  async saveAndReturnToList(): Promise<void> {
    await this.save()
    await expectFormClosed(this.page)
  }

  async cancel(): Promise<void> {
    await this.page.getByTestId(`${this.config.entity}-form-cancel-button`).click()
    await expectFormClosed(this.page)
  }

  // ============================================================
  // ROW ACTIONS
  // ============================================================

  async expectRowVisible(id: string): Promise<void> {
    await expect(this.page.getByTestId(`${this.config.entity}-list-row-${id}-name`)).toBeVisible()
  }

  async expectRowNotVisible(id: string): Promise<void> {
    await expect(
      this.page.getByTestId(`${this.config.entity}-list-row-${id}-name`),
    ).toHaveCount(0)
  }

  async clickEdit(id: string): Promise<void> {
    await this.page.getByTestId(`${this.config.entity}-list-row-${id}-edit-button`).click()
  }

  async expectFieldValue(name: string, expected: string): Promise<void> {
    await expect(this.page.getByTestId(`${this.config.entity}-form-${name}`)).toHaveValue(expected)
  }

  async delete(id: string): Promise<void> {
    await this.page.getByTestId(`${this.config.entity}-list-row-${id}-delete-button`).click()
    await this.page.getByTestId('confirm-delete-button').click()
  }

  async cancelDelete(id: string): Promise<void> {
    await this.page.getByTestId(`${this.config.entity}-list-row-${id}-delete-button`).click()
    await this.page.getByTestId('cancel-delete-button').click()
  }

  /** Extract the current record's id from the URL, per `config.urlPattern`. */
  getEntityId(): string | undefined {
    return extractFromUrl(this.page, this.config.urlPattern)
  }
}
