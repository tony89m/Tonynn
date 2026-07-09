import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { StoreProvider, useStore } from './lib/store';
import { PageScrollContext } from './lib/pageScrollContext';
import { NavigationContext, resolveTargetPage } from './lib/navigationContext';
import { PageCoverMenu, PageAdditionsAllergens, PageSpecial, PageHome } from './components/Pages';
import { Navigation } from './components/Navigation';
import { SettingsPanel } from './components/SettingsPanel';
import { WineOverlay } from './components/wine/WineOverlay';
import { BeveragesOverlay } from './components/beverages/BeveragesOverlay';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronUp, Home, BookOpen, X } from 'lucide-react';
import { LanguageProvider, useLanguage } from './lib/languageContext';
import { LANGUAGE_FLAGS, LANGUAGE_NAMES } from './lib/translations';
import type { Language, TranslationPayload } from './lib/translations';

// ---------------------------------------------------------------------------
// Language switcher — flag button + dropdown
// ---------------------------------------------------------------------------
function LanguageSwitcher() {
  const { language, setLanguage, isTranslating } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const langs: Language[] = ['it', 'fr', 'es', 'de', 'en'];

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(o => !o)}
        aria-label="Cambia lingua"
        title="Cambia lingua / Change language"
        style={{
          width: 28, height: 28,
          borderRadius: '50%',
          border: '1px solid rgba(var(--color-accent-rgb,212,168,67),0.22)',
          background: open ? 'rgba(var(--color-accent-rgb,212,168,67),0.18)' : 'rgba(0,0,0,0.32)',
          backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
          fontSize: '0.9rem', lineHeight: 1,
          transition: 'background 0.2s',
        }}
      >
        {isTranslating ? (
          <span style={{ fontSize: '0.7rem', animation: 'spin 1s linear infinite', display: 'inline-block' }}>⏳</span>
        ) : (
          LANGUAGE_FLAGS[language]
        )}
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="lang-dropdown"
            initial={{ opacity: 0, y: -6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.15 } }}
            exit={{ opacity: 0, y: -4, scale: 0.95, transition: { duration: 0.12 } }}
            style={{
              position: 'absolute', top: 'calc(100% + 6px)', right: 0,
              background: 'rgba(14,14,14,0.97)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 12,
              padding: 4,
              minWidth: 148,
              zIndex: 200,
              boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
            }}
          >
            {langs.map(lang => (
              <button
                key={lang}
                onClick={() => { setLanguage(lang); setOpen(false); }}
                style={{
                  width: '100%',
                  display: 'flex', alignItems: 'center', gap: 9,
                  padding: '7px 11px',
                  borderRadius: 8,
                  border: 'none',
                  background: language === lang
                    ? 'rgba(var(--color-accent-rgb,212,168,67),0.15)'
                    : 'transparent',
                  cursor: 'pointer',
                  color: language === lang ? 'var(--color-accent)' : 'rgba(255,255,255,0.72)',
                  fontSize: '0.79rem',
                  letterSpacing: '0.04em',
                  textAlign: 'left',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => {
                  if (language !== lang)
                    (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)';
                }}
                onMouseLeave={e => {
                  if (language !== lang)
                    (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                }}
              >
                <span style={{ fontSize: '1.15rem' }}>{LANGUAGE_FLAGS[lang]}</span>
                <span>{LANGUAGE_NAMES[lang]}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const MAIN_PAGES = [
  { id: 'cover',     component: PageCoverMenu },
  { id: 'additions', component: PageAdditionsAllergens },
] as const;

const EASING: [number, number, number, number] = [0.22, 1, 0.36, 1];

function AppContent() {
  const { state } = useStore();
  // Subscribe to language changes — forces the current page component to re-render
  // with translated labels whenever the user switches language.
  const { language, requestTranslation } = useLanguage();

  // Trigger AI translation of all menu content when the user picks a non-Italian language.
  // We intentionally do NOT include `state` in deps: we translate at the moment of language
  // switch using the current menu snapshot, rather than on every admin edit.
  useEffect(() => {
    if (language === 'it') return;
    const { menu, beverages, wineList, homePage } = state;
    const payload: TranslationPayload = {
      menuItems: [
        ...menu.antipasti, ...menu.primi, ...menu.secondi,
        ...menu.contorni, ...menu.dessert, ...menu.menuBaby, ...menu.special,
      ].map(i => ({ id: i.id, name: i.name, description: i.description })),
      bevCategories:  beverages.categories.map(c => ({ id: c.id, name: c.name })),
      bevItems:       beverages.categories.flatMap(c => c.items)
                        .map(i => ({ id: i.id, name: i.name, description: i.description })),
      wineCategories: wineList.categories.map(c => ({ id: c.id, name: c.name })),
      wineItems:      wineList.categories.flatMap(c => c.items)
                        .map(i => ({ id: i.id, name: i.name, description: i.description })),
      homeButtons:     homePage.buttons.map(b => ({ id: b.id, label: b.label })),
      coverRules:      menu.rules,
      coverExplanation: menu.rulesExplanation,
    };
    requestTranslation(payload);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]); // Only re-translate on language switch, not on every store edit
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection]     = useState(1);
  const [atBottom, setAtBottom]       = useState(false);
  const [atTop, setAtTop]             = useState(true);
  const [showSpecial,    setShowSpecial]    = useState(false);
  const [showWines,      setShowWines]      = useState(false);
  const [showBeverages,  setShowBeverages]  = useState(false);

  // Reference to the current page's scroll container (registered by each page).
  // Never clear on null: the old page fires registerScrollEl(null) when unmounting
  // AFTER the new page has already registered its element — clearing would break
  // the scroll-to-top button.
  const scrollElRef = useRef<HTMLDivElement | null>(null);
  // Scroll position memory: saves each page's scrollTop so returning restores position.
  const pageScrollPositions = useRef<Record<number, number>>({});
  const pendingScrollRestore = useRef<number | null>(null);
  const registerScrollEl = useCallback((el: HTMLDivElement | null) => {
    if (el !== null) {
      scrollElRef.current = el;
      // Restore saved scroll position if one is queued for the incoming page
      const saved = pendingScrollRestore.current;
      if (saved !== null) {
        el.scrollTop = saved;
        pendingScrollRestore.current = null;
      }
    }
  }, []);

  const { layout, homePage } = state;
  const { doubleBackground, scrollDirection } = state.settings;
  const isVertical = scrollDirection === 'vertical';

  // Build the full page list dynamically: home page prepended when enabled
  const allPages = useMemo(() => [
    ...(homePage.enabled ? [{ id: 'home', component: PageHome as React.ComponentType }] : []),
    ...MAIN_PAGES.map(p => ({ id: p.id, component: p.component as React.ComponentType })),
  ], [homePage.enabled]);

  // Top-corner buttons are intentionally small so they don't obscure content
  const btnSize  = 28;
  const iconSize = 13;

  // Reset scroll-state on every page change; sentinels in the new page will re-fire
  useEffect(() => {
    setAtBottom(false);
    setAtTop(true);
  }, [currentPage]);

  // Clamp currentPage when page count shrinks (e.g. home page toggled off).
  // Set direction to -1 so the animation doesn't play a forward jump when we
  // land on a lower-indexed page.
  useEffect(() => {
    if (currentPage >= allPages.length) {
      setDirection(-1);
      setCurrentPage(allPages.length - 1);
    }
  }, [allPages.length, currentPage]);

  const navigateTo = useCallback(
    (newPage: number) => {
      if (newPage === currentPage) return;
      if (newPage < 0 || newPage >= allPages.length) return;
      // Save current page's scroll position before leaving
      if (scrollElRef.current) {
        pageScrollPositions.current[currentPage] = scrollElRef.current.scrollTop;
      }
      // Queue restoration of the target page's last known scroll position
      pendingScrollRestore.current = pageScrollPositions.current[newPage] ?? 0;
      setDirection(newPage > currentPage ? 1 : -1);
      setCurrentPage(newPage);
    },
    [currentPage, allPages.length],
  );

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') { setShowSpecial(false); setShowWines(false); setShowBeverages(false); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') navigateTo(currentPage + 1);
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') navigateTo(currentPage - 1);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage, navigateTo, showSpecial]);

  // Shared style for the top-corner nav buttons (small, unobtrusive)
  const navBtnStyle = (_enabled: boolean): React.CSSProperties => ({
    width:  btnSize,
    height: btnSize,
    borderRadius: '50%',
    border: '1px solid rgba(var(--color-accent-rgb,212,168,67),0.22)',
    background: 'rgba(0,0,0,0.32)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'background 0.2s',
    flexShrink: 0,
  });

  const variants = {
    enter: (dir: number) => ({
      x: isVertical ? 0 : dir > 0 ? '100%' : '-100%',
      y: isVertical ? (dir > 0 ? '100%' : '-100%') : 0,
      opacity: 0,
      scale: 0.97,
    }),
    center: {
      x: 0, y: 0, opacity: 1, scale: 1,
      transition: { duration: 0.65, ease: EASING },
    },
    exit: (dir: number) => ({
      x: isVertical ? 0 : dir > 0 ? '-50%' : '50%',
      y: isVertical ? (dir > 0 ? '-50%' : '50%') : 0,
      opacity: 0, scale: 0.97,
      transition: { duration: 0.5, ease: EASING },
    }),
  };

  const CurrentComponent = allPages[currentPage].component;

  // Determine which background image to show:
  // - If on the home page (index 0 when enabled), use homePage.bgImage
  // - Otherwise offset by home-page presence to index into layout.bgImages[0..3]
  const isHomePage = homePage.enabled && currentPage === 0;
  const mainPageBgIdx = homePage.enabled ? currentPage - 1 : currentPage;
  const bgImageUrl = isHomePage
    ? (homePage.bgImage.url || '')
    : (layout.bgImages[mainPageBgIdx]?.url || '');
  const bgImageOpacity = isHomePage
    ? homePage.bgImage.opacity / 100
    : (layout.bgImages[mainPageBgIdx]?.opacity ?? 25) / 100;

  return (
    <PageScrollContext.Provider value={{ setAtBottom, setAtTop, registerScrollEl }}>
      <NavigationContext.Provider value={{ navigateTo, openSpecial: () => setShowSpecial(true), openWines: () => setShowWines(true), openBeverages: () => setShowBeverages(true) }}>
        <div
          className={`min-h-[100dvh] w-full overflow-hidden relative ${doubleBackground ? 'double-bg' : ''}`}
          style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-text)' }}
          data-lang={language}
        >
          {/* Background fill */}
          <div className="absolute inset-0 z-0 transition-colors duration-700"
               style={{ backgroundColor: 'var(--color-primary)' }} />

          {/* Top gradient — soft clearance zone so scrolling text fades
              under the top-corner buttons rather than clipping into them */}
          <div
            aria-hidden="true"
            className="absolute top-0 left-0 right-0 pointer-events-none z-40"
            style={{
              height: 54,
              background: 'linear-gradient(to bottom, var(--color-primary) 0%, transparent 100%)',
            }}
          />

          {/* Page transitions */}
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div
              key={currentPage}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              style={{ position: 'absolute', inset: 0, zIndex: 10 }}
            >
              {/* Per-page background image */}
              {bgImageUrl && (
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute', inset: 0, zIndex: 0,
                    backgroundImage: `url(${bgImageUrl})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    opacity: bgImageOpacity,
                    pointerEvents: 'none',
                  }}
                />
              )}
              <CurrentComponent />
            </motion.div>
          </AnimatePresence>

          {/* Language switcher — always visible on every page state */}
          <div className="absolute z-50" style={{ top: 8, right: 44 }}>
            <LanguageSwitcher />
          </div>

          {/* Top-right nav buttons: home (page 0) + optional cover shortcut + scroll-to-top.
              Appear when not on the first page. Positioned left of the language switcher. */}
          <AnimatePresence>
            {currentPage > 0 && (
              <motion.div
                key="top-nav"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.22 }}
                className="absolute z-50 flex items-center"
                style={{ top: 8, right: 80, gap: 6 }}
              >
                {/* Home — go to first page */}
                <button
                  onClick={() => navigateTo(0)}
                  aria-label="Prima pagina"
                  style={navBtnStyle(true)}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLButtonElement).style.background = 'rgba(var(--color-accent-rgb,212,168,67),0.18)';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,0,0,0.38)';
                  }}
                >
                  <Home size={iconSize} className="text-accent" strokeWidth={1.5} />
                </button>

                {/* Cover shortcut — only when home page is enabled and we're past the cover */}
                {homePage.enabled && currentPage > 1 && (
                  <button
                    onClick={() => navigateTo(1)}
                    aria-label="Vai al Menù"
                    style={navBtnStyle(true)}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLButtonElement).style.background = 'rgba(var(--color-accent-rgb,212,168,67),0.18)';
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,0,0,0.38)';
                    }}
                  >
                    <BookOpen size={iconSize} className="text-accent" strokeWidth={1.5} />
                  </button>
                )}

                {/* Scroll to top of current page */}
                <button
                  onClick={() => scrollElRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
                  aria-label="Torna in cima"
                  style={navBtnStyle(true)}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLButtonElement).style.background = 'rgba(var(--color-accent-rgb,212,168,67),0.18)';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,0,0,0.38)';
                  }}
                >
                  <ChevronUp size={iconSize} className="text-accent" strokeWidth={1.5} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Chiudi button — Additions page only, stays fixed while page scrolls */}
          <AnimatePresence>
            {allPages[currentPage]?.id === 'additions' && (
              <motion.button
                key="chiudi-additions"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1, transition: { duration: 0.22 } }}
                exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.18 } }}
                onClick={() => navigateTo(resolveTargetPage('cover', homePage.enabled))}
                aria-label="Chiudi"
                className="absolute z-50 flex items-center gap-1.5"
                style={{
                  top: 8, left: 10,
                  padding: '4px 10px 4px 6px',
                  borderRadius: 99,
                  border: '1px solid rgba(var(--color-accent-rgb,212,168,67),0.22)',
                  background: 'rgba(0,0,0,0.32)',
                  backdropFilter: 'blur(8px)',
                  cursor: 'pointer',
                  color: 'var(--color-accent)',
                  fontSize: '0.7rem',
                  letterSpacing: '0.12em',
                  fontFamily: 'var(--app-font-buttons)',
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(var(--color-accent-rgb,212,168,67),0.18)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,0,0,0.32)'; }}
              >
                <X size={11} strokeWidth={2} />
                <span className="uppercase tracking-widest">Chiudi</span>
              </motion.button>
            )}
          </AnimatePresence>

          <Navigation
            currentPage={currentPage}
            totalPages={allPages.length}
            onNavigate={navigateTo}
            atBottom={atBottom}
            isHome={allPages[currentPage]?.id === 'home'}
            isCover={allPages[currentPage]?.id === 'cover'}
            hideArrows={allPages[currentPage]?.id === 'cover' || allPages[currentPage]?.id === 'additions'}
          />

          {/* Special page overlay — slides up from bottom, independent of main flow */}
          <AnimatePresence>
            {showSpecial && (
              <motion.div
                key="special-overlay"
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1, transition: { duration: 0.55, ease: EASING } }}
                exit={{ y: '100%', opacity: 0, transition: { duration: 0.4, ease: EASING } }}
                className="absolute inset-0 z-[60]"
                style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-text)' }}
              >
                {/* Top gradient same as main pages */}
                <div
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 pointer-events-none z-10"
                  style={{
                    height: 54,
                    background: 'linear-gradient(to bottom, var(--color-primary) 0%, transparent 100%)',
                  }}
                />
                {/* Close button — top-left corner */}
                <button
                  onClick={() => setShowSpecial(false)}
                  aria-label="Chiudi Special"
                  className="absolute z-50 flex items-center gap-1.5"
                  style={{
                    top: 8, left: 10,
                    padding: '4px 10px 4px 6px',
                    borderRadius: 99,
                    border: '1px solid rgba(var(--color-accent-rgb,212,168,67),0.22)',
                    background: 'rgba(0,0,0,0.32)',
                    backdropFilter: 'blur(8px)',
                    cursor: 'pointer',
                    color: 'var(--color-accent)',
                    fontSize: '0.7rem',
                    letterSpacing: '0.12em',
                    fontFamily: 'var(--app-font-buttons)',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(var(--color-accent-rgb,212,168,67),0.18)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,0,0,0.32)'; }}
                >
                  <X size={11} strokeWidth={2} />
                  <span className="uppercase tracking-widest">Chiudi</span>
                </button>
                <PageSpecial />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Wine list overlay — slides up from bottom */}
          <AnimatePresence>
            {showWines && (
              <motion.div
                key="wine-overlay"
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1, transition: { duration: 0.55, ease: EASING } }}
                exit={{ y: '100%', opacity: 0, transition: { duration: 0.4, ease: EASING } }}
                className="absolute inset-0 z-[60]"
              >
                <WineOverlay onClose={() => setShowWines(false)} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Beverages overlay — slides up from bottom */}
          <AnimatePresence>
            {showBeverages && (
              <motion.div
                key="beverages-overlay"
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1, transition: { duration: 0.55, ease: EASING } }}
                exit={{ y: '100%', opacity: 0, transition: { duration: 0.4, ease: EASING } }}
                className="absolute inset-0 z-[60]"
              >
                <BeveragesOverlay onClose={() => setShowBeverages(false)} />
              </motion.div>
            )}
          </AnimatePresence>

          <SettingsPanel />
        </div>
      </NavigationContext.Provider>
    </PageScrollContext.Provider>
  );
}

function App() {
  return (
    <StoreProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </StoreProvider>
  );
}

export default App;
