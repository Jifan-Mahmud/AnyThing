'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Heart,
  MessageSquare,
  Send,
  Bookmark,
  MoreHorizontal,
  Music,
  Volume2,
  VolumeX,
  X,
  Play,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'react-toastify';
import Avatar from '../../../components/ui/Avatar';
import { useAuth } from '../../../context/AuthContext';

const EASE_DRAWER = [0.32, 0.72, 0, 1];
const EASE_OUT = [0.23, 1, 0.32, 1];

const MOCK_REELS = [
  {
    id: 'mock1',
    video: 'https://res.cloudinary.com/mmquu2ps/video/upload/v1785047869/posts/nixnmu8iap3w0vqhajeb.mp4',
    username: 'farhan_lens',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=FarhanLens',
    caption: 'Late night studio lighting test #design #motion',
    music: 'Original audio · farhan_lens',
    likes: 342,
    comments: 28,
    shares: 14,
  },
  {
    id: 'mock2',
    video: 'https://res.cloudinary.com/mmquu2ps/video/upload/v1783952896/posts/pttivngorgifmzfkdj27.mp4',
    username: 'tania_akter',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=TaniaAkter',
    caption: 'Small desk setup update before cutting tonight’s clip #workspace',
    music: 'Original audio · tania_akter',
    likes: 218,
    comments: 19,
    shares: 9,
  },
];

function ReelSkeleton() {
  return (
    <div
      className="h-full w-full flex items-center justify-center bg-[#111113] p-0 md:p-6"
      role="status"
      aria-label="Loading reels"
    >
      <div className="flex items-end gap-4 h-full md:h-[calc(100vh-48px)] md:max-h-[780px]">
        <div className="w-screen md:w-auto h-full md:aspect-[9/16] md:rounded-[24px] md:p-1.5 md:bg-[#f2f1ef]/[0.03] md:border md:border-[#f2f1ef]/[0.08]">
          <div className="w-full h-full md:rounded-[18px] skeleton" />
        </div>
        <div className="hidden md:flex flex-col gap-4 pb-6">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="w-11 h-11 rounded-full skeleton" />
          ))}
        </div>
      </div>
    </div>
  );
}

