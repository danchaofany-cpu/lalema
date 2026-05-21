# Lalema Photo Privacy Entry Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a photo-based record entry path with explicit privacy authorization and photo retention choice, without AI recognition or backend upload.

**Architecture:** Use `expo-image-picker` for camera and library selection. Extend shared record creation so a photo record can be saved locally with `inputType: "photo"` and `photoLocalUri`, while still requiring user-confirmed Bristol/color/manual fields until AI is added.

**Tech Stack:** Expo React Native, expo-image-picker, Expo Router, Zustand, SQLite repository, shared TypeScript domain helpers.

---

## Scope

Implement:

- `expo-image-picker` dependency.
- iOS/Android photo permission messages.
- Shared `createPhotoRecord` helper and tests.
- Record screen mode switch: manual / photo.
- Privacy authorization panel before camera or library access.
- Camera and library buttons.
- Selected local photo preview.
- Photo retention segmented choice: identify only / delete after analysis / keep for history.
- Local save to SQLite as a photo record.

Do not implement:

- Upload to backend.
- AI model call.
- EXIF stripping.
- Image compression.
- Remote deletion.

## Files

- Modify: `apps/mobile/package.json`
- Modify: `apps/mobile/app.json`
- Modify: `packages/shared/src/records.ts`
- Modify: `packages/shared/src/records.test.ts`
- Modify: `apps/mobile/app/record.tsx`
- Modify: `apps/mobile/app/records/[id].tsx`
- Modify: `apps/mobile/src/store/recordsStore.ts`

## Tasks

- [ ] Add `expo-image-picker` compatible with Expo SDK 51.
- [ ] Add camera and media library permission descriptions to `app.json`.
- [ ] Add shared `CreatePhotoRecordInput` and `createPhotoRecord`.
- [ ] Test photo record defaults.
- [ ] Extend store with `addPhotoRecord`.
- [ ] Add manual/photo segmented mode to record screen.
- [ ] Add privacy consent checkbox before image picking.
- [ ] Add camera and album image picker actions.
- [ ] Add image preview and retention selection.
- [ ] Save selected photo as local photo record.
- [ ] Keep edit screen stable for both manual and photo records.
- [ ] Run tests, typecheck, Expo startup.
- [ ] Commit and push.

