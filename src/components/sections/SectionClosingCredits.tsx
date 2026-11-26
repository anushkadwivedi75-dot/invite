import React, { useState } from 'react';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { MediaPlaceholder } from '@/components/motifs/MediaPlaceholder';
import { DiyaMotif } from '@/components/motifs/DiyaMotif';
import { Share2, Check, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';
import { GlideIn } from '@/components/animations/GlideIn';

export const SectionClosingCredits: React.FC = () => {
  const { endCredits, mediaPlaceholders, couple } = WEDDING_DATA;
  const [copied, setCopied] = useState<boolean>(false);

  const handleShare = async () => {
    const shareData = {
      title: `${couple.bride.firstName} & ${couple.groom.firstName}'s Himalayan Wedding Invitation`,
      text: `Join Vaishali & Rishabh at Virasat Resort, Jim Corbett for their wedding in the Kumaon hills! 30–31 Jan 2027.`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      confetti({
        particleCount: 25,
        spread: 50,
        origin: { y: 0.8 },
        colors: ['#F7D6E0', '#FDE6A8', '#E09F3E'],
      });
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // ignore
    }
  };

  return (
    <footer className="relative bg-gradient-to-b from-cream-100 via-blush-50 to-cream-200 pt-16 pb-20 px-4 overflow-hidden border-t border-blush-200">
      
      {/* Hidden Diya #5 (Final Scavenger Hunt Item!) */}
      <div className="absolute top-8 right-6 md:right-16 z-20">
        <DiyaMotif
          scavengerId="diya-footer"
          name="Mandap Sunset Diya"
          size="sm"
        />
      </div>

      <div className="max-w-4xl mx-auto text-center">
        
        {/* Closing Sunset Mandap Illustration Slot with Scale Glide */}
        <GlideIn direction="scale" distance={40} duration={0.95}>
          <div className="max-w-2xl mx-auto mb-12">
            <MediaPlaceholder
              label={mediaPlaceholders.closingSunsetMandapLabel}
              sublabel="Illustrated sunset mandap overlooking sal forests, bonfire glow, and Himalayan ridgeline"
              aspectRatio="aspect-[16/9]"
              imageUrl={mediaPlaceholders.closingSunsetMandap}
              alt="Closing Sunset Mandap in Jim Corbett"
            />
          </div>
        </GlideIn>

        {/* Multilingual Cultural Blessing & Welcome Strip */}
        <GlideIn direction="up" distance={25} delay={0.2}>
          <div className="py-4 px-6 rounded-full bg-white/80 backdrop-blur-sm border border-marigold-200 shadow-sm inline-flex flex-wrap items-center justify-center gap-4 text-xs md:text-sm font-devanagari font-bold text-blush-700 tracking-wider mb-10">
            <span>नमस्ते</span>
            <span className="text-marigold-500 font-sans">✦</span>
            <span className="font-sans">Welcome</span>
            <span className="text-marigold-500 font-sans">✦</span>
            <span>पैलाग (Kumaoni)</span>
            <span className="text-marigold-500 font-sans">✦</span>
            <span>सत श्री अकाल</span>
            <span className="text-marigold-500 font-sans">✦</span>
            <span>खम्मा घणी</span>
            <span className="text-marigold-500 font-sans">✦</span>
            <span>प्रणाम</span>
          </div>
        </GlideIn>

        {/* Share Invitation Button */}
        <GlideIn direction="up" distance={25} delay={0.3}>
          <div className="mb-14">
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-blush-500 via-blush-600 to-marigold-500 text-white font-sans text-xs md:text-sm font-semibold tracking-wide shadow-lg shadow-blush-300/40 hover:shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-white" /> : <Share2 className="w-4 h-4" />}
              <span>{copied ? "Invitation Link Copied! 🌸" : "Share the Invitation"}</span>
            </button>
          </div>
        </GlideIn>

        {/* Movie-Style Rolling End Credits with Glide Entrance */}
        <GlideIn direction="up" distance={35} delay={0.4}>
          <div className="p-8 sm:p-10 rounded-3xl bg-cream-50/90 border border-blush-300 shadow-inner max-w-2xl mx-auto font-sans text-xs">
            
            <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-marigold-600 mb-6">
              ✦ PRODUCTION CREDITS ✦
            </p>

            <div className="space-y-4 text-charcoal">
              <div>
                <span className="text-charcoal-muted uppercase text-[10px] tracking-widest block">Starring</span>
                <p className="text-sm font-serif font-bold text-charcoal mt-0.5">{endCredits.starring}</p>
              </div>

              <div>
                <span className="text-charcoal-muted uppercase text-[10px] tracking-widest block">Directed By</span>
                <p className="text-sm font-serif font-bold text-charcoal mt-0.5">{endCredits.directedBy}</p>
              </div>

              <div>
                <span className="text-charcoal-muted uppercase text-[10px] tracking-widest block">Filmed On Location</span>
                <p className="text-sm font-serif font-bold text-charcoal mt-0.5">{endCredits.filmedOnLocation}</p>
              </div>

              <div>
                <span className="text-charcoal-muted uppercase text-[10px] tracking-widest block">Weather Conditions</span>
                <p className="text-xs font-serif italic text-charcoal-soft mt-0.5">{endCredits.weatherForecast}</p>
              </div>

              <div className="pt-4 border-t border-blush-200">
                <span className="text-charcoal-muted uppercase text-[10px] tracking-widest block">Written & Produced By</span>
                <p className="text-base font-serif font-bold text-blush-600 mt-0.5">{endCredits.writtenAndProducedBy}</p>
              </div>

              <p className="text-[11px] text-charcoal-muted italic pt-2">
                "{endCredits.specialThanks}"
              </p>
            </div>

            <div className="mt-8 pt-4 border-t border-blush-200 text-[11px] text-charcoal-muted flex items-center justify-center gap-1">
              <span>Crafted with</span>
              <Heart className="w-3 h-3 text-blush-500 fill-blush-400" />
              <span>for Vaishali & Rishabh · Uttarakhand 2027</span>
            </div>
          </div>
        </GlideIn>

      </div>
    </footer>
  );
};
