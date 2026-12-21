'use client';

import React, { useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import Avatar from '../ui/Avatar';
import StoryViewerModal from './StoryViewerModal';
import StoryEditorModal from './StoryEditorModal';

const StoriesBar = ({ stories = [], currentUser, hasMyStory, myStory, onStoryUploaded }) => {
  const fileInputRef = useRef(null);
  const [activeStoryUser, setActiveStoryUser] = useState(null);
  const [selectedMedia, setSelectedMedia] = useState(null);

  const handleMediaSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedMedia(file);
    }
  };

  return (
    <>
      <div className="bezel-outer mb-6 max-w-xl md:max-w-2xl mx-auto w-full">
        <div className="bezel-inner p-4">
        <div className="flex items-center gap-4 overflow-x-auto hide-scrollbar">
          {/* Current User Story */}
          <div className="flex flex-col items-center gap-2 shrink-0 w-16">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (hasMyStory && myStory) {
                    setActiveStoryUser(myStory);
                  } else {
                    fileInputRef.current?.click();
                  }
                }}
                className="block rounded-full cursor-pointer focus-ring"
                aria-label={hasMyStory ? 'View your story' : 'Add to your story'}
              >
                <Avatar
                  src={
                    currentUser?.avatarUrl ||
                    'https://api.dicebear.com/7.x/avataaars/svg?seed=placeholder'
                  }
                  alt="Your story"
                  size="lg"
                  hasStory={hasMyStory}
                />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-[#ededed] hover:bg-white text-[#0f0f10] rounded-full flex items-center justify-center border-2 border-[#19191b] transition-colors duration-150 cursor-pointer"
                aria-label="Add story"
              >
                <Plus className="w-3 h-3" strokeWidth={2} />
              </button>
            </div>
            <span className="text-[12px] leading-4 text-[#a1a1a6] truncate w-full text-center">
              Your story
            </span>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*,video/*"
              onChange={handleMediaSelect}
            />
          </div>

          {/* Friends Stories */}
          {stories.map((story) => (
            <button
              key={story.id || story._id}
              type="button"
              onClick={() => setActiveStoryUser(story)}
              className="flex flex-col items-center gap-2 shrink-0 w-16 cursor-pointer focus-ring rounded-lg"
            >
              <Avatar src={story.avatar} alt={story.username} size="lg" hasStory={!story.viewed} />
              <span className="text-[12px] leading-4 text-[#a1a1a6] truncate w-full text-center">
                {story.username}
              </span>
            </button>
          ))}
        </div>
        </div>
      </div>

      <StoryViewerModal
        isOpen={!!activeStoryUser}
        onClose={() => setActiveStoryUser(null)}
        storyUser={activeStoryUser}
      />

      <StoryEditorModal
        isOpen={!!selectedMedia}
        onClose={() => setSelectedMedia(null)}
        mediaFile={selectedMedia}
        onStoryShared={() => {
          if (onStoryUploaded) onStoryUploaded();
        }}
      />
    </>
  );
};

export default StoriesBar;
