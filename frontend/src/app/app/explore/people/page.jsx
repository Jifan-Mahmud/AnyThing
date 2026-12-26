'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, UserPlus, BadgeCheck, Search } from 'lucide-react';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../../../components/ui/LoadingSpinner';
import { useAuth } from '../../../../context/AuthContext';

export default function SuggestedPeoplePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [followingIds, setFollowingIds] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSuggestions = searchQuery.trim()
    ? suggestions.filter(
        (u) =>
          u.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          u.name?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : suggestions;

  const goToUserProfile = (username) => {
    if (!username) return;
    if (user?.username && username.toLowerCase() === user.username.toLowerCase()) {
      router.push('/app/profile');
    } else {
      router.push(`/app/profile/${encodeURIComponent(username)}`);
    }
  };

  const formatFollowerCount = (count) => {
    if (typeof count !== 'number') return null;
    if (count >= 1000000) return `${(count / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}K`;
    return count.toLocaleString();
  };

  const fetchSuggestions = async () => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/users/suggested?limit=50', {
        headers,
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuggestions(data.data || []);
      }
    } catch (err) {
      console.error('Error loading suggestions:', err);
      toast.error('Failed to load suggestions');
    } finally {
      setLoading(false);
    }
  };

  const currentUserId = user?._id || user?.id;

  useEffect(() => {
    if (currentUserId) {
      fetchSuggestions();
    }
  }, [currentUserId]);

  const handleFollowUser = async (userId) => {
    try {
      const isFollowing = followingIds.has(userId);
      const method = isFollowing ? 'DELETE' : 'POST';
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/follow/${userId}`, {
        method,
        headers,
        credentials: 'include',
      });
      const data = await res.json();

      if (res.ok && data.success) {
        toast.success(data.message || (isFollowing ? 'Unfollowed' : 'Following'));
        setFollowingIds((prev) => {
          const next = new Set(prev);
          if (isFollowing) {
            next.delete(userId);
          } else {
            next.add(userId);
          }
          return next;
        });
      } else {
        toast.error(data.message || 'Action failed');
      }
    } catch (err) {
      console.error('Error following/unfollowing user:', err);
      toast.error('Failed to update follow status');
    }
  };

  return (
    <div className="min-h-full bg-[#111113] text-[#f2f1ef] flex justify-center">
      <div className="w-full max-w-[540px] px-4 sm:px-6 py-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <button
            type="button"
            onClick={() => router.back()}
            className="w-9 h-9 hover:bg-[#202024] rounded-lg flex items-center justify-center transition-colors duration-150 text-[#a1a0a8] hover:text-[#f2f1ef] cursor-pointer focus-ring"
            aria-label="Back"
          >
            <ArrowLeft className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </button>
          <h1 className="font-display text-[22px] leading-7 tracking-[-0.02em] font-semibold text-[#f2f1ef]">
            Follow suggestions
          </h1>
        </div>

        {/* Pill Search Bar */}
        <div className="relative mb-6">
          <Search
            className="w-4 h-4 text-[#7e7d87] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search"
            aria-label="Search suggestions"
            className="w-full h-11 rounded-full bg-[#1a1a1d] border border-[#f2f1ef]/[0.08] pl-11 pr-4 text-[14px] text-[#f2f1ef] placeholder:text-[#7e7d87] focus:outline-none focus:border-[#f2f1ef]/[0.2] transition-colors duration-150"
          />
        </div>

        {/* List */}
        {loading ? (
          <div className="flex justify-center py-20">
            <LoadingSpinner size="md" text="Loading creators" />
          </div>
        ) : filteredSuggestions.length > 0 ? (
          <div className="space-y-4">
            {filteredSuggestions.map((u, idx) => {
              const isFollowing = followingIds.has(u._id);
              const followerLabel = formatFollowerCount(u.followerCount);
              const isLast = idx === filteredSuggestions.length - 1;
              return (
                <div key={u._id} className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => goToUserProfile(u.username)}
                    className="shrink-0 mt-0.5 cursor-pointer rounded-full focus-ring"
                    aria-label={`View ${u.username}`}
                  >
                    <img
                      src={
                        u.avatarUrl ||
                        `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.username}`
                      }
                      alt={u.username}
                      className="w-10 h-10 rounded-full object-cover bg-[#17171a] border border-[#f2f1ef]/[0.08]"
                    />
                  </button>

                  <div
                    className={`flex-1 min-w-0 ${
                      !isLast ? 'pb-4 border-b border-[#f2f1ef]/[0.08]' : 'pb-2'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => goToUserProfile(u.username)}
                        className="min-w-0 text-left cursor-pointer focus-ring rounded"
                      >
                        <div className="flex items-center gap-1 min-w-0">
                          <span className="text-[14px] leading-5 font-semibold text-[#f2f1ef] truncate">
                            {u.username}
                          </span>
                          {(u.isVerified || u.verified) && (
                            <BadgeCheck
                              className="w-3.5 h-3.5 text-[#0095f6] shrink-0"
                              strokeWidth={2}
                            />
                          )}
                        </div>
                        <p className="text-[13px] leading-4 text-[#7e7d87] truncate mt-0.5">
                          {u.name || 'Creator'}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleFollowUser(u._id)}
                        className={`h-8 px-4 rounded-[10px] text-[13px] font-medium transition-colors duration-150 shrink-0 cursor-pointer focus-ring ${
                          isFollowing
                            ? 'bg-[#202024] border border-[#f2f1ef]/[0.1] text-[#a1a0a8] hover:text-[#f2f1ef]'
                            : 'bg-transparent border border-[#f2f1ef]/[0.2] hover:bg-[#f2f1ef]/[0.07] text-[#f2f1ef]'
                        }`}
                      >
                        {isFollowing ? 'Following' : 'Follow'}
                      </button>
                    </div>

                    {u.bio && u.bio.trim() && (
                      <p className="text-[13.5px] leading-[1.38] text-[#f2f1ef]/90 mt-2 whitespace-pre-line">
                        {u.bio}
                      </p>
                    )}

                    {followerLabel && (
                      <p className="text-[13px] text-[#7e7d87] mt-2 tabular-nums">
                        {followerLabel} {u.followerCount === 1 ? 'follower' : 'followers'}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#17171a] border border-[#f2f1ef]/[0.08] rounded-2xl p-12 text-center my-8">
            <UserPlus className="w-6 h-6 text-[#7e7d87] mx-auto mb-3" strokeWidth={1.5} />
            <h2 className="text-[15px] font-medium text-[#f2f1ef] mb-1">
              {searchQuery.trim() ? 'No matching creators' : 'No suggestions'}
            </h2>
            <p className="text-[13px] text-[#a1a0a8]">
              {searchQuery.trim()
                ? 'Try a different username or name'
                : 'You are already following everyone suggested'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
