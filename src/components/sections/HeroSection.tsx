import React from 'react';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { JharokhaArch } from '@/components/motifs/JharokhaArch';
import { RotatingSeal } from '@/components/motifs/RotatingSeal';
import { HimalayanMountains } from '@/components/motifs/HimalayanMountains';
import { MediaPlaceholder } from '@/components/motifs/MediaPlaceholder';
import { DiyaMotif } from '@/components/motifs/DiyaMotif';
import { ChevronDown, Compass, Sparkles } from 'lucide-react';
import { GlideIn } from '@/components/animations/GlideIn';

export const HeroSection: React.FC = () => {
  const { couple, venue, mediaPlaceholders } = WEDDING_DATA;

  return (
    <section id="invitation" className="relative min-h-screen flex flex-col justify-between pt-16 md:pt-24 pb-8 overflow-hidden bg-gradient-to-b from-cream-100 via-blush-50/40 to-cream-100">
      {/* Background Mountain silhouettes with mist */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <HimalayanMountains className="w-full absolute bottom-0 opacity-80" showMist={true} />
      </div>

      {/* Floating subtle corner diya for Scavenger Hunt item #1 */}
      <div className="absolute top-20 right-6 md:right-12 z-30">
        <DiyaMotif
          scavengerId="diya-hero"
          name="Resort Sun Diya"
          size="md"
        />
      </div>

      {/* Header Eyebrow & Couple Display */}
      <div className="relative z-10 max-w-4xl mx-auto text-center px-4">
        <GlideIn direction="down" distance={30} delay={0.1}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cream-50/90 border border-blush-200 shadow-sm text-xs md:text-sm font-sans font-semibold text-blush-600 tracking-widest uppercase mb-4">
            <Sparkles className="w-3.5 h-3.5 text-marigold-500" />
            <span>पहाड़ों की वादियों में · The Himalayan Celebration</span>
            <Sparkles className="w-3.5 h-3.5 text-marigold-500" />
          </div>
        </GlideIn>

        {/* F.R.I.E.N.D.S. Style Subheader */}
        <GlideIn direction="up" distance={25} delay={0.2}>
          <p className="text-xs md:text-sm font-sans font-bold tracking-[0.2em] text-marigold-600 uppercase mb-2">
            {couple.friendsThemeTitle}
          </p>
        </GlideIn>

        {/* Devanagari Auspicious Line */}
        <GlideIn direction="up" distance={25} delay={0.25}>
          <p className="text-lg md:text-2xl font-devanagari text-blush-700/90 mt-1 mb-5">
            ॥ शुभ विवाह महोत्सव · जिम कॉर्बेट राष्ट्रीय उद्यान ॥
          </p>
        </GlideIn>

        {/* Bride & Groom in Styled Decorative Boxes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 relative items-center max-w-3xl mx-auto my-5 sm:my-7">
          {/* Central Converging Ampersand / Heart Indicator */}
          <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-cream-50 border-2 border-blush-400 shadow-lg items-center justify-center text-blush-600 font-serif italic font-bold text-xl">
            &
          </div>

          {/* Bride Card Box */}
          <GlideIn direction="right" distance={35} delay={0.3} duration={0.85}>
            <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-blush-50 via-cream-50/95 to-cream-50 border border-blush-200/90 shadow-md text-center md:text-left relative overflow-hidden backdrop-blur-sm group hover:shadow-lg transition-all duration-300">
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

              <div className="mt-3.5 pt-3.5 border-t border-blush-200/60 flex items-center justify-center md:justify-start gap-1.5 text-xs font-medium text-kumaon-pine">
                <Compass className="w-3.5 h-3.5 text-marigold-500 shrink-0" />
                <span>{couple.bride.hometown}</span>
              </div>
            </div>
          </GlideIn>

          {/* Groom Card Box */}
          <GlideIn direction="left" distance={35} delay={0.3} duration={0.85}>
            <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-marigold-50/60 via-cream-50/95 to-cream-50 border border-marigold-200/90 shadow-md text-center md:text-left relative overflow-hidden backdrop-blur-sm group hover:shadow-lg transition-all duration-300">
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

              <div className="mt-3.5 pt-3.5 border-t border-marigold-200/60 flex items-center justify-center md:justify-start gap-1.5 text-xs font-medium text-kumaon-pine">
                <Compass className="w-3.5 h-3.5 text-blush-500 shrink-0" />
                <span>{couple.groom.hometown}</span>
              </div>
            </div>
          </GlideIn>
        </div>
      </div>

      {/* Centerpiece: Floral Jharokha Arch with Rotating Seal */}
      <div className="relative z-10 max-w-2xl w-full mx-auto px-4 my-8 md:my-10">
        {/* Rotating Himalayan Seal (Positioned to overlap top-right corner) */}
        <div className="absolute -top-10 -right-2 md:-right-8 z-30">
          <GlideIn direction="left" distance={40} delay={0.65}>
            <RotatingSeal size={120} />
          </GlideIn>
        </div>

        <GlideIn direction="scale" distance={40} delay={0.35} duration={0.95}>
          <JharokhaArch className="w-full">
            {/* Hero Mountain Illustration Slot */}
            <MediaPlaceholder
              label={mediaPlaceholders.heroMountainIllustrationLabel}
              sublabel="Dreamy mountain resort centerpiece framed by sal forests, Kumaon ridges, and floating mist"
              aspectRatio="aspect-[16/10]"
              imageUrl={mediaPlaceholders.heroMountainIllustration}
              alt="Vaishali Shukla and Rishabh Agrawal Mountain Wedding"
            />

            {/* Aesthetic Tagline beneath arch */}
            <div className="text-center mt-5 px-4">
              <p className="text-xs md:text-sm font-serif italic text-charcoal-soft max-w-md mx-auto">
                "{venue.aestheticNotes}"
              </p>
            </div>
          </JharokhaArch>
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
