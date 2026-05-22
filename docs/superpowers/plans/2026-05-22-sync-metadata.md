# Sync Metadata Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `deviceId`, `syncStatus`, and `lastSyncedAt` to records and mark mobile records synced after manual upload.

**Architecture:** Extend shared record types/helpers, validate sync metadata in shared validation, migrate mobile SQLite schema, and update the mobile store/Profile upload flow.

**Tech Stack:** TypeScript, Vitest, Expo SQLite, Zustand, NestJS API validation.

---

### Task 1: Shared Domain Tests

- [ ] Add failing tests for default pending sync metadata.
- [ ] Add failing tests for edit/delete returning records to pending.
- [ ] Add failing tests for `markRecordSynced`.
- [ ] Add failing validation tests for invalid `syncStatus` and invalid `lastSyncedAt`.

### Task 2: Shared Implementation

- [ ] Add `SyncStatus` type and record fields.
- [ ] Add `DEFAULT_DEVICE_ID`.
- [ ] Update create/update/delete helpers.
- [ ] Add `markRecordSynced`.
- [ ] Update validation.

### Task 3: Mobile Persistence And Upload Flow

- [ ] Add SQLite columns and row mapping.
- [ ] Add store method `markRecordsSynced`.
- [ ] Upload synced copies from Profile and update local state after API success.

### Task 4: Verify, Commit, Push

- [ ] Run focused shared tests.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm test`.
- [ ] Commit and push.

