import React from 'react';

interface HimalayanMountainsProps {
  className?: string;
  showMist?: boolean;
}

export const HimalayanMountains: React.FC<HimalayanMountainsProps> = ({
  className = "",
  showMist = true,
}) => {
  return (
    <div className={`relative w-full overflow-hidden select-none pointer-events-none ${className}`}>
      {/* Drifting Mist Layer 1 */}
      {showMist && (
        <div className="absolute inset-0 z-20 opacity-40 animate-mist">
          <svg viewBox="0 0 1440 280" fill="none" className="w-full h-full object-cover">
            <path
              d="M0 120C240 80 480 150 720 110C960 70 1200 130 1440 100V280H0V120Z"
              fill="url(#mistGradient)"
            />
            <defs>
              <linearGradient id="mistGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFF9F5" stopOpacity="0" />
                <stop offset="60%" stopColor="#F7D6E0" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#FFF9F5" stopOpacity="0.8" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      )}

      {/* Layered Mountains SVG */}
      <svg
        viewBox="0 0 1440 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto block"
        preserveAspectRatio="none"
      >
        <defs>
          {/* Back distant snow peaks gradient */}
          <linearGradient id="backPeaksGrad" x1="720" y1="20" x2="720" y2="280" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E8D8C4" stopOpacity="0.75" />
            <stop offset="60%" stopColor="#F7D6E0" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FFF9F5" stopOpacity="0.9" />
          </linearGradient>

          {/* Mid Kumaon Pine Ridges gradient */}
          <linearGradient id="midRidgesGrad" x1="720" y1="100" x2="720" y2="350" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8BA086" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#5C7457" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#FFF9F5" stopOpacity="0.95" />
          </linearGradient>

          {/* Foreground Sal Forest Foothills */}
          <linearGradient id="foreForestGrad" x1="720" y1="200" x2="720" y2="400" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5C7457" stopOpacity="0.85" />
            <stop offset="40%" stopColor="#3F533B" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FFF9F5" />
          </linearGradient>
        </defs>

        {/* Back High Himalayan Crests (Trishul & Nanda Devi Silhouette) */}
        <path
          d="M0 260L160 180L320 230L480 120L620 190L760 80L900 160L1060 110L1220 210L1360 150L1440 220V400H0V260Z"
          fill="url(#backPeaksGrad)"
        />

        {/* Snow Highlights on Crests */}
        <path
          d="M480 120L440 165L520 165L480 120Z"
          fill="#FFFFFF"
          fillOpacity="0.7"
        />
        <path
          d="M760 80L715 135L805 135L760 80Z"
          fill="#FFFFFF"
          fillOpacity="0.8"
        />
        <path
          d="M1060 110L1020 150L1100 150L1060 110Z"
          fill="#FFFFFF"
          fillOpacity="0.65"
        />

        {/* Mid-range Kumaon Pine Ridge with stylized jagged conifers */}
        <path
          d="M0 310C100 290 180 260 260 280C360 300 440 240 540 260C660 280 720 220 840 240C940 260 1060 210 1180 250C1280 280 1360 260 1440 290V400H0V310Z"
          fill="url(#midRidgesGrad)"
        />

        {/* Foreground Corbett Sal & Pine Tree Silhouettes */}
        <g fill="url(#foreForestGrad)">
          <path d="M0 360Q120 330 240 345T480 340T720 350T960 335T1200 355T1440 350V400H0Z" />
          {/* Stylized Himalayan Pine Trees along foothill contour */}
          <polygon points="120,335 110,360 130,360" />
          <polygon points="120,325 112,345 128,345" />
          <polygon points="180,340 172,365 188,365" />
          <polygon points="340,320 330,350 350,350" />
          <polygon points="340,310 332,335 348,335" />
          <polygon points="620,330 610,360 630,360" />
          <polygon points="880,315 870,350 890,350" />
          <polygon points="880,305 872,330 888,330" />
          <polygon points="1020,330 1012,360 1028,360" />
          <polygon points="1260,325 1250,355 1270,355" />
        </g>
      </svg>
    </div>
  );
};
