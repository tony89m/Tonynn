---
name: AI translation architecture
description: Full-menu AI translation via OpenAI — how it works, pitfalls, and cache strategy.
---

# AI Menu Translation Architecture

## How it works
- Language switch triggers `requestTranslation(payload)` from `AppContent` (which has store access).
- `payload` = flat arrays of `{id, name, description}` for all menu items (antipasti→special), bev categories, bev items, wine categories, wine items, and home button labels.
- `POST /api/translate` on api-server calls `gpt-5-mini` with all content in one JSON call; returns ID-keyed maps (`menuItems: Record<string, {name, description}>`, etc.).
- Result cached in `localStorage` under `floga_trans_v1_${language}_${simpleHash(payload)}`.
- On cache hit, no API call is made — instant switch.

## Race condition fix
- `seqRef` in `LanguageProvider` increments on every `requestTranslation` call.
- Response handler checks `seq === seqRef.current` before committing `translatedContent` or clearing `isTranslating`. Older in-flight responses are discarded silently.

## Security
- `/api/translate` is rate-limited: 10 requests/IP/minute (in-memory map, clears every 5 min).
- No per-user auth — suitable for a restaurant kiosk. If the app is deployed publicly, the rate limit is the only abuse control.

## Component pattern
Each rendering component calls `useLanguage()` and reads `translatedContent`:
- `MenuListItem` → `translatedContent?.menuItems[item.id]`
- `BeveragesView` → `translatedContent?.bevCategories[cat.id]` + `translatedContent?.bevItems[item.id]`
- `WineListPage` → `translatedContent?.wineCategories[cat.id]` + `translatedContent?.wineItems[item.id]`
- `PageHome` → `translatedContent?.homeButtons[btn.id]`

**Why:** Store always holds Italian source; translated content is a parallel overlay — Italian is always safe fallback when `translatedContent` is null.

## Known limitation
Re-translation only happens on language switch, not on admin edits. If admin edits menu while a foreign language is active, they must switch away and back to refresh. This is intentional — avoids translating on every keystroke.

## Critical bug to avoid
In `MenuListItem`, we compute `displayDesc` but must render `{displayDesc}` not `{item.description}`. The condition `{displayDesc && ...}` checks the translated value but the inner text must also use `displayDesc`.
