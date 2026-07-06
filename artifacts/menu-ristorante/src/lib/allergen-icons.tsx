/**
 * SVG icon components for the 14 EU allergens.
 * Each entry provides a background color (matching the reference infographic)
 * and a white SVG icon rendered inside a circle.
 */
import React from 'react';

type P = { size?: number };

// ── individual icons ────────────────────────────────────────────────────────

const Wheat = ({ size = 24 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <line x1="12" y1="22" x2="12" y2="4" stroke="white" strokeWidth="1.6" strokeLinecap="round"/>
    <line x1="12" y1="4" x2="10.5" y2="2" stroke="white" strokeWidth="1.4" strokeLinecap="round"/>
    <path d="M12 8.5 C11 7 8.5 7 8 9 C8 10.5 10 11 12 10.5" fill="white" opacity="0.95"/>
    <path d="M12 8.5 C13 7 15.5 7 16 9 C16 10.5 14 11 12 10.5" fill="white" opacity="0.95"/>
    <path d="M12 13.5 C11 12 8.5 12 8 14 C8 15.5 10 16 12 15.5" fill="white" opacity="0.95"/>
    <path d="M12 13.5 C13 12 15.5 12 16 14 C16 15.5 14 16 12 15.5" fill="white" opacity="0.95"/>
  </svg>
);

const Shrimp = ({ size = 24 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="16" cy="6" r="1.5" fill="white"/>
    <path d="M16 7.5 C16 11 14 12 12 13 C9 14.5 7.5 16.5 8 19.5"
          stroke="white" strokeWidth="1.8" strokeLinecap="round" fill="none"/>
    <path d="M8 19.5 L5.5 21" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M8 19.5 L6 17" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M13.5 11 L16 9.5" stroke="white" strokeWidth="1.3" strokeLinecap="round"/>
    <path d="M11 13.5 L13.5 12.5" stroke="white" strokeWidth="1.2" strokeLinecap="round"/>
  </svg>
);

const Egg = ({ size = 24 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 3 C8.5 3 6 7 6 12 C6 16.5 8.7 21 12 21 C15.3 21 18 16.5 18 12 C18 7 15.5 3 12 3 Z"
          stroke="white" strokeWidth="1.6" fill="none"/>
    <circle cx="12" cy="13" r="3.5" fill="white" opacity="0.85"/>
  </svg>
);

const Fish = ({ size = 24 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M3 12 Q8 6 15 12 Q8 18 3 12 Z" fill="white"/>
    <path d="M15 12 L21 8 L21 16 Z" fill="white" opacity="0.85"/>
    <circle cx="7.5" cy="10.5" r="1" fill="#00000040"/>
    <line x1="10" y1="9" x2="14" y2="11" stroke="#00000030" strokeWidth="0.8"/>
    <line x1="10" y1="12" x2="13" y2="13.5" stroke="#00000030" strokeWidth="0.8"/>
  </svg>
);

const Peanut = ({ size = 24 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <ellipse cx="9" cy="9" rx="5" ry="6.5" stroke="white" strokeWidth="1.6" fill="none"/>
    <ellipse cx="15" cy="15" rx="5" ry="6.5" stroke="white" strokeWidth="1.6" fill="none"/>
    <path d="M10.5 13 Q12 11.5 13.5 11" stroke="white" strokeWidth="1.4" strokeLinecap="round"/>
    <line x1="7" y1="7" x2="7.8" y2="11" stroke="white" strokeWidth="0.9" strokeLinecap="round" opacity="0.6"/>
    <line x1="13" y1="13.5" x2="13.8" y2="17" stroke="white" strokeWidth="0.9" strokeLinecap="round" opacity="0.6"/>
  </svg>
);

const Soy = ({ size = 24 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 3 C10 3 8 4.5 8 7 C8 10 10 11 12 11 C14 11 16 10 16 7 C16 4.5 14 3 12 3 Z" fill="white"/>
    <path d="M9 10 C7 10 5 12 5 15 C5 18 7 20 9 20 C11 20 13 18 13 15 C13 12 11 10 9 10 Z" fill="white" opacity="0.9"/>
    <path d="M15 10 C13 10 11 12 11 15 C11 18 13 20 15 20 C17 20 19 18 19 15 C19 12 17 10 15 10 Z" fill="white" opacity="0.85"/>
    <path d="M12 11 L9 10 M12 11 L15 10" stroke="white" strokeWidth="1.2" strokeLinecap="round"/>
  </svg>
);

const MilkBottle = ({ size = 24 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M10 3 L10 5.5 L8 7.5 L8 20 Q8 21 9 21 L15 21 Q16 21 16 20 L16 7.5 L14 5.5 L14 3 Z"
          stroke="white" strokeWidth="1.5" fill="none" strokeLinejoin="round"/>
    <line x1="10" y1="3" x2="14" y2="3" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M8.5 12 Q10 11 12 12 Q14 13 15.5 12" stroke="white" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.7"/>
    <path d="M8.5 15.5 Q10 14.5 12 15.5 Q14 16.5 15.5 15.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.5"/>
  </svg>
);

const Nut = ({ size = 24 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 3 C9 3 6.5 5 6 8 L5 16 C5 18.5 7 21 12 21 C17 21 19 18.5 19 16 L18 8 C17.5 5 15 3 12 3 Z"
          stroke="white" strokeWidth="1.6" fill="none"/>
    <line x1="12" y1="3" x2="12" y2="8" stroke="white" strokeWidth="1.4" strokeLinecap="round"/>
    <path d="M8 9 Q12 11 16 9" stroke="white" strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.65"/>
    <path d="M7 13 Q12 15 17 13" stroke="white" strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.5"/>
  </svg>
);

const Celery = ({ size = 24 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 21 L12 11" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M12 13 Q8 10 7 6 Q10 5 12 9" fill="white" opacity="0.9"/>
    <path d="M12 13 Q16 10 17 6 Q14 5 12 9" fill="white" opacity="0.9"/>
    <path d="M12 17 Q9 14.5 8 11 Q11 10 12 14" fill="white" opacity="0.75"/>
    <path d="M12 17 Q15 14.5 16 11 Q13 10 12 14" fill="white" opacity="0.75"/>
    <path d="M12 11 Q10 8 10 4 Q12 3.5 13 7" fill="white" opacity="0.6"/>
  </svg>
);

const MustardBottle = ({ size = 24 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M10 4 L10 2 L14 2 L14 4" stroke="white" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    <path d="M10 4 L9 6 L8 8 L8 19 Q8 21 10 21 L14 21 Q16 21 16 19 L16 8 L15 6 L14 4 Z"
          stroke="white" strokeWidth="1.5" fill="none" strokeLinejoin="round"/>
    <path d="M13 2 Q14.5 1 15.5 2.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" fill="none"/>
    <path d="M8 12 L16 12" stroke="white" strokeWidth="1.1" strokeLinecap="round" opacity="0.5"/>
  </svg>
);

const SesameDroplet = ({ size = 24 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 3 L7 11 Q7 18 12 20 Q17 18 17 11 Z" stroke="white" strokeWidth="1.6" fill="none"/>
    <path d="M12 3 L7 11 Q7 18 12 20 Q17 18 17 11 Z" fill="white" opacity="0.2"/>
    <line x1="9.5" y1="10" x2="14.5" y2="10" stroke="white" strokeWidth="1" opacity="0.6"/>
    <line x1="8.5" y1="13" x2="15.5" y2="13" stroke="white" strokeWidth="1" opacity="0.5"/>
    <line x1="9" y1="16" x2="15" y2="16" stroke="white" strokeWidth="1" opacity="0.4"/>
  </svg>
);

const Flask = ({ size = 24 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M9 3 L9 10 L5 18 Q4.5 20 6 21 L18 21 Q19.5 20 19 18 L15 10 L15 3 Z"
          stroke="white" strokeWidth="1.5" fill="none" strokeLinejoin="round"/>
    <line x1="9" y1="3" x2="15" y2="3" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="10.5" cy="17" r="1.2" fill="white" opacity="0.8"/>
    <circle cx="14" cy="15" r="0.8" fill="white" opacity="0.7"/>
    <circle cx="12" cy="19" r="0.9" fill="white" opacity="0.6"/>
  </svg>
);

const Lupin = ({ size = 24 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <ellipse cx="8" cy="9" rx="4.5" ry="6" stroke="white" strokeWidth="1.5" fill="none"/>
    <ellipse cx="16" cy="9" rx="4.5" ry="6" stroke="white" strokeWidth="1.5" fill="none"/>
    <ellipse cx="12" cy="16" rx="4.5" ry="5.5" stroke="white" strokeWidth="1.5" fill="none"/>
    <line x1="8" y1="3.2" x2="16" y2="3.2" stroke="white" strokeWidth="1.2" strokeLinecap="round" opacity="0.5"/>
  </svg>
);

const Shell = ({ size = 24 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 4 Q18 6 20 14 Q18 20 12 21 Q6 20 4 14 Q6 6 12 4 Z"
          stroke="white" strokeWidth="1.5" fill="none"/>
    <line x1="12" y1="4" x2="12" y2="21" stroke="white" strokeWidth="1.2" strokeLinecap="round" opacity="0.6"/>
    <path d="M12 4 Q16 9 16 14" stroke="white" strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.6"/>
    <path d="M12 4 Q8 9 8 14" stroke="white" strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.6"/>
    <path d="M12 4 Q18 10 18 14" stroke="white" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.5"/>
    <path d="M12 4 Q6 10 6 14" stroke="white" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.5"/>
    <path d="M4 14 Q12 15 20 14" stroke="white" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0.4"/>
  </svg>
);

// ── registry ────────────────────────────────────────────────────────────────

export const ALLERGEN_ICON_MAP: Record<string, {
  Icon: React.FC<P>;
  /** Background circle color, matching the reference infographic palette. */
  bgColor: string;
}> = {
  gluten:      { Icon: Wheat,         bgColor: '#D4960A' },
  crustaceans: { Icon: Shrimp,        bgColor: '#D64E1E' },
  eggs:        { Icon: Egg,           bgColor: '#B8924A' },
  fish:        { Icon: Fish,          bgColor: '#2A8FC4' },
  peanuts:     { Icon: Peanut,        bgColor: '#7B5A30' },
  soybeans:    { Icon: Soy,           bgColor: '#3A7D2A' },
  milk:        { Icon: MilkBottle,    bgColor: '#3A74B8' },
  nuts:        { Icon: Nut,           bgColor: '#9A7040' },
  celery:      { Icon: Celery,        bgColor: '#2A6E38' },
  mustard:     { Icon: MustardBottle, bgColor: '#C48800' },
  sesame:      { Icon: SesameDroplet, bgColor: '#5A4030' },
  sulphites:   { Icon: Flask,         bgColor: '#3A5EA0' },
  lupin:       { Icon: Lupin,         bgColor: '#C4920A' },
  molluscs:    { Icon: Shell,         bgColor: '#1A9898' },
};
