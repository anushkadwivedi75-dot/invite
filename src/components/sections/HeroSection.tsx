import React from 'react';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { JharokhaArch } from '@/components/motifs/JharokhaArch';
import { RotatingSeal } from '@/components/motifs/RotatingSeal';
import { HimalayanMountains } from '@/components/motifs/HimalayanMountains';
import { MandapLiveArtwork } from '@/components/motifs/MandapLiveArtwork';
import { DiyaMotif } from '@/components/motifs/DiyaMotif';
import { ChevronDown, Compass, Sparkles } from 'lucide-react';
import { GlideIn } from '@/components/animations/GlideIn';

export const HeroSection: React.FC = () => {
  const { couple, venue } = WEDDING_DATA;

  return (
    <section id="invitation" className="relative min-h-screen flex flex-col justify-between pt-12 sm:pt-16 md:pt-24 pb-8 overflow-hidden bg-gradient-to-b from-cream-100 via-blush-50/40 to-cream-100">
      {/* Background Mountain silhouettes with mist */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <HimalayanMountains className="w-full absolute bottom-0 opacity-80" showMist={true} />
      </div>

      {/* Floating subtle corner diya for Scavenger Hunt item #1 */}
      <div className="absolute top-3 right-3 sm:top-8 sm:right-6 md:top-16 md:right-12 z-30">
        <DiyaMotif
          scavengerId="diya-hero"
          name="Resort Sun Diya"
          size="md"
        />
      </div>

      {/* Header Eyebrow & Couple Display */}
      <div className="relative z-10 max-w-4xl mx-auto text-center px-4 w-full">
        {/* F.R.I.E.N.D.S. Style Subheader */}
        <GlideIn direction="up" distance={25} delay={0.15}>
          <p className="text-[11px] sm:text-xs md:text-sm font-sans font-bold tracking-[0.16em] sm:tracking-[0.2em] text-marigold-600 uppercase mb-2 px-6 sm:px-0">
            {couple.friendsThemeTitle}
          </p>
        </GlideIn>

        {/* Devanagari Auspicious Line */}
        <GlideIn direction="up" distance={25} delay={0.25}>
          <p className="text-base sm:text-lg md:text-2xl font-devanagari text-blush-700/90 mt-1 mb-5">
            ॥ शुभ विवाह महोत्सव · जिम कॉर्बेट राष्ट्रीय उद्यान ॥
          </p>
        </GlideIn>

        {/* Bride & Groom in Styled Decorative Boxes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 md:gap-8 relative items-stretch max-w-3xl mx-auto my-5 sm:my-7">
          {/* Central Converging Ampersand / Heart Indicator on Tablet/Desktop */}
          <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-cream-50 border-2 border-blush-400 shadow-lg items-center justify-center text-blush-600 font-serif italic font-bold text-lg lg:text-xl">
            &
          </div>

          {/* Bride Card Box */}
          <GlideIn direction="right" distance={30} delay={0.3} duration={0.85}>
            <div className="h-full p-5 sm:p-6 lg:p-7 rounded-3xl bg-gradient-to-b from-blush-50 via-cream-50/95 to-cream-50 border border-blush-200/90 shadow-md text-center md:text-left relative overflow-hidden backdrop-blur-sm group hover:shadow-lg transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blush-200/40 rounded-bl-full pointer-events-none" />

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blush-100/90 border border-blush-200 text-[11px] font-semibold text-blush-700 tracking-wider uppercase mb-3 shadow-xs">
                <Sparkles className="w-3 h-3 text-marigold-500" />
                The Bride
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-charcoal tracking-tight">
                {couple.bride.fullName}
              </h2>
              <p className="text-sm font-devanagari text-blush-600 font-semibold mt-1">
                {couple.bride.hindiFullName || couple.bride.hindiName}
              </p>

              {/* Daughter of Satish Shukla & Ranju Shukla */}
              <p className="mt-2.5 text-xs sm:text-[13px] font-sans text-charcoal-soft leading-relaxed">
                <span className="font-serif italic font-semibold text-blush-600 text-sm sm:text-base">Daughter of </span>
                <span className="font-medium text-charcoal">Smt. Ranju Shukla</span>
                <span className="text-blush-500 font-serif italic mx-1">&</span>
                <span className="font-medium text-charcoal">Shri Satish Shukla</span>
              </p>

              <div className="mt-3.5 pt-3.5 border-t border-blush-200/60 flex items-center justify-center md:justify-start gap-1.5 text-xs font-medium text-kumaon-pine">
                <Compass className="w-3.5 h-3.5 text-marigold-500 shrink-0" />
                <span>{couple.bride.hometown}</span>
              </div>
            </div>
          </GlideIn>

          {/* Mobile-only uniting Ampersand badge between cards */}
          <div className="flex md:hidden items-center justify-center -my-2 z-20">
            <div className="w-9 h-9 rounded-full bg-cream-50 border-2 border-blush-400 shadow-md flex items-center justify-center text-blush-600 font-serif italic font-bold text-base">
              &
            </div>
          </div>

          {/* Groom Card Box */}
          <GlideIn direction="left" distance={30} delay={0.3} duration={0.85}>
            <div className="h-full p-5 sm:p-6 lg:p-7 rounded-3xl bg-gradient-to-b from-marigold-50/60 via-cream-50/95 to-cream-50 border border-marigold-200/90 shadow-md text-center md:text-left relative overflow-hidden backdrop-blur-sm group hover:shadow-lg transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-marigold-200/40 rounded-bl-full pointer-events-none" />

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-marigold-100/90 border border-marigold-200 text-[11px] font-semibold text-marigold-700 tracking-wider uppercase mb-3 shadow-xs">
                <Sparkles className="w-3 h-3 text-blush-500" />
                The Groom
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-charcoal tracking-tight">
                {couple.groom.fullName}
              </h2>
              <p className="text-sm font-devanagari text-marigold-700 font-semibold mt-1">
                {couple.groom.hindiFullName || couple.groom.hindiName}
              </p>

              {/* Son of Sudhir Agarwal & Ruchi Agarwal */}
              <p className="mt-2.5 text-xs sm:text-[13px] font-sans text-charcoal-soft leading-relaxed">
                <span className="font-serif italic font-semibold text-marigold-700 text-sm sm:text-base">Son of </span>
                <span className="font-medium text-charcoal">Smt. Ruchi Agarwal</span>
                <span className="text-marigold-600 font-serif italic mx-1">&</span>
                <span className="font-medium text-charcoal">Shri Sudhir Agarwal</span>
              </p>

              <div className="mt-3.5 pt-3.5 border-t border-marigold-200/60 flex items-center justify-center md:justify-start gap-1.5 text-xs font-medium text-kumaon-pine">
                <Compass className="w-3.5 h-3.5 text-blush-500 shrink-0" />
                <span>{couple.groom.hometown}</span>
              </div>
            </div>
          </GlideIn>
        </div>
      </div>

      {/* Centerpiece: Stylish Curved Jharokha Arch with Rotating Seal */}
      <div className="relative z-10 max-w-[340px] sm:max-w-[430px] md:max-w-[460px] w-full mx-auto px-4 my-8 md:my-10">
        {/* Prominent Royal RV Monogram Seal at Top-Right Corner */}
        <div className="absolute -top-8 right-1 sm:-top-10 sm:-right-4 md:-top-12 md:-right-10 z-30 pointer-events-none">
          <GlideIn direction="left" distance={25} delay={0.65}>
            <RotatingSeal />
          </GlideIn>
        </div>

        <GlideIn direction="scale" distance={40} delay={0.35} duration={0.95}>
          <JharokhaArch className="w-full">
            {/* Live Animated Mandap Watercolor Artwork (Fits snugly with just a little border) */}
            <MandapLiveArtwork />
          </JharokhaArch>

          {/* Aesthetic Tagline beneath arch */}
          <div className="text-center mt-4 px-4">
            <p className="text-xs md:text-sm font-serif italic text-charcoal-soft max-w-md mx-auto">
              "{venue.aestheticNotes}"
            </p>
          </div>
        </GlideIn>
      </div>

      {/* Pulsing Scroll Cue */}
      <div className="relative z-10 text-center pb-4">
        <GlideIn direction="up" distance={20} delay={0.7}>
          <a
            href="#date-reveal"
            className="inline-flex flex-col items-center gap-1 text-[11px] font-sans font-bold tracking-[0.25em] text-charcoal-muted hover:text-blush-600 transition-colors uppercase"
          >
            <span>OUR FOREVER BEGINS</span>
            <ChevronDown className="w-4 h-4 animate-bounce text-blush-500" />
          </a>
        </GlideIn>
      </div>
    </section>
  );
};
