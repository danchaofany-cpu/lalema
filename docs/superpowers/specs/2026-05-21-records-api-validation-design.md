# Records API Validation Design

## Goal

Reject malformed bowel records before they enter the API records store.

## Scope

This phase validates the existing `BowelRecord` shape for `POST /records` and `PATCH /records/:id`. It does not add authentication, per-user authorization, database constraints, or schema migration.

## Approach

Add a runtime validator in `@lalema/shared` so the domain rule is not tied to NestJS. The API controller calls the validator and throws `BadRequestException` when the payload is invalid.

The validator checks:

- Required string fields are present and non-empty where needed
- Bristol type is an integer from 1 to 7
- Input type, stool tendency, photo retention, and habit tags are known enum values
- Confidence is a number between 0 and 1
- Nullable photo/deletion fields are either `string` or `null`
- Date fields are parseable ISO-style date strings
- `habits` is an array of known habit tags

## Error Handling

The shared validator returns `{ valid: true }` or `{ valid: false, errors: string[] }`. The API converts invalid results into HTTP 400 with a concise message and error list.

## Verification

Add API tests that first fail against current behavior:

- `POST /records` rejects invalid `bristolType`
- `PATCH /records/:id` rejects invalid payloads before writing

Then implement the validator and run:

- `npm --workspace services/api run test -- records.controller.test.ts`
- `npm run typecheck`
- `npm test`

