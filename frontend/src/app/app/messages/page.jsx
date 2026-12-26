'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MessageSquare } from 'lucide-react';
import ChatList from '../../../components/messages/ChatList';
import ActiveChat from '../../../components/messages/ActiveChat';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { apiClient } from '../../../utils/apiClient';
import { useSocket } from '../../../context/SocketContext';
import { useAuth } from '../../../context/AuthContext';

export default function MessagesPage() {
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [activeConversation, setActiveConversation] = useState(null);
  const [following, setFollowing] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const [error, setError] = useState(null);
  const { socket } = useSocket();
  const { user } = useAuth();

  useEffect(() => {
    let isMounted = true;
    const fetchFollowing = async () => {
      try {
        const response = await apiClient.get('/users/me/following');
        if (isMounted) {
          setFollowing(response.data.data?.users || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    const currentUserId = user?._id || user?.id;
    if (currentUserId) {
      fetchFollowing();
    }
    return () => {
      isMounted = false;
    };
  }, [user?._id, user?.id]);

  useEffect(() => {
    if (!activeConversationId) {
      setActiveConversation(null);
      setMessages([]);
      return;
    }

    let isMounted = true;
    setLoadingChat(true);

    const loadChatData = async () => {
      try {
        const [convRes, msgRes] = await Promise.all([
          apiClient.get(`/conversations/${activeConversationId}`),
          apiClient.get(`/messages/${activeConversationId}`),
        ]);

        if (isMounted) {
          setActiveConversation(convRes.data.data);
          setMessages(msgRes.data.data || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message);
        }
      } finally {
        if (isMounted) {
          setLoadingChat(false);
        }
      }
    };

    loadChatData();

    return () => {
      isMounted = false;
    };
  }, [activeConversationId]);

  useEffect(() => {
    if (socket) {
      const handleNewMsg = (message) => {
        if (message.conversationId === activeConversationId) {
          setMessages((prevMessages) => [...prevMessages, message]);
        }
      };
      socket.on('newMessage', handleNewMsg);
      return () => socket.off('newMessage', handleNewMsg);
    }
  }, [socket, activeConversationId]);

  const handleSelectUser = useCallback(async (selectedUser) => {
    try {
      setLoadingChat(true);
      const response = await apiClient.post('/conversations', {
        participants: [user._id, selectedUser._id],
      });
      setActiveConversationId(response.data.data._id);
    } catch (err) {
      setError(err.message);
      setLoadingChat(false);
    }
  }, [user]);

  const handleBack = useCallback(() => {
    setActiveConversationId(null);
    setActiveConversation(null);
  }, []);

  return (
    <div className="flex h-full w-full bg-[#141415]">
      {/* Chat List */}
      <div
        className={`h-full ${
          activeConversationId ? 'hidden md:block' : 'w-full'
        } md:w-72 lg:w-80 shrink-0`}
      >
        <ChatList
          users={following}
          loading={loading}
          error={error}
          onSelectUser={handleSelectUser}
        />
      </div>

      {/* Active Chat Pane */}
      <div className={`flex-1 h-full min-w-0 ${!activeConversationId ? 'hidden md:flex' : 'w-full flex'}`}>
        {loadingChat ? (
          <div className="flex-1 flex items-center justify-center bg-[#141415] p-6">
            <LoadingSpinner size="md" text="Loading conversation" />
          </div>
        ) : activeConversation ? (
          <ActiveChat
            conversation={activeConversation}
            messages={messages}
            onBack={handleBack}
          />
        ) : (
          <div className="hidden md:flex flex-col items-center justify-center w-full h-full bg-[#141415] text-center p-6">
            <div className="w-11 h-11 rounded-xl bg-[#19191b] border border-[#ededed]/[0.08] flex items-center justify-center mb-4 text-[#85858b]">
              <MessageSquare className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <h2 className="text-[16px] font-medium text-[#ededed] mb-1">Messages</h2>
            <p className="text-[13px] text-[#a1a1a6] max-w-xs">
              Select a contact on the left to send messages or start a call
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
