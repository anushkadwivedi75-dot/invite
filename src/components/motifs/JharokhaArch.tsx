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
    <div
      className={`relative p-2 sm:p-2.5 rounded-t-[72px] sm:rounded-t-[96px] rounded-b-[32px] border-2 border-marigold-300/80 bg-gradient-to-b from-marigold-100/90 via-cream-50 to-blush-100/80 shadow-2xl shadow-marigold-950/10 ${className}`}
    >
      {/* Delicate floral/gem crest at top center */}
      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center pointer-events-none">
        <div className="w-7 h-7 rounded-full bg-cream-50 border border-marigold-400 shadow-md flex items-center justify-center text-marigold-600 text-xs">
          ✦
        </div>
      </div>

      {/* Inner curved wrapper fitting snugly with just a little border */}
      <div className="rounded-t-[64px] sm:rounded-t-[88px] rounded-b-[24px] overflow-hidden border border-marigold-200/60 bg-[#F8F0DB]">
        {children}
      </div>
    </div>
  );
};
