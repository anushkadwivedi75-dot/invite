import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { MediaPlaceholder } from '@/components/motifs/MediaPlaceholder';
import { Sparkles } from 'lucide-react';
import { audioEngine } from '@/utils/audioEngine';
import { GlideIn } from '@/components/animations/GlideIn';

export const MascotCard: React.FC = () => {
  const [tapCount, setTapCount] = useState<number>(0);
  const [speechIndex, setSpeechIndex] = useState<number>(0);
  const [showSpeech, setShowSpeech] = useState<boolean>(false);
  const [isBouncing, setIsBouncing] = useState<boolean>(false);

  const { mascotEasterEgg, mediaPlaceholders } = WEDDING_DATA;

  const handleDoubleTap = () => {
    setTapCount((prev) => prev + 1);

    // Trigger bounce and speech bubble
    setIsBouncing(true);
    setShowSpeech(true);
    setSpeechIndex((prev) => (prev + 1) % mascotEasterEgg.dialogues.length);

    audioEngine.playDiyaChime();

    confetti({
      particleCount: 35,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#F7D6E0', '#FDE6A8', '#E09F3E'],
    });

    setTimeout(() => setIsBouncing(false), 800);
  };

  return (
    <section className="py-14 md:py-20 px-4 bg-cream-100">
      <div className="max-w-2xl mx-auto">
        <GlideIn direction="scale" distance={40} duration={0.9}>
          {/* Editorial Blessing Frame */}
          <div className="p-8 md:p-10 rounded-3xl bg-gradient-to-b from-cream-50 to-blush-50/40 border border-blush-200 shadow-md text-center relative overflow-hidden">
            
            <span className="text-xs uppercase tracking-[0.25em] font-sans font-bold text-blush-600">
              A LIFETIME OF TOGETHERNESS
            </span>

            <h3 className="text-2xl md:text-3xl font-serif font-bold text-charcoal mt-2 mb-3">
              Two Days to Celebrate in the Hills with You
            </h3>

            <p className="text-xs md:text-sm font-sans text-charcoal-soft max-w-md mx-auto leading-relaxed">
              Every smile, every blessing, and every shared laugh under the Jim Corbett stars will make our new beginning complete.
            </p>

            {/* Interactive Mascot Card / Easter Egg */}
            <div className="mt-8 pt-8 border-t border-blush-200/80 relative">
              <div
                onDoubleClick={handleDoubleTap}
                onTouchEnd={(e) => {
                  const now = Date.now();
                  const last = (e.currentTarget as any)._lastTouch || 0;
                  if (now - last < 350) {
                    handleDoubleTap();
                  }
                  (e.currentTarget as any)._lastTouch = now;
                }}
                className={`cursor-pointer transition-transform duration-300 max-w-xs mx-auto ${
                  isBouncing ? 'animate-bounce scale-105' : 'hover:scale-102'
                }`}
              >
                {/* Mascot Image Placeholder */}
                <MediaPlaceholder
                  label={mediaPlaceholders.mascotPetIllustrationLabel}
                  sublabel={mascotEasterEgg.teaser}
                  aspectRatio="aspect-square"
                  className="max-w-[200px] mx-auto border-marigold-300 shadow-inner"
                  imageUrl={mediaPlaceholders.mascotPetIllustration}
                  alt="Mountain Mascot"
                />

                {/* Hint badge */}
                <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full bg-marigold-100/80 border border-marigold-300 text-[11px] font-sans font-semibold text-charcoal">
                  <Sparkles className="w-3 h-3 text-marigold-600" />
                  <span>{mascotEasterEgg.teaser}</span>
                </div>
              </div>

              {/* Speech Bubble when double-tapped */}
              {showSpeech && (
                <div className="mt-4 p-4 rounded-2xl bg-white border border-blush-300 shadow-lg text-charcoal max-w-sm mx-auto text-xs md:text-sm font-sans font-medium animate-fadeIn">
                  <p className="text-blush-600 font-bold mb-1">
                    🐾 {mascotEasterEgg.name} says:
                  </p>
                  <p>"{mascotEasterEgg.dialogues[speechIndex]}"</p>
                </div>
              )}
            </div>
          </div>
        </GlideIn>
      </div>
    </section>
  );
};
