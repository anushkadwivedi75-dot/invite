import React from 'react';
import { motion } from 'framer-motion';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { JharokhaArch } from '@/components/motifs/JharokhaArch';
import { RotatingSeal } from '@/components/motifs/RotatingSeal';
import { HimalayanMountains } from '@/components/motifs/HimalayanMountains';
import { MediaPlaceholder } from '@/components/motifs/MediaPlaceholder';
import { DiyaMotif } from '@/components/motifs/DiyaMotif';
import { ChevronDown, MapPin, Sparkles } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const { couple, eventDate, venue, mediaPlaceholders } = WEDDING_DATA;

  return (
    <section className="relative min-h-screen flex flex-col justify-between pt-16 md:pt-24 pb-8 overflow-hidden bg-gradient-to-b from-cream-100 via-blush-50/40 to-cream-100">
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

      {/* Header Eyebrow */}
      <div className="relative z-10 max-w-4xl mx-auto text-center px-4">
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cream-50/90 border border-blush-200 shadow-sm text-xs md:text-sm font-sans font-semibold text-blush-600 tracking-widest uppercase mb-4"
        >
          <Sparkles className="w-3.5 h-3.5 text-marigold-500" />
          <span>पहाड़ों की वादियों में · The Himalayan Celebration</span>
          <Sparkles className="w-3.5 h-3.5 text-marigold-500" />
        </motion.div>

        {/* F.R.I.E.N.D.S. Style Subheader */}
        <p className="text-xs md:text-sm font-sans font-bold tracking-[0.2em] text-marigold-600 uppercase mb-2">
          {couple.friendsThemeTitle}
        </p>

        {/* Big Editorial Couple Names */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-serif font-bold text-charcoal tracking-tight">
          {couple.bride.firstName}
          <span className="font-serif italic font-normal text-blush-500 mx-3">&</span>
          {couple.groom.firstName}
        </h1>

        {/* Devanagari Auspicious Line */}
        <p className="text-lg md:text-2xl font-devanagari text-blush-700/90 mt-2">
          ॥ शुभ विवाह महोत्सव · जिम कॉर्बेट राष्ट्रीय उद्यान ॥
        </p>

        {/* Venue Badge */}
        <div className="inline-flex items-center gap-2 mt-4 text-xs md:text-sm text-charcoal-muted font-sans font-medium bg-white/70 backdrop-blur-sm px-4 py-1.5 rounded-full border border-marigold-200">
          <MapPin className="w-3.5 h-3.5 text-blush-500" />
          <span>{venue.name}, {venue.city}, {venue.state}</span>
          <span className="text-marigold-400">·</span>
          <span>{eventDate.displayDates}</span>
        </div>
      </div>

      {/* Centerpiece: Floral Jharokha Arch with Rotating Seal */}
      <div className="relative z-10 max-w-2xl w-full mx-auto px-4 my-8 md:my-10">
        {/* Rotating Himalayan Seal (Positioned to overlap top-right corner) */}
        <div className="absolute -top-10 -right-2 md:-right-8 z-30">
          <RotatingSeal size={120} />
        </div>

        <JharokhaArch className="w-full">
          {/* Hero Mountain Illustration Slot */}
          <MediaPlaceholder
            label={mediaPlaceholders.heroMountainIllustrationLabel}
            sublabel="Dreamy mountain resort centerpiece framed by sal forests, Kumaon ridges, and floating mist"
            aspectRatio="aspect-[16/10]"
            imageUrl={mediaPlaceholders.heroMountainIllustration}
            alt="Vaishali and Rishabh Mountain Wedding"
          />

          {/* Aesthetic Tagline beneath arch */}
          <div className="text-center mt-5 px-4">
            <p className="text-xs md:text-sm font-serif italic text-charcoal-soft max-w-md mx-auto">
              "{venue.aestheticNotes}"
            </p>
          </div>
        </JharokhaArch>
      </div>

      {/* Pulsing Scroll Cue */}
      <div className="relative z-10 text-center pb-4">
        <a
          href="#invitation"
          className="inline-flex flex-col items-center gap-1 text-[11px] font-sans font-bold tracking-[0.25em] text-charcoal-muted hover:text-blush-600 transition-colors uppercase"
        >
          <span>OUR FOREVER BEGINS</span>
          <ChevronDown className="w-4 h-4 animate-bounce text-blush-500" />
        </a>
      </div>
    </section>
  );
};
