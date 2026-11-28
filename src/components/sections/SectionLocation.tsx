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

      {/* Main Architectural Pavilion Container */}
      <div className="max-w-4xl lg:max-w-5xl mx-auto relative z-10">
        <GlideIn direction="scale" distance={40} duration={0.9}>
          <div
            className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-[#c4c7af] transition-all duration-500"
            style={{
              backgroundColor: '#dadcc7',
              backgroundImage: 'radial-gradient(circle at 50% 40%, #e6e8d6 0%, #dadcc7 60%, #cbceb5 100%)',
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {/* --- ARCHITECTURAL ELEMENTS EXTRACTED FROM PAINTING --- */}

            {/* 1. Subtle Mughal Floor Jaali Pattern & Arched Niche at Bottom Center */}
            <div
              className="absolute bottom-9 sm:bottom-12 left-1/2 -translate-x-1/2 w-48 sm:w-64 md:w-80 h-32 sm:h-44 md:h-52 rounded-t-full pointer-events-none opacity-45"
              style={{
                backgroundColor: '#c8cbb0',
                border: '1px solid rgba(162, 138, 112, 0.35)',
                borderBottom: 'none',
              }}
            />

            {/* 2. Top Royal Cusped Jharokha Archway with Arabesque Spandrels */}
            <div className="absolute top-0 left-0 right-0 z-10 pointer-events-none">
              <picture>
                <source srcSet="/assets/destination/arch-top-clean.webp" type="image/webp" />
                <img
                  src="/assets/destination/arch-top-clean.png"
                  alt="Royal Jharokha Arch"
                  className="w-full h-[140px] sm:h-[185px] md:h-[230px] lg:h-[260px] object-fill select-none"
                />
              </picture>
            </div>

            {/* 3. Left Fluted Sandstone Pillar */}
            <div className="absolute left-0 top-[60px] sm:top-[85px] md:top-[110px] bottom-[30px] sm:bottom-[40px] md:bottom-[48px] z-10 pointer-events-none w-[38px] sm:w-[56px] md:w-[72px] lg:w-[82px]">
              <picture>
                <source srcSet="/assets/destination/pillar-left-clean.webp" type="image/webp" />
                <img
                  src="/assets/destination/pillar-left-clean.png"
                  alt="Left Column"
                  className="w-full h-full object-fill select-none"
                />
              </picture>
            </div>

            {/* 4. Right Fluted Sandstone Pillar */}
            <div className="absolute right-0 top-[60px] sm:top-[85px] md:top-[110px] bottom-[30px] sm:bottom-[40px] md:bottom-[48px] z-10 pointer-events-none w-[38px] sm:w-[56px] md:w-[72px] lg:w-[82px]">
              <picture>
                <source srcSet="/assets/destination/pillar-right-clean.webp" type="image/webp" />
                <img
                  src="/assets/destination/pillar-right-clean.png"
                  alt="Right Column"
                  className="w-full h-full object-fill select-none"
                />
              </picture>
            </div>

            {/* 5. Bottom Carved Stone Plinth Balustrade */}
            <div className="absolute bottom-0 left-0 right-0 z-20 pointer-events-none h-8 sm:h-11 md:h-14">
              <picture>
                <source srcSet="/assets/destination/plinth-clean.webp" type="image/webp" />
                <img
                  src="/assets/destination/plinth-clean.png"
                  alt="Stone Balustrade Plinth"
                  className="w-full h-full object-fill select-none"
                />
              </picture>
            </div>

            {/* --- LIVE ANIMATED GRAPHICS --- */}

            {/* 6. Hanging Floral Creeper Vines - Left (Graceful living sway) */}
            <div
              className="absolute top-[80px] sm:top-[110px] md:top-[140px] left-[26px] sm:left-[45px] md:left-[60px] lg:left-[68px] z-15 pointer-events-none w-14 sm:w-20 md:w-24 lg:w-28 transition-transform duration-700"
              style={{
                transformOrigin: 'top center',
                animation: `vineSwayLeft ${isHovered ? '3.8s' : '5.8s'} ease-in-out infinite alternate`,
              }}
            >
              <picture>
                <source srcSet="/assets/destination/vines-left.webp" type="image/webp" />
                <img
                  src="/assets/destination/vines-left.png"
                  alt="Hanging Floral Garland"
                  className="w-full h-auto drop-shadow-xs select-none"
                />
              </picture>
            </div>

            {/* 7. Hanging Floral Creeper Vines - Right (Complementary living sway) */}
            <div
              className="absolute top-[80px] sm:top-[110px] md:top-[140px] right-[26px] sm:right-[45px] md:right-[60px] lg:right-[68px] z-15 pointer-events-none w-14 sm:w-20 md:w-24 lg:w-28 transition-transform duration-700"
              style={{
                transformOrigin: 'top center',
                animation: `vineSwayRight ${isHovered ? '4.2s' : '6.4s'} ease-in-out infinite alternate`,
              }}
            >
              <picture>
                <source srcSet="/assets/destination/vines-right.webp" type="image/webp" />
                <img
                  src="/assets/destination/vines-right.png"
                  alt="Hanging Floral Garland"
                  className="w-full h-auto drop-shadow-xs select-none"
                />
              </picture>
            </div>

            {/* 8. Hanging Floral Vines - Top Center Peak */}
            <div
              className="absolute top-[50px] sm:top-[70px] md:top-[90px] left-1/2 -translate-x-1/2 z-15 pointer-events-none w-28 sm:w-44 md:w-56"
              style={{
                transformOrigin: 'top center',
                animation: 'vineSwayCenter 5s ease-in-out infinite alternate',
              }}
            >
              <picture>
                <source srcSet="/assets/destination/vines-top-center.webp" type="image/webp" />
                <img
                  src="/assets/destination/vines-top-center.png"
                  alt="Arch Crest Blossoms"
                  className="w-full h-auto drop-shadow-xs select-none"
                />
              </picture>
            </div>

            {/* 9. Botanical Garden Roses & Foliage - Bottom Left */}
            <div
              className="absolute bottom-[20px] sm:bottom-[30px] md:bottom-[38px] left-[14px] sm:left-[28px] md:left-[42px] lg:left-[52px] z-25 pointer-events-none w-20 sm:w-28 md:w-36 lg:w-44"
              style={{
                transformOrigin: 'bottom left',
                animation: 'foliageBreezeLeft 7.2s ease-in-out infinite alternate',
              }}
            >
              <picture>
                <source srcSet="/assets/destination/foliage-bottom-left.webp" type="image/webp" />
                <img
                  src="/assets/destination/foliage-bottom-left.png"
                  alt="Rose Garden Shrub"
                  className="w-full h-auto drop-shadow-sm select-none"
                />
              </picture>
            </div>

            {/* 10. Botanical Garden Roses & Foliage - Bottom Right */}
            <div
              className="absolute bottom-[20px] sm:bottom-[30px] md:bottom-[38px] right-[14px] sm:right-[28px] md:right-[42px] lg:right-[52px] z-25 pointer-events-none w-20 sm:w-28 md:w-36 lg:w-44"
              style={{
                transformOrigin: 'bottom right',
                animation: 'foliageBreezeRight 7.8s ease-in-out infinite alternate',
              }}
            >
              <picture>
                <source srcSet="/assets/destination/foliage-bottom-right.webp" type="image/webp" />
                <img
                  src="/assets/destination/foliage-bottom-right.png"
                  alt="Rose Garden Shrub"
                  className="w-full h-auto drop-shadow-sm select-none"
                />
              </picture>
            </div>

            {/* 11. Live Floating Petals Drifting Softly Across Pavilion */}
            <div className="absolute inset-0 z-18 pointer-events-none overflow-hidden">
              <span className="dest-petal dest-petal-1" />
              <span className="dest-petal dest-petal-2" />
              <span className="dest-petal dest-petal-3" />
              <span className="dest-petal dest-petal-4" />
              <span className="dest-petal dest-petal-5" />
            </div>

            {/* 12. Gentle Ambient Firefly / Gold Pollen Sparks near Garden Flora */}
            <div className="absolute inset-0 z-22 pointer-events-none">
              <span className="dest-firefly dest-firefly-1" />
              <span className="dest-firefly dest-firefly-2" />
              <span className="dest-firefly dest-firefly-3" />
            </div>

            {/* --- THE MATTER ARRANGED INSIDE THE ELEMENTS --- */}
            <div className="relative z-30 flex flex-col items-center justify-center text-center px-10 sm:px-20 md:px-28 lg:px-36 pt-24 sm:pt-32 md:pt-40 lg:pt-44 pb-14 sm:pb-20 md:pb-24">
              {/* Eyebrow Badge */}
              <div className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full bg-cream-50/90 border border-blush-300/80 shadow-xs text-[10px] sm:text-xs font-sans font-bold text-blush-700 tracking-[0.22em] uppercase mb-3 sm:mb-4 backdrop-blur-xs">
                <Sparkles className="w-3 h-3 text-marigold-500 animate-pulse" />
                <span>॥ विवाह स्थल · The Destination ॥</span>
                <Sparkles className="w-3 h-3 text-marigold-500 animate-pulse" />
              </div>

              {/* Venue Name */}
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-charcoal tracking-tight leading-tight drop-shadow-xs">
                {venue.name}
              </h2>

              {/* Subheading: Location & Region */}
              <p className="text-base sm:text-lg md:text-xl font-serif italic text-blush-700 font-semibold mt-1 sm:mt-1.5">
                {venue.resortSubname}, {venue.state}
              </p>

              {/* Royal Floral Motif Divider */}
              <div className="my-3 sm:my-4 flex items-center justify-center gap-2 text-blush-500/80">
                <span className="w-8 sm:w-12 h-px bg-gradient-to-r from-transparent to-blush-400" />
                <span className="text-xs">❦</span>
                <span className="w-8 sm:w-12 h-px bg-gradient-to-l from-transparent to-blush-400" />
              </div>

              {/* Romantic Aesthetic Notes Quote */}
              <p className="max-w-md sm:max-w-lg md:max-w-xl text-xs sm:text-sm md:text-base font-serif italic text-charcoal/90 leading-relaxed drop-shadow-2xs">
                "{venue.aestheticNotes}. An intimate mountain sanctuary framed by whistling pines and riverstone courtyards where our forever begins."
              </p>

              {/* Address Badge */}
              <div className="mt-4 sm:mt-5 inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-cream-50/85 border border-[#c4c7af] text-[11px] sm:text-xs md:text-sm font-sans font-medium text-charcoal shadow-2xs backdrop-blur-xs max-w-sm sm:max-w-md">
                <MapPin className="w-3.5 h-3.5 text-blush-600 shrink-0" />
                <span className="truncate">{venue.address}</span>
              </div>

              {/* Clickable Google Maps Action Button */}
              <div className="mt-5 sm:mt-6">
                <a
                  href={venue.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-center gap-2.5 sm:gap-3 px-6 sm:px-8 md:px-10 py-3 sm:py-3.5 rounded-full bg-gradient-to-r from-blush-600 via-blush-500 to-marigold-500 hover:from-blush-700 hover:to-marigold-600 text-white font-sans font-bold text-xs sm:text-sm tracking-[0.16em] uppercase shadow-lg shadow-blush-600/30 hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 border border-white/60"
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
          100% { transform: rotate(-1.6deg) translateY(1px); }
        }

        @keyframes vineSwayRight {
          0% { transform: rotate(0deg); }
          50% { transform: rotate(-2.4deg) translateY(-1px); }
          100% { transform: rotate(1.8deg) translateY(1px); }
        }

        @keyframes vineSwayCenter {
          0% { transform: translateX(-50%) scale(1) translateY(0); }
          50% { transform: translateX(-50%) scale(1.02) translateY(2px); }
          100% { transform: translateX(-50%) scale(0.99) translateY(-1px); }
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
          opacity: 0.85;
          filter: drop-shadow(0 1px 2px rgba(223, 123, 154, 0.4));
          animation: petalFall linear infinite;
        }

        .dest-petal-1 {
          left: 28%;
          top: -20px;
          animation-duration: 9s;
          animation-delay: 0s;
          transform: scale(0.9) rotate(20deg);
        }

        .dest-petal-2 {
          left: 45%;
          top: -20px;
          animation-duration: 11s;
          animation-delay: 2.5s;
          transform: scale(1.1) rotate(-35deg);
        }

        .dest-petal-3 {
          left: 68%;
          top: -20px;
          animation-duration: 8.5s;
          animation-delay: 4s;
          transform: scale(0.8) rotate(45deg);
        }

        .dest-petal-4 {
          left: 36%;
          top: -20px;
          animation-duration: 12s;
          animation-delay: 6s;
          transform: scale(0.95) rotate(-15deg);
        }

        .dest-petal-5 {
          left: 60%;
          top: -20px;
          animation-duration: 10s;
          animation-delay: 1.5s;
          transform: scale(1.05) rotate(60deg);
        }

        @keyframes petalFall {
          0% {
            top: -5%;
            opacity: 0;
            transform: translateX(0) rotate(0deg);
          }
          10% {
            opacity: 0.85;
          }
          50% {
            transform: translateX(25px) rotate(180deg);
          }
          90% {
            opacity: 0.75;
          }
          100% {
            top: 105%;
            opacity: 0;
            transform: translateX(-20px) rotate(360deg);
          }
        }

        /* Ambient Firefly / Gold Pollen Sparkles */
        .dest-firefly {
          position: absolute;
          width: 5px;
          height: 5px;
          background-color: #ffd875;
          border-radius: 50%;
          box-shadow: 0 0 8px 2px rgba(245, 199, 91, 0.8);
          animation: fireflyHover ease-in-out infinite alternate;
        }

        .dest-firefly-1 {
          bottom: 22%;
          left: 18%;
          animation-duration: 4.5s;
        }

        .dest-firefly-2 {
          bottom: 26%;
          right: 20%;
          animation-duration: 5.2s;
          animation-delay: 1.2s;
        }

        .dest-firefly-3 {
          bottom: 35%;
          left: 28%;
          animation-duration: 6s;
          animation-delay: 2.5s;
        }

        @keyframes fireflyHover {
          0% {
            transform: translateY(0) scale(0.7);
            opacity: 0.3;
          }
          50% {
            transform: translateY(-8px) translateX(6px) scale(1.2);
            opacity: 0.95;
          }
          100% {
            transform: translateY(-16px) translateX(-4px) scale(0.8);
            opacity: 0.4;
          }
        }
      `}</style>
    </section>
  );
};
