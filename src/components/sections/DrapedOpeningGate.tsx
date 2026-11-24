import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { audioEngine } from '@/utils/audioEngine';
import { Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface DrapedOpeningGateProps {
  onUnfold: () => void;
}

export const DrapedOpeningGate: React.FC<DrapedOpeningGateProps> = ({ onUnfold }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const { couple, eventDate, venue } = WEDDING_DATA;

  const handleUnfold = () => {
    setIsOpen(true);
    // Start relaxing mountain flute music
    audioEngine.play();
    audioEngine.playPluck(523.25);

    // Subtle petal burst
    confetti({
      particleCount: 45,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#F7D6E0', '#FDE6A8', '#E09F3E', '#B83B64'],
    });

    setTimeout(() => {
      onUnfold();
    }, 1100);
  };

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center bg-cream-100 select-none"
        >
          {/* Left Draped Curtain Wing */}
          <motion.div
            initial={{ x: 0 }}
            exit={{ x: '-105%' }}
            transition={{ duration: 1.1, ease: [0.77, 0, 0.175, 1] }}
            className="absolute top-0 bottom-0 left-0 w-1/2 bg-gradient-to-r from-blush-200 via-blush-100 to-cream-100 border-r border-marigold-300/60 shadow-2xl z-20 flex flex-col justify-between p-6 pointer-events-none"
          >
            {/* Fabric Pleats SVG decoration */}
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#B83B64_1px,transparent_1px)] [background-size:16px_16px]"></div>
            <div className="flex justify-between items-center text-xs tracking-widest text-blush-700 font-devanagari">
              <span>॥ ॐ श्री गणेशाय नमः ॥</span>
              <span className="text-marigold-600">✦</span>
            </div>
            {/* Golden tassel corner */}
            <div className="w-12 h-20 border-l-2 border-b-2 border-marigold-400/80 rounded-bl-3xl"></div>
          </motion.div>

          {/* Right Draped Curtain Wing */}
          <motion.div
            initial={{ x: 0 }}
            exit={{ x: '105%' }}
            transition={{ duration: 1.1, ease: [0.77, 0, 0.175, 1] }}
            className="absolute top-0 bottom-0 right-0 w-1/2 bg-gradient-to-l from-marigold-100 via-blush-50 to-cream-100 border-l border-marigold-300/60 shadow-2xl z-20 flex flex-col justify-between p-6 pointer-events-none"
          >
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#E09F3E_1px,transparent_1px)] [background-size:16px_16px]"></div>
            <div className="flex justify-between items-center text-xs tracking-widest text-marigold-700 font-devanagari">
              <span className="text-marigold-600">✦</span>
              <span>॥ शुभ विवाह ॥</span>
            </div>
            <div className="self-end w-12 h-20 border-r-2 border-b-2 border-marigold-400/80 rounded-br-3xl"></div>
          </motion.div>

          {/* Center Envelope Card Gate */}
          <div className="relative z-30 max-w-lg w-[90%] md:w-full mx-auto text-center px-6 py-10 md:py-14 bg-cream-50/95 backdrop-blur-md rounded-3xl border-2 border-marigold-300 shadow-2xl">
            {/* Top Scalloped Arch & Cultural Greeting */}
            <div className="inline-block px-4 py-1.5 rounded-full bg-blush-100/80 border border-blush-300 text-blush-700 text-xs md:text-sm font-devanagari font-bold tracking-wider mb-4 shadow-sm">
              नमस्ते · Namaste · पैलाग
            </div>

            <p className="text-[11px] md:text-xs uppercase tracking-[0.25em] font-sans font-semibold text-charcoal-muted mb-3">
              Together with our families
            </p>

            {/* Couple Title */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-charcoal tracking-tight leading-tight">
              {couple.bride.firstName}
              <span className="text-2xl md:text-3xl text-blush-500 font-serif italic mx-2">&</span>
              {couple.groom.firstName}
            </h1>

            {/* Devanagari Name Script */}
            <div className="text-lg md:text-xl font-devanagari text-blush-600 mt-1 mb-5">
              {couple.bride.hindiName} संग {couple.groom.hindiName}
            </div>

            {/* Venue & Mountain Tag */}
            <div className="flex items-center justify-center gap-2 text-xs md:text-sm font-sans font-medium text-kumaon-pine tracking-wider uppercase mb-6">
              <span>JIM CORBETT</span>
              <span className="text-marigold-500 font-bold">·</span>
              <span>UTTARAKHAND</span>
              <span className="text-marigold-500 font-bold">·</span>
              <span>{eventDate.displayDates.split(' ')[2]}</span>
            </div>

            {/* Floral garland divider */}
            <div className="flex items-center justify-center gap-2 mb-8 opacity-80">
              <span className="h-[1px] w-12 bg-blush-300"></span>
              <span className="text-base text-marigold-500">🌸</span>
              <span className="h-[1px] w-12 bg-blush-300"></span>
            </div>

            {/* CTA Button */}
            <button
              onClick={handleUnfold}
              className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full bg-gradient-to-r from-blush-400 via-blush-500 to-marigold-500 text-white font-sans font-semibold text-sm md:text-base tracking-wide shadow-lg shadow-blush-400/40 hover:shadow-xl hover:shadow-marigold-400/50 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-marigold-200 animate-spin-slow" />
              <span>Tap to unfold your invitation</span>
              <span className="text-lg">✧</span>
            </button>

            <p className="text-[11px] text-charcoal-muted mt-4 font-sans italic">
              Includes gentle mountain melodies & interactive surprises
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
