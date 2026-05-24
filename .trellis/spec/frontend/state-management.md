# State Management

> How state is managed in this project.

---

## Overview

MemoryBox currently uses a browser-persistent client store in [`app/lib/memoryStore.ts`](../../app/lib/memoryStore.ts).

- App-wide product state lives in a module-level store backed by `localStorage`
- React components subscribe with `useSyncExternalStore`
- Page-level view state stays local with `useState`
- Derived collections are read from the store and computed in render, not copied into extra component state

This keeps the prototype simple while staying compatible with React 19 and Next 16.

---

## State Categories

### Global product state

Use the shared store for data that must survive navigation or refresh:

- memory items
- spaces
- review sessions
- review actions
- AI curator jobs

### Local UI state

Keep transient view concerns local:

- search query
- selected space in the review panel
- capture form input
- "show more" / panel open-close toggles

Do not mirror shared store data into local component state just to render it.

---

## When to Use Global State

Promote state into `app/lib/memoryStore.ts` only when all of these are true:

1. More than one route needs the data
2. The data should survive refresh or revisit
3. The data belongs to the product model, not just the current view

If the state only controls one page interaction, keep it local.

---

## Server State

The current V0.2 prototype does not use a real backend yet. Treat `localStorage` as the persistence layer.

### Convention: cached `useSyncExternalStore` snapshots

When a store is backed by `localStorage`, the snapshot returned to `useSyncExternalStore` must be cached in memory.

Why:

- React 19 expects unchanged snapshots to keep the same reference
- reparsing `localStorage` on every `getSnapshot()` call creates a new object each render
- that can trigger infinite-loop errors such as `The result of getServerSnapshot should be cached`

Required pattern:

```ts
const SERVER_SNAPSHOT = createDefaultState();
let clientStateCache: MemoryBoxState | null = null;

function readState() {
  if (typeof window === "undefined") {
    return SERVER_SNAPSHOT;
  }

  if (clientStateCache) {
    return clientStateCache;
  }

  clientStateCache = loadClientState();
  return clientStateCache;
}

function writeState(state: MemoryBoxState) {
  clientStateCache = state;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  listeners.forEach((listener) => listener());
}
```

Wrong pattern:

```ts
function readState() {
  return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
}
```

That wrong pattern returns a fresh object every time and breaks snapshot stability.

### Convention: keep default snapshots and seed builders pure

Any helper used while creating `SERVER_SNAPSHOT` must be pure and must not read from the live store.

Why:

- Next 16 prerenders Client Components during `next build`
- module-level initialization runs before the store is fully available
- if `createDefaultState()` calls a helper that uses `readState()`, the module can recurse back into itself during initialization
- that can surface as prerender-only crashes such as `ReferenceError: Cannot access '<binding>' before initialization`

Required pattern:

```ts
const SERVER_SNAPSHOT = createDefaultState();

function resolveSpaceDisplayName(spaceId: string | null, spaces?: SmartSpace[]) {
  if (!spaceId) {
    return "Top of Mind";
  }

  return spaces?.find((space) => space.id === spaceId)?.name ?? getSpaceNameById(spaceId);
}

function createCaptureInsight(memory: MemoryItem, spaces?: SmartSpace[]) {
  return `... ${resolveSpaceDisplayName(memory.recommendedSpaceId, spaces)} ...`;
}

function createDefaultState(): MemoryBoxState {
  const spaces = [...];
  const memories = [...];

  return {
    memories,
    spaces,
    aiCuratorJobs: memories.map((memory) => ({
      summary: createCaptureInsight(memory, spaces),
    })),
  };
}
```

Wrong pattern:

```ts
const SERVER_SNAPSHOT = createDefaultState();

export function getSpaceDisplayName(spaceId: string | null) {
  return readState().spaces.find((space) => space.id === spaceId)?.name ?? "Top of Mind";
}

function createCaptureInsight(memory: MemoryItem) {
  return `... ${getSpaceDisplayName(memory.recommendedSpaceId)} ...`;
}
```

In the wrong pattern, `createDefaultState()` depends on a helper that immediately reads the store, but the store itself is still being initialized.

---

## Common Mistakes

### Mistake: hydrating store data with `useEffect` + `setState`

Do not load `localStorage` into page-level component state inside `useEffect`.

Why:

- React 19 lint rules flag synchronous `setState` in effects
- pages briefly render empty placeholder state before hydration
- each page can drift into its own loading convention

Prefer:

- one shared store in `app/lib/memoryStore.ts`
- `useSyncExternalStore` subscription for reads
- pure derived values in render

### Mistake: duplicating derived arrays into new state

Examples:

- `const [reviewItems, setReviewItems] = useState(...)`
- `const [recentMemories, setRecentMemories] = useState(...)`

If the value can be derived from the shared store and current UI controls, compute it from the source of truth instead of storing another copy.
