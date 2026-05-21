# Lalema SQLite Edit Delete Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Persist mobile manual records in SQLite and add record detail editing and deletion.

**Architecture:** Keep shared record domain logic in `packages/shared`. Add a mobile SQLite repository under `apps/mobile/src/data`, then refactor the Zustand store to hydrate from SQLite and persist create/update/delete operations. Add an Expo Router detail route for editing and deleting records.

**Tech Stack:** Expo React Native, expo-sqlite, Expo Router, Zustand, TypeScript, Vitest.

---

## Scope

This plan implements:

- Shared helper to update manual record fields.
- Shared helper to soft delete a record.
- SQLite repository for mobile records.
- Store hydration from SQLite.
- Create/update/delete persistence.
- History row navigation to record detail.
- Record detail screen with edit and delete actions.

This plan does not implement:

- Camera capture.
- AI recognition.
- Login or sync.
- Cloud backup.
- Admin UI.

## Files

- Modify: `packages/shared/src/records.ts`
- Modify: `packages/shared/src/records.test.ts`
- Modify: `apps/mobile/package.json`
- Create: `apps/mobile/src/data/recordsRepository.ts`
- Modify: `apps/mobile/src/store/recordsStore.ts`
- Modify: `apps/mobile/src/components/RecordSummary.tsx`
- Modify: `apps/mobile/app/history.tsx`
- Modify: `apps/mobile/app/index.tsx`
- Modify: `apps/mobile/app/trends.tsx`
- Modify: `apps/mobile/app/record.tsx`
- Create: `apps/mobile/app/records/[id].tsx`

## Task 1: Shared Update and Delete Helpers

**Files:**

- Modify: `packages/shared/src/records.ts`
- Modify: `packages/shared/src/records.test.ts`

- [ ] Add tests for updating and soft deleting records.
- [ ] Implement `UpdateManualRecordInput`, `updateManualRecord`, and `softDeleteRecord`.
- [ ] Run `npm --workspace packages/shared run test`.
- [ ] Run `npm --workspace packages/shared run typecheck`.
- [ ] Commit with `feat: add record update helpers`.

## Task 2: SQLite Repository

**Files:**

- Modify: `apps/mobile/package.json`
- Create: `apps/mobile/src/data/recordsRepository.ts`

- [ ] Add `expo-sqlite` dependency to mobile package.
- [ ] Install dependencies with local npm cache.
- [ ] Implement SQLite schema initialization.
- [ ] Implement record row serialization/deserialization.
- [ ] Implement `listRecords`, `upsertRecord`, and `softDeleteRecordById`.
- [ ] Run `npm --workspace apps/mobile run typecheck`.
- [ ] Commit with `feat: add mobile sqlite record repository`.

## Task 3: Persistent Record Store

**Files:**

- Modify: `apps/mobile/src/store/recordsStore.ts`
- Modify: `apps/mobile/app/_layout.tsx`

- [ ] Add store fields `isHydrated`, `hydrate`, `updateManualRecord`, and `deleteRecord`.
- [ ] Persist creates, updates, and deletes through SQLite repository.
- [ ] Hydrate records once from root layout on app start.
- [ ] Run `npm --workspace apps/mobile run typecheck`.
- [ ] Commit with `feat: persist mobile records`.

## Task 4: Edit and Delete UI

**Files:**

- Modify: `apps/mobile/src/components/RecordSummary.tsx`
- Modify: `apps/mobile/app/history.tsx`
- Create: `apps/mobile/app/records/[id].tsx`

- [ ] Make `RecordSummary` optionally pressable.
- [ ] Link each history record to `/records/[id]`.
- [ ] Add detail screen with Bristol type, color, habits, notes editing.
- [ ] Add soft delete button.
- [ ] Return to history after save or delete.
- [ ] Run `npm --workspace apps/mobile run typecheck`.
- [ ] Commit with `feat: add record edit delete screen`.

## Task 5: Persisted UI Integration

**Files:**

- Modify: `apps/mobile/app/index.tsx`
- Modify: `apps/mobile/app/trends.tsx`
- Modify: `apps/mobile/app/record.tsx`

- [ ] Filter non-deleted records consistently through store selector.
- [ ] Keep home and trends stable before hydration completes.
- [ ] Confirm manual record creation writes to SQLite and updates UI.
- [ ] Run `npm test`.
- [ ] Run `npm run typecheck`.
- [ ] Start Expo with `npx expo start --port 8082`.
- [ ] Commit fixes if verification exposes issues.

## Task 6: Push

- [ ] Run `git status --short`.
- [ ] Push with `git push`.

