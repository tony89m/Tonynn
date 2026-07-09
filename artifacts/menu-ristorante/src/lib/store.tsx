import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { autoDetectAllergens } from './allergens';

export interface MenuItemBox {
  enabled: boolean;
  color:   string;   // hex, e.g. '#ffffff'
  opacity: number;   // 0–100
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  visible: boolean;
  /** IDs of active allergens, e.g. ['gluten','milk']. Undefined = not yet set. */
  allergens?: string[];
  /** Optional background box rendered behind the item on the menu. */
  box?: MenuItemBox;
}

/** All editable UI text labels — section headings, page titles, card headings */
export interface MenuLabels {
  coverHeading: string;       // "Componi tu il menù"
  additionsTitle: string;     // "Aggiunte al Menù"
  sectionAntipasti: string;
  sectionPrimi: string;
  sectionSecondi: string;
  sectionContorni: string;
  sectionMenuBaby: string;
  sectionDessert: string;
  specialTitle: string;       // "Special"
  specialSubtitle: string;    // "Menu"
}

export const defaultLabels: MenuLabels = {
  coverHeading:     'Componi tu il menù',
  additionsTitle:   'Aggiungi al Menù',
  sectionAntipasti: 'Antipasti',
  sectionPrimi:     'Primi',
  sectionSecondi:   'Secondi',
  sectionContorni:  'Contorni',
  sectionMenuBaby:  'Menu Baby',
  sectionDessert:   'Dessert',
  specialTitle:     'Special',
  specialSubtitle:  'Menu',
};

