'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Video,
  MessageSquare,
  Film,
  Compass,
  ArrowRight,
  Heart,
  Bookmark,
  Phone,
  Home,
} from 'lucide-react';
import { motion } from 'motion/react';
import BrandLogo from '../components/ui/BrandLogo';
import { useAuth } from '../context/AuthContext';

const EASE = [0.22, 1, 0.36, 1];

const FLOATING_EMOJIS = ['✨', '🔥', '💖', '🚀', '🌟', '⚡', '💫', '🎉'];

const CAPABILITIES = [
  { label: 'Direct messaging', value: 'WebSocket', detail: 'Instant delivery and read receipts' },
  { label: 'Voice and video', value: 'WebRTC', detail: 'Browser-to-browser calling' },
  { label: 'Daily updates', value: '24-hour', detail: 'Photo and video stories' },
  { label: 'Short video', value: 'Vertical', detail: 'Full-screen reels playback' },
];

const FEATURES = [
  {
    icon: MessageSquare,
    title: 'Direct messages',
    description: 'Real-time conversations with typing indicators, read receipts, and instant delivery over WebSockets',
  },
  {
    icon: Video,
    title: 'Audio and video calls',
    description: 'Peer-to-peer WebRTC calls started straight from any chat thread with mute and camera controls',
  },
  {
    icon: Film,
    title: 'Reels and stories',
    description: 'Share 24-hour disappearing stories or full-screen vertical reels with music and comments',
  },
  {
    icon: Compass,
    title: 'Explore and follow',
    description: 'Browse posts across the community, search creators by handle, and build your feed',
  },
];

