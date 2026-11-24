import React from 'react';

interface AipanBorderProps {
  className?: string;
  variant?: 'horizontal' | 'divider' | 'corner' | 'badge';
}

export const AipanBorder: React.FC<AipanBorderProps> = ({
  className = "",
  variant = 'horizontal',
}) => {
  if (variant === 'divider') {
    return (
      <div className={`flex items-center justify-center gap-3 my-6 opacity-85 select-none ${className}`}>
        {/* Left geometric line */}
        <div className="h-[1.5px] w-16 md:w-28 bg-gradient-to-r from-transparent via-blush-400 to-blush-500"></div>
        
        {/* Kumaoni Aipan sacred motif (Chauki / 8-pointed lotus with dot) */}
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-marigold-500"></span>
          <svg viewBox="0 0 40 40" className="w-7 h-7 text-blush-500 fill-current">
            <path d="M20 2L23 15L36 12L27 22L38 30L25 31L20 42L15 31L2 30L13 22L4 12L17 15Z" opacity="0.25" />
            <circle cx="20" cy="20" r="5" fill="#B83B64" />
            <circle cx="20" cy="20" r="2.5" fill="#FDE6A8" />
          </svg>
          <span className="w-1.5 h-1.5 rounded-full bg-marigold-500"></span>
        </div>

        {/* Right geometric line */}
        <div className="h-[1.5px] w-16 md:w-28 bg-gradient-to-l from-transparent via-blush-400 to-blush-500"></div>
      </div>
    );
  }

  // Full width horizontal Aipan running border
  return (
    <div className={`w-full overflow-hidden select-none py-1 ${className}`}>
      <svg
        viewBox="0 0 1200 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-5 md:h-6"
        preserveAspectRatio="repeat-x"
      >
        <pattern id="aipanRepeat" x="0" y="0" width="80" height="24" patternUnits="userSpaceOnUse">
          {/* Top & bottom parallel boundary lines */}
          <line x1="0" y1="2" x2="80" y2="2" stroke="#B83B64" strokeWidth="1" strokeOpacity="0.7" />
          <line x1="0" y1="22" x2="80" y2="22" stroke="#B83B64" strokeWidth="1" strokeOpacity="0.7" />
          {/* Chevron zigzag */}
          <path d="M0 12 L10 4 L20 12 L30 4 L40 12 L50 4 L60 12 L70 4 L80 12" stroke="#E09F3E" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M0 12 L10 20 L20 12 L30 20 L40 12 L50 20 L60 12 L70 20 L80 12" stroke="#E09F3E" strokeWidth="1.2" strokeLinecap="round" />
          {/* Central Aipan Rice Dots (Vasudhara points) */}
          <circle cx="10" cy="12" r="1.8" fill="#B83B64" />
          <circle cx="30" cy="12" r="1.8" fill="#B83B64" />
          <circle cx="50" cy="12" r="1.8" fill="#B83B64" />
          <circle cx="70" cy="12" r="1.8" fill="#B83B64" />
        </pattern>
        <rect width="1200" height="24" fill="url(#aipanRepeat)" />
      </svg>
    </div>
  );
};
