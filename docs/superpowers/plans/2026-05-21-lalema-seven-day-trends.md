# Lalema Seven Day Trends Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the Trends tab from simple counts to structured seven-day analytics.

**Architecture:** Add pure shared aggregation helpers that accept `BowelRecord[]` and a reference date, then render their output in the mobile Trends screen. Keep all wording observational and non-diagnostic.

**Tech Stack:** TypeScript shared domain helpers, Vitest, Expo React Native.

---

## Scope

Implement:

- Seven-day visible record filtering.
- Frequency count.
- Bristol distribution.
- Tendency distribution.
- Record time-of-day distribution.
- Observational summary sentence.

Do not implement:

- 30-day trends.
- Charts library.
- Medical risk scoring.

