# Vision Provider Selection Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add environment-driven vision provider selection while retaining mock behavior.

**Architecture:** Create `visionProviderFactory.ts`, inject provider through a Nest token, and keep controller/service code provider-agnostic.

**Tech Stack:** NestJS providers, TypeScript, Vitest.

---

### Task 1: Factory Tests

- [ ] Add tests for default mock, explicit mock, and unsupported provider.
- [ ] Confirm tests fail before implementation.

### Task 2: Implementation

- [ ] Add `VISION_PROVIDER_TOKEN`.
- [ ] Add provider factory.
- [ ] Update module/service injection.
- [ ] Update `.env.example` and README.

### Task 3: Verify

- [ ] Run focused vision tests.
- [ ] Run full typecheck.
- [ ] Run full tests.
- [ ] Commit and push.

