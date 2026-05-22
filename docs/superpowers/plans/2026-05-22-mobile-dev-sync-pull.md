# Mobile Dev Sync Pull Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add manual mobile pull sync from the development API into local SQLite.

**Architecture:** Put deterministic merge logic in shared, expose `fetchRecords` in mobile API client, add `mergeRemoteRecords` to the Zustand store, and wire Profile UI.

**Tech Stack:** TypeScript, Vitest, Expo React Native, Zustand, existing SQLite repository.

---

### Task 1: Shared Merge Helper

**Files:**
- Create: `packages/shared/src/recordsSync.test.ts`
- Create: `packages/shared/src/recordsSync.ts`
- Modify: `packages/shared/src/index.ts`

- [ ] Write tests for merging unique records, choosing newer `updatedAt`, choosing remote on equal timestamps, and sorting by `recordedAt` descending.
- [ ] Run `npm --workspace packages/shared run test -- recordsSync.test.ts` and confirm it fails before implementation.
- [ ] Implement `mergeBowelRecords(localRecords, remoteRecords)`.
- [ ] Export it from shared.

### Task 2: Mobile API And Store

**Files:**
- Modify: `apps/mobile/src/api/recordsClient.ts`
- Modify: `apps/mobile/src/store/recordsStore.ts`

- [ ] Add `fetchRecords(apiBaseUrl?)`.
- [ ] Add store method `mergeRemoteRecords(records)` that updates state and persists each merged record with `upsertRecord`.

### Task 3: Profile UI

**Files:**
- Modify: `apps/mobile/app/profile.tsx`

- [ ] Add pull button.
- [ ] Show pull status separately from upload status.
- [ ] Keep copy explicit that this is development sync.

### Task 4: Verify, Commit, Push

- [ ] Run `npm --workspace packages/shared run test -- recordsSync.test.ts`.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm test`.
- [ ] Commit with `feat: add mobile dev pull sync`.
- [ ] Push to `main`.

