'use client';

import React, { useRef, useState, useEffect } from 'react';
import {
  Heart,
  MessageSquare,
  Send,
  MoreHorizontal,
  Music,
  Volume2,
  VolumeX,
  X,
  Play,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Avatar from '../../../components/ui/Avatar';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

const MOCK_REELS = [
  {
    id: 'mock1',
    video: 'https://res.cloudinary.com/mmquu2ps/video/upload/v1785047869/posts/nixnmu8iap3w0vqhajeb.mp4',
    username: 'jason_creativ',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jason',
    caption: 'Late night studio lighting test #design #motion',
    music: 'Original audio - jason_creativ',
    likes: 342,
    comments: 28,
    shares: 14,
  },
  {
    id: 'mock2',
    video: 'https://res.cloudinary.com/mmquu2ps/video/upload/v1783952896/posts/pttivngorgifmzfkdj27.mp4',
    username: 'sarah_codes',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    caption: 'Small desk setup update before editing the next clip #workspace',
    music: 'Lofi beats - original mix',
    likes: 218,
    comments: 19,
    shares: 9,
  },
];

const ReelItem = ({ reel, isActive, isMuted, toggleMute }) => {
  const router = useRouter();
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [recentComments, setRecentComments] = useState([]);

  const goToProfile = (e) => {
    e.stopPropagation();
    router.push('/app/profile');
  };

  useEffect(() => {
    if (isActive && videoRef.current && !showComments) {
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else if (videoRef.current) {
      videoRef.current.pause();
      if (!showComments) videoRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  }, [isActive, showComments]);

  const togglePlay = () => {
    if (showComments) return;
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleDoubleClick = (e) => {
    if (showComments) return;
    e.stopPropagation();
    setIsLiked(true);
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    setRecentComments([...recentComments, { username: 'you', text: commentText.trim() }]);
    setCommentText('');
    setShowComments(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleAddComment();
    }
  };

  const likeCount = typeof reel.likes === 'number' ? (isLiked ? reel.likes + 1 : reel.likes) : reel.likes;

  return (
    <div className="relative h-full w-full max-w-md mx-auto snap-start bg-[#0f0f10] flex items-center justify-center overflow-hidden shrink-0 snap-always select-none md:border-x md:border-[#ededed]/[0.08]">
      <video
        ref={videoRef}
        src={reel.video}
        className="h-full w-full object-cover"
        loop
        muted={isMuted}
        onClick={togglePlay}
        onDoubleClick={handleDoubleClick}
        playsInline
      />

      {!isPlaying && !showComments && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="w-12 h-12 bg-black/55 border border-white/15 rounded-full flex items-center justify-center">
            <Play className="w-5 h-5 text-[#ededed] fill-[#ededed] ml-0.5" strokeWidth={1.5} />
          </div>
        </div>
      )}

      {/* Top Mute Control */}
      <div className="absolute top-4 right-4 z-20">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleMute();
          }}
          className="w-9 h-9 bg-[#141415]/80 border border-[#ededed]/[0.12] rounded-lg text-[#ededed] hover:bg-[#232325] flex items-center justify-center transition-colors duration-150 cursor-pointer"
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? (
            <VolumeX className="w-[18px] h-[18px]" strokeWidth={1.5} />
          ) : (
            <Volume2 className="w-[18px] h-[18px]" strokeWidth={1.5} />
          )}
        </button>
      </div>

      {/* Bottom Scrim */}
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/85 via-black/30 to-transparent pointer-events-none z-10" />

      {/* Right Action Rail */}
      <div
        className={`absolute bottom-20 right-4 flex flex-col items-center gap-4 z-20 transition-opacity duration-150 ${
          showComments ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <button
          type="button"
          className="flex flex-col items-center gap-1 cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            setIsLiked(!isLiked);
          }}
          aria-label={isLiked ? 'Unlike reel' : 'Like reel'}
        >
          <div className="w-10 h-10 bg-[#141415]/80 border border-[#ededed]/[0.12] rounded-lg hover:bg-[#232325] flex items-center justify-center transition-colors duration-150">
            <Heart
              className={`w-[18px] h-[18px] ${
                isLiked ? 'fill-[#ff2e83] text-[#ff2e83]' : 'text-[#ededed]'
              }`}
              strokeWidth={1.5}
            />
          </div>
          <span className="font-mono text-[11px] text-[#ededed] tabular-nums">{likeCount}</span>
        </button>

        <button
          type="button"
          className="flex flex-col items-center gap-1 cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            setShowComments(true);
          }}
          aria-label="Open comments"
        >
          <div className="w-10 h-10 bg-[#141415]/80 border border-[#ededed]/[0.12] rounded-lg hover:bg-[#232325] flex items-center justify-center transition-colors duration-150">
            <MessageSquare className="w-[18px] h-[18px] text-[#ededed]" strokeWidth={1.5} />
          </div>
          <span className="font-mono text-[11px] text-[#ededed] tabular-nums">
            {(reel.comments + recentComments.length).toLocaleString()}
          </span>
        </button>

        <button
          type="button"
          className="flex flex-col items-center gap-1 cursor-pointer"
          aria-label="Share reel"
        >
          <div className="w-10 h-10 bg-[#141415]/80 border border-[#ededed]/[0.12] rounded-lg hover:bg-[#232325] flex items-center justify-center transition-colors duration-150">
            <Send className="w-[18px] h-[18px] text-[#ededed]" strokeWidth={1.5} />
          </div>
          <span className="font-mono text-[11px] text-[#ededed] tabular-nums">{reel.shares}</span>
        </button>

        <button
          type="button"
          aria-label="More options"
          className="w-10 h-10 bg-[#141415]/80 border border-[#ededed]/[0.12] rounded-lg hover:bg-[#232325] flex items-center justify-center transition-colors duration-150 cursor-pointer"
        >
          <MoreHorizontal className="w-[18px] h-[18px] text-[#ededed]" strokeWidth={1.5} />
        </button>
      </div>

      {/* Bottom Creator Info */}
      <div
        className={`absolute bottom-6 left-4 right-20 z-20 transition-opacity duration-150 ${
          showComments ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div className="flex items-center gap-2.5 mb-2">
          <button type="button" className="cursor-pointer rounded-full" onClick={goToProfile}>
            <Avatar src={reel.avatar} alt={reel.username} size="sm" />
          </button>
          <button
            type="button"
            className="text-[#ededed] font-medium text-[14px] hover:underline underline-offset-4 cursor-pointer"
            onClick={goToProfile}
          >
            @{reel.username}
          </button>
          {reel.username !== 'you' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsFollowing(!isFollowing);
              }}
              className={`h-7 px-2.5 text-[12px] font-medium rounded-md transition-colors duration-150 cursor-pointer ${
                isFollowing
                  ? 'bg-[#232325]/90 text-[#ededed] border border-[#ededed]/[0.12]'
                  : 'bg-[#ededed] text-[#0f0f10] hover:bg-white'
              }`}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          )}
        </div>

        <p className="text-[#ededed] text-[13px] mb-2.5 line-clamp-2 leading-5">
          {reel.caption}
        </p>

        <div className="inline-flex items-center gap-2 text-[#ededed] bg-[#141415]/80 px-2.5 py-1 rounded-md border border-[#ededed]/[0.1]">
          <Music className="w-3.5 h-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
          <span className="text-[12px]">{reel.music}</span>
        </div>
      </div>

      {/* Comments Sheet */}
      {showComments && (
        <div className="absolute inset-0 z-30 flex flex-col justify-end bg-black/70">
          <div className="h-[65%] w-full bg-[#19191b] rounded-t-2xl flex flex-col border-t border-[#ededed]/[0.08]">
            <div className="h-12 flex items-center justify-between px-4 border-b border-[#ededed]/[0.08] shrink-0">
              <h3 className="text-[#ededed] font-medium text-[14px]">Comments</h3>
              <button
                type="button"
                onClick={() => setShowComments(false)}
                aria-label="Close comments"
                className="w-8 h-8 text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] rounded-lg flex items-center justify-center transition-colors duration-150 cursor-pointer"
              >
                <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="flex gap-2.5">
                <Avatar src={reel.avatar} alt={reel.username} size="sm" />
                <p className="text-[13px] leading-5 text-[#a1a1a6]">
                  <span className="font-medium text-[#ededed] mr-2">{reel.username}</span>
                  <span>{reel.caption}</span>
                </p>
              </div>

              {recentComments.map((comment, idx) => (
                <div key={idx} className="flex gap-2.5">
                  <Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=Me" alt="You" size="sm" />
                  <p className="text-[13px] leading-5 text-[#a1a1a6]">
                    <span className="font-medium text-[#ededed] mr-2">{comment.username}</span>
                    <span>{comment.text}</span>
                  </p>
                </div>
              ))}
            </div>

            <div className="p-3 border-t border-[#ededed]/[0.08] bg-[#0f0f10]">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Add a comment"
                  className="flex-1 h-9 bg-[#232325] rounded-lg px-3 border border-[#ededed]/[0.08] text-[13px] text-[#ededed] placeholder:text-[#85858b] focus:outline-none focus:border-[#ededed]/[0.24]"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleAddComment}
                  disabled={!commentText.trim()}
                  className="h-9 px-3 rounded-lg bg-[#ededed] hover:bg-white text-[#0f0f10] text-[13px] font-medium disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Post
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function ReelsPage() {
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
            'https://api.dicebear.com/7.x/avataaars/svg?seed=placeholder',
          caption: r.caption || '',
          music: 'Original audio',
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

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#141415] p-12">
        <LoadingSpinner size="md" text="Loading reels" />
      </div>
    );
  }

  return (
    <div className="h-full w-full bg-[#141415] flex justify-center">
      <div
        ref={containerRef}
        className="h-full w-full max-w-md overflow-y-scroll snap-y snap-mandatory flex flex-col hide-scrollbar relative"
      >
        {reels.map((reel, index) => (
          <ReelItem
            key={reel.id}
            reel={reel}
            isActive={index === activeIndex}
            isMuted={isMuted}
            toggleMute={() => setIsMuted(!isMuted)}
          />
        ))}
      </div>
    </div>
  );
}
