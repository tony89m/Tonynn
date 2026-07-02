import React from 'react';

export function TriangleLogo({
  className = '',
  color = 'currentColor',
  style,
}: {
  className?: string;
  color?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
    >
      <path 
        d="M50 10 L90 85 L10 85 Z" 
        stroke={color} 
        strokeWidth="3" 
        fill="transparent"
      />
      <path 
        d="M50 25 L75 75 L25 75 Z" 
        stroke={color} 
        strokeWidth="2" 
        fill="transparent" 
        opacity="0.7"
      />
      <path 
        d="M50 40 L60 65 L40 65 Z" 
        fill={color} 
      />
    </svg>
  );
}
