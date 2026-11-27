import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { WEDDING_DATA } from '@/config/weddingConfig';
import {
  Flower2,
  Music,
  Sun,
  Crown,
  Heart,
  Clock,
  MapPin,
  Sparkles,
  Shirt,
  Image as ImageIcon,
} from 'lucide-react';
import { GlideIn } from '@/components/animations/GlideIn';

const getCeremonyIcon = (iconName: string) => {
  switch (iconName) {
    case 'Flower2':
      return <Flower2 className="w-4 h-4 text-emerald-700" />;
    case 'Music':
      return <Music className="w-4 h-4 text-purple-700" />;
    case 'Sun':
      return <Sun className="w-4 h-4 text-amber-700" />;
    case 'Crown':
      return <Crown className="w-4 h-4 text-rose-700" />;
    case 'Heart':
      return <Heart className="w-4 h-4 text-blush-700" />;
    default:
      return <Sparkles className="w-4 h-4 text-marigold-600" />;
  }
};

/**
 * Handcrafted Blooming Pink & Gold Watercolor Lotus (कमल)
 */
const BloomingLotus: React.FC<{ className?: string }> = ({ className = "" }) => (
  <div className={`relative flex items-center justify-center ${className}`}>
    {/* Golden aura glow behind lotus */}
    <div className="absolute w-12 h-12 rounded-full bg-gradient-to-tr from-marigold-300/60 via-blush-300/40 to-transparent blur-md animate-pulse" />
    <svg
      viewBox="0 0 52 44"
      fill="none"
      className="w-12 h-10 drop-shadow-[0_3px_10px_rgba(184,59,100,0.55)] select-none pointer-events-none transform -translate-y-1"
    >
      {/* Outer base leaves */}
      <path
        d="M26 40 C12 36 4 28 8 16 C16 20 22 30 26 40 Z"
        fill="#F7D6E0"
        stroke="#DF7B9A"
        strokeWidth="1.2"
      />
      <path
        d="M26 40 C40 36 48 28 44 16 C36 20 30 30 26 40 Z"
        fill="#F7D6E0"
        stroke="#DF7B9A"
        strokeWidth="1.2"
      />
      {/* Mid petals */}
      <path
        d="M26 40 C16 32 12 20 18 8 C22 16 24 28 26 40 Z"
        fill="#EBA8BE"
        stroke="#B83B64"
        strokeWidth="1.2"
      />
      <path
        d="M26 40 C36 32 40 20 34 8 C30 16 28 28 26 40 Z"
        fill="#EBA8BE"
        stroke="#B83B64"
        strokeWidth="1.2"
      />
      {/* Inner tall petal */}
      <path
        d="M26 40 C22 26 22 12 26 2 C30 12 30 26 26 40 Z"
        fill="#DF7B9A"
        stroke="#992B50"
        strokeWidth="1.2"
      />
      {/* Golden Pistil Core */}
      <circle cx="26" cy="24" r="3.5" fill="#F5C75B" stroke="#E09F3E" strokeWidth="1" />
      <circle cx="26" cy="24" r="1.5" fill="#FFF9F5" />
    </svg>
  </div>
);

/**
 * Traditional Genda Phool (Marigold) Garland Blossom
 */
const GendaBlossom: React.FC<{ size?: 'sm' | 'md' }> = ({ size = 'sm' }) => (
  <div className="relative flex items-center justify-center select-none">
    <div
      className={`rounded-full bg-gradient-to-tr from-marigold-500 via-marigold-400 to-amber-200 border border-marigold-600 shadow-xs flex items-center justify-center ${
        size === 'md' ? 'w-6 h-6' : 'w-4 h-4'
      }`}
    >
      <div className="w-2 h-2 rounded-full bg-marigold-600/70" />
    </div>
  </div>
);

