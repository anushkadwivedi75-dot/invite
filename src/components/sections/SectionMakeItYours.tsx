import React, { useState } from 'react';
import { BoardingPassGenerator } from '@/components/interactive/BoardingPassGenerator';
import { WeddingPhotoFrame } from '@/components/interactive/WeddingPhotoFrame';
import { AipanMandalaCanvas } from '@/components/interactive/AipanMandalaCanvas';
import { useScavengerHunt } from '@/context/ScavengerHuntContext';
import { Ticket, Camera, Sparkles } from 'lucide-react';
import { AipanBorder } from '@/components/motifs/AipanBorder';
import { GlideIn } from '@/components/animations/GlideIn';

export const SectionMakeItYours: React.FC = () => {
  const [activeToy, setActiveToy] = useState<'pass' | 'photo' | 'mandala'>('pass');
  const { foundItems, totalItems, setShowModal } = useScavengerHunt();

  return (
    <section id="interactive-studio" className="py-20 md:py-28 px-4 bg-cream-100 relative">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <GlideIn direction="up" distance={30}>
            <p className="text-xs md:text-sm font-sans font-bold tracking-[0.25em] text-blush-600 uppercase mb-2">
              06 / MAKE IT YOURS · INTERACTIVE STUDIO
            </p>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal tracking-tight">
              Create Your Himalayan Memories
            </h2>

            <p className="text-sm md:text-base font-serif italic text-charcoal-soft mt-3 max-w-lg mx-auto">
              "Generate your VIP boarding pass, frame your wedding selfie, or illuminate the sacred Aipan mandala."
            </p>
          </GlideIn>

          <AipanBorder variant="divider" />
        </div>

        {/* Scavenger Hunt Mini Progress Banner */}
        <GlideIn direction="up" distance={30} delay={0.15}>
          <div className="mb-10 p-4 rounded-2xl bg-gradient-to-r from-amber-100 via-rose-50 to-marigold-100 border border-marigold-300 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🪔</span>
              <div>
                <h4 className="text-xs sm:text-sm font-sans font-bold text-charcoal">
                  Sacred Kumaon Symbols Quest ({foundItems.length}/{totalItems} Found)
                </h4>
                <p className="text-xs text-charcoal-muted">
                  5 glowing symbols are subtly hidden across this page. Collect them all to unlock the VIP Front-Row Pass!
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 rounded-xl bg-white border border-marigold-300 text-xs font-sans font-bold text-charcoal hover:bg-cream-100 transition-colors shadow-sm shrink-0"
            >
              {foundItems.length >= totalItems ? "View VIP Pass 🏆" : "View Clues"}
            </button>
          </div>
        </GlideIn>

        {/* 3-Tab Selector */}
        <GlideIn direction="up" distance={25} delay={0.25}>
          <div className="flex justify-center gap-2 p-1.5 rounded-2xl bg-cream-200/80 max-w-md mx-auto mb-8">
            <button
              onClick={() => setActiveToy('pass')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-sans font-bold transition-all ${
                activeToy === 'pass'
                  ? 'bg-white shadow text-blush-600'
                  : 'text-charcoal-soft hover:text-charcoal'
              }`}
            >
              <Ticket className="w-4 h-4" />
              <span>Boarding Pass</span>
            </button>

            <button
              onClick={() => setActiveToy('photo')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-sans font-bold transition-all ${
                activeToy === 'photo'
                  ? 'bg-white shadow text-blush-600'
                  : 'text-charcoal-soft hover:text-charcoal'
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>Photo Frame</span>
            </button>

            <button
              onClick={() => setActiveToy('mandala')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-sans font-bold transition-all ${
                activeToy === 'mandala'
                  ? 'bg-white shadow text-blush-600'
                  : 'text-charcoal-soft hover:text-charcoal'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Aipan Mandala</span>
            </button>
          </div>
        </GlideIn>

        {/* Active Tool View */}
        <GlideIn direction="scale" distance={35} delay={0.35} duration={0.9}>
          <div className="animate-fadeIn">
            {activeToy === 'pass' && <BoardingPassGenerator />}
            {activeToy === 'photo' && <WeddingPhotoFrame />}
            {activeToy === 'mandala' && <AipanMandalaCanvas />}
          </div>
        </GlideIn>
      </div>
    </section>
  );
};
