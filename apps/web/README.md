# @framework/web

The frontend "data layers" stack (Reactive → Store → Collection → Adapter →
Storage) and the "App component" layering pattern, both built as plain browser code
— no framework, no bundler — so the architecture is visible with nothing else in the
way.

## How it works

```
src/
├── data/
│   ├── adapter.js        # ADAPTER — the only file that touches localStorage directly
│   ├── collection.js      # COLLECTION — in-memory cache + change events ({ added, modified, removed })
│   ├── store.js            # STORE — the only file that knows "this is a task": validation, business rules
│   └── reactive.js         # REACTIVE — mountReactiveList(): subscribe on mount, unsubscribe on teardown
├── components/
│   ├── app-button.js       # App-layer wrapper around <button> (busy-state handling)
│   └── app-text-field.js   # App-layer wrapper around <input> (consistent label + spacing)
├── features/
│   ├── task-list.js        # Feature component: renders via the store + reactive layer, only <app-*> markup
│   └── task-form.js        # Feature component: create/edit form, same rule
└── main.js                 # Wires adapter → collection → store → features together
```

### Why five layers for a localStorage-backed list

Each layer has exactly one job, and never reaches past the layer below it:
- `adapter.js` is the only place that knows the storage is `localStorage` — swap it
  for an OPFS/SQLite adapter and nothing above it changes.
- `collection.js` doesn't know what a "task" is — it just tracks rows and emits
  changesets. A sync engine (see `packages/sync`) would register remote changes
  through this same seam.
- `store.js` is where "a done task can't have its title edited" lives — the one
  rule a UI author actually needs to know about.
- `reactive.js` is what a view calls; it guarantees the subscription started on
  mount is torn down on teardown, so a feature can never outlive its own listener.

### The App-component pattern

A feature component (`task-list.js`, `task-form.js`) only ever emits `<app-button>`
and `<app-text-field>`, never a raw `<button>`/`<input>`. Those custom elements
(`components/*.js`) are where cross-cutting behavior lives once — e.g. `app-button`
disables itself and shows "Working…" during an async click handler, for every button
in the app, without every feature remembering to do it.

A subtlety worth knowing if you read the source: `<app-button>` replaces itself with
a real `<button>` once connected to the DOM (see the comment in `task-list.js`) — code
that attaches a listener to a dynamically-created `<app-button>` must do so *after*
appending it to a connected container, not before, or the listener is lost in the
swap.

## Running it

```bash
cd apps/web
npm run dev     # http://localhost:5173
```

## Verifying it works

Open the page: create a task, try saving an empty title (inline validation error),
edit it, delete it — each action re-renders the list via the reactive layer with no
page reload. This exact sequence (create → validation error → edit → delete) was
driven headlessly with Playwright while the app was built, with a check for zero
console errors along the way.
