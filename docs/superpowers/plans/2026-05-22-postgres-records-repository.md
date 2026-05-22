# PostgreSQL Records Repository Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add PostgreSQL repository support selected by `DATABASE_URL`.

**Architecture:** Make repository methods async, add `PostgresRecordsRepository`, add `createRecordsRepositoryFromEnv`, and keep JSON fallback.

**Tech Stack:** NestJS, TypeScript, `pg`, Vitest.

---

### Task 1: Tests

- [ ] Add repository tests for env selection.
- [ ] Add mocked Postgres load/save test.
- [ ] Confirm tests fail before implementation.

### Task 2: Implementation

- [ ] Install `pg` and `@types/pg`.
- [ ] Convert repository interface to async.
- [ ] Add PostgreSQL implementation.
- [ ] Convert service/controller to async.

### Task 3: Verification

- [ ] Run focused repository/service/controller tests.
- [ ] Run full typecheck.
- [ ] Run full tests.
- [ ] Commit and push.

