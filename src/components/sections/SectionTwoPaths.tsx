import React from 'react';
import { motion } from 'framer-motion';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { AipanBorder } from '@/components/motifs/AipanBorder';
import { DiyaMotif } from '@/components/motifs/DiyaMotif';
import { Heart, Compass, Sparkles } from 'lucide-react';
import { GlideIn } from '@/components/animations/GlideIn';

export const SectionTwoPaths: React.FC = () => {
  const { couple, venue } = WEDDING_DATA;

  return (
    <section id="invitation" className="relative py-20 md:py-28 px-4 bg-cream-100 overflow-hidden">
      {/* Background Aipan Border Top & Bottom */}
      <AipanBorder className="opacity-40 mb-10" />

      {/* Scavenger Hunt Diya #2 */}
      <div className="absolute top-12 left-6 md:left-12 z-20">
        <DiyaMotif
          scavengerId="diya-story"
          name="Pine Trail Pinecone Diya"
          size="sm"
        />
      </div>

      <div className="max-w-4xl mx-auto text-center">
        {/* Section Header with F.R.I.E.N.D.S. styling */}
        <GlideIn direction="up" distance={30}>
          <p className="text-xs md:text-sm font-sans font-bold tracking-[0.25em] text-blush-600 uppercase mb-2">
            01 / WITH GRATEFUL HEARTS
          </p>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal tracking-tight">
            Two Hearts, One Mountain Home
          </h2>

          <p className="text-sm md:text-base font-serif italic text-charcoal-soft mt-3 max-w-xl mx-auto">
            "Made complete by your love, laughter, and lifelong blessings."
          </p>
        </GlideIn>

        <AipanBorder variant="divider" />

        {/* Narrative editorial paragraph */}
        <GlideIn direction="up" distance={40} delay={0.15}>
          <div className="bg-cream-50/80 backdrop-blur-sm p-6 md:p-8 rounded-3xl border border-blush-200/80 shadow-md max-w-2xl mx-auto mb-14 text-charcoal leading-relaxed font-sans text-sm md:text-base">
            <p className="mb-4">
              Together with our beloved parents, we invite you to step away from the rush of the plains and join us in the serene foothills of Uttarakhand.
            </p>
            <p className="text-charcoal-soft text-xs md:text-sm italic">
              Where the murmurs of the Kosi River meet crisp pine breezes, we take our sacred vows under the winter Himalayan sky.
            </p>
          </div>
        </GlideIn>

        {/* Split Cards: Bride & Groom Hometowns Converging */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative items-center max-w-3xl mx-auto">
          {/* Central Converging Heart Indicator */}
          <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-cream-50 border-2 border-blush-400 shadow-lg items-center justify-center text-blush-500">
            <motion.div
              initial={{ scale: 0, rotate: -30 }}
              whileInView={{ scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
            >
              <Heart className="w-5 h-5 fill-blush-300 stroke-blush-600 animate-pulse" />
            </motion.div>
          </div>

          {/* Bride Card (Glides in from the Left) */}
          <GlideIn direction="right" distance={70} delay={0.2} duration={0.9}>
            <motion.div
              whileHover={{ y: -6, scale: 1.02 }}
              transition={{ duration: 0.3 }}
              className="p-6 md:p-8 rounded-3xl bg-gradient-to-b from-blush-50 to-cream-50 border border-blush-200 shadow-md text-left relative overflow-hidden h-full"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-blush-200/40 rounded-bl-full pointer-events-none"></div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blush-100 border border-blush-200 text-[11px] font-semibold text-blush-700 tracking-wider uppercase mb-4">
                <Sparkles className="w-3 h-3 text-marigold-500" />
                The Bride
              </div>

              <h3 className="text-2xl md:text-3xl font-serif font-bold text-charcoal">
                {couple.bride.fullName}
              </h3>
              <p className="text-xs font-devanagari text-blush-600 font-semibold mt-0.5">
                {couple.bride.hindiName}
              </p>
              <p className="text-xs sm:text-[13px] font-sans text-charcoal mt-1.5">
                <span className="font-serif italic font-semibold text-blush-600 text-sm">Daughter of </span>
                <span className="font-medium text-charcoal">Smt. Ranju Shukla & Shri Satish Shukla</span>
              </p>

              <div className="mt-4 pt-4 border-t border-blush-200/60 flex items-center gap-2 text-xs font-medium text-kumaon-pine">
                <Compass className="w-4 h-4 text-marigold-500" />
                <span>{couple.bride.hometown}</span>
              </div>

              <p className="text-xs text-charcoal-muted mt-2 italic">
                "{couple.bride.hometownTagline}"
              </p>
              <p className="text-xs text-charcoal-soft mt-3 font-sans">
                {couple.bride.shortBio}
              </p>
            </motion.div>
          </GlideIn>

          {/* Groom Card (Glides in from the Right) */}
          <GlideIn direction="left" distance={70} delay={0.2} duration={0.9}>
            <motion.div
              whileHover={{ y: -6, scale: 1.02 }}
              transition={{ duration: 0.3 }}
              className="p-6 md:p-8 rounded-3xl bg-gradient-to-b from-marigold-50/60 to-cream-50 border border-marigold-200 shadow-md text-left relative overflow-hidden h-full"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-marigold-200/40 rounded-bl-full pointer-events-none"></div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-marigold-100 border border-marigold-200 text-[11px] font-semibold text-marigold-700 tracking-wider uppercase mb-4">
                <Sparkles className="w-3 h-3 text-blush-500" />
                The Groom
              </div>

              <h3 className="text-2xl md:text-3xl font-serif font-bold text-charcoal">
                {couple.groom.fullName}
              </h3>
              <p className="text-xs font-devanagari text-marigold-700 font-semibold mt-0.5">
                {couple.groom.hindiName}
              </p>
              <p className="text-xs sm:text-[13px] font-sans text-charcoal mt-1.5">
                <span className="font-serif italic font-semibold text-marigold-700 text-sm">Son of </span>
                <span className="font-medium text-charcoal">Smt. Ruchi Agarwal & Shri Sudhir Agarwal</span>
              </p>

              <div className="mt-4 pt-4 border-t border-marigold-200/60 flex items-center gap-2 text-xs font-medium text-kumaon-pine">
                <Compass className="w-4 h-4 text-blush-500" />
                <span>{couple.groom.hometown}</span>
              </div>

              <p className="text-xs text-charcoal-muted mt-2 italic">
                "{couple.groom.hometownTagline}"
              </p>
              <p className="text-xs text-charcoal-soft mt-3 font-sans">
                {couple.groom.shortBio}
              </p>
            </motion.div>
          </GlideIn>
        </div>

        {/* Convergence Pin at Virasat Resort */}
        <GlideIn direction="up" distance={30} delay={0.4}>
          <div className="mt-8 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/90 border border-blush-300 shadow-sm text-xs md:text-sm text-charcoal">
            <span className="w-2 h-2 rounded-full bg-kumaon-pine animate-ping"></span>
            <span className="font-semibold text-kumaon-pine font-sans">Converging at:</span>
            <span className="font-serif italic font-bold text-blush-600">{venue.name}, {venue.resortSubname}</span>
          </div>
        </GlideIn>
      </div>

      <AipanBorder className="opacity-40 mt-14" />
    </section>
  );
};
