# Lalema API Health Status Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a health endpoint and a mobile Profile action to check whether the configured local API is reachable.

**Architecture:** Add `GET /health` to the NestJS API. Add a mobile `getApiHealth` client and expose a Profile button that reports online/offline/config missing state.

**Tech Stack:** NestJS, Expo React Native.

---

## Scope

Implement:

- API `GET /health`.
- API integration test.
- Mobile health client.
- Profile API status check button.

