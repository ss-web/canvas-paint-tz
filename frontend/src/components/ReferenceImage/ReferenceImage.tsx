import React from 'react';

interface ReferenceImageProps {
  lessonId: string;
  className?: string;
}

export const ReferenceImage: React.FC<ReferenceImageProps> = ({ lessonId, className = '' }) => {
  const getReferenceImage = (lessonId: string) => {
    switch (lessonId) {
      case 'lesson-1':
        return (
          <svg 
            width="200" 
            height="200" 
            viewBox="0 0 200 200" 
            className={`mx-auto ${className}`}
          >
            {/* Face circle */}
            <circle 
              cx="100" 
              cy="100" 
              r="80" 
              fill="none" 
              stroke="#374151" 
              strokeWidth="3"
            />
            {/* Left eye */}
            <circle 
              cx="70" 
              cy="80" 
              r="8" 
              fill="#374151"
            />
            {/* Right eye */}
            <circle 
              cx="130" 
              cy="80" 
              r="8" 
              fill="#374151"
            />
            {/* Smile */}
            <path 
              d="M 60 120 Q 100 160 140 120" 
              stroke="#374151" 
              strokeWidth="3" 
              fill="none"
            />
          </svg>
        );
      default:
        return null;
    }
  };

  return getReferenceImage(lessonId);
};


