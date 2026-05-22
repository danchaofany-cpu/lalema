# Sync Merge Report Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add explainable sync merge reporting and wire mobile pull sync to use it.

**Architecture:** Extend shared sync helper with `mergeBowelRecordsWithReport`, keep existing `mergeBowelRecords` as a compatibility wrapper, and return decision counts from mobile store merge.

**Tech Stack:** TypeScript, Vitest, Zustand.

---

### Task 1: Shared Merge Report

- [ ] Add failing tests for merge decisions.
- [ ] Implement `MergeDecision`, `MergeReport`, and `mergeBowelRecordsWithReport`.
- [ ] Keep `mergeBowelRecords` behavior unchanged.

### Task 2: Mobile Store Integration

- [ ] Use `mergeBowelRecordsWithReport` in `mergeRemoteRecords`.
- [ ] Return a summary object instead of only remote count.
- [ ] Update Profile pull status with added/updated/skipped counts.

### Task 3: Verify, Commit, Push

- [ ] Run focused shared test.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm test`.
- [ ] Commit and push.

