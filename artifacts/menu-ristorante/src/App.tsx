import React, { useState, useEffect, useCallback, useRef } from 'react';
import { StoreProvider, useStore } from './lib/store';
import { PageCover, PageMainMenu, PageAdditions, PageSpecial } from './components/Pages';
import { Navigation } from './components/Navigation';
import { SettingsPanel } from './components/SettingsPanel';
import { AnimatePresence, motion } from 'framer-motion';

const PAGES = [
  { id: 'cover', component: PageCover },
  { id: 'main', component: PageMainMenu },
  { id: 'additions', component: PageAdditions },
  { id: 'special', component: PageSpecial },
] as const;

const EASING: [number, number, number, number] = [0.22, 1, 0.36, 1];

function AppContent() {
  const { state } = useStore();
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection] = useState(1);
  // true when the current page's scrollable area is at the bottom (or has no scroll)
  const [atBottom, setAtBottom] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { doubleBackground, scrollDirection } = state.settings;
  const isVertical = scrollDirection === 'vertical';

  // Check whether the scroll container is at (or past) the bottom
  const checkAtBottom = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const noScrollNeeded = el.scrollHeight <= el.clientHeight + 4;
    const scrolledToEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 16;
    setAtBottom(noScrollNeeded || scrolledToEnd);
  }, []);

  // On page change: scroll to top, reset atBottom, re-check after paint
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = 0;
    setAtBottom(false);
    const t = setTimeout(checkAtBottom, 120);
    return () => clearTimeout(t);
  }, [currentPage, checkAtBottom]);

  const navigateTo = useCallback(
    (newPage: number) => {
      if (newPage === currentPage) return;
      if (newPage < 0 || newPage >= PAGES.length) return;
      setDirection(newPage > currentPage ? 1 : -1);
      setCurrentPage(newPage);
    },
    [currentPage],
  );

  // Keyboard navigation — respects scroll direction setting
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const forward = isVertical ? 'ArrowDown' : 'ArrowRight';
      const backward = isVertical ? 'ArrowUp' : 'ArrowLeft';

      if (e.key === forward || e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        navigateTo(currentPage + 1);
      } else if (e.key === backward || e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        navigateTo(currentPage - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage, isVertical, navigateTo]);

  // Page transition variants
  const variants = {
    enter: (dir: number) => ({
      x: isVertical ? 0 : dir > 0 ? '100%' : '-100%',
      y: isVertical ? (dir > 0 ? '100%' : '-100%') : 0,
      opacity: 0,
      scale: 0.97,
    }),
    center: {
      x: 0,
      y: 0,
      opacity: 1,
      scale: 1,
      transition: { duration: 0.65, ease: EASING },
    },
    exit: (dir: number) => ({
      x: isVertical ? 0 : dir > 0 ? '-50%' : '50%',
      y: isVertical ? (dir > 0 ? '-50%' : '50%') : 0,
      opacity: 0,
      scale: 0.97,
      transition: { duration: 0.5, ease: EASING },
    }),
  };

  const CurrentComponent = PAGES[currentPage].component;

  return (
    <div
      className={`min-h-[100dvh] w-full overflow-hidden relative ${doubleBackground ? 'double-bg' : ''}`}
      style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-text)' }}
    >
      {/* Background layer */}
      <div
        className="absolute inset-0 z-0 transition-colors duration-700"
        style={{ backgroundColor: 'var(--color-primary)' }}
      />

      {/* Page transitions — this div is the single scroll container for each page */}
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={currentPage}
          ref={scrollRef}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          onScroll={checkAtBottom}
          className="page-content"
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 10,
            overflowY: 'auto',
            overflowX: 'hidden',
          }}
        >
          <CurrentComponent />
        </motion.div>
      </AnimatePresence>

      {/* Navigation arrows + dots */}
      <Navigation
        currentPage={currentPage}
        totalPages={PAGES.length}
        onNavigate={navigateTo}
        atBottom={atBottom}
      />

      {/* Settings gear */}
      <SettingsPanel />
    </div>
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
