import React, { useState } from 'react';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { MapPin, Navigation, Sparkles } from 'lucide-react';
import { GlideIn } from '@/components/animations/GlideIn';

export const SectionLocation: React.FC = () => {
  const { venue } = WEDDING_DATA;
  const [isHovered, setIsHovered] = useState(false);

  return (
    <section id="location" className="py-16 md:py-24 px-3 sm:px-6 md:px-8 bg-cream-100 relative overflow-hidden">
      {/* Background radial ambiance */}
      <div className="absolute inset-0 pointer-events-none opacity-30 bg-[radial-gradient(#DF7B9A_1px,transparent_1px)] [background-size:24px_24px]" />

      {/* Main Architectural Pavilion Container - True Landscape Alignment */}
      <div className="max-w-4xl lg:max-w-5xl mx-auto relative z-10">
        <GlideIn direction="scale" distance={40} duration={0.9}>
          <div
            className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-[#b8be9f] transition-all duration-500 min-h-[500px] sm:min-h-[540px] md:min-h-[580px] flex flex-col justify-center items-center text-center px-8 sm:px-16 md:px-24 lg:px-28 py-16 sm:py-20"
            style={{
              background: 'linear-gradient(180deg, #e4e8dc 0%, #dadcc7 55%, #cbceb5 100%)',
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {/* =========================================================================
                TRANSPARENT ARCHITECTURAL ELEMENTS - PROPERLY SCALED FOR LANDSCAPE
                Zero stretched images, zero raw background paintings, 100% clean alignment
                ========================================================================= */}

            {/* 1. Top Carved Cornice Moulding Beam (Spans across top edge) */}
            <div
              className="absolute top-0 left-0 right-0 h-7 sm:h-9 z-10 pointer-events-none opacity-95"
              style={{
                backgroundImage: "url('/assets/destination/cornice-top-beam.webp')",
                backgroundRepeat: 'repeat-x',
                backgroundPosition: 'top center',
                backgroundSize: 'auto 100%',
              }}
            />

            {/* 2. Top-Left Spandrel with Authentic Painted Floral Arabesque (Natural 220:180 ratio) */}
            <div className="absolute top-0 left-0 z-12 pointer-events-none w-[130px] sm:w-[170px] md:w-[200px] aspect-[220/180]">
              <img
                src="/assets/destination/spandrel-left-pure.webp"
                alt="Left Arch Spandrel"
                className="w-full h-full object-contain select-none"
              />
            </div>

            {/* 3. Top-Right Spandrel with Authentic Painted Floral Arabesque (Natural 220:180 ratio) */}
            <div className="absolute top-0 right-0 z-12 pointer-events-none w-[130px] sm:w-[170px] md:w-[200px] aspect-[220/180]">
              <img
                src="/assets/destination/spandrel-right-pure.webp"
                alt="Right Arch Spandrel"
                className="w-full h-full object-contain select-none"
              />
            </div>

            {/* 4. Center Arch Crest Finial */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 z-12 pointer-events-none w-[100px] sm:w-[130px] md:w-[155px] aspect-[162/110]">
              <img
                src="/assets/destination/crest-center-pure.webp"
                alt="Center Arch Finial"
                className="w-full h-full object-contain select-none"
              />
            </div>

            {/* 5. Left Classical Sandstone Pillar (Vertical column from capital to base) */}
            <div
              className="absolute left-0 top-[20px] sm:top-[26px] bottom-[28px] sm:bottom-[34px] z-14 pointer-events-none w-[46px] sm:w-[62px] md:w-[72px]"
              style={{
                backgroundImage: "url('/assets/destination/pillar-left-clean.webp')",
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'top left',
                backgroundSize: '100% 100%',
              }}
            />

            {/* 6. Right Classical Sandstone Pillar (Vertical column from capital to base) */}
            <div
              className="absolute right-0 top-[20px] sm:top-[26px] bottom-[28px] sm:bottom-[34px] z-14 pointer-events-none w-[46px] sm:w-[62px] md:w-[72px]"
              style={{
                backgroundImage: "url('/assets/destination/pillar-right-clean.webp')",
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'top right',
                backgroundSize: '100% 100%',
              }}
            />

            {/* 7. Bottom Carved Stone Plinth Balustrade (Spans across bottom between pillars) */}
            <div
              className="absolute bottom-0 left-0 right-0 h-8 sm:h-9 md:h-10 z-16 pointer-events-none"
              style={{
                backgroundImage: "url('/assets/destination/plinth-clean.webp')",
                backgroundRepeat: 'repeat-x',
                backgroundPosition: 'bottom center',
                backgroundSize: 'auto 100%',
              }}
            />

            {/* =========================================================================
                LIVE ANIMATED GRAPHICS
                Delicate organic animations with proper spacing & zero collision
                ========================================================================= */}

            {/* 8. Hanging Floral Vines - Left (Graceful mountain breeze sway) */}
            <div
              className="absolute top-[28px] sm:top-[38px] left-[52px] sm:left-[72px] md:left-[88px] z-13 pointer-events-none w-14 sm:w-18 md:w-22 transition-transform duration-700"
              style={{
                transformOrigin: 'top center',
                animation: `vineSwayLeft ${isHovered ? '3.8s' : '5.5s'} ease-in-out infinite alternate`,
              }}
            >
              <img
                src="/assets/destination/vines-left.webp"
                alt="Hanging Floral Garland"
                className="w-full h-auto drop-shadow-xs select-none"
              />
            </div>

            {/* 9. Hanging Floral Vines - Right (Complementary mountain breeze sway) */}
            <div
              className="absolute top-[28px] sm:top-[38px] right-[52px] sm:right-[72px] md:right-[88px] z-13 pointer-events-none w-14 sm:w-18 md:w-22 transition-transform duration-700"
              style={{
                transformOrigin: 'top center',
                animation: `vineSwayRight ${isHovered ? '4.2s' : '6.2s'} ease-in-out infinite alternate`,
              }}
            >
              <img
                src="/assets/destination/vines-right.webp"
                alt="Hanging Floral Garland"
                className="w-full h-auto drop-shadow-xs select-none"
              />
            </div>

            {/* 10. Botanical Garden Roses & Foliage - Bottom Left (In front of pillar base) */}
            <div
              className="absolute bottom-[18px] sm:bottom-[24px] left-[14px] sm:left-[22px] md:left-[28px] z-18 pointer-events-none w-28 sm:w-36 md:w-42"
              style={{
                transformOrigin: 'bottom left',
                animation: 'foliageBreezeLeft 7s ease-in-out infinite alternate',
              }}
            >
              <img
                src="/assets/destination/foliage-bottom-left.webp"
                alt="Botanical Rose Shrub"
                className="w-full h-auto drop-shadow-sm select-none"
              />
            </div>

            {/* 11. Botanical Garden Roses & Foliage - Bottom Right (In front of pillar base) */}
            <div
              className="absolute bottom-[18px] sm:bottom-[24px] right-[14px] sm:right-[22px] md:right-[28px] z-18 pointer-events-none w-28 sm:w-36 md:w-42"
              style={{
                transformOrigin: 'bottom right',
                animation: 'foliageBreezeRight 7.5s ease-in-out infinite alternate',
              }}
            >
              <img
                src="/assets/destination/foliage-bottom-right.webp"
                alt="Botanical Rose Shrub"
                className="w-full h-auto drop-shadow-sm select-none"
              />
            </div>

            {/* 12. Live Floating Petals */}
            <div className="absolute inset-0 z-15 pointer-events-none overflow-hidden">
              <span className="dest-petal dest-petal-1" />
              <span className="dest-petal dest-petal-2" />
              <span className="dest-petal dest-petal-3" />
              <span className="dest-petal dest-petal-4" />
            </div>

            {/* =========================================================================
                THE MATTER ARRANGED BEAUTIFULLY INSIDE THE LANDSCAPE FRAME
                Clean typography, spacious layout, zero cutoffs
                ========================================================================= */}
            <div className="relative z-25 max-w-xl sm:max-w-2xl mx-auto flex flex-col items-center justify-center">
              {/* Eyebrow Badge */}
              <div className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full bg-white/90 border border-[#b8be9f] shadow-xs text-[10px] sm:text-xs font-sans font-bold text-blush-700 tracking-[0.2em] uppercase mb-3 backdrop-blur-xs">
                <Sparkles className="w-3 h-3 text-marigold-500 animate-pulse" />
                <span>॥ विवाह स्थल · The Destination ॥</span>
                <Sparkles className="w-3 h-3 text-marigold-500 animate-pulse" />
              </div>

              {/* Venue Name */}
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-charcoal tracking-tight leading-tight">
                {venue.name}
              </h2>

              {/* Subheading: Location & Region */}
              <p className="text-base sm:text-lg md:text-xl font-serif italic text-blush-700 font-semibold mt-1">
                {venue.resortSubname}, {venue.state}
              </p>

              {/* Royal Floral Motif Divider */}
              <div className="my-2.5 sm:my-3.5 flex items-center justify-center gap-2 text-blush-500/80">
                <span className="w-8 sm:w-12 h-px bg-gradient-to-r from-transparent to-blush-400" />
                <span className="text-xs">❦</span>
                <span className="w-8 sm:w-12 h-px bg-gradient-to-l from-transparent to-blush-400" />
              </div>

              {/* Romantic Aesthetic Notes Quote */}
              <p className="text-xs sm:text-sm md:text-[15px] font-serif italic text-charcoal/90 leading-relaxed max-w-lg mb-4">
                "{venue.aestheticNotes}. An intimate mountain sanctuary framed by whistling pines and riverstone courtyards where our forever begins."
              </p>

              {/* Address Badge (Fully readable, no truncation) */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/85 border border-[#b8be9f] text-xs sm:text-sm font-sans font-medium text-charcoal shadow-2xs backdrop-blur-xs mb-5">
                <MapPin className="w-3.5 h-3.5 text-blush-600 shrink-0" />
                <span>{venue.address}</span>
              </div>

              {/* Clickable Google Maps Action Button */}
              <div>
                <a
                  href={venue.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-center gap-2.5 sm:gap-3 px-7 sm:px-9 py-3 sm:py-3.5 rounded-full bg-gradient-to-r from-blush-600 via-blush-500 to-marigold-500 hover:from-blush-700 hover:to-marigold-600 text-white font-sans font-bold text-xs sm:text-sm tracking-[0.16em] uppercase shadow-lg shadow-blush-600/30 hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 border border-white/60"
                >
                  <Navigation className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:rotate-45" />
                  <span>Open in Google Maps</span>
                  <span className="text-sm font-bold transition-transform group-hover:translate-x-1">
                    ↗
                  </span>
                </a>
              </div>
            </div>
          </div>
        </GlideIn>
      </div>

      {/* --- INLINE COMPONENT KEYFRAME ANIMATIONS --- */}
      <style>{`
        @keyframes vineSwayLeft {
          0% { transform: rotate(0deg); }
          50% { transform: rotate(2.2deg) translateY(-1px); }
          100% { transform: rotate(-1.5deg) translateY(1px); }
        }

        @keyframes vineSwayRight {
          0% { transform: rotate(0deg); }
          50% { transform: rotate(-2.4deg) translateY(-1px); }
          100% { transform: rotate(1.8deg) translateY(1px); }
        }

        @keyframes foliageBreezeLeft {
          0% { transform: rotate(0deg) scale(1); }
          50% { transform: rotate(1.2deg) scale(1.015); }
          100% { transform: rotate(-0.8deg) scale(0.99); }
        }

        @keyframes foliageBreezeRight {
          0% { transform: rotate(0deg) scale(1); }
          50% { transform: rotate(-1.2deg) scale(1.015); }
          100% { transform: rotate(0.8deg) scale(0.99); }
        }

        /* Live Floating Petals */
        .dest-petal {
          position: absolute;
          width: 8px;
          height: 12px;
          background: linear-gradient(135deg, #f7d6e0, #eba8be);
          border-radius: 50% 0 50% 50%;
          opacity: 0.8;
          filter: drop-shadow(0 1px 2px rgba(223, 123, 154, 0.4));
          animation: petalFall linear infinite;
        }

        .dest-petal-1 {
          left: 25%;
          top: -20px;
          animation-duration: 9s;
          animation-delay: 0s;
          transform: scale(0.9) rotate(20deg);
        }

        .dest-petal-2 {
          left: 50%;
          top: -20px;
          animation-duration: 11s;
          animation-delay: 3s;
          transform: scale(1.1) rotate(-35deg);
        }

        .dest-petal-3 {
          left: 75%;
          top: -20px;
          animation-duration: 8.5s;
          animation-delay: 5s;
          transform: scale(0.8) rotate(45deg);
        }

        .dest-petal-4 {
          left: 38%;
          top: -20px;
          animation-duration: 12s;
          animation-delay: 7s;
          transform: scale(0.95) rotate(-15deg);
        }

        @keyframes petalFall {
          0% {
            top: -5%;
            opacity: 0;
            transform: translateX(0) rotate(0deg);
          }
          10% {
            opacity: 0.8;
          }
          50% {
            transform: translateX(20px) rotate(180deg);
          }
          90% {
            opacity: 0.7;
          }
          100% {
            top: 105%;
            opacity: 0;
            transform: translateX(-15px) rotate(360deg);
          }
        }
      `}</style>
    </section>
  );
};
