# Lalema Profile Privacy Settings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand the Profile tab with privacy boundaries, mock API setup guidance, and local data controls.

**Architecture:** Keep settings local-only for now. Add clear explanatory sections and a local clear-records action wired through the existing Zustand/SQLite layer.

**Tech Stack:** Expo React Native, Zustand, SQLite.

---

## Scope

Implement:

- Profile sections for local mode, mock API config, photo privacy, health disclaimer.
- Local clear all records action.
- SQLite soft-delete all records helper.

Do not implement:

- Account login.
- Cloud deletion requests.
- Export.

