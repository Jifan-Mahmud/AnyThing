'use client';

import React, { memo } from 'react';
import { Search } from 'lucide-react';
import Avatar from '../ui/Avatar';
import LoadingSpinner from '../ui/LoadingSpinner';

const ChatList = ({ users, loading, error, onSelectUser }) => {
  if (loading) {
    return (
      <div className="flex flex-col h-full border-r border-[#ededed]/[0.08] w-full bg-[#0f0f10]">
        <div className="p-4 border-b border-[#ededed]/[0.08]">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-[16px] font-medium text-[#ededed]">Messages</h1>
          </div>
          <div className="w-full h-9 rounded-lg bg-[#19191b] border border-[#ededed]/[0.08]" />
        </div>

        <div className="flex-1 flex items-center justify-center p-6">
          <LoadingSpinner size="sm" text="Loading chats" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col h-full border-r border-[#ededed]/[0.08] w-full bg-[#0f0f10] p-6 items-center justify-center text-center">
        <p className="text-[14px] font-medium text-[#e5484d] mb-1">Failed to load chats</p>
        <p className="text-[12px] text-[#85858b]">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full border-r border-[#ededed]/[0.08] w-full bg-[#0f0f10] select-none">
      <div className="p-4 border-b border-[#ededed]/[0.08] space-y-3 shrink-0">
        <div className="flex items-center justify-between">
          <h1 className="text-[16px] font-medium text-[#ededed]">Messages</h1>
          <span className="font-mono text-[12px] text-[#85858b] tabular-nums">
            {users ? users.length : 0}
          </span>
        </div>
        <div className="relative">
          <Search
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#85858b] pointer-events-none"
            strokeWidth={1.5}
          />
          <input
            type="text"
            placeholder="Search"
            aria-label="Search conversations"
            className="w-full h-9 bg-[#19191b] text-[#ededed] rounded-lg pl-9 pr-3 focus:outline-none focus:border-[#ededed]/[0.24] border border-[#ededed]/[0.08] transition-colors duration-150 text-[13px] placeholder:text-[#85858b]"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {users && users.length > 0 ? (
          users.filter(Boolean).map((u) => (
            <button
              key={u._id}
              type="button"
              onClick={() => onSelectUser(u)}
              className="w-full flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors duration-150 hover:bg-[#19191b] text-left focus-ring"
            >
              <Avatar src={u.avatarUrl} alt={u.name || u.username} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-[13px] leading-4 text-[#ededed] truncate">
                  {u.name || u.username}
                </p>
                <p className="text-[12px] leading-4 text-[#85858b] truncate mt-0.5">
                  @{u.username}
                </p>
              </div>
            </button>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <p className="text-[13px] font-medium text-[#a1a1a6]">No contacts yet</p>
            <p className="text-[12px] text-[#85858b] mt-1">Follow people to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(ChatList);
