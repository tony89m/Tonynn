import React from 'react';
import { MenuItem, useStore } from '../lib/store';

export function MenuSectionHeading({ title }: { title: string }) {
  const { state } = useStore();
  const { headingSize, headingLetterSpacing } = state.layout;

  return (
    <div className="flex items-center justify-center mb-8">
      <div className="h-px bg-accent flex-grow opacity-30" />
      <h2
        className="font-heading text-accent uppercase font-semibold px-6 text-center"
        style={{
          fontSize: `${headingSize}em`,
          letterSpacing: `${headingLetterSpacing}em`,
        }}
      >
        {title}
      </h2>
      <div className="h-px bg-accent flex-grow opacity-30" />
    </div>
  );
}

export function MenuListItem({ item, className = '' }: { item: MenuItem; className?: string }) {
  const { state } = useStore();
  const { itemNameSize, itemDescSize, itemGapPx, showPrices } = state.layout;

  if (!item.visible) return null;

  return (
    <div className={`flex flex-col ${className}`} style={{ marginBottom: `${itemGapPx}px` }}>
      <div className="flex items-baseline w-full">
        <div className="text-accent mr-3 text-xl leading-none font-bold shrink-0">·</div>
        <span
          className="font-heading font-semibold tracking-wide"
          style={{ fontSize: `${itemNameSize}em` }}
        >
          {item.name}
        </span>
        {showPrices && item.price && (
          <>
            <span className="flex-grow border-b-2 border-dotted border-accent/40 mx-3 relative top-[-6px]" />
            <span
              className="font-heading font-bold text-accent whitespace-nowrap pl-1"
              style={{ fontSize: `${itemNameSize * 0.96}em` }}
            >
              {item.price}
            </span>
          </>
        )}
      </div>
      {item.description && (
        <div
          className="pl-6 font-body uppercase tracking-widest leading-relaxed"
          style={{
            fontSize: `${itemDescSize}em`,
            opacity: 'var(--text-opacity)',
            marginTop: '0.35em',
          }}
        >
          {item.description}
        </div>
      )}
    </div>
  );
}
