import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  visible: boolean;
}

export interface MenuData {
  rules: string[];
  rulesExplanation: string;
  antipasti: MenuItem[];
  primi: MenuItem[];
  secondi: MenuItem[];
  contorni: MenuItem[];
  dessert: MenuItem[];
  menuBaby: MenuItem[];
  special: MenuItem[];
  specialFooter: string;
}

export interface FooterImage {
  id: string;
  url: string;
  link: string;
}

export interface SettingsData {
  title: string;
  logo: string;
  scrollDirection: 'horizontal' | 'vertical';
  doubleBackground: boolean;
  primaryColor: string;
  secondaryColor: string;
  textColor: string;
  textOpacity: number;
  fontHeading: string;
  fontBody: string;
  fontSizeMultiplier: number;
}

export interface StoreState {
  menu: MenuData;
  settings: SettingsData;
  footerImages: FooterImage[];
}

const defaultMenu: MenuData = {
  rules: [
    "45€ con 3 portate",
    "35€ con 2 portate",
    "20€ con 1 portata (primo o secondo)",
    "15€ una portata solo antipasto",
    "Bevande escluse, Acqua minerale in vetro 3.00€ coperto 3.00€, pane extra 1.00€"
  ],
  rulesExplanation: "Il menu si intende a persona 1-2-3 portate...\n(esempio menù 3 portate: 2 primi e un secondo oppure tre primi o tre antipasti ecc superate le 3 portate a persona ogni portata che viene aggiunta in più costa 13 euro)",
  antipasti: [
    { id: '1', name: "Insalata di mare", description: "", price: "", visible: true },
    { id: '2', name: "Salmone gravlax", description: "", price: "", visible: true },
    { id: '3', name: "Polpette di polpo", description: "", price: "", visible: true },
    { id: '4', name: "Trittico di tonno", description: "", price: "", visible: true },
    { id: '5', name: "Polpette ai 3 pomodori", description: "su fonduta di formaggio", price: "", visible: true },
    { id: '6', name: "Speck di black Angus", description: "con pomodorini misticanza e ricotta salata", price: "", visible: true }
  ],
  primi: [
    { id: '11', name: "Aranciotto", description: "risotto gamberi agrumi e tartare di gambero mantecato con bisque di crostaceo", price: "", visible: true },
    { id: '12', name: "Tagliolini two black", description: "Al nero di seppia con tartare di ricciola e mandorle", price: "", visible: true },
    { id: '13', name: "Kraken", description: "Mezzelune di cacio e pepe con ragù di Polpo e peperoni all'arrabbiata", price: "", visible: true },
    { id: '14', name: "Spaghetti quadrati alle vongole", description: "", price: "", visible: true },
    { id: '15', name: "Ravioli di parmigiana", description: "con melanzane e ricotta salata", price: "", visible: true }
  ],
  secondi: [
    { id: '21', name: "Frittura di Seppia calamari e gamberetti", description: "", price: "", visible: true },
    { id: '22', name: "Tagliata di seppia", description: "Su gazpacho e maionese alla salicornia", price: "", visible: true },
    { id: '23', name: "Calamaro fritto", description: "con confettura di cipolla rossa e gel di pomodoro agrodolce", price: "", visible: true },
    { id: '24', name: "Tagliata di tonno in crosta di papavero", description: "con maionese alla soia e gel di pomodoro agrodolce", price: "", visible: true },
    { id: '25', name: "Guancia di vitellino brasata", description: "", price: "", visible: true },
    { id: '26', name: "Entrecote", description: "", price: "", visible: true }
  ],
  contorni: [
    { id: '31', name: "Patatine Dippers", description: "", price: "5€", visible: true },
    { id: '32', name: "Patate al Forno", description: "", price: "6€", visible: true },
    { id: '33', name: "Verdure alla griglia", description: "con vinaigrette alla menta", price: "5€", visible: true },
    { id: '34', name: "Caponata di verdure", description: "", price: "5€", visible: true },
    { id: '35', name: "Peperoni arrostiti", description: "", price: "5€", visible: true },
    { id: '36', name: "Insalata mista", description: "", price: "5€", visible: true }
  ],
  dessert: [
    { id: '41', name: "Foresta nera", description: "", price: "", visible: true },
    { id: '42', name: "Tartelletta limone e yuzu", description: "", price: "", visible: true },
    { id: '43', name: "Terramisù", description: "", price: "", visible: true },
    { id: '44', name: "Sorbetto al limone", description: "", price: "", visible: true },
    { id: '45', name: "Sorbetto alla mela verde", description: "", price: "", visible: true },
    { id: '46', name: "Torta tenerina", description: "", price: "", visible: true }
  ],
  menuBaby: [
    { id: '51', name: "Orecchiette al pomodoro", description: "", price: "10€", visible: true },
    { id: '52', name: "Cotoletta e patatine", description: "", price: "10€", visible: true },
    { id: '53', name: "Salsiccia e patatine", description: "", price: "10€", visible: true },
    { id: '54', name: "Crocchette di patate", description: "", price: "9€", visible: true }
  ],
  special: [
    { id: '61', name: "Tartare di Tonno", description: "nocciole e zeste di limone", price: "18€", visible: true },
    { id: '62', name: "Tartare di Salmone", description: "zeste di limone, arancio mandorle e salicornia", price: "18€", visible: true },
    { id: '63', name: "Tartare di Ricciola", description: "scaglie di mandorle pomodoro secco", price: "18€", visible: true },
    { id: '64', name: "Antipasto misto Floga (minx2)", description: "", price: "35€", visible: true },
    { id: '65', name: "Scampi e gamberi", description: "", price: "5€ al pz", visible: true },
    { id: '66', name: "Crudo misto per 2 persone", description: "3 gamberi 3 scampi e tre mezze tartare", price: "50€", visible: true },
    { id: '67', name: "Pacchero Regal Min x due", description: "Pacchero Astice e gamberi", price: "55€", visible: true },
    { id: '68', name: "Piatti del Giorno", description: "", price: "???€", visible: true }
  ],
  specialFooter: "I piatti Special possono essere affiancati al menù normale ma non sono soggetti a sconti perciò qual'ora si dovessero affiancare al menù ordinario lo sconto verrà calcolato solo sulle portate ordinarie. il pesce crudo è stato abbattuto da noi o comprato direttamente abbattuto pertanto può essere consumato crudo"
};

