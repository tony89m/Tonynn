import React, { useState, useEffect, useCallback } from 'react';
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

  const { doubleBackground, scrollDirection } = state.settings;
  const isVertical = scrollDirection === 'vertical';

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
      // Ignore when typing in an input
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

      {/* Page transitions */}
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={currentPage}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          className="page-content"
          style={{ position: 'absolute', inset: 0, zIndex: 10 }}
        >
          <CurrentComponent />
        </motion.div>
      </AnimatePresence>

      {/* Navigation arrows + dots */}
      <Navigation
        currentPage={currentPage}
        totalPages={PAGES.length}
        onNavigate={navigateTo}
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
