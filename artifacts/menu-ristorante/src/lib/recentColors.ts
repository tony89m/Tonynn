/**
 * Shared recent-colors registry backed by localStorage.
 *
 * Maintains a stable module-level snapshot array so that
 * useSyncExternalStore never receives a new reference unless
 * the data actually changed. This prevents spurious re-renders
 * and React tearing warnings.
 */
const STORAGE_KEY = 'floga_recent_colors';
const MAX_COLORS  = 8;
const EVENT_NAME  = 'floga:recentColorsUpdated';

// ── Stable in-memory cache ──────────────────────────────────────────────────
function loadFromStorage(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

// Initialised once at module load; replaced (not mutated) on every write.
let _cache: string[] = loadFromStorage();

// ── Public API ───────────────────────────────────────────────────────────────

/**
 * Stable snapshot getter for useSyncExternalStore.
 * Returns the same array reference between writes.
 */
export function getRecentColors(): string[] {
  return _cache;
}

/**
 * Add a color to the front of the list (max 8, deduped).
 * Replaces the cached reference so useSyncExternalStore detects the change.
 */
export function addRecentColor(hex: string): string[] {
  const normalised = hex.toLowerCase();
  const prev = _cache.filter(c => c.toLowerCase() !== normalised);
  const next  = [hex, ...prev].slice(0, MAX_COLORS);
  _cache = next; // new reference — snapshot identity changes
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {}
  return next;
}

/** Subscribe to updates; returns an unsubscribe callback. */
export function onRecentColorsUpdated(cb: () => void): () => void {
  window.addEventListener(EVENT_NAME, cb);
  return () => window.removeEventListener(EVENT_NAME, cb);
}
