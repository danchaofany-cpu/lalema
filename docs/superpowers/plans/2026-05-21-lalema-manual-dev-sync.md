# Lalema Manual Dev Sync Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a clearly labeled development-only action to upload local visible records to the in-memory API skeleton.

**Architecture:** Add a mobile records API client and a Profile button. This remains manual and development-only until auth/privacy sync flows are implemented.

**Tech Stack:** Expo React Native, NestJS API.

---

## Scope

Implement:

- `uploadRecord` client.
- Profile button to upload visible local records.
- Status text showing uploaded count or error.

Do not implement:

- Automatic sync.
- Login.
- Cloud persistence.

