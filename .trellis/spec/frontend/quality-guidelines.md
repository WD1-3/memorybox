# Quality Guidelines

> Code quality standards for frontend development.

---

## Overview

MemoryBox Stage 1 uses a small but strict quality gate for the Apple Light Web Loop.

- Every implementation pass must preserve the local Web loop: Capture -> Today -> Review -> localStorage state update.
- Automated checks must run before work is considered complete.
- Route smoke checks are required for user-facing route or store changes when a local dev server is running.
- Stage 1 must remain Web-only and localStorage-only: no real backend, no real AI, no browser extension, no mobile app, no Windows executable.

---

## Forbidden Patterns

- Do not add network-backed product behavior in Stage 1. Simulated AI curator output must come from local store helpers.
- Do not reintroduce global dark/gradient surfaces on the core Stage 1 routes. The target visual system is Apple Light: white cards, pale gray app background, Apple blue actions.
- Do not load shared product state with `useEffect` plus synchronous `setState`. Use `useSyncExternalStore` through `app/lib/memoryStore.ts`.
- Do not make Capture richer by adding more required fields before save. Capture richness comes from immediate post-save feedback and next destinations.
- Do not rename Review's primary action back to a passive label such as "save for later". The primary branch is `加入 Space`; the secondary defer branch is `3 天后再看`.

Wrong:

```tsx
useEffect(() => {
  setItems(JSON.parse(localStorage.getItem("memorybox_state_v2") ?? "[]"));
}, []);
```

Correct:

```tsx
const state = useMemoryBoxState();
const reviewItems = getTodayReviewItems();
```

---

## Required Patterns

- Use `app/lib/memoryStore.ts` as the single source of truth for product data that crosses routes.
- Use pure render-time derivation for route lists, search results, review queues, and space snapshots.
- Keep route copy aligned with the Stage 1 PRD promise: the product helps users remember why something matters, not merely store more content.
- Keep system fonts local for the Apple Light Web prototype. Do not add `next/font/google` unless the visual direction explicitly changes.
- For Next 16 changes, read the relevant guide under `node_modules/next/dist/docs/` before editing server/client boundaries.

Example:

```tsx
"use client";

import { useMemoryBoxState, getTodayReviewItems } from "../lib/memoryStore";

export default function ReviewPage() {
  useMemoryBoxState();
  const reviewItems = getTodayReviewItems();

  return <section>{reviewItems[0]?.title}</section>;
}
```

---

## Testing Requirements

### Scenario: Stage 1 Web Loop Quality Gate

#### 1. Scope / Trigger

- Trigger: any change to `app/`, `app/lib/memoryStore.ts`, `app/globals.css`, route copy, or Stage 1 Trellis task scope.
- Goal: prove the local Web loop still works without backend/AI/plugin/mobile dependencies.

#### 2. Signatures

- `npm run lint`
- `npm run typecheck`
- `npm run build`
- `npm run check`
- `npm run smoke:routes`
- `next.config.ts` uses `typescript.tsconfigPath = "tsconfig.build.json"` for production builds.
- `tsconfig.build.json` extends `tsconfig.json` and disables incremental type-check cache writes.

#### 3. Contracts

- `npm run lint` must exit `0` with no ESLint errors.
- `npm run typecheck` must exit `0` with no TypeScript errors.
- `npm run build` must exit `0` and prerender static routes successfully.
- `npm run check` must execute lint, typecheck, and build in that order.
- `npm run smoke:routes` must use `http://localhost:3000` by default and may override with `MEMORYBOX_BASE_URL`.
- Route smoke checks must be read-only: fetch page HTML and assert stable route text; do not create, delete, or mutate localStorage data.
- On Windows, quality scripts must avoid relying on `.tsbuildinfo` writes as a pass condition. Use `tsc --noEmit --incremental false` and the build tsconfig to keep checks deterministic.

#### 4. Validation & Error Matrix

- ESLint failure -> fix code style, React rules, unused imports, or forbidden hooks pattern before continuing.
- TypeScript failure -> fix types or contracts; do not use `any` or suppressions to force success.
- `.tsbuildinfo` EPERM failure -> use the non-incremental check/build config; do not delete broad cache directories or require elevated permissions as the normal path.
- Build/prerender failure -> inspect Server/Client boundaries, browser-only APIs, and `useSyncExternalStore` snapshot stability.
- Route smoke failure -> fix route rendering or expected text, then rerun `npm run smoke:routes`.
- Browser input automation failure -> do not treat it as product failure until reproduced manually or with a dedicated E2E runner; the in-app browser can read route text reliably but may not trigger React textarea state.
- Client persisted-state route checks -> wait for hydration before asserting user-created Tasks/Cards counts; first DOM snapshots can still reflect the server snapshot even when no hydration error occurred.
- Visual regression to dark dashboard/strong gradient shell -> treat as Stage 1 PRD failure even if automated checks pass.