const ReelItem = ({
  reel,
  index,
  total,
  isActive,
  isMuted,
  toggleMute,
  currentUser,
  onPrev,
  onNext,
}) => {
  const router = useRouter();
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showHeartBurst, setShowHeartBurst] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [recentComments, setRecentComments] = useState([]);

  const goToProfile = (e) => {
    e.stopPropagation();
    const targetUsername = reel.username;
    if (!targetUsername || targetUsername === 'unknown') return;
    if (currentUser?.username && targetUsername.toLowerCase() === currentUser.username.toLowerCase()) {
      router.push('/app/profile');
    } else {
      router.push(`/app/profile/${encodeURIComponent(targetUsername)}`);
    }
  };

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (isActive && !showComments) {
      vid
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      vid.pause();
      if (!isActive) {
        vid.currentTime = 0;
        setProgress(0);
        setShowComments(false);
      }
      setIsPlaying(false);
    }
  }, [isActive, showComments]);

  const togglePlay = () => {
    if (showComments) return;
    const vid = videoRef.current;
    if (!vid) return;
    if (isPlaying) {
      vid.pause();
      setIsPlaying(false);
    } else {
      vid.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || !vid.duration) return;
    setProgress(Math.min(100, (vid.currentTime / vid.duration) * 100));
  };

  const handleDoubleClick = (e) => {
    if (showComments) return;
    e.stopPropagation();
    setIsLiked(true);
    setShowHeartBurst(true);
    setTimeout(() => setShowHeartBurst(false), 600);
  };

  const handleShare = (e) => {
    e.stopPropagation();
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/app/reels`).catch(() => {});
    }
    toast.success('Reel link copied');
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    setRecentComments((prev) => [
      ...prev,
      { username: currentUser?.username || 'you', text: commentText.trim() },
    ]);
    setCommentText('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleAddComment();
    }
  };

  const likeCount =
    typeof reel.likes === 'number' ? (isLiked ? reel.likes + 1 : reel.likes) : reel.likes;
  const commentCount = (reel.comments || 0) + recentComments.length;

  const renderCaption = (text) => {
    if (!text) return null;
    return text.split(/(#[a-zA-Z0-9_]+)/g).map((part, idx) =>
      part.startsWith('#') ? (
        <span key={idx} className="text-[#f2f1ef] font-medium">
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  const ActionButton = ({ onClick, label, count, active = false, activeClass = '', children }) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex flex-col items-center gap-1.5 group cursor-pointer focus-ring rounded-full"
    >
      <span
        className={`w-11 h-11 rounded-full flex items-center justify-center border transition-[background-color,border-color,transform] duration-150 active:scale-[0.92] ${
          active
            ? activeClass
            : 'bg-[#17171a]/85 md:bg-[#17171a] border-[#f2f1ef]/[0.1] text-[#f2f1ef] hover:bg-[#24242a]'
        }`}
      >
        {children}
      </span>
      {count !== undefined && (
        <span className="font-mono text-[11px] text-[#f2f1ef]/90 md:text-[#a1a0a8] tabular-nums leading-none">
          {count}
        </span>
      )}
    </button>
  );

  return (
    <div className="relative h-full w-full snap-start snap-always shrink-0 flex items-center justify-center md:px-6 md:py-5 select-none">
      <div className="relative flex items-end justify-center gap-4 h-full w-full md:w-auto md:h-full md:max-h-[780px]">
        {/* Vertical Theater Video Frame */}
        <div className="relative h-full w-full md:w-auto md:aspect-[9/16] md:rounded-[26px] md:p-1.5 md:bg-[#f2f1ef]/[0.03] md:border md:border-[#f2f1ef]/[0.08] md:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)] shrink-0">
          <div className="relative h-full w-full bg-[#0c0c0e] overflow-hidden md:rounded-[20px]">
            <video
              ref={videoRef}
              src={reel.video}
              className="h-full w-full object-cover cursor-pointer"
              preload={isActive ? 'auto' : 'metadata'}
              loop
              muted={isMuted}
              onClick={togglePlay}
              onDoubleClick={handleDoubleClick}
              onTimeUpdate={handleTimeUpdate}
              playsInline
            />

            {/* Top Overlay Gradient & Controls */}
            <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/55 to-transparent pointer-events-none z-10" />
            <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between">
              <span className="font-mono text-[11px] text-[#f2f1ef]/90 bg-[#0c0c0e]/60 backdrop-blur-md border border-[#f2f1ef]/[0.12] px-2.5 py-1 rounded-full tabular-nums">
                {index + 1} / {total}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMute();
                }}
                className="w-9 h-9 bg-[#0c0c0e]/60 backdrop-blur-md border border-[#f2f1ef]/[0.12] rounded-full text-[#f2f1ef] hover:bg-[#17171a]/85 flex items-center justify-center transition-[background-color,transform] duration-150 active:scale-[0.94] cursor-pointer focus-ring"
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4" strokeWidth={1.6} />
                ) : (
                  <Volume2 className="w-4 h-4" strokeWidth={1.6} />
                )}
              </button>
            </div>

            {/* Paused Indicator */}
            <AnimatePresence>
              {!isPlaying && !showComments && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
                >
                  <div className="w-14 h-14 bg-[#0c0c0e]/60 backdrop-blur-md border border-[#f2f1ef]/[0.18] rounded-full flex items-center justify-center">
                    <Play className="w-5 h-5 text-[#f2f1ef] fill-[#f2f1ef] ml-0.5" strokeWidth={1.5} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Double-Tap Heart Burst */}
            <AnimatePresence>
              {showHeartBurst && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.72 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.12 }}
                  transition={{ duration: 0.28, ease: EASE_OUT }}
                  className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"
                >
                  <Heart className="w-16 h-16 text-[#ff2e83] fill-[#ff2e83]" strokeWidth={1.5} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom Scrim & Creator Info */}
            <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none z-10" />
            <div
              className={`absolute bottom-5 left-4 right-16 md:right-4 z-20 transition-opacity duration-150 ${
                showComments ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            >
              <div className="flex items-center gap-2.5 mb-2">
                <button
                  type="button"
                  onClick={goToProfile}
                  className="cursor-pointer rounded-full shrink-0 focus-ring"
                >
                  <Avatar src={reel.avatar} alt={reel.username} size="sm" />
                </button>
                <button
                  type="button"
                  onClick={goToProfile}
                  className="text-[#f2f1ef] font-medium text-[14px] hover:underline underline-offset-4 cursor-pointer truncate focus-ring rounded"
                >
                  @{reel.username}
                </button>
                {reel.username !== 'you' &&
                  reel.username?.toLowerCase() !== currentUser?.username?.toLowerCase() && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsFollowing(!isFollowing);
                    }}
                    className={`h-7 px-3 text-[12px] font-medium rounded-lg border transition-colors duration-150 cursor-pointer shrink-0 ${
                      isFollowing
                        ? 'bg-[#0c0c0e]/50 border-[#f2f1ef]/[0.2] text-[#f2f1ef]/90'
                        : 'bg-[#f2f1ef] border-transparent text-[#0c0c0e] hover:bg-white'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                )}
              </div>

              {reel.caption && (
                <p className="text-[#f2f1ef]/90 text-[13px] mb-2.5 line-clamp-2 leading-[1.45]">
                  {renderCaption(reel.caption)}
                </p>
              )}

              <div className="inline-flex items-center gap-2 max-w-full text-[#f2f1ef]/90 bg-[#0c0c0e]/55 backdrop-blur-md px-2.5 py-1 rounded-full border border-[#f2f1ef]/[0.12]">
                <Music className="w-3 h-3 text-[#ffa07a] shrink-0" strokeWidth={1.6} />
                <span className="text-[11px] truncate">{reel.music}</span>
              </div>
            </div>

            {/* Mobile Action Rail (inside right edge) */}
            <div
              className={`md:hidden absolute bottom-16 right-3 flex flex-col items-center gap-3.5 z-20 transition-opacity duration-150 ${
                showComments ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            >
              <ActionButton
                onClick={(e) => {
                  e.stopPropagation();
                  setIsLiked(!isLiked);
                }}
                label={isLiked ? 'Unlike reel' : 'Like reel'}
                count={likeCount}
                active={isLiked}
                activeClass="bg-[#ff2e83]/20 border-[#ff2e83]/50 text-[#ff2e83]"
              >
                <Heart className={`w-[18px] h-[18px] ${isLiked ? 'fill-[#ff2e83]' : ''}`} strokeWidth={1.5} />
              </ActionButton>
              <ActionButton
                onClick={(e) => {
                  e.stopPropagation();
                  setShowComments(true);
                }}
                label="Open comments"
                count={commentCount.toLocaleString()}
              >
                <MessageSquare className="w-[18px] h-[18px]" strokeWidth={1.5} />
              </ActionButton>
              <ActionButton
                onClick={(e) => {
                  e.stopPropagation();
                  setIsSaved(!isSaved);
                }}
                label={isSaved ? 'Remove bookmark' : 'Save reel'}
                active={isSaved}
                activeClass="bg-[#f2f1ef] border-transparent text-[#0c0c0e]"
              >
                <Bookmark className={`w-[18px] h-[18px] ${isSaved ? 'fill-[#0c0c0e]' : ''}`} strokeWidth={1.5} />
              </ActionButton>
              <ActionButton onClick={handleShare} label="Share reel" count={reel.shares}>
                <Send className="w-[18px] h-[18px]" strokeWidth={1.5} />
              </ActionButton>
            </div>

            {/* Bottom Playback Progress Bar */}
            <div className="absolute inset-x-0 bottom-0 h-[2.5px] bg-white/15 z-20 pointer-events-none">
              <div
                className="h-full bg-gradient-to-r from-[#ff2e83] to-[#ffa07a] origin-left transition-[width] duration-100 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Mobile Comments Bottom Sheet */}
            <AnimatePresence>
              {showComments && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="lg:hidden absolute inset-0 z-30 flex flex-col justify-end bg-black/65"
                  onClick={() => setShowComments(false)}
                >
                  <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '100%' }}
                    transition={{ duration: 0.28, ease: EASE_DRAWER }}
                    onClick={(e) => e.stopPropagation()}
                    className="h-[68%] w-full bg-[#17171a] rounded-t-2xl flex flex-col border-t border-[#f2f1ef]/[0.1]"
                  >
                    <div className="h-12 flex items-center justify-between px-4 border-b border-[#f2f1ef]/[0.08] shrink-0">
                      <h3 className="text-[#f2f1ef] font-medium text-[14px]">
                        Comments{' '}
                        <span className="font-mono text-[12px] text-[#7e7d87] ml-1 tabular-nums">
                          {commentCount}
                        </span>
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowComments(false)}
                        aria-label="Close comments"
                        className="w-8 h-8 text-[#a1a0a8] hover:text-[#f2f1ef] hover:bg-[#202024] rounded-lg flex items-center justify-center transition-colors duration-150 cursor-pointer"
                      >
                        <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      <div className="flex gap-2.5">
                        <Avatar src={reel.avatar} alt={reel.username} size="sm" />
                        <p className="text-[13px] leading-5 text-[#a1a0a8]">
                          <span className="font-medium text-[#f2f1ef] mr-2">{reel.username}</span>
                          <span>{reel.caption}</span>
                        </p>
                      </div>
                      {recentComments.map((comment, idx) => (
                        <div key={idx} className="flex gap-2.5">
                          <Avatar
                            src={currentUser?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.username}`}
                            alt={comment.username}
                            size="sm"
                          />
                          <p className="text-[13px] leading-5 text-[#a1a0a8]">
                            <span className="font-medium text-[#f2f1ef] mr-2">{comment.username}</span>
                            <span>{comment.text}</span>
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="p-3 border-t border-[#f2f1ef]/[0.08] bg-[#0c0c0e] flex items-center gap-2">
                      <input
                        type="text"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Add a comment"
                        className="flex-1 h-9 bg-[#202024] rounded-lg px-3 border border-[#f2f1ef]/[0.08] text-[13px] text-[#f2f1ef] placeholder:text-[#7e7d87] focus:outline-none focus:border-[#f2f1ef]/[0.24]"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={handleAddComment}
                        disabled={!commentText.trim()}
                        className="h-9 px-3 rounded-lg bg-[#f2f1ef] hover:bg-white text-[#0c0c0e] text-[13px] font-medium disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        Post
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Desktop Action Rail (Outside Frame — Clean & Unobstructed) */}
        <div className="hidden md:flex flex-col items-center justify-end gap-4 pb-5 shrink-0">
          <ActionButton
            onClick={(e) => {
              e.stopPropagation();
              setIsLiked(!isLiked);
            }}
            label={isLiked ? 'Unlike reel' : 'Like reel'}
            count={likeCount}
            active={isLiked}
            activeClass="bg-[#ff2e83]/15 border-[#ff2e83]/50 text-[#ff2e83]"
          >
            <Heart className={`w-[19px] h-[19px] ${isLiked ? 'fill-[#ff2e83]' : ''}`} strokeWidth={1.5} />
          </ActionButton>
          <ActionButton
            onClick={(e) => {
              e.stopPropagation();
              setShowComments(!showComments);
            }}
            label={showComments ? 'Hide comments' : 'Open comments'}
            count={commentCount.toLocaleString()}
            active={showComments}
            activeClass="bg-[#f2f1ef] border-transparent text-[#0c0c0e]"
          >
            <MessageSquare className="w-[19px] h-[19px]" strokeWidth={1.5} />
          </ActionButton>
          <ActionButton
            onClick={(e) => {
              e.stopPropagation();
              setIsSaved(!isSaved);
            }}
            label={isSaved ? 'Remove bookmark' : 'Save reel'}
            active={isSaved}
            activeClass="bg-[#f2f1ef] border-transparent text-[#0c0c0e]"
          >
            <Bookmark className={`w-[19px] h-[19px] ${isSaved ? 'fill-[#0c0c0e]' : ''}`} strokeWidth={1.5} />
          </ActionButton>
          <ActionButton onClick={handleShare} label="Share reel" count={reel.shares}>
            <Send className="w-[19px] h-[19px]" strokeWidth={1.5} />
          </ActionButton>
          <ActionButton label="More options">
            <MoreHorizontal className="w-[19px] h-[19px]" strokeWidth={1.5} />
          </ActionButton>
        </div>

        {/* Desktop Side Comments Panel (Next to Video) */}
        <AnimatePresence>
          {showComments && (
            <motion.aside
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
              className="hidden lg:flex w-80 h-full max-h-[780px] bezel-outer shrink-0"
              aria-label="Comments"
            >
              <div className="bezel-inner w-full h-full flex flex-col overflow-hidden">
                <div className="h-12 flex items-center justify-between px-4 border-b border-[#f2f1ef]/[0.08] shrink-0">
                  <h3 className="text-[#f2f1ef] font-medium text-[14px]">
                    Comments{' '}
                    <span className="font-mono text-[12px] text-[#7e7d87] ml-1 tabular-nums">
                      {commentCount}
                    </span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowComments(false)}
                    aria-label="Close comments"
                    className="w-8 h-8 text-[#a1a0a8] hover:text-[#f2f1ef] hover:bg-[#202024] rounded-lg flex items-center justify-center transition-colors duration-150 cursor-pointer"
                  >
                    <X className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  <div className="flex gap-2.5 pb-3 border-b border-[#f2f1ef]/[0.06]">
                    <Avatar src={reel.avatar} alt={reel.username} size="sm" />
                    <p className="text-[13px] leading-5 text-[#a1a0a8]">
                      <span className="font-medium text-[#f2f1ef] mr-1.5">{reel.username}</span>
                      <span>{reel.caption}</span>
                    </p>
                  </div>
                  {recentComments.length > 0 ? (
                    recentComments.map((comment, idx) => (
                      <div key={idx} className="flex gap-2.5">
                        <Avatar
                          src={currentUser?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.username}`}
                          alt={comment.username}
                          size="sm"
                        />
                        <p className="text-[13px] leading-5 text-[#a1a0a8]">
                          <span className="font-medium text-[#f2f1ef] mr-1.5">{comment.username}</span>
                          <span>{comment.text}</span>
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-[13px] text-[#7e7d87] py-8 text-center">
                      No comments yet
                    </p>
                  )}
                </div>

                <div className="p-3 border-t border-[#f2f1ef]/[0.08] bg-[#0c0c0e] flex items-center gap-2 shrink-0">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Add a comment"
                    className="flex-1 h-9 bg-[#202024] rounded-lg px-3 border border-[#f2f1ef]/[0.08] text-[13px] text-[#f2f1ef] placeholder:text-[#7e7d87] focus:outline-none focus:border-[#f2f1ef]/[0.24]"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleAddComment}
                    disabled={!commentText.trim()}
                    className="h-9 px-3 rounded-lg bg-[#f2f1ef] hover:bg-white text-[#0c0c0e] text-[13px] font-medium disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Post
                  </button>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Subtle Prev/Next Controls on Far Right (Desktop) */}
      <div className="hidden lg:flex flex-col gap-2 absolute right-6 top-1/2 -translate-y-1/2 z-20">
        <button
          type="button"
          onClick={onPrev}
          disabled={index === 0}
          aria-label="Previous reel"
          className="w-10 h-10 rounded-full bg-[#17171a] border border-[#f2f1ef]/[0.1] text-[#f2f1ef] hover:bg-[#24242a] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-[background-color,opacity,transform] duration-150 active:scale-[0.94] cursor-pointer focus-ring"
        >
          <ChevronUp className="w-[18px] h-[18px]" strokeWidth={1.6} />
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={index === total - 1}
          aria-label="Next reel"
          className="w-10 h-10 rounded-full bg-[#17171a] border border-[#f2f1ef]/[0.1] text-[#f2f1ef] hover:bg-[#24242a] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-[background-color,opacity,transform] duration-150 active:scale-[0.94] cursor-pointer focus-ring"
        >
          <ChevronDown className="w-[18px] h-[18px]" strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
};

