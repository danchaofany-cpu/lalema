# Device Identity And Record Filtering Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add anonymous mobile device identity persistence and API record filtering by user/device.

**Architecture:** Store device identity in mobile SQLite app settings, use it when creating records, and add optional query filtering in the records API.

**Tech Stack:** Expo SQLite, Zustand, NestJS, Vitest.

---

### Task 1: API Filtering

- [ ] Add failing controller test for `GET /records?userId=guest&deviceId=device_a`.
- [ ] Add `RecordsListQuery` in controller.
- [ ] Add `list(filters)` in service.

### Task 2: Mobile Device Identity

- [ ] Create `apps/mobile/src/data/deviceIdentityRepository.ts`.
- [ ] Generate `device_<timestamp>_<random>` when missing.
- [ ] Store and reload from SQLite `app_settings`.
- [ ] Add `deviceId` to records store state and hydrate.
- [ ] Pass `deviceId` into manual/photo record creation.
- [ ] Show device ID in Profile.

### Task 3: Verify, Commit, Push

- [ ] Run focused API test.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm test`.
- [ ] Commit and push.

