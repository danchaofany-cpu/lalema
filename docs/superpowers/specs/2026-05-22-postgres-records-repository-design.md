# PostgreSQL Records Repository Design

## Goal

Add a PostgreSQL-backed records repository while preserving the local JSON fallback.

## Scope

This phase adds the adapter and environment-based selection. It does not require a live cloud database to run local tests.

## Behavior

- If `DATABASE_URL` is set, API uses `PostgresRecordsRepository`.
- If `DATABASE_URL` is absent, API uses `JsonRecordsRepository`.
- `RecordsService` uses async repository methods.
- API controller methods return promises.
- PostgreSQL table stores indexable core columns and full validated record JSON:
  - `id`
  - `user_id`
  - `device_id`
  - `recorded_at`
  - `updated_at`
  - `deleted_at`
  - `data`

## Verification

Use mocked PostgreSQL client tests for SQL behavior, plus existing API tests to ensure JSON fallback still works.

