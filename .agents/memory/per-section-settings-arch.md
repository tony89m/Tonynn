---
name: Per-section settings architecture
description: How per-section visual settings (bg image, vignette) are stored and applied for overlay pages (Special, Additions).
---

## Rule
Each `HomePageButton` carries `sectionBgImage: { url, opacity }` and `sectionDoubleBg: boolean`. When an overlay section opens, it reads these from the matching button.

## Details
- `PageSpecial` finds `homePage.buttons.find(b => b.targetPageId === 'special')` to get its bg image and doubleBg setting.
- `PageAdditionsAllergens` finds `targetPageId === 'additions'` (no default button exists, user must create one), falling back to the global `settings.additionsDoubleBg` flag.
- The overlay pattern: outer `<div style="position:relative">` contains bg-image div (z-index 0) + vignette div (z-index 1) + inner scrollable `<div ref={rootRef}>` (z-index 2).
- `WineCover` also has `doubleBg` from `WineListState.doubleBg` (shared with WineListPage). Settings gear and logo inside WineCover must have `zIndex: 10` to render above the vignette (z-index 1).
- `DOUBLEBG_GRADIENT` constant defined once before `PageAdditionsAllergens` in Pages.tsx (used by both Additions and Special).

## Schema
- `_schemaVer: 8` as of this implementation.
- `safeHomePageButtons` handles new fields with safe defaults (showFrom/showTo='', sectionBgImage={url:'',opacity:25}, sectionDoubleBg=false).
- Migration button objects (v2, v5, v7 paths) must include all required HomePageButton fields.

## Why
Keeps per-section config co-located with the button that triggers that section. Avoids scattering section settings across SettingsData for every possible overlay.
