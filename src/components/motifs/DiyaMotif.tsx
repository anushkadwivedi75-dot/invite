import React from 'react';
import { useScavengerHunt } from '@/context/ScavengerHuntContext';
import { Sparkles, Check } from 'lucide-react';

interface DiyaMotifProps {
  scavengerId?: string;
  name?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

export const DiyaMotif: React.FC<DiyaMotifProps> = ({
  scavengerId,
  name = "Sacred Diya",
  className = "",
  size = 'md',
  interactive = true,
}) => {
  const { foundItems, collectItem } = useScavengerHunt();
  const isCollected = scavengerId ? foundItems.includes(scavengerId) : false;

  const handleClick = (e: React.MouseEvent) => {
    if (scavengerId && !isCollected) {
      e.stopPropagation();
      collectItem(scavengerId, name);
    }
  };

  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-11 h-11",
    lg: "w-16 h-16",
  }[size];

  return (
    <div
      onClick={interactive ? handleClick : undefined}
      className={`relative inline-flex items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95 group ${className}`}
      title={scavengerId ? (isCollected ? `Found: ${name}! (Diya Collected)` : `Secret Diya: Tap to collect! 🪔`) : name}
    >
      {/* Background warm glow */}
      <div className="absolute inset-0 rounded-full bg-marigold-300/40 blur-md group-hover:bg-marigold-400/70 transition-colors"></div>

      {/* Diya SVG */}
      <svg
        viewBox="0 0 100 100"
        className={`${sizeClasses} relative z-10 drop-shadow-md`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="brassGrad" x1="20" y1="50" x2="80" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF2B2" />
            <stop offset="40%" stopColor="#E09F3E" />
            <stop offset="100%" stopColor="#9C580F" />
          </linearGradient>
          <linearGradient id="flameGrad" x1="50" y1="10" x2="50" y2="45" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFDF0" />
            <stop offset="30%" stopColor="#F5C75B" />
            <stop offset="70%" stopColor="#E09F3E" />
            <stop offset="100%" stopColor="#B83B64" />
          </linearGradient>
        </defs>

        {/* Diya Brass Base Bowl */}
        <path
          d="M15 55 Q50 90 85 55 Q85 62 70 75 Q50 85 30 75 Q15 62 15 55Z"
          fill="url(#brassGrad)"
          stroke="#7A4205"
          strokeWidth="1.5"
        />

        {/* Diya Rim */}
        <ellipse cx="50" cy="55" rx="36" ry="10" fill="#E09F3E" stroke="#9C580F" strokeWidth="1.5" />
        <ellipse cx="50" cy="55" rx="30" ry="7" fill="#F5C75B" />

        {/* Flickering Flame */}
        <g className="animate-pulse origin-bottom">
          <path
            d="M50 12 Q58 28 58 38 Q58 48 50 48 Q42 48 42 38 Q42 28 50 12Z"
            fill="url(#flameGrad)"
            filter="drop-shadow(0 0 6px rgba(245, 199, 91, 0.9))"
          />
          {/* Inner bright core */}
          <path
            d="M50 20 Q54 30 54 38 Q54 44 50 44 Q46 44 46 38 Q46 30 50 20Z"
            fill="#FFFFFF"
            opacity="0.85"
          />
        </g>
      </svg>

      {/* Sparkle or check indicator if scavenger item */}
      {scavengerId && (
        <span
          className={`absolute -top-1 -right-1 z-20 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold shadow ${
            isCollected
              ? 'bg-kumaon-pine text-white'
              : 'bg-blush-500 text-white animate-bounce'
          }`}
        >
          {isCollected ? <Check className="w-2.5 h-2.5" /> : <Sparkles className="w-2.5 h-2.5" />}
        </span>
      )}
    </div>
  );
};
