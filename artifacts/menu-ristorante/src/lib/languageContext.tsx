import React, { createContext, useContext, useState, useMemo } from 'react';
import type { Language, TranslatedStrings } from './translations';
import { TRANSLATIONS } from './translations';

export interface LanguageContextType {
  language:          Language;
  setLanguage:       (lang: Language) => void;
  /**
   * Full translated strings for the active language.
   * `null` when Italian is active — callers should fall back to the admin-entered store labels.
   */
  translatedStrings: TranslatedStrings | null;
}

const DEFAULT_CONTEXT: LanguageContextType = {
  language:          'it',
  setLanguage:       () => {},
  translatedStrings: null,
};

const LanguageContext = createContext<LanguageContextType>(DEFAULT_CONTEXT);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('it');

  // useMemo ensures the context value reference only changes when language actually changes,
  // not on every re-render of the provider (e.g. triggered by StoreProvider updates).
  const contextValue = useMemo<LanguageContextType>(
    () => ({
      language,
      setLanguage,
      translatedStrings: language === 'it' ? null : TRANSLATIONS[language],
    }),
    [language], // setLanguage is stable from useState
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
