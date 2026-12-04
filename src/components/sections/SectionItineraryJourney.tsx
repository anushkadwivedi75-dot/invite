import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import confetti from 'canvas-confetti';
import { WEDDING_DATA } from '@/config/weddingConfig';
import {
  Flower2,
  Music,
  Sun,
  Crown,
  Heart,
  Clock,
  MapPin,
  Sparkles,
  Shirt,
} from 'lucide-react';
import { GlideIn } from '@/components/animations/GlideIn';

const getCeremonyIcon = (iconName: string) => {
  switch (iconName) {
    case 'Flower2':
      return <Flower2 className="w-4 h-4 text-emerald-700" />;
    case 'Music':
      return <Music className="w-4 h-4 text-purple-700" />;
    case 'Sun':
      return <Sun className="w-4 h-4 text-amber-700" />;
    case 'Crown':
      return <Crown className="w-4 h-4 text-rose-700" />;
    case 'Heart':
      return <Heart className="w-4 h-4 text-blush-700" />;
    default:
      return <Sparkles className="w-4 h-4 text-marigold-600" />;
  }
};

// Flower node data along the serpentine vine - closer together along the trail
interface VineFlowerNode {
  id: string;
  progressThreshold: number;
  xPercent: number; // 0 to 100 relative to SVG viewBox width (200)
  yPercent: number; // 0 to 100 relative to SVG viewBox height (1850)
  size: 'sm' | 'md' | 'lg';
  src: string;
  rotation: number;
}

const DENSE_VINE_FLOWER_NODES: VineFlowerNode[] = [
  { id: 'f-0', progressThreshold: 0.03, xPercent: 50, yPercent: 2.2, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: 0 },
  { id: 'f-1', progressThreshold: 0.07, xPercent: 32, yPercent: 6.2, size: 'sm', src: '/assets/itinerary/lotus-flower-side.webp', rotation: -10 },
  { id: 'f-2', progressThreshold: 0.11, xPercent: 20, yPercent: 11.0, size: 'lg', src: '/assets/itinerary/lotus-flower-mid.webp', rotation: -14 },
  { id: 'f-3', progressThreshold: 0.16, xPercent: 26, yPercent: 15.5, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: 8 },
  { id: 'f-4', progressThreshold: 0.21, xPercent: 44, yPercent: 21.0, size: 'md', src: '/assets/itinerary/lotus-flower-side.webp', rotation: 16 },
  { id: 'f-5', progressThreshold: 0.26, xPercent: 66, yPercent: 26.0, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: 12 },
  { id: 'f-6', progressThreshold: 0.31, xPercent: 80, yPercent: 30.2, size: 'lg', src: '/assets/itinerary/lotus-flower-mid.webp', rotation: 15 },
  { id: 'f-7', progressThreshold: 0.36, xPercent: 74, yPercent: 35.0, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: -8 },
  { id: 'f-8', progressThreshold: 0.41, xPercent: 56, yPercent: 41.0, size: 'md', src: '/assets/itinerary/lotus-flower-side.webp', rotation: -16 },
  { id: 'f-9', progressThreshold: 0.46, xPercent: 36, yPercent: 46.0, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: -12 },
  { id: 'f-10', progressThreshold: 0.51, xPercent: 20, yPercent: 50.2, size: 'lg', src: '/assets/itinerary/lotus-flower-base.webp', rotation: -14 },
  { id: 'f-11', progressThreshold: 0.56, xPercent: 26, yPercent: 55.5, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: 8 },
  { id: 'f-12', progressThreshold: 0.61, xPercent: 44, yPercent: 61.0, size: 'md', src: '/assets/itinerary/lotus-flower-side.webp', rotation: 15 },
  { id: 'f-13', progressThreshold: 0.66, xPercent: 66, yPercent: 66.0, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: 12 },
  { id: 'f-14', progressThreshold: 0.71, xPercent: 80, yPercent: 70.2, size: 'lg', src: '/assets/itinerary/lotus-flower-mid.webp', rotation: 14 },
  { id: 'f-15', progressThreshold: 0.76, xPercent: 74, yPercent: 75.0, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: -10 },
  { id: 'f-16', progressThreshold: 0.81, xPercent: 56, yPercent: 81.0, size: 'md', src: '/assets/itinerary/lotus-flower-side.webp', rotation: -15 },
  { id: 'f-17', progressThreshold: 0.86, xPercent: 36, yPercent: 86.0, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: -12 },
  { id: 'f-18', progressThreshold: 0.91, xPercent: 20, yPercent: 90.2, size: 'lg', src: '/assets/itinerary/lotus-flower-base.webp', rotation: -12 },
  { id: 'f-19', progressThreshold: 0.96, xPercent: 35, yPercent: 95.0, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: 6 },
  { id: 'f-20', progressThreshold: 0.99, xPercent: 50, yPercent: 98.5, size: 'lg', src: '/assets/itinerary/lotus-cursor.webp', rotation: 0 },
];

