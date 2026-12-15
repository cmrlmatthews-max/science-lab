// earth/store.js  tiny observable store (same shape as the one in molecules/main.js).

/**
 * @template T
 * @param {T} initialState
 */
export function createStore(initialState) {
  let state = initialState;
  const subs = new Set();
  const notify = (prev) => { for (const fn of Array.from(subs)) fn(state, prev); };
  return {
    get: () => state,
    set(patch) { const prev = state; state = { ...state, ...patch }; notify(prev); },
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
  };
}