export interface MenuData {
  labels: MenuLabels;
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

// ---------------------------------------------------------------------------
// Home / Landing page
// ---------------------------------------------------------------------------

export interface HomePageButton {
  id: string;
  /** 'text' = show label string; 'image' = show an image inside the button frame */
  mode: 'text' | 'image';
  label: string;
  imageUrl: string;       // used when mode === 'image'
  imageHeight: number;    // px height of the image inside the button, default 48
  /** ID of the target section: 'cover' | 'main' | 'additions' | 'special' | future custom IDs */
  targetPageId: string;
  visible: boolean;
  /** Show only from this time (HH:MM, 24 h). Empty string = always show. */
  showFrom: string;
  /** Show only until this time (HH:MM, 24 h). Empty string = always show. */
  showTo: string;
  /** Background image shown on the section page this button opens */
  sectionBgImage: { url: string; opacity: number };
  /** Vignette depth effect on the section page this button opens */
  sectionDoubleBg: boolean;
}

export interface HomePageSettings {
  enabled: boolean;
  showLogo: boolean;
  logoSize: number;           // px 48–300, default 120
  bgImage: { url: string; opacity: number };
  buttons: HomePageButton[];
  /** Font-size & padding scale factor: 0.7–2.0, default 1.0 */
  buttonSize: number;
  /** Hex override for button border+text; empty string = use accent colour */
  buttonColor: string;
  /** Horizontal alignment of the buttons group: left / center / right */
  buttonsHAlign: 'flex-start' | 'center' | 'flex-end';
  /** Vertical alignment of the buttons group inside the page */
  buttonsVAlign: 'flex-start' | 'center' | 'flex-end';
  /** Gap in px between the logo and the buttons group: 0–160, default 8 */
  logoGap: number;
  /** Border radius of buttons in px: 0–40, default 0 */
  buttonBorderRadius: number;
  /** Border width of buttons in px: 1–6, default 1 */
  buttonBorderWidth: number;
  /** Text/label color override — empty string = use buttonColor */
  buttonTextColor: string;
  /** Background fill override — empty string = transparent */
  buttonBgColor: string;
  /** Border color override — empty string = use buttonColor */
  buttonBorderColor: string;
  /** Label font-size multiplier independent of padding size: 0.5–2.0, default 1 */
  buttonLabelSize: number;
  /** Max width of the buttons container in rem: 8–40, default 22 */
  buttonMaxWidth: number;
  /** Min height of each button in px: 0–120, default 0 (auto via padding) */
  buttonMinHeight: number;
  /** Background opacity 0–100 %, applied on top of buttonBgColor (or black when no color set), default 0 = transparent */
  buttonBgOpacity: number;
}

export const defaultHomePage: HomePageSettings = {
  enabled: true,
  showLogo: true,
  logoSize: 120,
  logoGap: 0,
  bgImage: { url: '', opacity: 25 },
  buttonSize: 1,
  buttonColor: '',
  buttonBorderRadius: 0,
  buttonBorderWidth: 1,
  buttonTextColor:   '',
  buttonBgColor:     '',
  buttonBorderColor: '',
  buttonLabelSize:   1,
  buttonMaxWidth:    22,
  buttonMinHeight:   0,
  buttonBgOpacity:   0,
  buttonsHAlign: 'center',
  buttonsVAlign: 'center',
  buttons: [
    { id: 'btn_menu',    mode: 'text', label: 'Menù',           imageUrl: '', imageHeight: 48, targetPageId: 'cover',     visible: true,  showFrom: '', showTo: '', sectionBgImage: { url: '', opacity: 25 }, sectionDoubleBg: false },
    { id: 'btn_special', mode: 'text', label: 'Special',        imageUrl: '', imageHeight: 48, targetPageId: 'special',   visible: true,  showFrom: '', showTo: '', sectionBgImage: { url: '', opacity: 25 }, sectionDoubleBg: false },
    { id: 'btn_wines',   mode: 'text', label: 'Carta dei Vini', imageUrl: '', imageHeight: 48, targetPageId: 'wines',     visible: true,  showFrom: '', showTo: '', sectionBgImage: { url: '', opacity: 25 }, sectionDoubleBg: false },
    { id: 'btn_drinks',  mode: 'text', label: 'Bevande',        imageUrl: '', imageHeight: 48, targetPageId: 'beverages', visible: false, showFrom: '', showTo: '', sectionBgImage: { url: '', opacity: 25 }, sectionDoubleBg: false },
  ],
};

export interface FooterImage {
  id: string;
  imageUrl: string;
  linkUrl: string;
  altText: string;
  /** Which page indices (0–3) should show this image. Default: all pages. */
  pages: number[];
  /** Horizontal anchor within the page */
  posX: 'left' | 'center' | 'right';
  /** Vertical anchor within the page */
  posY: 'top' | 'middle' | 'bottom';
  /** Rendered height in px */
  height: number;
}

// ---------------------------------------------------------------------------
// Cocktail & Bevande
// ---------------------------------------------------------------------------

export interface DrinkItem {
  id: string;
  name: string;
  description: string;
  price: string;
  visible: boolean;
}

export interface DrinkCategory {
  id: string;
  name: string;
  items: DrinkItem[];
}

export interface BeveragesState {
  categories: DrinkCategory[];
  title: string;
  bgColor: string;
  accentColor: string;
  titleColor: string;
  categoryColor: string;
  itemNameColor: string;
  priceColor: string;
  descColor: string;
  logoUrl: string;
  logoSize: number;
  titleSize: number;
  categorySize: number;
  itemNameSize: number;
  priceSize: number;
  descSize: number;
  titleFont: string;
  categoryFont: string;
  itemNameFont: string;
  priceFont: string;
  descFont: string;
  doubleBg: boolean;
}

export const defaultBeverages: BeveragesState = {
  title: 'Cocktail & Bevande',
  bgColor: '#0f1623',
  accentColor: '#d4a843',
  titleColor: '#f5ede0',
  categoryColor: '#d4a843',
  itemNameColor: '#f0e8dc',
  priceColor: '#d4a843',
  descColor: '',
  logoUrl: '',
  logoSize: 80,
  titleSize: 2.2,
  categorySize: 0.72,
  itemNameSize: 0.96,
  priceSize: 0.9,
  descSize: 0.75,
  titleFont: 'var(--app-font-title, serif)',
  categoryFont: 'var(--app-font-heading, serif)',
  itemNameFont: 'inherit',
  priceFont: 'var(--app-font-prices, serif)',
  descFont: 'inherit',
  doubleBg: false,
  categories: [
    {
      id: 'bcat_cocktail', name: 'Cocktail Signature',
      items: [
        { id: 'bev1', name: 'Aperol Spritz',        description: 'Aperol, Prosecco, seltz, arancia',    price: '8€',  visible: true },
        { id: 'bev2', name: 'Negroni',              description: 'Gin, Campari, vermouth rosso',         price: '10€', visible: true },
        { id: 'bev3', name: 'Hugo',                 description: 'Sambuco, menta, Prosecco, seltz',      price: '8€',  visible: true },
      ],
    },
    {
      id: 'bcat_analcolici', name: 'Analcolici & Soft',
      items: [
        { id: 'bev4', name: 'Limonata della Casa', description: 'Limone fresco, menta, zucchero di canna', price: '5€', visible: true },
        { id: 'bev5', name: 'San Pellegrino',       description: 'Bibita frizzante',                      price: '3€', visible: true },
      ],
    },
    {
      id: 'bcat_birre', name: 'Birre',
      items: [
        { id: 'bev6', name: 'Peroni Nastro Azzurro',       description: '33cl',  price: '4€', visible: true },
        { id: 'bev7', name: 'Birra artigianale del mese',  description: '33cl',  price: '6€', visible: true },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Wine list
// ---------------------------------------------------------------------------

export interface WineItem {
  id: string;
  name: string;
  description: string;
  price: string;
  year?: string;
  visible: boolean;
}

export interface WineCategory {
  id: string;
  name: string;
  items: WineItem[];
}

export interface WineListState {
  categories: WineCategory[];
  // Cover
  coverBgColor: string;
  coverTitle: string;       // editable main title, default "Carta dei Vini"
  coverTitleColor: string;
  coverLabel: string;       // small top label, empty = hidden
  coverLabelColor: string;
  coverLogoUrl: string;     // base64/url — empty = no logo
  coverLogoSize: number;    // px
  // List page
  listBgColor: string;
  listHeaderColor: string;  // accent color in list header
  categoryColor: string;
  wineNameColor: string;
  priceColor: string;
  descColor: string;
  // Text sizes (rem, 0.6 – 2.0)
  categorySize: number;
  wineNameSize: number;
  priceSize: number;
  descSize: number;
  // Shared
  accentColor: string;
  textDarkColor: string;
  textLightColor: string;
  fontFamily: string;
  /** Horizontal padding of wine list page (rem): 0.5–5, default 2 */
  listPaddingH: number;
  /** Vertical padding of wine list page (rem): 0.5–4, default 1 */
  listPaddingV: number;
  doubleBg: boolean;
}

export const defaultWineList: WineListState = {
  coverBgColor:    '#0a1628',
  coverTitle:      'Carta dei Vini',
  coverTitleColor: '#f5ede0',
  coverLabel:      '',
  coverLabelColor: '#c9a84c',
  coverLogoUrl:    '',
  coverLogoSize:   80,
  listBgColor:     '#f5ede0',
  listHeaderColor: '#1a2744',
  categoryColor:   '#1a2744',
  wineNameColor:   '#1a2744',
  priceColor:      '#1a2744',
  descColor:       '#5a4a3a',
  categorySize:    0.72,
  wineNameSize:    0.96,
  priceSize:       0.9,
  descSize:        0.75,
  accentColor:     '#c9a84c',
  textDarkColor:   '#1a2744',
  textLightColor:  '#f5ede0',
  fontFamily:      "'Playfair Display', serif",
  listPaddingH:    2,
  listPaddingV:    1,
  doubleBg:        false,
  categories: [
    {
      id: 'wcat_rosso', name: 'Vini Rossi',
      items: [
        { id: 'wr1', name: 'Chianti Classico',       description: 'Toscana, Sangiovese',             price: '35€', year: '2020', visible: true },
        { id: 'wr2', name: 'Barolo',                  description: 'Piemonte, Nebbiolo',              price: '65€', year: '2019', visible: true },
        { id: 'wr3', name: 'Primitivo di Manduria',   description: 'Puglia',                          price: '28€', year: '2021', visible: true },
      ],
    },
    {
      id: 'wcat_rosato', name: 'Vini Rosati',
      items: [
        { id: 'wro1', name: "Cerasuolo d'Abruzzo",   description: 'Abruzzo, Montepulciano',          price: '25€', year: '2022', visible: true },
        { id: 'wro2', name: 'Rosato di Salento',      description: 'Puglia, Negramaro',               price: '22€', year: '2022', visible: true },
      ],
    },
    {
      id: 'wcat_bianco', name: 'Vini Bianchi',
      items: [
        { id: 'wb1', name: 'Vermentino di Sardegna', description: 'Sardegna',                        price: '28€', year: '2022', visible: true },
        { id: 'wb2', name: 'Fiano di Avellino',       description: 'Campania',                        price: '30€', year: '2021', visible: true },
        { id: 'wb3', name: 'Pinot Grigio',             description: 'Alto Adige',                      price: '26€', year: '2022', visible: true },
      ],
    },
    {
      id: 'wcat_bollicine', name: 'Bollicine',
      items: [
        { id: 'wbl1', name: 'Prosecco Extra Dry',    description: 'Veneto, Glera',                   price: '28€', year: 'NV',   visible: true },
        { id: 'wbl2', name: 'Franciacorta Brut',      description: 'Lombardia, Chardonnay',           price: '45€', year: 'NV',   visible: true },
      ],
    },
  ],
};

export interface SettingsData {
  title: string;
  logo: string;
  scrollDirection: 'horizontal' | 'vertical';
  doubleBackground: boolean;
  primaryColor: string;
  accentColor: string;
  textColor: string;
  textOpacity: number;
  /** Dish name (portata) color — empty string = inherit textColor */
  itemNameColor: string;
  /** Dish description color — empty string = inherit textColor */
  descColor: string;
  /** Price color — empty string = inherit accentColor */
  priceColor: string;
  /** Section heading / category color — empty string = inherit accentColor */
  categoryColor: string;
  /** Section headings: ANTIPASTI, PRIMI, etc. */
  fontHeading: string;
  /** Page / section main titles: "Componi tu il Menù", "Aggiunte", "Special" */
  fontTitle: string;
  /** Dish names in the menu list */
  fontItemName: string;
  /** Prices */
  fontPrices: string;
  /** Dish descriptions */
  fontItemDesc: string;
  /** General body text: rules, explanations */
  fontBody: string;
  /** Navigation & home page buttons */
  fontButtons: string;
  fontSizeMultiplier: number;
  /** Vignette depth effect on the Aggiunte al Menù page */
  additionsDoubleBg: boolean;
  /** Per-group italic toggle */
  fontHeadingItalic:   boolean;
  fontTitleItalic:     boolean;
  fontItemNameItalic:  boolean;
  fontPricesItalic:    boolean;
  fontItemDescItalic:  boolean;
  fontBodyItalic:      boolean;
  fontButtonsItalic:   boolean;
}

// ---------------------------------------------------------------------------
// Per-page text sizing
// ---------------------------------------------------------------------------
export interface PageTextSettings {
  headingSize: number;   // em 0.8–2.4  — section headings
  itemNameSize: number;  // em 0.7–1.8  — dish names
  itemDescSize: number;  // em 0.6–1.2  — dish descriptions
}

// ---------------------------------------------------------------------------
// Layout settings — controls every visual dimension of the menu pages
// ---------------------------------------------------------------------------
export interface LayoutSettings {
  // ── Cover page ──
  logoPosition: 'top-left' | 'top-center' | 'top-right' | 'hidden';
  logoSize: number;             // px 32–400
  coverTitleSize: number;       // rem 1.5–6
  coverCardMaxWidth: number;    // rem 16–52
  coverCardPaddingH: number;    // rem 1–5
  coverCardPaddingV: number;    // rem 1–4
  coverCardBgOpacity: number;   // 0–70 (%)
  coverCardBorderStyle: 'solid' | 'dashed' | 'double' | 'none';
  coverCardBorderWidth: number; // 1–4
  coverCardRadius: number;      // px 0–24
  // ── All pages ──
  pagePaddingH: number;         // rem 1–8
  pagePaddingV: number;         // rem 1–6
  // ── Per-page text sizes (4 entries: Cover, Menù principale, Aggiunte, Special) ──
  pageText: PageTextSettings[];
  // ── Global typography (apply to all pages) ──
  headingLetterSpacing: number; // em 0.05–0.5
  itemGapPx: number;            // px 8–48
  showPrices: boolean;
  // ── Frames (all pages) ──
  frameBorderStyle: 'solid' | 'dashed' | 'none';
  frameBorderRadius: number;    // px 0–20
  frameBorderOpacity: number;   // % 5–70 — alpha of frame border color
  frameBgOpacity: number;       // % 0–40 — alpha of frame background fill
  accentLineOpacity: number;    // % 5–60 — alpha of thin decorative separator lines
  // ── Navigation ──
  showArrows: boolean;
  showDots: boolean;
  arrowSize: 'sm' | 'md' | 'lg';
  // ── Background images (one per page) ──
  bgImages: { url: string; opacity: number }[];
  // ── Cover rules text ──
  rulesTextSize: number;     // multiplier 0.6–1.8
  /** Extra gap (px) between the cover logo and the locandina card: 0–300, default 0 */
  coverLogoGap: number;
  // ── Cover nav buttons (Aggiungi al Menù / Special) ──
  coverNavBtnPaddingH: number;  // rem 0.4–3, horizontal padding — controls narrowness
  coverNavBtnHeight: number;    // px 28–60, button height
  coverNavBtnBgOpacity: number; // % 0–90, background opacity
}

export interface StoreState {
  menu: MenuData;
  settings: SettingsData;
  footerImages: FooterImage[];
  layout: LayoutSettings;
  homePage: HomePageSettings;
  wineList: WineListState;
  beverages: BeveragesState;
}

// ---------------------------------------------------------------------------
// Defaults
// ---------------------------------------------------------------------------

const defaultMenu: MenuData = {
  labels: defaultLabels,
  rules: [
    '45€ con 3 portate',
    '35€ con 2 portate',
    '20€ con 1 portata (primo o secondo)',
    '15€ una portata solo antipasto',
    'Bevande escluse, Acqua minerale in vetro 3.00€ — coperto 3.00€ — pane extra 1.00€',
  ],
  rulesExplanation:
    'Il menu si intende a persona 1-2-3 portate. Crea il menu che più ti piace e componilo considerando che ogni singolo piatto vale come "portata". Puoi scegliere anche tra più piatti della stessa portata per comporre il tuo menu personalizzato.\n\n(esempio menù 3 portate: 2 primi e un secondo — oppure tre antipasti — ecc. Superate le 3 portate, ogni portata aggiunta in più costa 13€)',
  antipasti: [
    { id: 'a1', name: 'Insalata di mare', description: '', price: '', visible: true },
    { id: 'a2', name: 'Salmone gravlax', description: '', price: '', visible: true },
    { id: 'a3', name: 'Polpette di polpo', description: '', price: '', visible: true },
    { id: 'a4', name: 'Trittico di tonno', description: '', price: '', visible: true },
    { id: 'a5', name: 'Polpette ai 3 pomodori', description: 'su fonduta di formaggio', price: '', visible: true },
    { id: 'a6', name: 'Speck di black Angus', description: 'con pomodorini misticanza e ricotta salata', price: '', visible: true },
  ],
  primi: [
    { id: 'p1', name: 'Aranciotto', description: 'risotto gamberi agrumi e tartare di gambero mantecato con bisque di crostaceo', price: '', visible: true },
    { id: 'p2', name: 'Tagliolini two black', description: 'al nero di seppia con tartare di ricciola e mandorle', price: '', visible: true },
    { id: 'p3', name: 'Kraken', description: 'mezzelune di cacio e pepe con ragù di polpo e peperoni all\'arrabbiata', price: '', visible: true },
    { id: 'p4', name: 'Spaghetti quadrati alle vongole', description: '', price: '', visible: true },
    { id: 'p5', name: 'Ravioli di parmigiana', description: 'con melanzane e ricotta salata', price: '', visible: true },
  ],
  secondi: [
    { id: 's1', name: 'Frittura di seppia, calamari e gamberetti', description: '', price: '', visible: true },
    { id: 's2', name: 'Tagliata di seppia', description: 'su gazpacho e maionese alla salicornia', price: '', visible: true },
    { id: 's3', name: 'Calamaro fritto', description: 'con confettura di cipolla rossa e gel di pomodoro agrodolce', price: '', visible: true },
    { id: 's4', name: 'Tagliata di tonno in crosta di papavero', description: 'con maionese alla soia e gel di pomodoro agrodolce', price: '', visible: true },
    { id: 's5', name: 'Guancia di vitellino brasata', description: '', price: '', visible: true },
    { id: 's6', name: 'Entrecote', description: '', price: '', visible: true },
  ],
  contorni: [
    { id: 'c1', name: 'Patatine Dippers', description: '', price: '5€', visible: true },
    { id: 'c2', name: 'Patate al Forno', description: '', price: '6€', visible: true },
    { id: 'c3', name: 'Verdure alla griglia', description: 'con vinaigrette alla menta', price: '5€', visible: true },
    { id: 'c4', name: 'Caponata di verdure', description: '', price: '5€', visible: true },
    { id: 'c5', name: 'Peperoni arrostiti', description: '', price: '5€', visible: true },
    { id: 'c6', name: 'Insalata mista', description: '', price: '5€', visible: true },
  ],
  dessert: [
    { id: 'd1', name: 'Foresta nera', description: '', price: '', visible: true },
    { id: 'd2', name: 'Tartelletta limone e yuzu', description: '', price: '', visible: true },
    { id: 'd3', name: 'Terramisù', description: '', price: '', visible: true },
    { id: 'd4', name: 'Sorbetto al limone', description: '', price: '', visible: true },
    { id: 'd5', name: 'Sorbetto alla mela verde', description: '', price: '', visible: true },
    { id: 'd6', name: 'Torta tenerina', description: '', price: '', visible: true },
  ],
  menuBaby: [
    { id: 'b1', name: 'Orecchiette al pomodoro', description: '', price: '10€', visible: true },
    { id: 'b2', name: 'Cotoletta e patatine', description: '', price: '10€', visible: true },
    { id: 'b3', name: 'Salsiccia e patatine', description: '', price: '10€', visible: true },
    { id: 'b4', name: 'Crocchette di patate', description: '', price: '9€', visible: true },
  ],
  special: [
    { id: 'sp1', name: 'Tartare di Tonno', description: 'nocciole e zeste di limone', price: '18€', visible: true },
    { id: 'sp2', name: 'Tartare di Salmone', description: 'zeste di limone, arancio, mandorle e salicornia', price: '18€', visible: true },
    { id: 'sp3', name: 'Tartare di Ricciola', description: 'scaglie di mandorle e pomodoro secco', price: '18€', visible: true },
    { id: 'sp4', name: 'Antipasto misto Floga (min. x2)', description: '', price: '35€', visible: true },
    { id: 'sp5', name: 'Scampi e gamberi', description: '', price: '5€ al pz', visible: true },
    { id: 'sp6', name: 'Crudo misto per 2 persone', description: '3 gamberi, 3 scampi e tre mezze tartare', price: '50€', visible: true },
    { id: 'sp7', name: 'Pacchero Regal (min. x2)', description: 'Pacchero Astice e gamberi', price: '55€', visible: true },
    { id: 'sp8', name: 'Piatti del Giorno', description: '', price: '???€', visible: true },
  ],
  specialFooter:
    'I piatti Special possono essere affiancati al menù normale ma non sono soggetti a sconti. Qualora si dovessero affiancare al menù ordinario, lo sconto verrà calcolato solo sulle portate ordinarie. Il pesce crudo è stato abbattuto da noi o comprato direttamente abbattuto, pertanto può essere consumato crudo.',
};

const defaultSettings: SettingsData = {
  title: 'Ristorante Floga',
  logo: '',
  scrollDirection: 'horizontal',
  doubleBackground: true,
  primaryColor: '#1a3a3a',
  accentColor: '#d4a843',
  textColor: '#ffffff',
  textOpacity: 90,
  itemNameColor: '',
  descColor:     '',
  priceColor:    '',
  categoryColor: '',
  fontHeading:  "'Playfair Display', serif",
  fontTitle:    "'Playfair Display', serif",
  fontItemName: "'Playfair Display', serif",
  fontPrices:   "'Playfair Display', serif",
  fontItemDesc: "'Lato', sans-serif",
  fontBody:     "'Lato', sans-serif",
  fontButtons:  "'Playfair Display', serif",
  fontSizeMultiplier: 1,
  additionsDoubleBg: false,
  fontHeadingItalic:   false,
  fontTitleItalic:     false,
  fontItemNameItalic:  true,
  fontPricesItalic:    false,
  fontItemDescItalic:  false,
  fontBodyItalic:      false,
  fontButtonsItalic:   false,
};

const defaultPageText: PageTextSettings = {
  headingSize:  1.5,
  itemNameSize: 1.15,
  itemDescSize: 0.8,
};

export const defaultLayout: LayoutSettings = {
  // Cover
  logoPosition: 'top-left',
  logoSize: 64,
  coverTitleSize: 3.5,
  coverCardMaxWidth: 44,
  coverCardPaddingH: 2,
  coverCardPaddingV: 2,
  coverCardBgOpacity: 20,
  coverCardBorderStyle: 'solid',
  coverCardBorderWidth: 1,
  coverCardRadius: 0,
  // Pages
  pagePaddingH: 3,
  pagePaddingV: 3,
  // Per-page text sizes (Cover, Menù principale, Aggiunte, Allergeni, Special)
  pageText: [
    { ...defaultPageText },
    { ...defaultPageText },
    { ...defaultPageText },
    { ...defaultPageText },
    { ...defaultPageText },
  ],
  // Global typography
  headingLetterSpacing: 0.2,
  itemGapPx: 24,
  showPrices: true,
  // Frames
  frameBorderStyle: 'solid',
  frameBorderRadius: 0,
  frameBorderOpacity: 35,
  frameBgOpacity: 10,
  accentLineOpacity: 20,
  // Navigation
  showArrows: true,
  showDots: true,
  arrowSize: 'md',
  // Background images
  bgImages: [
    { url: '', opacity: 25 },
    { url: '', opacity: 25 },
    { url: '', opacity: 25 },
    { url: '', opacity: 25 },
  ],
  // Cover rules text multiplier
  rulesTextSize: 1,
  coverLogoGap: 0,
  // Cover nav buttons
  coverNavBtnPaddingH: 0.9,
  coverNavBtnHeight: 40,
  coverNavBtnBgOpacity: 38,
};

// ---------------------------------------------------------------------------
// Runtime validation
// ---------------------------------------------------------------------------

function safeMenuSection(value: unknown, fallback: MenuItem[]): MenuItem[] {
  if (!Array.isArray(value)) return fallback;
  const filtered = value
    .filter(
      (item): item is Record<string, unknown> =>
        item !== null &&
        typeof item === 'object' &&
        typeof (item as MenuItem).id === 'string' &&
        typeof (item as MenuItem).name === 'string' &&
        typeof (item as MenuItem).visible === 'boolean',
    )
    .map(item => {
      const rawBox = item.box as Record<string, unknown> | undefined;
      const box: MenuItemBox | undefined =
        rawBox && typeof rawBox === 'object' && typeof rawBox.enabled === 'boolean'
          ? (() => {
              const rawOpacity = typeof rawBox.opacity === 'number' ? rawBox.opacity : 20;
              const opacity    = Number.isFinite(rawOpacity) ? Math.min(100, Math.max(0, rawOpacity)) : 20;
              const rawColor   = typeof rawBox.color === 'string' ? rawBox.color : '#ffffff';
              const color      = /^#[0-9A-Fa-f]{6}$/.test(rawColor) ? rawColor : '#ffffff';
              return { enabled: rawBox.enabled as boolean, color, opacity };
            })()
          : undefined;
      return {
        id:          item.id as string,
        name:        item.name as string,
        description: typeof item.description === 'string' ? item.description : '',
        price:       typeof item.price       === 'string' ? item.price       : '',
        visible:     item.visible as boolean,
        allergens:   Array.isArray(item.allergens)
          ? (item.allergens as unknown[]).filter(x => typeof x === 'string') as string[]
          : undefined,
        box,
      };
    });
  return filtered.length > 0 ? filtered : fallback;
}

function safeFooterImages(value: unknown): FooterImage[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (img): img is Record<string, unknown> =>
        img !== null &&
        typeof img === 'object' &&
        typeof (img as FooterImage).id === 'string' &&
        typeof (img as FooterImage).imageUrl === 'string',
    )
    .map(img => ({
      id:       img.id as string,
      imageUrl: img.imageUrl as string,
      linkUrl:  typeof img.linkUrl  === 'string' ? img.linkUrl  : '',
      altText:  typeof img.altText  === 'string' ? img.altText  : '',
      pages: (() => {
        if (!Array.isArray(img.pages)) return [0, 1, 2, 3];
        const valid = [...new Set(
          (img.pages as unknown[]).filter(p => Number.isInteger(p) && (p as number) >= 0 && (p as number) <= 3) as number[]
        )].sort((a, b) => a - b);
        return valid.length > 0 ? valid : [0, 1, 2, 3];
      })(),
      posX:   (['left', 'center', 'right'] as const).includes(img.posX as 'left') ? img.posX as FooterImage['posX'] : 'center',
      posY:   (['top', 'middle', 'bottom'] as const).includes(img.posY as 'top') ? img.posY as FooterImage['posY'] : 'bottom',
      height: (typeof img.height === 'number' && Number.isFinite(img.height))
                ? Math.min(200, Math.max(24, img.height))
                : 64,
    }));
}

// ---------------------------------------------------------------------------
// safeHomePage hydration
// ---------------------------------------------------------------------------

function safeHomePageButtons(raw: unknown): HomePageButton[] {
  if (!Array.isArray(raw)) return defaultHomePage.buttons.map(b => ({ ...b }));
  return raw
    .filter(b => b !== null && typeof b === 'object' && typeof (b as HomePageButton).id === 'string')
    .map(b => {
      const bi = (b.sectionBgImage && typeof b.sectionBgImage === 'object')
        ? b.sectionBgImage as Record<string, unknown>
        : {};
      return {
        id:          String(b.id),
        mode:        b.mode === 'image' ? 'image' : 'text',
        label:       typeof b.label === 'string' ? b.label : '',
        imageUrl:    typeof b.imageUrl === 'string' ? b.imageUrl : '',
        imageHeight: (typeof b.imageHeight === 'number' && Number.isFinite(b.imageHeight))
                       ? Math.min(200, Math.max(16, b.imageHeight)) : 48,
        targetPageId:    typeof b.targetPageId === 'string' ? b.targetPageId : 'cover',
        visible:         typeof b.visible === 'boolean' ? b.visible : true,
        showFrom:        typeof b.showFrom === 'string' ? b.showFrom : '',
        showTo:          typeof b.showTo   === 'string' ? b.showTo   : '',
        sectionBgImage: {
          url:     typeof bi.url     === 'string' ? bi.url     : '',
          opacity: typeof bi.opacity === 'number' ? Math.min(100, Math.max(0, bi.opacity)) : 25,
        },
        sectionDoubleBg: typeof b.sectionDoubleBg === 'boolean' ? b.sectionDoubleBg : false,
      };
    });
}

function safeHomePage(raw: unknown): HomePageSettings {
  if (raw === null || typeof raw !== 'object') return { ...defaultHomePage, buttons: defaultHomePage.buttons.map(b => ({ ...b })) };
  const r = raw as Record<string, unknown>;
  const bgImage = (r.bgImage && typeof r.bgImage === 'object') ? r.bgImage as Record<string, unknown> : {};
  const safeHAlign = (v: unknown): HomePageSettings['buttonsHAlign'] =>
    v === 'flex-start' || v === 'flex-end' ? v : 'center';
  const safeVAlign = (v: unknown): HomePageSettings['buttonsVAlign'] =>
    v === 'flex-start' || v === 'flex-end' ? v : 'center';
  return {
    enabled:   typeof r.enabled   === 'boolean' ? r.enabled   : defaultHomePage.enabled,
    showLogo:  typeof r.showLogo  === 'boolean' ? r.showLogo  : defaultHomePage.showLogo,
    logoSize:  (typeof r.logoSize === 'number' && Number.isFinite(r.logoSize))
                 ? Math.min(300, Math.max(48, r.logoSize)) : defaultHomePage.logoSize,
    buttonSize:    (typeof r.buttonSize === 'number' && Number.isFinite(r.buttonSize))
                     ? Math.min(2, Math.max(0.7, r.buttonSize)) : defaultHomePage.buttonSize,
    buttonColor:   typeof r.buttonColor === 'string' ? r.buttonColor : defaultHomePage.buttonColor,
    buttonBorderRadius: (typeof r.buttonBorderRadius === 'number' && Number.isFinite(r.buttonBorderRadius))
                          ? Math.min(40, Math.max(0, r.buttonBorderRadius)) : defaultHomePage.buttonBorderRadius,
    buttonBorderWidth:  (typeof r.buttonBorderWidth === 'number' && Number.isFinite(r.buttonBorderWidth))
                          ? Math.min(6, Math.max(1, r.buttonBorderWidth)) : defaultHomePage.buttonBorderWidth,
    buttonTextColor:   typeof r.buttonTextColor   === 'string' ? r.buttonTextColor   : defaultHomePage.buttonTextColor,
    buttonBgColor:     typeof r.buttonBgColor     === 'string' ? r.buttonBgColor     : defaultHomePage.buttonBgColor,
    buttonBorderColor: typeof r.buttonBorderColor === 'string' ? r.buttonBorderColor : defaultHomePage.buttonBorderColor,
    buttonLabelSize:   (typeof r.buttonLabelSize  === 'number' && Number.isFinite(r.buttonLabelSize))
                         ? Math.min(2, Math.max(0.5, r.buttonLabelSize)) : defaultHomePage.buttonLabelSize,
    buttonMaxWidth:    (typeof r.buttonMaxWidth   === 'number' && Number.isFinite(r.buttonMaxWidth))
                         ? Math.min(40, Math.max(8, r.buttonMaxWidth))   : defaultHomePage.buttonMaxWidth,
    buttonMinHeight:   (typeof r.buttonMinHeight  === 'number' && Number.isFinite(r.buttonMinHeight))
                         ? Math.min(120, Math.max(0, r.buttonMinHeight)) : defaultHomePage.buttonMinHeight,
    buttonBgOpacity:   (typeof r.buttonBgOpacity  === 'number' && Number.isFinite(r.buttonBgOpacity))
                         ? Math.min(100, Math.max(0, r.buttonBgOpacity)) : defaultHomePage.buttonBgOpacity,
    buttonsHAlign: safeHAlign(r.buttonsHAlign),
    buttonsVAlign: safeVAlign(r.buttonsVAlign),
    logoGap: (typeof r.logoGap === 'number' && Number.isFinite(r.logoGap))
               ? Math.min(160, Math.max(0, r.logoGap)) : defaultHomePage.logoGap,
    bgImage: {
      url:     typeof bgImage.url     === 'string' ? bgImage.url     : '',
      opacity: typeof bgImage.opacity === 'number' ? Math.min(100, Math.max(0, bgImage.opacity)) : 25,
    },
    buttons: (() => {
      const hydrated = safeHomePageButtons(r.buttons);
      return hydrated.length > 0 ? hydrated : defaultHomePage.buttons.map(b => ({ ...b }));
    })(),
  };
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

interface StoreContextType {
  state: StoreState;
  updateMenu: (updater: (prev: MenuData) => MenuData) => void;
  updateSettings: (updater: (prev: SettingsData) => SettingsData) => void;
  updateFooterImages: (updater: (prev: FooterImage[]) => FooterImage[]) => void;
  updateLayout: (updater: (prev: LayoutSettings) => LayoutSettings) => void;
  updateHomePage: (updater: (prev: HomePageSettings) => HomePageSettings) => void;
  updateWineList: (updater: (prev: WineListState) => WineListState) => void;
  /**
   * Atomically update wineList in React state AND push the full merged state
   * to the server. Avoids the stateRef timing race of updateWineList + saveToServer.
   */
  saveWineListToServer: (updated: WineListState) => Promise<void>;
  updateBeverages: (updater: (prev: BeveragesState) => BeveragesState) => void;
  /** Atomically update beverages in React state AND push to server. */
  saveBeveragesToServer: (updated: BeveragesState) => Promise<void>;
  resetToDefaults: () => void;
  /** Call with the admin password on login; null on logout. */
  setAdminPassword: (pw: string | null) => void;
  /** Signal that the admin settings panel is open (true) or closed (false).
   *  Blocks all background fetches while open so polling never overwrites edits. */
  setAdminPanelOpen: (open: boolean) => void;
  /** Explicitly push current state to the server. Throws on failure. */
  saveToServer: () => Promise<void>;
}

const StoreContext = createContext<StoreContextType | null>(null);

const STORAGE_KEY = 'floga_menu_v2';

// ---------------------------------------------------------------------------
// Raw-state parser — shared by localStorage init and server-fetch hydration
// ---------------------------------------------------------------------------

function parseRawState(parsed: Record<string, unknown>): StoreState {
  const pm = (parsed.menu ?? {}) as Record<string, unknown>;
  const ps = (parsed.settings ?? {}) as Record<string, unknown>;
  const pl = (parsed.layout ?? {}) as Record<string, unknown>;
  const result: StoreState = {
    wineList: defaultWineList,   // filled below after migrations
    beverages: { ...defaultBeverages, categories: defaultBeverages.categories.map(c => ({ ...c, items: c.items.map(it => ({ ...it })) })) }, // filled below
    menu: {
      ...defaultMenu,
      ...pm,
      labels: (typeof pm.labels === 'object' && pm.labels !== null)
        ? { ...defaultLabels, ...(pm.labels as object) }
        : defaultLabels,
      rules: Array.isArray(pm.rules) && pm.rules.length > 0 ? pm.rules as string[] : defaultMenu.rules,
      rulesExplanation: typeof pm.rulesExplanation === 'string' ? pm.rulesExplanation : defaultMenu.rulesExplanation,
      specialFooter:    typeof pm.specialFooter    === 'string' ? pm.specialFooter    : defaultMenu.specialFooter,
      antipasti: safeMenuSection(pm.antipasti, defaultMenu.antipasti),
      primi:     safeMenuSection(pm.primi,     defaultMenu.primi),
      secondi:   safeMenuSection(pm.secondi,   defaultMenu.secondi),
      contorni:  safeMenuSection(pm.contorni,  defaultMenu.contorni),
      dessert:   safeMenuSection(pm.dessert,   defaultMenu.dessert),
      menuBaby:  safeMenuSection(pm.menuBaby,  defaultMenu.menuBaby),
      special:   safeMenuSection(pm.special,   defaultMenu.special),
    },
    settings: { ...defaultSettings, ...ps },
    footerImages: safeFooterImages(parsed.footerImages),
    homePage: (() => {
      const hp = safeHomePage(parsed.homePage);
      if (!parsed._schemaVer) hp.enabled = true;
      if (((parsed._schemaVer as number) ?? 0) < 2) {
        const hasSpecial = hp.buttons.some(b => b.targetPageId === 'special');
        if (!hasSpecial) {
          const menuIdx = hp.buttons.findIndex(b => b.targetPageId === 'cover');
          const newBtn: HomePageButton = { id: 'btn_special', mode: 'text', label: 'Special', imageUrl: '', imageHeight: 48, targetPageId: 'special', visible: true, showFrom: '', showTo: '', sectionBgImage: { url: '', opacity: 25 }, sectionDoubleBg: false };
          if (menuIdx >= 0) hp.buttons.splice(menuIdx + 1, 0, newBtn);
          else hp.buttons.push(newBtn);
        }
      }
      return hp;
    })(),
    layout: (() => {
      const legacyPt: PageTextSettings = {
        headingSize:  typeof pl.headingSize  === 'number' ? pl.headingSize  : defaultPageText.headingSize,
        itemNameSize: typeof pl.itemNameSize === 'number' ? pl.itemNameSize : defaultPageText.itemNameSize,
        itemDescSize: typeof pl.itemDescSize === 'number' ? pl.itemDescSize : defaultPageText.itemDescSize,
      };
      const safePageText = (raw: unknown): PageTextSettings[] => {
        const normEntry = (pt: unknown): PageTextSettings => {
          const p = (pt ?? {}) as Partial<PageTextSettings>;
          return {
            headingSize:  typeof p.headingSize  === 'number' ? p.headingSize  : legacyPt.headingSize,
            itemNameSize: typeof p.itemNameSize === 'number' ? p.itemNameSize : legacyPt.itemNameSize,
            itemDescSize: typeof p.itemDescSize === 'number' ? p.itemDescSize : legacyPt.itemDescSize,
          };
        };
        if (Array.isArray(raw)) return [0, 1, 2, 3, 4].map(i => normEntry(raw[i]));
        return [legacyPt, { ...legacyPt }, { ...legacyPt }, { ...legacyPt }, { ...legacyPt }];
      };
      return {
        ...defaultLayout,
        ...pl,
        pageText: safePageText(pl.pageText),
        bgImages: Array.isArray(pl.bgImages) && pl.bgImages.length >= 4
          ? pl.bgImages.slice(0, 4).map((bg: { url?: string; opacity?: number }) => ({
              url:     typeof bg?.url     === 'string' ? bg.url     : '',
              opacity: typeof bg?.opacity === 'number' ? bg.opacity : 25,
            }))
          : defaultLayout.bgImages,
      };
    })(),
  };
  // v2→v3: auto-detect allergens for items that have none set yet
  if (((parsed._schemaVer as number) ?? 0) < 3) {
    const secs = ['antipasti', 'primi', 'secondi', 'contorni', 'dessert', 'menuBaby', 'special'] as const;
    for (const sec of secs) {
      (result.menu[sec] as MenuItem[]).forEach(item => {
        if (!item.allergens) {
          item.allergens = autoDetectAllergens(item.name + ' ' + item.description);
        }
      });
    }
  }
  // ── Wine list hydration ────────────────────────────────────────────────
  result.wineList = (() => {
    const pw = parsed.wineList;
    if (!pw || typeof pw !== 'object') return defaultWineList;
    const raw = pw as Record<string, unknown>;
    const cats = Array.isArray(raw.categories)
      ? (raw.categories as unknown[])
          .filter(c => c && typeof c === 'object')
          .map(c => {
            const cat = c as Record<string, unknown>;
            return {
              id:   typeof cat.id   === 'string' ? cat.id   : 'wcat_' + Math.random().toString(36).slice(2),
              name: typeof cat.name === 'string' ? cat.name : 'Categoria',
              items: Array.isArray(cat.items)
                ? (cat.items as unknown[]).filter(it => it && typeof it === 'object').map(it => {
                    const item = it as Record<string, unknown>;
                    return {
                      id:          typeof item.id          === 'string'  ? item.id          : 'w_' + Math.random().toString(36).slice(2),
                      name:        typeof item.name        === 'string'  ? item.name        : '',
                      description: typeof item.description === 'string'  ? item.description : '',
                      price:       typeof item.price       === 'string'  ? item.price       : '',
                      year:        typeof item.year        === 'string'  ? item.year        : undefined,
                      visible:     typeof item.visible     === 'boolean' ? item.visible     : true,
                    };
                  })
                : [],
            };
          })
      : defaultWineList.categories;
    const str  = (k: string) => typeof raw[k] === 'string'  ? raw[k] as string  : undefined;
    const num  = (k: string) => typeof raw[k] === 'number'  ? raw[k] as number  : undefined;
    return {
      ...defaultWineList,
      categories:      cats.length > 0 ? cats : defaultWineList.categories,
      coverBgColor:    str('coverBgColor')    ?? defaultWineList.coverBgColor,
      coverTitle:      str('coverTitle')      ?? defaultWineList.coverTitle,
      coverTitleColor: str('coverTitleColor') ?? defaultWineList.coverTitleColor,
      coverLabel:      str('coverLabel')      ?? defaultWineList.coverLabel,
      coverLabelColor: str('coverLabelColor') ?? defaultWineList.coverLabelColor,
      coverLogoUrl:    str('coverLogoUrl')    ?? defaultWineList.coverLogoUrl,
      coverLogoSize:   num('coverLogoSize')   ?? defaultWineList.coverLogoSize,
      listBgColor:     str('listBgColor')     ?? defaultWineList.listBgColor,
      listHeaderColor: str('listHeaderColor') ?? defaultWineList.listHeaderColor,
      categoryColor:   str('categoryColor')   ?? defaultWineList.categoryColor,
      wineNameColor:   str('wineNameColor')   ?? defaultWineList.wineNameColor,
      priceColor:      str('priceColor')      ?? defaultWineList.priceColor,
      descColor:       str('descColor')       ?? defaultWineList.descColor,
      categorySize:    num('categorySize')    ?? defaultWineList.categorySize,
      wineNameSize:    num('wineNameSize')    ?? defaultWineList.wineNameSize,
      priceSize:       num('priceSize')       ?? defaultWineList.priceSize,
      descSize:        num('descSize')        ?? defaultWineList.descSize,
      accentColor:     str('accentColor')     ?? defaultWineList.accentColor,
      textDarkColor:   str('textDarkColor')   ?? defaultWineList.textDarkColor,
      textLightColor:  str('textLightColor')  ?? defaultWineList.textLightColor,
      fontFamily:      str('fontFamily')      ?? defaultWineList.fontFamily,
      listPaddingH:    num('listPaddingH')    ?? defaultWineList.listPaddingH,
      listPaddingV:    num('listPaddingV')    ?? defaultWineList.listPaddingV,
      doubleBg:        typeof raw['doubleBg'] === 'boolean' ? raw['doubleBg'] as boolean : defaultWineList.doubleBg,
    };
  })();

  // ── v4→v5: ensure btn_wines exists and is visible ───────────────────────
  if (((parsed._schemaVer as number) ?? 0) < 5) {
    const winesIdx = result.homePage.buttons.findIndex(b => b.targetPageId === 'wines');
    if (winesIdx >= 0) {
      result.homePage.buttons[winesIdx] = { ...result.homePage.buttons[winesIdx], visible: true };
    } else {
      const specialIdx = result.homePage.buttons.findIndex(b => b.targetPageId === 'special');
      const wineBtn: HomePageButton = { id: 'btn_wines', mode: 'text', label: 'Carta dei Vini', imageUrl: '', imageHeight: 48, targetPageId: 'wines', visible: true, showFrom: '', showTo: '', sectionBgImage: { url: '', opacity: 25 }, sectionDoubleBg: false };
      if (specialIdx >= 0) result.homePage.buttons.splice(specialIdx + 1, 0, wineBtn);
      else result.homePage.buttons.push(wineBtn);
    }
  }

  // ── Beverages hydration ─────────────────────────────────────────────────
  result.beverages = (() => {
    const pb = parsed.beverages;
    if (!pb || typeof pb !== 'object') return { ...defaultBeverages, categories: defaultBeverages.categories.map(c => ({ ...c, items: c.items.map(it => ({ ...it })) })) };
    const raw = pb as Record<string, unknown>;
    const cats: DrinkCategory[] = Array.isArray(raw.categories)
      ? (raw.categories as unknown[])
          .filter(c => c && typeof c === 'object')
          .map(c => {
            const cat = c as Record<string, unknown>;
            return {
              id:   typeof cat.id   === 'string' ? cat.id   : 'bcat_' + Math.random().toString(36).slice(2),
              name: typeof cat.name === 'string' ? cat.name : 'Categoria',
              items: Array.isArray(cat.items)
                ? (cat.items as unknown[]).filter(it => it && typeof it === 'object').map(it => {
                    const item = it as Record<string, unknown>;
                    return {
                      id:          typeof item.id          === 'string'  ? item.id          : 'bev_' + Math.random().toString(36).slice(2),
                      name:        typeof item.name        === 'string'  ? item.name        : '',
                      description: typeof item.description === 'string'  ? item.description : '',
                      price:       typeof item.price       === 'string'  ? item.price       : '',
                      visible:     typeof item.visible     === 'boolean' ? item.visible     : true,
                    };
                  })
                : [],
            };
          })
      : defaultBeverages.categories.map(c => ({ ...c, items: c.items.map(it => ({ ...it })) }));
    const str  = (k: string) => typeof raw[k] === 'string' ? raw[k] as string : undefined;
    const num  = (k: string) => typeof raw[k] === 'number' ? raw[k] as number : undefined;
    return {
      ...defaultBeverages,
      categories:    cats.length > 0 ? cats : defaultBeverages.categories.map(c => ({ ...c, items: c.items.map(it => ({ ...it })) })),
      title:         str('title')         ?? defaultBeverages.title,
      bgColor:       str('bgColor')       ?? defaultBeverages.bgColor,
      accentColor:   str('accentColor')   ?? defaultBeverages.accentColor,
      titleColor:    str('titleColor')    ?? defaultBeverages.titleColor,
      categoryColor: str('categoryColor') ?? defaultBeverages.categoryColor,
      itemNameColor: str('itemNameColor') ?? defaultBeverages.itemNameColor,
      priceColor:    str('priceColor')    ?? defaultBeverages.priceColor,
      descColor:     str('descColor')     ?? defaultBeverages.descColor,
      logoUrl:       str('logoUrl')       ?? defaultBeverages.logoUrl,
      logoSize:      num('logoSize')      ?? defaultBeverages.logoSize,
      titleSize:     num('titleSize')     ?? defaultBeverages.titleSize,
      categorySize:  num('categorySize')  ?? defaultBeverages.categorySize,
      itemNameSize:  num('itemNameSize')  ?? defaultBeverages.itemNameSize,
      priceSize:     num('priceSize')     ?? defaultBeverages.priceSize,
      descSize:      num('descSize')      ?? defaultBeverages.descSize,
      titleFont:    str('titleFont')    ?? defaultBeverages.titleFont,
      categoryFont: str('categoryFont') ?? defaultBeverages.categoryFont,
      itemNameFont: str('itemNameFont') ?? defaultBeverages.itemNameFont,
      priceFont:    str('priceFont')    ?? defaultBeverages.priceFont,
      descFont:     str('descFont')     ?? defaultBeverages.descFont,
      doubleBg:     typeof raw['doubleBg'] === 'boolean' ? raw['doubleBg'] as boolean : defaultBeverages.doubleBg,
    };
  })();

  // ── v6→v7: enable italic for item names (cascades to descriptions) ──────────
  if (((parsed._schemaVer as number) ?? 0) < 7) {
    result.settings.fontItemNameItalic = true;
  }

  // ── v5→v6: ensure btn_drinks is visible as "Cocktail & Bevande" ──────────
  if (((parsed._schemaVer as number) ?? 0) < 6) {
    const drinksIdx = result.homePage.buttons.findIndex(b => b.targetPageId === 'beverages');
    if (drinksIdx >= 0) {
      result.homePage.buttons[drinksIdx] = {
        ...result.homePage.buttons[drinksIdx],
        visible: true,
        label: result.homePage.buttons[drinksIdx].label || 'Cocktail & Bevande',
      };
    } else {
      const winesIdx = result.homePage.buttons.findIndex(b => b.targetPageId === 'wines');
      const bevBtn: HomePageButton = { id: 'btn_drinks', mode: 'text', label: 'Cocktail & Bevande', imageUrl: '', imageHeight: 48, targetPageId: 'beverages', visible: true, showFrom: '', showTo: '', sectionBgImage: { url: '', opacity: 25 }, sectionDoubleBg: false };
      if (winesIdx >= 0) result.homePage.buttons.splice(winesIdx + 1, 0, bevBtn);
      else result.homePage.buttons.push(bevBtn);
    }
  }

  return result;
}

const defaultStoreState = (): StoreState => ({
  menu: defaultMenu,
  settings: defaultSettings,
  footerImages: [],
  layout: defaultLayout,
  homePage: { ...defaultHomePage, buttons: defaultHomePage.buttons.map(b => ({ ...b })) },
  wineList: { ...defaultWineList, categories: defaultWineList.categories.map(c => ({ ...c, items: c.items.map(it => ({ ...it })) })) },
  beverages: { ...defaultBeverages, categories: defaultBeverages.categories.map(c => ({ ...c, items: c.items.map(it => ({ ...it })) })) },
});

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return parseRawState(JSON.parse(saved));
    } catch (e) {
      console.warn('Failed to load menu from localStorage, using defaults:', e);
    }
    return defaultStoreState();
  });

  useEffect(() => {
    const root = document.documentElement;
    const s = state.settings;
    root.style.setProperty('--color-primary', s.primaryColor);
    root.style.setProperty('--color-accent', s.accentColor);
    root.style.setProperty('--color-text', s.textColor);
    root.style.setProperty('--text-opacity', String(s.textOpacity / 100));
    root.style.setProperty('--color-item-name', s.itemNameColor || s.textColor);
    root.style.setProperty('--color-item-desc', s.descColor || s.itemNameColor || s.textColor);
    root.style.setProperty('--color-price',     s.priceColor    || s.accentColor);
    root.style.setProperty('--color-category',  s.categoryColor || s.accentColor);
    root.style.setProperty('--app-font-heading',   s.fontHeading);
    root.style.setProperty('--app-font-title',     s.fontTitle    ?? s.fontHeading);
    root.style.setProperty('--app-font-item-name', s.fontItemName ?? s.fontHeading);
    root.style.setProperty('--app-font-prices',    s.fontPrices   ?? s.fontHeading);
    root.style.setProperty('--app-font-item-desc', s.fontItemName ?? s.fontHeading);
    root.style.setProperty('--app-font-body',      s.fontBody);
    root.style.setProperty('--app-font-buttons',   s.fontButtons  ?? s.fontHeading);
    root.style.setProperty('--app-font-heading-style',   s.fontHeadingItalic   ? 'italic' : 'normal');
    root.style.setProperty('--app-font-title-style',     s.fontTitleItalic     ? 'italic' : 'normal');
    root.style.setProperty('--app-font-item-name-style', s.fontItemNameItalic  ? 'italic' : 'normal');
    root.style.setProperty('--app-font-prices-style',    s.fontPricesItalic    ? 'italic' : 'normal');
    root.style.setProperty('--app-font-item-desc-style', s.fontItemNameItalic  ? 'italic' : 'normal');
    root.style.setProperty('--app-font-body-style',      s.fontBodyItalic      ? 'italic' : 'normal');
    root.style.setProperty('--app-font-buttons-style',   s.fontButtonsItalic   ? 'italic' : 'normal');
    root.style.setProperty('--font-size-multiplier', String(s.fontSizeMultiplier));
    // Derived accent colours with opacity (for borders / backgrounds)
    try {
      const h = s.accentColor;
      const r = parseInt(h.slice(1, 3), 16);
      const g = parseInt(h.slice(3, 5), 16);
      const b = parseInt(h.slice(5, 7), 16);
      root.style.setProperty('--color-accent-rgb', `${r},${g},${b}`);
      root.style.setProperty('--color-accent-10', `rgba(${r},${g},${b},0.10)`);
      root.style.setProperty('--color-accent-20', `rgba(${r},${g},${b},0.20)`);
      root.style.setProperty('--color-accent-30', `rgba(${r},${g},${b},0.30)`);
      root.style.setProperty('--color-accent-50', `rgba(${r},${g},${b},0.50)`);
    } catch { /* ignore invalid hex */ }
  }, [state.settings]);

  // ── Refs ─────────────────────────────────────────────────────────────────
  const adminPasswordRef  = useRef<string | null>(null);
  const stateRef          = useRef(state);
  /**
   * Timestamp (ms) of the most recent local edit made by the user.
   * fetchFromServer skips setState while this is within 60 s to prevent
   * the background poll from overwriting in-progress unsaved edits.
   * Reset to 0 after every successful save so polling resumes normally.
   */
  const lastLocalEditRef  = useRef<number>(0);
  /**
   * True while the admin settings panel is open.
   * All background fetches (poll + visibility-change) are blocked while this
   * is set, so no server update can overwrite in-progress edits regardless of
   * how long the admin spends between keystrokes.
   */
  const adminPanelOpenRef = useRef<boolean>(false);

  // Keep stateRef current so saveToServer can read it without a closure dep
  useEffect(() => { stateRef.current = state; }, [state]);

  // ── Fetch from server (used for mount, polling, and visibility change) ────
  const fetchFromServer = useCallback(() => {
    fetch('/api/menu')
      .then(r => { if (!r.ok) throw new Error('no data'); return r.json(); })
      .then((data: Record<string, unknown> | null) => {
        if (data && typeof data === 'object') {
          // Guard 1: never overwrite state while the admin settings panel is open.
          // This is the primary protection — no timing window, covers all fields.
          if (adminPanelOpenRef.current) return;
          // Guard 2: skip if the user has edited locally in the last 60 s.
          // Protects the brief window after the panel closes before the next save.
          if (Date.now() - lastLocalEditRef.current < 60_000) return;
          setState(parseRawState(data));
        }
      })
      .catch(() => { /* keep current state on network failure */ });
  }, []);

  // ── Hydrate from server on mount (server is source of truth) ─────────────
  useEffect(() => {
    fetchFromServer();
  }, [fetchFromServer]);

  // ── Poll every 30 s so all visitors get chef's updates automatically ──────
  useEffect(() => {
    const id = setInterval(fetchFromServer, 30_000);
    return () => clearInterval(id);
  }, [fetchFromServer]);

  // ── Refetch immediately when the user returns to this tab ─────────────────
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') fetchFromServer();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [fetchFromServer]);

  // ── Persist to localStorage on every change (crash recovery / fast load) ──
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, _schemaVer: 8 }));
    } catch (e) {
      console.warn('localStorage write failed (quota exceeded):', e);
    }
  }, [state]);

  const updateMenu = useCallback((updater: (prev: MenuData) => MenuData) => {
    lastLocalEditRef.current = Date.now();
    setState(prev => ({ ...prev, menu: updater(prev.menu) }));
  }, []);

  const updateSettings = useCallback((updater: (prev: SettingsData) => SettingsData) => {
    lastLocalEditRef.current = Date.now();
    setState(prev => ({ ...prev, settings: updater(prev.settings) }));
  }, []);

  const updateFooterImages = useCallback((updater: (prev: FooterImage[]) => FooterImage[]) => {
    lastLocalEditRef.current = Date.now();
    setState(prev => ({ ...prev, footerImages: updater(prev.footerImages) }));
  }, []);

  const updateLayout = useCallback((updater: (prev: LayoutSettings) => LayoutSettings) => {
    lastLocalEditRef.current = Date.now();
    setState(prev => ({ ...prev, layout: updater(prev.layout) }));
  }, []);

  const updateHomePage = useCallback((updater: (prev: HomePageSettings) => HomePageSettings) => {
    lastLocalEditRef.current = Date.now();
    setState(prev => ({ ...prev, homePage: updater(prev.homePage) }));
  }, []);

  const updateWineList = useCallback((updater: (prev: WineListState) => WineListState) => {
    lastLocalEditRef.current = Date.now();
    setState(prev => ({ ...prev, wineList: updater(prev.wineList) }));
  }, []);

  const resetToDefaults = useCallback(() => {
    lastLocalEditRef.current = Date.now();
    setState({
      menu: defaultMenu, settings: defaultSettings, footerImages: [], layout: defaultLayout,
      homePage: { ...defaultHomePage, buttons: defaultHomePage.buttons.map(b => ({ ...b })) },
      wineList: { ...defaultWineList, categories: defaultWineList.categories.map(c => ({ ...c, items: c.items.map(it => ({ ...it })) })) },
      beverages: { ...defaultBeverages, categories: defaultBeverages.categories.map(c => ({ ...c, items: c.items.map(it => ({ ...it })) })) },
    });
  }, []);

  /** Signal that the admin settings panel is open/closed.
   *  While open, all background fetches are blocked so in-progress edits
   *  are never overwritten by the 30 s poll or a visibility-change refetch.
   */
  const setAdminPanelOpen = useCallback((open: boolean) => {
    adminPanelOpenRef.current = open;
  }, []);

  /** Store the admin password so saveToServer can use it. */
  const setAdminPassword = useCallback((pw: string | null) => {
    adminPasswordRef.current = pw;
  }, []);

  /** Low-level POST helper shared by saveToServer and saveWineListToServer. */
  const postToServer = useCallback(async (payload: string): Promise<void> => {
    const pw = adminPasswordRef.current;
    if (!pw) throw new Error('Non autenticato');
    const r = await fetch('/api/menu', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Password': pw },
      body:    payload,
    });
    if (!r.ok) throw new Error(`Errore server: ${r.status}`);
  }, []);

  /** Explicitly push current state to the server. Throws on failure. */
  const saveToServer = useCallback(async (): Promise<void> => {
    await postToServer(JSON.stringify({ ...stateRef.current, _schemaVer: 8 }));
    lastLocalEditRef.current = 0; // allow polling to resume now that state is saved
  }, [postToServer]);

  /**
   * Atomically update wineList in React state AND push to server.
   * Uses the caller-supplied `updated` object so there is no stateRef timing dependency.
   */
  const saveWineListToServer = useCallback(async (updated: WineListState): Promise<void> => {
    const merged = { ...stateRef.current, wineList: updated, _schemaVer: 8 };
    await postToServer(JSON.stringify(merged));
    lastLocalEditRef.current = 0;
    setState(prev => ({ ...prev, wineList: updated }));
  }, [postToServer]);

  const updateBeverages = useCallback((updater: (prev: BeveragesState) => BeveragesState) => {
    lastLocalEditRef.current = Date.now();
    setState(prev => ({ ...prev, beverages: updater(prev.beverages) }));
  }, []);

  const saveBeveragesToServer = useCallback(async (updated: BeveragesState): Promise<void> => {
    const merged = { ...stateRef.current, beverages: updated, _schemaVer: 8 };
    await postToServer(JSON.stringify(merged));
    lastLocalEditRef.current = 0;
    setState(prev => ({ ...prev, beverages: updated }));
  }, [postToServer]);

  return (
    <StoreContext.Provider value={{ state, updateMenu, updateSettings, updateFooterImages, updateLayout, updateHomePage, updateWineList, saveWineListToServer, updateBeverages, saveBeveragesToServer, resetToDefaults, setAdminPassword, setAdminPanelOpen, saveToServer }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within a StoreProvider');
  return ctx;
}
