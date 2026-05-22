# Records Repository Boundary Design

## Goal

Separate records business logic from JSON-file persistence so the API can later switch to PostgreSQL without rewriting controllers.

## Scope

This phase keeps the current local JSON behavior. It does not add PostgreSQL yet.

## Approach

Introduce:

- `RecordsRepository` interface
- `JsonRecordsRepository` implementation

`RecordsService` depends on the repository interface and handles filtering, upsert, and soft delete.

## Verification

Existing service and controller tests must keep passing, proving behavior did not change.

