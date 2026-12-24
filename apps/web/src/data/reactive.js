/**
 * REACTIVE LAYER — the only layer a view ever talks to. Re-renders on every store change
 * and tears its subscription down with the view, so a feature can't outlive its own
 * listener (the actual memory-leak risk `useRecord`/`useVirtualItems` manage in
 * data-layers.md). `mountReactiveList` is this demo's analogue of those hooks for plain
 * DOM instead of a component framework's reactivity system.
 */
export function mountReactiveList(store, render) {
  render(store.list())
  const unsubscribe = store.subscribe(() => render(store.list()))
  return unsubscribe
}
