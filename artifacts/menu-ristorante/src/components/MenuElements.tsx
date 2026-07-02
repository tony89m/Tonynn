import React from 'react';
import { MenuItem } from '../lib/store';

export function MenuSectionHeading({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-center mb-8">
      <div className="h-px bg-accent flex-grow opacity-30"></div>
      <h2 className="font-heading text-2xl md:text-3xl text-accent uppercase tracking-[0.2em] px-6 text-center font-semibold">
        {title}
      </h2>
      <div className="h-px bg-accent flex-grow opacity-30"></div>
    </div>
  );
}

export function MenuListItem({ item, className = "" }: { item: MenuItem, className?: string }) {
  if (!item.visible) return null;
  
  return (
    <div className={`mb-6 flex flex-col ${className}`}>
      <div className="flex items-baseline w-full">
        <div className="text-accent mr-3 text-xl leading-none font-bold">·</div>
        <span 
          className="font-heading font-semibold text-[1.15em] tracking-wide" 
        >
          {item.name}
        </span>
        {item.price && (
          <>
            <span className="flex-grow border-b-2 border-dotted border-accent/40 mx-3 relative top-[-6px]"></span>
            <span className="font-heading font-bold text-accent whitespace-nowrap pl-1 text-[1.1em]">
              {item.price}
            </span>
          </>
        )}
      </div>
      {item.description && (
        <div 
          className="pl-6 text-[0.8em] font-body mt-1.5 uppercase tracking-widest leading-relaxed" 
          style={{ opacity: 'var(--text-opacity)' }}
        >
          {item.description}
        </div>
      )}
    </div>
  );
}
