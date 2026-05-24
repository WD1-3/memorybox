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

## Code Review Checklist

- Does the change preserve the Stage 1 scope?
- Does it keep the Apple Light visual language on core routes?
- Does it use `memoryStore.ts` instead of route-local duplicated product state?
- Does Capture remain fast before save and richer after save?
- Does Review still answer: why saved, why now, what action next?
- Did `npm run check` pass?
- Were read-only route smoke checks and relevant manual interaction smoke checks performed?
