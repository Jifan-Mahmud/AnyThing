'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Play, Compass, Search, BadgeCheck } from 'lucide-react';
import { toast } from 'react-toastify';
import StoriesBar from '../../components/feed/StoriesBar';
import PostCard from '../../components/feed/PostCard';
import { FeedSkeleton } from '../../components/ui/Skeletons';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

const MOCK_REELS = [
  {
    _id: 'mock1',
    imageUrl: 'https://res.cloudinary.com/mmquu2ps/video/upload/v1785047869/posts/nixnmu8iap3w0vqhajeb.mp4',
    author: { username: 'jason_creativ' },
  },
  {
    _id: 'mock2',
    imageUrl: 'https://res.cloudinary.com/mmquu2ps/video/upload/v1783952896/posts/pttivngorgifmzfkdj27.mp4',
    author: { username: 'sarah_codes' },
  },
];

export default function FeedPage() {
  const { user, getAuthHeaders } = useAuth();
  const router = useRouter();
  const { socket } = useSocket();
  const [posts, setPosts] = useState([]);
  const [reels, setReels] = useState(MOCK_REELS);
  const [stories, setStories] = useState([]);
  const [myStory, setMyStory] = useState(null);
  const [hasMyStory, setHasMyStory] = useState(false);
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState([]);
  const [sidebarSearch, setSidebarSearch] = useState('');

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

  const filteredSuggestions = sidebarSearch.trim()
    ? suggestions.filter(
        (u) =>
          u.username?.toLowerCase().includes(sidebarSearch.toLowerCase()) ||
          u.name?.toLowerCase().includes(sidebarSearch.toLowerCase())
      )
    : suggestions;

  const currentUserId = user?._id || user?.id;

  const fetchSuggestions = useCallback(async () => {
    try {
      const res = await fetch('/api/users/suggested', {
        headers: getAuthHeaders ? getAuthHeaders() : {},
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuggestions(data.data || []);
      }
    } catch (err) {
      console.error('Error loading suggestions:', err);
    }
  }, [getAuthHeaders]);

  const fetchFeedPosts = useCallback(async () => {
    setLoading(true);
    try {
      const headers = getAuthHeaders ? getAuthHeaders() : {};
      let feedPosts = [];

      const feedRes = await fetch('/api/posts/feed', { headers, credentials: 'include' });
      if (feedRes.ok) {
        const feedData = await feedRes.json();
        if (feedData.success) {
          feedPosts = feedData.data?.posts || [];
        }
      } else {
        // Fallback only if authenticated feed endpoint errors
        const publicRes = await fetch('/api/posts', { headers, credentials: 'include' });
        const publicData = await publicRes.json();
        if (publicRes.ok && publicData.success) {
          feedPosts = publicData.data?.posts || [];
        }
      }

      const mappedPosts = feedPosts.map((p) => ({
        id: p._id,
        user: {
          id: p.author?._id,
          username: p.author?.username || 'unknown',
          avatar:
            p.author?.avatarUrl ||
            'https://api.dicebear.com/7.x/avataaars/svg?seed=placeholder',
          hasStory: false,
        },
        image: p.imageUrl,
        likes: p.likeCount || 0,
        comments: 0,
        caption: p.caption || '',
        timeAgo: new Date(p.createdAt).toLocaleDateString(),
        type: p.type || 'image',
        isFollowing: p.isFollowing || false,
      }));
      setPosts(mappedPosts);
    } catch (err) {
      console.error('Error fetching feed posts:', err);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  const fetchReelsStrip = useCallback(async () => {
    try {
      const headers = getAuthHeaders ? getAuthHeaders() : {};
      const reelsRes = await fetch('/api/posts?type=reel', { headers, credentials: 'include' });
      const reelsData = await reelsRes.json();
      if (reelsRes.ok && reelsData.success && reelsData.data?.posts?.length > 0) {
        setReels(reelsData.data.posts);
      }
    } catch (err) {
      console.error('Error fetching reels strip:', err);
    }
  }, [getAuthHeaders]);

  const fetchStories = useCallback(async () => {
    try {
      const headers = getAuthHeaders ? getAuthHeaders() : {};
      const storiesRes = await fetch('/api/stories', { headers, credentials: 'include' });
      const storiesData = await storiesRes.json();
      if (storiesRes.ok && storiesData.success && storiesData.data?.stories) {
        const fetchedStories = storiesData.data.stories;
        const myActive = fetchedStories.find((s) => s.author?._id === currentUserId);
        const others = fetchedStories.filter((s) => s.author?._id !== currentUserId);

        if (myActive) {
          setHasMyStory(true);
          setMyStory({
            id: myActive._id,
            username: myActive.author?.username || 'You',
            avatar: myActive.author?.avatarUrl,
            mediaUrl: myActive.mediaUrl,
            mediaType: myActive.mediaType,
          });
        } else {
          setHasMyStory(false);
          setMyStory(null);
        }

        const mappedOthers = others.map((s) => ({
          id: s._id,
          username: s.author?.username || 'user',
          avatar:
            s.author?.avatarUrl ||
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${s.author?.username}`,
          mediaUrl: s.mediaUrl,
          mediaType: s.mediaType,
          viewed: false,
        }));
        setStories(mappedOthers);
      }
    } catch (err) {
      console.error('Error fetching stories:', err);
    }
  }, [getAuthHeaders, currentUserId]);

  const handleFollowUser = async (userId) => {
    try {
      const res = await fetch(`/api/follow/${userId}`, {
        method: 'POST',
        headers: getAuthHeaders ? getAuthHeaders() : {},
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message || 'Following');
        setSuggestions((prev) => prev.filter((u) => u._id !== userId));
        setPosts((prev) =>
          prev.map((post) =>
            post.user?.id === userId ? { ...post, isFollowing: true } : post
          )
        );
      }
    } catch (err) {
      console.error('Error following user:', err);
      toast.error('Failed to follow creator');
    }
  };

  useEffect(() => {
    // Fire independent sections in parallel; feed unlocks UI immediately
    Promise.allSettled([
      fetchFeedPosts(),
      fetchReelsStrip(),
      fetchStories(),
      fetchSuggestions(),
    ]);
  }, [currentUserId, fetchFeedPosts, fetchReelsStrip, fetchStories, fetchSuggestions]);

  useEffect(() => {
    if (socket) {
      const handleNewPost = (newPost) => {
        setPosts((prev) => [
          {
            id: newPost._id,
            user: {
              id: newPost.author?._id,
              username: newPost.author?.username || 'unknown',
              avatar:
                newPost.author?.avatarUrl ||
                'https://api.dicebear.com/7.x/avataaars/svg?seed=placeholder',
              hasStory: false,
            },
            image: newPost.imageUrl,
            likes: 0,
            comments: 0,
            caption: newPost.caption || '',
            timeAgo: 'Just now',
            type: newPost.type || 'image',
            isFollowing: true,
          },
          ...prev,
        ]);
      };

      socket.on('post:created', handleNewPost);
      return () => socket.off('post:created', handleNewPost);
    }
  }, [socket]);

  if (loading && posts.length === 0) {
    return (
      <div className="flex h-full w-full justify-center">
        <FeedSkeleton />
      </div>
    );
  }

  const ReelsStrip = () => (
    <section className="bg-[#17171a] border border-[#f2f1ef]/[0.08] rounded-2xl p-4 my-3 max-w-[560px] mx-auto w-full">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[14px] font-medium text-[#f2f1ef]">Reels</h2>
        <Link
          href="/app/reels"
          className="text-[13px] text-[#a1a0a8] hover:text-[#f2f1ef] transition-colors duration-150"
        >
          View all
        </Link>
      </div>

      <div className="flex gap-2.5 overflow-x-auto hide-scrollbar">
        {reels.map((reel) => (
          <button
            key={reel._id}
            type="button"
            onClick={() => router.push('/app/reels')}
            className="relative w-28 sm:w-32 aspect-[9/15] rounded-xl overflow-hidden bg-[#0c0c0e] shrink-0 cursor-pointer border border-[#f2f1ef]/[0.08] text-left focus-ring"
          >
            <video
              src={reel.imageUrl}
              className="w-full h-full object-cover"
              preload="metadata"
              muted
              loop
              playsInline
              onMouseOver={(e) => e.target.play().catch(() => {})}
              onMouseOut={(e) => {
                e.target.pause();
                e.target.currentTime = 0;
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-2 left-2 right-2 pointer-events-none space-y-1">
              <Play className="w-3 h-3 text-[#f2f1ef] fill-[#f2f1ef]" strokeWidth={1.5} />
              <p className="text-[11px] font-medium text-[#f2f1ef] truncate">
                @{reel.author?.username || 'creator'}
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );

  return (
    <div className="flex h-full w-full justify-center">
      {/* Main Threads-style Compact Feed Column */}
      <div className="flex-1 max-w-[620px] px-3 sm:px-6 py-5 overflow-x-hidden">
        <StoriesBar
          stories={stories}
          currentUser={user}
          hasMyStory={hasMyStory}
          myStory={myStory}
          onStoryUploaded={() => fetchStories()}
        />

        <div className="space-y-3">
          {posts.length > 0 ? (
            <>
              <PostCard post={posts[0]} />
              <ReelsStrip />
              {posts.slice(1).map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </>
          ) : (
            <>
              <ReelsStrip />
              <div className="bg-[#17171a] border border-[#f2f1ef]/[0.08] rounded-2xl p-10 text-center max-w-[560px] mx-auto">
                <div className="w-10 h-10 rounded-lg bg-[#202024] border border-[#f2f1ef]/[0.08] mx-auto flex items-center justify-center text-[#7e7d87] mb-4">
                  <Compass className="w-[18px] h-[18px]" strokeWidth={1.5} />
                </div>
                <h2 className="text-[16px] font-medium text-[#f2f1ef] mb-1">No posts yet</h2>
                <p className="text-[13px] text-[#a1a0a8] max-w-sm mx-auto mb-5">
                  Follow creators or publish your first photo using the Create button
                </p>
                <button
                  type="button"
                  onClick={() => router.push('/app/explore')}
                  className="h-9 px-4 rounded-lg bg-[#f2f1ef] hover:bg-white text-[#0c0c0e] text-[13px] font-medium transition-colors duration-150 cursor-pointer focus-ring"
                >
                  Explore posts
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Right Sidebar: Threads-style Follow Suggestions */}
      <aside className="hidden lg:block w-[340px] py-5 px-6 border-l border-[#f2f1ef]/[0.07] shrink-0 bg-[#111113] sticky top-0 h-screen overflow-y-auto">
        {/* Pill Search Input */}
        <div className="relative mb-6">
          <Search
            className="w-4 h-4 text-[#7e7d87] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && sidebarSearch.trim()) {
                router.push('/app/explore');
              }
            }}
            placeholder="Search"
            aria-label="Search suggested creators"
            className="w-full h-11 rounded-full bg-[#1a1a1d] border border-[#f2f1ef]/[0.08] pl-11 pr-4 text-[14px] text-[#f2f1ef] placeholder:text-[#7e7d87] focus:outline-none focus:border-[#f2f1ef]/[0.2] transition-colors duration-150"
          />
        </div>

        {/* Section Heading */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-[18px] leading-6 font-semibold tracking-[-0.015em] text-[#f2f1ef]">
            Follow suggestions
          </h2>
          <Link
            href="/app/explore/people"
            className="text-[12px] text-[#7e7d87] hover:text-[#f2f1ef] transition-colors duration-150"
          >
            See all
          </Link>
        </div>

        {/* Creator Rows with Inset Dividers */}
        <div className="space-y-4">
          {filteredSuggestions && filteredSuggestions.length > 0 ? (
            filteredSuggestions.map((u, idx) => {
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
                      className="w-9 h-9 rounded-full object-cover bg-[#17171a] border border-[#f2f1ef]/[0.08]"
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
                        className="h-8 px-4 rounded-[10px] bg-transparent border border-[#f2f1ef]/[0.2] hover:bg-[#f2f1ef]/[0.07] text-[#f2f1ef] text-[13px] font-medium transition-colors duration-150 shrink-0 cursor-pointer focus-ring"
                      >
                        Follow
                      </button>
                    </div>

                    {u.bio && u.bio.trim() && (
                      <p className="text-[13.5px] leading-[1.38] text-[#f2f1ef]/90 mt-2 line-clamp-3">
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
            })
          ) : (
            <p className="text-[13px] text-[#7e7d87] py-4">
              {sidebarSearch.trim() ? 'No matching creators' : 'No new suggestions'}
            </p>
          )}
        </div>

        <div className="mt-8 pt-5 border-t border-[#f2f1ef]/[0.07] text-[12px] text-[#7e7d87] space-y-2">
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {['About', 'Help', 'Privacy', 'Terms'].map((link) => (
              <span key={link} className="hover:text-[#a1a0a8] cursor-pointer transition-colors duration-150">
                {link}
              </span>
            ))}
          </div>
          <p>© 2026 AnyThing</p>
        </div>
      </aside>
    </div>
  );
}
