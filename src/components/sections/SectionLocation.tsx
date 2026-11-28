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
      {/* Background Floral Ambience Pattern matching the rest of the website */}
      <div className="absolute inset-0 pointer-events-none opacity-30 bg-[radial-gradient(#DF7B9A_1px,transparent_1px)] [background-size:26px_26px]" />

      <div className="w-full max-w-5xl lg:max-w-6xl mx-auto relative z-10">

        {/* =========================================================================
            THE ROYAL ARCHITECTURAL PAVILION (Meshed Seamlessly With Website Background)
            Base stone frame has ZERO hanging plants behind the live swinging elements
            ========================================================================= */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 30 }}
          animate={isInView ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.96, y: 30 }}
          transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full transition-transform duration-700"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Main Container - Scaled to 16:9 with comfortable responsive height */}
          <div className="relative w-full aspect-[16/11] sm:aspect-[16/10] md:aspect-[16/9] min-h-[540px] sm:min-h-[520px] md:min-h-[580px] lg:min-h-[640px] flex flex-col justify-center items-center">

            {/* 1. Base Architectural Frame (Archway, Pillars & Balustrade - Plants completely removed from background) */}
            <picture className="absolute inset-0 w-full h-full z-20 pointer-events-none select-none">
              <source
                srcSet="/assets/destination/dest-frame-arch-clean-2x.webp 2x, /assets/destination/dest-frame-arch-clean.webp 1x"
                type="image/webp"
              />
              <img
                src="/assets/destination/dest-frame-arch-clean.png"
                alt="Royal Scalloped Pavilion Archway"
                className="w-full h-full object-fill block drop-shadow-md"
              />
            </picture>

            {/* 2. LIVE SEPARATED GREEN PLANTS: Left Hanging Vines Swinging In The Air */}
            <div
              className="absolute inset-0 z-22 pointer-events-none select-none transition-transform duration-700"
              style={{
                transformOrigin: '28% 12%',
                animation: `vineBreezeSwingLeft ${isHovered ? '3.6s' : '5.5s'} ease-in-out infinite alternate`,
              }}
            >
              <picture className="w-full h-full block">
                <source
                  srcSet="/assets/destination/dest-vines-left-2x.webp 2x, /assets/destination/dest-vines-left.webp 1x"
                  type="image/webp"
                />
                <img
                  src="/assets/destination/dest-vines-left.webp"
                  alt="Live Hanging Floral Vines Left"
                  className="w-full h-full object-fill drop-shadow-xs"
                />
              </picture>
            </div>

            {/* 3. LIVE SEPARATED GREEN PLANTS: Right Hanging Vines Swinging In The Air */}
            <div
              className="absolute inset-0 z-22 pointer-events-none select-none transition-transform duration-700"
              style={{
                transformOrigin: '72% 12%',
                animation: `vineBreezeSwingRight ${isHovered ? '4.2s' : '6.2s'} ease-in-out infinite alternate`,
              }}
            >
              <picture className="w-full h-full block">
                <source
                  srcSet="/assets/destination/dest-vines-right-2x.webp 2x, /assets/destination/dest-vines-right.webp 1x"
                  type="image/webp"
                />
                <img
                  src="/assets/destination/dest-vines-right.webp"
                  alt="Live Hanging Floral Vines Right"
                  className="w-full h-full object-fill drop-shadow-xs"
                />
              </picture>
            </div>

            {/* 4. Soft Floating Flower Petals Drifting Through the Courtyard */}
            <div className="absolute inset-0 z-25 pointer-events-none overflow-hidden">
              <span className="dest-petal dest-petal-1" />
              <span className="dest-petal dest-petal-2" />
              <span className="dest-petal dest-petal-3" />
              <span className="dest-petal dest-petal-4" />
              <span className="dest-petal dest-petal-5" />
            </div>

            {/* 5. THE MATTER INSIDE THE FRAME (Centered, Clean, Perfectly Proportioned) */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.8, ease: 'easeOut', delay: 0.25 }}
              className="relative z-30 w-full max-w-sm sm:max-w-md md:max-w-lg lg:max-w-2xl mx-auto flex flex-col items-center justify-center text-center px-6 sm:px-12 md:px-16 py-10 sm:py-14 my-auto"
            >
              {/* Eyebrow Badge */}
              <div className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full bg-white/90 border border-blush-200/80 shadow-2xs text-[10px] sm:text-xs font-sans font-bold text-blush-700 tracking-[0.2em] uppercase mb-2 sm:mb-3">
                <Sparkles className="w-3 h-3 text-marigold-500 animate-pulse" />
                <span>॥ विवाह स्थल · The Destination ॥</span>
                <Sparkles className="w-3 h-3 text-marigold-500 animate-pulse" />
              </div>

              {/* Venue Name */}
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-charcoal tracking-tight leading-tight">
                {venue.name}
              </h2>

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

              {/* Address Badge - Crisp White Pill with Map Pin */}
              <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-white/95 border border-blush-200/80 text-[11px] sm:text-xs md:text-sm font-sans font-medium text-charcoal shadow-2xs mb-4 sm:mb-5 max-w-full">
                <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blush-600 shrink-0" />
                <span className="truncate">{venue.address}</span>
              </div>

              {/* Clickable CTA Button - Rich Maroon-Gold Gradient */}
              <div>
                <a
                  href={venue.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-center gap-2.5 sm:gap-3 px-7 sm:px-9 py-3 sm:py-3.5 rounded-full bg-gradient-to-r from-[#751B3A] via-[#992B50] to-[#C77A1D] hover:from-[#5C122C] hover:to-[#A36013] text-white font-sans font-bold text-xs sm:text-sm tracking-[0.16em] uppercase shadow-lg shadow-blush-900/20 hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 border border-white/60"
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

        {/* Travel & Sanctuary Highlights Strip - Seamlessly Styled */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.4 }}
          className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3.5 md:gap-4 max-w-4xl mx-auto"
        >
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/70 backdrop-blur-xs border border-blush-200/60 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-cream-50 border border-marigold-200 flex items-center justify-center text-marigold-700 shrink-0 shadow-2xs">
              <Trees className="w-5 h-5 text-kumaon-pine" />
            </div>
            <div>
              <span className="text-[11px] font-sans font-bold text-charcoal block uppercase tracking-wider">Jim Corbett Sanctuary</span>
              <span className="text-xs font-serif italic text-charcoal-muted">Nestled beside pristine sal forests</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/70 backdrop-blur-xs border border-blush-200/60 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-cream-50 border border-blush-200 flex items-center justify-center text-blush-700 shrink-0 shadow-2xs">
              <Mountain className="w-5 h-5 text-blush-600" />
            </div>
            <div>
              <span className="text-[11px] font-sans font-bold text-charcoal block uppercase tracking-wider">Himalayan Foothills</span>
              <span className="text-xs font-serif italic text-charcoal-muted">Crisp pine breezes & riverstone courtyards</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/70 backdrop-blur-xs border border-blush-200/60 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-cream-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0 shadow-2xs">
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
        /* Realistic Pendulum Swing for Hanging Vines (Anchored along the stone arch) */
        @keyframes vineBreezeSwingLeft {
          0% {
            transform: rotate(0deg) skewX(0deg);
          }
          40% {
            transform: rotate(3.2deg) skewX(0.8deg) translateY(-0.5px);
          }
          75% {
            transform: rotate(-2.4deg) skewX(-0.6deg) translateY(0.5px);
          }
          100% {
            transform: rotate(0deg) skewX(0deg);
          }
        }

        @keyframes vineBreezeSwingRight {
          0% {
            transform: rotate(0deg) skewX(0deg);
          }
          45% {
            transform: rotate(-3.5deg) skewX(-0.9deg) translateY(-0.5px);
          }
          80% {
            transform: rotate(2.6deg) skewX(0.7deg) translateY(0.5px);
          }
          100% {
            transform: rotate(0deg) skewX(0deg);
          }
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
