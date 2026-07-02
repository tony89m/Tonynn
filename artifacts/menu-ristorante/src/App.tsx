import React, { useState, useEffect } from 'react';
import { StoreProvider, useStore } from './lib/store';
import { PageCover, PageMainMenu, PageAdditions, PageSpecial } from './components/Pages';
import { Navigation } from './components/Navigation';
import { SettingsPanel } from './components/SettingsPanel';
import { AnimatePresence, motion } from 'framer-motion';

const PAGES = [
  { id: 'cover', component: PageCover },
  { id: 'main', component: PageMainMenu },
  { id: 'additions', component: PageAdditions },
  { id: 'special', component: PageSpecial }
];

function AppContent() {
  const { state } = useStore();
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection] = useState(1); // 1 for forward, -1 for backward

  const { doubleBackground, scrollDirection } = state.settings;

  const navigateTo = (newPage: number) => {
    if (newPage === currentPage) return;
    setDirection(newPage > currentPage ? 1 : -1);
    setCurrentPage(newPage);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        if (currentPage < PAGES.length - 1) navigateTo(currentPage + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        if (currentPage > 0) navigateTo(currentPage - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage]);

  // Animation variants
  const isVertical = scrollDirection === 'vertical';
  
  const variants = {
    enter: (dir: number) => ({
      x: isVertical ? 0 : (dir > 0 ? '100%' : '-100%'),
      y: isVertical ? (dir > 0 ? '100%' : '-100%') : 0,
      opacity: 0,
      scale: 0.95
    }),
    center: {
      x: 0,
      y: 0,
      opacity: 1,
      scale: 1,
      transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }
    },
    exit: (dir: number) => ({
      x: isVertical ? 0 : (dir > 0 ? '-50%' : '50%'),
      y: isVertical ? (dir > 0 ? '-50%' : '50%') : 0,
      opacity: 0,
      scale: 0.95,
      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }
    })
  };

  const CurrentComponent = PAGES[currentPage].component;

  return (
    <div className={`min-h-[100dvh] w-full overflow-hidden relative ${doubleBackground ? 'double-bg' : ''}`}>
      
      <div className="absolute inset-0 z-0 bg-background transition-colors duration-1000"></div>

      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={currentPage}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          className="absolute inset-0 z-10 page-content"
        >
          <CurrentComponent />
        </motion.div>
      </AnimatePresence>

      <Navigation 
        currentPage={currentPage} 
        totalPages={PAGES.length} 
        onNavigate={navigateTo} 
      />
      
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
