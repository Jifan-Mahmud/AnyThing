'use client';

import React, { useState } from 'react';
import { X, Music, Type, Smile, ChevronRight, Play } from 'lucide-react';
import { toast } from 'react-toastify';
import { motion } from 'motion/react';

const MOCK_MUSIC = [
  { id: 1, title: 'Stay With Me', artist: 'Lofi Girl' },
  { id: 2, title: 'Midnight City', artist: 'M83' },
  { id: 3, title: 'Blinding Lights', artist: 'The Weeknd' },
];

const StoryEditorModal = ({ isOpen, onClose, mediaFile, onStoryShared }) => {
  const [selectedMusic, setSelectedMusic] = useState(null);
  const [isMusicOpen, setIsMusicOpen] = useState(false);

  if (!isOpen || !mediaFile) return null;

  const handleShare = async () => {
    try {
      const formData = new FormData();
      formData.append('media', mediaFile);

      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/stories', {
        method: 'POST',
        headers,
        body: formData,
        credentials: 'include',
      });

      const data = await res.json();
      if (res.ok && data.success) {
        toast.success('Shared to your story');
        if (onStoryShared) onStoryShared(data.data);
        onClose();
      } else {
        toast.error(data.message || 'Failed to upload story');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to share story');
    }
  };

  const mediaUrl = URL.createObjectURL(mediaFile);
  const isVideo = mediaFile.type.startsWith('video/');

  return (
    <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-sm flex items-center justify-center p-0 md:p-4">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md h-full md:h-[85vh] md:rounded-2xl overflow-hidden bg-[#0f0f10] flex flex-col border border-[#ededed]/[0.08]"
      >
        <div className="flex-1 relative">
          {isVideo ? (
            <video src={mediaUrl} className="w-full h-full object-cover" autoPlay loop muted />
          ) : (
            <img src={mediaUrl} alt="Story preview" className="w-full h-full object-cover" />
          )}

          <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-20">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-9 h-9 bg-[#141415]/80 border border-[#ededed]/[0.1] rounded-lg text-[#ededed] hover:bg-[#232325] flex items-center justify-center transition-colors duration-150 cursor-pointer"
            >
              <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label="Add text"
                className="w-9 h-9 bg-[#141415]/80 border border-[#ededed]/[0.1] rounded-lg text-[#ededed] hover:bg-[#232325] flex items-center justify-center transition-colors duration-150 cursor-pointer"
              >
                <Type className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                aria-label="Add sticker"
                className="w-9 h-9 bg-[#141415]/80 border border-[#ededed]/[0.1] rounded-lg text-[#ededed] hover:bg-[#232325] flex items-center justify-center transition-colors duration-150 cursor-pointer"
              >
                <Smile className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                aria-label="Select music"
                onClick={() => setIsMusicOpen(!isMusicOpen)}
                className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors duration-150 cursor-pointer ${
                  selectedMusic
                    ? 'bg-[#ededed] text-[#0f0f10] border-transparent'
                    : 'bg-[#141415]/80 border-[#ededed]/[0.1] text-[#ededed] hover:bg-[#232325]'
                }`}
              >
                <Music className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {isMusicOpen && (
            <div className="absolute inset-0 z-30 bg-[#141415]/95 p-6 flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-[#ededed] font-medium text-[16px]">Music</h3>
                <button
                  type="button"
                  onClick={() => setIsMusicOpen(false)}
                  aria-label="Close music"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] cursor-pointer"
                >
                  <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
                </button>
              </div>
              <div className="space-y-2">
                {MOCK_MUSIC.map((song) => (
                  <button
                    key={song.id}
                    type="button"
                    onClick={() => {
                      setSelectedMusic(song);
                      setIsMusicOpen(false);
                    }}
                    className="w-full flex items-center gap-3 p-3 rounded-xl bg-[#19191b] hover:bg-[#232325] border border-[#ededed]/[0.08] transition-colors duration-150 cursor-pointer"
                  >
                    <div className="w-9 h-9 bg-[#232325] rounded-lg flex items-center justify-center text-[#ededed] shrink-0">
                      <Play className="w-4 h-4" strokeWidth={1.5} />
                    </div>
                    <div className="text-left">
                      <p className="text-[14px] text-[#ededed] font-medium">{song.title}</p>
                      <p className="text-[12px] text-[#85858b]">{song.artist}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedMusic && !isMusicOpen && (
            <div className="absolute top-16 left-4 bg-[#141415]/85 px-3 py-2 rounded-lg flex items-center gap-2 border border-[#ededed]/[0.1]">
              <Music className="w-3.5 h-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
              <div>
                <p className="text-[#ededed] text-[12px] font-medium leading-tight">{selectedMusic.title}</p>
                <p className="text-[#85858b] text-[11px]">{selectedMusic.artist}</p>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-gradient-to-t from-[#0f0f10] to-transparent absolute bottom-0 left-0 right-0 z-20 flex items-center gap-3">
          <div className="flex-1 h-10 px-4 bg-[#19191b]/90 border border-[#ededed]/[0.1] rounded-lg text-[#ededed] text-[13px] flex items-center justify-center">
            Your story
          </div>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share story"
            className="h-10 px-4 bg-[#ededed] hover:bg-white rounded-lg flex items-center gap-1.5 text-[#0f0f10] text-[13px] font-medium transition-[background-color,transform] duration-150 active:scale-[0.98] cursor-pointer"
          >
            <span>Share</span>
            <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default StoryEditorModal;
