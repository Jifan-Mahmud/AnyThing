'use client';

import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Heart, Send } from 'lucide-react';
import { motion } from 'motion/react';
import Avatar from '../ui/Avatar';

const StoryViewerModal = ({ isOpen, onClose, storyUser }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setProgress(0);
      return;
    }

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          onClose();
          return 100;
        }
        return prev + 1;
      });
    }, 30);

    return () => clearInterval(interval);
  }, [isOpen, onClose]);

  if (!isOpen || !storyUser) return null;

  const handleNext = (e) => {
    e.stopPropagation();
    onClose();
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    setProgress(0);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/85 backdrop-blur-sm">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close story"
        className="absolute top-4 right-4 text-[#ededed] hover:bg-[#232325] z-50 w-9 h-9 bg-[#19191b] border border-[#ededed]/[0.08] rounded-lg flex items-center justify-center transition-colors duration-150 cursor-pointer"
      >
        <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
      </button>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full h-full md:w-[400px] md:h-[760px] md:max-h-[90vh] bg-[#0f0f10] md:rounded-2xl overflow-hidden flex flex-col border border-[#ededed]/[0.08]"
      >
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 right-0 z-20 flex gap-1 p-4">
          <div className="h-0.5 bg-white/25 flex-1 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#ededed] origin-left"
              style={{ transform: `scaleX(${progress / 100})` }}
            />
          </div>
        </div>

        {/* User Info Header */}
        <div className="absolute top-8 left-0 right-0 z-20 flex items-center gap-2.5 px-4">
          <Avatar src={storyUser.avatar} alt={storyUser.username} size="sm" />
          <span className="text-[#ededed] font-medium text-[14px]">{storyUser.username}</span>
          <span className="font-mono text-[#ededed]/70 text-[12px]">2h</span>
        </div>

        {/* Media */}
        {storyUser.stories && storyUser.stories.length > 0 ? (
          storyUser.stories[0].mediaType === 'video' ||
          storyUser.stories[0].mediaUrl?.endsWith('.mp4') ? (
            <video
              src={storyUser.stories[0].mediaUrl}
              className="w-full h-full object-cover"
              autoPlay
              loop
              muted
              playsInline
            />
          ) : (
            <img
              src={storyUser.stories[0].mediaUrl}
              alt="Story content"
              className="w-full h-full object-cover"
            />
          )
        ) : (
          <img
            src={`https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=800&auto=format&fit=crop&seed=${storyUser.id}`}
            alt="Story content"
            className="w-full h-full object-cover"
          />
        )}

        {/* Tap zones */}
        <div className="absolute inset-y-0 left-0 w-1/3 z-10 cursor-pointer" onClick={handlePrev} />
        <div className="absolute inset-y-0 right-0 w-2/3 z-10 cursor-pointer" onClick={handleNext} />

        {/* Reply Bar */}
        <div className="absolute bottom-0 left-0 right-0 z-30 p-4 bg-gradient-to-t from-black/80 to-transparent">
          <div className="flex items-center gap-2 bg-[#141415]/90 border border-[#ededed]/[0.12] rounded-lg px-3 h-10">
            <input
              type="text"
              placeholder={`Reply to ${storyUser.username}`}
              className="flex-1 bg-transparent text-[#ededed] placeholder:text-[#85858b] focus:outline-none text-[13px] z-40 relative"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              type="button"
              onClick={(e) => e.stopPropagation()}
              aria-label="React"
              className="text-[#a1a1a6] hover:text-[#ff2e83] transition-colors duration-150 cursor-pointer z-40 relative"
            >
              <Heart className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={(e) => e.stopPropagation()}
              aria-label="Send reply"
              className="text-[#a1a1a6] hover:text-[#ededed] transition-colors duration-150 cursor-pointer z-40 relative"
            >
              <Send className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Desktop Nav Buttons */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous story"
          className="hidden md:flex absolute top-1/2 -left-12 -translate-y-1/2 w-9 h-9 bg-[#19191b] border border-[#ededed]/[0.08] hover:bg-[#232325] rounded-lg text-[#ededed] items-center justify-center transition-colors duration-150 cursor-pointer"
        >
          <ChevronLeft className="w-[18px] h-[18px]" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next story"
          className="hidden md:flex absolute top-1/2 -right-12 -translate-y-1/2 w-9 h-9 bg-[#19191b] border border-[#ededed]/[0.08] hover:bg-[#232325] rounded-lg text-[#ededed] items-center justify-center transition-colors duration-150 cursor-pointer"
        >
          <ChevronRight className="w-[18px] h-[18px]" strokeWidth={1.5} />
        </button>
      </motion.div>
    </div>
  );
};

export default StoryViewerModal;
