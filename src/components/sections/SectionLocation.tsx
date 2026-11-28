import React, { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { MapPin, Navigation, Sparkles, Compass, Mountain, Trees } from 'lucide-react';

export const SectionLocation: React.FC = () => {
  const { venue } = WEDDING_DATA;
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.2 });
  const [isHovered, setIsHovered] = useState(false);

  return (
    <section
      id="location"
      ref={containerRef}
      className="py-16 md:py-24 px-3 sm:px-6 md:px-8 bg-cream-100 relative overflow-hidden"
    >
      {/* Background Floral Ambience Pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-30 bg-[radial-gradient(#DF7B9A_1px,transparent_1px)] [background-size:26px_26px]" />

      <div className="w-full max-w-5xl lg:max-w-6xl mx-auto relative z-10">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="text-center mb-10 md:mb-14"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 border border-blush-200 shadow-xs text-xs font-sans font-bold text-blush-700 tracking-widest uppercase mb-3.5">
            <Sparkles className="w-3.5 h-3.5 text-marigold-500 animate-pulse" />
            <span>॥ विवाह स्थल · THE DESTINATION ॥</span>
            <Sparkles className="w-3.5 h-3.5 text-marigold-500 animate-pulse" />
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal tracking-tight">
            The Royal Mountain Sanctuary
          </h2>

          <p className="text-sm md:text-base font-serif italic text-charcoal-soft mt-2.5 max-w-xl mx-auto">
            "Where the fragrant sal forests of Corbett meet regal riverstone courtyards under the Himalayan sky."
          </p>
        </motion.div>

        {/* =========================================================================
            THE MASTER ARCHITECTURAL PAVILION (Widescreen 16:9 Landscape Composition)
            Zero seams, zero cropping, pristine transparent cutout frame
            ========================================================================= */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 35 }}
          animate={isInView ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.96, y: 35 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full rounded-3xl md:rounded-[32px] overflow-hidden shadow-2xl border border-[#c6cca8] transition-all duration-700 pavilion-card-glow"
          style={{
            backgroundColor: '#E3E8D8', // Exact soft sage-cream tone requested by the user
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Main 16:9 Aspect Ratio Container */}
          <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] min-h-[580px] sm:min-h-[540px] md:min-h-[580px] lg:min-h-[640px] flex flex-col justify-center items-center">

            {/* 1. Master Architectural Frame Overlay (Full Landscape Scalloped Arch, Pillars & Balustrade) */}
            <picture className="absolute inset-0 w-full h-full z-20 pointer-events-none select-none">
              <source
                srcSet="/assets/destination/dest-frame-clean-2x.webp 2x, /assets/destination/dest-frame-clean.webp 1x"
                type="image/webp"
              />
              <img
                src="/assets/destination/dest-frame-clean.png"
                alt="Royal Scalloped Pavilion Archway"
                className="w-full h-full object-fill block"
              />
            </picture>

            {/* 2. Gentle Continuous Live Breeze: Animated Corner Flower Overlays */}
            <div
              className="absolute inset-0 z-22 pointer-events-none select-none transition-transform duration-700"
              style={{
                transformOrigin: 'bottom left',
                animation: `destFloralSwayLeft ${isHovered ? '4s' : '7s'} ease-in-out infinite alternate`,
              }}
            >
              <img
                src="/assets/destination/dest-bush-left.webp"
                alt="Blooming Rose Accents Left"
                className="w-full h-full object-fill opacity-90"
              />
            </div>

            <div
              className="absolute inset-0 z-22 pointer-events-none select-none transition-transform duration-700"
              style={{
                transformOrigin: 'bottom right',
                animation: `destFloralSwayRight ${isHovered ? '4.5s' : '7.5s'} ease-in-out infinite alternate`,
              }}
            >
              <img
                src="/assets/destination/dest-bush-right.webp"
                alt="Blooming Rose Accents Right"
                className="w-full h-full object-fill opacity-90"
              />
            </div>

            {/* 3. Soft Sunbeam Rays & Floating Flower Petals Drifting Through Courtyard */}
            <div className="absolute inset-0 z-25 pointer-events-none overflow-hidden">
              {/* Subtle Warm Courtyard Sunbeam Glow */}
              <div className="absolute -top-16 left-1/4 right-1/4 h-64 bg-radial from-amber-200/25 via-amber-100/10 to-transparent blur-2xl" />

              {/* Floating Petals */}
              <span className="dest-petal dest-petal-1" />
              <span className="dest-petal dest-petal-2" />
              <span className="dest-petal dest-petal-3" />
              <span className="dest-petal dest-petal-4" />
              <span className="dest-petal dest-petal-5" />
            </div>

            {/* 4. THE MATTER INSIDE THE FRAME (Clean, Spacious, Beautifully Formatted) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 }}
              className="relative z-30 w-full max-w-md sm:max-w-lg md:max-w-xl lg:max-w-2xl mx-auto flex flex-col items-center justify-center text-center px-6 sm:px-12 md:px-16 py-12 sm:py-16 my-auto"
            >
              {/* Eyebrow Badge */}
              <div className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full bg-white/95 border border-[#b8be9f] shadow-xs text-[10px] sm:text-xs font-sans font-bold text-blush-700 tracking-[0.2em] uppercase mb-2 sm:mb-3">
                <Sparkles className="w-3 h-3 text-marigold-500 animate-pulse" />
                <span>॥ विवाह स्थल · The Destination ॥</span>
                <Sparkles className="w-3 h-3 text-marigold-500 animate-pulse" />
              </div>

              {/* Venue Name */}
              <h3 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-charcoal tracking-tight leading-tight">
                {venue.name}
              </h3>

              {/* Subheading: Location & Region */}
              <p className="text-sm sm:text-base md:text-xl font-serif italic text-blush-700 font-semibold mt-1">
                {venue.resortSubname}, {venue.state}
              </p>

              {/* Royal Floral Motif Divider */}
              <div className="my-2 sm:my-3 flex items-center justify-center gap-2 text-blush-500/80">
                <span className="w-10 sm:w-16 h-px bg-gradient-to-r from-transparent to-blush-400" />
                <span className="text-xs sm:text-sm">❦</span>
                <span className="w-10 sm:w-16 h-px bg-gradient-to-l from-transparent to-blush-400" />
              </div>

              {/* Aesthetic Notes Quote */}
              <p className="text-xs sm:text-sm md:text-base font-serif italic text-charcoal/90 leading-relaxed max-w-sm sm:max-w-md lg:max-w-lg mb-4 sm:mb-5">
                "{venue.aestheticNotes}. An intimate mountain sanctuary framed by whistling pines and riverstone courtyards where our forever begins."
              </p>

              {/* Address Badge - Crisp White Pill, 100% Unobstructed */}
              <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-white border border-[#b8be9f] text-[11px] sm:text-xs md:text-sm font-sans font-medium text-charcoal shadow-xs mb-4 sm:mb-5 max-w-full">
                <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blush-600 shrink-0" />
                <span className="truncate">{venue.address}</span>
              </div>

              {/* Clickable CTA Button - Rich Maroon-Gold Gradient */}
              <div>
                <a
                  href={venue.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-center gap-2.5 sm:gap-3 px-7 sm:px-9 py-3 sm:py-3.5 rounded-full bg-gradient-to-r from-[#751B3A] via-[#992B50] to-[#C77A1D] hover:from-[#5C122C] hover:to-[#A36013] text-white font-sans font-bold text-xs sm:text-sm tracking-[0.16em] uppercase shadow-lg shadow-blush-900/25 hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 border border-white/60"
                >
                  <Navigation className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:rotate-45" />
                  <span>Open in Google Maps</span>
                  <span className="text-sm font-bold transition-transform group-hover:translate-x-1">
                    ↗
                  </span>
                </a>
              </div>
            </motion.div>

          </div>
        </motion.div>

        {/* Travel & Sanctuary Highlights Strip Below the Pavilion */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.5 }}
          className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3.5 md:gap-4 max-w-4xl mx-auto"
        >
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/90 border border-[#c6cca8]/70 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-cream-100 border border-marigold-200 flex items-center justify-center text-marigold-700 shrink-0 shadow-2xs">
              <Trees className="w-5 h-5 text-kumaon-pine" />
            </div>
            <div>
              <span className="text-[11px] font-sans font-bold text-charcoal block uppercase tracking-wider">Jim Corbett Sanctuary</span>
              <span className="text-xs font-serif italic text-charcoal-muted">Nestled beside pristine sal forests</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/90 border border-[#c6cca8]/70 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-cream-100 border border-blush-200 flex items-center justify-center text-blush-700 shrink-0 shadow-2xs">
              <Mountain className="w-5 h-5 text-blush-600" />
            </div>
            <div>
              <span className="text-[11px] font-sans font-bold text-charcoal block uppercase tracking-wider">Himalayan Foothills</span>
              <span className="text-xs font-serif italic text-charcoal-muted">Crisp pine breezes & riverstone courtyards</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/90 border border-[#c6cca8]/70 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-cream-100 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0 shadow-2xs">
              <Compass className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <span className="text-[11px] font-sans font-bold text-charcoal block uppercase tracking-wider">Effortless Arrival</span>
              <span className="text-xs font-serif italic text-charcoal-muted">Scenic 4.5h drive from New Delhi / NCR</span>
            </div>
          </div>
        </motion.div>

      </div>

      {/* --- INLINE COMPONENT KEYFRAME ANIMATIONS --- */}
      <style>{`
        .pavilion-card-glow {
          box-shadow:
            0 25px 60px -15px rgba(117, 27, 58, 0.16),
            0 12px 30px -10px rgba(42, 60, 36, 0.12),
            0 0 45px rgba(245, 199, 91, 0.1);
        }

        @keyframes destFloralSwayLeft {
          0% { transform: rotate(0deg) scale(1); }
          50% { transform: rotate(0.8deg) scale(1.01); }
          100% { transform: rotate(-0.6deg) scale(0.995); }
        }

        @keyframes destFloralSwayRight {
          0% { transform: rotate(0deg) scale(1); }
          50% { transform: rotate(-0.8deg) scale(1.01); }
          100% { transform: rotate(0.6deg) scale(0.995); }
        }

        /* Live Floating Petals Across the Courtyard */
        .dest-petal {
          position: absolute;
          width: 9px;
          height: 13px;
          background: linear-gradient(135deg, #f7d6e0, #eba8be);
          border-radius: 50% 0 50% 50%;
          opacity: 0.85;
          filter: drop-shadow(0 1px 2px rgba(223, 123, 154, 0.4));
          animation: destPetalFall linear infinite;
        }

        .dest-petal-1 {
          left: 18%;
          top: -20px;
          animation-duration: 9.5s;
          animation-delay: 0s;
          transform: scale(0.9) rotate(20deg);
        }

        .dest-petal-2 {
          left: 45%;
          top: -20px;
          animation-duration: 11.5s;
          animation-delay: 3s;
          transform: scale(1.1) rotate(-35deg);
        }

        .dest-petal-3 {
          left: 74%;
          top: -20px;
          animation-duration: 9s;
          animation-delay: 5s;
          transform: scale(0.8) rotate(45deg);
        }

        .dest-petal-4 {
          left: 32%;
          top: -20px;
          animation-duration: 12.5s;
          animation-delay: 7s;
          transform: scale(0.95) rotate(-15deg);
        }

        .dest-petal-5 {
          left: 62%;
          top: -20px;
          animation-duration: 10s;
          animation-delay: 2s;
          transform: scale(0.85) rotate(15deg);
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
            transform: translateX(20px) rotate(180deg);
          }
          90% {
            opacity: 0.75;
          }
          100% {
            top: 105%;
            opacity: 0;
            transform: translateX(-16px) rotate(360deg);
          }
        }
      `}</style>
    </section>
  );
};
