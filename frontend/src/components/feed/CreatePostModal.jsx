'use client';

import React, { useState, useRef } from 'react';
import {
  X,
  Image as ImageIcon,
  MapPin,
  Film,
  Music,
  Type,
  Smile,
  ChevronLeft,
  Search,
  Play,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { motion } from 'motion/react';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';

const MOCK_MUSIC = [
  { id: 1, title: 'Stay With Me', artist: 'Lofi Girl', duration: '0:30' },
  { id: 2, title: 'Midnight City', artist: 'M83', duration: '0:30' },
  { id: 3, title: 'Blinding Lights', artist: 'The Weeknd', duration: '0:30' },
  { id: 4, title: 'Levitating', artist: 'Dua Lipa', duration: '0:30' },
];

const FILTERS = ['Normal', 'Clarendon', 'Gingham', 'Moon', 'Lark', 'Reyes'];

const CreatePostModal = ({ isOpen, onClose, onPostCreated }) => {
  const { socket } = useSocket();
  const { user } = useAuth();
  const [step, setStep] = useState('upload');
  const [caption, setCaption] = useState('');
  const [mediaPreview, setMediaPreview] = useState(null);
  const [mediaType, setMediaType] = useState('image');
  const [postType, setPostType] = useState('post');
  const [selectedMusic, setSelectedMusic] = useState(null);
  const [activeFilter, setActiveFilter] = useState('Normal');
  const [isMusicPanelOpen, setIsMusicPanelOpen] = useState(false);
  const [fileObject, setFileObject] = useState(null);
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleMediaChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const type = file.type.startsWith('video/') ? 'video' : 'image';
      setMediaType(type);
      setFileObject(file);
      if (type === 'video') setPostType('reel');
      else setPostType('post');
      setMediaPreview(URL.createObjectURL(file));
      setStep('edit');
    }
  };

  const resetModal = () => {
    setStep('upload');
    setCaption('');
    setMediaPreview(null);
    setFileObject(null);
    setSelectedMusic(null);
    setActiveFilter('Normal');
    setIsMusicPanelOpen(false);
    setUploading(false);
    onClose();
  };

  const handleShare = async () => {
    if (!fileObject) {
      toast.error('Please select a file first');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('image', fileObject);
    formData.append('caption', caption);
    formData.append('type', postType);

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/posts', {
        method: 'POST',
        headers,
        body: formData,
        credentials: 'include',
      });

      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(`${postType === 'reel' ? 'Reel' : 'Post'} shared`);
        if (socket) {
          socket.emit('newPostCreated', data.data);
        }
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('ownPostCreated', { detail: data.data }));
        }
        if (onPostCreated) onPostCreated(data.data);
        resetModal();
      } else {
        toast.error(data.message || 'Failed to share post');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to share post');
    } finally {
      setUploading(false);
    }
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const renderHeader = () => {
    if (step === 'upload') {
      return (
        <div className="h-14 flex items-center justify-between px-4 border-b border-[#ededed]/[0.08] shrink-0">
          <h2 className="text-[15px] font-medium text-[#ededed]">Create new</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#85858b] hover:text-[#ededed] hover:bg-[#232325] transition-colors duration-150 cursor-pointer focus-ring"
          >
            <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </button>
        </div>
      );
    }

    return (
      <div className="h-14 flex items-center justify-between px-4 border-b border-[#ededed]/[0.08] shrink-0">
        <button
          type="button"
          onClick={() => setStep(step === 'details' ? 'edit' : 'upload')}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] transition-colors duration-150 cursor-pointer focus-ring"
          disabled={uploading}
          aria-label="Back"
        >
          <ChevronLeft className="w-[18px] h-[18px]" strokeWidth={1.5} />
        </button>
        <h2 className="text-[15px] font-medium text-[#ededed]">
          {step === 'edit' ? 'Edit' : 'New post'}
        </h2>
        <button
          type="button"
          onClick={() => (step === 'edit' ? setStep('details') : handleShare())}
          className="h-8 px-3 rounded-lg bg-[#ededed] hover:bg-white text-[#0f0f10] text-[13px] font-medium disabled:opacity-50 transition-colors duration-150 cursor-pointer focus-ring"
          disabled={uploading}
        >
          {step === 'edit' ? 'Next' : uploading ? 'Sharing' : 'Share'}
        </button>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className={`bg-[#19191b] w-full max-w-lg lg:max-w-4xl h-[560px] rounded-2xl overflow-hidden border border-[#ededed]/[0.08] shadow-[0_24px_64px_rgba(0,0,0,0.5)] flex flex-col ${
          step !== 'upload' ? 'lg:flex-row' : ''
        }`}
      >
        {/* Main Media Section */}
        <div className="flex-1 flex flex-col relative min-w-0">
          {renderHeader()}

          <div className="flex-1 bg-[#0f0f10] flex items-center justify-center relative overflow-hidden">
            {step === 'upload' ? (
              <div
                className="w-full h-full flex flex-col items-center justify-center cursor-pointer p-8 text-center"
                onClick={triggerFileInput}
              >
                <div className="flex gap-2 mb-6 p-1 rounded-lg bg-[#19191b] border border-[#ededed]/[0.08]">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPostType('post');
                    }}
                    className={`h-9 px-4 rounded-md flex items-center gap-2 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                      postType === 'post'
                        ? 'bg-[#232325] text-[#ededed]'
                        : 'text-[#85858b] hover:text-[#ededed]'
                    }`}
                  >
                    <ImageIcon className="w-4 h-4" strokeWidth={1.5} />
                    <span>Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPostType('reel');
                    }}
                    className={`h-9 px-4 rounded-md flex items-center gap-2 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                      postType === 'reel'
                        ? 'bg-[#232325] text-[#ededed]'
                        : 'text-[#85858b] hover:text-[#ededed]'
                    }`}
                  >
                    <Film className="w-4 h-4" strokeWidth={1.5} />
                    <span>Reel</span>
                  </button>
                </div>
                <p className="text-[15px] text-[#ededed] mb-1">Drop a photo or video here</p>
                <p className="text-[13px] text-[#85858b] mb-6">Or choose a file from your device</p>
                <button
                  type="button"
                  className="h-10 px-4 bg-[#ededed] hover:bg-white text-[#0f0f10] rounded-lg text-[14px] font-medium transition-[background-color,transform] duration-150 active:scale-[0.98] cursor-pointer focus-ring"
                >
                  Select file
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={handleMediaChange}
                  accept="image/*,video/*"
                />
              </div>
            ) : (
              <>
                <div
                  className={`w-full h-full overflow-hidden flex items-center justify-center ${
                    activeFilter !== 'Normal'
                      ? 'brightness-110 contrast-110 saturate-125'
                      : ''
                  }`}
                >
                  {mediaType === 'video' ? (
                    <video
                      src={mediaPreview}
                      className="w-full h-full object-contain"
                      autoPlay
                      loop
                      muted
                    />
                  ) : (
                    <img
                      src={mediaPreview}
                      alt="Preview"
                      className="w-full h-full object-contain"
                    />
                  )}
                </div>

                {step === 'edit' && (
                  <div className="absolute top-4 right-4 flex flex-col gap-2">
                    <button
                      type="button"
                      aria-label="Add text"
                      className="w-9 h-9 bg-[#141415]/80 border border-[#ededed]/[0.08] rounded-lg text-[#ededed] hover:bg-[#232325] flex items-center justify-center transition-colors duration-150 cursor-pointer"
                    >
                      <Type className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      aria-label="Add sticker"
                      className="w-9 h-9 bg-[#141415]/80 border border-[#ededed]/[0.08] rounded-lg text-[#ededed] hover:bg-[#232325] flex items-center justify-center transition-colors duration-150 cursor-pointer"
                    >
                      <Smile className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      aria-label="Toggle music"
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors duration-150 cursor-pointer ${
                        selectedMusic
                          ? 'bg-[#ededed] text-[#0f0f10] border-transparent'
                          : 'bg-[#141415]/80 border-[#ededed]/[0.08] text-[#ededed] hover:bg-[#232325]'
                      }`}
                      onClick={() => setIsMusicPanelOpen(!isMusicPanelOpen)}
                    >
                      <Music className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                )}

                {selectedMusic && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[#141415]/90 px-3 py-1.5 rounded-lg flex items-center gap-2 border border-[#ededed]/[0.1]">
                    <Music className="w-3.5 h-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
                    <span className="text-[12px] text-[#ededed] truncate max-w-[160px]">
                      {selectedMusic.title} · {selectedMusic.artist}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedMusic(null)}
                      className="text-[#85858b] hover:text-[#ededed] cursor-pointer"
                      aria-label="Remove music"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Sidebar Controls */}
        {step !== 'upload' && (
          <div className="w-full lg:w-72 bg-[#19191b] border-t lg:border-t-0 lg:border-l border-[#ededed]/[0.08] flex flex-col shrink-0">
            {step === 'edit' ? (
              <div className="flex-1 flex flex-col p-4 overflow-y-auto">
                <h3 className="text-[13px] font-medium text-[#a1a1a6] mb-3">Filters</h3>
                <div className="grid grid-cols-3 gap-2 mb-6">
                  {FILTERS.map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setActiveFilter(filter)}
                      className={`flex flex-col items-center gap-1.5 p-2 rounded-lg border transition-colors duration-150 cursor-pointer ${
                        activeFilter === filter
                          ? 'bg-[#232325] border-[#ff2e83]/60'
                          : 'bg-[#141415] border-[#ededed]/[0.06] hover:border-[#ededed]/[0.14]'
                      }`}
                    >
                      <div
                        className={`w-full aspect-square rounded bg-[#232325] ${
                          filter === 'Moon'
                            ? 'grayscale'
                            : filter === 'Clarendon'
                            ? 'sepia-[0.3]'
                            : ''
                        }`}
                      />
                      <span className="text-[11px] text-[#ededed]">{filter}</span>
                    </button>
                  ))}
                </div>

                {isMusicPanelOpen && (
                  <div className="flex-1 flex flex-col">
                    <div className="relative mb-3">
                      <Search
                        className="w-4 h-4 text-[#85858b] absolute left-3 top-1/2 -translate-y-1/2"
                        strokeWidth={1.5}
                      />
                      <input
                        type="text"
                        placeholder="Search music"
                        className="w-full h-9 bg-[#232325] border border-[#ededed]/[0.08] rounded-lg pl-9 pr-3 text-[13px] text-[#ededed] placeholder:text-[#85858b] focus:outline-none focus:border-[#ededed]/[0.24]"
                      />
                    </div>
                    <div className="space-y-1 overflow-y-auto">
                      {MOCK_MUSIC.map((song) => (
                        <button
                          key={song.id}
                          type="button"
                          onClick={() => {
                            setSelectedMusic(song);
                            setIsMusicPanelOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 p-2 rounded-lg hover:bg-[#232325] transition-colors duration-150 cursor-pointer ${
                            selectedMusic?.id === song.id ? 'bg-[#232325]' : ''
                          }`}
                        >
                          <div className="w-8 h-8 bg-[#141415] border border-[#ededed]/[0.08] rounded-md flex items-center justify-center text-[#ededed] shrink-0">
                            <Play className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </div>
                          <div className="flex-1 text-left min-w-0">
                            <p className="text-[13px] text-[#ededed] truncate leading-tight">
                              {song.title}
                            </p>
                            <p className="text-[12px] text-[#85858b] truncate">{song.artist}</p>
                          </div>
                          <span className="font-mono text-[11px] text-[#85858b] tabular-nums">{song.duration}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 flex flex-col p-4">
                <div className="flex items-center gap-2.5 mb-4">
                  <img
                    src={user?.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex'}
                    className="w-8 h-8 rounded-full object-cover border border-[#ededed]/[0.08]"
                    alt="Your avatar"
                  />
                  <span className="text-[13px] font-medium text-[#ededed]">
                    {user?.name || user?.username || 'You'}
                  </span>
                </div>
                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Write a caption"
                  className="w-full bg-[#232325] border border-[#ededed]/[0.08] rounded-lg p-3 text-[#ededed] placeholder:text-[#85858b] text-[14px] focus:outline-none focus:border-[#ededed]/[0.24] resize-none min-h-[140px]"
                />
                <div className="mt-auto space-y-1 border-t border-[#ededed]/[0.08] pt-3">
                  <button
                    type="button"
                    className="w-full h-9 flex items-center justify-between text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] px-2 rounded-lg transition-colors duration-150 cursor-pointer"
                  >
                    <span className="text-[13px]">Add location</span>
                    <MapPin className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    className="w-full h-9 flex items-center justify-between text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] px-2 rounded-lg transition-colors duration-150 cursor-pointer"
                  >
                    <span className="text-[13px]">Tag people</span>
                    <span className="text-[12px] text-[#85858b]">None</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default CreatePostModal;
