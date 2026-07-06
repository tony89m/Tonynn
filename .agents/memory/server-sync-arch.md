---
name: Server-sync architecture
description: How menu state is persisted server-side so all visitors see the same data.
---

## Rule
All menu state must be saved to the `menu_state` PostgreSQL table (single row, JSONB column `data`). Frontend reads from server on mount; writes only happen when admin is authenticated.

**Why:** `localStorage` is per-browser — deployed static app shows default data to all visitors unless server storage is used.

## API endpoints (artifacts/api-server/src/routes/menu.ts)
- `GET /api/menu` — public, returns stored JSONB or `null`
- `POST /api/menu` — requires `X-Admin-Password` header = `ADMIN_PASSWORD` env var (defaults to `chef2026`)
- `POST /api/menu/verify` — lightweight password check, 200 or 401

## Frontend store flow (store.tsx)
1. Sync init from localStorage (fast, avoids blank flash)
2. On mount: fetch `/api/menu`, hydrate state if data present (`skipServerSyncRef` prevents echo-back)
3. Race guard: `isHydratedRef` prevents stale localStorage from overwriting newer server data during login
4. Admin login: calls `/api/menu/verify` server-side; on success calls `setAdminPassword(pw)`
5. On every state change when `adminPasswordRef` is set: POST to server

## How to apply
- `ADMIN_PASSWORD` env var overrides the default password on the server; frontend always verifies server-side so they stay in sync.
- DB table `menu_state` has exactly one row (upsert pattern in POST handler).
- Schema version is saved as `_schemaVer: 4` in the JSONB payload.
