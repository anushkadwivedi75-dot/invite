import React from 'react';

interface RotatingSealProps {
  className?: string;
  size?: number;
  text?: string;
}

export const RotatingSeal: React.FC<RotatingSealProps> = ({
  className = "",
  size = 130,
  text = "HIMALAYAN FOOTHILLS · JIM CORBETT · FOREVER BEGINS · ",
}) => {
  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Outer soft glowing halo */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-marigold-200/50 via-blush-200/30 to-cream-50/20 blur-sm pointer-events-none"></div>

      {/* Rotating SVG with curved circular text */}
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full animate-spin-slow origin-center"
      >
        <defs>
          {/* Path for text to follow along circle */}
          <path
            id="sealCirclePath"
            d="M 100, 100 m -70, 0 a 70,70 0 1,1 140,0 a 70,70 0 1,1 -140,0"
          />
        </defs>

        {/* Delicate outer dotted ring */}
        <circle
          cx="100"
          cy="100"
          r="86"
          fill="none"
          stroke="#E09F3E"
          strokeWidth="1.2"
          strokeDasharray="3 3"
          opacity="0.8"
        />

        {/* Inner boundary ring */}
        <circle
          cx="100"
          cy="100"
          r="54"
          fill="none"
          stroke="#B83B64"
          strokeWidth="1"
          opacity="0.7"
        />

        {/* Circular text */}
        <text
          fill="#2A1E22"
          fontSize="11.5"
          fontFamily="Playfair Display, Cormorant Garamond, serif"
          fontWeight="600"
          letterSpacing="2.8"
        >
          <textPath href="#sealCirclePath" startOffset="0%">
            {text}
          </textPath>
        </text>
      </svg>

      {/* Center Static Mountain & Diya Emblem */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
        <span className="text-base text-blush-600 font-serif leading-none">🏔️</span>
        <span className="text-[10px] font-sans font-semibold tracking-wider text-charcoal-muted uppercase mt-0.5">
          2027
        </span>
      </div>
    </div>
  );
};
