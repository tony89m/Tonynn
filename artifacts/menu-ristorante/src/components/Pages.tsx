import React, { useRef, useEffect, useContext, useCallback, useState } from 'react';
import { useStore, FooterImage, LayoutSettings, HomePageButton, MenuLabels } from '../lib/store';
import { ALLERGENS } from '../lib/allergens';
import { ALLERGEN_ICON_MAP } from '../lib/allergen-icons';
import { PageScrollContext } from '../lib/pageScrollContext';
import { useNavigateTo, useOpenSpecial, useOpenWines, useOpenBeverages, resolveTargetPage } from '../lib/navigationContext';
import { useLanguage } from '../lib/languageContext';
import { TriangleLogo } from './TriangleLogo';
import { MenuListItem, MenuSectionHeading } from './MenuElements';

/** Returns translated MenuLabels for the active language (falls back to store labels for Italian). */
function useMenuLabels(): MenuLabels {
  const { state } = useStore();
  const { translatedStrings } = useLanguage();
  if (!translatedStrings) return state.menu.labels;
  return {
    coverHeading:     translatedStrings.coverHeading,
    additionsTitle:   translatedStrings.additionsTitle,
    sectionAntipasti: translatedStrings.sectionAntipasti,
    sectionPrimi:     translatedStrings.sectionPrimi,
    sectionSecondi:   translatedStrings.sectionSecondi,
    sectionContorni:  translatedStrings.sectionContorni,
    sectionMenuBaby:  translatedStrings.sectionMenuBaby,
    sectionDessert:   translatedStrings.sectionDessert,
    specialTitle:     translatedStrings.specialTitle,
    specialSubtitle:  translatedStrings.specialSubtitle,
  };
}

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
// Page root ref hook — scroll-event + ResizeObserver based detection.
//
// WHY not IntersectionObserver sentinels:
//   AnimatePresence keeps the *exiting* page in the DOM during its exit
//   animation. That page's sentinels fire false-atTop / false-atBottom events
//   that race with the entering page's events and corrupt state.
//   Scroll events are immune: the exiting page is `opacity:0 position:absolute`
//   and receives no user-scroll events. ResizeObserver re-checks whenever
//   content reflows (e.g. font load) so short pages are immediately detected.
// ---------------------------------------------------------------------------
function usePageRootRef() {
  const { setAtTop, setAtBottom, registerScrollEl } = useContext(PageScrollContext);
  const elRef = useRef<HTMLDivElement | null>(null);

  // Callback ref: register element (never pass null upstream — see App.tsx note)
  const callbackRef = useCallback(
    (el: HTMLDivElement | null) => {
      elRef.current = el;
      if (el) registerScrollEl(el);
    },
    [registerScrollEl],
  );

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    const check = () => {
      setAtTop(el.scrollTop <= 2);
      // 80px margin so arrows appear before the absolute last pixel
      setAtBottom(el.scrollTop + el.clientHeight >= el.scrollHeight - 80);
    };

    check(); // immediate on mount

    el.addEventListener('scroll', check, { passive: true });
    const ro = new ResizeObserver(check);
    ro.observe(el);

    return () => {
      el.removeEventListener('scroll', check);
      ro.disconnect();
    };
  }, [setAtTop, setAtBottom]);

  return callbackRef;
}

