/**
 * Multi-language support for the menu display and PDF export.
 * Italian is the base language — it uses the store's admin-edited labels as-is.
 * Other languages use fixed translations defined here.
 */

export type Language = 'it' | 'fr' | 'es' | 'de';

export const LANGUAGE_FLAGS: Record<Language, string> = {
  it: '🇮🇹',
  fr: '🇫🇷',
  es: '🇪🇸',
  de: '🇩🇪',
};

export const LANGUAGE_NAMES: Record<Language, string> = {
  it: 'Italiano',
  fr: 'Français',
  es: 'Español',
  de: 'Deutsch',
};

export interface TranslatedStrings {
  // MenuLabels
  coverHeading:     string;
  additionsTitle:   string;
  sectionAntipasti: string;
  sectionPrimi:     string;
  sectionSecondi:   string;
  sectionContorni:  string;
  sectionMenuBaby:  string;
  sectionDessert:   string;
  specialTitle:     string;
  specialSubtitle:  string;
  // Extra UI / PDF strings
  noSpecialItems:   string;
  popupBlocked:     string;
}

/** Fixed Italian strings used in PDF / UI (not pulled from store). */
export const IT_STRINGS: Pick<TranslatedStrings, 'noSpecialItems' | 'popupBlocked'> = {
  noSpecialItems: 'Nessuna voce speciale.',
  popupBlocked:   'Il browser ha bloccato la nuova finestra. Consenti i popup per questo sito e riprova.',
};

export const TRANSLATIONS: Record<Exclude<Language, 'it'>, TranslatedStrings> = {
  fr: {
    coverHeading:     'Composez votre menu',
    additionsTitle:   'Compléments du Menu',
    sectionAntipasti: 'Entrées',
    sectionPrimi:     'Premiers Plats',
    sectionSecondi:   'Plats Principaux',
    sectionContorni:  'Accompagnements',
    sectionMenuBaby:  'Menu Enfant',
    sectionDessert:   'Desserts',
    specialTitle:     'Spécial',
    specialSubtitle:  'Menu',
    noSpecialItems:   'Aucun plat spécial.',
    popupBlocked:     'Le navigateur a bloqué la nouvelle fenêtre. Autorisez les popups pour ce site et réessayez.',
  },
  es: {
    coverHeading:     'Compone tu menú',
    additionsTitle:   'Complementos del Menú',
    sectionAntipasti: 'Entrantes',
    sectionPrimi:     'Primeros',
    sectionSecondi:   'Segundos',
    sectionContorni:  'Guarniciones',
    sectionMenuBaby:  'Menú Infantil',
    sectionDessert:   'Postres',
    specialTitle:     'Especial',
    specialSubtitle:  'Menú',
    noSpecialItems:   'Ningún plato especial.',
    popupBlocked:     'El navegador bloqueó la ventana. Permita las ventanas emergentes para este sitio e inténtelo de nuevo.',
  },
  de: {
    coverHeading:     'Stellen Sie Ihr Menü zusammen',
    additionsTitle:   'Beilagen zum Menü',
    sectionAntipasti: 'Vorspeisen',
    sectionPrimi:     'Erste Gänge',
    sectionSecondi:   'Hauptgänge',
    sectionContorni:  'Beilagen',
    sectionMenuBaby:  'Kinderspeisekarte',
    sectionDessert:   'Desserts',
    specialTitle:     'Special',
    specialSubtitle:  'Menü',
    noSpecialItems:   'Keine Spezialgerichte.',
    popupBlocked:     'Der Browser hat das neue Fenster blockiert. Erlauben Sie Popups für diese Seite und versuchen Sie es erneut.',
  },
};
