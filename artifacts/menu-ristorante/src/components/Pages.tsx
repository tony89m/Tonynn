import React, { useRef, useEffect, useContext, useCallback } from 'react';
import { useStore, FooterImage, LayoutSettings } from '../lib/store';
import { PageScrollContext } from '../lib/pageScrollContext';
import { TriangleLogo } from './TriangleLogo';
import { MenuListItem, MenuSectionHeading } from './MenuElements';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function hexToRgba(hex: string, alpha: number): string {
  const isValid = /^#[0-9a-fA-F]{6}$/.test(hex);
  if (!isValid) return `rgba(212,168,67,${alpha})`;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function coverCardBorderValue(layout: LayoutSettings, accentHex: string): string {
  if (layout.coverCardBorderStyle === 'none') return 'none';
  return `${layout.coverCardBorderWidth}px ${layout.coverCardBorderStyle} ${hexToRgba(accentHex, layout.frameBorderOpacity / 100)}`;
}

function frameBorderValue(layout: LayoutSettings, accentHex: string): string {
  if (layout.frameBorderStyle === 'none') return 'none';
  return `1px ${layout.frameBorderStyle} ${hexToRgba(accentHex, layout.frameBorderOpacity / 100)}`;
}

// ---------------------------------------------------------------------------
// Scroll sentinels — IntersectionObserver, event-driven, no timers
// ---------------------------------------------------------------------------

/** Invisible 1px element at the TOP of every page.
 *  When visible → at top (not scrolled). Triggers setAtTop. */
function TopSentinel() {
  const { setAtTop } = useContext(PageScrollContext);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setAtTop(entry.isIntersecting),
      { threshold: 0, rootMargin: '0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [setAtTop]);
  return <div ref={ref} aria-hidden="true" style={{ height: 1, flexShrink: 0 }} />;
}

/** Invisible 1px element at the BOTTOM of every page.
 *  When visible → at bottom. Triggers setAtBottom.
 *  rootMargin bottom=80px triggers slightly before reaching the last pixel. */
function BottomSentinel() {
  const { setAtBottom } = useContext(PageScrollContext);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setAtBottom(entry.isIntersecting),
      { threshold: 0, rootMargin: '0px 0px 80px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [setAtBottom]);
  return <div ref={ref} aria-hidden="true" style={{ height: 1, flexShrink: 0 }} />;
}

/** Every page wraps its root div with this hook to register the scroll container. */
function usePageScrollRef() {
  const { registerScrollEl } = useContext(PageScrollContext);
  return useCallback(
    (el: HTMLDivElement | null) => registerScrollEl(el),
    [registerScrollEl],
  );
}

// ---------------------------------------------------------------------------
// Footer images strip
// ---------------------------------------------------------------------------
function FooterImages({ images }: { images: FooterImage[] }) {
  const visible = images.filter(img => img.imageUrl.trim());
  if (visible.length === 0) return null;
  return (
    <div className="absolute bottom-0 left-0 right-0 z-20 flex justify-center items-end gap-4 px-8 pb-2 pointer-events-none">
      {visible.map(img => {
        const inner = (
          <img
            src={img.imageUrl}
            alt={img.altText || ''}
            className="h-16 md:h-20 object-contain rounded opacity-80 hover:opacity-100 transition-opacity"
            onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        );
        return (
          <div key={img.id} className="pointer-events-auto">
            {img.linkUrl
              ? <a href={img.linkUrl} target="_blank" rel="noopener noreferrer">{inner}</a>
              : inner}
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Logo helper
// ---------------------------------------------------------------------------
function PageLogo({ size }: { size: number }) {
  const { state } = useStore();
  if (state.settings.logo) {
    return (
      <img src={state.settings.logo} alt="Logo"
           style={{ width: size, height: size }} className="object-contain" />
    );
  }
  return <TriangleLogo style={{ width: size, height: size }} color="var(--color-accent)" />;
}

// ---------------------------------------------------------------------------
// Page 0 — Cover / Rules
// ---------------------------------------------------------------------------
export function PageCover() {
  const { state } = useStore();
  const { menu, settings, footerImages, layout } = state;
  const accent      = settings.accentColor;
  const hasLogo     = layout.logoPosition !== 'hidden';
  const reservedTop = hasLogo ? layout.logoSize + 28 : 0;
  const cardBorder  = coverCardBorderValue(layout, accent);
  const rootRef     = usePageScrollRef();

  return (
    <div ref={rootRef} className="w-full h-full flex flex-col overflow-y-auto relative">
      <TopSentinel />

      {hasLogo && (
        <div
          className="absolute z-10"
          style={{
            top: 20,
            ...(layout.logoPosition === 'top-left'   && { left: 20 }),
            ...(layout.logoPosition === 'top-center' && { left: '50%', transform: 'translateX(-50%)' }),
            ...(layout.logoPosition === 'top-right'  && { right: 20 }),
          }}
        >
          <PageLogo size={layout.logoSize} />
        </div>
      )}

      <div
        className="flex-grow flex flex-col items-center justify-center"
        style={{
          paddingLeft:   `${layout.pagePaddingH}rem`,
          paddingRight:  `${layout.pagePaddingH}rem`,
          paddingTop:    `${Math.max(reservedTop, layout.pagePaddingV * 16)}px`,
          paddingBottom: `${layout.pagePaddingV + 4}rem`,
        }}
      >
        <div
          className="w-full backdrop-blur-sm"
          style={{
            padding:      `${layout.coverCardPaddingV}rem ${layout.coverCardPaddingH}rem`,
            background:   `rgba(0,0,0,${layout.coverCardBgOpacity / 100})`,
            border:       cardBorder,
            borderRadius: `${layout.coverCardRadius}px`,
          }}
        >
          <h2
            className="font-heading text-accent uppercase text-center"
            style={{
              fontSize:      `${layout.headingSize * 0.8}em`,
              letterSpacing: `${layout.headingLetterSpacing}em`,
              marginBottom:  `${layout.coverCardPaddingV * 0.6}rem`,
            }}
          >
            Componi tu il menù
          </h2>

          <ul style={{ marginBottom: `${layout.coverCardPaddingV * 0.5}rem` }}>
            {menu.rules.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-3" style={{ marginBottom: '0.6em' }}>
                <span className="text-accent font-bold shrink-0 text-lg leading-snug">·</span>
                <span className="font-body leading-snug"
                      style={{ fontSize: `${layout.itemNameSize * 0.88}em`, opacity: 'var(--text-opacity)' }}>
                  {rule}
                </span>
              </li>
            ))}
          </ul>

          <div className="w-full"
               style={{ height: 1, background: hexToRgba(accent, layout.accentLineOpacity / 100),
                        marginBottom: `${layout.coverCardPaddingV * 0.5}rem` }} />

          <p className="font-body leading-relaxed text-center whitespace-pre-line"
             style={{ opacity: 'var(--text-opacity)', fontSize: `${layout.itemDescSize * 0.9}em` }}>
            {menu.rulesExplanation}
          </p>
        </div>
      </div>

      <FooterImages images={footerImages} />
      <BottomSentinel />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page 1 — Menù Principale
// ---------------------------------------------------------------------------
export function PageMainMenu() {
  const { state } = useStore();
  const { menu, settings, footerImages, layout } = state;
  const accent  = settings.accentColor;
  const rootRef = usePageScrollRef();

  const outerPad: React.CSSProperties = {
    paddingLeft:   `${layout.pagePaddingH}rem`,
    paddingRight:  `${layout.pagePaddingH}rem`,
    paddingTop:    `${layout.pagePaddingV}rem`,
    paddingBottom: `${layout.pagePaddingV + 2}rem`,
  };

  return (
    <div ref={rootRef} className="w-full h-full flex flex-col overflow-y-auto relative" style={outerPad}>
      <TopSentinel />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 flex-grow">
        {/* Left column */}
        <div className="flex flex-col gap-10">
          <div>
            <MenuSectionHeading title="Antipasti" />
            {menu.antipasti.map(item => <MenuListItem key={item.id} item={item} />)}
          </div>
          <div>
            <MenuSectionHeading title="Primi" />
            {menu.primi.map(item => <MenuListItem key={item.id} item={item} />)}
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-10">
          <div>
            <MenuSectionHeading title="Secondi" />
            {menu.secondi.map(item => <MenuListItem key={item.id} item={item} />)}
          </div>

          {/* Pricing recap */}
          <div
            className="mt-auto"
            style={{
              border:       `1px solid ${hexToRgba(accent, layout.frameBorderOpacity / 100)}`,
              padding:      `${layout.pagePaddingV * 0.6}rem ${layout.pagePaddingH * 0.5}rem`,
              background:   `rgba(0,0,0,${layout.frameBgOpacity / 100})`,
              borderRadius: `${layout.frameBorderRadius}px`,
            }}
          >
            <h3 className="font-heading text-accent uppercase text-center"
                style={{
                  fontSize:      `${layout.headingSize * 0.65}em`,
                  letterSpacing: `${layout.headingLetterSpacing}em`,
                  marginBottom:  `${layout.itemGapPx * 0.25}px`,
                }}>
              Componi tu il menù
            </h3>
            <ul className="font-body" style={{ opacity: 'var(--text-opacity)', fontSize: `${layout.itemDescSize}em` }}>
              {menu.rules.slice(0, 4).map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2" style={{ marginBottom: '0.5em' }}>
                  <span className="text-accent font-bold shrink-0">·</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <FooterImages images={footerImages} />
      <BottomSentinel />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page 2 — Aggiunte al Menù
// ---------------------------------------------------------------------------
export function PageAdditions() {
  const { state } = useStore();
  const { menu, settings, footerImages, layout } = state;
  const accent      = settings.accentColor;
  const frameBorder = frameBorderValue(layout, accent);
  const rootRef     = usePageScrollRef();

  const outerPad: React.CSSProperties = {
    paddingLeft:   `${layout.pagePaddingH}rem`,
    paddingRight:  `${layout.pagePaddingH}rem`,
    paddingTop:    `${layout.pagePaddingV}rem`,
    paddingBottom: `${layout.pagePaddingV + 2}rem`,
  };

  const frameStyle: React.CSSProperties = {
    border:           frameBorder,
    borderRadius:     `${layout.frameBorderRadius}px`,
    padding:          `${layout.pagePaddingV * 0.6}rem ${layout.pagePaddingH * 0.4}rem`,
    background:       `rgba(0,0,0,${layout.frameBgOpacity / 100})`,
    position:         'relative',
  };

  const frameHeadingStyle: React.CSSProperties = {
    position:        'absolute',
    top:             0,
    left:            '50%',
    transform:       'translate(-50%, -50%)',
    backgroundColor: 'var(--color-primary)',
    padding:         '0 1.5rem',
  };

  return (
    <div ref={rootRef} className="w-full h-full flex flex-col overflow-y-auto relative" style={outerPad}>
      <TopSentinel />

      <div className="text-center" style={{ marginBottom: `${layout.pagePaddingV * 0.8}rem` }}>
        <h1 className="font-heading text-accent uppercase inline-block"
            style={{
              fontSize:      `${layout.headingSize * 1.1}em`,
              letterSpacing: `${layout.headingLetterSpacing}em`,
              borderBottom:  `1px solid ${hexToRgba(accent, layout.accentLineOpacity / 100)}`,
              paddingBottom: '0.35em',
              paddingLeft:   `${layout.pagePaddingH * 0.4}rem`,
              paddingRight:  `${layout.pagePaddingH * 0.4}rem`,
            }}>
          Aggiunte al Menù
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 flex-grow">
        {/* Left column */}
        <div className="flex flex-col gap-10">
          <div style={frameStyle}>
            <div style={frameHeadingStyle}>
              <h2 className="font-heading text-accent uppercase"
                  style={{ fontSize: `${layout.headingSize * 0.85}em`, letterSpacing: `${layout.headingLetterSpacing}em` }}>
                Contorni
              </h2>
            </div>
            <div style={{ marginTop: `${layout.itemGapPx * 0.3}px` }}>
              {menu.contorni.map(item => <MenuListItem key={item.id} item={item} />)}
            </div>
          </div>

          <div style={frameStyle}>
            <div style={frameHeadingStyle}>
              <h2 className="font-heading text-accent uppercase"
                  style={{ fontSize: `${layout.headingSize * 0.85}em`, letterSpacing: `${layout.headingLetterSpacing}em` }}>
                Menu Baby
              </h2>
            </div>
            <div style={{ marginTop: `${layout.itemGapPx * 0.3}px` }}>
              {menu.menuBaby.map(item => <MenuListItem key={item.id} item={item} />)}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col">
          <MenuSectionHeading title="Dessert" />
          {menu.dessert.map(item => <MenuListItem key={item.id} item={item} />)}
        </div>
      </div>

      <FooterImages images={footerImages} />
      <BottomSentinel />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page 3 — Special Menu
// ---------------------------------------------------------------------------
export function PageSpecial() {
  const { state } = useStore();
  const { menu, settings, footerImages, layout } = state;
  const accent  = settings.accentColor;
  const rootRef = usePageScrollRef();

  const outerPad: React.CSSProperties = {
    paddingLeft:   `${layout.pagePaddingH}rem`,
    paddingRight:  `${layout.pagePaddingH}rem`,
    paddingTop:    `${layout.pagePaddingV}rem`,
    paddingBottom: `${layout.pagePaddingV + 2}rem`,
  };

  return (
    <div
      ref={rootRef}
      className="w-full h-full flex flex-col items-center overflow-y-auto relative"
      style={outerPad}
    >
      <TopSentinel />

      {/* Centered title */}
      <div className="w-full text-center" style={{ marginBottom: `${layout.pagePaddingV * 0.8}rem` }}>
        <h1
          className="font-heading text-accent uppercase"
          style={{
            fontSize:      `${layout.headingSize * 1.6}em`,
            letterSpacing: '0.2em',
          }}
        >
          Special
        </h1>
        <h2
          className="font-heading text-accent uppercase"
          style={{
            fontSize:      `${layout.headingSize * 1.1}em`,
            letterSpacing: '0.35em',
            opacity: 0.75,
          }}
        >
          Menu
        </h2>
        <div
          style={{
            height: 1,
            background: hexToRgba(accent, layout.accentLineOpacity / 100),
            marginTop: `${layout.pagePaddingV * 0.4}rem`,
          }}
        />
      </div>

      {/* Items */}
      <div className="w-full max-w-3xl flex flex-col">
        {menu.special.map(item => <MenuListItem key={item.id} item={item} />)}
      </div>

      {/* Footer note */}
      <div
        className="max-w-3xl w-full text-center"
        style={{
          marginTop:  `${layout.pagePaddingV}rem`,
          paddingTop: `${layout.pagePaddingV * 0.5}rem`,
          borderTop:  `1px solid ${hexToRgba(accent, layout.accentLineOpacity / 100)}`,
        }}
      >
        <p className="font-body leading-loose tracking-wider"
           style={{ opacity: 'var(--text-opacity)', fontSize: `${layout.itemDescSize * 0.9}em` }}>
          {menu.specialFooter}
        </p>
      </div>

      <FooterImages images={footerImages} />
      <BottomSentinel />
    </div>
  );
}
