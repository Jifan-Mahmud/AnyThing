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
  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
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
    router.push('/app/profile');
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
          <span key={index} className="text-[#ededed] hover:underline underline-offset-4 cursor-pointer">
            {part}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <article className="bezel-outer max-w-xl md:max-w-2xl mx-auto w-full">
      <div className="bezel-inner overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#ededed]/[0.06]">
        <button
          type="button"
          onClick={goToProfile}
          className="flex items-center gap-3 text-left cursor-pointer focus-ring rounded-lg"
        >
          <Avatar src={post.user?.avatar} alt={post.user?.username} size="sm" hasStory={post.user?.hasStory} />
          <div className="min-w-0">
            <p className="text-[14px] leading-5 font-medium text-[#ededed] hover:text-white transition-colors duration-150 truncate">
              {post.user?.username}
            </p>
            <div className="flex items-center gap-1.5 font-mono text-[12px] leading-4 text-[#85858b]">
              <span>{formatTimeAgo(post.timeAgo || post.createdAt)}</span>
              {post.location && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-sans truncate">{post.location}</span>
                </>
              )}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {currentUser && post.user?.id === currentUser._id ? (
            <button
              type="button"
              aria-label="Post options"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#85858b] hover:text-[#ededed] hover:bg-[#232325] transition-colors duration-150 cursor-pointer focus-ring"
            >
              <MoreHorizontal className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>
          ) : (
            post.user?.username !== 'jason_creativ' && (
              <button
                type="button"
                onClick={handleFollowToggle}
                className={`h-8 px-3 rounded-lg text-[13px] font-medium transition-[background-color,color,transform] duration-150 active:scale-[0.98] cursor-pointer focus-ring ${
                  isFollowing
                    ? 'bg-[#232325] hover:bg-[#2a2a2d] text-[#ededed] border border-[#ededed]/[0.08]'
                    : 'bg-[#ededed] hover:bg-white text-[#0f0f10]'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            )
          )}
        </div>
      </div>

      {/* Media Frame */}
      <div
        className="relative aspect-[4/5] sm:aspect-square md:aspect-[4/5] bg-[#0f0f10] cursor-pointer overflow-hidden select-none"
        onDoubleClick={handleDoubleTap}
      >
        {isVideo ? (
          <video
            src={post.image}
            className="w-full h-full object-cover"
            controls
            playsInline
            muted
          />
        ) : (
          <img
            src={post.image}
            alt={post.caption || 'Post image'}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        )}

        <AnimatePresence>
          {showHeartBurst && (
            <motion.div
              initial={{ scale: 0.78, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.08, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"
            >
              <Heart className="w-16 h-16 text-[#ff2e83] fill-[#ff2e83]" strokeWidth={1.5} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Actions & Meta */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setLiked(!liked)}
              aria-label={liked ? 'Unlike post' : 'Like post'}
              className="w-9 h-9 -ml-2 rounded-lg flex items-center justify-center hover:bg-[#232325] transition-[background-color,transform] duration-150 active:scale-[0.95] cursor-pointer focus-ring"
            >
              <Heart
                className={`w-[18px] h-[18px] ${
                  liked ? 'text-[#ff2e83] fill-[#ff2e83]' : 'text-[#a1a1a6] hover:text-[#ededed]'
                }`}
                strokeWidth={1.5}
              />
            </button>

            <button
              type="button"
              onClick={() => setShowCommentBox(!showCommentBox)}
              aria-label="Toggle comments"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] transition-colors duration-150 cursor-pointer focus-ring"
            >
              <MessageSquare className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              aria-label="Share post"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] transition-colors duration-150 cursor-pointer focus-ring"
            >
              <Send className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSaved(!saved)}
            aria-label={saved ? 'Remove bookmark' : 'Save post'}
            className="w-9 h-9 -mr-2 rounded-lg flex items-center justify-center text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] transition-colors duration-150 cursor-pointer focus-ring"
          >
            <Bookmark
              className={`w-[18px] h-[18px] ${saved ? 'text-[#ededed] fill-[#ededed]' : ''}`}
              strokeWidth={1.5}
            />
          </button>
        </div>

        {/* Counts */}
        <div className="flex items-center gap-3 font-mono text-[12px] leading-4 text-[#85858b] tabular-nums">
          <span className="text-[#ededed]">{displayLikes.toLocaleString()} {displayLikes === 1 ? 'like' : 'likes'}</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setShowCommentBox(!showCommentBox)}
            className="hover:text-[#ededed] transition-colors duration-150 cursor-pointer"
          >
            {totalComments.toLocaleString()} {totalComments === 1 ? 'comment' : 'comments'}
          </button>
        </div>

        {/* Caption */}
        {post.caption && (
          <p className="text-[14px] leading-5 text-[#a1a1a6]">
            <button
              type="button"
              onClick={goToProfile}
              className="font-medium text-[#ededed] mr-2 hover:underline underline-offset-4 cursor-pointer"
            >
              {post.user?.username}
            </button>
            <span>{renderFormattedCaption(post.caption)}</span>
          </p>
        )}

        {/* Recent Comments */}
        {recentComments.length > 0 && (
          <div className="space-y-1.5 pt-1">
            {recentComments.map((comment, idx) => (
              <p key={idx} className="text-[13px] leading-5 text-[#a1a1a6]">
                <span className="font-medium text-[#ededed] mr-2">{comment.username}</span>
                <span>{comment.text}</span>
              </p>
            ))}
          </div>
        )}

        {/* Comment Input */}
        <AnimatePresence>
          {showCommentBox && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="pt-3 border-t border-[#ededed]/[0.06] flex items-center gap-2.5"
            >
              <Avatar
                src={currentUser?.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Me'}
                alt="Your avatar"
                size="sm"
              />
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Add a comment"
                className="flex-1 h-9 bg-[#232325] rounded-lg px-3 border border-[#ededed]/[0.08] text-[13px] text-[#ededed] placeholder:text-[#85858b] focus:outline-none focus:border-[#ededed]/[0.24] transition-colors duration-150"
                autoFocus
              />
              <button
                type="button"
                onClick={handleAddComment}
                disabled={!commentText.trim()}
                className="h-9 px-3 rounded-lg bg-[#ededed] hover:bg-white text-[#0f0f10] text-[13px] font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer"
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
