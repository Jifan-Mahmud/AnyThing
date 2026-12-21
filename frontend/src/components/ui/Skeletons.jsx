'use client';

import React from 'react';

export function PostSkeleton() {
  return (
    <div className="bezel-outer max-w-xl md:max-w-2xl mx-auto w-full" aria-hidden="true">
      <div className="bezel-inner overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#f2f1ef]/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full skeleton" />
            <div className="space-y-1.5">
              <div className="w-28 h-3 rounded skeleton" />
              <div className="w-16 h-2.5 rounded skeleton" />
            </div>
          </div>
          <div className="w-16 h-7 rounded-lg skeleton" />
        </div>
        <div className="aspect-[4/3] w-full skeleton" />
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded skeleton" />
            <div className="w-6 h-6 rounded skeleton" />
            <div className="w-6 h-6 rounded skeleton" />
          </div>
          <div className="w-24 h-3 rounded skeleton" />
          <div className="w-3/4 h-3 rounded skeleton" />
        </div>
      </div>
    </div>
  );
}

export function FeedSkeleton() {
  return (
    <div className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 md:px-8 py-6 space-y-6 w-full" role="status" aria-label="Loading feed">
      <div className="bezel-outer max-w-xl md:max-w-2xl mx-auto w-full">
        <div className="bezel-inner p-4 flex gap-4 overflow-hidden">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex flex-col items-center gap-2 shrink-0 w-16">
              <div className="w-14 h-14 rounded-full skeleton" />
              <div className="w-12 h-2.5 rounded skeleton" />
            </div>
          ))}
        </div>
      </div>
      <PostSkeleton />
      <PostSkeleton />
    </div>
  );
}

export function ChatListSkeleton() {
  return (
    <div className="p-2 space-y-1" role="status" aria-label="Loading conversations">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg">
          <div className="w-9 h-9 rounded-full skeleton shrink-0" />
          <div className="flex-1 space-y-1.5 min-w-0">
            <div className="w-28 h-3 rounded skeleton" />
            <div className="w-20 h-2.5 rounded skeleton" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ExploreSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 auto-rows-[160px] sm:auto-rows-[200px] md:auto-rows-[240px]" role="status" aria-label="Loading posts">
      <div className="rounded-xl skeleton" />
      <div className="row-span-2 rounded-xl skeleton" />
      <div className="rounded-xl skeleton" />
      <div className="rounded-xl skeleton" />
      <div className="rounded-xl skeleton" />
    </div>
  );
}
