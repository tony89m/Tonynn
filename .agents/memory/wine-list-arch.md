---
name: Wine list feature architecture
description: How the Carta dei Vini overlay is structured and wired into the app
---

## Key files
- `artifacts/menu-ristorante/src/components/wine/WineOverlay.tsx` — full overlay (WineCover, WineListPage, WineSettings)
- `artifacts/menu-ristorante/src/lib/store.tsx` — WineItem, WineCategory, WineListState types + defaultWineList + updateWineList + saveWineListToServer
- `artifacts/menu-ristorante/src/lib/navigationContext.ts` — openWines() added to NavigationContextValue

## How it works
- `App.tsx` manages `showWines` boolean state, slides overlay up (same pattern as `showSpecial`)
- `Pages.tsx` (PageHome) calls `openWines()` when btn with `targetPageId === 'wines'` is clicked
- `WineOverlay` renders cover view first; clicking anywhere opens list (book-open animation via framer-motion)
- Settings panel (gear icon) in both cover + list; password-protected via /api/menu/verify
- Wine state saved via `saveWineListToServer(updated)` — atomic: uses the exact updated payload, no stateRef timing dependency

## Schema version
- _schemaVer bumped to 5 (both localStorage and server save)
- v4→v5 migration: ensures btn_wines exists AND forces visible:true on first upgrade

**Why atomic save matters:** The original approach (updateWineList → setTimeout(50ms) → saveToServer) was non-deterministic; stateRef is only updated after re-render. saveWineListToServer builds the payload from the exact `updated` object passed by the caller, bypassing the timing dependency.
