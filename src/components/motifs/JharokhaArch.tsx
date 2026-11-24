import React from 'react';

interface JharokhaArchProps {
  children?: React.ReactNode;
  className?: string;
}

export const JharokhaArch: React.FC<JharokhaArchProps> = ({
  children,
  className = "",
}) => {
  return (
    <div className={`relative p-4 md:p-6 rounded-t-[100px] md:rounded-t-[160px] border-2 border-blush-300/80 bg-gradient-to-b from-blush-50/50 via-cream-50/80 to-cream-100 shadow-xl overflow-hidden ${className}`}>
      {/* Outer scalloped arch SVG top */}
      <div className="absolute top-0 left-0 right-0 h-16 pointer-events-none opacity-90 overflow-hidden flex justify-center">
        <svg viewBox="0 0 600 80" fill="none" className="w-full max-w-2xl h-16">
          <path
            d="M50 80 Q100 20 180 30 Q240 10 300 5 Q360 10 420 30 Q500 20 550 80"
            stroke="#B83B64"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            fill="none"
          />
          <path
            d="M80 80 Q130 35 200 42 Q250 24 300 20 Q350 24 400 42 Q470 35 520 80"
            stroke="#E09F3E"
            strokeWidth="1.5"
            fill="none"
          />
          {/* Floral finial at crest */}
          <circle cx="300" cy="18" r="6" fill="#B83B64" />
          <circle cx="300" cy="18" r="3" fill="#F5C75B" />
          <circle cx="280" cy="24" r="3" fill="#EBA8BE" />
          <circle cx="320" cy="24" r="3" fill="#EBA8BE" />
        </svg>
      </div>

      {/* Decorative genda phool (marigold) and rose corner swags */}
      <div className="absolute top-3 left-4 flex items-center gap-1.5 opacity-80 pointer-events-none">
        <span className="w-3.5 h-3.5 rounded-full bg-marigold-400 border border-marigold-500 shadow-sm"></span>
        <span className="w-3 h-3 rounded-full bg-blush-300 border border-blush-400 shadow-sm"></span>
        <span className="w-2.5 h-2.5 rounded-full bg-marigold-300"></span>
      </div>

      <div className="absolute top-3 right-4 flex items-center gap-1.5 opacity-80 pointer-events-none">
        <span className="w-2.5 h-2.5 rounded-full bg-marigold-300"></span>
        <span className="w-3 h-3 rounded-full bg-blush-300 border border-blush-400 shadow-sm"></span>
        <span className="w-3.5 h-3.5 rounded-full bg-marigold-400 border border-marigold-500 shadow-sm"></span>
      </div>

      <div className="pt-8 md:pt-12">
        {children}
      </div>
    </div>
  );
};
