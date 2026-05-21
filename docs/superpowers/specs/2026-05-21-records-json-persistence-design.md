# Records JSON Persistence Design

## Goal

Persist API records across local API restarts without introducing database setup yet.

## Scope

This phase stores records in a local JSON file. It is suitable for development and early MVP testing, not final multi-user production storage.

## Approach

`RecordsService` keeps its current in-memory map for fast access, and mirrors every write to a JSON file. On startup, it reads existing records from the file. The default path is `runtime/records.json`, with `LALEMA_RECORDS_FILE` available for overrides.

## Behavior

- `upsert` writes the full sorted collection to disk after updating memory
- `softDelete` writes the full collection to disk after marking a record deleted
- Missing storage file starts with an empty collection
- Invalid or unreadable JSON starts empty instead of crashing the API
- Tests instantiate `RecordsService` with a temporary file path

## Verification

Add service tests for cross-instance restore and soft-delete persistence, then run full typecheck and tests.

