'use client';

import React, { useState, useEffect } from 'react';
import { Search, Film, X, ArrowLeft, Compass, Heart, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import PostCard from '../../../components/feed/PostCard';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

const CATEGORIES = ['All', 'Trending', 'Reels', 'Design', 'Motion', 'Photography'];

const MOCK_EXPLORE_POSTS = [
  {
    id: 'mock1',
    type: 'image',
    size: 'small',
    image:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop',
    likes: 128,
    comments: 14,
    user: {
      username: 'creative_soul',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=c1',
    },
    caption: 'Gradient study in dark studio light',
    timeAgo: '2h ago',
  },
  {
    id: 'mock2',
    type: 'reel',
    size: 'large',
    image:
      'https://res.cloudinary.com/mmquu2ps/video/upload/v1785047869/posts/nixnmu8iap3w0vqhajeb.mp4',
    likes: 246,
    comments: 28,
    user: {
      username: 'tech_guru',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=c2',
    },
    caption: 'Quick walkthrough of the latest app update',
    timeAgo: '4h ago',
  },
  {
    id: 'mock3',
    type: 'image',
    size: 'small',
    image:
      'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?q=80&w=800&auto=format&fit=crop',
    likes: 312,
    comments: 19,
    user: {
      username: 'design_daily',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=c3',
    },
    caption: 'Abstract geometry render series',
    timeAgo: '5h ago',
  },
];

export default function ExplorePage() {
  const [selectedPost, setSelectedPost] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const fetchExplorePosts = async () => {
    setLoading(true);
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/posts', { headers, credentials: 'include' });
      const data = await res.json();

      if (res.ok && data.success && data.data.posts?.length > 0) {
        const mapped = data.data.posts.map((p) => ({
          id: p._id,
          type: p.type === 'reel' ? 'reel' : 'image',
          size: p.type === 'reel' ? 'large' : 'small',
          image: p.imageUrl,
          likes: p.likeCount || 0,
          comments: 0,
          user: {
            username: p.author?.username || 'unknown',
            avatar:
              p.author?.avatarUrl ||
              'https://api.dicebear.com/7.x/avataaars/svg?seed=placeholder',
            hasStory: false,
          },
          caption: p.caption || '',
          timeAgo: new Date(p.createdAt).toLocaleDateString(),
        }));
        setPosts(mapped);
      } else {
        setPosts(MOCK_EXPLORE_POSTS);
      }
    } catch (err) {
      console.error('Error loading explore posts:', err);
      setPosts(MOCK_EXPLORE_POSTS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExplorePosts();
  }, []);

  const handleSearchSubmit = async (e) => {
    if (e.key === 'Enter') {
      if (!searchQuery.trim()) {
        fetchExplorePosts();
        return;
      }
      setLoading(true);
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
        const headers = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const res = await fetch(`/api/users/search?q=${searchQuery}`, {
          headers,
          credentials: 'include',
        });
        const data = await res.json();
        if (res.ok && data.success && data.data.users?.length > 0) {
          const mappedUsers = data.data.users.map((u) => ({
            id: u._id,
            type: 'image',
            size: 'small',
            image:
              u.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=placeholder',
            likes: 0,
            comments: 0,
            user: {
              username: u.username,
              avatar:
                u.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=placeholder',
              hasStory: false,
            },
            caption: u.bio || 'Creator profile',
            timeAgo: 'Joined recently',
          }));
          setPosts(mappedUsers);
        } else {
          setPosts([]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="flex flex-col min-h-full w-full max-w-5xl mx-auto px-4 sm:px-6 md:px-8 py-6">
      {/* Sticky Header */}
      <div className="mb-6 sticky top-0 z-20 bg-[#141415]/95 backdrop-blur-md pb-4 border-b border-[#ededed]/[0.08] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-[28px] leading-8 tracking-[-0.02em] font-medium text-[#ededed]">
            Explore
          </h1>
          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-[#85858b] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.5}
            />
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchSubmit}
              aria-label="Search creators"
              className="w-full h-9 bg-[#232325] text-[#ededed] rounded-lg pl-9 pr-3 focus:outline-none focus:border-[#ededed]/[0.24] border border-[#ededed]/[0.08] transition-colors duration-150 text-[13px] placeholder:text-[#85858b]"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto hide-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`h-8 px-3 rounded-lg text-[13px] font-medium transition-colors duration-150 shrink-0 cursor-pointer focus-ring ${
                activeCategory === cat
                  ? 'bg-[#232325] text-[#ededed] border border-[#ededed]/[0.12]'
                  : 'text-[#85858b] hover:text-[#ededed] hover:bg-[#19191b] border border-transparent'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex flex-1 items-center justify-center py-24">
          <LoadingSpinner size="md" text="Loading explore" />
        </div>
      ) : posts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 auto-rows-[160px] sm:auto-rows-[200px] md:auto-rows-[240px]">
          {posts.map((post) => {
            const isLarge = post.size === 'large';

            return (
              <button
                key={post.id}
                type="button"
                onClick={() => setSelectedPost(post)}
                className={`relative group cursor-pointer overflow-hidden bg-[#19191b] rounded-xl border border-[#ededed]/[0.08] focus-ring ${
                  isLarge ? 'row-span-2 col-span-1' : ''
                }`}
              >
                {post.type === 'reel' ? (
                  <video
                    src={post.image}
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
                    src={post.image}
                    alt={post.caption || 'Explore post'}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                )}

                {post.type === 'reel' && (
                  <div className="absolute top-3 right-3 w-7 h-7 rounded-md bg-black/60 flex items-center justify-center text-[#ededed]">
                    <Film className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </div>
                )}

                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-5 transition-opacity duration-150">
                  <div className="flex items-center gap-1.5 text-[#ededed] font-mono text-[13px] tabular-nums">
                    <Heart className="w-4 h-4" strokeWidth={1.5} />
                    <span>{post.likes}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#ededed] font-mono text-[13px] tabular-nums">
                    <MessageSquare className="w-4 h-4" strokeWidth={1.5} />
                    <span>{post.comments}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="bg-[#19191b] border border-[#ededed]/[0.08] rounded-2xl p-12 text-center my-12">
          <div className="w-10 h-10 rounded-lg bg-[#232325] border border-[#ededed]/[0.08] mx-auto flex items-center justify-center text-[#85858b] mb-3">
            <Compass className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </div>
          <h2 className="text-[15px] font-medium text-[#ededed] mb-1">No media found</h2>
          <p className="text-[13px] text-[#a1a1a6]">Try another search term or switch categories</p>
        </div>
      )}

      {/* Post Modal */}
      <AnimatePresence>
        {selectedPost && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-sm">
            <div className="fixed top-0 inset-x-0 h-14 bg-[#0f0f10] border-b border-[#ededed]/[0.08] flex items-center px-4 justify-between z-50 md:hidden">
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="text-[#ededed] flex items-center gap-1.5 text-[13px] font-medium cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                <span>Back</span>
              </button>
              <span className="text-[14px] font-medium text-[#ededed]">Post</span>
              <div className="w-12" />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full h-full md:h-auto md:max-w-lg overflow-y-auto hide-scrollbar"
            >
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="hidden md:flex absolute top-3 right-3 z-50 w-9 h-9 bg-[#19191b] border border-[#ededed]/[0.1] hover:bg-[#232325] rounded-lg text-[#ededed] items-center justify-center transition-colors duration-150 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
              </button>
              <div className="min-h-full flex flex-col justify-center pt-16 md:pt-0">
                <PostCard post={selectedPost} />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
