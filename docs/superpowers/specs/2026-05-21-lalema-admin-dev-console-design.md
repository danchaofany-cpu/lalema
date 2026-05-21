# Admin Dev Console Design

## Goal

Build a small web admin console for local development so the team can verify the API is running and inspect records uploaded from the mobile app.

## Scope

This phase is a development console, not a production operations console. It does not add authentication, role management, analytics exports, database persistence, or medical review workflows.

## Recommended Approach

Use a Vite React app in `apps/admin`. It fits the existing npm workspace, gives fast local preview, and keeps the admin surface independent from the Expo app. The app talks directly to the existing NestJS API endpoints:

- `GET /health`
- `GET /records`

## UI

The first screen is the actual tool, not a landing page. It contains:

- API base URL input, defaulting to `http://127.0.0.1:3000`
- Health status panel with refresh action
- Records panel with refresh action
- Compact table-like list showing time, Bristol type, color, shape, status tendency, source, and deletion state
- Empty state when the API returns no records
- Error state when the API is unavailable or returns invalid data

The visual style should be quiet and utility-focused: dense layout, restrained colors, 8px-or-less radii, no hero section, no decorative gradients.

## Data Flow

`apps/admin/src/api.ts` owns API calls and JSON shape checking. `apps/admin/src/App.tsx` owns state and renders the tool. The API base URL is stored in component state for now; persistent settings can come later.

## Testing And Verification

This phase should pass:

- `npm --workspace apps/admin run typecheck`
- `npm --workspace apps/admin run build`
- `npm run typecheck`
- `npm test`

Manual local preview should be possible with:

```bash
npm run admin
```

