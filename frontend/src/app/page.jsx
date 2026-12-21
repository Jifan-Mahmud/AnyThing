'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Video,
  MessageSquare,
  Film,
  Compass,
  ArrowUpRight,
  Heart,
  Bookmark,
  Phone,
  Home,
  Mic,
  Volume2,
  CheckCheck,
  Play,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import BrandLogo from '../components/ui/BrandLogo';
import { useAuth } from '../context/AuthContext';

const EASE_OUT = [0.23, 1, 0.32, 1];
const FLOATING_EMOJIS = ['✨', '🔥', '💖', '🚀', '🌟', '⚡', '💫', '🎉'];

const PREVIEW_TABS = [
  { id: 'feed', label: 'Feed', icon: Home },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'call', label: 'Call', icon: Phone },
];

const STORY_CREATORS = [
  { name: 'tania', seed: 'TaniaAkter', active: true },
  { name: 'rafiq', seed: 'RafiqHasan', active: true },
  { name: 'mehjabin', seed: 'MehjabinArt', active: true },
  { name: 'farhan', seed: 'FarhanLens', active: false },
];

function InteractiveShowcase() {
  const [activeTab, setActiveTab] = useState('feed');
  const [liked, setLiked] = useState(true);

  return (
    <div className="bezel-outer relative">
      <div className="bezel-inner-deep overflow-hidden">
        {/* Window Top Chrome */}
        <div className="h-11 px-4 border-b border-[#f2f1ef]/[0.07] flex items-center justify-between gap-3 bg-[#0c0c0e]">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#242429]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#242429]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#242429]" />
          </div>

          {/* Interactive View Switcher with layoutId */}
          <div
            role="tablist"
            aria-label="Preview modes"
            className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[#17171a] border border-[#f2f1ef]/[0.07]"
          >
            {PREVIEW_TABS.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative h-7 px-2.5 rounded-md flex items-center gap-1.5 text-[12px] font-medium transition-colors duration-150 cursor-pointer focus-ring ${
                    isSelected ? 'text-[#f2f1ef]' : 'text-[#7e7d87] hover:text-[#a1a0a8]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="heroPreviewTab"
                      transition={{ type: 'spring', duration: 0.35, bounce: 0.12 }}
                      className="absolute inset-0 rounded-md bg-[#26262b] border border-[#f2f1ef]/[0.08]"
                      aria-hidden="true"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" strokeWidth={1.5} />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <span className="hidden sm:inline font-mono text-[11px] text-[#7e7d87] shrink-0">
            /app
          </span>
        </div>

        {/* App Interior */}
        <div className="grid grid-cols-12 min-h-[390px] sm:min-h-[430px] bg-[#111113]">
          {/* Mini Left Rail */}
          <div className="hidden sm:flex sm:col-span-3 border-r border-[#f2f1ef]/[0.07] p-3 flex-col justify-between bg-[#0c0c0e]">
            <div className="space-y-1">
              <div className="px-2 pt-1 pb-3">
                <span className="inline-flex items-center font-display text-[14px] font-semibold tracking-[-0.03em]">
                  <span className="text-[#f2f1ef]">Any</span>
                  <span className="bg-gradient-to-r from-[#ff2e83] via-[#ff4b98] to-[#ffa07a] bg-clip-text text-transparent">
                    Thing
                  </span>
                  <span className="w-1 h-1 rounded-full bg-[#ffa07a] ml-0.5 mb-1.5" />
                </span>
              </div>
              {[
                { id: 'feed', label: 'Home', icon: Home },
                { id: 'reels', label: 'Reels', icon: Film },
                { id: 'explore', label: 'Explore', icon: Compass },
                { id: 'chat', label: 'Messages', icon: MessageSquare },
                { id: 'call', label: 'Calls', icon: Video },
              ].map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                const interactive = item.id === 'feed' || item.id === 'chat' || item.id === 'call';
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => interactive && setActiveTab(item.id)}
                    className={`w-full relative h-8 px-2.5 rounded-lg flex items-center gap-2 text-[12px] transition-colors duration-150 ${
                      active
                        ? 'bg-[#202024] text-[#f2f1ef]'
                        : interactive
                        ? 'text-[#a1a0a8] hover:text-[#f2f1ef] hover:bg-[#17171a] cursor-pointer'
                        : 'text-[#7e7d87] cursor-default'
                    }`}
                  >
                    {active && (
                      <span className="w-0.5 h-4 bg-[#ff2e83] rounded-r absolute left-0" />
                    )}
                    <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#f2f1ef]/[0.06] flex items-center gap-2 px-1">
              <div className="w-6 h-6 rounded-full overflow-hidden border border-[#f2f1ef]/[0.1] bg-[#17171a] shrink-0">
                <img
                  src="https://api.dicebear.com/7.x/avataaars/svg?seed=FarhanLens"
                  alt="farhan_lens"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#f2f1ef] truncate">farhan_lens</p>
                <p className="text-[10px] text-[#4cc38a]">Online</p>
              </div>
            </div>
          </div>

          {/* Interactive Stage */}
          <div className="col-span-12 sm:col-span-9 p-4 sm:p-5 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {activeTab === 'feed' && (
                <motion.div
                  key="feed"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
                >
                  <div className="md:col-span-7 rounded-xl border border-[#f2f1ef]/[0.08] bg-[#17171a] overflow-hidden">
                    <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#f2f1ef]/[0.06]">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full border-[1.5px] border-[#ff2e83] p-0.5">
                          <img
                            src="https://api.dicebear.com/7.x/avataaars/svg?seed=TaniaAkter"
                            alt="tania_akter"
                            className="w-full h-full rounded-full object-cover bg-[#202024]"
                          />
                        </div>
                        <div>
                          <p className="text-[12px] font-medium text-[#f2f1ef] leading-none">tania_akter</p>
                          <p className="font-mono text-[11px] text-[#7e7d87] mt-0.5 leading-none">Dhaka · 12m ago</p>
                        </div>
                      </div>
                      <span className="text-[11px] text-[#a1a0a8] px-2 py-0.5 rounded-md bg-[#202024] border border-[#f2f1ef]/[0.06]">
                        Following
                      </span>
                    </div>

                    <div className="aspect-[4/3] bg-[#0c0c0e] overflow-hidden">
                      <img
                        src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=900&auto=format&fit=crop"
                        alt="Portrait test shoot shared by tania_akter"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>

                    <div className="p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setLiked(!liked)}
                            aria-label={liked ? 'Unlike preview post' : 'Like preview post'}
                            className="cursor-pointer transition-transform duration-150 active:scale-[0.88]"
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                liked ? 'text-[#ff2e83] fill-[#ff2e83]' : 'text-[#a1a0a8]'
                              }`}
                              strokeWidth={1.5}
                            />
                          </button>
                          <MessageSquare className="w-4 h-4 text-[#a1a0a8]" strokeWidth={1.5} />
                        </div>
                        <Bookmark className="w-4 h-4 text-[#a1a0a8]" strokeWidth={1.5} />
                      </div>
                      <p className="text-[12px] text-[#f2f1ef] leading-snug">
                        <span className="font-medium mr-1.5">tania_akter</span>
                        <span className="text-[#a1a0a8]">Golden hour frame before cutting tonight’s reel</span>
                      </p>
                      <p className="font-mono text-[11px] text-[#7e7d87] tabular-nums">
                        {liked ? '149' : '148'} likes · 14 comments
                      </p>
                    </div>
                  </div>

                  <div className="md:col-span-5 flex flex-col gap-3">
                    <div className="rounded-xl border border-[#f2f1ef]/[0.08] bg-[#17171a] p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between pb-2 border-b border-[#f2f1ef]/[0.06]">
                        <div className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                          <span className="text-[12px] font-medium text-[#f2f1ef]">rafiq_hasan</span>
                        </div>
                        <span className="font-mono text-[11px] text-[#7e7d87]">2m</span>
                      </div>
                      <p className="text-[12px] text-[#a1a0a8] bg-[#202024] px-2.5 py-2 rounded-lg rounded-bl-sm">
                        Just exported the final color grade
                      </p>
                      <p className="text-[12px] text-[#0c0c0e] bg-[#f2f1ef] px-2.5 py-2 rounded-lg rounded-br-sm ml-5">
                        Send it over, jumping on voice
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#f2f1ef]/[0.08] bg-[#17171a] p-3.5">
                      <p className="text-[11px] text-[#7e7d87] mb-2.5">Stories today</p>
                      <div className="flex items-center gap-2.5">
                        {STORY_CREATORS.map((s) => (
                          <div key={s.name} className="flex flex-col items-center gap-1 min-w-0">
                            <div
                              className={`w-9 h-9 rounded-full p-0.5 ${
                                s.active
                                  ? 'bg-gradient-to-tr from-[#ff2e83] to-[#ffa07a]'
                                  : 'bg-[#2a2a30]'
                              }`}
                            >
                              <img
                                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${s.seed}`}
                                alt={s.name}
                                className="w-full h-full rounded-full object-cover bg-[#111113]"
                              />
                            </div>
                            <span className="text-[10px] text-[#7e7d87] truncate">{s.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'chat' && (
                <motion.div
                  key="chat"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  className="rounded-xl border border-[#f2f1ef]/[0.08] bg-[#17171a] p-4 space-y-4"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-[#f2f1ef]/[0.06]">
                    <div className="flex items-center gap-2.5">
                      <div className="relative">
                        <img
                          src="https://api.dicebear.com/7.x/avataaars/svg?seed=RafiqHasan"
                          alt="rafiq_hasan"
                          className="w-8 h-8 rounded-full bg-[#202024] border border-[#f2f1ef]/[0.1]"
                        />
                        <span className="w-2 h-2 rounded-full bg-[#4cc38a] border border-[#17171a] absolute bottom-0 right-0" />
                      </div>
                      <div>
                        <p className="text-[13px] font-medium text-[#f2f1ef] leading-none">rafiq_hasan</p>
                        <p className="text-[11px] text-[#7e7d87] mt-1 leading-none">Active now</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('call')}
                      className="h-7 px-2.5 rounded-md bg-[#202024] hover:bg-[#2a2a30] border border-[#f2f1ef]/[0.08] text-[12px] text-[#f2f1ef] inline-flex items-center gap-1.5 cursor-pointer transition-colors duration-150"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#4cc38a]" strokeWidth={1.5} />
                      <span>Call</span>
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    <div className="max-w-[78%] bg-[#202024] border border-[#f2f1ef]/[0.06] text-[#f2f1ef] text-[13px] px-3 py-2 rounded-xl rounded-bl-sm">
                      Are we uploading the rooftop timelapse tonight?
                    </div>
                    <div className="max-w-[78%] ml-auto bg-[#f2f1ef] text-[#0c0c0e] text-[13px] px-3 py-2 rounded-xl rounded-br-sm">
                      Yes, audio is synced. Dropping it in Reels right after dinner.
                    </div>
                    <div className="flex items-center justify-end gap-1 font-mono text-[11px] text-[#7e7d87]">
                      <span>20:14</span>
                      <CheckCheck className="w-3.5 h-3.5 text-[#ff2e83]" strokeWidth={1.5} />
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'call' && (
                <motion.div
                  key="call"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  className="rounded-xl border border-[#f2f1ef]/[0.08] bg-[#0c0c0e] p-8 flex flex-col items-center text-center"
                >
                  <div className="w-20 h-20 rounded-full overflow-hidden border border-[#f2f1ef]/[0.14] bg-[#17171a] mb-4">
                    <img
                      src="https://api.dicebear.com/7.x/avataaars/svg?seed=MehjabinArt"
                      alt="mehjabin_art"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="font-display text-[20px] font-medium text-[#f2f1ef]">mehjabin_art</p>
                  <div className="flex items-center gap-2 mt-1 mb-6">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                    <span className="font-mono text-[13px] text-[#a1a0a8] tabular-nums">04:12 · WebRTC</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-full bg-[#202024] border border-[#f2f1ef]/[0.08] flex items-center justify-center text-[#f2f1ef]">
                      <Mic className="w-4 h-4" strokeWidth={1.5} />
                    </span>
                    <span className="w-12 h-10 rounded-full bg-[#e5484d] flex items-center justify-center text-white">
                      <Phone className="w-4 h-4 rotate-[135deg]" strokeWidth={1.5} />
                    </span>
                    <span className="w-10 h-10 rounded-full bg-[#202024] border border-[#f2f1ef]/[0.08] flex items-center justify-center text-[#f2f1ef]">
                      <Volume2 className="w-4 h-4" strokeWidth={1.5} />
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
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
    <div className="min-h-[100dvh] bg-[#111113] text-[#f2f1ef] overflow-x-hidden relative">
      {/* Subtle directional warm darkroom wash behind hero */}
      <div
        className="pointer-events-none absolute top-0 left-0 right-0 h-[760px] z-0"
        style={{
          background:
            'radial-gradient(60% 50% at 22% 18%, rgba(255, 46, 131, 0.08), transparent 70%), radial-gradient(50% 45% at 78% 12%, rgba(255, 160, 122, 0.06), transparent 72%)',
        }}
        aria-hidden="true"
      />

      {/* Upward-floating emojis preserved per user request */}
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

      {/* Detached Floating Island Navigation */}
      <header className="sticky top-0 z-40 pt-4 px-4 sm:px-6">
        <div className="max-w-[1280px] mx-auto h-14 px-4 sm:px-5 rounded-full bg-[#17171a]/80 backdrop-blur-xl border border-[#f2f1ef]/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_32px_-12px_rgba(6,6,10,0.65)] flex items-center justify-between">
          <BrandLogo size="md" onClick={() => router.push('/')} />

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-[14px] text-[#a1a0a8] hover:text-[#f2f1ef] transition-colors duration-150 px-2.5 py-1.5 rounded-full focus-ring"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="group h-9 pl-4 pr-1.5 rounded-full bg-[#f2f1ef] hover:bg-white text-[#0c0c0e] text-[13px] font-medium inline-flex items-center gap-2 transition-[background-color,transform] duration-150 active:scale-[0.97] focus-ring"
            >
              <span>Create account</span>
              <span className="w-6 h-6 rounded-full bg-[#0c0c0e]/10 flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-[1px]">
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </span>
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content">
        {/* Hero: Asymmetric Split */}
        <section className="relative z-10 max-w-[1280px] mx-auto px-6 pt-14 pb-20 lg:pt-20 lg:pb-24 min-h-[calc(100svh-88px)] flex items-center">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center w-full">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="lg:col-span-5 text-left"
            >
              <h1 className="font-display text-[40px] sm:text-[52px] lg:text-[60px] leading-[1.03] tracking-[-0.035em] font-medium text-[#f2f1ef]">
                Share photos, reels, and live calls in one place
              </h1>
              <p className="mt-5 text-[16px] sm:text-[17px] leading-[27px] text-[#a1a0a8] max-w-[33rem]">
                Publish posts and 24-hour stories, message people in real time, and start browser audio or video calls without switching apps.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/signup"
                  className="group h-12 pl-5 pr-2 rounded-full bg-[#f2f1ef] hover:bg-white text-[#0c0c0e] text-[14px] font-medium inline-flex items-center gap-3 transition-[background-color,transform] duration-150 active:scale-[0.97] focus-ring"
                >
                  <span>Create account</span>
                  <span className="w-8 h-8 rounded-full bg-[#0c0c0e]/10 flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
                  </span>
                </Link>
                <Link
                  href="/login"
                  className="h-12 px-5 rounded-full bg-[#17171a] hover:bg-[#202024] border border-[#f2f1ef]/[0.1] text-[#f2f1ef] text-[14px] font-medium inline-flex items-center justify-center transition-[background-color,transform] duration-150 active:scale-[0.97] focus-ring"
                >
                  Sign in
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
              className="lg:col-span-7"
            >
              <InteractiveShowcase />
            </motion.div>
          </div>
        </section>

        {/* Asymmetric Bento Grid Features */}
        <section className="relative z-10 max-w-[1280px] mx-auto px-6 py-20 lg:py-28 border-t border-[#f2f1ef]/[0.07]">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="max-w-[38rem] mb-12"
          >
            <h2 className="font-display text-[32px] sm:text-[40px] leading-[1.1] tracking-[-0.03em] font-medium text-[#f2f1ef]">
              Built around how people actually stay in touch
            </h2>
            <p className="mt-3 text-[15px] leading-6 text-[#a1a0a8]">
              Each surface focuses on a single job: publishing media, reading your feed, messaging friends, and talking live.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Tile 1 (Wide 7-col): Direct Messages */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="md:col-span-7 bezel-outer"
            >
              <div className="bezel-inner p-6 sm:p-8 h-full flex flex-col justify-between gap-8">
                <div className="space-y-2 max-w-[30rem]">
                  <div className="flex items-center gap-2 text-[#a1a0a8] text-[13px]">
                    <MessageSquare className="w-4 h-4" strokeWidth={1.5} />
                    <span>WebSocket messaging</span>
                  </div>
                  <h3 className="font-display text-[24px] leading-7 tracking-[-0.02em] font-medium text-[#f2f1ef]">
                    Real-time direct messages
                  </h3>
                  <p className="text-[14px] leading-6 text-[#a1a0a8]">
                    Persistent Socket.io rooms deliver messages immediately with read receipts and online presence.
                  </p>
                </div>

                <div className="rounded-xl bg-[#0c0c0e] border border-[#f2f1ef]/[0.06] p-4 space-y-2.5">
                  <div className="flex items-end gap-2">
                    <img
                      src="https://api.dicebear.com/7.x/avataaars/svg?seed=TaniaAkter"
                      alt="tania_akter"
                      className="w-6 h-6 rounded-full bg-[#17171a] shrink-0"
                    />
                    <div className="bg-[#17171a] border border-[#f2f1ef]/[0.07] text-[13px] text-[#f2f1ef] px-3 py-2 rounded-xl rounded-bl-sm">
                      Did the sunset photos finish uploading?
                    </div>
                  </div>
                  <div className="flex items-end justify-end gap-2">
                    <div className="bg-[#f2f1ef] text-[#0c0c0e] text-[13px] px-3 py-2 rounded-xl rounded-br-sm">
                      Just went live on the feed.
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-1 font-mono text-[11px] text-[#7e7d87]">
                    <span>Seen</span>
                    <CheckCheck className="w-3.5 h-3.5 text-[#ff2e83]" strokeWidth={1.5} />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Tile 2 (Narrow 5-col): Audio & Video Calls */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.06, ease: EASE_OUT }}
              className="md:col-span-5 bezel-outer"
            >
              <div className="bezel-inner p-6 sm:p-8 h-full flex flex-col justify-between gap-8">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[#a1a0a8] text-[13px]">
                    <Video className="w-4 h-4" strokeWidth={1.5} />
                    <span>Peer-to-peer WebRTC</span>
                  </div>
                  <h3 className="font-display text-[24px] leading-7 tracking-[-0.02em] font-medium text-[#f2f1ef]">
                    Audio and video calls
                  </h3>
                  <p className="text-[14px] leading-6 text-[#a1a0a8]">
                    Call directly from any chat thread with mute, camera toggle, and live duration.
                  </p>
                </div>

                <div className="rounded-xl bg-[#0c0c0e] border border-[#f2f1ef]/[0.06] p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[#17171a] border border-[#f2f1ef]/[0.1] overflow-hidden shrink-0">
                      <img
                        src="https://api.dicebear.com/7.x/avataaars/svg?seed=RafiqHasan"
                        alt="rafiq_hasan"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-[#f2f1ef] truncate">rafiq_hasan</p>
                      <p className="text-[12px] text-[#4cc38a] inline-flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                        Connected
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[13px] text-[#a1a0a8] tabular-nums shrink-0">
                    04:12
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Tile 3 (Narrow 5-col): 24-hour Stories */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="md:col-span-5 bezel-outer"
            >
              <div className="bezel-inner p-6 sm:p-8 h-full flex flex-col justify-between gap-8">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[#a1a0a8] text-[13px]">
                    <Compass className="w-4 h-4" strokeWidth={1.5} />
                    <span>Daily moments</span>
                  </div>
                  <h3 className="font-display text-[24px] leading-7 tracking-[-0.02em] font-medium text-[#f2f1ef]">
                    24-hour stories
                  </h3>
                  <p className="text-[14px] leading-6 text-[#a1a0a8]">
                    Share quick photo and video updates that disappear automatically after a day.
                  </p>
                </div>

                <div className="flex items-center gap-3 overflow-x-auto hide-scrollbar pt-1">
                  {STORY_CREATORS.map((s) => (
                    <div key={s.name} className="flex flex-col items-center gap-1.5 shrink-0">
                      <div
                        className={`w-12 h-12 rounded-full p-0.5 ${
                          s.active
                            ? 'bg-gradient-to-tr from-[#ff2e83] to-[#ffa07a]'
                            : 'bg-[#2a2a30]'
                        }`}
                      >
                        <img
                          src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${s.seed}`}
                          alt={s.name}
                          className="w-full h-full rounded-full object-cover bg-[#0c0c0e]"
                        />
                      </div>
                      <span className="text-[11px] text-[#7e7d87]">{s.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Tile 4 (Wide 7-col): Vertical Reels */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.06, ease: EASE_OUT }}
              className="md:col-span-7 bezel-outer"
            >
              <div className="bezel-inner p-6 sm:p-8 h-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div className="space-y-2 max-w-[22rem]">
                  <div className="flex items-center gap-2 text-[#a1a0a8] text-[13px]">
                    <Film className="w-4 h-4" strokeWidth={1.5} />
                    <span>Vertical playback</span>
                  </div>
                  <h3 className="font-display text-[24px] leading-7 tracking-[-0.02em] font-medium text-[#f2f1ef]">
                    Reels and explore grid
                  </h3>
                  <p className="text-[14px] leading-6 text-[#a1a0a8]">
                    Snap-scroll through short videos with sound toggle, comments, and quick creator search.
                  </p>
                </div>

                <div className="flex items-end gap-3 shrink-0">
                  <div className="w-24 sm:w-28 aspect-[9/14] rounded-xl overflow-hidden border border-[#f2f1ef]/[0.1] bg-[#0c0c0e] relative">
                    <img
                      src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=400&auto=format&fit=crop"
                      alt="Abstract motion visual preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <Play className="w-3.5 h-3.5 text-[#f2f1ef] fill-[#f2f1ef] absolute bottom-2.5 left-2.5" strokeWidth={1.5} />
                  </div>
                  <div className="w-24 sm:w-28 aspect-[9/16] rounded-xl overflow-hidden border border-[#f2f1ef]/[0.1] bg-[#0c0c0e] relative">
                    <img
                      src="https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?q=80&w=400&auto=format&fit=crop"
                      alt="Geometric study reel preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <Play className="w-3.5 h-3.5 text-[#f2f1ef] fill-[#f2f1ef] absolute bottom-2.5 left-2.5" strokeWidth={1.5} />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="relative z-10 max-w-[1280px] mx-auto px-6 pb-20 lg:pb-24">
          <div className="bezel-outer">
            <div className="bezel-inner p-8 sm:p-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="max-w-[32rem]">
                <h2 className="font-display text-[26px] sm:text-[32px] leading-[1.15] tracking-[-0.025em] font-medium text-[#f2f1ef]">
                  Ready to share your first post
                </h2>
                <p className="mt-2 text-[14px] sm:text-[15px] text-[#a1a0a8]">
                  Create an account with email or Google and start posting, chatting, and calling right away.
                </p>
              </div>
              <Link
                href="/signup"
                className="group h-12 pl-5 pr-2 rounded-full bg-[#f2f1ef] hover:bg-white text-[#0c0c0e] text-[14px] font-medium inline-flex items-center gap-3 shrink-0 transition-[background-color,transform] duration-150 active:scale-[0.97] focus-ring"
              >
                <span>Create account</span>
                <span className="w-8 h-8 rounded-full bg-[#0c0c0e]/10 flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
                </span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#f2f1ef]/[0.07] py-8 px-6 bg-[#111113]/90">
        <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#7e7d87]">
          <BrandLogo size="sm" onClick={() => router.push('/')} />
          <div className="flex items-center gap-6">
            <Link href="/login" className="hover:text-[#f2f1ef] transition-colors duration-150">
              Log in
            </Link>
            <Link href="/signup" className="hover:text-[#f2f1ef] transition-colors duration-150">
              Create account
            </Link>
          </div>
          <p>© 2026 AnyThing</p>
        </div>
      </footer>
    </div>
  );
}
