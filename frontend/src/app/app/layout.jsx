'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, MessageSquare } from 'lucide-react';
import Sidebar from '../../components/layout/Sidebar';
import MobileNav from '../../components/layout/MobileNav';
import CreatePostModal from '../../components/feed/CreatePostModal';
import BrandLogo from '../../components/ui/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function AppProtectedLayout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <LoadingSpinner
        fullScreen={true}
        size="md"
        text="Loading AnyThing"
        subtext="Syncing feed and messages"
      />
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#141415] text-[#ededed] flex-col md:flex-row">
      {/* Mobile Top Header */}
      <header className="md:hidden h-14 flex items-center justify-between px-4 border-b border-[#ededed]/[0.08] bg-[#0f0f10] z-40 shrink-0">
        <BrandLogo size="sm" onClick={() => router.push('/app')} />
        <div className="flex items-center gap-1">
          <Link
            href="/app/notifications"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] transition-colors duration-150 focus-ring"
            aria-label="Notifications"
          >
            <Bell className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </Link>
          <Link
            href="/app/messages"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] transition-colors duration-150 relative focus-ring"
            aria-label="Messages"
          >
            <MessageSquare className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </Link>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-60 shrink-0 h-full">
        <Sidebar onOpenCreatePost={() => setIsCreatePostOpen(true)} />
      </aside>

      {/* Main Content Area */}
      <main id="main-content" className="flex-1 overflow-y-auto pb-16 md:pb-0 relative h-full bg-[#111113]">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-14 z-50">
        <MobileNav onOpenCreatePost={() => setIsCreatePostOpen(true)} />
      </div>

      <CreatePostModal
        isOpen={isCreatePostOpen}
        onClose={() => setIsCreatePostOpen(false)}
      />
    </div>
  );
}
