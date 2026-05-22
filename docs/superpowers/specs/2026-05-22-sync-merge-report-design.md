# Sync Merge Report Design

## Goal

Make record sync merges explainable by returning a decision report for each local/remote record comparison.

## Scope

This phase adds deterministic merge reporting in shared code and uses it in mobile pull sync. It does not add user-facing conflict resolution UI yet.

## Decisions

`mergeBowelRecordsWithReport` returns:

- `mergedRecords`: records after merge, sorted by `recordedAt` descending
- `decisions`: per-record merge decisions

Decision actions:

- `kept_local`: local-only record or local copy is newer
- `added_remote`: remote-only record added locally
- `used_remote`: remote copy replaced local copy because it is newer or equal timestamp

Equal `updatedAt` still uses remote, matching the current behavior.

## Verification

Shared unit tests cover all decision types and ensure existing `mergeBowelRecords` remains backward compatible.

