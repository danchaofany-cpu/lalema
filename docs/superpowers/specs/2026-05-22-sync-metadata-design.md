# Sync Metadata Design

## Goal

Add explicit sync metadata to each bowel record so the app can distinguish local-only changes from records already accepted by the development API.

## Scope

This phase adds the data model and manual upload state update. It does not add accounts, auth, background jobs, retry queues, or conflict UI.

## Record Fields

Each `BowelRecord` includes:

- `deviceId`: local device identity placeholder
- `syncStatus`: `pending`, `synced`, or `failed`
- `lastSyncedAt`: ISO date string or `null`

New local records start as `pending`. Editing or deleting a record marks it `pending` again. After manual upload succeeds, the mobile app marks the local record as `synced` and sets `lastSyncedAt`.

## Persistence

Mobile SQLite stores the new fields with migrations for existing local databases. The API JSON store validates these fields for newly accepted records.

## Verification

Use shared tests for domain behavior and validator behavior, then run full typecheck and tests.

