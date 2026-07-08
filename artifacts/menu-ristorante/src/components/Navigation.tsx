import React from 'react';
import { useStore } from '../lib/store';
import { ChevronLeft, ChevronUp } from 'lucide-react';

interface NavigationProps {
  currentPage: number;
  totalPages: number;
  onNavigate: (page: number) => void;
  /** true when the current page is fully scrolled to the bottom (or has no overflow) */
  atBottom: boolean;
  /** true when the current page is the home/landing page — hides all navigation */
  isHome?: boolean;
  /** true when the current page is the cover page — hides the Sfoglia button (replaced by inline buttons) */
  isCover?: boolean;
  /** true when arrow buttons should be hidden (e.g. cover/additions pages that use custom navigation) */
  hideArrows?: boolean;
}

export function Navigation({ currentPage, totalPages, onNavigate, atBottom, isHome, isCover, hideArrows }: NavigationProps) {
  const { state } = useStore();
  const { scrollDirection } = state.settings;
  const { showArrows, showDots, arrowSize } = state.layout;

  const canGoPrev = currentPage > 0;
  const canGoNext = currentPage < totalPages - 1;

  const handlePrev = () => canGoPrev && onNavigate(currentPage - 1);
  const handleNext = () => canGoNext && onNavigate(currentPage + 1);

  const isVertical = scrollDirection === 'vertical';
  const PrevIcon = isVertical ? ChevronUp : ChevronLeft;

  // Arrows respect user preference AND only appear when scrolled to page bottom
  const arrowsVisible = showArrows && atBottom;

  const btnSize =
    arrowSize === 'sm' ? 36 :
    arrowSize === 'lg' ? 52 : 44;
  const iconCls =
    arrowSize === 'sm' ? 'w-4 h-4' :
    arrowSize === 'lg' ? 'w-7 h-7' : 'w-5 h-5';

  const arrowBtn = (
    onClick: () => void,
    Icon: typeof ChevronLeft,
    label: string,
    enabled: boolean,
  ) => (
    <button
      onClick={onClick}
      aria-label={label}
      style={{
        width: btnSize,
        height: btnSize,
        borderRadius: '50%',
        border: '1px solid rgba(var(--color-accent-rgb, 212,168,67), 0.28)',
        background: 'rgba(0,0,0,0.38)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'opacity 0.35s ease, transform 0.35s ease, background 0.2s',
        opacity: enabled ? 1 : 0,
        transform: enabled ? 'scale(1)' : 'scale(0.72)',
        pointerEvents: enabled ? 'auto' : 'none',
        cursor: enabled ? 'pointer' : 'default',
        flexShrink: 0,
      }}
      onMouseEnter={e => {
        if (enabled) {
          (e.currentTarget as HTMLButtonElement).style.background = 'rgba(var(--color-accent-rgb,212,168,67),0.18)';
          (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.08)';
        }
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,0,0,0.38)';
        (e.currentTarget as HTMLButtonElement).style.transform = enabled ? 'scale(1)' : 'scale(0.72)';
      }}
    >
      <Icon className={`${iconCls} text-accent`} strokeWidth={1.5} />
    </button>
  );

  if (isHome) return null;
  if (!showDots && !arrowsVisible) return null;

  return (
    <div
      className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center"
      style={{
        gap: arrowsVisible && showDots ? '16px' : '0',
        // fade the whole bar in/out with bottom position
        transition: 'opacity 0.4s ease, transform 0.4s ease',
        opacity: atBottom ? 1 : (showDots ? 0.7 : 0),
        transform: atBottom ? 'translateY(0)' : 'translateY(8px)',
      }}
    >
      {/* Prev arrow — only when arrowsVisible and arrows not hidden */}
      {arrowsVisible && !hideArrows && arrowBtn(handlePrev, PrevIcon, 'Pagina precedente', canGoPrev)}

      {/* Dots — always visible if showDots (regardless of atBottom) */}
      {showDots && (
        <div className="flex items-center gap-2.5">
          {Array.from({ length: totalPages }).map((_, idx) => (
            <button
              key={idx}
              onClick={() => onNavigate(idx)}
              aria-label={`Vai alla pagina ${idx + 1}`}
              className="rounded-full transition-all duration-500"
              style={{
                width: currentPage === idx ? 22 : 8,
                height: 8,
                background: currentPage === idx
                  ? 'var(--color-accent)'
                  : 'rgba(var(--color-accent-rgb,212,168,67),0.3)',
                transform: currentPage === idx ? 'scale(1)' : 'scale(0.85)',
              }}
            />
          ))}
        </div>
      )}

      {/* Sfoglia button — replaces the next arrow; visible when at bottom and can go forward.
          Hidden on page 0 (home/landing page) and on the cover page (replaced by inline buttons). */}
      {atBottom && canGoNext && currentPage > 0 && !isCover && (
        <button
          onClick={handleNext}
          aria-label="Pagina successiva"
          style={{
            height: btnSize,
            padding: '0 1.25rem',
            borderRadius: btnSize / 2,
            border: '1px solid rgba(var(--color-accent-rgb,212,168,67),0.38)',
            background: 'rgba(0,0,0,0.38)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'background 0.2s, transform 0.2s',
            flexShrink: 0,
            letterSpacing: '0.2em',
            fontSize: arrowSize === 'sm' ? '0.65rem' : arrowSize === 'lg' ? '0.8rem' : '0.7rem',
            color: 'var(--color-accent)',
            fontFamily: 'var(--app-font-buttons, var(--app-font-heading, serif))',
            textTransform: 'uppercase',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLButtonElement).style.background = 'rgba(var(--color-accent-rgb,212,168,67),0.18)';
            (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.05)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,0,0,0.38)';
            (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
          }}
        >
          Sfoglia
        </button>
      )}
    </div>
  );
}
