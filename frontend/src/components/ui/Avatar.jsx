import React from 'react';

const Avatar = ({ src, alt, size = 'md', hasStory = false, isOnline = false, className = '' }) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
  };

  const currentSize = sizeClasses[size] || sizeClasses.md;

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      {hasStory ? (
        <div className="rounded-full bg-gradient-to-tr from-[#ff2e83] via-[#ff4b98] to-[#ffa07a] p-[2px]">
          <div className={`rounded-full overflow-hidden ${currentSize} bg-[#111113] ring-2 ring-[#111113]`}>
            <img
              src={src || 'https://api.dicebear.com/7.x/avataaars/svg?seed=fallback'}
              alt={alt || 'Avatar'}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        </div>
      ) : (
        <div className={`rounded-full overflow-hidden ${currentSize} border border-[#ededed]/[0.08] bg-[#19191b]`}>
          <img
            src={src || 'https://api.dicebear.com/7.x/avataaars/svg?seed=fallback'}
            alt={alt || 'Avatar'}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
      )}

      {isOnline && (
        <span
          className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#4cc38a] border-2 border-[#141415] rounded-full"
          aria-label="Online"
        />
      )}
    </div>
  );
};

export default Avatar;
