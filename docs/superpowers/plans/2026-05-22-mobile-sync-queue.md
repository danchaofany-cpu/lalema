# Mobile Sync Queue Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upload only records needing sync and mark failed attempts.

**Architecture:** Add shared record failure helper, expose sync candidate selector and failure mutation in mobile store, and update Profile upload flow.

**Tech Stack:** TypeScript, Vitest, Zustand, Expo SQLite.

---

### Task 1: Shared Failure Helper

- [ ] Add failing test for `markRecordSyncFailed`.
- [ ] Implement helper.

### Task 2: Mobile Store And Profile

- [ ] Add `syncCandidateRecords`.
- [ ] Add `markRecordsSyncFailed`.
- [ ] Upload only sync candidates.
- [ ] Mark candidates failed if upload throws.

### Task 3: Verify, Commit, Push

- [ ] Run shared focused test.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm test`.
- [ ] Commit and push.

