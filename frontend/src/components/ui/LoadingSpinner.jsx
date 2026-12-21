'use client';

import React from 'react';

export default function LoadingSpinner({
  size = 'md',
  fullScreen = false,
  text = '',
  subtext = '',
  className = '',
}) {
  const dimensions = {
    sm: 'w-4 h-4 border-[1.5px]',
    md: 'w-6 h-6 border-2',
    lg: 'w-8 h-8 border-2',
    xl: 'w-10 h-10 border-2',
  }[size] || 'w-6 h-6 border-2';

  const content = (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`} role="status" aria-live="polite">
      <div
        className={`${dimensions} rounded-full border-[#ededed]/[0.14] border-t-[#ededed] animate-spin`}
        style={{ animationDuration: '0.75s' }}
        aria-hidden="true"
      />
      {(text || subtext) && (
        <div className="flex flex-col items-center text-center gap-1">
          {text && (
            <p className="text-[14px] leading-5 font-medium text-[#ededed]">
              {text}
            </p>
          )}
          {subtext && (
            <p className="text-[12px] leading-4 text-[#85858b]">
              {subtext}
            </p>
          )}
        </div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 bg-[#141415] flex items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
}
