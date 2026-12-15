import React from 'react';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { Heart } from 'lucide-react';
import { GlideIn } from '@/components/animations/GlideIn';

export const SectionClosingCredits: React.FC = () => {
  const { endCredits, couple, venue, eventDate } = WEDDING_DATA;

  return (
    <footer className="relative bg-gradient-to-b from-[#3A2229] via-[#2A1E22] to-[#1A1114] text-cream-50 pt-24 sm:pt-28 pb-24 px-4 overflow-hidden">
      {/* Smooth top transition blending gently from cream-100 Wishes section into deep royal burgundy */}
      <div className="absolute top-0 inset-x-0 h-16 sm:h-20 bg-gradient-to-b from-cream-100 to-transparent pointer-events-none" />

      {/* Background starlight / particle ambience */}
      <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(#FDE6A8_1px,transparent_1px)] [background-size:28px_28px]" />

      <div className="max-w-4xl mx-auto text-center relative z-10">
        {/* Royal Monogram Seal - Prominently Displayed */}
        <GlideIn direction="scale" distance={30}>
          <div className="w-28 h-28 sm:w-40 sm:h-40 md:w-48 md:h-48 mx-auto mb-6 sm:mb-8 flex items-center justify-center filter drop-shadow-[0_6px_24px_rgba(253,230,168,0.35)] hover:scale-105 transition-transform duration-300">
            <img
              src="/images/rv-royal-logo.png"
              alt="Vaishali & Rishabh Royal RV Monogram"
              className="w-full h-full object-contain"
            />
          </div>
        </GlideIn>

        {/* Devanagari Auspicious Farewell */}
        <GlideIn direction="up" distance={25} delay={0.15}>
          <p className="text-xs sm:text-base font-devanagari text-marigold-300 tracking-[0.14em] sm:tracking-[0.2em] mb-3">
            ॥ फिर मिलेंगे · धन्यवाद · Until We Meet In The Mountains ॥
          </p>
        </GlideIn>

        {/* Main Outro Couple Statement (Harmonized luminous ivory & butter gold on deep espresso-maroon) */}
        <GlideIn direction="up" distance={30} delay={0.25}>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-serif font-bold text-cream-50 tracking-tight leading-tight">
            With Love,
            <span className="block mt-2 text-marigold-200">
              {couple.bride.fullName} & {couple.groom.fullName}
            </span>
          </h2>

          <p className="font-serif italic text-sm sm:text-lg md:text-xl text-cream-200/95 mt-4 max-w-xl mx-auto px-2">
            "Two hearts. One home. A lifetime of beautiful mountain beginnings."
          </p>

          <p className="font-sans text-[11px] sm:text-sm font-semibold tracking-wider sm:tracking-widest uppercase text-blush-200 mt-3 mb-10 sm:mb-12">
            {eventDate.displayDates} · {venue.name}, {venue.state}
          </p>
        </GlideIn>

        {/* Multilingual Cultural Blessings Strip (High-contrast glass pill on dark ground) */}
        <GlideIn direction="up" distance={20} delay={0.35}>
          <div className="py-2.5 sm:py-3 px-4 sm:px-6 rounded-2xl sm:rounded-full bg-white/10 backdrop-blur-sm border border-marigold-200/25 inline-flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-[11px] sm:text-xs font-devanagari font-medium text-cream-50 tracking-wider mb-10 sm:mb-14 max-w-full">
            <span>नमस्ते</span>
            <span className="text-marigold-300 font-sans">✦</span>
            <span className="font-sans">Welcome</span>
            <span className="text-marigold-300 font-sans">✦</span>
            <span>पैलाग (Kumaoni)</span>
            <span className="text-marigold-300 font-sans">✦</span>
            <span>सत श्री अकाल</span>
            <span className="text-marigold-300 font-sans">✦</span>
            <span>खम्मा घणी</span>
            <span className="text-marigold-300 font-sans">✦</span>
            <span>प्रणाम</span>
          </div>
        </GlideIn>

        {/* Clean, Boundless Movie-Style Credits (Harmonious contrast on dark ground) */}
        <GlideIn direction="up" distance={30} delay={0.45}>
          <div className="border-t border-marigold-200/20 pt-10 sm:pt-12 max-w-2xl mx-auto space-y-5 text-center text-xs font-sans">
            <p className="text-[10px] uppercase tracking-[0.35em] font-bold text-marigold-300">
              ✦ PRODUCTION CREDITS ✦
            </p>

            <div>
              <span className="text-blush-200/75 uppercase text-[10px] tracking-widest block">Starring</span>
              <p className="text-sm font-serif font-bold text-cream-50 mt-0.5">{endCredits.starring}</p>
            </div>

            <div>
              <span className="text-blush-200/75 uppercase text-[10px] tracking-widest block">Directed By</span>
              <p className="text-sm font-serif font-bold text-cream-50 mt-0.5">{endCredits.directedBy}</p>
            </div>

            <div>
              <span className="text-blush-200/75 uppercase text-[10px] tracking-widest block">Filmed On Location</span>
              <p className="text-sm font-serif font-bold text-cream-50 mt-0.5">{endCredits.filmedOnLocation}</p>
            </div>

            <div>
              <span className="text-blush-200/75 uppercase text-[10px] tracking-widest block">Weather Forecast</span>
              <p className="text-xs font-serif italic text-cream-200/85 mt-0.5">{endCredits.weatherForecast}</p>
            </div>

            <div className="pt-4 border-t border-white/10">
              <span className="text-blush-200/75 uppercase text-[10px] tracking-widest block">Written &amp; Produced By</span>
              <p className="text-base font-serif font-bold text-marigold-200 mt-0.5">{endCredits.writtenAndProducedBy}</p>
            </div>

            <p className="text-[11px] text-cream-200/80 italic pt-1">
              "{endCredits.specialThanks}"
            </p>

            <div className="pt-8 text-[11px] text-cream-200/75 flex items-center justify-center gap-1.5 flex-wrap">
              <span>Crafted with</span>
              <Heart className="w-3.5 h-3.5 text-blush-300 fill-blush-300" />
              <span>for {couple.bride.fullName} &amp; {couple.groom.fullName} · Jim Corbett 2027</span>
            </div>

            <div className="pt-3 text-[11px] font-sans text-cream-200/80 flex items-center justify-center gap-x-2.5 gap-y-1 flex-wrap">
              <span>Created by: Anushka Dwivedi</span>
              <span className="text-marigold-300/60">·</span>
              <a
                href="mailto:anushkadwivedi75@gmail.com"
                className="underline decoration-marigold-300/50 underline-offset-2 hover:text-marigold-200 transition-colors"
              >
                anushkadwivedi75@gmail.com
              </a>
            </div>
          </div>
        </GlideIn>
      </div>
    </footer>
  );
};
