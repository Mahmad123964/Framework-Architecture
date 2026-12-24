# e2e/

The Playwright E2E test suite. Tests `../app`, a tiny standalone demo app, not any of
the apps under `../apps/` — those demonstrate other architecture layers and have their
own, separate test coverage described in their own READMEs.

## How it works

```
fixtures/
├── test.fixture.ts          # The one `test`/`expect` every spec imports — composes everything below
├── goto.fixture.ts            # goto(path) that waits for the app to finish booting, never networkidle
├── console-errors.fixture.ts  # Records console messages; test.fixture's auto "console gate" fails on any error/warning
├── seeding.fixture.ts          # Seeds the app's localStorage before its first navigation
├── appPage.ts                  # Wires seeding into the browser context
└── base.scenarios.ts            # Abstract BaseScenarios<T> — reusable CRUD/navigation flows per entity
helpers/                       # Small single-purpose utilities (app-ready, record-list, discard, url)
pages/
└── HomePage.ts                 # Plain Page Object — for non-entity pages only (see below)
testfiles/
└── item.seed.json              # Seed data for the "item" entity's specs
types/
└── scenarios.types.ts           # ScenarioConfig / ScenarioFormData shared types
reporters/
└── console-summary-reporter.ts  # One end-of-run summary table instead of per-test noise
specs/
└── item/
    ├── _item.spec.ts            # Test cases (the underscore keeps the file first in the folder)
    ├── item.scenarios.ts          # ItemScenarios extends BaseScenarios — the "item" entity's flows
    └── item.testdata.ts           # createItemData() factory + seededItems constants
```

### Scenarios, not Page Objects, for entities

`BaseScenarios<T>` (in `fixtures/base.scenarios.ts`) gives every entity `goto()`,
`navigateToList()`, `clickEdit()`, `expectRowVisible()`, etc. for free. A concrete
class like `ItemScenarios` only implements what's entity-specific: `fillForm()`. Plain
Page Objects (`pages/HomePage.ts`) are reserved for pages that aren't a create/
edit/list/delete flow — using `BaseScenarios` for those would be forcing a CRUD shape
onto something that isn't CRUD.

### The naming convention

| Pattern | Purpose |
|---|---|
| `_name.spec.ts` | Test cases (leading underscore sorts it first in the folder) |
| `name.scenarios.ts` | The entity's `*Scenarios` class |
| `name.testdata.ts` | Data factory + seeded-row constants |
| `name.helper.ts` | A reusable utility (in `helpers/`) |

## Running it

```bash
npm run test:e2e           # from the repo root — builds/serves app/, then runs the suite
npm run test:e2e:ui         # same, with Playwright's UI mode
npm run test:e2e:headed     # same, with a visible browser
```

## Verifying it works

```
5 passed (11.7s)
```

All five `E2E-ITEM-*` specs (create, list seeded rows, edit, cancel-delete, delete)
were green on the last run against `../app`.
