# Lalema Upload Consent Storage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace mock URI-only analysis with an explicit upload-consent path and backend multipart image intake stored in local temporary storage.

**Architecture:** Add a backend upload endpoint that accepts `multipart/form-data`, stores the image under ignored local runtime storage, returns a `photoRemoteKey`, and then runs the existing mock analysis. Mobile will only call this path after the user explicitly accepts upload consent.

**Tech Stack:** NestJS, Multer, local filesystem storage, Expo FormData upload.

---

## Scope

Implement:

- Backend `POST /vision/analyze-upload` multipart endpoint.
- Local ignored runtime upload directory.
- Returned `photoRemoteKey`.
- Mobile upload consent checkbox separate from local privacy checkbox.
- Mobile FormData upload client.

Do not implement:

- S3/COS/OSS.
- Real model provider.
- Authentication.
- Remote deletion jobs.

