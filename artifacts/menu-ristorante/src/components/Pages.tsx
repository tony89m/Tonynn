import React from 'react';
import { useStore } from '../lib/store';
import { TriangleLogo } from './TriangleLogo';
import { MenuListItem, MenuSectionHeading } from './MenuElements';

export function PageCover() {
  const { state } = useStore();
  const { menu, settings } = state;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-8 md:p-16 relative">
      <div className="absolute top-8 left-8 md:top-12 md:left-12">
        {settings.logo ? (
          <img src={settings.logo} alt="Logo" className="w-16 h-16 md:w-20 md:h-20 object-contain" />
        ) : (
          <TriangleLogo className="w-16 h-16 md:w-20 md:h-20" color="var(--color-accent)" />
        )}
      </div>

      <div className="flex-grow flex flex-col items-center justify-center text-center max-w-4xl mx-auto w-full">
        <h1 className="font-heading text-5xl md:text-7xl lg:text-8xl text-accent mb-16 tracking-widest uppercase" style={{ textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
          {settings.title}
        </h1>

        <div className="border border-accent/30 p-8 md:p-12 w-full max-w-2xl bg-black/20 backdrop-blur-sm rounded-sm">
          <h2 className="font-heading text-2xl md:text-3xl text-accent mb-8 tracking-[0.2em] uppercase">Componi tu il menù</h2>
          
          <ul className="space-y-4 mb-8 text-left max-w-md mx-auto">
            {menu.rules.map((rule, idx) => (
              <li key={idx} className="flex items-start">
                <span className="text-accent mr-3 font-bold mt-1">·</span>
                <span className="font-body text-lg" style={{ opacity: 'var(--text-opacity)' }}>{rule}</span>
              </li>
            ))}
          </ul>
          
          <div className="h-px w-full bg-accent/20 mb-8"></div>
          
          <p className="font-body text-sm md:text-base opacity-70 uppercase tracking-wider leading-relaxed max-w-lg mx-auto">
            {menu.rulesExplanation}
          </p>
        </div>
      </div>
    </div>
  );
}

export function PageMainMenu() {
  const { state } = useStore();
  const { menu } = state;

  return (
    <div className="w-full h-full flex flex-col p-8 md:p-16 lg:p-24 overflow-y-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 h-full">
        {/* Left Column */}
        <div className="flex flex-col">
          <div className="mb-12">
            <MenuSectionHeading title="Antipasti" />
            <div className="flex flex-col">
              {menu.antipasti.map(item => <MenuListItem key={item.id} item={item} />)}
            </div>
          </div>
          
          <div>
            <MenuSectionHeading title="Primi" />
            <div className="flex flex-col">
              {menu.primi.map(item => <MenuListItem key={item.id} item={item} />)}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col">
          <div className="mb-12">
            <MenuSectionHeading title="Secondi" />
            <div className="flex flex-col">
              {menu.secondi.map(item => <MenuListItem key={item.id} item={item} />)}
            </div>
          </div>
          
          <div className="border border-accent/20 p-8 mt-auto bg-black/10">
            <h3 className="font-heading text-xl text-accent mb-6 tracking-[0.15em] uppercase text-center">Componi tu il menù</h3>
            <ul className="space-y-3 text-sm font-body" style={{ opacity: 'var(--text-opacity)' }}>
              {menu.rules.slice(0, 4).map((rule, idx) => (
                <li key={idx} className="flex items-start">
                  <span className="text-accent mr-2 font-bold">·</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PageAdditions() {
  const { state } = useStore();
  const { menu } = state;

  return (
    <div className="w-full h-full flex flex-col p-8 md:p-16 lg:p-24 overflow-y-auto">
      <div className="text-center mb-16">
        <h1 className="font-heading text-4xl md:text-5xl text-accent tracking-[0.2em] uppercase inline-block border-b border-accent pb-4 px-12">
          Aggiunte al Menù
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 flex-grow">
        {/* Left Column */}
        <div className="flex flex-col gap-12">
          <div className="border border-accent/30 p-8 md:p-10 relative">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-6">
              <h2 className="font-heading text-2xl text-accent tracking-[0.2em] uppercase">Contorni</h2>
            </div>
            <div className="mt-4 flex flex-col">
              {menu.contorni.map(item => <MenuListItem key={item.id} item={item} />)}
            </div>
          </div>
          
          <div className="border border-accent/30 p-8 md:p-10 relative mt-auto">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-6">
              <h2 className="font-heading text-2xl text-accent tracking-[0.2em] uppercase">Menu Baby</h2>
            </div>
            <div className="mt-4 flex flex-col">
              {menu.menuBaby.map(item => <MenuListItem key={item.id} item={item} />)}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col">
          <MenuSectionHeading title="Dessert" />
          <div className="flex flex-col">
            {menu.dessert.map(item => <MenuListItem key={item.id} item={item} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PageSpecial() {
  const { state } = useStore();
  const { menu, settings } = state;

  return (
    <div className="w-full h-full flex flex-col items-center p-8 md:p-16 lg:p-24 overflow-y-auto" style={{ backgroundColor: '#0a0a0a' }}>
      <div className="flex flex-col items-center mb-16">
        {settings.logo ? (
          <img src={settings.logo} alt="Logo" className="w-16 h-16 md:w-20 md:h-20 mb-6 object-contain" />
        ) : (
          <TriangleLogo className="w-16 h-16 md:w-20 md:h-20 mb-6" color="var(--color-accent)" />
        )}
        <h1 className="font-heading text-5xl md:text-6xl text-accent tracking-[0.3em] uppercase">
          Special
        </h1>
      </div>

      <div className="w-full max-w-4xl flex-grow flex flex-col justify-center">
        <div className="flex flex-col gap-2">
          {menu.special.map(item => <MenuListItem key={item.id} item={item} className="mb-8" />)}
        </div>
      </div>
      
      <div className="mt-16 pt-8 border-t border-accent/20 max-w-4xl w-full text-center">
        <p className="font-body text-xs md:text-sm uppercase tracking-widest leading-loose" style={{ opacity: 'var(--text-opacity)' }}>
          {menu.specialFooter}
        </p>
      </div>
    </div>
  );
}
