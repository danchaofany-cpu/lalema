# Records API Validation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add runtime validation so `/records` rejects malformed `BowelRecord` payloads with HTTP 400.

**Architecture:** Put domain validation in `packages/shared/src/recordsValidation.ts`, export it from shared, and call it from `RecordsController` before `RecordsService.upsert`.

**Tech Stack:** TypeScript, Vitest, NestJS `BadRequestException`, existing shared domain types.

---

### Task 1: Add Failing API Tests

**Files:**
- Modify: `services/api/src/records/records.controller.test.ts`

- [ ] Add a test that sends a record with `bristolType: 9` to `POST /records` and expects HTTP 400.
- [ ] Add a test that sends a record with an invalid `tendency` to `PATCH /records/:id` and expects HTTP 400.
- [ ] Run `npm --workspace services/api run test -- records.controller.test.ts` and confirm the tests fail because the API currently accepts invalid payloads.

### Task 2: Implement Shared Validator

**Files:**
- Create: `packages/shared/src/recordsValidation.ts`
- Create: `packages/shared/src/recordsValidation.test.ts`
- Modify: `packages/shared/src/index.ts`

- [ ] Add tests for valid records, invalid Bristol type, invalid enum fields, invalid confidence, invalid dates, and invalid habit tags.
- [ ] Implement `validateBowelRecord(value: unknown): ValidationResult`.
- [ ] Export the validator from `packages/shared/src/index.ts`.
- [ ] Run `npm --workspace packages/shared run test -- recordsValidation.test.ts`.

### Task 3: Wire API Validation

**Files:**
- Modify: `services/api/src/records/records.controller.ts`

- [ ] Import `BadRequestException` and `validateBowelRecord`.
- [ ] Add a private `parseRecord(value: unknown): BowelRecord` helper that throws `BadRequestException` with `{ message: "Invalid record payload", errors }`.
- [ ] Use `parseRecord` in `create` and `update`.
- [ ] Run `npm --workspace services/api run test -- records.controller.test.ts`.

### Task 4: Verify, Commit, Push

**Files:**
- All files above plus this plan/spec

- [ ] Run `npm run typecheck`.
- [ ] Run `npm test`.
- [ ] Commit with `feat: validate records api payloads`.
- [ ] Push to `main`.