const defaultSettings: SettingsData = {
  title: "Ristorante Floga",
  logo: "",
  scrollDirection: "horizontal",
  doubleBackground: true,
  primaryColor: "#1a3a3a",
  secondaryColor: "#d4a843",
  textColor: "#ffffff",
  textOpacity: 90,
  fontHeading: "Playfair Display",
  fontBody: "Lato",
  fontSizeMultiplier: 1,
};

interface StoreContextType {
  state: StoreState;
  updateMenu: (updater: (prev: MenuData) => MenuData) => void;
  updateSettings: (updater: (prev: SettingsData) => SettingsData) => void;
  updateFooterImages: (updater: (prev: FooterImage[]) => FooterImage[]) => void;
  resetToDefaults: () => void;
}

const StoreContext = createContext<StoreContextType | null>(null);

const STORAGE_KEY = 'floga_menu_data_v1';

/** Ensure a value is a non-empty array of MenuItem objects; fall back to the default. */
function safeMenuSection(value: unknown, fallback: MenuItem[]): MenuItem[] {
  if (!Array.isArray(value)) return fallback;
  const filtered = value.filter(
    (item): item is MenuItem =>
      item !== null &&
      typeof item === 'object' &&
      typeof (item as MenuItem).id === 'string' &&
      typeof (item as MenuItem).name === 'string'
  );
  return filtered.length > 0 ? filtered : fallback;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const pm = parsed.menu ?? {};
        // Validate each array section to prevent .map crashes on bad stored data
        const safeMenu: MenuData = {
          ...defaultMenu,
          ...pm,
          antipasti: safeMenuSection(pm.antipasti, defaultMenu.antipasti),
          primi: safeMenuSection(pm.primi, defaultMenu.primi),
          secondi: safeMenuSection(pm.secondi, defaultMenu.secondi),
          contorni: safeMenuSection(pm.contorni, defaultMenu.contorni),
          dessert: safeMenuSection(pm.dessert, defaultMenu.dessert),
          menuBaby: safeMenuSection(pm.menuBaby, defaultMenu.menuBaby),
          special: safeMenuSection(pm.special, defaultMenu.special),
        };
        return {
          menu: safeMenu,
          settings: { ...defaultSettings, ...(parsed.settings ?? {}) },
          footerImages: Array.isArray(parsed.footerImages) ? parsed.footerImages : []
        };
      }
    } catch (e) {
      console.warn("Failed to load from localStorage, using defaults:", e);
    }
    return {
      menu: defaultMenu,
      settings: defaultSettings,
      footerImages: []
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // QuotaExceededError or similar — keep in-memory state, skip persistence
      console.warn('localStorage write failed (quota exceeded or unavailable):', e);
    }
    
    // Apply CSS Variables globally
    const root = document.documentElement;
    root.style.setProperty('--color-primary', state.settings.primaryColor);
    root.style.setProperty('--color-accent', state.settings.secondaryColor);
    root.style.setProperty('--color-text', state.settings.textColor);
    root.style.setProperty('--text-opacity', (state.settings.textOpacity / 100).toString());
    root.style.setProperty('--app-font-heading', `'${state.settings.fontHeading}', serif`);
    root.style.setProperty('--app-font-body', `'${state.settings.fontBody}', sans-serif`);
    root.style.setProperty('--font-size-multiplier', state.settings.fontSizeMultiplier.toString());
    
  }, [state]);

  const updateMenu = useCallback((updater: (prev: MenuData) => MenuData) => {
    setState(prev => ({ ...prev, menu: updater(prev.menu) }));
  }, []);

  const updateSettings = useCallback((updater: (prev: SettingsData) => SettingsData) => {
    setState(prev => ({ ...prev, settings: updater(prev.settings) }));
  }, []);

  const updateFooterImages = useCallback((updater: (prev: FooterImage[]) => FooterImage[]) => {
    setState(prev => ({ ...prev, footerImages: updater(prev.footerImages) }));
  }, []);

  const resetToDefaults = useCallback(() => {
    setState({
      menu: defaultMenu,
      settings: defaultSettings,
      footerImages: []
    });
  }, []);

  return (
    <StoreContext.Provider value={{ state, updateMenu, updateSettings, updateFooterImages, resetToDefaults }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used within a StoreProvider");
  return context;
}
