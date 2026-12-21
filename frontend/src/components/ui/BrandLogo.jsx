'use client';

import React from 'react';

export default function BrandLogo({ size = 'md', className = '', onClick }) {
  const sizeClasses = {
    sm: 'text-[18px]',
    md: 'text-[22px]',
    lg: 'text-[28px]',
  };

  const dotSizes = {
    sm: 'w-1.5 h-1.5 mb-2',
    md: 'w-2 h-2 mb-2.5',
    lg: 'w-2.5 h-2.5 mb-3',
  };

  return (
    <span
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={onClick ? (e) => (e.key === 'Enter' || e.key === ' ') && onClick(e) : undefined}
      className={`inline-flex items-center font-display font-semibold tracking-[-0.035em] leading-none select-none ${
        onClick ? 'cursor-pointer transition-opacity duration-150 hover:opacity-90 focus-ring rounded' : ''
      } ${sizeClasses[size] || sizeClasses.md} ${className}`}
    >
      <span className="text-[#f2f1ef]">Any</span>
      <span className="bg-gradient-to-r from-[#ff2e83] via-[#ff4b98] to-[#ffa07a] bg-clip-text text-transparent">
        Thing
      </span>
      <span
        className={`rounded-full bg-gradient-to-tr from-[#ff2e83] to-[#ffa07a] ml-1 shrink-0 ${dotSizes[size] || dotSizes.md}`}
        aria-hidden="true"
      />
    </span>
  );
}