function ProductPreview() {
  return (
    <div className="rounded-2xl border border-[#ededed]/[0.08] bg-[#0f0f10] overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.5)]">
      {/* Window Chrome */}
      <div className="h-10 px-4 border-b border-[#ededed]/[0.08] flex items-center justify-between bg-[#0f0f10]">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="w-2.5 h-2.5 rounded-full bg-[#232325]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#232325]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#232325]" />
        </div>
        <span className="font-mono text-[12px] text-[#85858b]">any-thing-three.vercel.app/app</span>
        <span className="w-8" aria-hidden="true" />
      </div>

      {/* App Shell Inside Preview */}
      <div className="grid grid-cols-12 min-h-[380px] sm:min-h-[420px]">
        {/* Mini Sidebar Rail */}
        <div className="hidden sm:flex sm:col-span-3 border-r border-[#ededed]/[0.08] p-3 flex-col gap-1 bg-[#0f0f10]">
          <div className="px-2 py-2 mb-2">
            <span className="inline-flex items-center text-[13px] font-semibold tracking-[-0.02em]">
              <span className="text-[#ededed]">Any</span>
              <span className="bg-gradient-to-r from-[#ff2e83] via-[#ff4b98] to-[#ffa07a] bg-clip-text text-transparent">
                Thing
              </span>
              <span className="w-1 h-1 rounded-full bg-[#ffa07a] ml-0.5 mb-1.5" />
            </span>
          </div>
          {[
            { label: 'Home', icon: Home, active: true },
            { label: 'Reels', icon: Film, active: false },
            { label: 'Explore', icon: Compass, active: false },
            { label: 'Messages', icon: MessageSquare, active: false },
          ].map((row) => {
            const Icon = row.icon;
            return (
              <div
                key={row.label}
                className={`h-8 px-2 rounded-lg flex items-center gap-2 text-[12px] ${
                  row.active
                    ? 'bg-[#232325] text-[#ededed] relative'
                    : 'text-[#85858b]'
                }`}
              >
                {row.active && (
                  <span className="w-0.5 h-4 bg-[#ff2e83] rounded-r absolute left-0" />
                )}
                <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                <span>{row.label}</span>
              </div>
            );
          })}
        </div>

        {/* Main Content: One Real Post Card */}
        <div className="col-span-12 sm:col-span-5 p-4 border-b sm:border-b-0 sm:border-r border-[#ededed]/[0.08] bg-[#141415]">
          <div className="rounded-xl border border-[#ededed]/[0.08] bg-[#19191b] overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2.5 border-b border-[#ededed]/[0.06]">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full border border-[#ff2e83] p-0.5">
                  <div className="w-full h-full rounded-full bg-[#232325] overflow-hidden">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=120&auto=format&fit=crop"
                      alt="Sara Jenkins"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div>
                  <p className="text-[12px] font-medium text-[#ededed] leading-none">sara_jenkins</p>
                  <p className="font-mono text-[11px] text-[#85858b] mt-0.5 leading-none">12m ago</p>
                </div>
              </div>
              <span className="text-[11px] text-[#a1a1a6] px-2 py-1 rounded bg-[#232325]">Following</span>
            </div>

            <div className="aspect-[4/3] bg-[#0f0f10] overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800&auto=format&fit=crop"
                alt="Portrait photograph shared on AnyThing"
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Heart className="w-4 h-4 text-[#ff2e83] fill-[#ff2e83]" strokeWidth={1.5} />
                  <MessageSquare className="w-4 h-4 text-[#a1a1a6]" strokeWidth={1.5} />
                </div>
                <Bookmark className="w-4 h-4 text-[#a1a1a6]" strokeWidth={1.5} />
              </div>
              <p className="text-[12px] text-[#ededed] leading-snug">
                <span className="font-medium mr-1.5">sara_jenkins</span>
                <span className="text-[#a1a1a6]">Morning test shoot before editing the reel</span>
              </p>
              <p className="font-mono text-[11px] text-[#85858b] tabular-nums">148 likes · 12 comments</p>
            </div>
          </div>
        </div>

        {/* Right Rail: Live Chat & Call Status */}
        <div className="col-span-12 sm:col-span-4 p-4 bg-[#141415] flex flex-col justify-between gap-4">
          <div className="rounded-xl border border-[#ededed]/[0.08] bg-[#19191b] p-3 flex flex-col gap-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-[#ededed]/[0.06]">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                <span className="text-[12px] font-medium text-[#ededed]">nadia_r</span>
              </div>
              <span className="text-[11px] text-[#85858b]">Online</span>
            </div>

            <div className="space-y-2 text-[12px] leading-snug">
              <div className="bg-[#232325] text-[#ededed] px-2.5 py-2 rounded-lg rounded-bl-sm">
                Uploaded the new reel cut
              </div>
              <div className="bg-[#ededed] text-[#0f0f10] px-2.5 py-2 rounded-lg rounded-br-sm ml-4">
                Checking it now, call in 5?
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#ededed]/[0.08] bg-[#19191b] p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#232325] flex items-center justify-center text-[#4cc38a]">
                  <Phone className="w-3.5 h-3.5" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="text-[12px] font-medium text-[#ededed] leading-none">Audio call</p>
                  <p className="text-[11px] text-[#85858b] mt-1 leading-none">Connected</p>
                </div>
              </div>
              <span className="font-mono text-[12px] text-[#a1a1a6] tabular-nums">04:12</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      router.replace('/app');
    }
  }, [loading, user, router]);

  return (
    <div className="min-h-screen bg-[#141415] text-[#ededed] overflow-x-hidden relative">
      {/* Floating upward emojis */}
      <div
        className="fixed inset-0 pointer-events-none overflow-hidden z-0"
        aria-hidden="true"
      >
        {FLOATING_EMOJIS.map((emoji, idx) => (
          <div
            key={idx}
            className="absolute top-0 animate-fly-up select-none"
            style={{
              left: `${6 + ((idx * 12) % 88)}%`,
              animationDuration: `${14 + (idx % 4) * 3}s`,
              animationDelay: `-${idx * 2.1}s`,
              fontSize: '1.5rem',
            }}
          >
            {emoji}
          </div>
        ))}
      </div>

      {/* Quiet Navigation Header */}
      <header className="sticky top-0 z-50 h-16 bg-[#141415]/90 backdrop-blur-md border-b border-[#ededed]/[0.08]">
        <div className="max-w-[1280px] mx-auto px-6 h-full flex items-center justify-between">
          <BrandLogo size="md" onClick={() => router.push('/')} />

          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-[14px] text-[#a1a1a6] hover:text-[#ededed] transition-colors duration-150 focus-ring rounded px-2 py-1"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="h-9 px-4 rounded-lg bg-[#ededed] hover:bg-white text-[#0f0f10] text-[14px] font-medium inline-flex items-center justify-center transition-[background-color,transform] duration-150 active:scale-[0.98] focus-ring"
            >
              Create account
            </Link>
          </div>
        </div>
      </header>

      {/* Hero: Asymmetric Split */}
      <section className="relative z-10 max-w-[1280px] mx-auto px-6 pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="lg:col-span-5 text-left"
          >
            <h1 className="text-[36px] sm:text-[48px] lg:text-[56px] leading-[1.06] tracking-[-0.03em] font-medium text-[#ededed]">
              Share photos, reels, and live calls in one place
            </h1>
            <p className="mt-5 text-[16px] sm:text-[18px] leading-[28px] text-[#a1a1a6] max-w-[32rem]">
              AnyThing brings posts, 24-hour stories, real-time messaging, and browser-based voice and video calling into a single workspace built for speed
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/signup"
                className="h-11 px-5 rounded-lg bg-[#ededed] hover:bg-white text-[#0f0f10] text-[14px] font-medium inline-flex items-center gap-2 transition-[background-color,transform] duration-150 active:scale-[0.98] focus-ring"
              >
                <span>Create account</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
              <Link
                href="/login"
                className="h-11 px-5 rounded-lg bg-[#232325] hover:bg-[#2a2a2d] border border-[#ededed]/[0.08] text-[#ededed] text-[14px] font-medium inline-flex items-center justify-center transition-colors duration-150 focus-ring"
              >
                Sign in
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: EASE }}
            className="lg:col-span-7"
          >
            <ProductPreview />
          </motion.div>
        </div>
      </section>

      {/* Factual Capabilities Strip */}
      <section className="relative z-10 border-y border-[#ededed]/[0.08] bg-[#0f0f10]/85">
        <div className="max-w-[1280px] mx-auto px-6 py-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {CAPABILITIES.map((item) => (
              <div key={item.label} className="space-y-1">
                <p className="text-[12px] text-[#85858b]">{item.label}</p>
                <p className="text-[28px] leading-none font-medium tracking-[-0.02em] text-[#ededed] tabular-nums py-1">
                  {item.value}
                </p>
                <p className="text-[13px] text-[#a1a1a6]">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="relative z-10 max-w-[1280px] mx-auto px-6 py-20 lg:py-24">
        <div className="max-w-[36rem] mb-12">
          <h2 className="text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.02em] font-medium text-[#ededed]">
            Built around how people actually stay in touch
          </h2>
          <p className="mt-3 text-[15px] leading-6 text-[#a1a1a6]">
            No bloated feeds or cluttered toolbars. Just the essentials for publishing media and talking with people you follow
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="p-6 rounded-2xl bg-[#19191b] border border-[#ededed]/[0.08] flex flex-col gap-4"
              >
                <div className="w-9 h-9 rounded-lg bg-[#232325] border border-[#ededed]/[0.08] flex items-center justify-center text-[#a1a1a6]">
                  <Icon className="w-[18px] h-[18px]" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="text-[15px] font-medium text-[#ededed] mb-1.5">
                    {feature.title}
                  </h3>
                  <p className="text-[14px] leading-5 text-[#a1a1a6]">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="relative z-10 max-w-[1280px] mx-auto px-6 pb-20 lg:pb-24">
        <div className="rounded-2xl bg-[#19191b] border border-[#ededed]/[0.08] p-8 sm:p-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="max-w-[32rem]">
            <h2 className="text-[24px] sm:text-[28px] leading-[1.2] tracking-[-0.02em] font-medium text-[#ededed]">
              Start sharing on AnyThing
            </h2>
            <p className="mt-2 text-[14px] sm:text-[15px] text-[#a1a1a6]">
              Sign up with email or Google to post photos, reels, and start messaging right away
            </p>
          </div>
          <Link
            href="/signup"
            className="h-11 px-5 rounded-lg bg-[#ededed] hover:bg-white text-[#0f0f10] text-[14px] font-medium inline-flex items-center justify-center gap-2 shrink-0 transition-[background-color,transform] duration-150 active:scale-[0.98] focus-ring"
          >
            <span>Create account</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#ededed]/[0.08] py-8 px-6 bg-[#141415]/90">
        <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#85858b]">
          <BrandLogo size="sm" onClick={() => router.push('/')} />
          <div className="flex items-center gap-6">
            <Link href="/login" className="hover:text-[#ededed] transition-colors duration-150">Log in</Link>
            <Link href="/signup" className="hover:text-[#ededed] transition-colors duration-150">Sign up</Link>
          </div>
          <p>© 2026 AnyThing</p>
        </div>
      </footer>
    </div>
  );
}