export default function ReelsPage() {
  const { user } = useAuth();
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const containerRef = useRef(null);

  const fetchReels = async () => {
    setLoading(true);
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/posts?type=reel', { headers, credentials: 'include' });
      const data = await res.json();
      if (res.ok && data.success && data.data.posts?.length > 0) {
        const mapped = data.data.posts.map((r) => ({
          id: r._id,
          video: r.imageUrl,
          username: r.author?.username || 'unknown',
          avatar:
            r.author?.avatarUrl ||
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${r.author?.username || 'creator'}`,
          caption: r.caption || '',
          music: `Original audio · ${r.author?.username || 'creator'}`,
          likes: r.likeCount || 0,
          comments: 0,
          shares: 0,
        }));
        setReels(mapped);
      } else {
        setReels(MOCK_REELS);
      }
    } catch (err) {
      console.error('Error fetching reels:', err);
      setReels(MOCK_REELS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReels();
  }, []);

  const scrollToIndex = useCallback(
    (targetIdx) => {
      const container = containerRef.current;
      if (!container) return;
      const clamped = Math.max(0, Math.min(reels.length - 1, targetIdx));
      container.scrollTo({
        top: clamped * container.clientHeight,
        behavior: 'smooth',
      });
    },
    [reels.length]
  );

  useEffect(() => {
    const handleScroll = () => {
      if (containerRef.current) {
        const index = Math.round(
          containerRef.current.scrollTop / containerRef.current.clientHeight
        );
        setActiveIndex(index);
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true });
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [reels]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        scrollToIndex(activeIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        scrollToIndex(activeIndex - 1);
      } else if (e.key === 'm' || e.key === 'M') {
        setIsMuted((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, scrollToIndex]);

  if (loading) {
    return <ReelSkeleton />;
  }

  return (
    <div className="h-full w-full bg-[#111113] flex justify-center overflow-hidden">
      <div
        ref={containerRef}
        className="h-full w-full overflow-y-scroll snap-y snap-mandatory flex flex-col hide-scrollbar relative"
      >
        {reels.map((reel, index) => (
          <ReelItem
            key={reel.id}
            reel={reel}
            index={index}
            total={reels.length}
            isActive={index === activeIndex}
            isMuted={isMuted}
            toggleMute={() => setIsMuted((prev) => !prev)}
            currentUser={user}
            onPrev={() => scrollToIndex(index - 1)}
            onNext={() => scrollToIndex(index + 1)}
          />
        ))}
      </div>
    </div>
  );
}