export const SectionItineraryJourney: React.FC = () => {
  const { itinerary } = WEDDING_DATA;
  const containerRef = useRef<HTMLDivElement>(null);

  // Track scroll position within this specific section
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 70%', 'end 70%'],
  });

  // Smooth physics spring for the traveling lotus
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 24,
    restDelta: 0.001,
  });

  // Map progress to vertical percentage along the genda maala
  const lotusTop = useTransform(smoothProgress, [0, 1], ['0%', '98%']);

  return (
    <section
      id="itinerary"
      ref={containerRef}
      className="py-20 md:py-28 px-4 bg-gradient-to-b from-cream-100 via-blush-50/40 to-cream-100 relative overflow-hidden"
    >
      {/* Background floral ambience */}
      <div className="absolute inset-0 pointer-events-none opacity-30 bg-[radial-gradient(#F5C75B_1px,transparent_1px)] [background-size:28px_28px]" />

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16 md:mb-20">
          <GlideIn direction="up" distance={30}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 border border-blush-200 shadow-xs text-xs font-sans font-semibold text-blush-600 tracking-widest uppercase mb-4">
              <Sparkles className="w-3.5 h-3.5 text-marigold-500" />
              <span>॥ उत्सव यात्रा · Ceremony Itinerary ॥</span>
              <Sparkles className="w-3.5 h-3.5 text-marigold-500" />
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal tracking-tight">
              Two Days of Himalayan Celebrations
            </h2>

            <p className="text-sm md:text-base font-serif italic text-charcoal-soft mt-3 max-w-xl mx-auto">
              "Follow the sacred genda maala path as our celebrations unfold amidst mountain breezes and forest echoes."
            </p>
          </GlideIn>
        </div>

        {/* =========================================================================
            GENDA MAALA VERTICAL TIMELINE WITH TRAVELING LOTUS CURSOR
            A central marigold garland with blooming lotus traveling as you scroll
            ========================================================================= */}
        <div className="relative">
          {/* Central Genda Maala Spine (Desktop: Center; Mobile: Left aligned at 24px) */}
          <div className="absolute top-6 bottom-6 left-6 md:left-1/2 -translate-x-1/2 w-8 flex flex-col items-center justify-between pointer-events-none z-10">
            {/* Continuous Marigold Garland Vine Line */}
            <div className="absolute inset-y-0 w-1.5 bg-gradient-to-b from-marigold-400 via-marigold-500 to-amber-600 rounded-full shadow-inner opacity-80" />

            {/* Repeating Genda Flower nodes along the garland */}
            {Array.from({ length: 28 }).map((_, i) => (
              <GendaBlossom key={i} size={i % 4 === 0 ? 'md' : 'sm'} />
            ))}

            {/* TRAVELING LOTUS CURSOR (Smoothly glides down as you scroll) */}
            <motion.div
              style={{ top: lotusTop }}
              className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 z-30"
            >
              <BloomingLotus />
            </motion.div>
          </div>

          {/* =========================================================================
              CEREMONY EVENT CARDS ON EACH SIDE
              Alternating left/right on desktop; stacked on mobile
              ========================================================================= */}
          <div className="space-y-12 md:space-y-20 relative z-20">
            {itinerary.map((ceremony, index) => {
              const isEven = index % 2 === 0; // Even: Left side on desktop, Odd: Right side

              return (
                <div
                  key={ceremony.id}
                  className={`relative flex flex-col md:flex-row items-center ${
                    isEven ? 'md:flex-row' : 'md:flex-row-reverse'
                  }`}
                >
                  {/* Card Container (46% width on desktop to leave room for central maala) */}
                  <div className="w-full pl-14 md:pl-0 md:w-[46%]">
                    <GlideIn
                      direction={isEven ? 'right' : 'left'}
                      distance={40}
                      delay={0.15}
                    >
                      <div className="p-6 sm:p-7 rounded-3xl bg-white/95 border-2 border-blush-200/90 shadow-xl hover:shadow-2xl transition-all duration-300 relative overflow-hidden group">
                        {/* Top Header: Day & Hindi Title */}
                        <div className="flex items-center justify-between border-b border-blush-100 pb-2.5 mb-3.5">
                          <span className="text-[11px] sm:text-xs font-sans font-bold tracking-widest uppercase text-marigold-600 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-marigold-500 animate-pulse" />
                            {ceremony.dayDate} · {ceremony.dayNumber}
                          </span>
                          <span className="text-xs sm:text-sm font-devanagari font-bold text-blush-600">
                            {ceremony.hindiTitle}
                          </span>
                        </div>

                        {/* Ceremony Title & Icon */}
                        <div className="flex items-center gap-2.5 mb-1.5">
                          <div className="w-8 h-8 rounded-full bg-cream-100 border border-blush-300 flex items-center justify-center shrink-0">
                            {getCeremonyIcon(ceremony.icon)}
                          </div>
                          <h3 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal tracking-tight">
                            {ceremony.name}
                          </h3>
                        </div>

                        {/* Subtitle */}
                        <p className="text-xs sm:text-sm font-serif italic text-charcoal-soft mb-4">
                          "{ceremony.subTitle}"
                        </p>

                        {/* Timings, Venue Courtyard & Dress Code */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4 text-xs font-sans">
                          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-cream-50 border border-marigold-200/60">
                            <Clock className="w-3.5 h-3.5 text-marigold-600 shrink-0" />
                            <div>
                              <span className="font-bold text-charcoal block">Timing</span>
                              <span className="text-charcoal-muted text-[11px]">{ceremony.time}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-cream-50 border border-blush-200/60">
                            <MapPin className="w-3.5 h-3.5 text-blush-500 shrink-0" />
                            <div>
                              <span className="font-bold text-charcoal block">Courtyard</span>
                              <span className="text-charcoal-muted text-[11px] line-clamp-1">{ceremony.venueArea}</span>
                            </div>
                          </div>
                        </div>

                        {/* Dress Code Tag */}
                        <div className="flex items-start gap-2 p-2.5 rounded-xl bg-blush-50/70 border border-blush-200 text-xs font-sans mb-4">
                          <Shirt className="w-3.5 h-3.5 text-blush-600 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-blush-700 block text-[11px]">Recommended Attire</span>
                            <span className="text-charcoal-soft text-[11px]">{ceremony.dressCode}</span>
                          </div>
                        </div>

                        {/* Ceremony Description */}
                        <p className="text-xs sm:text-sm font-sans text-charcoal-soft leading-relaxed mb-5">
                          {ceremony.description}
                        </p>

                        {/* =========================================================================
                            WATERCOLOR ANIMATION / GRAPHIC PLACEHOLDER
                            Positioned directly below the description of each event
                            ========================================================================= */}
                        <div className="rounded-2xl overflow-hidden border-2 border-dashed border-marigold-300/80 bg-gradient-to-br from-blush-50/80 via-cream-50 to-amber-50/80 p-4 sm:p-5 text-center relative shadow-inner">
                          {ceremony.watercolorGraphicUrl ? (
                            <img
                              src={ceremony.watercolorGraphicUrl}
                              alt={`${ceremony.name} Watercolor Graphic`}
                              className="w-full h-40 sm:h-48 object-cover rounded-xl"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center py-2 sm:py-3">
                              <div className="w-12 h-12 rounded-full bg-white/90 border border-marigold-300 flex items-center justify-center text-xl mb-2 shadow-xs">
                                🌸
                              </div>
                              <p className="text-xs font-sans font-bold text-charcoal tracking-wider uppercase">
                                [Watercolor {ceremony.name} Animation Slot]
                              </p>
                              <p className="text-[11px] font-serif italic text-charcoal-muted mt-1 max-w-xs">
                                Ready for your custom watercolor animation & graphic upload
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Ceremony Vibes Tags */}
                        <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-blush-100">
                          {ceremony.vibes.map((vibe, vIdx) => (
                            <span
                              key={vIdx}
                              className="px-2.5 py-0.5 rounded-full bg-cream-100 text-[10px] sm:text-[11px] font-sans font-medium text-charcoal-soft border border-marigold-200/50"
                            >
                              ✨ {vibe}
                            </span>
                          ))}
                        </div>
                      </div>
                    </GlideIn>
                  </div>

                  {/* Empty spacer for the alternating column on desktop */}
                  <div className="hidden md:block md:w-[46%]" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
