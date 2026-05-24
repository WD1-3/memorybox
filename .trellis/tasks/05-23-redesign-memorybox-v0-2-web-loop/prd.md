# Redesign MemoryBox V0.2 Web Loop

## Goal

Redesign the current Next.js prototype into a focused Web-first MemoryBox experience
that helps users save something quickly, get brought back at the right moment, make
a clear decision during review, and turn important memories into AI-curated theme
spaces.

## Requirements

- Web is the only implementation target for this task.
- The primary product loop is `Capture -> Today -> Review -> Space -> Memory`.
- `Review` is the core value moment and should feel immersive compared with the
  rest of the product.
- Every review card must end in an explicit decision:
  - add to recommended space
  - review later
  - remove from active memory flow
- `Space` should behave like an AI-suggested theme container, not a manual folder
  system.
- `Today` should explain why the user came back today and guide them into review,
  not act like a dashboard.
- `Capture` should stay light before save, and become richer after save via AI-like
  feedback and quick next actions.
- `Memory` should behave like a visual memory wall plus retrieval surface, with
  search as the main interaction and type filtering downgraded.
- The local data layer should better reflect the planned domain model:
  - memory items
  - smart spaces
  - review sessions
  - review actions
  - AI curator jobs / suggestions
- Existing prototype routes should remain usable without introducing a real backend
  or real AI integration yet.

## Acceptance Criteria

- [ ] `npm run lint` passes.
- [ ] Core copy no longer renders as garbled text in the updated flow.
- [ ] `Review` is presented as an immersive single-card flow with progress and
      clear actions.
- [ ] `Review` can add a memory into a recommended space with a single primary
      action.
- [ ] `Review later` re-schedules a memory instead of acting like a simple skip.
- [ ] `Today` emphasizes the current review queue and the reason to return.
- [ ] `Capture` supports lightweight save plus optional reason and shows immediate
      AI-style feedback after save.
- [ ] `Spaces` primarily present AI-curated themes and their insights.
- [ ] `Memory` emphasizes search, browsing, and context over management-style
      filtering.
- [ ] Updated local store functions support the new experience semantics without
      breaking the current routes.

## Definition of Done

- Core pages are updated: `Today`, `Review`, `Capture`, `Spaces`, `Memory`.
- Shared UI structure supports both standard workspace pages and immersive review.
- Local data model and helper APIs reflect the V0.2 web loop.
- Lint passes after the changes.

## Technical Approach

- Keep the existing App Router structure and avoid a large route reorganization in
  this task.
- Update the current client-side local storage store instead of introducing a real
  backend.
- Replace effect-driven initialization patterns with lazy state initialization or
  direct state derivation that fits React 19 / Next 16 lint expectations.
- Introduce stronger demo semantics in the store for:
  - why a memory matters
  - why it is being shown now
  - which space is recommended
  - when to review again
- Rebuild the visual language toward a warmer, quieter, more editorial interface.

## Decision (ADR-lite)

**Context**: The prototype already includes multiple pages, but the product value is
not yet centered on the "remember again" experience.

**Decision**: Make Web the implementation focus for V0.2 and center the product
around an immersive review flow. Treat capture, today, memory, and spaces as
supporting surfaces around that flow.

**Consequences**:

- This task intentionally delays browser extension, mobile app, Windows EXE,
  backend, and real AI implementation.
- Some existing "management" interactions will be deprioritized or visually softened.
- The local data model becomes more intentional even before backend adoption.

## Out of Scope

- Browser extension real implementation
- Mobile real implementation
- Windows EXE real implementation
- Real backend / database
- Real AI processing or model integration
- Push notifications or background job infrastructure

## Technical Notes

- Existing prototype files inspected:
  - `app/page.tsx`
  - `app/review/page.tsx`
  - `app/capture/page.tsx`
  - `app/memory/page.tsx`
  - `app/spaces/page.tsx`
  - `app/lib/memoryStore.ts`
  - `app/components/AppShell.tsx`
- Relevant local Next.js docs reviewed:
  - `node_modules/next/dist/docs/index.md`
  - `node_modules/next/dist/docs/01-app/01-getting-started/02-project-structure.md`
- Current constraints:
  - Next.js 16.2.6
  - React 19.2.4
  - App Router
  - Tailwind CSS v4
