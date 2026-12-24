/** Config a concrete `*Scenarios` class passes to `BaseScenarios`. */
export type ScenarioConfig = {
  /** The entity name as it appears in testids and routes, e.g. "item". */
  entity: string
  /** Matches the entity's detail-view URL and captures its id in group 1. */
  urlPattern: RegExp
}

/** Base shape every entity's form-data type should extend. */
export type ScenarioFormData = Record<string, unknown>
