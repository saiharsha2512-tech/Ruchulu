import React from 'react';

export function BrandMark({
  className = 'w-8 h-8',
  color = '#C9962B',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="21" stroke={color} strokeWidth="1.25" opacity="0.7" />
      <circle cx="24" cy="24" r="16.5" stroke={color} strokeWidth="0.75" strokeDasharray="2 3" opacity="0.55" />
      <path
        d="M24 9C24 9 31.5 16.5 31.5 23.5C31.5 27.64 28.14 31 24 31C19.86 31 16.5 27.64 16.5 23.5C16.5 16.5 24 9 24 9Z"
        stroke={color}
        strokeWidth="1.4"
        fill={color}
        fillOpacity="0.14"
      />
      <path
        d="M24 15C24 15 27.5 19.5 27.5 23.2C27.5 25.13 25.93 26.7 24 26.7C22.07 26.7 20.5 25.13 20.5 23.2C20.5 19.5 24 15 24 15Z"
        fill={color}
      />
      <path
        d="M15 34.5C18.2 36.4 29.8 36.4 33 34.5"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="24" cy="39.5" r="1.2" fill={color} />
    </svg>
  );
}
