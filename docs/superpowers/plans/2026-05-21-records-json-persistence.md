# Records JSON Persistence Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Persist API records to `runtime/records.json` so local data survives API restarts.

**Architecture:** Extend `RecordsService` to load a JSON file at construction and flush the map to disk after writes. Keep persistence behind the service API so controllers do not change.

**Tech Stack:** Node `fs`, Node `path`, Vitest, existing shared validation.

---

### Task 1: Add Failing Service Tests

**Files:**
- Create: `services/api/src/records/records.service.test.ts`

- [ ] Test that a record upserted by one `RecordsService` instance is visible from a second instance using the same temp file.
- [ ] Test that a soft-deleted record remains deleted after constructing a second service instance with the same temp file.
- [ ] Run `npm --workspace services/api run test -- records.service.test.ts` and confirm failures against the current memory-only service.

### Task 2: Implement JSON Persistence

**Files:**
- Modify: `services/api/src/records/records.service.ts`

- [ ] Add constructor parameter `storagePath = process.env.LALEMA_RECORDS_FILE ?? join(process.cwd(), "runtime", "records.json")`.
- [ ] Load existing JSON if present.
- [ ] Flush records to disk after `upsert` and `softDelete`.
- [ ] Create the parent directory before writing.
- [ ] Ignore malformed JSON and start empty.

### Task 3: Verify, Commit, Push

**Files:**
- All files above plus this plan/spec

- [ ] Run `npm --workspace services/api run test -- records.service.test.ts`.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm test`.
- [ ] Commit with `feat: persist records to local json`.
- [ ] Push to `main`.

