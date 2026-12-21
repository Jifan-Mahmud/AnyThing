'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Play, Compass } from 'lucide-react';
import { toast } from 'react-toastify';
import StoriesBar from '../../components/feed/StoriesBar';
import PostCard from '../../components/feed/PostCard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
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

  const fetchSuggestions = async () => {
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
  };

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
        fetchFeedAndReels();
      }
    } catch (err) {
      console.error('Error following user:', err);
      toast.error('Failed to follow creator');
    }
  };

  const fetchFeedAndReels = async () => {
    setLoading(true);
    try {
      const headers = getAuthHeaders ? getAuthHeaders() : {};

      let feedPosts = [];
      const feedRes = await fetch('/api/posts/feed', { headers, credentials: 'include' });
      const feedData = await feedRes.json();

      if (feedRes.ok && feedData.success && feedData.data.posts?.length > 0) {
        feedPosts = feedData.data.posts;
      } else {
        const publicRes = await fetch('/api/posts', { headers, credentials: 'include' });
        const publicData = await publicRes.json();
        if (publicRes.ok && publicData.success) {
          feedPosts = publicData.data.posts || [];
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

      const reelsRes = await fetch('/api/posts?type=reel', { headers, credentials: 'include' });
      const reelsData = await reelsRes.json();
      if (reelsRes.ok && reelsData.success && reelsData.data.posts?.length > 0) {
        setReels(reelsData.data.posts);
      }

      const storiesRes = await fetch('/api/stories', { headers, credentials: 'include' });
      const storiesData = await storiesRes.json();
      if (storiesRes.ok && storiesData.success && storiesData.data?.stories) {
        const fetchedStories = storiesData.data.stories;
        const currentUserId = user?._id || user?.id;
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
      console.error('Error fetching feed content:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedAndReels();
    fetchSuggestions();
  }, [user]);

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
      <div className="flex h-full w-full items-center justify-center p-12">
        <LoadingSpinner size="md" text="Loading feed" />
      </div>
    );
  }

  const ReelsStrip = () => (
    <section className="bg-[#19191b] border border-[#ededed]/[0.08] rounded-2xl p-4 my-6 max-w-xl md:max-w-2xl mx-auto w-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[14px] font-medium text-[#ededed]">Reels</h2>
        <Link
          href="/app/reels"
          className="text-[13px] text-[#a1a1a6] hover:text-[#ededed] transition-colors duration-150"
        >
          View all
        </Link>
      </div>

      <div className="flex gap-3 overflow-x-auto hide-scrollbar">
        {reels.map((reel) => (
          <button
            key={reel._id}
            type="button"
            onClick={() => router.push('/app/reels')}
            className="relative w-32 sm:w-36 aspect-[9/16] rounded-xl overflow-hidden bg-[#0f0f10] shrink-0 cursor-pointer border border-[#ededed]/[0.08] text-left focus-ring"
          >
            <video
              src={reel.imageUrl}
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
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-2.5 left-2.5 right-2.5 pointer-events-none space-y-1">
              <Play className="w-3.5 h-3.5 text-[#ededed] fill-[#ededed]" strokeWidth={1.5} />
              <p className="text-[12px] font-medium text-[#ededed] truncate">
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
      {/* Main Feed Column */}
      <div className="flex-1 max-w-3xl px-4 sm:px-6 md:px-8 py-6 overflow-x-hidden">
        <StoriesBar
          stories={stories}
          currentUser={user}
          hasMyStory={hasMyStory}
          myStory={myStory}
          onStoryUploaded={() => fetchFeedAndReels()}
        />

        <div className="space-y-6">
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
              <div className="bg-[#19191b] border border-[#ededed]/[0.08] rounded-2xl p-12 text-center max-w-xl md:max-w-2xl mx-auto">
                <div className="w-10 h-10 rounded-lg bg-[#232325] border border-[#ededed]/[0.08] mx-auto flex items-center justify-center text-[#85858b] mb-4">
                  <Compass className="w-[18px] h-[18px]" strokeWidth={1.5} />
                </div>
                <h2 className="text-[16px] font-medium text-[#ededed] mb-1">No posts yet</h2>
                <p className="text-[13px] text-[#a1a1a6] max-w-sm mx-auto mb-6">
                  Follow creators or publish your first photo using the Create button
                </p>
                <button
                  type="button"
                  onClick={() => router.push('/app/explore')}
                  className="h-9 px-4 rounded-lg bg-[#ededed] hover:bg-white text-[#0f0f10] text-[13px] font-medium transition-colors duration-150 cursor-pointer focus-ring"
                >
                  Explore posts
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Right Sidebar Suggestions (Desktop) */}
      <aside className="hidden xl:block w-80 py-6 px-6 border-l border-[#ededed]/[0.08] shrink-0 select-none bg-[#141415]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[12px] text-[#85858b]">Suggested creators</h2>
          <Link
            href="/app/explore/people"
            className="text-[12px] text-[#a1a1a6] hover:text-[#ededed] transition-colors duration-150"
          >
            See all
          </Link>
        </div>

        <div className="space-y-1">
          {suggestions && suggestions.length > 0 ? (
            suggestions.map((u) => (
              <div
                key={u._id}
                className="flex items-center justify-between p-2 -mx-2 rounded-lg hover:bg-[#19191b] transition-colors duration-150 gap-3"
              >
                <button
                  type="button"
                  onClick={() => router.push('/app/profile')}
                  className="flex items-center gap-2.5 cursor-pointer min-w-0 text-left flex-1 focus-ring rounded"
                >
                  <img
                    src={
                      u.avatarUrl ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.username}`
                    }
                    alt={u.username}
                    className="w-9 h-9 rounded-full object-cover bg-[#19191b] border border-[#ededed]/[0.08] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[#ededed] truncate">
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
                  className="h-8 px-3 rounded-lg bg-[#232325] hover:bg-[#ededed] text-[#ededed] hover:text-[#0f0f10] border border-[#ededed]/[0.08] text-[12px] font-medium transition-colors duration-150 shrink-0 cursor-pointer focus-ring"
                >
                  Follow
                </button>
              </div>
            ))
          ) : (
            <p className="text-[13px] text-[#85858b] py-4">No new suggestions</p>
          )}
        </div>

        <div className="mt-8 pt-6 border-t border-[#ededed]/[0.08] text-[12px] text-[#85858b] space-y-2">
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {['About', 'Help', 'Privacy', 'Terms'].map((link) => (
              <span key={link} className="hover:text-[#a1a1a6] cursor-pointer transition-colors duration-150">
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
