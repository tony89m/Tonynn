import React, { createContext, useContext, useState } from 'react';
import type { Language } from './translations';
import { TRANSLATIONS, IT_STRINGS } from './translations';
import type { MenuLabels } from './store';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  /** Returns translated MenuLabels; falls back to the store's own labels for Italian. */
  getLabels: (storeLabels: MenuLabels) => MenuLabels;
  /** Extra translated strings used in PDF and UI text. */
  getExtra: () => { noSpecialItems: string; popupBlocked: string };
}

const LanguageContext = createContext<LanguageContextType>({
  language:    'it',
  setLanguage: () => {},
  getLabels:   l => l,
  getExtra:    () => IT_STRINGS,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('it');

  const getLabels = (storeLabels: MenuLabels): MenuLabels => {
    if (language === 'it') return storeLabels;
    const t = TRANSLATIONS[language];
    return {
      coverHeading:     t.coverHeading,
      additionsTitle:   t.additionsTitle,
      sectionAntipasti: t.sectionAntipasti,
      sectionPrimi:     t.sectionPrimi,
      sectionSecondi:   t.sectionSecondi,
      sectionContorni:  t.sectionContorni,
      sectionMenuBaby:  t.sectionMenuBaby,
      sectionDessert:   t.sectionDessert,
      specialTitle:     t.specialTitle,
      specialSubtitle:  t.specialSubtitle,
    };
  };

  const getExtra = () => {
    if (language === 'it') return IT_STRINGS;
    const t = TRANSLATIONS[language];
    return { noSpecialItems: t.noSpecialItems, popupBlocked: t.popupBlocked };
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, getLabels, getExtra }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
