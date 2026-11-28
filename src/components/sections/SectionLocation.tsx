import React, { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { MapPin, Navigation, Sparkles } from 'lucide-react';

export const SectionLocation: React.FC = () => {
  const { venue } = WEDDING_DATA;
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.25 });
  const [isHovered, setIsHovered] = useState(false);

  return (
    <section
      id="location"
      ref={containerRef}
      className="py-16 md:py-24 px-3 sm:px-6 md:px-8 bg-cream-100 relative overflow-hidden"
    >
      {/* Background floral ambience */}
      <div className="absolute inset-0 pointer-events-none opacity-30 bg-[radial-gradient(#DF7B9A_1px,transparent_1px)] [background-size:24px_24px]" />

      {/* Main Architectural Pavilion Container - True Layered Architecture */}
      <div className="w-full max-w-3xl lg:max-w-4xl mx-auto relative z-10">
        <div
          className="relative w-full rounded-3xl overflow-hidden shadow-2xl border border-[#b8be9f] min-h-[640px] sm:min-h-[700px] flex flex-col justify-center items-center text-center px-10 sm:px-20 md:px-24 py-36 sm:py-44 md:py-48"
          style={{
            backgroundColor: '#E3E8D8', // Exact soft sage-cream interior tone
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* =========================================================================
              LAYER 1: TOP SCALLOPED ARCH & HANGING VINES
              Full-width top header frame with floral vines curving down the sides
              Glides softly down from above on scroll entrance
              ========================================================================= */}
          <motion.div
            initial={{ y: -80, opacity: 0 }}
            animate={isInView ? { y: 0, opacity: 1 } : { y: -80, opacity: 0 }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-0 left-0 right-0 z-10 pointer-events-none select-none"
          >
            <picture>
              <source srcSet="/assets/destination/dest-top-arch.webp" type="image/webp" />
              <img
                src="/assets/destination/dest-top-arch.png"
                alt="Royal Scalloped Arch & Hanging Vines"
                className="w-full h-auto object-contain block"
              />
            </picture>
          </motion.div>

          {/* =========================================================================
              LAYER 2: LEFT FLUTED PILLAR
              Full, uncut vertical column framing the left edge of the card
              Slides in from the left on scroll entrance
              ========================================================================= */}
          <motion.div
            initial={{ x: -70, opacity: 0 }}
            animate={isInView ? { x: 0, opacity: 1 } : { x: -70, opacity: 0 }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
            className="absolute left-0 top-0 bottom-0 z-12 pointer-events-none select-none w-[48px] sm:w-[68px] md:w-[82px]"
          >
            <picture>
              <source srcSet="/assets/destination/dest-pillar-left.webp" type="image/webp" />
              <img
                src="/assets/destination/dest-pillar-left.png"
                alt="Left Fluted Column"
                className="w-full h-full object-fill block"
              />
            </picture>
          </motion.div>

          {/* =========================================================================
              LAYER 3: RIGHT FLUTED PILLAR
              Full, uncut vertical column framing the right edge of the card
              Slides in from the right on scroll entrance
              ========================================================================= */}
          <motion.div
            initial={{ x: 70, opacity: 0 }}
            animate={isInView ? { x: 0, opacity: 1 } : { x: 70, opacity: 0 }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
            className="absolute right-0 top-0 bottom-0 z-12 pointer-events-none select-none w-[48px] sm:w-[68px] md:w-[82px]"
          >
            <picture>
              <source srcSet="/assets/destination/dest-pillar-right.webp" type="image/webp" />
              <img
                src="/assets/destination/dest-pillar-right.png"
                alt="Right Fluted Column"
                className="w-full h-full object-fill block"
              />
            </picture>
          </motion.div>

          {/* =========================================================================
              LAYER 4: BOTTOM BALUSTRADE & FLORAL CLUSTERS
              Anchored along bottom edge: scalloped stone ledge & blooming corner florals
              Rises softly from below on scroll entrance
              ========================================================================= */}
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={isInView ? { y: 0, opacity: 1 } : { y: 80, opacity: 0 }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
            className="absolute bottom-0 left-0 right-0 z-14 pointer-events-none select-none"
          >
            <picture>
              <source srcSet="/assets/destination/dest-bottom-base.webp" type="image/webp" />
              <img
                src="/assets/destination/dest-bottom-base.png"
                alt="Stone Balustrade & Blooming Florals"
                className="w-full h-auto object-contain block"
              />
            </picture>
          </motion.div>

          {/* =========================================================================
              CONTINUOUS LIVE MOTION: GENTLE BREEZE SWAY & FLOATING PETALS
              Animated layers bringing the pavilion to life once settled
              ========================================================================= */}

          {/* Animated Hanging Vines - Left */}
          <div
            className="absolute top-[80px] sm:top-[110px] md:top-[130px] left-[32px] sm:left-[55px] md:left-[68px] z-16 pointer-events-none w-14 sm:w-20 md:w-22 transition-transform duration-700 select-none"
            style={{
              transformOrigin: 'top center',
              animation: `destVineSwayLeft ${isHovered ? '3.8s' : '5.5s'} ease-in-out infinite alternate`,
            }}
          >
            <img
              src="/assets/destination/vines-left.webp"
              alt="Hanging Vines"
              className="w-full h-auto drop-shadow-xs"
            />
          </div>

          {/* Animated Hanging Vines - Right */}
          <div
            className="absolute top-[80px] sm:top-[110px] md:top-[130px] right-[32px] sm:right-[55px] md:right-[68px] z-16 pointer-events-none w-14 sm:w-20 md:w-22 transition-transform duration-700 select-none"
            style={{
              transformOrigin: 'top center',
              animation: `destVineSwayRight ${isHovered ? '4.2s' : '6.2s'} ease-in-out infinite alternate`,
            }}
          >
            <img
              src="/assets/destination/vines-right.webp"
              alt="Hanging Vines"
              className="w-full h-auto drop-shadow-xs"
            />
          </div>

          {/* Animated Botanical Roses - Bottom Left */}
          <div
            className="absolute bottom-[20px] sm:bottom-[28px] left-[14px] sm:left-[24px] md:left-[30px] z-18 pointer-events-none w-28 sm:w-36 md:w-44 select-none"
            style={{
              transformOrigin: 'bottom left',
              animation: 'destFloralBreezeLeft 7s ease-in-out infinite alternate',
            }}
          >
            <img
              src="/assets/destination/foliage-bottom-left.webp"
              alt="Botanical Rose Shrub"
              className="w-full h-auto drop-shadow-sm"
            />
          </div>

          {/* Animated Botanical Roses - Bottom Right */}
          <div
            className="absolute bottom-[20px] sm:bottom-[28px] right-[14px] sm:right-[24px] md:right-[30px] z-18 pointer-events-none w-28 sm:w-36 md:w-44 select-none"
            style={{
              transformOrigin: 'bottom right',
              animation: 'destFloralBreezeRight 7.5s ease-in-out infinite alternate',
            }}
          >
            <img
              src="/assets/destination/foliage-bottom-right.webp"
              alt="Botanical Rose Shrub"
              className="w-full h-auto drop-shadow-sm"
            />
          </div>

          {/* Live Floating Petals Drifting Softly Through Courtyard */}
          <div className="absolute inset-0 z-17 pointer-events-none overflow-hidden">
            <span className="dest-petal dest-petal-1" />
            <span className="dest-petal dest-petal-2" />
            <span className="dest-petal dest-petal-3" />
            <span className="dest-petal dest-petal-4" />
          </div>

          {/* =========================================================================
              THE MATTER INSIDE THE FRAME (Clean, Crisp & Completely Unobstructed)
              Fades up cleanly after the frame elements glide into position
              ========================================================================= */}
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 25 }}
            animate={isInView ? { scale: 1, opacity: 1, y: 0 } : { scale: 0.94, opacity: 0, y: 25 }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.45 }}
            className="relative z-30 max-w-sm sm:max-w-md md:max-w-lg mx-auto flex flex-col items-center justify-center my-auto"
          >
            {/* Eyebrow Badge */}
            <div className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full bg-white/95 border border-[#b8be9f] shadow-xs text-[10px] sm:text-xs font-sans font-bold text-blush-700 tracking-[0.2em] uppercase mb-3">
              <Sparkles className="w-3.5 h-3.5 text-marigold-500 animate-pulse" />
              <span>॥ विवाह स्थल · The Destination ॥</span>
              <Sparkles className="w-3.5 h-3.5 text-marigold-500 animate-pulse" />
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
              <span className="w-10 sm:w-14 h-px bg-gradient-to-r from-transparent to-blush-400" />
              <span className="text-xs">❦</span>
              <span className="w-10 sm:w-14 h-px bg-gradient-to-l from-transparent to-blush-400" />
            </div>

            {/* Romantic Aesthetic Notes Quote */}
            <p className="text-xs sm:text-sm md:text-[15px] font-serif italic text-charcoal/90 leading-relaxed max-w-sm sm:max-w-md mb-4 sm:mb-5">
              "{venue.aestheticNotes}. An intimate mountain sanctuary framed by whistling pines and riverstone courtyards where our forever begins."
            </p>

            {/* Address Badge - 100% Crisp White Pill, No Grey Box */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#b8be9f] text-xs sm:text-sm font-sans font-medium text-charcoal shadow-sm mb-5 max-w-full">
              <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blush-600 shrink-0" />
              <span className="truncate">{venue.address}</span>
            </div>

            {/* Clickable CTA Button - Rich Maroon-Gold Gradient, Fully Unobstructed */}
            <div>
              <a
                href={venue.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-2.5 sm:gap-3 px-8 sm:px-10 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-[#751B3A] via-[#992B50] to-[#C77A1D] hover:from-[#5C122C] hover:to-[#A36013] text-white font-sans font-bold text-xs sm:text-sm tracking-[0.16em] uppercase shadow-xl shadow-blush-900/25 hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 border border-white/60"
              >
                <Navigation className="w-4 h-4 transition-transform group-hover:rotate-45" />
                <span>Open in Google Maps</span>
                <span className="text-sm font-bold transition-transform group-hover:translate-x-1">
                  ↗
                </span>
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      {/* --- INLINE COMPONENT KEYFRAME ANIMATIONS --- */}
      <style>{`
        @keyframes destVineSwayLeft {
          0% { transform: rotate(0deg); }
          50% { transform: rotate(2.2deg) translateY(-1px); }
          100% { transform: rotate(-1.5deg) translateY(1px); }
        }

        @keyframes destVineSwayRight {
          0% { transform: rotate(0deg); }
          50% { transform: rotate(-2.4deg) translateY(-1px); }
          100% { transform: rotate(1.8deg) translateY(1px); }
        }

        @keyframes destFloralBreezeLeft {
          0% { transform: rotate(0deg) scale(1); }
          50% { transform: rotate(1.2deg) scale(1.015); }
          100% { transform: rotate(-0.8deg) scale(0.99); }
        }

        @keyframes destFloralBreezeRight {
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
          animation: destPetalFall linear infinite;
        }

        .dest-petal-1 {
          left: 22%;
          top: -20px;
          animation-duration: 9s;
          animation-delay: 0s;
          transform: scale(0.9) rotate(20deg);
        }

        .dest-petal-2 {
          left: 52%;
          top: -20px;
          animation-duration: 11s;
          animation-delay: 3s;
          transform: scale(1.1) rotate(-35deg);
        }

        .dest-petal-3 {
          left: 78%;
          top: -20px;
          animation-duration: 8.5s;
          animation-delay: 5s;
          transform: scale(0.8) rotate(45deg);
        }

        .dest-petal-4 {
          left: 36%;
          top: -20px;
          animation-duration: 12s;
          animation-delay: 7s;
          transform: scale(0.95) rotate(-15deg);
        }

        @keyframes destPetalFall {
          0% {
            top: -5%;
            opacity: 0;
            transform: translateX(0) rotate(0deg);
          }
          10% {
            opacity: 0.85;
          }
          50% {
            transform: translateX(18px) rotate(180deg);
          }
          90% {
            opacity: 0.75;
          }
          100% {
            top: 105%;
            opacity: 0;
            transform: translateX(-14px) rotate(360deg);
          }
        }
      `}</style>
    </section>
  );
};