// ---------------------------------------------------------------------------
// Page Home — landing / entry page with navigation buttons
// ---------------------------------------------------------------------------
export function PageHome() {
  const { state } = useStore();
  const { settings, homePage } = state;
  const { translatedContent } = useLanguage();
  const navigateTo     = useNavigateTo();
  const openSpecial    = useOpenSpecial();
  const openWines      = useOpenWines();
  const openBeverages  = useOpenBeverages();
  const accent = settings.accentColor;
  const rootRef = usePageRootRef();

  // Re-evaluate time-based button visibility every minute
  const [, setMinuteTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setMinuteTick(t => t + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  const isButtonVisibleNow = (btn: HomePageButton) => {
    if (!btn.visible) return false;
    const from = btn.showFrom ?? '';
    const to   = btn.showTo   ?? '';
    if (!from && !to) return true;
    const now  = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    if (from && !to) return hhmm >= from;
    if (!from && to) return hhmm <  to;
    if (from <= to)  return hhmm >= from && hhmm < to;
    return hhmm >= from || hhmm < to; // through midnight
  };

  const visibleButtons = homePage.buttons.filter(isButtonVisibleNow);

  const btnColor       = homePage.buttonColor      || accent;
  const btnTextColor   = homePage.buttonTextColor  || btnColor;
  const btnBorderColor = homePage.buttonBorderColor || btnColor;
  const btnSize        = homePage.buttonSize   ?? 1;
  const btnLabelSize   = homePage.buttonLabelSize ?? 1;
  const btnBgOpacity   = homePage.buttonBgOpacity ?? 0;
  // Compute final background: blend opacity into the color (or black when no color)
  const btnBgColor = (() => {
    if (homePage.buttonBgColor) {
      if (btnBgOpacity > 0) {
        const alpha = Math.round(btnBgOpacity * 2.55).toString(16).padStart(2, '0');
        return homePage.buttonBgColor + alpha;
      }
      return homePage.buttonBgColor;
    }
    return btnBgOpacity > 0 ? `rgba(0,0,0,${btnBgOpacity / 100})` : 'transparent';
  })();
  const hAlign         = homePage.buttonsHAlign ?? 'center';
  const vAlign         = homePage.buttonsVAlign ?? 'center';

  // Map our align value to CSS justify-content for the page wrapper
  const justifyMap: Record<string, string> = {
    'flex-start': 'flex-start',
    'center':     'center',
    'flex-end':   'flex-end',
  };

  return (
    <div
      ref={rootRef}
      className="w-full h-full flex flex-col relative overflow-y-auto"
      style={{
        paddingTop:    '3rem',
        paddingBottom: '3rem',
        paddingLeft:   '2rem',
        paddingRight:  '2rem',
        alignItems:    hAlign,
        justifyContent: justifyMap[vAlign] ?? 'center',
      }}
    >
      {/* Logo */}
      {homePage.showLogo && (
        <div style={{ marginBottom: `${homePage.logoGap ?? 0}px` }}>
          {settings.logo ? (
            <img
              src={settings.logo}
              alt="Logo"
              style={{ width: homePage.logoSize, height: homePage.logoSize }}
              className="object-contain"
            />
          ) : (
            <TriangleLogo
              style={{ width: homePage.logoSize, height: homePage.logoSize }}
              color={accent}
            />
          )}
        </div>
      )}

      {/* Navigation buttons */}
      {visibleButtons.length > 0 && (
        <div
          className="flex flex-col w-full"
          style={{ gap: '1rem', maxWidth: `${homePage.buttonMaxWidth ?? 22}rem`, alignItems: hAlign }}
        >
          {visibleButtons.map(btn => {
            const isSpecial    = btn.targetPageId === 'special';
            const isWines      = btn.targetPageId === 'wines';
            const isBeverages  = btn.targetPageId === 'beverages';
            const targetIdx    = resolveTargetPage(btn.targetPageId, true);
            const available    = isSpecial || isWines || isBeverages || targetIdx >= 0;
            const isImageMode = btn.mode === 'image' && btn.imageUrl;
            const basePadV = 1    * btnSize;
            const basePadH = 2.5  * btnSize;
            return (
              <button
                key={btn.id}
                onClick={() => {
                  if (isSpecial)   openSpecial();
                  else if (isWines)     openWines();
                  else if (isBeverages) openBeverages();
                  else if (targetIdx >= 0) navigateTo(targetIdx);
                }}
                disabled={!available}
                className="w-full transition-all duration-300 flex items-center justify-center"
                style={{
                  padding:      isImageMode
                    ? `${0.6 * btnSize}rem ${2 * btnSize}rem`
                    : `${basePadV}rem ${basePadH}rem`,
                  minHeight:    (homePage.buttonMinHeight ?? 0) > 0 ? `${homePage.buttonMinHeight}px` : undefined,
                  borderRadius: `${homePage.buttonBorderRadius ?? 0}px`,
                  border:       `${homePage.buttonBorderWidth ?? 1}px solid ${btnBorderColor}${available ? '8C' : '33'}`,
                  background:   btnBgColor,
                  cursor:     available ? 'pointer' : 'default',
                  opacity:    available ? 1 : 0.45,
                  ...(isImageMode ? {} : {
                    color:         available ? btnTextColor : 'rgba(255,255,255,0.25)',
                    letterSpacing: '0.22em',
                    fontSize:      `${0.82 * btnLabelSize}rem`,
                  }),
                }}
                onMouseEnter={e => {
                  if (available) {
                    // Hover bg: hex color → append CC alpha; rgba(...) → use as-is with a slight border flash;
                    // transparent → subtle border tint
                    const hoverBg = homePage.buttonBgColor
                      ? homePage.buttonBgColor + 'CC'          // hex + fixed high-alpha
                      : btnBgOpacity > 0
                        ? `rgba(0,0,0,${Math.min(1, btnBgOpacity / 100 + 0.2)})`  // rgba → boost opacity
                        : btnBorderColor + '1A';               // transparent → subtle border tint
                    (e.currentTarget as HTMLButtonElement).style.background = hoverBg;
                    if (!isImageMode) (e.currentTarget as HTMLButtonElement).style.letterSpacing = '0.28em';
                  }
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLButtonElement).style.background = btnBgColor;
                  if (!isImageMode) (e.currentTarget as HTMLButtonElement).style.letterSpacing = '0.22em';
                }}
              >
                {isImageMode ? (
                  <img
                    src={btn.imageUrl}
                    alt={btn.label || ''}
                    style={{ height: `${btn.imageHeight ?? 48}px` }}
                    className="object-contain"
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                ) : (
                  <span className="font-buttons uppercase tracking-widest">
                    {translatedContent?.homeButtons[btn.id] ?? btn.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Footer images — individually positioned, filtered by page
// ---------------------------------------------------------------------------
function FooterImages({ images, pageIndex }: { images: FooterImage[]; pageIndex: number }) {
  const visible = images.filter(
    img => img.imageUrl.trim() && (img.pages ?? [0, 1, 2, 3]).includes(pageIndex),
  );
  if (visible.length === 0) return null;
  return (
    <>
      {visible.map(img => {
        const posX   = img.posX   ?? 'center';
        const posY   = img.posY   ?? 'bottom';
        const height = img.height ?? 64;

        // Compose CSS transform (may combine X + Y translations)
        let transform = '';
        if (posX === 'center') transform += 'translateX(-50%) ';
        if (posY === 'middle') transform += 'translateY(-50%)';

        const style: React.CSSProperties = {
          position: 'absolute',
          zIndex: 20,
          pointerEvents: 'none',
          ...(posX === 'left'   ? { left: '1rem' }
            : posX === 'right'  ? { right: '1rem' }
            :                    { left: '50%' }),
          ...(posY === 'top'    ? { top: '1rem' }
            : posY === 'bottom' ? { bottom: '0.5rem' }
            :                    { top: '50%' }),
          ...(transform.trim() ? { transform: transform.trim() } : {}),
        };

        const inner = (
          <img
            src={img.imageUrl}
            alt={img.altText || ''}
            style={{ height: `${height}px`, pointerEvents: 'auto' }}
            className="object-contain rounded opacity-80 hover:opacity-100 transition-opacity"
            onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        );
        return (
          <div key={img.id} style={style}>
            {img.linkUrl
              ? <a href={img.linkUrl} target="_blank" rel="noopener noreferrer" style={{ pointerEvents: 'auto' }}>{inner}</a>
              : inner}
          </div>
        );
      })}
    </>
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
  const labels             = useMenuLabels();
  const { translatedContent } = useLanguage();
  const accent             = settings.accentColor;
  const hasLogo            = layout.logoPosition !== 'hidden';
  const reservedTop        = hasLogo ? layout.logoSize + 8 : 0;
  const cardBorder         = coverCardBorderValue(layout, accent);
  const rootRef            = usePageRootRef();
  const pt0                = layout.pageText[0];

  return (
    <div ref={rootRef} className="w-full h-full flex flex-col overflow-y-auto relative">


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
          paddingTop:    `${reservedTop + (layout.coverLogoGap ?? 0)}px`,
          paddingBottom: `${layout.pagePaddingV + 1}rem`,
        }}
      >
        <div
          className="w-full backdrop-blur-sm"
          style={{
            maxWidth:     `${layout.coverCardMaxWidth}rem`,
            padding:      `${layout.coverCardPaddingV}rem ${layout.coverCardPaddingH}rem`,
            background:   `rgba(0,0,0,${layout.coverCardBgOpacity / 100})`,
            border:       cardBorder,
            borderRadius: `${layout.coverCardRadius}px`,
          }}
        >
          <h2
            className="font-title text-accent uppercase text-center"
            style={{
              fontSize:      `${pt0.headingSize * 0.8}em`,
              letterSpacing: `${layout.headingLetterSpacing}em`,
              marginBottom:  `${layout.coverCardPaddingV * 0.6}rem`,
            }}
          >
            {labels.coverHeading}
          </h2>

          <ul style={{ marginBottom: `${layout.coverCardPaddingV * 0.5}rem` }}>
            {(translatedContent?.coverRules?.length === menu.rules.length
                ? translatedContent.coverRules
                : menu.rules
            ).map((rule, idx) => (
              <li key={idx} className="flex items-start gap-3" style={{ marginBottom: '0.6em' }}>
                <span className="text-accent font-bold shrink-0 text-lg leading-snug">·</span>
                <span className="font-body leading-snug"
                      style={{ fontSize: `${pt0.itemNameSize * 0.88 * layout.rulesTextSize}em`, opacity: 'var(--text-opacity)' }}>
                  {rule}
                </span>
              </li>
            ))}
          </ul>

          <div className="w-full"
               style={{ height: 1, background: hexToRgba(accent, layout.accentLineOpacity / 100),
                        marginBottom: `${layout.coverCardPaddingV * 0.5}rem` }} />

          <p className="font-body leading-relaxed text-center whitespace-pre-line"
             style={{ opacity: 'var(--text-opacity)', fontSize: `${pt0.itemDescSize * 0.9 * layout.rulesTextSize}em` }}>
            {(translatedContent?.coverExplanation || null) ?? menu.rulesExplanation}
          </p>
        </div>
      </div>

      <FooterImages images={footerImages} pageIndex={0} />

    </div>
  );
}

// ---------------------------------------------------------------------------
// Page 1 — Menù Principale
// ---------------------------------------------------------------------------
export function PageMainMenu() {
  const { state } = useStore();
  const { menu, settings, footerImages, layout } = state;
  const labels  = useMenuLabels();
  const accent  = settings.accentColor;
  const rootRef = usePageRootRef();
  const pt1     = layout.pageText[1];

  const outerPad: React.CSSProperties = {
    paddingLeft:   `${layout.pagePaddingH}rem`,
    paddingRight:  `${layout.pagePaddingH}rem`,
    paddingTop:    `${layout.pagePaddingV}rem`,
    paddingBottom: `${layout.pagePaddingV + 2}rem`,
  };

  return (
    <div ref={rootRef} className="w-full h-full flex flex-col overflow-y-auto relative" style={outerPad}>


      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 flex-grow">
        {/* Left column */}
        <div className="flex flex-col gap-10">
          <div>
            <MenuSectionHeading title={labels.sectionAntipasti} pageIndex={1} />
            {menu.antipasti.map(item => <MenuListItem key={item.id} item={item} pageIndex={1} />)}
          </div>
          <div>
            <MenuSectionHeading title={labels.sectionPrimi} pageIndex={1} />
            {menu.primi.map(item => <MenuListItem key={item.id} item={item} pageIndex={1} />)}
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-10">
          <div>
            <MenuSectionHeading title={labels.sectionSecondi} pageIndex={1} />
            {menu.secondi.map(item => <MenuListItem key={item.id} item={item} pageIndex={1} />)}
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
            <h3 className="font-title text-accent uppercase text-center"
                style={{
                  fontSize:      `${pt1.headingSize * 0.65}em`,
                  letterSpacing: `${layout.headingLetterSpacing}em`,
                  marginBottom:  `${layout.itemGapPx * 0.25}px`,
                }}>
              {labels.coverHeading}
            </h3>
            <ul className="font-body" style={{ opacity: 'var(--text-opacity)', fontSize: `${pt1.itemDescSize}em` }}>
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

      <FooterImages images={footerImages} pageIndex={1} />

    </div>
  );
}

// ---------------------------------------------------------------------------
// Page 2 — Aggiunte al Menù
// ---------------------------------------------------------------------------
export function PageAdditions() {
  const { state } = useStore();
  const { menu, settings, footerImages, layout } = state;
  const labels  = useMenuLabels();
  const accent  = settings.accentColor;
  const rootRef = usePageRootRef();
  const pt2     = layout.pageText[2];

  const outerPad: React.CSSProperties = {
    paddingLeft:   `${layout.pagePaddingH}rem`,
    paddingRight:  `${layout.pagePaddingH}rem`,
    paddingTop:    `${layout.pagePaddingV}rem`,
    paddingBottom: `${layout.pagePaddingV + 2}rem`,
  };

  return (
    <div ref={rootRef} className="w-full h-full flex flex-col overflow-y-auto relative" style={outerPad}>


      <div className="text-center" style={{ marginBottom: `${layout.pagePaddingV * 0.8}rem` }}>
        <h1 className="font-title text-accent uppercase inline-block"
            style={{
              fontSize:      `${pt2.headingSize * 1.1}em`,
              letterSpacing: `${layout.headingLetterSpacing}em`,
              borderBottom:  `1px solid ${hexToRgba(accent, layout.accentLineOpacity / 100)}`,
              paddingBottom: '0.35em',
              paddingLeft:   `${layout.pagePaddingH * 0.4}rem`,
              paddingRight:  `${layout.pagePaddingH * 0.4}rem`,
            }}>
          {labels.additionsTitle}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 flex-grow">
        {/* Left column */}
        <div className="flex flex-col gap-10">
          <div>
            <MenuSectionHeading title={labels.sectionContorni} pageIndex={2} />
            {menu.contorni.map(item => <MenuListItem key={item.id} item={item} pageIndex={2} />)}
          </div>
          <div>
            <MenuSectionHeading title={labels.sectionMenuBaby} pageIndex={2} />
            {menu.menuBaby.map(item => <MenuListItem key={item.id} item={item} pageIndex={2} />)}
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col">
          <MenuSectionHeading title={labels.sectionDessert} pageIndex={2} />
          {menu.dessert.map(item => <MenuListItem key={item.id} item={item} pageIndex={2} />)}
        </div>
      </div>

      <FooterImages images={footerImages} pageIndex={2} />

    </div>
  );
}

// ---------------------------------------------------------------------------
// Page 3 — Allergeni
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// Shared — allergen grid (used in PageAllergens + PageSpecial)
// ---------------------------------------------------------------------------
function AllergenGrid({ accent, topGap }: { accent: string; topGap?: string }) {
  return (
    <>
      {/* ── Header ── */}
      <div className="text-center" style={{ marginTop: topGap ?? 0, marginBottom: '1rem' }}>
        <h2
          className="font-title text-accent uppercase inline-block"
          style={{
            fontSize:      '1.1em',
            letterSpacing: '0.22em',
            borderBottom:  `1px solid ${hexToRgba(accent, 0.3)}`,
            paddingBottom: '0.25em',
            paddingLeft:   '0.4em',
            paddingRight:  '0.4em',
          }}
        >
          Allergeni
        </h2>
        <p
          className="font-body"
          style={{
            fontSize:      '0.55em',
            letterSpacing: '0.12em',
            opacity:       0.38,
            marginTop:     '0.4em',
            textTransform: 'uppercase',
          }}
        >
          14 allergeni ai sensi del Reg. UE 1169/2011
        </p>
      </div>

      {/* ── 2-column grid ── */}
      <div
        className="grid gap-2 w-full"
        style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 18rem), 1fr))' }}
      >
        {ALLERGENS.map(a => {
          const entry = ALLERGEN_ICON_MAP[a.id];
          const Icon  = entry?.Icon;
          return (
          <div
            key={a.id}
            className="flex items-start gap-3"
            style={{
              border:         `1px solid ${hexToRgba(accent, 0.18)}`,
              borderRadius:   6,
              padding:        '0.6rem 0.85rem',
              background:     'rgba(0,0,0,0.13)',
              backdropFilter: 'blur(4px)',
            }}
          >
            <div
              style={{
                width:          36,
                height:         36,
                flexShrink:     0,
                borderRadius:   '50%',
                background:     entry?.bgColor ?? hexToRgba(accent, 0.5),
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
              }}
            >
              {Icon ? <Icon size={20} /> : (
                <span style={{ fontFamily: 'monospace', fontSize: '0.55rem', fontWeight: 800, color: 'white', letterSpacing: '0.04em' }}>
                  {a.code}
                </span>
              )}
            </div>
            <div style={{ minWidth: 0 }}>
              <h3
                className="font-heading text-accent uppercase"
                style={{ fontSize: '0.62rem', letterSpacing: '0.14em', fontWeight: 700, lineHeight: 1.3 }}
              >
                {a.label}
              </h3>
              <p className="font-body" style={{ fontSize: '0.56rem', opacity: 0.5, marginTop: '0.2em', lineHeight: 1.55 }}>
                {a.desc}
              </p>
            </div>
          </div>
          );
        })}
      </div>

      {/* ── Disclaimer ── */}
      <p
        className="font-body text-center"
        style={{
          marginTop:     '1rem',
          fontSize:      '0.55em',
          opacity:       0.32,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
        }}
      >
        Per informazioni sugli allergeni presenti nei singoli piatti, rivolgersi al personale di sala
      </p>
    </>
  );
}

export function PageAllergens() {
  const { state } = useStore();
  const { settings, footerImages, layout } = state;
  const accent  = settings.accentColor;
  const rootRef = usePageRootRef();

  const outerPad: React.CSSProperties = {
    paddingLeft:   `${layout.pagePaddingH}rem`,
    paddingRight:  `${layout.pagePaddingH}rem`,
    paddingTop:    `${layout.pagePaddingV}rem`,
    paddingBottom: `${layout.pagePaddingV + 2}rem`,
  };

  return (
    <div ref={rootRef} className="w-full h-full flex flex-col overflow-y-auto relative" style={outerPad}>
      <AllergenGrid accent={accent} />
      <FooterImages images={footerImages} pageIndex={3} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page — Cover + Menù Principale (merged, single scroll)
// ---------------------------------------------------------------------------
export function PageCoverMenu() {
  const { state } = useStore();
  const { menu, settings, footerImages, layout } = state;
  const labels              = useMenuLabels();
  const { translatedContent } = useLanguage();
  const accent              = settings.accentColor;
  const hasLogo             = layout.logoPosition !== 'hidden';
  const reservedTop         = hasLogo ? layout.logoSize + 8 : 0;
  const cardBorder          = coverCardBorderValue(layout, accent);
  const rootRef             = usePageRootRef();
  const pt0                 = layout.pageText[0];
  const pt1                 = layout.pageText[1];
  const navigateTo          = useNavigateTo();
  const openSpecial         = useOpenSpecial();
  const homePageEnabled     = state.homePage.enabled;

  const navBtnH   = layout.coverNavBtnHeight   ?? 40;
  const navBtnPad = layout.coverNavBtnPaddingH ?? 0.9;
  const navBtnBg  = layout.coverNavBtnBgOpacity ?? 38;
  const coverNavBtnStyle: React.CSSProperties = {
    height:          navBtnH,
    padding:         `0 ${navBtnPad}rem`,
    borderRadius:    navBtnH / 2,
    border:          'rgba(var(--color-accent-rgb,212,168,67),0.38) 1px solid',
    background:      `rgba(0,0,0,${navBtnBg / 100})`,
    backdropFilter:  'blur(10px)',
    display:         'flex',
    alignItems:      'center',
    justifyContent:  'center',
    cursor:          'pointer',
    transition:      'background 0.2s, transform 0.2s',
    letterSpacing:   '0.18em',
    fontSize:        '0.7rem',
    color:           'var(--color-accent)',
    fontFamily:      'var(--app-font-buttons, var(--app-font-heading, serif))',
    textTransform:   'uppercase',
    whiteSpace:      'nowrap',
  };

  const menuPad: React.CSSProperties = {
    paddingLeft:   `${layout.pagePaddingH}rem`,
    paddingRight:  `${layout.pagePaddingH}rem`,
    paddingTop:    `${layout.pagePaddingV}rem`,
    paddingBottom: `${layout.pagePaddingV + 2}rem`,
  };

  return (
    <div ref={rootRef} className="w-full h-full flex flex-col overflow-y-auto relative">

      {/* ── COVER (prima schermata) ── */}
      <div className="relative flex-shrink-0" style={{ minHeight: '100dvh' }}>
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
          className="flex flex-col items-center justify-center"
          style={{
            minHeight:     '100dvh',
            paddingLeft:   `${layout.pagePaddingH}rem`,
            paddingRight:  `${layout.pagePaddingH}rem`,
            paddingTop:    `${reservedTop + (layout.coverLogoGap ?? 0)}px`,
            paddingBottom: `${layout.pagePaddingV + 1}rem`,
          }}
        >
          <div
            className="w-full backdrop-blur-sm"
            style={{
              maxWidth:     `${layout.coverCardMaxWidth}rem`,
              padding:      `${layout.coverCardPaddingV}rem ${layout.coverCardPaddingH}rem`,
              background:   `rgba(0,0,0,${layout.coverCardBgOpacity / 100})`,
              border:       cardBorder,
              borderRadius: `${layout.coverCardRadius}px`,
            }}
          >
            <h2
              className="font-title text-accent uppercase text-center"
              style={{
                fontSize:      `${pt0.headingSize * 0.8}em`,
                letterSpacing: `${layout.headingLetterSpacing}em`,
                marginBottom:  `${layout.coverCardPaddingV * 0.6}rem`,
              }}
            >
              {labels.coverHeading}
            </h2>
            <ul style={{ marginBottom: `${layout.coverCardPaddingV * 0.5}rem` }}>
              {(translatedContent?.coverRules?.length === menu.rules.length
                  ? translatedContent.coverRules
                  : menu.rules
              ).map((rule, idx) => (
                <li key={idx} className="flex items-start gap-3" style={{ marginBottom: '0.6em' }}>
                  <span className="text-accent font-bold shrink-0 text-lg leading-snug">·</span>
                  <span
                    className="font-body leading-snug"
                    style={{ fontSize: `${pt0.itemNameSize * 0.88 * layout.rulesTextSize}em`, opacity: 'var(--text-opacity)' }}
                  >
                    {rule}
                  </span>
                </li>
              ))}
            </ul>
            <div
              className="w-full"
              style={{
                height:        1,
                background:    hexToRgba(accent, layout.accentLineOpacity / 100),
                marginBottom:  `${layout.coverCardPaddingV * 0.5}rem`,
              }}
            />
            <p
              className="font-body leading-relaxed text-center whitespace-pre-line"
              style={{ opacity: 'var(--text-opacity)', fontSize: `${pt0.itemDescSize * 0.9 * layout.rulesTextSize}em` }}
            >
              {(translatedContent?.coverExplanation || null) ?? menu.rulesExplanation}
            </p>
          </div>
        </div>
        <FooterImages images={footerImages} pageIndex={0} />
      </div>

      {/* ── Separatore ── */}
      <div
        aria-hidden="true"
        style={{
          height:     1,
          background: hexToRgba(accent, layout.accentLineOpacity / 100),
          margin:     '0 2rem',
          flexShrink: 0,
        }}
      />

      {/* ── MENÙ PRINCIPALE ── */}
      <div className="flex flex-col relative flex-shrink-0" style={menuPad}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 flex-grow">
          {/* Colonna sinistra */}
          <div className="flex flex-col gap-10">
            <div>
              <MenuSectionHeading title={labels.sectionAntipasti} pageIndex={1} />
              {menu.antipasti.map(item => <MenuListItem key={item.id} item={item} pageIndex={1} />)}
            </div>
            <div>
              <MenuSectionHeading title={labels.sectionPrimi} pageIndex={1} />
              {menu.primi.map(item => <MenuListItem key={item.id} item={item} pageIndex={1} />)}
            </div>
          </div>
          {/* Colonna destra */}
          <div className="flex flex-col gap-10">
            <div>
              <MenuSectionHeading title={labels.sectionSecondi} pageIndex={1} />
              {menu.secondi.map(item => <MenuListItem key={item.id} item={item} pageIndex={1} />)}
            </div>
            {/* Riepilogo prezzi */}
            <div
              className="mt-auto"
              style={{
                border:       `1px solid ${hexToRgba(accent, layout.frameBorderOpacity / 100)}`,
                padding:      `${layout.pagePaddingV * 0.6}rem ${layout.pagePaddingH * 0.5}rem`,
                background:   `rgba(0,0,0,${layout.frameBgOpacity / 100})`,
                borderRadius: `${layout.frameBorderRadius}px`,
              }}
            >
              <h3
                className="font-title text-accent uppercase text-center"
                style={{
                  fontSize:      `${pt1.headingSize * 0.65}em`,
                  letterSpacing: `${layout.headingLetterSpacing}em`,
                  marginBottom:  `${layout.itemGapPx * 0.25}px`,
                }}
              >
                {labels.coverHeading}
              </h3>
              <ul className="font-body" style={{ opacity: 'var(--text-opacity)', fontSize: `${pt1.itemDescSize}em` }}>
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

        {/* ── Pulsanti fondo menù principale: Aggiunte al Menù + Special ── */}
        <div
          className="flex justify-center gap-4"
          style={{ marginTop: `${layout.pagePaddingV}rem` }}
        >
          <button
            onClick={() => navigateTo(resolveTargetPage('additions', homePageEnabled))}
            style={coverNavBtnStyle}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(var(--color-accent-rgb,212,168,67),0.18)';
              (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.05)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,0,0,0.38)';
              (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
            }}
          >
            {labels.additionsTitle}
          </button>
          <button
            onClick={openSpecial}
            style={coverNavBtnStyle}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(var(--color-accent-rgb,212,168,67),0.18)';
              (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.05)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(0,0,0,0.38)';
              (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
            }}
          >
            {labels.specialTitle}&nbsp;{labels.specialSubtitle}
          </button>
        </div>

        <FooterImages images={footerImages} pageIndex={1} />
      </div>
    </div>
  );
}

// Shared vignette gradient for per-section doubleBg overlays
const DOUBLEBG_GRADIENT =
  'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.55) 100%),' +
  'linear-gradient(to bottom, rgba(255,255,255,0.04) 0%, transparent 40%, rgba(0,0,0,0.25) 100%)';

// ---------------------------------------------------------------------------
// Page — Aggiunte al Menù + Allergeni (merged, single scroll)
// ---------------------------------------------------------------------------
export function PageAdditionsAllergens() {
  const { state } = useStore();
  const { menu, settings, footerImages, layout, homePage } = state;
  const labels          = useMenuLabels();
  const accent          = settings.accentColor;
  const rootRef         = usePageRootRef();
  const pt2             = layout.pageText[2];
  const outerPad: React.CSSProperties = {
    paddingLeft:   `${layout.pagePaddingH}rem`,
    paddingRight:  `${layout.pagePaddingH}rem`,
    paddingTop:    `${layout.pagePaddingV}rem`,
    paddingBottom: `${layout.pagePaddingV + 2}rem`,
  };

  // Per-section settings: look for a home-page button targeting 'additions'
  const additionsBtn    = homePage.buttons.find(b => b.targetPageId === 'additions');
  const addSectionBgImg = additionsBtn?.sectionBgImage;
  const addDoubleBg     = additionsBtn?.sectionDoubleBg ?? settings.additionsDoubleBg ?? false;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Per-section background image */}
      {addSectionBgImg?.url && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none',
            backgroundImage: `url(${addSectionBgImg.url})`,
            backgroundSize: 'cover', backgroundPosition: 'center',
            opacity: (addSectionBgImg.opacity ?? 25) / 100,
          }}
        />
      )}
      {/* Per-section vignette */}
      {addDoubleBg && (
        <div aria-hidden="true"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1, background: DOUBLEBG_GRADIENT }}
        />
      )}
    <div ref={rootRef} className="w-full h-full flex flex-col overflow-y-auto relative" style={{ zIndex: 2 }}>

      {/* ── AGGIUNTE (prima schermata) ── */}
      <div className="flex flex-col flex-shrink-0 relative" style={{ ...outerPad, minHeight: '100dvh' }}>
        <div className="text-center" style={{ marginBottom: `${layout.pagePaddingV * 0.8}rem` }}>
          <h1
            className="font-title text-accent uppercase inline-block"
            style={{
              fontSize:      `${pt2.headingSize * 1.1}em`,
              letterSpacing: `${layout.headingLetterSpacing}em`,
              borderBottom:  `1px solid ${hexToRgba(accent, layout.accentLineOpacity / 100)}`,
              paddingBottom: '0.35em',
              paddingLeft:   `${layout.pagePaddingH * 0.4}rem`,
              paddingRight:  `${layout.pagePaddingH * 0.4}rem`,
            }}
          >
            {labels.additionsTitle}
          </h1>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 flex-grow">
          <div className="flex flex-col gap-10">
            <div>
              <MenuSectionHeading title={labels.sectionContorni} pageIndex={2} />
              {menu.contorni.map(item => <MenuListItem key={item.id} item={item} pageIndex={2} />)}
            </div>
            <div>
              <MenuSectionHeading title={labels.sectionMenuBaby} pageIndex={2} />
              {menu.menuBaby.map(item => <MenuListItem key={item.id} item={item} pageIndex={2} />)}
            </div>
          </div>
          <div className="flex flex-col">
            <MenuSectionHeading title={labels.sectionDessert} pageIndex={2} />
            {menu.dessert.map(item => <MenuListItem key={item.id} item={item} pageIndex={2} />)}
          </div>
        </div>
        <FooterImages images={footerImages} pageIndex={2} />
      </div>

      {/* ── Separatore ── */}
      <div
        aria-hidden="true"
        style={{
          height:     1,
          background: hexToRgba(accent, layout.accentLineOpacity / 100),
          margin:     '0 2rem',
          flexShrink: 0,
        }}
      />

      {/* ── ALLERGENI ── */}
      <div className="flex flex-col relative flex-shrink-0" style={outerPad}>
        <AllergenGrid accent={accent} />
        <FooterImages images={footerImages} pageIndex={3} />
      </div>
    </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page 3 (overlay) — Special Menu
// ---------------------------------------------------------------------------


export function PageSpecial() {
  const { state } = useStore();
  const { menu, settings, footerImages, layout, homePage } = state;
  const labels  = useMenuLabels();
  const accent  = settings.accentColor;
  const rootRef = usePageRootRef();
  const pt4     = layout.pageText[4] ?? layout.pageText[3];

  // Per-section settings from the home-page button that targets 'special'
  const specialBtn      = homePage.buttons.find(b => b.targetPageId === 'special');
  const sectionBgImg    = specialBtn?.sectionBgImage;
  const sectionDoubleBg = specialBtn?.sectionDoubleBg ?? false;

  const outerPad: React.CSSProperties = {
    paddingLeft:   `${layout.pagePaddingH}rem`,
    paddingRight:  `${layout.pagePaddingH}rem`,
    paddingTop:    `${layout.pagePaddingV}rem`,
    paddingBottom: `${layout.pagePaddingV + 2}rem`,
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Per-section background image */}
      {sectionBgImg?.url && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none',
            backgroundImage: `url(${sectionBgImg.url})`,
            backgroundSize: 'cover', backgroundPosition: 'center',
            opacity: (sectionBgImg.opacity ?? 25) / 100,
          }}
        />
      )}
      {/* Per-section vignette */}
      {sectionDoubleBg && (
        <div aria-hidden="true"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1, background: DOUBLEBG_GRADIENT }}
        />
      )}
      {/* Scrollable content */}
      <div
        ref={rootRef}
        className="w-full h-full flex flex-col items-center overflow-y-auto relative"
        style={{ ...outerPad, zIndex: 2 }}
      >

      {/* Centered title */}
      <div className="w-full text-center" style={{ marginBottom: `${layout.pagePaddingV * 0.8}rem` }}>
        <h1
          className="font-title text-accent uppercase"
          style={{
            fontSize:      `${pt4.headingSize * 1.6}em`,
            letterSpacing: '0.2em',
          }}
        >
          {labels.specialTitle}
        </h1>
        <h2
          className="font-title text-accent uppercase"
          style={{
            fontSize:      `${pt4.headingSize * 1.1}em`,
            letterSpacing: '0.35em',
            opacity: 0.75,
          }}
        >
          {labels.specialSubtitle}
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
        {menu.special.map(item => <MenuListItem key={item.id} item={item} pageIndex={4} />)}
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
           style={{ opacity: 'var(--text-opacity)', fontSize: `${pt4.itemDescSize * 0.9}em` }}>
          {menu.specialFooter}
        </p>
      </div>

      {/* ── Allergen grid ── */}
      <div
        className="w-full max-w-3xl"
        style={{
          marginTop:  `${layout.pagePaddingV}rem`,
          paddingTop: `${layout.pagePaddingV * 0.5}rem`,
          borderTop:  `1px solid ${hexToRgba(accent, layout.accentLineOpacity / 100)}`,
        }}
      >
        <AllergenGrid accent={accent} />
      </div>

      <FooterImages images={footerImages} pageIndex={3} />

      </div>
    </div>
  );
}
