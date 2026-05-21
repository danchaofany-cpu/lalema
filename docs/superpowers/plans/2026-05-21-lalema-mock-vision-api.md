# Lalema Mock Vision API Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the first AI recognition backend skeleton using a mock VisionProvider and shared structured result types.

**Architecture:** Define vision request/result contracts in `@lalema/shared`. Scaffold a minimal NestJS API in `services/api` with `POST /vision/analyze`, backed by a deterministic mock provider. Add a mobile client module and a mock analysis action on the photo record screen without requiring real model credentials.

**Tech Stack:** TypeScript, NestJS, Vitest, Expo React Native, shared npm workspace package.

---

## Scope

Implement:

- Shared vision request/result types.
- Shared mock-safe non-diagnostic explanation shape.
- NestJS API scaffold.
- `POST /vision/analyze` mock endpoint.
- API provider unit tests.
- Mobile `visionClient`.
- Photo record screen action to request mock analysis before saving.

Do not implement:

- Real model provider.
- Image upload.
- Object storage.
- Authentication.
- Cloud sync.

Follow-up before deployment:

- Add a production build path for `@lalema/shared` instead of relying on `tsx` to consume workspace TypeScript.
- Replace the JSON mock request with real image upload, object storage, and explicit upload consent.