#### 5. Good/Base/Bad Cases

- Good: Capture saves a new memory, shows instant AI-like feedback, and the item appears in Memory/Review using localStorage.
- Base: Today, Capture, Review, Memory, and Spaces load without console-visible runtime errors.
- Bad: Review action appears to work but does not update `nextReviewAt`, `recommendedSpaceId`, `reviewActions`, or matching Space membership.

#### 6. Tests Required

- Automated: run `npm run check` before finishing implementation work.
- Read-only route smoke: run `npm run smoke:routes` while `npm run dev -- --hostname 0.0.0.0 --port 3000` is running.
- Manual Capture smoke: enter content plus optional reason, save, assert instant feedback renders title/summary/Space/review timing, then navigate to Memory and find the saved item.
- Manual Review smoke: click `加入 Space` on the current review item, assert the card advances or completion state appears, then inspect the recommended Space count/content.
- Manual Defer smoke: click `3 天后再看` on a review item and assert it leaves today's queue.
- Manual Archive smoke: click `移出记忆流` and assert it no longer appears in the active Memory wall.

#### 7. Wrong vs Correct

Wrong:

```json
{
  "scripts": {
    "lint": "eslint"
  }
}
```

This only checks style and misses type, build, and prerender regressions.

Correct:

```json
{
  "scripts": {
    "lint": "eslint",
    "typecheck": "tsc --noEmit --incremental false",
    "check": "npm run lint && npm run typecheck && npm run build",
    "smoke:routes": "node scripts/route-smoke.mjs"
  }
}
```

This gives every session one repeatable command for the minimum safe gate.

---

### Scenario: Stage 2 Space / Memory / Review Quality Gate

#### 1. Scope / Trigger

- Trigger: any change to Review completion, Memory search, Space list/detail, or `app/lib/memoryStore.ts` helpers that connect those routes.
- Goal: prove the Stage 2 local loop works after Review actions: Review -> session summary -> Space detail -> Memory search.

#### 2. Signatures

- `getCurrentReviewSessionActions(limit?: number): ReviewAction[]`
- `getReviewProgress(): { completed: number; total: number; remaining: number }`
- `getReviewSummary(actions: ReviewAction[]): ReviewSummary`
- `getItemsBySpace(spaceId: string): MemoryItem[]`
- `getSpaceStats(spaceId: string): SpaceStats`
- `searchMemories(query: string): SearchResult[]`

#### 3. Contracts

- Review completion summaries must be based on the current or most recent Review session, not arbitrary recent actions from earlier rounds.
- Space membership must include both explicit `space.itemIds` and items whose `recommendedSpaceId` points to the Space.
- Search must stay local and match active memories across title, saved reason, summary/raw content, tags, Space name, and source/type.
- Dynamic Space routes use App Router client `useParams()` for `/spaces/[id]`; do not access browser storage during SSR outside the shared store safeguards.
- Route smoke checks remain read-only. They assert stable page text and must not mutate `localStorage`.

#### 4. Validation & Error Matrix

- Review summary includes older actions -> read actions by `sessionId` with a safe fallback.
- Space count differs between list and detail -> calculate counts through `getSpaceStats()`.
- Item added in Review missing from Space detail -> ensure `reviewMemory(..., "space")` updates both memory `recommendedSpaceId` and `space.itemIds`.
- Search result appears without a reason -> return `SearchResult.matchReason` and display it as the primary cue.
- Dynamic route fails during build -> re-read Next dynamic route docs and avoid deprecated synchronous `params` props in Server Components.

#### 5. Good/Base/Bad Cases

- Good: after three Review decisions, the completion page shows only this session's actions and links added items to their Spaces.
- Base: `/memory`, `/spaces`, `/spaces/product-research`, and `/review` load without replacement-character text or template leakage.
- Bad: completion summary counts the last three actions globally, because a second Review round can mix unrelated decisions into the current result.

#### 6. Tests Required

- Automated: run `npm run check`.
- Read-only route smoke: run `npm run smoke:routes` against `http://localhost:3000` or `MEMORYBOX_BASE_URL`.
- Browser text smoke: inspect `/memory`, `/spaces`, `/spaces/product-research`, and `/review` for Chinese rendering, template leakage, and Stage 2 surface text.
- Manual interaction smoke when changing Review actions: click `加入 Space`, `3 天后再看`, and `移出记忆流`; then verify the completion summary and target Space detail.

