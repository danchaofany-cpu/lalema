# Admin Dev Console Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Vite React admin development console that can check API health and inspect records uploaded from the mobile app.

**Architecture:** Create a standalone `apps/admin` workspace package. Keep API access in a small client module, render a compact operational UI in React, and expose root npm scripts for preview/build/typecheck.

**Tech Stack:** Vite, React, TypeScript, existing npm workspaces, existing NestJS API.

---

### Task 1: Scaffold Admin Workspace

**Files:**
- Create: `apps/admin/package.json`
- Create: `apps/admin/index.html`
- Create: `apps/admin/tsconfig.json`
- Create: `apps/admin/src/main.tsx`
- Create: `apps/admin/src/vite-env.d.ts`
- Modify: `package.json`

- [ ] **Step 1: Add admin package scripts and dependencies**

Create `apps/admin/package.json`:

```json
{
  "name": "@lalema/admin",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --host 127.0.0.1 --port 5173",
    "build": "vite build",
    "preview": "vite preview --host 127.0.0.1 --port 5173",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@lalema/shared": "0.1.0",
    "@vitejs/plugin-react": "^4.3.4",
    "vite": "^5.4.11",
    "typescript": "^5.6.3",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1"
  }
}
```

- [ ] **Step 2: Add HTML entry**

Create `apps/admin/index.html`:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>拉了吗 Admin</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 3: Add TypeScript config**

Create `apps/admin/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "jsx": "react-jsx",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "allowImportingTsExtensions": true,
    "noEmit": true,
    "types": ["vite/client"]
  },
  "include": ["src"]
}
```

- [ ] **Step 4: Add root admin script**

Modify root `package.json` scripts:

```json
"admin": "npm --workspace apps/admin run dev",
"admin:build": "npm --workspace apps/admin run build"
```

### Task 2: Build API Client

**Files:**
- Create: `apps/admin/src/api.ts`

- [ ] **Step 1: Implement typed API helpers**

Create `apps/admin/src/api.ts`:

```ts
import type { BowelRecord } from "@lalema/shared";

export type HealthResponse = {
  status: "ok";
  service: "lalema-api";
};

export async function fetchHealth(apiBaseUrl: string): Promise<HealthResponse> {
  return requestJson<HealthResponse>(apiBaseUrl, "/health");
}

export async function fetchRecords(apiBaseUrl: string): Promise<BowelRecord[]> {
  const records = await requestJson<BowelRecord[]>(apiBaseUrl, "/records");
  if (!Array.isArray(records)) {
    throw new Error("Records response is not a list");
  }
  return records;
}

async function requestJson<T>(apiBaseUrl: string, path: string): Promise<T> {
  const baseUrl = apiBaseUrl.replace(/\/+$/, "");
  const response = await fetch(`${baseUrl}${path}`);

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}
```

### Task 3: Build Admin UI

**Files:**
- Create: `apps/admin/src/App.tsx`
- Create: `apps/admin/src/styles.css`
- Modify: `apps/admin/src/main.tsx`

- [ ] **Step 1: Implement React state and layout**

Create `apps/admin/src/App.tsx` with state for API base URL, health status, records, loading states, and error messages. Use `fetchHealth` and `fetchRecords`.

- [ ] **Step 2: Implement compact CSS**

Create `apps/admin/src/styles.css` with a restrained operational layout, responsive grid, fixed table columns on desktop, stacked rows on mobile, 8px max border radii, and no decorative gradient.

- [ ] **Step 3: Wire React entry**

Create `apps/admin/src/main.tsx`:

```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

### Task 4: Verify And Commit

**Files:**
- Modify if needed: files from prior tasks

- [ ] **Step 1: Install workspace dependencies**

Run:

```bash
npm install --cache .npm-cache
```

Expected: exits 0 and updates `package-lock.json`.

- [ ] **Step 2: Run admin checks**

Run:

```bash
npm --workspace apps/admin run typecheck
npm --workspace apps/admin run build
```

Expected: both commands exit 0.

- [ ] **Step 3: Run repo checks**

Run:

```bash
npm run typecheck
npm test
```

Expected: both commands exit 0.

- [ ] **Step 4: Commit and push**

Run:

```bash
git add package.json package-lock.json apps/admin docs/superpowers/specs/2026-05-21-lalema-admin-dev-console-design.md docs/superpowers/plans/2026-05-21-lalema-admin-dev-console.md
git commit -m "feat: add admin dev console"
git push
```

