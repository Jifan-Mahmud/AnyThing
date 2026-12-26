'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Grid,
  Bookmark,
  UserPlus,
  Image as ImageIcon,
  Share2,
  Heart,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { motion } from 'motion/react';
import Avatar from '../../../components/ui/Avatar';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { useAuth } from '../../../context/AuthContext';
import EditProfileModal from '../../../components/profile/EditProfileModal';

export default function ProfilePage() {
  const { user, checkSession, getAuthHeaders } = useAuth();
  const [profileData, setProfileData] = useState(user);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('posts');

  const currentUserId = user?._id || user?.id;

  useEffect(() => {
    if (user) {
      setProfileData(user);
    }
  }, [user]);

  const fetchUserPosts = useCallback(async (userId) => {
    if (!userId) return;
    setLoading(true);
    try {
      const headers = getAuthHeaders ? getAuthHeaders() : {};
      const postsRes = await fetch(`/api/users/${userId}/posts?limit=20`, {
        headers,
        credentials: 'include',
      });
      const postsData = await postsRes.json();
      if (postsRes.ok && postsData.success) {
        setPosts(postsData.data?.posts || []);
      }
    } catch (err) {
      console.error('Error fetching profile posts:', err);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  const handleProfileUpdated = useCallback(async () => {
    await Promise.allSettled([
      checkSession ? checkSession() : Promise.resolve(),
      fetchUserPosts(currentUserId),
    ]);
  }, [checkSession, fetchUserPosts, currentUserId]);

  useEffect(() => {
    if (currentUserId) {
      fetchUserPosts(currentUserId);
    }
  }, [currentUserId, fetchUserPosts]);

  const handleShareProfile = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Profile link copied');
    }
  };

  if (loading && !profileData) {
    return (
      <div className="flex h-full w-full items-center justify-center p-12">
        <LoadingSpinner size="md" text="Loading profile" />
      </div>
    );
  }

  const displayUser = profileData || {
    username: user?.username || 'creator',
    name: user?.name || user?.username || 'Creator',
    bio: '',
    avatarUrl: user?.avatarUrl || '',
    posts: 0,
    followerCount: 0,
    followingCount: 0,
  };

  return (
    <div className="flex flex-col min-h-full w-full max-w-4xl mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8">
      {/* Profile Header */}
      <div className="bezel-outer mb-6">
        <div className="bezel-inner p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="flex items-center gap-6">
            <Avatar
              src={
                displayUser.avatarUrl ||
                'https://api.dicebear.com/7.x/avataaars/svg?seed=placeholder'
              }
              alt={displayUser.username}
              size="xl"
              hasStory={true}
            />

            {/* Mobile Stats */}
            <div className="flex flex-1 justify-around text-center md:hidden">
              <div>
                <p className="font-medium text-[18px] text-[#ededed] tabular-nums">{posts.length}</p>
                <p className="text-[12px] text-[#85858b]">Posts</p>
              </div>
              <div>
                <p className="font-medium text-[18px] text-[#ededed] tabular-nums">{displayUser.followerCount || 0}</p>
                <p className="text-[12px] text-[#85858b]">Followers</p>
              </div>
              <div>
                <p className="font-medium text-[18px] text-[#ededed] tabular-nums">{displayUser.followingCount || 0}</p>
                <p className="text-[12px] text-[#85858b]">Following</p>
              </div>
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-[22px] leading-7 tracking-[-0.02em] font-medium text-[#ededed] truncate">
                  @{displayUser.username}
                </h1>
                <p className="text-[13px] text-[#a1a1a6] truncate">
                  {displayUser.name || displayUser.username}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(true)}
                  className="h-9 px-3.5 bg-[#ededed] hover:bg-white text-[#0f0f10] rounded-lg font-medium text-[13px] transition-colors duration-150 cursor-pointer focus-ring"
                >
                  Edit profile
                </button>
                <button
                  type="button"
                  onClick={handleShareProfile}
                  className="h-9 px-3 bg-[#232325] hover:bg-[#2a2a2d] text-[#ededed] rounded-lg font-medium text-[13px] border border-[#ededed]/[0.08] transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer focus-ring"
                >
                  <Share2 className="w-4 h-4" strokeWidth={1.5} />
                  <span>Share</span>
                </button>
              </div>
            </div>

            {/* Desktop Stats */}
            <div className="hidden md:flex gap-6 text-[14px] tabular-nums">
              <p>
                <span className="font-medium text-[#ededed]">{posts.length}</span>{' '}
                <span className="text-[#85858b]">posts</span>
              </p>
              <p>
                <span className="font-medium text-[#ededed]">{displayUser.followerCount || 0}</span>{' '}
                <span className="text-[#85858b]">followers</span>
              </p>
              <p>
                <span className="font-medium text-[#ededed]">{displayUser.followingCount || 0}</span>{' '}
                <span className="text-[#85858b]">following</span>
              </p>
            </div>

            <p className="text-[14px] leading-5 text-[#a1a1a6] whitespace-pre-line">
              {displayUser.bio || 'No bio added yet'}
            </p>
          </div>
        </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#ededed]/[0.08] mb-6 gap-6">
        {[
          { id: 'posts', label: 'Posts', icon: Grid },
          { id: 'saved', label: 'Saved', icon: Bookmark },
          { id: 'tagged', label: 'Tagged', icon: UserPlus },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-2 py-3 text-[13px] font-medium transition-colors duration-150 cursor-pointer focus-ring ${
                isActive ? 'text-[#ededed]' : 'text-[#85858b] hover:text-[#ededed]'
              }`}
            >
              <Icon className="w-4 h-4" strokeWidth={1.5} />
              <span>{tab.label}</span>
              {isActive && (
                <motion.span
                  layoutId="profileActiveTab"
                  transition={{ type: 'spring', duration: 0.35, bounce: 0.12 }}
                  className="absolute bottom-0 inset-x-0 h-0.5 bg-gradient-to-r from-[#ff2e83] to-[#ffa07a]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Posts Grid */}
      {posts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          {posts.map((post) => (
            <div
              key={post._id}
              className="relative aspect-square group cursor-pointer bg-[#19191b] overflow-hidden rounded-xl border border-[#ededed]/[0.08]"
            >
              {post.type === 'reel' ? (
                <video
                  src={post.imageUrl}
                  className="w-full h-full object-cover"
                  muted
                  loop
                  playsInline
                  onMouseOver={(e) => e.target.play().catch(() => {})}
                  onMouseOut={(e) => {
                    e.target.pause();
                    e.target.currentTime = 0;
                  }}
                />
              ) : (
                <img
                  src={post.imageUrl}
                  alt={post.caption || 'Post'}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              )}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity duration-150">
                <Heart className="w-4 h-4 text-[#ededed]" strokeWidth={1.5} />
                <span className="font-mono text-[13px] text-[#ededed] tabular-nums">
                  {post.likeCount || 0}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#19191b] border border-[#ededed]/[0.08] rounded-2xl p-12 text-center my-6">
          <ImageIcon className="w-6 h-6 mx-auto mb-3 text-[#85858b]" strokeWidth={1.5} />
          <h2 className="text-[15px] font-medium text-[#ededed] mb-1">No posts yet</h2>
          <p className="text-[13px] text-[#a1a1a6]">Posts you publish will appear here</p>
        </div>
      )}

      <EditProfileModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onUpdateSuccess={handleProfileUpdated}
      />
    </div>
  );
}
