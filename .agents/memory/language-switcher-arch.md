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

## Rules

**Why:**
- Italian uses store labels because they are admin-editable; showing a hardcoded Italian translation instead would not reflect admin customizations.
- Language is per-session (not persisted) because different table guests may want different languages simultaneously.
- The language selector appears in both the Home page (flag button top-right) AND in SettingsPanel > Export tab — the Export tab fallback is essential for when `homePage.enabled = false`.
