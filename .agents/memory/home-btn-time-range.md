---
name: Home button time-range visibility
description: Time-based button visibility in PageHome (showFrom/showTo HH:MM fields on HomePageButton).
---

## Rule
`HomePageButton.showFrom` and `showTo` are HH:MM strings (24 h). Empty = always visible. `PageHome` evaluates visibility every minute via a `useState` tick + `setInterval(60_000)`.

## Midnight-crossing logic
- Both empty → always visible
- Only `from` → visible from that time onwards
- Only `to` → visible until that time
- Both set, `from ≤ to` → normal daytime window (from inclusive, to exclusive)
- Both set, `from > to` → crosses midnight (OR logic: hhmm >= from || hhmm < to)
- `from === to` → never visible (intentional; user should leave both empty for always-on)

## How to apply
Stored as strings, compared lexicographically (valid for HH:MM zero-padded). The tick causes a re-render so changes take effect within 1 minute automatically.
