'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Heart,
  MessageSquare,
  Send,
  Bookmark,
  MoreHorizontal,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'motion/react';
import Avatar from '../ui/Avatar';
import { useAuth } from '../../context/AuthContext';

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);
  if (diffInSeconds < 60) return 'now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const PostCard = ({ post }) => {
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [recentComments, setRecentComments] = useState([]);
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [showHeartBurst, setShowHeartBurst] = useState(false);
  const [isFollowing, setIsFollowing] = useState(post.isFollowing || false);

  useEffect(() => {
    setIsFollowing(post.isFollowing || false);
  }, [post.isFollowing]);

  const handleFollowToggle = async () => {
    if (!currentUser) {
      toast.error('Please sign in to follow creators');
      return;
    }

    try {
      const url = `/api/follow/${post.user.id}`;
      const method = isFollowing ? 'DELETE' : 'POST';
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(url, {
        method,
        headers,
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsFollowing(!isFollowing);
        toast.success(data.message || (isFollowing ? 'Unfollowed' : 'Following'));
      } else {
        toast.error(data.message || 'Failed to update follow status');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to update follow status');
    }
  };

  const handleDoubleTap = () => {
    setLiked(true);
    setShowHeartBurst(true);
    setTimeout(() => setShowHeartBurst(false), 600);
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    setRecentComments([
      ...recentComments,
      { username: currentUser?.username || 'you', text: commentText.trim() },
    ]);
    setCommentText('');
    setShowCommentBox(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleAddComment();
    }
  };

  const goToProfile = () => {
    const targetUsername = post.user?.username;
    if (!targetUsername) return;
    if (currentUser?.username && targetUsername.toLowerCase() === currentUser.username.toLowerCase()) {
      router.push('/app/profile');
    } else {
      router.push(`/app/profile/${encodeURIComponent(targetUsername)}`);
    }
  };

  const isVideo =
    post.type === 'reel' ||
    post.image?.endsWith('.mp4') ||
    post.image?.endsWith('.mov') ||
    post.image?.endsWith('.webm');

  const displayLikes = liked ? post.likes + 1 : post.likes;
  const totalComments = (post.comments || 0) + recentComments.length;

  const renderFormattedCaption = (text) => {
    if (!text) return null;
    const parts = text.split(/(#[a-zA-Z0-9_]+)/g);
    return parts.map((part, index) => {
      if (part.startsWith('#')) {
        return (
          <span key={index} className="text-[#f2f1ef] hover:underline underline-offset-4 cursor-pointer">
            {part}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <article className="bg-[#17171a] border border-[#f2f1ef]/[0.08] rounded-2xl p-4 max-w-[560px] mx-auto w-full">
      <div className="flex gap-3">
        {/* Left Avatar Column */}
        <button
          type="button"
          onClick={goToProfile}
          className="shrink-0 self-start cursor-pointer focus-ring rounded-full mt-0.5"
          aria-label={`View ${post.user?.username}'s profile`}
        >
          <Avatar
            src={post.user?.avatar}
            alt={post.user?.username}
            size="sm"
            hasStory={post.user?.hasStory}
          />
        </button>

        {/* Right Content Column (Threads Layout) */}
        <div className="flex-1 min-w-0">
          {/* Header Row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={goToProfile}
                className="text-[14px] leading-5 font-medium text-[#f2f1ef] hover:underline underline-offset-4 truncate cursor-pointer focus-ring rounded"
              >
                {post.user?.username}
              </button>
              <span className="font-mono text-[12px] text-[#7e7d87] shrink-0">
                {formatTimeAgo(post.timeAgo || post.createdAt)}
              </span>
              {post.location && (
                <span className="text-[12px] text-[#7e7d87] truncate hidden sm:inline">
                  · {post.location}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {currentUser && post.user?.id === currentUser._id ? (
                <button
                  type="button"
                  aria-label="Post options"
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-[#7e7d87] hover:text-[#f2f1ef] hover:bg-[#202024] transition-colors duration-150 cursor-pointer focus-ring"
                >
                  <MoreHorizontal className="w-4 h-4" strokeWidth={1.5} />
                </button>
              ) : (
                post.user?.username !== 'jason_creativ' && (
                  <button
                    type="button"
                    onClick={handleFollowToggle}
                    className={`h-7 px-3 rounded-[9px] text-[12px] font-medium transition-colors duration-150 cursor-pointer focus-ring ${
                      isFollowing
                        ? 'bg-[#202024] text-[#a1a0a8] border border-[#f2f1ef]/[0.1] hover:text-[#f2f1ef]'
                        : 'bg-transparent border border-[#f2f1ef]/[0.2] hover:bg-[#f2f1ef]/[0.07] text-[#f2f1ef]'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Caption (before media, like Threads) */}
          {post.caption && (
            <p className="text-[14px] leading-[1.45] text-[#f2f1ef]/90 mt-1 mb-2.5 whitespace-pre-line">
              {renderFormattedCaption(post.caption)}
            </p>
          )}

          {/* Compact Media Frame */}
          <div
            className={`relative mt-1.5 rounded-xl overflow-hidden border border-[#f2f1ef]/[0.1] bg-[#0c0c0e] cursor-pointer select-none ${
              isVideo ? 'max-w-[300px] sm:max-w-[320px]' : 'max-w-[420px]'
            } w-full`}
            onDoubleClick={handleDoubleTap}
          >
            {isVideo ? (
              <video
                src={post.image}
                className="w-full max-h-[360px] object-cover block"
                controls
                playsInline
                muted
              />
            ) : (
              <img
                src={post.image}
                alt={post.caption || 'Post image'}
                className="w-full max-h-[340px] sm:max-h-[360px] object-cover block"
                loading="lazy"
              />
            )}

            <AnimatePresence>
              {showHeartBurst && (
                <motion.div
                  initial={{ scale: 0.78, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 1.08, opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
                  className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"
                >
                  <Heart className="w-12 h-12 text-[#ff2e83] fill-[#ff2e83]" strokeWidth={1.5} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Compact Action Bar with Inline Counts */}
          <div className="flex items-center justify-between mt-2.5 -ml-1.5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setLiked(!liked)}
                aria-label={liked ? 'Unlike post' : 'Like post'}
                className="h-8 px-1.5 rounded-lg inline-flex items-center gap-1.5 hover:bg-[#202024] transition-[background-color,transform] duration-150 active:scale-[0.95] cursor-pointer focus-ring"
              >
                <Heart
                  className={`w-[17px] h-[17px] ${
                    liked ? 'text-[#ff2e83] fill-[#ff2e83]' : 'text-[#a1a0a8] hover:text-[#f2f1ef]'
                  }`}
                  strokeWidth={1.5}
                />
                {displayLikes > 0 && (
                  <span className="font-mono text-[12px] text-[#a1a0a8] tabular-nums">
                    {displayLikes.toLocaleString()}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowCommentBox(!showCommentBox)}
                aria-label="Toggle comments"
                className="h-8 px-1.5 rounded-lg inline-flex items-center gap-1.5 text-[#a1a0a8] hover:text-[#f2f1ef] hover:bg-[#202024] transition-colors duration-150 cursor-pointer focus-ring"
              >
                <MessageSquare className="w-[17px] h-[17px]" strokeWidth={1.5} />
                {totalComments > 0 && (
                  <span className="font-mono text-[12px] text-[#a1a0a8] tabular-nums">
                    {totalComments.toLocaleString()}
                  </span>
                )}
              </button>

              <button
                type="button"
                aria-label="Share post"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#a1a0a8] hover:text-[#f2f1ef] hover:bg-[#202024] transition-colors duration-150 cursor-pointer focus-ring"
              >
                <Send className="w-[17px] h-[17px]" strokeWidth={1.5} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSaved(!saved)}
              aria-label={saved ? 'Remove bookmark' : 'Save post'}
              className="w-8 h-8 -mr-1.5 rounded-lg flex items-center justify-center text-[#a1a0a8] hover:text-[#f2f1ef] hover:bg-[#202024] transition-colors duration-150 cursor-pointer focus-ring"
            >
              <Bookmark
                className={`w-[17px] h-[17px] ${saved ? 'text-[#f2f1ef] fill-[#f2f1ef]' : ''}`}
                strokeWidth={1.5}
              />
            </button>
          </div>

          {/* Recent Comments */}
          {recentComments.length > 0 && (
            <div className="space-y-1.5 mt-2 pt-2 border-t border-[#f2f1ef]/[0.06]">
              {recentComments.map((comment, idx) => (
                <p key={idx} className="text-[13px] leading-5 text-[#a1a0a8]">
                  <span className="font-medium text-[#f2f1ef] mr-1.5">{comment.username}</span>
                  <span>{comment.text}</span>
                </p>
              ))}
            </div>
          )}

          {/* Inline Comment Composer */}
          <AnimatePresence>
            {showCommentBox && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                className="mt-2.5 pt-2.5 border-t border-[#f2f1ef]/[0.06] flex items-center gap-2"
              >
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={`Reply to ${post.user?.username || 'post'}`}
                  className="flex-1 h-8 bg-[#202024] rounded-lg px-3 border border-[#f2f1ef]/[0.08] text-[13px] text-[#f2f1ef] placeholder:text-[#7e7d87] focus:outline-none focus:border-[#f2f1ef]/[0.24] transition-colors duration-150"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleAddComment}
                  disabled={!commentText.trim()}
                  className="h-8 px-3 rounded-lg bg-[#f2f1ef] hover:bg-white text-[#0c0c0e] text-[12px] font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer"
                >
                  Post
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </article>
  );
};

export default PostCard;
