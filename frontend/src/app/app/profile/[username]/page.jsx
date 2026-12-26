'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Grid,
  UserPlus,
  Image as ImageIcon,
  Share2,
  Heart,
  ArrowLeft,
  BadgeCheck,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { motion } from 'motion/react';
import Avatar from '../../../../components/ui/Avatar';
import LoadingSpinner from '../../../../components/ui/LoadingSpinner';
import { useAuth } from '../../../../context/AuthContext';

const getAuthHeaders = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const checkIsFollowingUser = async (targetUserId, headers) => {
  try {
    for (let page = 1; page <= 5; page++) {
      const res = await fetch(`/api/users/me/following?limit=50&page=${page}`, {
        headers,
        credentials: 'include',
      });
      if (!res.ok) return false;
      const data = await res.json();
      const users = data?.data?.users || [];
      if (users.some((u) => u && String(u._id) === String(targetUserId))) {
        return true;
      }
      const totalPages = data?.data?.pages || 1;
      if (page >= totalPages) break;
    }
    return false;
  } catch {
    return false;
  }
};

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const currentUserId = user?._id || user?.id;
  const currentUsername = user?.username;

  const rawUsername = Array.isArray(params?.username) ? params.username[0] : params?.username;
  const decodedUsername = rawUsername ? decodeURIComponent(rawUsername).trim() : '';
  const isOwnProfile = Boolean(
    currentUsername &&
      decodedUsername &&
      currentUsername.toLowerCase() === decodedUsername.toLowerCase()
  );

  const [profileData, setProfileData] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('posts');

  useEffect(() => {
    if (!authLoading && isOwnProfile) {
      router.replace('/app/profile');
    }
  }, [authLoading, isOwnProfile, router]);

  const loadProfile = useCallback(async () => {
    if (!decodedUsername || isOwnProfile) return;

    setLoading(true);
    setError(null);
    setProfileData(null);
    setPosts([]);
    setIsFollowing(false);
    setActiveTab('posts');

    try {
      const headers = getAuthHeaders();
      const res = await fetch(`/api/users/${encodeURIComponent(decodedUsername)}`, {
        headers,
        credentials: 'include',
      });
      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.success || !data?.data) {
        setError(res.status === 404 ? 'User not found' : data?.message || 'Failed to load profile');
        return;
      }

      const targetUser = data.data;
      setProfileData(targetUser);

      const postsPromise = fetch(`/api/users/${targetUser._id}/posts?limit=20`, {
        headers,
        credentials: 'include',
      })
        .then(async (postsRes) => {
          const postsData = await postsRes.json().catch(() => null);
          return postsRes.ok && postsData?.success ? postsData.data?.posts || [] : [];
        })
        .catch(() => []);

      const followPromise =
        targetUser.followStatusChecked === true || !currentUserId
          ? Promise.resolve(Boolean(targetUser.isFollowing))
          : checkIsFollowingUser(targetUser._id, headers);

      const [loadedPosts, following] = await Promise.all([postsPromise, followPromise]);
      setPosts(loadedPosts);
      setIsFollowing(following);
    } catch (err) {
      console.error('Error fetching user profile:', err);
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [decodedUsername, isOwnProfile, currentUserId]);

  useEffect(() => {
    if (authLoading || isOwnProfile) return;
    let cancelled = false;

    const run = async () => {
      if (!decodedUsername) {
        setError('User not found');
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      setProfileData(null);
      setPosts([]);
      setIsFollowing(false);
      setActiveTab('posts');

      try {
        const headers = getAuthHeaders();
        const res = await fetch(`/api/users/${encodeURIComponent(decodedUsername)}`, {
          headers,
          credentials: 'include',
        });
        const data = await res.json().catch(() => null);
        if (cancelled) return;

        if (!res.ok || !data?.success || !data?.data) {
          setError(res.status === 404 ? 'User not found' : data?.message || 'Failed to load profile');
          return;
        }

        const targetUser = data.data;
        setProfileData(targetUser);

        const [loadedPosts, following] = await Promise.all([
          fetch(`/api/users/${targetUser._id}/posts?limit=20`, {
            headers,
            credentials: 'include',
          })
            .then(async (postsRes) => {
              const postsData = await postsRes.json().catch(() => null);
              return postsRes.ok && postsData?.success ? postsData.data?.posts || [] : [];
            })
            .catch(() => []),
          targetUser.followStatusChecked === true || !currentUserId
            ? Promise.resolve(Boolean(targetUser.isFollowing))
            : checkIsFollowingUser(targetUser._id, headers),
        ]);

        if (cancelled) return;
        setPosts(loadedPosts);
        setIsFollowing(following);
      } catch (err) {
        if (!cancelled) {
          console.error('Error fetching user profile:', err);
          setError('Failed to load profile');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [decodedUsername, authLoading, isOwnProfile, currentUserId]);

  const handleFollowToggle = async () => {
    if (!profileData?._id || followLoading) return;
    if (!user) {
      toast.error('Please sign in to follow creators');
      return;
    }

    setFollowLoading(true);
    try {
      const headers = getAuthHeaders();
      const method = isFollowing ? 'DELETE' : 'POST';
      const res = await fetch(`/api/follow/${profileData._id}`, {
        method,
        headers,
        credentials: 'include',
      });
      const data = await res.json().catch(() => null);

      if (res.ok && data?.success) {
        const nextFollowing = !isFollowing;
        setIsFollowing(nextFollowing);
        setProfileData((prev) =>
          prev
            ? {
                ...prev,
                followerCount: Math.max(0, (prev.followerCount || 0) + (nextFollowing ? 1 : -1)),
              }
            : prev
        );
        toast.success(data.message || (nextFollowing ? 'Following' : 'Unfollowed'));
      } else if (res.status === 409) {
        setIsFollowing(true);
      } else if (res.status === 404 && isFollowing) {
        setIsFollowing(false);
      } else {
        toast.error(data?.message || 'Failed to update follow status');
      }
    } catch (err) {
      console.error('Follow toggle error:', err);
      toast.error('Failed to update follow status');
    } finally {
      setFollowLoading(false);
    }
  };

  const handleShareProfile = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Profile link copied');
    }
  };

  if (authLoading || isOwnProfile || (loading && !profileData && !error)) {
    return (
      <div className="flex h-full w-full items-center justify-center p-12">
        <LoadingSpinner size="md" text="Loading profile" />
      </div>
    );
  }

  if (error || !profileData) {
    return (
      <div className="flex flex-col min-h-full w-full max-w-4xl mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-[13px] text-[#a1a1a6] hover:text-[#ededed] transition-colors duration-150 mb-6 w-fit cursor-pointer focus-ring rounded"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>Back</span>
        </button>

        <div className="bg-[#19191b] border border-[#ededed]/[0.08] rounded-2xl p-12 text-center my-6">
          <h1 className="text-[18px] font-medium text-[#ededed] mb-2">
            {error || 'User not found'}
          </h1>
          <p className="text-[13px] text-[#a1a1a6] mb-6">
            This profile may not exist or the username may have changed.
          </p>
          <div className="flex items-center justify-center gap-2">
            <Link
              href="/app"
              className="h-9 px-4 bg-[#ededed] hover:bg-white text-[#0f0f10] rounded-lg font-medium text-[13px] transition-colors duration-150 inline-flex items-center focus-ring"
            >
              Back to feed
            </Link>
            {error && error !== 'User not found' && (
              <button
                type="button"
                onClick={loadProfile}
                className="h-9 px-4 bg-[#232325] hover:bg-[#2a2a2d] text-[#ededed] rounded-lg font-medium text-[13px] border border-[#ededed]/[0.08] transition-colors duration-150 cursor-pointer focus-ring"
              >
                Retry
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const displayPostCount =
    typeof profileData.postCount === 'number'
      ? Math.max(profileData.postCount, posts.length)
      : posts.length;

  return (
    <div className="flex flex-col min-h-full w-full max-w-4xl mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8">
      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 text-[13px] text-[#a1a1a6] hover:text-[#ededed] transition-colors duration-150 mb-4 w-fit cursor-pointer focus-ring rounded"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
        <span>Back</span>
      </button>

      {/* Profile Header */}
      <div className="bezel-outer mb-6">
        <div className="bezel-inner p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="flex items-center gap-6">
              <Avatar
                src={
                  profileData.avatarUrl ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                    profileData.username
                  )}`
                }
                alt={profileData.username}
                size="xl"
              />

              {/* Mobile Stats */}
              <div className="flex flex-1 justify-around text-center md:hidden">
                <div>
                  <p className="font-medium text-[18px] text-[#ededed] tabular-nums">
                    {displayPostCount}
                  </p>
                  <p className="text-[12px] text-[#85858b]">Posts</p>
                </div>
                <div>
                  <p className="font-medium text-[18px] text-[#ededed] tabular-nums">
                    {profileData.followerCount || 0}
                  </p>
                  <p className="text-[12px] text-[#85858b]">Followers</p>
                </div>
                <div>
                  <p className="font-medium text-[18px] text-[#ededed] tabular-nums">
                    {profileData.followingCount || 0}
                  </p>
                  <p className="text-[12px] text-[#85858b]">Following</p>
                </div>
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <h1 className="text-[22px] leading-7 tracking-[-0.02em] font-medium text-[#ededed] truncate">
                      @{profileData.username}
                    </h1>
                    {(profileData.isVerified || profileData.verified) && (
                      <BadgeCheck className="w-4 h-4 text-[#0095f6] shrink-0" strokeWidth={2} />
                    )}
                  </div>
                  <p className="text-[13px] text-[#a1a1a6] truncate">
                    {profileData.name || profileData.username}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={followLoading}
                    onClick={handleFollowToggle}
                    className={`h-9 px-4 rounded-lg font-medium text-[13px] transition-colors duration-150 cursor-pointer focus-ring disabled:opacity-60 disabled:cursor-not-allowed ${
                      isFollowing
                        ? 'bg-[#232325] hover:bg-[#2a2a2d] text-[#ededed] border border-[#ededed]/[0.1]'
                        : 'bg-[#ededed] hover:bg-white text-[#0f0f10]'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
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
                  <span className="font-medium text-[#ededed]">{displayPostCount}</span>{' '}
                  <span className="text-[#85858b]">posts</span>
                </p>
                <p>
                  <span className="font-medium text-[#ededed]">
                    {profileData.followerCount || 0}
                  </span>{' '}
                  <span className="text-[#85858b]">followers</span>
                </p>
                <p>
                  <span className="font-medium text-[#ededed]">
                    {profileData.followingCount || 0}
                  </span>{' '}
                  <span className="text-[#85858b]">following</span>
                </p>
              </div>

              <p className="text-[14px] leading-5 text-[#a1a1a6] whitespace-pre-line">
                {profileData.bio || 'No bio added yet'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#ededed]/[0.08] mb-6 gap-6">
        {[
          { id: 'posts', label: 'Posts', icon: Grid },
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
                  layoutId="userProfileActiveTab"
                  transition={{ type: 'spring', duration: 0.35, bounce: 0.12 }}
                  className="absolute bottom-0 inset-x-0 h-0.5 bg-gradient-to-r from-[#ff2e83] to-[#ffa07a]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'posts' ? (
        posts.length > 0 ? (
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
            <p className="text-[13px] text-[#a1a1a6]">
              @{profileData.username} hasn&apos;t shared any posts yet
            </p>
          </div>
        )
      ) : (
        <div className="bg-[#19191b] border border-[#ededed]/[0.08] rounded-2xl p-12 text-center my-6">
          <UserPlus className="w-6 h-6 mx-auto mb-3 text-[#85858b]" strokeWidth={1.5} />
          <h2 className="text-[15px] font-medium text-[#ededed] mb-1">No tagged posts yet</h2>
          <p className="text-[13px] text-[#a1a1a6]">
            Posts that tag @{profileData.username} will appear here
          </p>
        </div>
      )}
    </div>
  );
}
