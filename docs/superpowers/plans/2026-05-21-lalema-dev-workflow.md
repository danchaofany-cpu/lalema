# Lalema Dev Workflow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make local development predictable with clear scripts and environment instructions.

**Architecture:** Keep separate API and mobile commands, add a documented API base URL workflow, and avoid adding process managers until needed.

**Tech Stack:** npm workspaces, Expo, NestJS.

---

## Scope

Implement:

- Root scripts for API start and mobile start.
- README commands for API, mobile, and `EXPO_PUBLIC_API_BASE_URL`.
- Device-specific notes for iOS simulator, Android emulator, and physical devices.