// Event reveal milestones along the scroll journey
const EVENT_THRESHOLDS: Record<string, number> = {
  'day-1-mehendi': 0.08,
  'day-1-sangeet': 0.28,
  'day-2-haldi': 0.48,
  'day-2-wedding': 0.68,
  'day-2-pheras': 0.86,
};

export const SectionItineraryJourney: React.FC = () => {
  const { itinerary } = WEDDING_DATA;
  const timelineRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const mobilePathRef = useRef<SVGPathElement>(null);

  // Set of unlocked event IDs (starts with Mehendi unlocked for instant warm welcome)
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set(['day-1-mehendi']));

  // Synchronized scroll range calibrated directly to the timeline tracks (both mobile & desktop)
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 65%', 'end 75%'],
  });

  // Sophisticated physics spring for slow, fluid, stately lotus gliding
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 45,
    damping: 24,
    mass: 1.5,
    restDelta: 0.001,
  });

  const [currentProgress, setCurrentProgress] = useState(0);
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 1.5 });
  const [vineDrawLength, setVineDrawLength] = useState(0);

  // Trigger celebratory confetti burst from an event card upon reveal
  const popEventConfetti = (eventId: string) => {
    const cardEl = document.getElementById(`event-card-${eventId}`);
    if (!cardEl) return;
    const rect = cardEl.getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height * 0.35) / window.innerHeight;

    if (y >= 0 && y <= 1.1) {
      confetti({
        particleCount: 50,
        spread: 65,
        origin: { x, y },
        colors: ['#DF7B9A', '#E09F3E', '#F5C75B', '#FFFDF9', '#B83B64'],
        ticks: 130,
        gravity: 0.95,
        scalar: 0.9,
      });
    }
  };

  // Reveal an event automatically when scrolled to
  const revealEvent = (id: string, withConfetti = true) => {
    setRevealedIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      if (withConfetti) {
        setTimeout(() => popEventConfetti(id), 60);
      }
      return next;
    });
  };

  // Monitor scroll progress to update cursor position along active SVG path (mobile or desktop)
  useEffect(() => {
    const updateAlongPath = (latest: number) => {
      setCurrentProgress(latest);

      const isDesktop = window.innerWidth >= 768;
      const activePath = isDesktop ? pathRef.current : mobilePathRef.current;

      if (activePath) {
        try {
          const totalLen = activePath.getTotalLength();
          if (totalLen > 0) {
            const targetLen = Math.min(Math.max(latest, 0.01), 0.99) * totalLen;
            const pt = activePath.getPointAtLength(targetLen);

            // Stop active vine stroke cleanly behind cursor so NO green stem peeks through petals
            setVineDrawLength(Math.max(0, targetLen - (isDesktop ? 36 : 24)));

            // Convert viewBox (0 0 200 1850) coordinates to percentages
            setCursorPos({
              x: (pt.x / 200) * 100,
              y: (pt.y / 1850) * 100,
            });
          }
        } catch {}
      }

      // Check event reveal thresholds automatically on scroll
      Object.entries(EVENT_THRESHOLDS).forEach(([eventId, threshold]) => {
        if (latest >= threshold) {
          revealEvent(eventId, true);
        }
      });
    };

    // Sync initial cursor coordinates immediately on mount & resize
    updateAlongPath(smoothProgress.get());
    const handleResize = () => updateAlongPath(smoothProgress.get());
    window.addEventListener('resize', handleResize);

    const unsubscribe = smoothProgress.on('change', updateAlongPath);

    return () => {
      unsubscribe();
      window.removeEventListener('resize', handleResize);
    };
  }, [smoothProgress]);

  // Separate events for desktop staggered 2-column layout:
  // Left: Event 1 (Mehendi), Event 3 (Haldi), Event 5 (Pheras)
  // Right: Event 2 (Sangeet), Event 4 (Wedding Ceremony)
  const leftEvents = [itinerary[0], itinerary[2], itinerary[4]].filter(Boolean);
  const rightEvents = [itinerary[1], itinerary[3]].filter(Boolean);

  // Render an Event Card component with smooth scroll reveal (NO lock/unlock buttons!)
  const renderEventCard = (ceremony: typeof itinerary[0]) => {
    const isRevealed = revealedIds.has(ceremony.id);

    return (
      <div
        key={ceremony.id}
        id={`event-card-${ceremony.id}`}
        className={`relative transition-all duration-700 ease-out transform ${
          isRevealed
            ? 'opacity-100 scale-100 drop-shadow-md'
            : 'opacity-40 scale-[0.98] blur-[0.3px] select-none pointer-events-none'
        }`}
      >
        <div
          className={`rounded-3xl p-4 sm:p-5 lg:p-7 border-2 transition-all duration-700 relative overflow-hidden backdrop-blur-[2px] ${
            isRevealed
              ? 'bg-white border-blush-200/90 shadow-xl'
              : 'bg-[#FFFDF9]/95 border-marigold-200/60 shadow-sm'
          }`}
        >
          {/* Top Header: Day, Date & Sacred Milestone Indicator */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blush-100/80 pb-2.5 mb-3.5">
            <span className="text-[10px] sm:text-xs font-sans font-bold tracking-wider sm:tracking-widest uppercase text-marigold-700 flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full shrink-0 ${isRevealed ? 'bg-marigold-500 animate-pulse' : 'bg-charcoal-muted/40'}`} />
              <span>{ceremony.dayDate} · {ceremony.dayNumber}</span>
            </span>

            {isRevealed ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blush-50 border border-blush-200 text-[10px] sm:text-[11px] font-sans font-bold text-blush-700 uppercase">
                <Sparkles className="w-3 h-3 text-marigold-500 shrink-0" />
                <span>{ceremony.hindiTitle}</span>
              </span>
            ) : (
              <span className="text-[10px] sm:text-[11px] font-serif italic text-charcoal-muted/70 tracking-wide">
                Unfolds on scroll ✧
              </span>
            )}
          </div>

          {/* Ceremony Name & Icon */}
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-cream-100 border border-blush-300 flex items-center justify-center shrink-0 shadow-sm">
                {getCeremonyIcon(ceremony.icon)}
              </div>
              <div className="min-w-0">
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-serif font-bold text-charcoal tracking-tight leading-snug">
                  {ceremony.name}
                </h3>
              </div>
            </div>
            {isRevealed && (
              <span className="text-xs sm:text-sm font-devanagari font-bold text-blush-600 shrink-0 pt-1">
                {ceremony.hindiTitle}
              </span>
            )}
          </div>

          {/* Subtitle */}
          <p className="text-xs sm:text-sm font-serif italic text-charcoal-soft mb-3.5">
            "{ceremony.subTitle}"
          </p>

          {/* Ceremony Full Details (Revealed gracefully when reached) */}
          <div className={`transition-all duration-700 ${isRevealed ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'}`}>
            {/* Timings & Courtyard - Stacks cleanly on narrow tablet cards (md), 2 cols on sm phones & lg desktop */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-2 mb-3.5 text-xs font-sans">
              <div className="flex items-center gap-2 p-2 rounded-xl bg-cream-50 border border-marigold-200/60 shadow-sm">
                <Clock className="w-3.5 h-3.5 text-marigold-600 shrink-0" />
                <div className="min-w-0">
                  <span className="font-bold text-charcoal block text-[10px] uppercase tracking-wider">Timing</span>
                  <span className="text-charcoal-muted text-[11px] font-medium block">{ceremony.time}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 p-2 rounded-xl bg-cream-50 border border-blush-200/60 shadow-sm">
                <MapPin className="w-3.5 h-3.5 text-blush-500 shrink-0" />
                <div className="min-w-0">
                  <span className="font-bold text-charcoal block text-[10px] uppercase tracking-wider">Courtyard</span>
                  <span className="text-charcoal-muted text-[11px] font-medium leading-snug block">{ceremony.venueArea}</span>
                </div>
              </div>
            </div>

            {/* Recommended Attire */}
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-blush-50/70 border border-blush-200 text-xs font-sans mb-3.5">
              <Shirt className="w-3.5 h-3.5 text-blush-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-blush-700 block text-[10px] uppercase tracking-wider">Recommended Attire</span>
                <span className="text-charcoal-soft text-[11px] font-medium leading-relaxed">{ceremony.dressCode}</span>
              </div>
            </div>

            {/* Description */}
            <p className="text-xs sm:text-sm font-sans text-charcoal-soft leading-relaxed mb-4">
              {ceremony.description}
            </p>

            {/* Watercolor Graphic Slot */}
            <div className="rounded-2xl overflow-hidden border-2 border-dashed border-marigold-300/80 bg-gradient-to-br from-blush-50/80 via-cream-50 to-amber-50/80 p-3 sm:p-4 text-center relative shadow-inner mb-3">
              {ceremony.watercolorGraphicUrl ? (
                <img
                  src={ceremony.watercolorGraphicUrl}
                  alt={`${ceremony.name} Watercolor Graphic`}
                  className="w-full h-32 sm:h-40 object-cover rounded-xl"
                />
              ) : (
                <div className="flex flex-col items-center justify-center py-2">
                  <span className="text-2xl mb-1">🌸</span>
                  <p className="text-xs font-sans font-bold text-charcoal tracking-wider uppercase">
                    [Watercolor {ceremony.name} Slot]
                  </p>
                  <p className="text-[10px] font-serif italic text-charcoal-muted mt-0.5 max-w-xs">
                    Custom watercolor animation ready
                  </p>
                </div>
              )}
            </div>

            {/* Vibes Tags */}
            <div className="flex flex-wrap gap-1.5 pt-2.5 border-t border-blush-100">
              {ceremony.vibes.map((vibe, vIdx) => (
                <span
                  key={vIdx}
                  className="px-2.5 py-0.5 rounded-full bg-cream-100 text-[10px] font-sans font-medium text-charcoal-soft border border-marigold-200/50"
                >
                  ✨ {vibe}
                </span>
              ))}
            </div>
          </div>

          {/* Elegant preview note when unrevealed */}
          {!isRevealed && (
            <div className="py-4 text-center">
              <p className="text-xs font-serif italic text-charcoal-muted">
                ✧ Ceremony details unfold as the sacred lotus arrives ✧
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <section
      id="itinerary"
      className="py-20 md:py-32 px-3 sm:px-6 md:px-8 bg-gradient-to-b from-cream-100 via-blush-50/35 to-cream-100 relative overflow-hidden"
    >
      {/* Background floral ambience */}
      <div className="absolute inset-0 pointer-events-none opacity-30 bg-[radial-gradient(#F5C75B_1px,transparent_1px)] [background-size:28px_28px]" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center mb-12 sm:mb-16 md:mb-24">
          <GlideIn direction="up" distance={30}>
            <div className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-white/90 border border-blush-200 shadow-xs text-[10px] sm:text-xs font-sans font-semibold text-blush-600 tracking-wider sm:tracking-widest uppercase mb-4 max-w-full">
              <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-marigold-500 shrink-0" />
              <span>॥ उत्सव यात्रा · Ceremony Itinerary ॥</span>
              <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-marigold-500 shrink-0" />
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal tracking-tight px-2">
              Two Days of Himalayan Celebrations
            </h2>

            <p className="text-sm md:text-base font-serif italic text-charcoal-soft mt-3 max-w-xl mx-auto px-2">
              "Follow the blooming lotus trail as our sacred ceremonies unfold amidst mountain breezes and forest echoes."
            </p>
          </GlideIn>
        </div>

        {/* Shared Scroll Target Wrapper for Synchronized Mobile & Desktop Vine Progress */}
        <div ref={timelineRef} className="relative">

        {/* =========================================================================
            TABLET & DESKTOP STAGGERED FORMATION (Left Col, Center Serpentine Lotus Vine, Right Col)
            Spacious vertical breathing room for a comfortable, luxurious reading experience
            ========================================================================= */}
        <div className="hidden md:flex items-start justify-between relative">
          {/* Left Column: Events 1 (Mehendi), 3 (Haldi), 5 (Pheras) */}
          <div className="w-[43%] flex flex-col gap-20 lg:gap-32 z-20">
            {leftEvents.map((ceremony) => renderEventCard(ceremony))}
          </div>

          {/* Center Column: Serpentine Lotus Pathway & Blooming Flower Trail */}
          <div className="w-[14%] self-stretch relative min-h-[1650px] lg:min-h-[1850px] z-10 pointer-events-none">
            {/* 1. Sinuous SVG Green Stem Vine */}
            <svg
              viewBox="0 0 200 1850"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full overflow-visible"
            >
              {/* Faint Guide Stem Path (Warm Subtle Gold - No Green Line showing through!) */}
              <path
                d="M 100 28
                   C 50 80, 30 120, 40 200
                   C 50 295, 150 450, 160 555
                   C 170 665, 50 815, 40 925
                   C 30 1035, 150 1185, 160 1295
                   C 170 1400, 50 1550, 40 1660
                   C 35 1740, 75 1800, 100 1820"
                fill="none"
                stroke="rgba(217, 160, 68, 0.22)"
                strokeWidth="3.5"
                strokeDasharray="4 6"
              />

              {/* Active Growing Vine Stem - Ends 36px before cursor so green line never touches petals */}
              <path
                ref={pathRef}
                d="M 100 28
                   C 50 80, 30 120, 40 200
                   C 50 295, 150 450, 160 555
                   C 170 665, 50 815, 40 925
                   C 30 1035, 150 1185, 160 1295
                   C 170 1400, 50 1550, 40 1660
                   C 35 1740, 75 1800, 100 1820"
                fill="none"
                stroke="#475f42"
                strokeWidth="4"
                strokeLinecap="round"
                style={{
                  strokeDasharray: 2200,
                  strokeDashoffset: Math.max(0, 2200 - vineDrawLength),
                }}
              />
            </svg>

            {/* 2. DENSE Blooming Watercolor Lotus Trail Nodes along Path (Closer Together) */}
            {DENSE_VINE_FLOWER_NODES.map((node) => {
              const isBloomed = currentProgress >= node.progressThreshold;
              const sizeClasses =
                node.size === 'lg'
                  ? 'w-10 h-10 md:w-12 md:h-12 lg:w-[56px] lg:h-[56px]'
                  : node.size === 'md'
                  ? 'w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12'
                  : 'w-6 h-6 md:w-7 md:h-7 lg:w-8 lg:h-8';

              return (
                <div
                  key={node.id}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-700 ease-out ${
                    isBloomed
                      ? 'scale-100 opacity-100 drop-shadow-md'
                      : 'scale-0 opacity-0 pointer-events-none'
                  }`}
                  style={{
                    left: `${node.xPercent}%`,
                    top: `${node.yPercent}%`,
                    transform: `translate(-50%, -50%) rotate(${node.rotation}deg) scale(${isBloomed ? 1 : 0})`,
                  }}
                >
                  <img
                    src={node.src}
                    alt="Blooming Lotus"
                    className={`${sizeClasses} object-contain select-none`}
                  />
                </div>
              );
            })}

            {/* 3. Traveling Master Lotus Cursor - Pure Lotus Blossom, ZERO STEM */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none transition-transform duration-75 ease-out"
              style={{
                left: `${cursorPos.x}%`,
                top: `${cursorPos.y}%`,
              }}
            >
              <div className="relative flex items-center justify-center">
                {/* Soft Backing Disc to guarantee zero line show-through */}
                <div className="absolute w-9 h-9 lg:w-11 lg:h-11 rounded-full bg-cream-50/90 shadow-sm" />
                {/* Glowing Aura */}
                <div className="absolute w-12 h-12 lg:w-16 lg:h-16 rounded-full bg-gradient-to-tr from-marigold-300/70 via-blush-400/40 to-transparent blur-md animate-pulse" />
                <picture>
                  <source srcSet="/assets/itinerary/lotus-cursor.webp" type="image/webp" />
                  <img
                    src="/assets/itinerary/lotus-cursor.png"
                    alt="Lotus Cursor"
                    className="w-10 h-10 md:w-11 md:h-11 lg:w-[52px] lg:h-[52px] object-contain select-none drop-shadow-[0_4px_12px_rgba(184,59,100,0.65)] relative z-10"
                  />
                </picture>
              </div>
            </div>
          </div>

          {/* Right Column: Events 2 (Sangeet), 4 (Wedding Ceremony) */}
          {/* Shifted down to create alternating staggered formation with generous vertical spacing */}
          <div className="w-[43%] flex flex-col gap-20 lg:gap-32 pt-36 md:pt-44 lg:pt-60 z-20">
            {rightEvents.map((ceremony) => renderEventCard(ceremony))}
          </div>
        </div>

        {/* =========================================================================
            MOBILE LAYOUT (Real Serpentine Lotus Vine Rail + Blooming Flowers + Traveling Lotus Cursor)
            ========================================================================= */}
        <div className="flex md:hidden items-start gap-2.5 sm:gap-4 relative">
          {/* Left Rail: Sinuous Serpentine Lotus Pathway & Blooming Flower Trail */}
          <div className="w-14 sm:w-16 shrink-0 self-stretch relative z-10 pointer-events-none">
            {/* 1. Sinuous SVG Green Stem Vine */}
            <svg
              viewBox="0 0 200 1850"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full overflow-visible"
            >
              {/* Faint Guide Stem Path */}
              <path
                d="M 100 28
                   C 50 80, 30 120, 40 200
                   C 50 295, 150 450, 160 555
                   C 170 665, 50 815, 40 925
                   C 30 1035, 150 1185, 160 1295
                   C 170 1400, 50 1550, 40 1660
                   C 35 1740, 75 1800, 100 1820"
                fill="none"
                stroke="rgba(217, 160, 68, 0.28)"
                strokeWidth="7"
                strokeDasharray="6 8"
              />

              {/* Active Growing Vine Stem on Mobile */}
              <path
                ref={mobilePathRef}
                d="M 100 28
                   C 50 80, 30 120, 40 200
                   C 50 295, 150 450, 160 555
                   C 170 665, 50 815, 40 925
                   C 30 1035, 150 1185, 160 1295
                   C 170 1400, 50 1550, 40 1660
                   C 35 1740, 75 1800, 100 1820"
                fill="none"
                stroke="#475f42"
                strokeWidth="8"
                strokeLinecap="round"
                style={{
                  strokeDasharray: 2200,
                  strokeDashoffset: Math.max(0, 2200 - vineDrawLength),
                }}
              />
            </svg>

            {/* 2. DENSE Blooming Watercolor Lotus Trail Nodes along Mobile Curve */}
            {DENSE_VINE_FLOWER_NODES.map((node) => {
              const isBloomed = currentProgress >= node.progressThreshold;
              const sizeClasses =
                node.size === 'lg'
                  ? 'w-8 h-8 sm:w-10 sm:h-10'
                  : node.size === 'md'
                  ? 'w-6 h-6 sm:w-8 sm:h-8'
                  : 'w-5 h-5 sm:w-6 sm:h-6';

              return (
                <div
                  key={`mob-${node.id}`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-700 ease-out ${
                    isBloomed
                      ? 'scale-100 opacity-100 drop-shadow-sm'
                      : 'scale-0 opacity-0 pointer-events-none'
                  }`}
                  style={{
                    left: `${node.xPercent}%`,
                    top: `${node.yPercent}%`,
                    transform: `translate(-50%, -50%) rotate(${node.rotation}deg) scale(${isBloomed ? 1 : 0})`,
                  }}
                >
                  <img
                    src={node.src}
                    alt="Blooming Lotus"
                    className={`${sizeClasses} object-contain select-none`}
                  />
                </div>
              );
            })}

            {/* 3. Traveling Master Lotus Cursor on Mobile Rail */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none transition-transform duration-75 ease-out"
              style={{
                left: `${cursorPos.x}%`,
                top: `${cursorPos.y}%`,
              }}
            >
              <div className="relative flex items-center justify-center">
                <div className="absolute w-8 h-8 rounded-full bg-cream-50/95 shadow-sm" />
                <div className="absolute w-12 h-12 rounded-full bg-gradient-to-tr from-marigold-300/75 via-blush-400/45 to-transparent blur-md animate-pulse" />
                <picture>
                  <source srcSet="/assets/itinerary/lotus-cursor.webp" type="image/webp" />
                  <img
                    src="/assets/itinerary/lotus-cursor.png"
                    alt="Lotus Cursor"
                    className="w-10 h-10 sm:w-11 sm:h-11 object-contain select-none drop-shadow-[0_3px_10px_rgba(184,59,100,0.65)] relative z-10"
                  />
                </picture>
              </div>
            </div>
          </div>

          {/* Right Column: Stacked Ceremony Cards */}
          <div className="flex-1 min-w-0 flex flex-col gap-10 pb-4 z-20">
            {itinerary.map((ceremony) => (
              <motion.div
                key={ceremony.id}
                onViewportEnter={() => revealEvent(ceremony.id, true)}
                viewport={{ once: true, amount: 0.2 }}
              >
                {renderEventCard(ceremony)}
              </motion.div>
            ))}
          </div>
        </div>

        </div>
      </div>
    </section>
  );
};
