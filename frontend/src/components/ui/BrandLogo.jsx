'use client';

import React from 'react';

export default function BrandLogo({ size = 'md', className = '', onClick }) {
  const sizeClasses = {
    sm: 'text-[16px]',
    md: 'text-[18px]',
    lg: 'text-[22px]',
  };

  return (
    <span
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={onClick ? (e) => (e.key === 'Enter' || e.key === ' ') && onClick(e) : undefined}
      className={`inline-flex items-center gap-2 font-medium tracking-[-0.02em] leading-none text-[#ededed] select-none ${
        onClick ? 'cursor-pointer hover:text-white transition-colors duration-150 focus-ring rounded' : ''
      } ${sizeClasses[size] || sizeClasses.md} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[#ff2e83] shrink-0" aria-hidden="true" />
      <span>AnyThing</span>
    </span>
  );
}
