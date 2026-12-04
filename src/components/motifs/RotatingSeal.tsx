import React from 'react';

interface RotatingSealProps {
  className?: string;
  size?: number;
  text?: string;
}

export const RotatingSeal: React.FC<RotatingSealProps> = ({
  className = "",
  size,
  text = "HIMALAYAN FOOTHILLS · JIM CORBETT · FOREVER BEGINS · ",
}) => {
  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${
        size ? '' : 'w-24 h-24 sm:w-32 sm:h-32 md:w-[155px] md:h-[155px]'
      } ${className}`}
      style={size ? { width: size, height: size } : undefined}
    >
      {/* Outer soft glowing halo */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-marigold-200/50 via-blush-200/30 to-cream-50/20 blur-sm pointer-events-none"></div>

      {/* Rotating SVG with curved circular text */}
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full animate-spin-slow origin-center"
      >
        <defs>
          {/* Path for text to follow along circle, positioned along perimeter */}
          <path
            id="sealCirclePath"
            d="M 100, 100 m -78, 0 a 78,78 0 1,1 156,0 a 78,78 0 1,1 -156,0"
          />
        </defs>

        {/* Delicate outer dotted ring */}
        <circle
          cx="100"
          cy="100"
          r="92"
          fill="none"
          stroke="#E09F3E"
          strokeWidth="1.2"
          strokeDasharray="3 3"
          opacity="0.8"
        />

        {/* Inner boundary ring framing the logo */}
        <circle
          cx="100"
          cy="100"
          r="66"
          fill="none"
          stroke="#B83B64"
          strokeWidth="1"
          opacity="0.55"
        />

        {/* Circular text */}
        <text
          fill="#2A1E22"
          fontSize="10.5"
          fontFamily="Playfair Display, Cormorant Garamond, serif"
          fontWeight="600"
          letterSpacing="2.8"
        >
          <textPath href="#sealCirclePath" startOffset="0%">
            {text}
          </textPath>
        </text>
      </svg>

      {/* Center Royal RV Logo Emblem - Bold, High-Resolution & Prominently Visible */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <img
          src="/images/rv-royal-logo.png"
          alt="Royal RV Monogram"
          className="w-[74%] h-[74%] object-contain filter drop-shadow-[0_2px_8px_rgba(224,159,62,0.35)]"
        />
      </div>
    </div>
  );
};
