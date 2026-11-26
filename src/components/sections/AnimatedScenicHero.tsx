import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { audioEngine } from '@/utils/audioEngine';
import { RotateCcw, Volume2, VolumeX, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface AnimatedScenicHeroProps {
  onExplore?: () => void;
}

export const AnimatedScenicHero: React.FC<AnimatedScenicHeroProps> = ({ onExplore }) => {
  const { couple } = WEDDING_DATA;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlayingMusic, setIsPlayingMusic] = useState<boolean>(false);

  useEffect(() => {
    setIsPlayingMusic(audioEngine.getIsPlaying());
  }, []);

  const handleReplay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      // Replay entire animation from 0.0s smoothly
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => { });
    }
  };

  const handleAudioToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const active = audioEngine.toggle();
    setIsPlayingMusic(active);
  };

  const handleExploreClick = () => {
    if (!audioEngine.getIsPlaying()) {
      audioEngine.play();
      setIsPlayingMusic(true);
    }
    audioEngine.playPluck(523.25);

    confetti({
      particleCount: 65,
      spread: 80,
      origin: { y: 0.65 },
      colors: ['#F7D6E0', '#FDE6A8', '#E09F3E', '#B83B64'],
    });

    if (onExplore) {
      onExplore();
    } else {
      const target = document.getElementById('invitation');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <section
      id="scenic-hero"
      className="relative w-screen h-screen min-h-[660px] max-h-screen overflow-hidden select-none bg-[#FDF8F3] flex flex-col items-center justify-start pt-10 sm:pt-14 md:pt-16 lg:pt-20"
    >
      {/* =========================================================================
          BACKGROUND ANIMATED VIDEO (100% Native Unscaled Sharpness, Zero Cuts/Jumps)
          Plays through smoothly to the final frame without any awkward cut-loops.
          ========================================================================= */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
        <video
          ref={videoRef}
          src="/videos/hero-intro.mp4"
          autoPlay
          muted
          playsInline
          onEnded={() => {
            if (videoRef.current) {
              videoRef.current.pause();
            }
          }}
          className="w-full h-full object-cover object-center"
        />

        {/* Seamless bottom-right watermark camouflage patch (Conceals Gemini text without scaling video) */}
        <div
          className="absolute bottom-0 right-0 w-36 h-12 pointer-events-none rounded-tl-2xl backdrop-blur-md bg-gradient-to-tl from-[#F5ECE3]/95 via-[#FDF8F3]/85 to-transparent"
        />
      </div>

      {/* =========================================================================
          SEAMLESS FLYING BIRDS IN THE SKY (Continuous Natural Flight, Zero Cuts)
          Delicate bird silhouettes glide continuously across the upper mountain sky
          ========================================================================= */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-15">
        {/* Lead soaring bird */}
        <motion.div
          initial={{ x: '-10vw', y: '11vh', opacity: 0 }}
          animate={{
            x: ['-10vw', '110vw'],
            y: ['11vh', '8vh', '13vh', '9vh'],
            opacity: [0, 0.75, 0.8, 0],
          }}
          transition={{
            duration: 16,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute top-0 left-0"
        >
          <svg width="32" height="18" viewBox="0 0 34 20" fill="none" className="text-[#3D4F3B]/70 drop-shadow-xs">
            <path
              d="M1 12C6 7 12 6 17 11C22 6 28 7 33 12C28 10 22 11 17 17C12 11 6 10 1 12Z"
              fill="currentColor"
            />
          </svg>
        </motion.div>

        {/* Companion soaring bird */}
        <motion.div
          initial={{ x: '-16vw', y: '15vh', opacity: 0 }}
          animate={{
            x: ['-16vw', '110vw'],
            y: ['15vh', '12vh', '17vh', '13vh'],
            opacity: [0, 0.65, 0.7, 0],
          }}
          transition={{
            duration: 18,
            delay: 2.2,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute top-0 left-0"
        >
          <svg width="24" height="14" viewBox="0 0 34 20" fill="none" className="text-[#3D4F3B]/60 drop-shadow-xs">
            <path
              d="M1 12C6 7 12 6 17 11C22 6 28 7 33 12C28 10 22 11 17 17C12 11 6 10 1 12Z"
              fill="currentColor"
            />
          </svg>
        </motion.div>
      </div>

      {/* =========================================================================
          TOP CONTROLS: Replay Video ↺ & Mountain Music Toggle
          ========================================================================= */}
      <div className="absolute top-6 left-6 z-40 flex items-center gap-3 pointer-events-auto">
        <button
          onClick={handleReplay}
          className="group flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/85 hover:bg-white text-charcoal border border-marigold-300/80 shadow-md backdrop-blur-md text-xs font-sans font-medium transition-all hover:scale-105 active:scale-95 cursor-pointer"
          title="Replay intro animation video from the beginning"
        >
          <RotateCcw className="w-3.5 h-3.5 text-blush-500 group-hover:-rotate-90 transition-transform duration-500" />
          <span className="hidden sm:inline font-semibold tracking-wider">Replay ↺</span>
        </button>

        <button
          onClick={handleAudioToggle}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/85 hover:bg-white text-charcoal border border-blush-200 shadow-md backdrop-blur-md text-xs font-sans font-medium transition-all hover:scale-105 active:scale-95 cursor-pointer"
          title="Toggle Mountain Music"
        >
          {isPlayingMusic ? (
            <>
              <Volume2 className="w-3.5 h-3.5 text-blush-600 animate-pulse" />
              <span className="hidden md:inline text-[11px] text-blush-700 font-semibold tracking-wider">Music Playing</span>
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5 text-charcoal-muted" />
              <span className="hidden md:inline text-[11px] text-charcoal-muted font-medium tracking-wider">Sound Off</span>
            </>
          )}
        </button>
      </div>

      {/* =========================================================================
          HERO CONTENT IN NEGATIVE SPACE (Shifted Upward)
          ========================================================================= */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
        className="relative z-30 max-w-3xl w-[92%] sm:w-[86%] md:w-[75%] mx-auto text-center px-4 flex flex-col items-center justify-start pointer-events-auto -translate-y-2 sm:-translate-y-4 md:-translate-y-6"
      >
        {/* 1. Namaste Top Greetings (Shifted Upward) */}
        <div className="flex flex-col items-center mb-1 sm:mb-2">
          {/* Devanagari नमस्ते */}
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-devanagari font-bold text-charcoal tracking-[0.22em] drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)]">
            नमस्ते
          </h2>
          {/* English NAMASTE */}
          <p className="text-[10px] sm:text-[11px] font-sans font-bold tracking-[0.35em] text-marigold-800 uppercase drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)] mt-0.5">
            NAMASTE
          </p>
          {/* TOGETHER WITH OUR FAMILIES */}
          <p className="text-[10px] sm:text-xs font-sans font-bold tracking-[0.28em] text-charcoal-soft uppercase drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)] mt-2 sm:mt-2.5">
            TOGETHER WITH OUR FAMILIES
          </p>
          {/* The one where we begin forever. */}
          <p className="font-serif italic text-sm sm:text-base md:text-lg text-charcoal-soft drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)] mt-1">
            The one where we begin forever.
          </p>
        </div>

        {/* 2. Royal Monogram Crest (VR for Vaishali & Rishabh) */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.0, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-13 h-13 sm:w-15 sm:h-15 rounded-full border border-marigold-400/80 p-0.5 sm:p-1 flex items-center justify-center my-2 sm:my-2.5 shadow-xs bg-white/40 backdrop-blur-[1px]"
        >
          <div className="w-full h-full rounded-full border border-marigold-500/90 flex items-center justify-center">
            <span className="font-serif italic font-bold text-blush-600 text-sm sm:text-base md:text-lg tracking-wider">
              VR
            </span>
          </div>
        </motion.div>

        {/* 3. Couple Names: VAISHALI & RISHABH
            Rendered in the original deep espresso charcoal (#2A1E22) with rani rose ampersand */}
        <motion.h1
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.3, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-serif font-bold tracking-tight leading-[1.08] text-charcoal drop-shadow-[0_2px_4px_rgba(255,255,255,0.85)] my-1.5 sm:my-2 select-none"
        >
          {couple.bride.firstName}
          <span className="font-serif italic font-normal text-blush-500 mx-2 sm:mx-3.5 drop-shadow-[0_1px_3px_rgba(255,255,255,0.9)]">
            &
          </span>
          {couple.groom.firstName}
        </motion.h1>

        {/* 4. Secret Date Whisper */}
        <p className="font-serif italic text-xs sm:text-sm text-charcoal-muted tracking-wider mb-3.5 sm:mb-4 drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)]">
          ✧ The date is a little secret ✧
        </p>

        {/* 5. Button to Unfold the Invite (Custom Rose-to-Marigold Gradient to fit background) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.75, ease: [0.16, 1, 0.3, 1] }}
        >
          <button
            onClick={handleExploreClick}
            className="group relative inline-flex items-center justify-center gap-2.5 px-8 sm:px-11 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-blush-500 via-blush-600 to-marigold-500 hover:from-blush-600 hover:to-marigold-600 text-white font-sans font-bold text-xs sm:text-sm tracking-[0.22em] uppercase shadow-xl shadow-blush-500/30 hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer border border-white/80"
          >
            <Sparkles className="w-4 h-4 text-marigold-200 animate-spin-slow" />
            <span className="font-extrabold tracking-[0.2em]">TAP TO UNFOLD YOUR INVITATION</span>
            <span className="text-base font-bold transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
              ↗
            </span>
          </button>
        </motion.div>

        {/* Whisper note below button */}
        <p className="text-[11px] sm:text-xs font-sans text-charcoal-muted tracking-wider mt-3 sm:mt-3.5 drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)]">
          Sound on for the full magic · keep scrolling once you&apos;re in
        </p>
      </motion.div>
    </section>
  );
};
