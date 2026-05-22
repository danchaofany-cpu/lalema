# Mobile Dev Sync Pull Design

## Goal

Let the mobile app pull records from the development API and merge them into local SQLite, completing the first manual sync loop.

## Scope

This phase is still manual development sync. It does not add accounts, auth tokens, background sync, conflict UI, or cloud delete guarantees.

## Approach

Add a shared merge helper for `BowelRecord[]`:

- Records are keyed by `id`
- If local and remote contain the same `id`, keep the one with the newer `updatedAt`
- If timestamps are equal, keep the remote copy
- Return records sorted by `recordedAt` descending

Add `fetchRecords` to the mobile records API client. Add `mergeRemoteRecords` to the mobile records store. The Profile screen gets a second development action: pull records from API and merge into local SQLite.

## Verification

Use shared unit tests for merge behavior, then run full typecheck and test suite.

