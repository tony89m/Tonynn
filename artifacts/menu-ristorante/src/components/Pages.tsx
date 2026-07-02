import React from 'react';
import { useStore, FooterImage } from '../lib/store';
import { TriangleLogo } from './TriangleLogo';
import { MenuListItem, MenuSectionHeading } from './MenuElements';

// ---------------------------------------------------------------------------
// Footer images strip — shown at the bottom of each page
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
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        );
        return (
          <div key={img.id} className="pointer-events-auto">
            {img.linkUrl ? (
              <a href={img.linkUrl} target="_blank" rel="noopener noreferrer">
                {inner}
              </a>
            ) : (
              inner
            )}
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Logo helper
// ---------------------------------------------------------------------------
function PageLogo({ className = 'w-16 h-16 md:w-20 md:h-20' }: { className?: string }) {
  const { state } = useStore();
  if (state.settings.logo) {
    return (
      <img
        src={state.settings.logo}
        alt="Logo"
        className={`${className} object-contain`}
      />
    );
  }
  return <TriangleLogo className={className} color="var(--color-accent)" />;
}

// ---------------------------------------------------------------------------
// Page 0 — Cover / Rules
// ---------------------------------------------------------------------------
export function PageCover() {
  const { state } = useStore();
  const { menu, settings, footerImages } = state;

  return (
    <div className="w-full h-full flex flex-col overflow-y-auto relative">
      {/* Top-left logo */}
      <div className="absolute top-6 left-6 z-10">
        <PageLogo className="w-14 h-14 md:w-16 md:h-16" />
      </div>

      {/* Main content — vertically centered in the visible area */}
      <div className="flex-grow flex flex-col items-center justify-center px-6 pt-20 pb-16 md:px-12">
        {/* Title — restricted width so it never overflows */}
        <h1
          className="font-heading text-4xl sm:text-5xl md:text-6xl text-accent mb-8 tracking-widest uppercase text-center w-full"
          style={{
            textShadow: '0 2px 24px rgba(0,0,0,0.6)',
            maxWidth: '34rem',
            lineHeight: 1.1,
          }}
        >
          {settings.title}
        </h1>

        {/* Rules card — narrower, more readable */}
        <div
          className="w-full bg-black/20 backdrop-blur-sm"
          style={{
            maxWidth: '32rem',
            border: '1px solid rgba(var(--accent-rgb, 212,168,67),0.3)',
            padding: 'clamp(1.5rem, 4vw, 2.5rem)',
          }}
        >
          <h2 className="font-heading text-lg md:text-xl text-accent mb-6 tracking-[0.22em] uppercase text-center">
            Componi tu il menù
          </h2>

          <ul className="space-y-3 mb-6">
            {menu.rules.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="text-accent font-bold mt-0.5 shrink-0 text-lg leading-snug">·</span>
                <span className="font-body text-sm md:text-base leading-snug" style={{ opacity: 'var(--text-opacity)' }}>
                  {rule}
                </span>
              </li>
            ))}
          </ul>

          <div className="h-px w-full bg-accent/20 mb-6" />

          <p
            className="font-body leading-relaxed text-center whitespace-pre-line"
            style={{ opacity: 'var(--text-opacity)', fontSize: '0.78em' }}
          >
            {menu.rulesExplanation}
          </p>
        </div>
      </div>

      <FooterImages images={footerImages} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page 1 — Menù Principale
// ---------------------------------------------------------------------------
export function PageMainMenu() {
  const { state } = useStore();
  const { menu, footerImages } = state;

  return (
    <div className="w-full h-full flex flex-col p-8 md:p-12 lg:p-16 overflow-y-auto relative pb-20">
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
          <div className="border border-accent/20 p-6 md:p-8 bg-black/10 mt-auto">
            <h3 className="font-heading text-lg text-accent mb-5 tracking-[0.15em] uppercase text-center">
              Componi tu il menù
            </h3>
            <ul className="space-y-2.5 text-sm font-body" style={{ opacity: 'var(--text-opacity)' }}>
              {menu.rules.slice(0, 4).map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-accent font-bold shrink-0">·</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <FooterImages images={footerImages} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page 2 — Aggiunte al Menù
// ---------------------------------------------------------------------------
export function PageAdditions() {
  const { state } = useStore();
  const { menu, footerImages } = state;

  return (
    <div className="w-full h-full flex flex-col p-8 md:p-12 lg:p-16 overflow-y-auto relative pb-20">
      <div className="text-center mb-10 md:mb-14">
        <h1 className="font-heading text-4xl md:text-5xl text-accent tracking-[0.2em] uppercase inline-block border-b border-accent/50 pb-3 px-10">
          Aggiunte al Menù
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 flex-grow">
        {/* Left column */}
        <div className="flex flex-col gap-10">
          {/* Contorni */}
          <div className="border border-accent/30 p-8 relative">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-6" style={{ backgroundColor: 'var(--color-primary)' }}>
              <h2 className="font-heading text-xl md:text-2xl text-accent tracking-[0.2em] uppercase">Contorni</h2>
            </div>
            <div className="mt-4">
              {menu.contorni.map(item => <MenuListItem key={item.id} item={item} />)}
            </div>
          </div>

          {/* Menu Baby */}
          <div className="border border-accent/30 p-8 relative">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-6" style={{ backgroundColor: 'var(--color-primary)' }}>
              <h2 className="font-heading text-xl md:text-2xl text-accent tracking-[0.2em] uppercase">Menu Baby</h2>
            </div>
            <div className="mt-4">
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
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page 3 — Special
// ---------------------------------------------------------------------------
export function PageSpecial() {
  const { state } = useStore();
  const { menu, settings, footerImages } = state;

  // Special page uses a very dark variant of the primary color OR pure black
  // We keep it near-black to preserve the dramatic contrast of the Special page
  const specialBg = blendWithBlack(settings.primaryColor, 0.15);

  return (
    <div
      className="w-full h-full flex flex-col items-center p-8 md:p-12 lg:p-16 overflow-y-auto relative pb-20"
      style={{ backgroundColor: specialBg }}
    >
      {/* Logo + title */}
      <div className="flex flex-col items-center mb-10 md:mb-14">
        <PageLogo className="w-14 h-14 md:w-18 md:h-18 mb-5" />
        <h1
          className="font-heading text-5xl md:text-6xl text-accent tracking-[0.35em] uppercase"
          style={{ textShadow: '0 0 30px rgba(212,168,67,0.4)' }}
        >
          Special
        </h1>
      </div>

      {/* Items */}
      <div className="w-full max-w-3xl flex flex-col">
        {menu.special.map(item => <MenuListItem key={item.id} item={item} />)}
      </div>

      {/* Footer note */}
      <div className="mt-12 pt-8 border-t border-accent/20 max-w-3xl w-full text-center">
        <p
          className="font-body text-xs md:text-sm leading-loose tracking-wider"
          style={{ opacity: 'var(--text-opacity)', fontSize: '0.78em' }}
        >
          {menu.specialFooter}
        </p>
      </div>

      <FooterImages images={footerImages} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helper: blend a hex color toward black
// ---------------------------------------------------------------------------
function blendWithBlack(hex: string, lightness: number): string {
  try {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const nr = Math.round(r * lightness);
    const ng = Math.round(g * lightness);
    const nb = Math.round(b * lightness);
    return `rgb(${nr},${ng},${nb})`;
  } catch {
    return '#0a0a0a';
  }
}