#### 7. Wrong vs Correct

Wrong:

```ts
const summary = getReviewSummary(getRecentReviewActions(3));
```

This can mix actions from different Review rounds.

Correct:

```ts
const summary = getReviewSummary(getCurrentReviewSessionActions(3));
```

This keeps the completion view tied to the active or most recently completed session.

---

### Scenario: Stage 3 Memory Detail / Item Actions Quality Gate

#### 1. Scope / Trigger

- Trigger: any change to `/memory/[id]`, single-memory actions, review scheduling, Space assignment, action history, or store helpers that update one `MemoryItem`.
- Goal: prove the Stage 3 local loop works from detail page actions: Memory detail -> Space or schedule decision -> localStorage update -> Today / Memory / Space / Review reflect the change.

#### 2. Signatures

- `getMemoryItemById(itemId: string): MemoryItem | null`
- `setMemorySpace(itemId: string, spaceId: string): void`
- `rescheduleMemory(itemId: string, option: "today" | "3d" | "7d" | "30d" | "off"): void`
- `removeMemoryFromFlow(itemId: string): void`
- `restoreMemoryToFlow(itemId: string): void`
- `archiveMemory(itemId: string): void`
- `getMemoryActionLogs(itemId: string): MemoryActionLog[]`

#### 3. Contracts

- `MemoryItem.active = false` means removed from active Review / Memory wall flow while still retrievable by detail route and Space context.
- `MemoryItem.status = "archived"` means archived; archived items must also be `active = false`.
- `getMemories()`, Review queues, Memory search snapshots, and active Space stats must filter with the same active-flow rule: `status === "active" && active`.
- `setMemorySpace()` must update `memory.recommendedSpaceId`, maintain target `space.itemIds`, remove stale membership from the previous explicit Space, and record a `space_changed` action log.
- `rescheduleMemory(..., "off")` must set `active = false`; date-based schedule options must set `active = true` and update `nextReviewAt`.
- Detail page actions must be localStorage-only: no backend, no real AI, no plugin/mobile/EXE behavior.

#### 4. Validation & Error Matrix

- Detail route item missing or deleted -> render an empty state with a link back to `/memory`.
- Space id missing -> no state mutation; keep current item unchanged.
- Schedule option `off` still appears in Review queue -> fix active-flow filtering in `getDueReviewItems()`.
- Removed-from-flow item still appears on Memory wall or Today recent memories -> use `getMemories()` instead of route-local `status === "active"` filtering.
- Space count differs after manual move -> calculate via `getSpaceStats()` and keep `space.itemIds` plus `recommendedSpaceId` consistent.
- Dynamic detail route fails during build -> use Client Component `useParams()` or async `params` per Next 16 dynamic route docs.

#### 5. Good/Base/Bad Cases

- Good: opening `/memory/m-agent-trends`, changing Space, rescheduling to `3d`, removing from active flow, restoring, and archiving each updates visible detail state and appends an action log.
- Base: `/memory/m-agent-trends` loads with `操作历史`, `重新安排复习`, and `加入 / 更换 Space` text and no replacement-character text.
- Bad: `removeMemoryFromFlow()` calls `archiveMemory()`, because that collapses two distinct product states into one and breaks Stage 3 detail recovery.

#### 6. Tests Required

- Automated: run `npm run check`.
- Read-only route smoke: run `npm run smoke:routes`; it must include `/memory/m-agent-trends` and Stage 3 surface text.
- Browser text smoke: inspect `/memory/m-agent-trends`, `/memory`, `/spaces/product-research`, and `/review` for Chinese rendering, template leakage, and Stage 3 actions.
- Manual interaction smoke when changing detail actions: click `加入 / 更换 Space`, choose a Space, click `重新安排复习`, choose `3 天后`, click `移出主动记忆流`, then restore. Verify local state survives refresh.

#### 7. Wrong vs Correct

Wrong:

```ts
export function removeMemoryFromFlow(itemId: string) {
  archiveMemory(itemId);
}
```

This makes a temporary active-flow decision indistinguishable from archive.

Correct:

```ts
export function removeMemoryFromFlow(itemId: string) {
  updateMemoryItem(itemId, { active: false });
  recordMemoryActionLog({
    itemId,
    action: "removed_from_flow",
    label: "移出主动记忆流",
  });
}
```

This keeps the item available for detail recovery while removing it from active Review / Memory surfaces.

