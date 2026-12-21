'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Film, Compass, User, Plus } from 'lucide-react';

const NAV_ITEMS = [
  { name: 'Home', path: '/app', icon: Home },
  { name: 'Reels', path: '/app/reels', icon: Film },
  { name: 'Explore', path: '/app/explore', icon: Compass },
  { name: 'Profile', path: '/app/profile', icon: User },
];

const MobileNav = ({ onOpenCreatePost }) => {
  const pathname = usePathname();

  const checkIsActive = (itemPath) => {
    if (itemPath === '/app') {
      return pathname === '/app';
    }
    return pathname.startsWith(itemPath);
  };

  const renderLink = (item) => {
    const isActive = checkIsActive(item.path);
    const Icon = item.icon;
    return (
      <Link
        key={item.name}
        href={item.path}
        aria-label={item.name}
        className={`relative w-12 h-10 rounded-lg flex flex-col items-center justify-center transition-colors duration-150 focus-ring ${
          isActive ? 'text-[#ededed]' : 'text-[#85858b] hover:text-[#a1a1a6]'
        }`}
      >
        <Icon className="w-[18px] h-[18px]" strokeWidth={1.5} />
        {isActive && (
          <span
            className="absolute bottom-1 w-1 h-1 rounded-full bg-[#ff2e83]"
            aria-hidden="true"
          />
        )}
      </Link>
    );
  };

  return (
    <nav
      aria-label="Mobile navigation"
      className="flex items-center justify-around h-full px-3 bg-[#0f0f10] border-t border-[#ededed]/[0.08]"
    >
      {NAV_ITEMS.slice(0, 2).map(renderLink)}

      <button
        type="button"
        onClick={onOpenCreatePost}
        aria-label="Create post"
        className="w-10 h-9 rounded-lg bg-[#ededed] hover:bg-white text-[#0f0f10] flex items-center justify-center transition-[background-color,transform] duration-150 active:scale-[0.96] cursor-pointer focus-ring"
      >
        <Plus className="w-[18px] h-[18px]" strokeWidth={1.75} />
      </button>

      {NAV_ITEMS.slice(2).map(renderLink)}
    </nav>
  );
};

export default MobileNav;
