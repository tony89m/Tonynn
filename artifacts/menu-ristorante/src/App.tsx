import React, { useState, useEffect, useCallback, useRef } from 'react';
import { StoreProvider, useStore } from './lib/store';
import { PageScrollContext } from './lib/pageScrollContext';
import { PageCover, PageMainMenu, PageAdditions, PageSpecial } from './components/Pages';
import { Navigation } from './components/Navigation';
import { SettingsPanel } from './components/SettingsPanel';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronUp } from 'lucide-react';

const PAGES = [
  { id: 'cover',     component: PageCover },
  { id: 'main',      component: PageMainMenu },
  { id: 'additions', component: PageAdditions },
  { id: 'special',   component: PageSpecial },
] as const;

const EASING: [number, number, number, number] = [0.22, 1, 0.36, 1];

function AppContent() {
  const { state } = useStore();
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection]     = useState(1);
  const [atBottom, setAtBottom]       = useState(false);
  const [atTop, setAtTop]             = useState(true);

  // Reference to the current page's scroll container (registered by each page).
  // Never clear on null: the old page fires registerScrollEl(null) when unmounting
  // AFTER the new page has already registered its element — clearing would break
  // the scroll-to-top button.
  const scrollElRef = useRef<HTMLDivElement | null>(null);
  const registerScrollEl = useCallback((el: HTMLDivElement | null) => {
    if (el !== null) scrollElRef.current = el;
  }, []);

  const { doubleBackground, scrollDirection } = state.settings;
  const isVertical = scrollDirection === 'vertical';

  // Reset scroll-state on every page change; sentinels in the new page will re-fire
  useEffect(() => {
    setAtBottom(false);
    setAtTop(true);
  }, [currentPage]);

  const navigateTo = useCallback(
    (newPage: number) => {
      if (newPage === currentPage) return;
      if (newPage < 0 || newPage >= PAGES.length) return;
      setDirection(newPage > currentPage ? 1 : -1);
      setCurrentPage(newPage);
    },
    [currentPage],
  );

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') navigateTo(currentPage + 1);
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') navigateTo(currentPage - 1);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage, navigateTo]);

  const scrollToTop = useCallback(() => {
    scrollElRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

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

  const CurrentComponent = PAGES[currentPage].component;

  return (
    <PageScrollContext.Provider value={{ setAtBottom, setAtTop, registerScrollEl }}>
      <div
        className={`min-h-[100dvh] w-full overflow-hidden relative ${doubleBackground ? 'double-bg' : ''}`}
        style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-text)' }}
      >
        {/* Background fill */}
        <div className="absolute inset-0 z-0 transition-colors duration-700"
             style={{ backgroundColor: 'var(--color-primary)' }} />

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
            <CurrentComponent />
          </motion.div>
        </AnimatePresence>

        {/* Scroll-to-top button — top-right, appears when scrolled away from top */}
        <AnimatePresence>
          {!atTop && (
            <motion.button
              key="scroll-top"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.22 }}
              onClick={scrollToTop}
              aria-label="Torna in cima"
              className="absolute z-50 flex items-center justify-center rounded-full bg-black/40 text-accent border border-accent/30 hover:bg-black/60 hover:border-accent/60 transition-colors backdrop-blur-sm"
              style={{ top: 20, right: 72, width: 40, height: 40 }}
            >
              <ChevronUp size={20} />
            </motion.button>
          )}
        </AnimatePresence>

        <Navigation
          currentPage={currentPage}
          totalPages={PAGES.length}
          onNavigate={navigateTo}
          atBottom={atBottom}
        />

        <SettingsPanel />
      </div>
    </PageScrollContext.Provider>
  );
}

function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}

export default App;
