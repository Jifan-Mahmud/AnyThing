'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  Film,
  Compass,
  MessageSquare,
  Bell,
  User,
  Plus,
  LogOut,
} from 'lucide-react';
import Avatar from '../ui/Avatar';
import BrandLogo from '../ui/BrandLogo';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { name: 'Home', path: '/app', icon: Home },
  { name: 'Reels', path: '/app/reels', icon: Film },
  { name: 'Explore', path: '/app/explore', icon: Compass },
  { name: 'Messages', path: '/app/messages', icon: MessageSquare },
  { name: 'Notifications', path: '/app/notifications', icon: Bell },
  { name: 'Profile', path: '/app/profile', icon: User },
];

const Sidebar = ({ onOpenCreatePost }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const checkIsActive = (itemPath) => {
    if (itemPath === '/app') {
      return pathname === '/app';
    }
    return pathname.startsWith(itemPath);
  };

  return (
    <div className="flex flex-col h-full p-4 border-r border-[#ededed]/[0.08] bg-[#0f0f10] select-none">
      {/* Brand Wordmark */}
      <div className="h-10 px-2 mb-6 flex items-center">
        <BrandLogo size="md" onClick={() => router.push('/app')} />
      </div>

      {/* Navigation Group */}
      <p className="px-2 mb-2 text-[12px] leading-4 text-[#85858b]">Menu</p>
      <nav className="flex-1 flex flex-col gap-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const isActive = checkIsActive(item.path);
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.path}
              className={`relative h-9 px-2.5 rounded-lg flex items-center gap-2.5 text-[14px] leading-5 font-medium transition-colors duration-150 focus-ring ${
                isActive
                  ? 'bg-[#232325] text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                  : 'text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#19191b]'
              }`}
            >
              {isActive && (
                <span
                  className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-[#ff2e83]"
                  aria-hidden="true"
                />
              )}
              <span className="w-5 h-5 flex items-center justify-center shrink-0">
                <Icon
                  className={`w-[18px] h-[18px] ${isActive ? 'text-[#ededed]' : 'text-[#85858b]'}`}
                  strokeWidth={1.5}
                />
              </span>
              <span className="truncate">{item.name}</span>
            </Link>
          );
        })}

        {/* Primary Action */}
        <div className="pt-4">
          <button
            type="button"
            onClick={onOpenCreatePost}
            className="w-full h-9 px-4 rounded-lg bg-[#ededed] hover:bg-white text-[#0f0f10] text-[14px] font-medium flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 active:scale-[0.98] cursor-pointer focus-ring"
          >
            <Plus className="w-4 h-4" strokeWidth={1.75} />
            <span>Create</span>
          </button>
        </div>
      </nav>

      {/* Bottom User Section */}
      <div className="mt-auto pt-4 border-t border-[#ededed]/[0.08] space-y-1">
        {user ? (
          <>
            <button
              type="button"
              onClick={() => router.push('/app/profile')}
              className="w-full flex items-center gap-2.5 p-2 rounded-lg hover:bg-[#19191b] transition-colors duration-150 text-left cursor-pointer focus-ring"
            >
              <Avatar
                src={user.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=placeholder'}
                alt={user.name || user.username}
                size="sm"
              />
              <div className="flex-1 min-w-0">
                <p className="text-[13px] leading-4 font-medium text-[#ededed] truncate">
                  {user.name || user.username}
                </p>
                <p className="text-[12px] leading-4 text-[#85858b] truncate mt-0.5">
                  @{user.username}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={logout}
              className="w-full h-9 px-2.5 rounded-lg flex items-center gap-2.5 text-[14px] text-[#a1a1a6] hover:text-[#e5484d] hover:bg-[#19191b] transition-colors duration-150 cursor-pointer focus-ring"
            >
              <span className="w-5 h-5 flex items-center justify-center shrink-0">
                <LogOut className="w-4 h-4" strokeWidth={1.5} />
              </span>
              <span>Log out</span>
            </button>
          </>
        ) : (
          <p className="text-[12px] text-[#85858b] px-2 py-2">Not signed in</p>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
