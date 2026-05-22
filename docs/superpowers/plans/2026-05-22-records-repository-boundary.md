# Records Repository Boundary Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extract JSON persistence from `RecordsService` behind a repository boundary.

**Architecture:** Create `records.repository.ts` with an interface and JSON implementation. Inject the repository into service through constructor defaulting.

**Tech Stack:** TypeScript, Node fs/path, NestJS service tests.

---

### Task 1: Repository Extraction

- [ ] Create repository file.
- [ ] Move JSON load/save code into `JsonRecordsRepository`.
- [ ] Update `RecordsService` to use repository.

### Task 2: Verification

- [ ] Run service tests.
- [ ] Run full typecheck.
- [ ] Run full tests.
- [ ] Commit and push.

