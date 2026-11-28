import React, { useState } from 'react';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { MapPin, Navigation, Sparkles } from 'lucide-react';
import { GlideIn } from '@/components/animations/GlideIn';

export const SectionLocation: React.FC = () => {
  const { venue } = WEDDING_DATA;
  const [isHovered, setIsHovered] = useState(false);

  return (
    <section id="location" className="py-16 md:py-24 px-3 sm:px-6 bg-cream-100 relative overflow-hidden">
      {/* Background radial ambiance */}
      <div className="absolute inset-0 pointer-events-none opacity-30 bg-[radial-gradient(#DF7B9A_1px,transparent_1px)] [background-size:24px_24px]" />

      {/* Main Architectural Pavilion Card - Snugly & Elegantly Framing the Details */}
      <div className="w-full max-w-[600px] sm:max-w-[650px] md:max-w-[680px] mx-auto relative z-10">
        <GlideIn direction="scale" distance={35} duration={0.85}>
          <div
            className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-[#b8be9f] transition-all duration-500 flex flex-col items-center justify-center text-center px-6 sm:px-12 md:px-14 pt-36 sm:pt-44 md:pt-48 pb-28 sm:pb-36"
            style={{
              backgroundColor: '#dadcc7',
              backgroundImage: 'radial-gradient(circle at 50% 50%, #e6e8d6 0%, #dadcc7 65%, #c8cbb0 100%)',
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {/* =========================================================================
                CONTINUOUS ARCHITECTURAL FRAME ELEMENTS
                Complete unbroken top archway, complete base plinth, seamless columns
                ========================================================================= */}

            {/* 1. Complete Unbroken Cusped Jharokha Arch Header (Top) */}
            <div className="absolute top-0 left-0 right-0 z-10 pointer-events-none select-none">
              <picture>
                <source srcSet="/assets/destination/frame-top-clean-arch.webp" type="image/webp" />
                <img
                  src="/assets/destination/frame-top-clean-arch.png"
                  alt="Royal Jharokha Archway"
                  className="w-full h-auto object-contain block"
                />
              </picture>
            </div>

            {/* 2. Left Fluted Sandstone Pillar Shaft (Connects top arch and bottom base) */}
            <div
              className="absolute left-0 top-[180px] sm:top-[220px] bottom-[160px] sm:bottom-[190px] w-[50px] sm:w-[65px] md:w-[75px] z-12 pointer-events-none select-none opacity-95"
              style={{
                backgroundImage: "url('/assets/destination/frame-pillar-left.webp')",
                backgroundRepeat: 'repeat-y',
                backgroundPosition: 'top left',
                backgroundSize: '100% auto',
              }}
            />

            {/* 3. Right Fluted Sandstone Pillar Shaft (Connects top arch and bottom base) */}
            <div
              className="absolute right-0 top-[180px] sm:top-[220px] bottom-[160px] sm:bottom-[190px] w-[50px] sm:w-[65px] md:w-[75px] z-12 pointer-events-none select-none opacity-95"
              style={{
                backgroundImage: "url('/assets/destination/frame-pillar-right.webp')",
                backgroundRepeat: 'repeat-y',
                backgroundPosition: 'top right',
                backgroundSize: '100% auto',
              }}
            />

            {/* 4. Complete Unbroken Carved Plinth & Botanical Rose Base (Bottom) */}
            <div className="absolute bottom-0 left-0 right-0 z-10 pointer-events-none select-none">
              <picture>
                <source srcSet="/assets/destination/frame-bottom-intact.webp" type="image/webp" />
                <img
                  src="/assets/destination/frame-bottom-intact.png"
                  alt="Carved Plinth and Botanical Roses"
                  className="w-full h-auto object-contain block"
                />
              </picture>
            </div>

            {/* =========================================================================
                LIVE ANIMATED GRAPHICS
                Gentle swaying hanging vines & floating petals inside the open pavilion
                ========================================================================= */}

            {/* 5. Hanging Floral Vines - Left (Dangles gracefully from under the arch cusp) */}
            <div
              className="absolute top-[85px] sm:top-[110px] md:top-[125px] left-[35px] sm:left-[55px] md:left-[65px] z-15 pointer-events-none w-14 sm:w-20 md:w-22 transition-transform duration-700 select-none"
              style={{
                transformOrigin: 'top center',
                animation: `vineSwayLeft ${isHovered ? '3.8s' : '5.5s'} ease-in-out infinite alternate`,
              }}
            >
              <img
                src="/assets/destination/vines-left.webp"
                alt="Hanging Floral Garland"
                className="w-full h-auto drop-shadow-xs"
              />
            </div>

            {/* 6. Hanging Floral Vines - Right (Dangles gracefully from under the arch cusp) */}
            <div
              className="absolute top-[85px] sm:top-[110px] md:top-[125px] right-[35px] sm:right-[55px] md:right-[65px] z-15 pointer-events-none w-14 sm:w-20 md:w-22 transition-transform duration-700 select-none"
              style={{
                transformOrigin: 'top center',
                animation: `vineSwayRight ${isHovered ? '4.2s' : '6.2s'} ease-in-out infinite alternate`,
              }}
            >
              <img
                src="/assets/destination/vines-right.webp"
                alt="Hanging Floral Garland"
                className="w-full h-auto drop-shadow-xs"
              />
            </div>

            {/* 7. Live Floating Petals */}
            <div className="absolute inset-0 z-16 pointer-events-none overflow-hidden">
              <span className="dest-petal dest-petal-1" />
              <span className="dest-petal dest-petal-2" />
              <span className="dest-petal dest-petal-3" />
            </div>

            {/* =========================================================================
                THE DESTINATION DETAILS ("THE MATTER") FRAMED INSIDE
                Clean typography, cozy vertical pacing, perfectly centered
                ========================================================================= */}
            <div className="relative z-25 max-w-sm sm:max-w-md md:max-w-lg mx-auto flex flex-col items-center justify-center">
              {/* Eyebrow Badge */}
              <div className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1 rounded-full bg-white/90 border border-[#b8be9f] shadow-xs text-[10px] sm:text-xs font-sans font-bold text-blush-700 tracking-[0.2em] uppercase mb-2.5 sm:mb-3 backdrop-blur-xs">
                <Sparkles className="w-3 h-3 text-marigold-500 animate-pulse" />
                <span>॥ विवाह स्थल · The Destination ॥</span>
                <Sparkles className="w-3 h-3 text-marigold-500 animate-pulse" />
              </div>

              {/* Venue Name */}
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal tracking-tight leading-tight">
                {venue.name}
              </h2>

              {/* Subheading: Location & Region */}
              <p className="text-sm sm:text-base md:text-lg font-serif italic text-blush-700 font-semibold mt-1">
                {venue.resortSubname}, {venue.state}
              </p>

              {/* Royal Floral Motif Divider */}
              <div className="my-2.5 sm:my-3 flex items-center justify-center gap-2 text-blush-500/80">
                <span className="w-8 sm:w-12 h-px bg-gradient-to-r from-transparent to-blush-400" />
                <span className="text-xs">❦</span>
                <span className="w-8 sm:w-12 h-px bg-gradient-to-l from-transparent to-blush-400" />
              </div>

              {/* Romantic Aesthetic Notes Quote */}
              <p className="text-xs sm:text-sm font-serif italic text-charcoal/90 leading-relaxed max-w-sm sm:max-w-md mb-3.5 sm:mb-4">
                "{venue.aestheticNotes}. An intimate mountain sanctuary framed by whistling pines and riverstone courtyards where our forever begins."
              </p>

              {/* Address Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-white/90 border border-[#b8be9f] text-[11px] sm:text-xs md:text-sm font-sans font-medium text-charcoal shadow-2xs backdrop-blur-xs mb-4 sm:mb-5 max-w-full">
                <MapPin className="w-3.5 h-3.5 text-blush-600 shrink-0" />
                <span className="truncate">{venue.address}</span>
              </div>

              {/* Clickable Google Maps Action Button */}
              <div>
                <a
                  href={venue.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-2.5 sm:py-3 rounded-full bg-gradient-to-r from-blush-600 via-blush-500 to-marigold-500 hover:from-blush-700 hover:to-marigold-600 text-white font-sans font-bold text-xs sm:text-sm tracking-[0.16em] uppercase shadow-lg shadow-blush-600/30 hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 border border-white/60"
                >
                  <Navigation className="w-3.5 h-3.5 transition-transform group-hover:rotate-45" />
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
          left: 55%;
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
            transform: translateX(18px) rotate(180deg);
          }
          90% {
            opacity: 0.7;
          }
          100% {
            top: 105%;
            opacity: 0;
            transform: translateX(-12px) rotate(360deg);
          }
        }
      `}</style>
    </section>
  );
};
