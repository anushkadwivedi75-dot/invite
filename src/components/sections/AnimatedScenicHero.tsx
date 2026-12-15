import React, { useRef, useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { audioEngine } from '@/utils/audioEngine';
import { Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface AnimatedScenicHeroProps {
  onExplore?: () => void;
}

export const AnimatedScenicHero: React.FC<AnimatedScenicHeroProps> = ({ onExplore }) => {
  const { couple } = WEDDING_DATA;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 767px)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const syncViewport = () => setIsMobileViewport(mq.matches);
    syncViewport();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', syncViewport);
      return () => mq.removeEventListener('change', syncViewport);
    }
    mq.addListener(syncViewport);
    return () => mq.removeListener(syncViewport);
  }, []);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    vid.muted = true;
    vid.defaultMuted = true;
    vid.playsInline = true;
    vid.setAttribute('muted', '');
    vid.setAttribute('playsinline', '');
    vid.setAttribute('webkit-playsinline', '');

    let started = false;
    const startFromBeginning = () => {
      if (started || vid.ended) return;
      started = true;

        // Only rewind if playback jumped past the opening frames; avoid unnecessary seeks at 0s on iOS WebKit
        if (vid.currentTime > 0.2) {
          try {
            vid.currentTime = 0;
          } catch {
            // ignore seek errors before metadata
          }
        }

          if (vid.paused) {
            const playPromise = vid.play();
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise.catch(() => {
                // Fallback: start on first interaction if browser deferred autoplay (e.g., iOS Low Power Mode)
                started = false;
              });
            }
          }
        };

          if (vid.readyState >= 2) {
            startFromBeginning();
          } else {
            vid.addEventListener('loadeddata', startFromBeginning, { once: true });
            vid.addEventListener('canplay', startFromBeginning, { once: true });
          }

          const onFirstTouch = () => {
            if (vid.paused && !vid.ended) {
              vid.muted = true;
              vid.defaultMuted = true;
              if (vid.currentTime < 0.2) {
                try {
                  vid.currentTime = 0;
                } catch {
                  // ignore
                }
              }
              vid.play().catch(() => { });
            }
          };
          window.addEventListener('touchstart', onFirstTouch, { once: true, passive: true });
          window.addEventListener('pointerdown', onFirstTouch, { once: true, passive: true });

          return () => {
            vid.removeEventListener('canplay', startFromBeginning);
            vid.removeEventListener('loadeddata', startFromBeginning);
            window.removeEventListener('touchstart', onFirstTouch);
            window.removeEventListener('pointerdown', onFirstTouch);
          };
        }, [isMobileViewport]);

  // Typewriter effect state: reveals characters from left to right with a pulsing cursor
  const [typedIndex, setTypedIndex] = useState(0);
  const [cursorVisible, setCursorVisible] = useState(true);
  const [isTypingDone, setIsTypingDone] = useState(false);

  const brideChars = useMemo(() => Array.from(couple.bride.firstName), [couple.bride.firstName]);
  const groomChars = useMemo(() => Array.from(couple.groom.firstName), [couple.groom.firstName]);
  // Total steps: bride letters + 1 (for '&') + groom letters
  const totalTypingSteps = brideChars.length + 1 + groomChars.length;

  useEffect(() => {
    // Elegant typewriter cadence starts after the namaste header settles
    const startTimer = setTimeout(() => {
      let step = 0;
      const typeInterval = setInterval(() => {
        step += 1;
        setTypedIndex(step);

        if (step >= totalTypingSteps) {
          clearInterval(typeInterval);
          setIsTypingDone(true);
          // Blinks for 1.2s at the end, then gently fades away
          setTimeout(() => {
            setCursorVisible(false);
          }, 1200);
        }
      }, 85); // 85ms per character gives a lifelike, graceful typing pace

      return () => clearInterval(typeInterval);
    }, 450);

    return () => clearTimeout(startTimer);
  }, [totalTypingSteps]);

  const handleExploreClick = () => {
    audioEngine.play();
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
      className="relative w-full aspect-[9/16] min-h-[620px] sm:aspect-auto sm:h-[92svh] md:h-screen md:min-h-[660px] md:max-h-screen overflow-hidden select-none bg-[#FDF8F3] flex flex-col items-center justify-start pt-16 sm:pt-16 pb-6 md:justify-start md:pt-16 lg:pt-20 md:pb-0"
    >
      {/* =========================================================================
          BACKGROUND ANIMATED VIDEO (Mobile-specific 9:16 video below 768px, desktop video 768px+)
          Plays cleanly from 0:00 once and pauses on its ending frame without looping.
          ========================================================================= */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
        <video
          key={isMobileViewport ? 'mobile-hero-video' : 'desktop-hero-video'}
          ref={videoRef}
          src={isMobileViewport ? '/videos/hero-intro-mobile.mp4' : '/videos/hero-intro.mp4'}
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={() => {
            if (videoRef.current) {
              videoRef.current.pause();
            }
          }}
          className={
            isMobileViewport
              ? 'w-full h-full object-contain object-center'
              : 'w-full h-[106%] object-cover object-top'
          }
        />
      </div>

      {/* =========================================================================
          SEAMLESS FLYING BIRDS IN THE SKY (Continuous Natural Flight, Zero Cuts)
          Delicate bird silhouettes glide continuously across the upper mountain sky
          ========================================================================= */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-[15]">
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
          HERO CONTENT IN NEGATIVE SPACE (Shifted Upward)
          ========================================================================= */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
        className="relative z-30 w-[84%] max-w-md sm:w-[86%] md:max-w-3xl md:w-[75%] mx-auto text-center px-2 sm:px-4 flex flex-col items-center justify-start pointer-events-auto translate-y-0 md:-translate-y-6"
      >
        {/* 1. Radhe Radhe Top Greetings (Refined proportions to give prominent space to royal logo) */}
        <div className="flex flex-col items-center mb-0.5 sm:mb-1">
          {/* Devanagari राधे राधे */}
            <h2 className="text-lg sm:text-3xl md:text-4xl font-devanagari font-bold text-charcoal tracking-[0.22em] drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)]">
              राधे राधे
            </h2>
            {/* English RADHE RADHE */}
              <p className="text-[8px] sm:text-[10px] font-sans font-bold tracking-[0.3em] sm:tracking-[0.32em] text-marigold-800 uppercase drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)] mt-0.5">
                RADHE RADHE
              </p>
              {/* TOGETHER WITH OUR FAMILIES */}
                <p className="text-[8px] sm:text-[10px] font-sans font-bold tracking-[0.2em] sm:tracking-[0.25em] text-charcoal-soft uppercase drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)] mt-1 sm:mt-2">
                  TOGETHER WITH OUR FAMILIES
                </p>
                {/* The one where we begin forever. */}
                  <p className="font-serif italic text-[11px] sm:text-sm md:text-base text-charcoal-soft drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)] mt-0.5 sm:mt-1">
                    The one where we begin forever.
                  </p>
                </div>

                {/* 2. Royal RV Peacock Pavilion Crest - Prominent & Highly Visible */}
                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 1.0, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="w-16 h-16 sm:w-32 sm:h-32 md:w-48 md:h-48 my-1 sm:my-1.5 md:my-2 flex items-center justify-center select-none hover:scale-105 transition-transform duration-300"
                >
                  <img
                    src="/images/rv-royal-logo.png"
                    alt="Vaishali & Rishabh Royal RV Monogram"
                    className="w-full h-full object-contain filter drop-shadow-[0_4px_16px_rgba(224,159,62,0.45)]"
                  />
                </motion.div>

                {/* 3. Couple Names: VAISHALI & RISHABH (Typed out character-by-character from left to right)
            Rendered in the original deep espresso charcoal (#2A1E22) with rani rose ampersand */}
                <h1
                  aria-label={`${couple.bride.firstName} & ${couple.groom.firstName}`}
                  className="relative inline-flex items-center justify-center flex-wrap text-[2.45rem] sm:text-7xl md:text-8xl lg:text-[6.25rem] font-alex font-normal tracking-normal leading-[1.06] md:leading-[1.12] text-charcoal drop-shadow-[0_2px_4px_rgba(255,255,255,0.85)] my-0.5 sm:my-2 select-none"
                >
                  {/* Bride Name: Vaishali (Typed letter by letter) */}
                  <span className="inline-flex items-center">
                    {brideChars.map((char, i) => {
                      const isRevealed = typedIndex > i;
                      const isCurrent = typedIndex === i + 1;
                      return (
                        <span
                          key={i}
                          className={`relative inline-block transition-opacity duration-100 ${isRevealed ? 'opacity-100' : 'opacity-0'
                            }`}
                        >
                          {char}
                          {isCurrent && cursorVisible && (
                            <span className="absolute left-full top-1/2 -translate-y-1/2 ml-0.5 sm:ml-1 w-[2.5px] sm:w-[3.5px] h-[0.75em] bg-blush-500 rounded-xs animate-pulse pointer-events-none shadow-[0_0_8px_rgba(184,59,100,0.85)]" />
                          )}
                        </span>
                      );
                    })}
                  </span>

                  {/* Ampersand: & (Typed in sequence) */}
                  <span className="relative inline-flex items-center mx-2 sm:mx-3.5">
                    <span
                      className={`relative font-alex not-italic font-normal text-blush-500 drop-shadow-[0_1px_3px_rgba(255,255,255,0.9)] transition-opacity duration-100 ${typedIndex > brideChars.length ? 'opacity-100' : 'opacity-0'
                        }`}
                    >
                      &
                      {typedIndex === brideChars.length + 1 && cursorVisible && (
                        <span className="absolute left-full top-1/2 -translate-y-1/2 ml-0.5 sm:ml-1 w-[2.5px] sm:w-[3.5px] h-[0.75em] bg-blush-500 rounded-xs animate-pulse pointer-events-none shadow-[0_0_8px_rgba(184,59,100,0.85)]" />
                      )}
                    </span>
                  </span>

                  {/* Groom Name: Rishabh (Typed letter by letter) */}
                  <span className="inline-flex items-center">
                    {groomChars.map((char, j) => {
                      const stepIndex = brideChars.length + 1 + j;
                      const isRevealed = typedIndex > stepIndex;
                      const isCurrent = typedIndex === stepIndex + 1;
                      return (
                        <span
                          key={j}
                          className={`relative inline-block transition-opacity duration-100 ${isRevealed ? 'opacity-100' : 'opacity-0'
                            }`}
                        >
                          {char}
                          {isCurrent && cursorVisible && (
                            <span className="absolute left-full top-1/2 -translate-y-1/2 ml-0.5 sm:ml-1 w-[2.5px] sm:w-[3.5px] h-[0.75em] bg-blush-500 rounded-xs animate-pulse pointer-events-none shadow-[0_0_8px_rgba(184,59,100,0.85)]" />
                          )}
                        </span>
                      );
                    })}
                  </span>

                  {/* Initial blinking cursor before typing begins */}
                  {typedIndex === 0 && cursorVisible && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[2.5px] sm:w-[3.5px] h-[0.75em] bg-blush-500 rounded-xs animate-pulse pointer-events-none shadow-[0_0_8px_rgba(184,59,100,0.85)]" />
                  )}
                </h1>

                {/* 4. Secret Date Whisper (Gently reveals as names finish typing) */}
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: isTypingDone ? 1 : 0, y: isTypingDone ? 0 : 8 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="font-serif italic text-[10.5px] sm:text-sm text-charcoal-muted tracking-wider mb-2 sm:mb-4 drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)]"
                >
                  ✧ The date is a little secret ✧
                </motion.p>

                {/* 5. Button to Unfold the Invite (Choreographed entrance once names are typed) */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: isTypingDone ? 1 : 0, y: isTypingDone ? 0 : 14 }}
                  transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                >
                  <button
                    onClick={handleExploreClick}
                    className="group relative inline-flex items-center justify-center gap-1.5 sm:gap-2.5 px-5 sm:px-11 py-2.5 sm:py-4 rounded-full bg-gradient-to-r from-blush-500 via-blush-600 to-marigold-500 hover:from-blush-600 hover:to-marigold-600 text-white font-sans font-bold text-[10px] sm:text-sm tracking-[0.12em] sm:tracking-[0.22em] uppercase shadow-xl shadow-blush-500/30 hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer border border-white/80"
                  >
                    <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-marigold-200 animate-spin-slow shrink-0" />
                      <span className="font-extrabold tracking-[0.12em] sm:tracking-[0.2em]">TAP TO UNFOLD YOUR INVITATION</span>
                      <span className="text-xs sm:text-base font-bold transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
                        ↗
                      </span>
                  </button>
                </motion.div>

                {/* Whisper note below button */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: isTypingDone ? 1 : 0 }}
                  transition={{ duration: 0.9, delay: 0.35 }}
                  className="text-[9.5px] sm:text-xs font-sans text-charcoal-muted tracking-wider mt-1.5 sm:mt-3.5 drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)]"
                >
                  Sound on for the full magic · keep scrolling once you&apos;re in
                </motion.p>
              </motion.div>
            </section>
            );
};
