# Mobile Sync Queue Design

## Goal

Avoid re-uploading every visible record on each manual sync. Upload only records that need sync and mark failed records explicitly.

## Scope

Manual sync only. No background retry scheduler, exponential backoff, or conflict UI.

## Behavior

- `pending` and `failed` visible records are upload candidates.
- `synced` records are skipped.
- Upload success marks uploaded records `synced`.
- Upload failure marks attempted records `failed`.

## Verification

Shared unit test covers `markRecordSyncFailed`. Full typecheck and tests verify integration.

