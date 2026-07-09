/**
 * Multi-language support for the menu display and PDF export.
 * Italian is the base language — it uses the store's admin-edited labels as-is.
 * Other languages use fixed translations defined here for UI chrome, and
 * AI-generated translations (fetched via /api/translate) for menu content.
 */

export type Language = 'it' | 'fr' | 'es' | 'de' | 'en';

export const LANGUAGE_FLAGS: Record<Language, string> = {
  it: '🇮🇹',
  fr: '🇫🇷',
  es: '🇪🇸',
  de: '🇩🇪',
  en: '🇬🇧',
};

export const LANGUAGE_NAMES: Record<Language, string> = {
  it: 'Italiano',
  fr: 'Français',
  es: 'Español',
  de: 'Deutsch',
  en: 'English',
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
  en: {
    coverHeading:     'Compose your menu',
    additionsTitle:   'Menu Additions',
    sectionAntipasti: 'Starters',
    sectionPrimi:     'First Courses',
    sectionSecondi:   'Main Courses',
    sectionContorni:  'Side Dishes',
    sectionMenuBaby:  'Children\'s Menu',
    sectionDessert:   'Desserts',
    specialTitle:     'Special',
    specialSubtitle:  'Menu',
    noSpecialItems:   'No special dishes.',
    popupBlocked:     'The browser blocked the new window. Please allow popups for this site and try again.',
  },
};

// ---------------------------------------------------------------------------
// AI-translated menu content (returned by POST /api/translate)
// ---------------------------------------------------------------------------

export interface TranslatedItem {
  name: string;
  description: string;
}

/**
 * Full translated content for a non-Italian language,
 * keyed by the item/category IDs from the store.
 */
export interface TranslatedMenuContent {
  /** Menu section items (antipasti, primi, secondi…) keyed by item.id */
  menuItems: Record<string, TranslatedItem>;
  /** Beverage category names keyed by category.id */
  bevCategories: Record<string, string>;
  /** Beverage items keyed by item.id */
  bevItems: Record<string, TranslatedItem>;
  /** Wine category names keyed by category.id */
  wineCategories: Record<string, string>;
  /** Wine items keyed by item.id */
  wineItems: Record<string, TranslatedItem>;
  /** Home page button labels keyed by button.id */
  homeButtons: Record<string, string>;
  /** Cover page rule bullets (same order as menu.rules) */
  coverRules: string[];
  /** Cover page explanation paragraph */
  coverExplanation: string;
}

/** Payload sent to POST /api/translate */
export interface TranslationPayload {
  menuItems:       { id: string; name: string; description: string }[];
  bevCategories:   { id: string; name: string }[];
  bevItems:        { id: string; name: string; description: string }[];
  wineCategories:  { id: string; name: string }[];
  wineItems:       { id: string; name: string; description: string }[];
  homeButtons:     { id: string; label: string }[];
  coverRules:      string[];
  coverExplanation: string;
}
