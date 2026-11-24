import React from 'react';

export const FloralGarlands: React.FC<{ className?: string }> = ({ className = "" }) => {
  return (
    <div className={`w-full flex items-center justify-center gap-2 select-none pointer-events-none py-2 ${className}`}>
      {/* Repeating garland swag of genda phool (marigold) and pink rosebuds */}
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-marigold-400 border border-marigold-500 shadow-sm animate-pulse"></span>
        <span className="w-2 h-2 rounded-full bg-blush-200 border border-blush-400 shadow-sm"></span>
        <span className="w-3 h-3 rounded-full bg-marigold-500 border border-marigold-600 shadow-sm"></span>
        <span className="w-2.5 h-2.5 rounded-full bg-blush-400 border border-blush-500 shadow-sm"></span>
        <span className="text-sm">🌸</span>
        <span className="w-2.5 h-2.5 rounded-full bg-blush-400 border border-blush-500 shadow-sm"></span>
        <span className="w-3 h-3 rounded-full bg-marigold-500 border border-marigold-600 shadow-sm"></span>
        <span className="w-2 h-2 rounded-full bg-blush-200 border border-blush-400 shadow-sm"></span>
        <span className="w-2.5 h-2.5 rounded-full bg-marigold-400 border border-marigold-500 shadow-sm animate-pulse"></span>
      </div>
    </div>
  );
};

export const FloatingPetals: React.FC = () => {
  const petals = Array.from({ length: 14 });

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-30 select-none">
      {petals.map((_, i) => {
        const left = `${(i * 7.5 + (i % 3) * 5) % 100}%`;
        const duration = `${12 + (i % 7) * 3}s`;
        const delay = `${(i * 1.8) % 10}s`;
        const size = `${12 + (i % 4) * 4}px`;
        const isYellow = i % 2 === 0;

        return (
          <div
            key={i}
            className="petal-particle opacity-75"
            style={{
              left,
              top: '-30px',
              animationDuration: duration,
              animationDelay: delay,
            }}
          >
            <div
              className={`rounded-full shadow-sm transform rotate-45 ${
                isYellow
                  ? 'bg-gradient-to-tr from-marigold-300 to-marigold-100 border border-marigold-300/40'
                  : 'bg-gradient-to-tr from-blush-300 to-blush-100 border border-blush-300/40'
              }`}
              style={{ width: size, height: size, borderRadius: '60% 0 60% 0' }}
            />
          </div>
        );
      })}
    </div>
  );
};
