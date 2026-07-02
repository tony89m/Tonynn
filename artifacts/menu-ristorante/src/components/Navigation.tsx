import React from 'react';
import { useStore } from '../lib/store';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

interface NavigationProps {
  currentPage: number;
  totalPages: number;
  onNavigate: (page: number) => void;
}

export function Navigation({ currentPage, totalPages, onNavigate }: NavigationProps) {
  const { state } = useStore();
  const { scrollDirection } = state.settings;

  const canGoPrev = currentPage > 0;
  const canGoNext = currentPage < totalPages - 1;

  const handlePrev = () => canGoPrev && onNavigate(currentPage - 1);
  const handleNext = () => canGoNext && onNavigate(currentPage + 1);

  const isVertical = scrollDirection === 'vertical';

  const PrevIcon = isVertical ? ChevronUp : ChevronLeft;
  const NextIcon = isVertical ? ChevronDown : ChevronRight;

  return (
    <>
      {/* Right side arrows */}
      <div className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 flex flex-col gap-4 z-50">
        <button
          onClick={handlePrev}
          className={`p-3 rounded-full border border-accent/30 bg-background/50 backdrop-blur transition-all duration-500 ease-out hover:bg-accent/20 hover:scale-110 hover:border-accent ${
            canGoPrev ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8 pointer-events-none'
          }`}
          aria-label="Previous Page"
        >
          <PrevIcon className="w-6 h-6 text-accent" strokeWidth={1.5} />
        </button>
        <button
          onClick={handleNext}
          className={`p-3 rounded-full border border-accent/30 bg-background/50 backdrop-blur transition-all duration-500 ease-out hover:bg-accent/20 hover:scale-110 hover:border-accent ${
            canGoNext ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8 pointer-events-none'
          }`}
          aria-label="Next Page"
        >
          <NextIcon className="w-6 h-6 text-accent" strokeWidth={1.5} />
        </button>
      </div>

      {/* Bottom dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 z-50">
        {Array.from({ length: totalPages }).map((_, idx) => (
          <button
            key={idx}
            onClick={() => onNavigate(idx)}
            className={`w-2.5 h-2.5 rounded-full transition-all duration-500 ${
              currentPage === idx ? 'bg-accent scale-125' : 'bg-accent/30 hover:bg-accent/60'
            }`}
            aria-label={`Go to page ${idx + 1}`}
          />
        ))}
      </div>
    </>
  );
}
