'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import BrandLogo from '../components/ui/BrandLogo';

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="min-h-[100dvh] bg-[#111113] text-[#f2f1ef] flex items-center justify-center p-6"
    >
      <div className="bezel-outer max-w-md w-full">
        <div className="bezel-inner p-8 sm:p-10 text-left space-y-6">
          <BrandLogo size="md" />
          <div className="space-y-2">
            <p className="font-mono text-[12px] text-[#7e7d87] tabular-nums">404</p>
            <h1 className="font-display text-[28px] leading-[1.15] tracking-[-0.025em] font-medium text-[#f2f1ef]">
              This page could not be found
            </h1>
            <p className="text-[14px] leading-6 text-[#a1a0a8]">
              The link may have moved or been removed. Head back to the home screen to continue.
            </p>
          </div>
          <Link
            href="/"
            className="h-10 px-4 rounded-xl bg-[#f2f1ef] hover:bg-white text-[#0c0c0e] text-[14px] font-medium inline-flex items-center gap-2 transition-[background-color,transform] duration-150 active:scale-[0.98] focus-ring"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Back to home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
