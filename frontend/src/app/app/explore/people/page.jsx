'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../../../components/ui/LoadingSpinner';
import { useAuth } from '../../../../context/AuthContext';

export default function SuggestedPeoplePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [followingIds, setFollowingIds] = useState(new Set());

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

  useEffect(() => {
    if (user) {
      fetchSuggestions();
    }
  }, [user]);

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
    <div className="min-h-full bg-[#141415] text-[#ededed] flex justify-center">
      <div className="w-full max-w-2xl px-4 sm:px-6 md:px-8 py-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => router.back()}
            className="w-9 h-9 hover:bg-[#232325] rounded-lg flex items-center justify-center transition-colors duration-150 text-[#a1a1a6] hover:text-[#ededed] cursor-pointer focus-ring"
            aria-label="Back"
          >
            <ArrowLeft className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </button>
          <div>
            <h1 className="text-[28px] leading-8 tracking-[-0.02em] font-medium text-[#ededed]">
              Suggested creators
            </h1>
            <p className="text-[13px] text-[#a1a1a6] mt-0.5">
              People you may want to follow
            </p>
          </div>
        </div>

        {/* List */}
        {loading ? (
          <div className="flex justify-center py-20">
            <LoadingSpinner size="md" text="Loading creators" />
          </div>
        ) : suggestions.length > 0 ? (
          <div className="bg-[#19191b] border border-[#ededed]/[0.08] rounded-2xl p-2 divide-y divide-[#ededed]/[0.06]">
            {suggestions.map((u) => {
              const isFollowing = followingIds.has(u._id);
              return (
                <div
                  key={u._id}
                  className="flex items-center justify-between p-3 gap-3 hover:bg-[#232325]/50 transition-colors duration-150"
                >
                  <button
                    type="button"
                    onClick={() => router.push('/app/profile')}
                    className="flex items-center gap-3 cursor-pointer flex-1 min-w-0 text-left focus-ring rounded"
                  >
                    <img
                      src={
                        u.avatarUrl ||
                        `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.username}`
                      }
                      alt={u.username}
                      className="w-10 h-10 rounded-full object-cover bg-[#141415] border border-[#ededed]/[0.08] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium text-[#ededed] truncate">
                        {u.username}
                      </p>
                      <p className="text-[12px] text-[#85858b] truncate">
                        {u.name || 'Creator'}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleFollowUser(u._id)}
                    className={`h-8 px-3 rounded-lg text-[13px] font-medium transition-colors duration-150 shrink-0 cursor-pointer focus-ring ${
                      isFollowing
                        ? 'bg-[#232325] border border-[#ededed]/[0.08] text-[#ededed] hover:bg-[#2a2a2d]'
                        : 'bg-[#ededed] hover:bg-white text-[#0f0f10]'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#19191b] border border-[#ededed]/[0.08] rounded-2xl p-12 text-center my-8">
            <UserPlus className="w-6 h-6 text-[#85858b] mx-auto mb-3" strokeWidth={1.5} />
            <h2 className="text-[15px] font-medium text-[#ededed] mb-1">No suggestions</h2>
            <p className="text-[13px] text-[#a1a1a6]">You are already following everyone suggested</p>
          </div>
        )}
      </div>
    </div>
  );
}
