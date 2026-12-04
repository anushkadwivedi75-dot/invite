import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { MapPin, Navigation, Sparkles, Compass, Mountain, Trees } from 'lucide-react';

export const SectionLocation: React.FC = () => {
  const { venue } = WEDDING_DATA;
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.2 });

  return (
    <section
      id="location"
      ref={containerRef}
      className="py-16 md:py-24 px-3 sm:px-6 md:px-8 bg-cream-100 relative overflow-hidden"
    >
      {/* Background Floral Ambience Pattern matching the website background */}
      <div className="absolute inset-0 pointer-events-none opacity-30 bg-[radial-gradient(#DF7B9A_1px,transparent_1px)] [background-size:26px_26px]" />

      <div className="w-full max-w-5xl lg:max-w-6xl mx-auto relative z-10">

        {/* =========================================================================
            THE ROYAL ARCHITECTURAL PAVILION (Meshed Cleanly With Website Background)
            Static, elegant, authentic illustration with zero distracting animations
            ========================================================================= */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 24 }}
          animate={isInView ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.97, y: 24 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full"
        >
          {/* Main Container - Responsive Architectural Pavilion */}
          <div className="relative w-full lg:aspect-[16/9] lg:min-h-[600px] flex flex-col justify-center items-center">

            {/* 1A. Mobile & Tablet (< lg): Unstretched 3-Slice Vertical Architectural Pavilion (zero warping, zero seams) */}
            <div className="lg:hidden absolute inset-0 w-full h-full z-20 pointer-events-none select-none flex flex-col">
              {/* Top Scalloped Arch & Hanging Vines */}
              <picture className="w-full shrink-0 block">
                <source
                  srcSet="/assets/destination/dest-frame-top-2x.webp 2x, /assets/destination/dest-frame-top.webp 1x"
                  type="image/webp"
                />
                <img
                  src="/assets/destination/dest-frame-top.png"
                  alt=""
                  aria-hidden="true"
                  className="w-full h-auto block"
                />
              </picture>

              {/* Stretchable Fluted Side Pillars (100% uniform shaft, zero distortion) */}
              <img
                src="/assets/destination/dest-frame-mid.png"
                alt=""
                aria-hidden="true"
                className="w-full flex-1 min-h-0 object-fill block -my-px"
              />

              {/* Bottom Plinth & Floral Clusters */}
              <picture className="w-full shrink-0 block">
                <source
                  srcSet="/assets/destination/dest-frame-bottom-2x.webp 2x, /assets/destination/dest-frame-bottom.webp 1x"
                  type="image/webp"
                />
                <img
                  src="/assets/destination/dest-frame-bottom.png"
                  alt="Royal Scalloped Pavilion Archway"
                  className="w-full h-auto block drop-shadow-md"
                />
              </picture>
            </div>

            {/* 1B. Desktop (lg+): Master Architectural Frame Overlay (Intact 16:9 illustration) */}
            <picture className="hidden lg:block absolute inset-0 w-full h-full z-20 pointer-events-none select-none">
              <source
                srcSet="/assets/destination/dest-frame-clean-2x.webp 2x, /assets/destination/dest-frame-clean.webp 1x"
                type="image/webp"
              />
              <img
                src="/assets/destination/dest-frame-clean.png"
                alt="Royal Scalloped Pavilion Archway"
                className="w-full h-full object-fill block drop-shadow-md"
              />
            </picture>

            {/* 2. Soft Floating Flower Petals Drifting Through the Courtyard */}
            <div className="absolute inset-0 z-25 pointer-events-none overflow-hidden">
              <span className="dest-petal dest-petal-1" />
              <span className="dest-petal dest-petal-2" />
              <span className="dest-petal dest-petal-3" />
              <span className="dest-petal dest-petal-4" />
              <span className="dest-petal dest-petal-5" />
            </div>

            {/* 3. THE MATTER INSIDE THE FRAME (Safe margins inside pillars, vines, & lotus clusters at every viewport) */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
              className="relative z-30 w-full max-w-full sm:max-w-lg md:max-w-xl lg:max-w-2xl mx-auto flex flex-col items-center justify-center text-center px-[13.5%] sm:px-20 md:px-24 lg:px-16 pt-[24%] pb-[22%] sm:pt-[19%] sm:pb-[18%] lg:py-14 my-auto"
            >
              {/* Eyebrow Badge */}
              <div className="inline-flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-white/90 border border-blush-200/80 shadow-sm text-[9px] sm:text-xs font-sans font-bold text-blush-700 tracking-[0.14em] sm:tracking-[0.2em] uppercase mb-2 sm:mb-3 max-w-full">
                <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-marigold-500 animate-pulse shrink-0" />
                <span>॥ विवाह स्थल · The Destination ॥</span>
                <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-marigold-500 animate-pulse shrink-0" />
              </div>

              {/* Venue Name */}
              <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-charcoal tracking-tight leading-tight">
                {venue.name}
              </h2>

              {/* Subheading: Location & Region */}
              <p className="text-sm sm:text-base md:text-xl font-serif italic text-blush-700 font-semibold mt-1">
                {venue.resortSubname}, {venue.state}
              </p>

              {/* Royal Floral Motif Divider */}
              <div className="my-2 sm:my-3 flex items-center justify-center gap-2 text-blush-500/80">
                <span className="w-8 sm:w-16 h-px bg-gradient-to-r from-transparent to-blush-400" />
                <span className="text-xs sm:text-sm">❦</span>
                <span className="w-8 sm:w-16 h-px bg-gradient-to-l from-transparent to-blush-400" />
              </div>

              {/* Aesthetic Notes Quote */}
              <p className="text-xs sm:text-sm md:text-base font-serif italic text-charcoal/90 leading-relaxed max-w-xs sm:max-w-md lg:max-w-lg mb-3.5 sm:mb-5">
                "{venue.aestheticNotes}. An intimate mountain sanctuary framed by whistling pines and riverstone courtyards where our forever begins."
              </p>

              {/* Address Badge - Crisp White Pill with Map Pin (Wraps cleanly on narrow phones) */}
              <div className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-white/95 border border-blush-200/80 text-[10px] sm:text-xs md:text-sm font-sans font-medium text-charcoal shadow-sm mb-4 sm:mb-5 max-w-full">
                <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blush-600 shrink-0" />
                <span className="text-center leading-snug">{venue.address}</span>
              </div>

              {/* Clickable CTA Button - Rich Maroon-Gold Gradient */}
              <div>
                <a
                  href={venue.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-center gap-2 sm:gap-3 px-5 sm:px-9 py-2.5 sm:py-3.5 rounded-full bg-gradient-to-r from-[#751B3A] via-[#992B50] to-[#C77A1D] hover:from-[#5C122C] hover:to-[#A36013] text-white font-sans font-bold text-[10px] sm:text-xs md:text-sm tracking-[0.12em] sm:tracking-[0.16em] uppercase shadow-lg shadow-blush-900/20 hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 border border-white/60"
                >
                  <Navigation className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:rotate-45 shrink-0" />
                  <span>Open in Google Maps</span>
                  <span className="text-xs sm:text-sm font-bold transition-transform group-hover:translate-x-1">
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
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.35 }}
          className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 max-w-4xl mx-auto"
        >
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/75 backdrop-blur-[2px] border border-blush-200/60 shadow-sm text-left">
            <div className="w-10 h-10 rounded-xl bg-cream-50 border border-marigold-200 flex items-center justify-center text-marigold-700 shrink-0 shadow-sm">
              <Trees className="w-5 h-5 text-kumaon-pine" />
            </div>
            <div>
              <span className="text-[11px] font-sans font-bold text-charcoal block uppercase tracking-wider">Jim Corbett Sanctuary</span>
              <span className="text-xs font-serif italic text-charcoal-muted">Nestled beside pristine sal forests</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/75 backdrop-blur-[2px] border border-blush-200/60 shadow-sm text-left">
            <div className="w-10 h-10 rounded-xl bg-cream-50 border border-blush-200 flex items-center justify-center text-blush-700 shrink-0 shadow-sm">
              <Mountain className="w-5 h-5 text-blush-600" />
            </div>
            <div>
              <span className="text-[11px] font-sans font-bold text-charcoal block uppercase tracking-wider">Himalayan Foothills</span>
              <span className="text-xs font-serif italic text-charcoal-muted">Crisp pine breezes & riverstone courtyards</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/75 backdrop-blur-[2px] border border-blush-200/60 shadow-sm text-left">
            <div className="w-10 h-10 rounded-xl bg-cream-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0 shadow-sm">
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
