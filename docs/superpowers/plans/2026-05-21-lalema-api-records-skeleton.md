# Lalema API Records Skeleton Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a minimal backend records API skeleton to prepare for future sync.

**Architecture:** Implement an in-memory NestJS Records module with list/create/update/delete endpoints using shared `BowelRecord` types. This is not production persistence; PostgreSQL comes later.

**Tech Stack:** NestJS, TypeScript, Vitest/Supertest.

---

## Scope

Implement:

- `RecordsModule`.
- `GET /records`.
- `POST /records`.
- `PATCH /records/:id`.
- `DELETE /records/:id` soft delete.
- Controller integration tests.

Do not implement:

- PostgreSQL.
- Auth.
- Device sync conflict resolution.

