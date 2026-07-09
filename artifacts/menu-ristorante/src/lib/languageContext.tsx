import React, { createContext, useContext, useState, useMemo, useCallback, useEffect, useRef } from 'react';
import type { Language, TranslatedStrings, TranslatedMenuContent, TranslationPayload } from './translations';
import { TRANSLATIONS } from './translations';

// ---------------------------------------------------------------------------
// Deterministic hash — used as cache key so stale content is never served.
// ---------------------------------------------------------------------------
function simpleHash(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  }
  return (h >>> 0).toString(36);
}

// ---------------------------------------------------------------------------
// Two-level cache:
//   L1 — in-memory Map (lives for the current browser tab session).
//        Language switch back to an already-loaded language is INSTANT.
//   L2 — localStorage (survives page refresh and next visit).
//        First switch after a fresh load skips the API call entirely.
//
// Both are keyed by  language + hash(Italian source content)  so a stale
// translation is never served after the admin changes the menu.
// ---------------------------------------------------------------------------
type CacheEntry = { hash: string; content: TranslatedMenuContent };

// L1: module-level so it survives React re-renders and context re-creates.
const sessionCache = new Map<Language, CacheEntry>();

const STORAGE_PREFIX = 'floga_trans_v2_';

function storageKey(lang: Language, hash: string) {
  return `${STORAGE_PREFIX}${lang}_${hash}`;
}

function readStorage(lang: Language, hash: string): TranslatedMenuContent | null {
  try {
    const raw = localStorage.getItem(storageKey(lang, hash));
    return raw ? (JSON.parse(raw) as TranslatedMenuContent) : null;
  } catch {
    return null;
  }
}

function writeStorage(lang: Language, hash: string, data: TranslatedMenuContent): void {
  try {
    localStorage.setItem(storageKey(lang, hash), JSON.stringify(data));
  } catch {
    // localStorage quota exceeded — silently ignore
  }
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------
export interface LanguageContextType {
  language:           Language;
  setLanguage:        (lang: Language) => void;
  /** Fixed UI-chrome strings (section titles, PDF labels). Null = use Italian store labels. */
  translatedStrings:  TranslatedStrings | null;
  /** AI-translated menu content. Null = Italian active or translation pending. */
  translatedContent:  TranslatedMenuContent | null;
  /** True while the /api/translate call is in flight. */
  isTranslating:      boolean;
  /** Trigger AI translation for the current language. Called by AppContent on language switch. */
  requestTranslation: (payload: TranslationPayload) => Promise<void>;
}

const DEFAULT_CONTEXT: LanguageContextType = {
  language:           'it',
  setLanguage:        () => {},
  translatedStrings:  null,
  translatedContent:  null,
  isTranslating:      false,
  requestTranslation: async () => {},
};

const LanguageContext = createContext<LanguageContextType>(DEFAULT_CONTEXT);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('it');
  const [translatedContent, setTranslatedContent] = useState<TranslatedMenuContent | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);

  // Sequence ref — prevents a slow/stale response from overwriting a newer one.
  const seqRef = useRef(0);

  // When the user switches back to Italian, clear translated content immediately.
  useEffect(() => {
    if (language === 'it') {
      setTranslatedContent(null);
      setIsTranslating(false);
    }
  }, [language]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
  }, []);

  const requestTranslation = useCallback(async (payload: TranslationPayload) => {
    if (language === 'it') {
      setTranslatedContent(null);
      return;
    }

    const requestedLang = language;
    const seq = ++seqRef.current;
    const contentHash = simpleHash(JSON.stringify(payload));

    // ── L1: in-memory session cache (truly instant — no async, no I/O) ──────
    const mem = sessionCache.get(requestedLang);
    if (mem && mem.hash === contentHash) {
      if (seq === seqRef.current) {
        setTranslatedContent(mem.content);
        setIsTranslating(false); // clear in case a previous API call was in-flight
      }
      return;
    }

    // ── L2: localStorage (fast — avoids an API round-trip after page refresh) ─
    const stored = readStorage(requestedLang, contentHash);
    if (stored) {
      // Promote to L1 so the next in-session switch is instant
      sessionCache.set(requestedLang, { hash: contentHash, content: stored });
      if (seq === seqRef.current) {
        setTranslatedContent(stored);
        setIsTranslating(false); // clear in case a previous API call was in-flight
      }
      return;
    }

    // ── L3: API call ─────────────────────────────────────────────────────────
    setIsTranslating(true);
    try {
      const res = await fetch('/api/translate', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ language: requestedLang, content: payload }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json() as TranslatedMenuContent;

      // Store in both cache levels
      sessionCache.set(requestedLang, { hash: contentHash, content: data });
      writeStorage(requestedLang, contentHash, data);

      if (seq === seqRef.current) setTranslatedContent(data);
    } catch (err) {
      console.error('[translation] request failed:', err);
      // Leave translatedContent null → components fall back to Italian
    } finally {
      if (seq === seqRef.current) setIsTranslating(false);
    }
  }, [language]);

  const contextValue = useMemo<LanguageContextType>(
    () => ({
      language,
      setLanguage,
      translatedStrings: language === 'it' ? null : TRANSLATIONS[language],
      translatedContent,
      isTranslating,
      requestTranslation,
    }),
    [language, setLanguage, translatedContent, isTranslating, requestTranslation],
  );

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
