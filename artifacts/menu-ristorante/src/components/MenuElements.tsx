import React from 'react';
import { MenuItem, useStore } from '../lib/store';
import { useLanguage } from '../lib/languageContext';

function hexToRgba(hex: string, alpha: number): string {
  const h = (hex ?? '').replace('#', '');
  if (!/^[0-9A-Fa-f]{6}$/.test(h)) return `rgba(255,255,255,${alpha})`;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const a = Number.isFinite(alpha) ? Math.min(1, Math.max(0, alpha)) : 0;
  return `rgba(${r},${g},${b},${a})`;
}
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
        className="font-heading uppercase font-semibold px-6 text-center"
        style={{
          color: 'var(--color-category)',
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

  const { translatedContent } = useLanguage();
  const tItem = translatedContent?.menuItems[item.id];
  const displayName = tItem?.name || item.name;
  const displayDesc = tItem !== undefined ? tItem.description : item.description;

  if (!item.visible) return null;

  const box = item.box?.enabled ? item.box : null;
  const boxStyle: React.CSSProperties = box
    ? {
        background:   hexToRgba(box.color, box.opacity / 100),
        borderRadius: 10,
        padding:      '10px 14px',
      }
    : {};

  return (
    <div
      className={`flex flex-col ${className}`}
      style={{ marginBottom: `${itemGapPx}px`, ...boxStyle }}
    >
      <div className="flex items-baseline w-full">
        <div className="text-accent mr-3 text-xl leading-none font-bold shrink-0">·</div>
        <span
          className="font-item-name font-semibold tracking-wide"
          style={{ fontSize: `${itemNameSize}em`, color: 'var(--color-item-name)' }}
        >
          {displayName}
        </span>
        {showPrices && item.price && (
          <>
            <span className="flex-grow border-b-2 border-dotted border-accent/40 mx-3 relative top-[-6px]" />
            <span
              className="font-prices font-bold whitespace-nowrap pl-1"
              style={{ fontSize: `${itemNameSize * 0.96}em`, color: 'var(--color-price)' }}
            >
              {item.price}
            </span>
          </>
        )}
      </div>
      {displayDesc && (
        <div
          className="pl-6 font-item-desc leading-relaxed"
          style={{
            fontSize: `${itemDescSize}em`,
            color: 'var(--color-item-desc)',
            opacity: 'var(--text-opacity)',
            marginTop: '0.35em',
          }}
        >
          {displayDesc}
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
