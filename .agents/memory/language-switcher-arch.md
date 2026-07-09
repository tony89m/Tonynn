---
name: Language Switcher Architecture
description: How the 4-language (IT/FR/ES/DE) switcher is implemented across the Ristorante Floga digital menu app.
---

## Architecture

- **State**: `React.Context` (`LanguageProvider` in `src/lib/languageContext.tsx`) — per-session, not synced to the server. State lives outside the Zustand store.
- **Languages**: `it | fr | es | de` (type `Language` in `src/lib/translations.ts`).
- **Italian**: always uses the admin-edited store labels (`menu.labels`) directly — no translation layer for display.
- **Other languages**: use fixed translations from `TRANSLATIONS[lang]` in `translations.ts`.

## Key files

- `src/lib/translations.ts` — `Language` type, `LANGUAGE_FLAGS`, `LANGUAGE_NAMES`, `IT_STRINGS` (PDF-only extra strings for IT), `TRANSLATIONS` (FR/ES/DE covering all `MenuLabels` fields + `noSpecialItems` + `popupBlocked`).
- `src/lib/languageContext.tsx` — `LanguageProvider`, `useLanguage()` hook. Exposes `getLabels(storeLabels)` (returns store labels for IT, fixed translation for others) and `getExtra()` (returns noSpecialItems + popupBlocked strings for PDF).
- `src/components/Pages.tsx` — `useMenuLabels()` helper hook (calls `useStore` + `useLanguage`). Added to all 6 page components (PageCover, PageMainMenu, PageAdditions, PageCoverMenu, PageAdditionsAllergens, PageSpecial). All `menu.labels.xxx` replaced with `labels.xxx`.
- `src/App.tsx` — `LanguageSwitcher` component (flag circle button → animated dropdown). Rendered inside `AppContent` via `AnimatePresence` when `isHomePage` is true, at `top:8, right:44`. App is wrapped: `StoreProvider → LanguageProvider → AppContent`.
- `src/lib/pdfExport.ts` — `PdfOverride` interface `{labels?, noSpecialItems?, popupBlocked?}`. `exportMenuPdf` and `exportSpecialPdf` accept optional `override`; use `L = {...menu.labels, ...override?.labels}` for all label references. `openPrint` accepts optional `popupBlockedMsg`.
- `src/components/SettingsPanel.tsx TabExport` — uses `useLanguage()`, passes `{labels: translatedLabels, ...extra}` override to both export functions. Includes a 2×2 grid language selector (flag + name buttons) so language is changeable even when Home page is disabled.

## Critical implementation notes

- `languageContext.tsx` provides `translatedStrings: TranslatedStrings | null` directly in context (null = Italian). Uses `useMemo([language])` to ensure context value only changes when language changes — NOT on every StoreProvider re-render. Do NOT use inline closure functions (like `getLabels`) in context: they cause stale-closure bugs from store polling.
- `useMenuLabels()` in Pages.tsx uses `translatedStrings` directly: `if (!translatedStrings) return state.menu.labels; return { coverHeading: translatedStrings.coverHeading, ... }`. This is explicit and safe.
- **AppContent MUST subscribe to useLanguage()** by calling `const { language } = useLanguage()` inside it. Without this, React's context propagation alone is insufficient — page components (inside AnimatePresence + motion.div) do not reliably re-render on language change unless their nearest non-memoized ancestor also re-renders. This was the root cause of the translation not working.
- **LanguageSwitcher must be rendered unconditionally** (not gated on `isHomePage` or `currentPage > 0`). Use a plain `<div className="absolute z-50" style={{ top: 8, right: 44 }}>` — no AnimatePresence wrapper. Nav buttons (when currentPage > 0) sit at `right: 80` to avoid overlap.
- **Wine doubleBg**: the vignette MUST be in the outer WineOverlay container (position:absolute,inset:0 relative to the non-scrolling outer div, zIndex:15), NOT inside the scrollable WineListPage motion.div. Inside a scrollable container, `position:absolute,inset:0` scrolls away. Remove it from both WineCover and WineListPage scrollable divs entirely.
- Imports in Pages.tsx must all be at the top before `useMenuLabels()` definition.

## Rules

**Why:**
- Italian uses store labels because they are admin-editable; showing a hardcoded Italian translation instead would not reflect admin customizations.
- Language is per-session (not persisted) because different table guests may want different languages simultaneously.
- The language selector appears in both the Home page (flag button top-right) AND in SettingsPanel > Export tab — the Export tab fallback is essential for when `homePage.enabled = false`.
