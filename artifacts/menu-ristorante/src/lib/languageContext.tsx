import React, { createContext, useContext, useState, useMemo, useCallback, useEffect, useRef } from 'react';
import type { Language, TranslatedStrings, TranslatedMenuContent, TranslationPayload } from './translations';
import { TRANSLATIONS } from './translations';

// ---------------------------------------------------------------------------
// Simple deterministic hash — used as localStorage cache key.
// ---------------------------------------------------------------------------
function simpleHash(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  }
  return (h >>> 0).toString(36);
}

const CACHE_PREFIX = 'floga_trans_v1_';

function readCache(language: Language, hash: string): TranslatedMenuContent | null {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${language}_${hash}`);
    return raw ? (JSON.parse(raw) as TranslatedMenuContent) : null;
  } catch {
    return null;
  }
}

function writeCache(language: Language, hash: string, data: TranslatedMenuContent): void {
  try {
    localStorage.setItem(`${CACHE_PREFIX}${language}_${hash}`, JSON.stringify(data));
  } catch {
    // localStorage may be full — ignore
  }
}

// ---------------------------------------------------------------------------
// Context type
// ---------------------------------------------------------------------------
export interface LanguageContextType {
  language:          Language;
  setLanguage:       (lang: Language) => void;
  /**
   * Fixed UI-chrome translations (section headings, PDF labels).
   * `null` when Italian is active — callers fall back to store labels.
   */
  translatedStrings: TranslatedStrings | null;
  /**
   * AI-translated menu content (item names, descriptions, category names,
   * button labels). `null` when Italian is active or translation is pending.
   */
  translatedContent: TranslatedMenuContent | null;
  /** True while the /api/translate call is in flight. */
  isTranslating:     boolean;
  /**
   * Request an AI translation for the current language.
   * Called from AppContent (which has store access) whenever language changes.
   * Caches results in localStorage keyed by language + content hash.
   */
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

  // Sequence counter: each new requestTranslation call gets a higher number.
  // The response handler only commits its result if the sequence hasn't advanced.
  const seqRef = useRef(0);

  // Clear translated content when switching back to Italian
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

    // Capture which language this request is for — guards against race conditions
    // when the user switches language quickly while a request is in flight.
    const requestedLang = language;
    const seq = ++seqRef.current;

    // Cache key = language + hash of the Italian source content
    const contentHash = simpleHash(JSON.stringify(payload));
    const cached = readCache(requestedLang, contentHash);
    if (cached) {
      // Only apply if language hasn't changed since we started
      if (seq === seqRef.current) setTranslatedContent(cached);
      return;
    }

    setIsTranslating(true);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: requestedLang, content: payload }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json() as TranslatedMenuContent;
      writeCache(requestedLang, contentHash, data);
      // Only commit if this is still the latest request for the current language
      if (seq === seqRef.current) setTranslatedContent(data);
    } catch (err) {
      console.error('[translation] failed:', err);
      // Leave translatedContent as null → Italian fallback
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
