'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Heart,
  UserPlus,
  ImageIcon,
  Film,
  BookImage,
  Phone,
  Video,
  Bell,
  Trash2,
  MessageSquare,
} from 'lucide-react';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { useAuth } from '../../../context/AuthContext';
import { useSocket } from '../../../context/SocketContext';

const timeAgo = (date) => {
  const now = new Date();
  const diff = Math.floor((now - new Date(date)) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d`;
  return `${Math.floor(diff / 604800)}w`;
};

const NotifIcon = ({ type }) => {
  const cls = 'w-3 h-3 text-[#a1a1a6]';
  switch (type) {
    case 'like':
      return <Heart className={cls} strokeWidth={1.5} />;
    case 'follow':
      return <UserPlus className={cls} strokeWidth={1.5} />;
    case 'comment':
      return <MessageSquare className={cls} strokeWidth={1.5} />;
    case 'post':
      return <ImageIcon className={cls} strokeWidth={1.5} />;
    case 'reel':
      return <Film className={cls} strokeWidth={1.5} />;
    case 'story':
      return <BookImage className={cls} strokeWidth={1.5} />;
    case 'audio_call':
      return <Phone className={cls} strokeWidth={1.5} />;
    case 'video_call':
      return <Video className={cls} strokeWidth={1.5} />;
    default:
      return <Bell className={cls} strokeWidth={1.5} />;
  }
};

const notifText = (type) => {
  switch (type) {
    case 'follow':
      return 'started following you';
    case 'like':
      return 'liked your post';
    case 'comment':
      return 'commented on your post';
    case 'post':
      return 'shared a new post';
    case 'reel':
      return 'shared a new reel';
    case 'story':
      return 'added a new story';
    case 'audio_call':
      return 'called you (audio)';
    case 'video_call':
      return 'called you (video)';
    default:
      return 'interacted with you';
  }
};

export default function NotificationsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { socket } = useSocket();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [followingMap, setFollowingMap] = useState({});

  const fetchNotifications = useCallback(async () => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/notifications?limit=50', { headers, credentials: 'include' });
      const data = await res.json();
      if (res.ok && data.success) {
        setNotifications(data.data?.notifications || []);
        setUnreadCount(data.data?.unreadCount || 0);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const currentUserId = user?._id || user?.id;

  useEffect(() => {
    if (currentUserId) fetchNotifications();
  }, [currentUserId, fetchNotifications]);

  useEffect(() => {
    if (!socket) return;
    const handler = (notif) => {
      setNotifications((prev) => [notif, ...prev]);
      setUnreadCount((prev) => prev + 1);
      toast.info(`${notif.sender?.username || 'Someone'} ${notifText(notif.type)}`, {
        autoClose: 3000,
        onClick: () => router.push('/app/notifications'),
      });
    };
    socket.on('newNotification', handler);
    return () => socket.off('newNotification', handler);
  }, [socket, router]);

  const handleMarkAllRead = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    await fetch('/api/notifications/read-all', {
      method: 'PATCH',
      headers,
      credentials: 'include',
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const handleClearAll = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    await fetch('/api/notifications', { method: 'DELETE', headers, credentials: 'include' });
    setNotifications([]);
    setUnreadCount(0);
    toast.success('Notifications cleared');
  };

  const handleMarkRead = async (id) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    await fetch(`/api/notifications/${id}/read`, {
      method: 'PATCH',
      headers,
      credentials: 'include',
    });
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const handleFollowBack = async (senderId) => {
    const isFollowing = followingMap[senderId];
    const method = isFollowing ? 'DELETE' : 'POST';
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`/api/follow/${senderId}`, {
      method,
      headers,
      credentials: 'include',
    });
    if (res.ok) {
      setFollowingMap((prev) => ({ ...prev, [senderId]: !isFollowing }));
    }
  };

  const handleNotifClick = (notif) => {
    if (!notif.read) handleMarkRead(notif._id);
    const sender = notif.sender;
    if (notif.type === 'follow' && sender?.username) {
      if (user?.username && sender.username.toLowerCase() === user.username.toLowerCase()) {
        router.push('/app/profile');
      } else {
        router.push(`/app/profile/${encodeURIComponent(sender.username)}`);
      }
    } else if (notif.refPost || notif.refStory) {
      router.push('/app');
    }
  };

  const now = new Date();
  const today = notifications.filter((n) => now - new Date(n.createdAt) < 86400000);
  const thisWeek = notifications.filter((n) => {
    const diff = now - new Date(n.createdAt);
    return diff >= 86400000 && diff < 604800000;
  });
  const earlier = notifications.filter((n) => now - new Date(n.createdAt) >= 604800000);

  const renderGroup = (label, items) => {
    if (!items.length) return null;
    return (
      <section key={label} className="space-y-2">
        <h2 className="text-[12px] text-[#85858b] px-1">{label}</h2>
        <div className="bg-[#19191b] border border-[#ededed]/[0.08] rounded-2xl divide-y divide-[#ededed]/[0.06] overflow-hidden">
          {items.map((notif) => {
            const sender = notif.sender;
            const isFollowType = notif.type === 'follow';
            const isFollowing = followingMap[sender?._id];

            return (
              <div
                key={notif._id}
                onClick={() => handleNotifClick(notif)}
                className={`flex items-center gap-3 p-4 cursor-pointer transition-colors duration-150 ${
                  !notif.read ? 'bg-[#232325]/60 hover:bg-[#232325]' : 'hover:bg-[#232325]/40'
                }`}
              >
                <div className="w-2 flex justify-center shrink-0">
                  {!notif.read && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ff2e83]" aria-label="Unread" />
                  )}
                </div>

                <div className="relative shrink-0">
                  <img
                    src={
                      sender?.avatarUrl ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${sender?.username}`
                    }
                    alt={sender?.username || 'User'}
                    className="w-10 h-10 rounded-full object-cover border border-[#ededed]/[0.08] bg-[#141415]"
                  />
                  <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-[#19191b] rounded-full flex items-center justify-center border border-[#ededed]/[0.12]">
                    <NotifIcon type={notif.type} />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-[14px] leading-5 text-[#a1a1a6]">
                    <span className="font-medium text-[#ededed]">{sender?.username}</span>{' '}
                    {notifText(notif.type)}
                  </p>
                  <span className="font-mono text-[12px] text-[#85858b] tabular-nums">
                    {timeAgo(notif.createdAt)}
                  </span>
                </div>

                {isFollowType ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFollowBack(sender?._id);
                    }}
                    className={`h-8 px-3 rounded-lg text-[12px] font-medium transition-colors duration-150 shrink-0 cursor-pointer focus-ring ${
                      isFollowing
                        ? 'bg-[#232325] border border-[#ededed]/[0.08] text-[#ededed]'
                        : 'bg-[#ededed] hover:bg-white text-[#0f0f10]'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow back'}
                  </button>
                ) : notif.imageUrl || notif.refPost?.imageUrl || notif.refStory?.mediaUrl ? (
                  <img
                    src={notif.imageUrl || notif.refPost?.imageUrl || notif.refStory?.mediaUrl}
                    alt=""
                    className="w-10 h-10 rounded-lg object-cover shrink-0 border border-[#ededed]/[0.08]"
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div className="flex flex-col min-h-full w-full max-w-2xl mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8">
      {/* Header */}
      <div className="flex justify-between items-start gap-4 mb-6">
        <div>
          <h1 className="text-[28px] leading-8 tracking-[-0.02em] font-medium text-[#ededed]">
            Notifications
          </h1>
          {unreadCount > 0 && (
            <p className="font-mono text-[12px] text-[#85858b] mt-1 tabular-nums">
              {unreadCount} unread
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="h-8 px-3 rounded-lg bg-[#232325] hover:bg-[#2a2a2d] border border-[#ededed]/[0.08] text-[12px] font-medium text-[#ededed] transition-colors duration-150 cursor-pointer focus-ring"
            >
              Mark all read
            </button>
          )}
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="w-8 h-8 hover:bg-[#232325] rounded-lg flex items-center justify-center transition-colors duration-150 text-[#85858b] hover:text-[#e5484d] cursor-pointer focus-ring"
              title="Clear all"
              aria-label="Clear all notifications"
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
          <LoadingSpinner size="md" text="Loading notifications" />
        </div>
      ) : notifications.length === 0 ? (
        <div className="bg-[#19191b] border border-[#ededed]/[0.08] rounded-2xl p-12 text-center my-8">
          <Bell className="w-6 h-6 text-[#85858b] mb-3 mx-auto" strokeWidth={1.5} />
          <h2 className="text-[15px] font-medium text-[#ededed] mb-1">No notifications yet</h2>
          <p className="text-[13px] text-[#a1a1a6] max-w-xs mx-auto">
            Follows, likes, comments, and calls will show up here
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {renderGroup('Today', today)}
          {renderGroup('This week', thisWeek)}
          {renderGroup('Earlier', earlier)}
        </div>
      )}
    </div>
  );
}
