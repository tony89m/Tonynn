import React from 'react';
import { MenuItem, useStore } from '../lib/store';
import { ALLERGENS } from '../lib/allergens';
import { ALLERGEN_ICON_MAP } from '../lib/allergen-icons';

export function MenuSectionHeading({
  title,
  pageIndex = 0,
}: {
  title: string;
  pageIndex?: number;
}) {
  const { state } = useStore();
  const { headingLetterSpacing, pageText } = state.layout;
  const pt = pageText[pageIndex] ?? pageText[0];

  return (
    <div className="flex items-center justify-center mb-8">
      <div className="h-px bg-accent flex-grow opacity-30" />
      <h2
        className="font-heading text-accent uppercase font-semibold px-6 text-center"
        style={{
          fontSize: `${pt.headingSize}em`,
          letterSpacing: `${headingLetterSpacing}em`,
        }}
      >
        {title}
      </h2>
      <div className="h-px bg-accent flex-grow opacity-30" />
    </div>
  );
}

export function MenuListItem({
  item,
  className = '',
  pageIndex = 0,
}: {
  item: MenuItem;
  className?: string;
  pageIndex?: number;
}) {
  const { state } = useStore();
  const { itemGapPx, showPrices, pageText } = state.layout;
  const pt = pageText[pageIndex] ?? pageText[0];
  const { itemNameSize, itemDescSize } = pt;

  if (!item.visible) return null;

  return (
    <div className={`flex flex-col ${className}`} style={{ marginBottom: `${itemGapPx}px` }}>
      <div className="flex items-baseline w-full">
        <div className="text-accent mr-3 text-xl leading-none font-bold shrink-0">·</div>
        <span
          className="font-item-name font-semibold tracking-wide"
          style={{ fontSize: `${itemNameSize}em` }}
        >
          {item.name}
        </span>
        {showPrices && item.price && (
          <>
            <span className="flex-grow border-b-2 border-dotted border-accent/40 mx-3 relative top-[-6px]" />
            <span
              className="font-prices font-bold text-accent whitespace-nowrap pl-1"
              style={{ fontSize: `${itemNameSize * 0.96}em` }}
            >
              {item.price}
            </span>
          </>
        )}
      </div>
      {item.description && (
        <div
          className="pl-6 font-item-desc uppercase tracking-widest leading-relaxed"
          style={{
            fontSize: `${itemDescSize}em`,
            opacity: 'var(--text-opacity)',
            marginTop: '0.35em',
          }}
        >
          {item.description}
        </div>
      )}
      {(item.allergens?.length ?? 0) > 0 && (
        <div className="pl-6 flex flex-wrap gap-1 mt-1">
          {(item.allergens ?? []).map(aid => {
            const def   = ALLERGENS.find(a => a.id === aid);
            const entry = ALLERGEN_ICON_MAP[aid];
            if (!def) return null;
            const Icon = entry?.Icon;
            return (
              <div
                key={aid}
                title={def.label}
                style={{
                  width:          20,
                  height:         20,
                  borderRadius:   '50%',
                  background:     entry?.bgColor ?? 'rgba(212,168,67,0.5)',
                  display:        'flex',
                  alignItems:     'center',
                  justifyContent: 'center',
                  flexShrink:     0,
                }}
              >
                {Icon ? <Icon size={12} /> : (
                  <span style={{ fontFamily: 'monospace', fontSize: '0.42rem', fontWeight: 800, color: 'white', letterSpacing: '0.02em' }}>
                    {def.code}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
