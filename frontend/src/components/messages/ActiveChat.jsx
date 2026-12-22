'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Video,
  Phone,
  MoreVertical,
  Plus,
  Smile,
  Send,
  Check,
  CheckCheck,
  ChevronLeft,
} from 'lucide-react';
import Avatar from '../ui/Avatar';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
import { useCall } from '../../context/CallContext';

const EMOJIS = ['😂', '❤️', '🔥', '👍', '✨', '😍', '😢', '🙌', '🎉', '🥺', '💯', '😊'];

const ActiveChat = ({ conversation, messages = [], onBack }) => {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const messagesEndRef = useRef(null);
  const { socket } = useSocket();
  const { user } = useAuth();
  const { startCall } = useCall();
  const myAvatar = user?.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=me';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!message.trim() || !socket || !user) return;

    const newMessage = {
      conversationId: conversation._id,
      senderId: user._id,
      text: message.trim(),
    };

    socket.emit('sendMessage', newMessage);
    setMessage('');
    setShowEmojis(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const addEmoji = (emoji) => {
    setMessage((prev) => prev + emoji);
  };

  if (!conversation) {
    return (
      <div className="hidden md:flex flex-1 items-center justify-center flex-col bg-[#141415] p-6 text-center">
        <h2 className="text-[16px] font-medium text-[#ededed] mb-1">Direct messages</h2>
        <p className="text-[13px] text-[#a1a1a6] max-w-xs">
          Select a conversation on the left to start messaging
        </p>
      </div>
    );
  }

  const otherParticipant =
    conversation.participants?.find((p) => p.username !== user?.username) ||
    conversation.participants?.[0] ||
    {};

  return (
    <div className="flex flex-col h-full flex-1 bg-[#141415] relative overflow-hidden">
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-[#ededed]/[0.08] bg-[#141415] z-10 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="md:hidden w-8 h-8 -ml-1 text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] rounded-lg flex items-center justify-center transition-colors duration-150 cursor-pointer"
            aria-label="Back to contacts"
          >
            <ChevronLeft className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => {
              const targetUsername = otherParticipant.username;
              if (!targetUsername) return;
              if (user?.username && targetUsername.toLowerCase() === user.username.toLowerCase()) {
                router.push('/app/profile');
              } else {
                router.push(`/app/profile/${encodeURIComponent(targetUsername)}`);
              }
            }}
            className="flex items-center gap-3 min-w-0 text-left cursor-pointer focus-ring rounded-lg"
            aria-label={`View ${otherParticipant.username}'s profile`}
          >
            <Avatar src={otherParticipant.avatarUrl} alt={otherParticipant.username} size="sm" isOnline={true} />
            <div className="min-w-0">
              <h2 className="font-medium text-[14px] leading-5 text-[#ededed] hover:underline underline-offset-4 truncate">
                {otherParticipant.username}
              </h2>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" aria-hidden="true" />
                <p className="text-[12px] leading-4 text-[#85858b]">Online</p>
              </div>
            </div>
          </button>
        </div>

        {/* Call & Action Buttons */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() =>
              startCall(
                otherParticipant._id,
                'video',
                otherParticipant.username,
                otherParticipant.avatarUrl
              )
            }
            className="w-9 h-9 text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] rounded-lg flex items-center justify-center transition-colors duration-150 cursor-pointer focus-ring"
            aria-label="Start video call"
          >
            <Video className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() =>
              startCall(
                otherParticipant._id,
                'audio',
                otherParticipant.username,
                otherParticipant.avatarUrl
              )
            }
            className="w-9 h-9 text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] rounded-lg flex items-center justify-center transition-colors duration-150 cursor-pointer focus-ring"
            aria-label="Start audio call"
          >
            <Phone className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            className="w-9 h-9 text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] rounded-lg flex items-center justify-center transition-colors duration-150 cursor-pointer focus-ring"
            aria-label="More options"
          >
            <MoreVertical className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
        {messages.map((msg) => {
          const isMe = (msg.senderId?._id || msg.senderId) === user?._id;
          return (
            <div
              key={msg._id}
              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`flex max-w-[80%] sm:max-w-[70%] gap-2 ${
                  isMe ? 'flex-row-reverse' : 'flex-row'
                } items-end`}
              >
                <Avatar
                  src={isMe ? myAvatar : otherParticipant?.avatarUrl}
                  alt={isMe ? 'You' : otherParticipant?.username}
                  size="sm"
                  className="mb-5 shrink-0"
                />
                <div className="flex flex-col">
                  <div
                    className={`px-3.5 py-2 text-[14px] leading-5 whitespace-pre-wrap rounded-xl ${
                      isMe
                        ? 'bg-[#ededed] text-[#0f0f10] rounded-br-sm'
                        : 'bg-[#19191b] text-[#ededed] border border-[#ededed]/[0.08] rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <div
                    className={`flex items-center gap-1 mt-1 font-mono text-[11px] text-[#85858b] tabular-nums ${
                      isMe ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <span>
                      {new Date(msg.createdAt || Date.now()).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {isMe && (
                      <span className={msg.seen ? 'text-[#ff2e83]' : 'text-[#85858b]'}>
                        {msg.seen ? (
                          <CheckCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
                        ) : (
                          <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Composer */}
      <div className="p-3 sm:p-4 border-t border-[#ededed]/[0.08] bg-[#141415] shrink-0">
        <div className="flex items-end gap-2 bg-[#19191b] p-1.5 rounded-xl relative border border-[#ededed]/[0.08] focus-within:border-[#ededed]/[0.24] transition-colors duration-150">
          {showEmojis && (
            <div className="absolute bottom-full right-0 mb-2 bg-[#19191b] border border-[#ededed]/[0.1] rounded-xl p-2 shadow-[0_8px_24px_rgba(0,0,0,0.4)] z-50">
              <div className="grid grid-cols-6 gap-1">
                {EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => addEmoji(emoji)}
                    className="w-8 h-8 rounded-md hover:bg-[#232325] text-[16px] flex items-center justify-center transition-colors duration-150 cursor-pointer"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            aria-label="Attach file"
            className="w-9 h-9 text-[#85858b] hover:text-[#ededed] hover:bg-[#232325] rounded-lg flex items-center justify-center transition-colors duration-150 shrink-0 cursor-pointer"
          >
            <Plus className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </button>

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Write a message"
            className="flex-1 bg-transparent text-[#ededed] py-2 px-1 focus:outline-none text-[14px] leading-5 resize-none max-h-32 min-h-[36px] placeholder:text-[#85858b]"
            rows={1}
          />

          <button
            type="button"
            onClick={() => setShowEmojis(!showEmojis)}
            aria-label="Insert emoji"
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors duration-150 shrink-0 cursor-pointer ${
              showEmojis
                ? 'text-[#ededed] bg-[#232325]'
                : 'text-[#85858b] hover:text-[#ededed] hover:bg-[#232325]'
            }`}
          >
            <Smile className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={handleSend}
            disabled={!message.trim()}
            aria-label="Send message"
            className={`w-9 h-9 rounded-lg shrink-0 flex items-center justify-center transition-[background-color,color,opacity] duration-150 ${
              message.trim()
                ? 'bg-[#ededed] text-[#0f0f10] hover:bg-white cursor-pointer'
                : 'bg-[#232325] text-[#85858b] opacity-50 cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ActiveChat;
