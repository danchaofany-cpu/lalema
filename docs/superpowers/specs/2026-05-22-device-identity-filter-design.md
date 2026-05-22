# Device Identity And Record Filtering Design

## Goal

Persist an anonymous device identity on mobile and let the API list records by `userId` and `deviceId`.

## Scope

This is the pre-auth identity layer. It does not add login, token verification, server-side users, or permissions.

## Behavior

- Mobile stores one anonymous `deviceId` in SQLite app settings.
- New records use the stored `deviceId`.
- API `GET /records` still returns all records by default for development.
- API `GET /records?userId=guest&deviceId=device_x` returns only matching records.

## Verification

Use API tests for query filtering and TypeScript checks for mobile integration.

