import React, { useState } from 'react';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { Share2, Check, Heart, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { GlideIn } from '@/components/animations/GlideIn';

export const SectionClosingCredits: React.FC = () => {
  const { endCredits, couple, venue, eventDate } = WEDDING_DATA;
  const [copied, setCopied] = useState<boolean>(false);

  const handleShare = async () => {
    const shareData = {
      title: `${couple.bride.fullName} & ${couple.groom.fullName}'s Himalayan Wedding Invitation`,
      text: `Join ${couple.bride.fullName} & ${couple.groom.fullName} at ${venue.name}, ${venue.city} for their wedding in the Kumaon hills! ${eventDate.displayDates}.`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // fallback
      }
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      confetti({
        particleCount: 30,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#F7D6E0', '#FDE6A8', '#E09F3E'],
      });
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // ignore
    }
  };

  return (
    <footer className="relative bg-gradient-to-b from-cream-100 via-blush-50 to-[#2A1E22] text-white pt-16 sm:pt-24 pb-24 sm:pb-24 px-4 overflow-hidden">
      {/* Background starlight / particle ambience */}
      <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(#FDE6A8_1px,transparent_1px)] [background-size:28px_28px]" />

      <div className="max-w-4xl mx-auto text-center relative z-10">
        {/* Royal Monogram Seal - Prominently Displayed */}
        <GlideIn direction="scale" distance={30}>
          <div className="w-28 h-28 sm:w-40 sm:h-40 md:w-52 md:h-52 mx-auto mb-5 sm:mb-8 flex items-center justify-center filter drop-shadow-[0_6px_24px_rgba(224,159,62,0.5)] hover:scale-105 transition-transform duration-300">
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

        {/* Main Outro Couple Statement (Boundless, Not in a box) */}
        <GlideIn direction="up" distance={30} delay={0.25}>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-serif font-bold text-white tracking-tight leading-tight">
            With Love,
            <span className="block mt-2 text-marigold-200">
              {couple.bride.fullName} & {couple.groom.fullName}
            </span>
          </h2>

          <p className="font-serif italic text-sm sm:text-lg md:text-xl text-cream-200/90 mt-4 max-w-xl mx-auto px-2">
            "Two hearts. One home. A lifetime of beautiful mountain beginnings."
          </p>

          <p className="font-sans text-[11px] sm:text-sm font-semibold tracking-wider sm:tracking-widest uppercase text-blush-300 mt-3">
            {eventDate.displayDates} · {venue.name}, {venue.state}
          </p>
        </GlideIn>

        {/* Share Button (Borderless floating hero) */}
        <GlideIn direction="up" distance={25} delay={0.35}>
          <div className="my-8 sm:my-10">
            <button
              onClick={handleShare}
              className="group inline-flex items-center justify-center gap-2 sm:gap-3 px-6 sm:px-11 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-blush-500 via-blush-600 to-marigold-500 hover:from-blush-600 hover:to-marigold-600 text-white font-sans text-[11px] sm:text-sm font-bold tracking-[0.12em] sm:tracking-[0.18em] uppercase shadow-2xl shadow-blush-500/40 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer border border-white/60 max-w-full"
            >
              {copied ? <Check className="w-4 h-4 text-white shrink-0" /> : <Share2 className="w-4 h-4 shrink-0" />}
              <span>{copied ? "Invitation Link Copied! 🌸" : "Share the Wedding Invitation"}</span>
              <Sparkles className="w-3.5 h-3.5 text-marigold-200 shrink-0" />
            </button>
          </div>
        </GlideIn>

        {/* Multilingual Cultural Blessings Strip (Seamless typography) */}
        <GlideIn direction="up" distance={20} delay={0.45}>
          <div className="py-2.5 sm:py-3 px-4 sm:px-6 rounded-2xl sm:rounded-full bg-white/10 backdrop-blur-sm border border-white/20 inline-flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-[11px] sm:text-xs font-devanagari font-medium text-cream-100 tracking-wider mb-10 sm:mb-14 max-w-full">
            <span>नमस्ते</span>
            <span className="text-marigold-400 font-sans">✦</span>
            <span className="font-sans">Welcome</span>
            <span className="text-marigold-400 font-sans">✦</span>
            <span>पैलाग (Kumaoni)</span>
            <span className="text-marigold-400 font-sans">✦</span>
            <span>सत श्री अकाल</span>
            <span className="text-marigold-400 font-sans">✦</span>
            <span>खम्मा घणी</span>
            <span className="text-marigold-400 font-sans">✦</span>
            <span>प्रणाम</span>
          </div>
        </GlideIn>

        {/* Clean, Boundless Movie-Style Credits (Open layout, NO box) */}
        <GlideIn direction="up" distance={30} delay={0.55}>
          <div className="border-t border-white/15 pt-12 max-w-2xl mx-auto space-y-5 text-center text-xs font-sans">
            <p className="text-[10px] uppercase tracking-[0.35em] font-bold text-marigold-400">
              ✦ PRODUCTION CREDITS ✦
            </p>

            <div>
              <span className="text-cream-200/60 uppercase text-[10px] tracking-widest block">Starring</span>
              <p className="text-sm font-serif font-bold text-white mt-0.5">{endCredits.starring}</p>
            </div>

            <div>
              <span className="text-cream-200/60 uppercase text-[10px] tracking-widest block">Directed By</span>
              <p className="text-sm font-serif font-bold text-white mt-0.5">{endCredits.directedBy}</p>
            </div>

            <div>
              <span className="text-cream-200/60 uppercase text-[10px] tracking-widest block">Filmed On Location</span>
              <p className="text-sm font-serif font-bold text-white mt-0.5">{endCredits.filmedOnLocation}</p>
            </div>

            <div>
              <span className="text-cream-200/60 uppercase text-[10px] tracking-widest block">Weather Forecast</span>
              <p className="text-xs font-serif italic text-cream-200/80 mt-0.5">{endCredits.weatherForecast}</p>
            </div>

            <div className="pt-4 border-t border-white/10">
              <span className="text-cream-200/60 uppercase text-[10px] tracking-widest block">Written & Produced By</span>
              <p className="text-base font-serif font-bold text-marigold-300 mt-0.5">{endCredits.writtenAndProducedBy}</p>
            </div>

            <p className="text-[11px] text-cream-200/70 italic pt-1">
              "{endCredits.specialThanks}"
            </p>

            <div className="pt-8 text-[11px] text-cream-200/60 flex items-center justify-center gap-1.5">
              <span>Crafted with</span>
              <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
              <span>for {couple.bride.fullName} & {couple.groom.fullName} · Jim Corbett 2027</span>
            </div>
          </div>
        </GlideIn>
      </div>
    </footer>
  );
};