---

### Common Mistake: Leaving npm on the Windows user cache path

**Symptom**: `npm run check`, `npm run dev`, or `npm run smoke:routes` fails before the script body runs with an `EPERM` error while creating `C:\Users\<name>\AppData\Local\npm-cache\_cacache\tmp`.

**Cause**: The project inherits the default npm cache location on Windows, which can collide with permission, antivirus, or path-lock issues.

**Fix**: Keep a repo-local `.npmrc` with `cache=.npm-cache` and ignore `/.npm-cache/` in `.gitignore`.

**Prevention**: Do not rely on a one-off shell override for the cache path when the problem affects repeated project scripts.

---

### Scenario: Stage 4.5 Personal Data Foundation Quality Gate

#### 1. Scope / Trigger

- Trigger: any change to Settings, import/export/reset behavior, `app/lib/store/*`, `app/lib/types/*`, or the shared app data schema.
- Goal: prove MemoryBox remains a Web/localStorage prototype while giving users a safe backup, restore, reset, and archive recovery path.

#### 2. Signatures

- `STORAGE_KEY = "memorybox_app_data"` in `app/lib/store/storageClient.ts`
- `LEGACY_STORAGE_KEY = "memorybox_state_v2"` remains read-only migration input.
- `schemaVersion: number` is required on the persisted app data object.
- `getAppData(): MemoryBoxState`
- `setAppData(data: Partial<MemoryBoxState>): MemoryBoxState`
- `exportAppData(): string`
- `importAppData(json: string): MemoryBoxState`
- `resetDemoData(): MemoryBoxState`
- `/settings`
- `/settings/archived`

#### 3. Contracts

- All direct browser storage access must live in `app/lib/store/storageClient.ts`; pages and domain stores must not call `window.localStorage` directly.
- Current persisted data is stored under `memorybox_app_data`; legacy `memorybox_state_v2` can be read during migration but should not be the primary write target.
- Imported data must be normalized before writing so missing `settings`, `schemaVersion`, `memoryTasks`, `memoryCards`, or `memoryActionLogs` cannot crash routes.
- Exported JSON must include all local product data: memories, spaces, review actions/sessions, tasks, cards, action logs, AI curator jobs, settings, schemaVersion, and exportedAt.
- Settings remains Apple Light and personal-data oriented, not an admin dashboard.

#### 4. Validation & Error Matrix

- Invalid JSON import -> show a user-facing error and keep current data intact.
- Missing optional arrays -> normalize to empty arrays or demo defaults.
- Missing `schemaVersion` -> upgrade to the current schema version.
- Reset demo data -> overwrite local data with deterministic demo seed and keep the app usable after refresh.
- Direct `localStorage` access outside `storageClient.ts` -> treat as a quality failure.

#### 5. Good/Base/Bad Cases

- Good: user opens Settings, exports JSON, imports a valid backup, resets demo data through a confirm dialog, and can view/restore archived memories.
- Base: `/settings` and `/settings/archived` prerender and pass route smoke checks.
- Bad: a page imports data by parsing localStorage itself, because schema migration and corrupted JSON fallback can drift from the shared store.

#### 6. Tests Required

- Automated: run `npm run check`.
- Route smoke: run `npm run smoke:routes`; it must include `/settings` and `/settings/archived`.
- Browser smoke: inspect `/settings`, click reset to confirm the dialog appears, cancel it, inspect `/settings/archived`, and verify no console errors.
- Boundary search: run `rg -n "localStorage|memorybox_state_v2|memorybox_app_data" app scripts .trellis/spec/frontend -S` and confirm product code only accesses storage through `storageClient.ts`.

#### 7. Wrong vs Correct

Wrong:

```ts
const data = JSON.parse(window.localStorage.getItem("memorybox_state_v2") ?? "{}");
```

This bypasses schema migration, SSR guards, corrupted JSON fallback, and the new app data key.

Correct:

```ts
import { importAppData, exportAppData } from "../lib/memoryStore";

const backup = exportAppData();
importAppData(backup);
```

This keeps import/export on the normalized shared app data contract.

---

## Code Review Checklist

- Does the change preserve the Stage 1 scope?
- Does it keep the Apple Light visual language on core routes?
- Does it use `memoryStore.ts` instead of route-local duplicated product state?
- Does Capture remain fast before save and richer after save?
- Does Review still answer: why saved, why now, what action next?
- Does Memory detail preserve the distinction between `active = false` and `status = "archived"`?
- Did `npm run check` pass?
- Were read-only route smoke checks and relevant manual interaction smoke checks performed?
