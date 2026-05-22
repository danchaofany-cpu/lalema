# Vision Provider Selection Design

## Goal

Make AI vision provider selection explicit and environment-driven before adding real model providers.

## Scope

This phase keeps only the mock provider. It adds a factory boundary and fails fast on unsupported provider IDs.

## Behavior

- No `VISION_PROVIDER`: use mock provider
- `VISION_PROVIDER=mock`: use mock provider
- Any other value: throw an explicit unsupported provider error

## Verification

Unit tests cover provider selection and unsupported value handling. Existing controller tests keep passing.

