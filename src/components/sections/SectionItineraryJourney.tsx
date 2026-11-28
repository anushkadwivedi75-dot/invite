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
  Lock,
  CheckCircle2,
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

// 52 DENSE LOTUS FLOWER NODES PACKED CLOSELY ALONG THE SERPENTINE CURVE
// Ensures continuous, lush, overlapping lotus blooming as seen in the reference watercolor trail
interface VineFlowerNode {
  id: string;
  progressThreshold: number;
  xPercent: number; // 0 to 100 relative to SVG viewBox width (200)
  yPercent: number; // 0 to 100 relative to SVG viewBox height (2400)
  size: 'sm' | 'md' | 'lg';
  src: string;
  rotation: number;
}

const DENSE_VINE_FLOWER_NODES: VineFlowerNode[] = [
  { id: 'f-0', progressThreshold: 0, xPercent: 50, yPercent: 1.25, size: 'md', src: '/assets/itinerary/lotus-flower-mid.webp', rotation: -5 },
  { id: 'f-1', progressThreshold: 0.02, xPercent: 43.8, yPercent: 2.2, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: -8 },
  { id: 'f-2', progressThreshold: 0.04, xPercent: 37.5, yPercent: 3.5, size: 'lg', src: '/assets/itinerary/lotus-flower-base.webp', rotation: -12 },
  { id: 'f-3', progressThreshold: 0.06, xPercent: 32.1, yPercent: 4.9, size: 'sm', src: '/assets/itinerary/lotus-flower-side.webp', rotation: -10 },
  { id: 'f-4', progressThreshold: 0.08, xPercent: 27.8, yPercent: 6.5, size: 'md', src: '/assets/itinerary/lotus-flower-mid.webp', rotation: -14 },
  { id: 'f-5', progressThreshold: 0.1, xPercent: 24.8, yPercent: 8.2, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: -8 },
  { id: 'f-6', progressThreshold: 0.12, xPercent: 22.9, yPercent: 10.1, size: 'lg', src: '/assets/itinerary/lotus-flower-base.webp', rotation: -12 },
  { id: 'f-7', progressThreshold: 0.14, xPercent: 22.3, yPercent: 12.1, size: 'sm', src: '/assets/itinerary/lotus-flower-side.webp', rotation: 6 },
  { id: 'f-8', progressThreshold: 0.16, xPercent: 23.0, yPercent: 14.2, size: 'md', src: '/assets/itinerary/lotus-flower-mid.webp', rotation: 12 },
  { id: 'f-9', progressThreshold: 0.18, xPercent: 25.1, yPercent: 16.3, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: 16 },
  { id: 'f-10', progressThreshold: 0.2, xPercent: 28.5, yPercent: 18.5, size: 'lg', src: '/assets/itinerary/lotus-flower-base.webp', rotation: 18 },
  { id: 'f-11', progressThreshold: 0.22, xPercent: 33.2, yPercent: 20.7, size: 'sm', src: '/assets/itinerary/lotus-flower-side.webp', rotation: 14 },
  { id: 'f-12', progressThreshold: 0.24, xPercent: 39.1, yPercent: 22.9, size: 'md', src: '/assets/itinerary/lotus-flower-mid.webp', rotation: 16 },
  { id: 'f-13', progressThreshold: 0.26, xPercent: 46.2, yPercent: 25.1, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: 12 },
  { id: 'f-14', progressThreshold: 0.28, xPercent: 54.2, yPercent: 27.2, size: 'lg', src: '/assets/itinerary/lotus-flower-base.webp', rotation: 15 },
  { id: 'f-15', progressThreshold: 0.3, xPercent: 62.7, yPercent: 29.3, size: 'sm', src: '/assets/itinerary/lotus-flower-side.webp', rotation: 14 },
  { id: 'f-16', progressThreshold: 0.32, xPercent: 71.3, yPercent: 31.4, size: 'md', src: '/assets/itinerary/lotus-flower-mid.webp', rotation: 12 },
  { id: 'f-17', progressThreshold: 0.34, xPercent: 78.8, yPercent: 33.5, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: 8 },
  { id: 'f-18', progressThreshold: 0.36, xPercent: 80.0, yPercent: 35.5, size: 'lg', src: '/assets/itinerary/lotus-flower-base.webp', rotation: -6 },
  { id: 'f-19', progressThreshold: 0.38, xPercent: 77.5, yPercent: 37.6, size: 'sm', src: '/assets/itinerary/lotus-flower-side.webp', rotation: -12 },
  { id: 'f-20', progressThreshold: 0.4, xPercent: 72.8, yPercent: 39.7, size: 'md', src: '/assets/itinerary/lotus-flower-mid.webp', rotation: -16 },
  { id: 'f-21', progressThreshold: 0.42, xPercent: 66.5, yPercent: 41.8, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: -14 },
  { id: 'f-22', progressThreshold: 0.44, xPercent: 59.1, yPercent: 43.9, size: 'lg', src: '/assets/itinerary/lotus-flower-base.webp', rotation: -15 },
  { id: 'f-23', progressThreshold: 0.46, xPercent: 51.0, yPercent: 46.1, size: 'sm', src: '/assets/itinerary/lotus-flower-side.webp', rotation: -12 },
  { id: 'f-24', progressThreshold: 0.48, xPercent: 42.8, yPercent: 48.3, size: 'md', src: '/assets/itinerary/lotus-flower-mid.webp', rotation: -16 },
  { id: 'f-25', progressThreshold: 0.5, xPercent: 35.0, yPercent: 50.5, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: -14 },
  { id: 'f-26', progressThreshold: 0.52, xPercent: 28.1, yPercent: 52.8, size: 'lg', src: '/assets/itinerary/lotus-flower-base.webp', rotation: -12 },
  { id: 'f-27', progressThreshold: 0.54, xPercent: 22.8, yPercent: 55.2, size: 'sm', src: '/assets/itinerary/lotus-flower-side.webp', rotation: -6 },
  { id: 'f-28', progressThreshold: 0.56, xPercent: 21.0, yPercent: 57.6, size: 'md', src: '/assets/itinerary/lotus-flower-mid.webp', rotation: 8 },
  { id: 'f-29', progressThreshold: 0.58, xPercent: 23.2, yPercent: 60.1, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: 14 },
  { id: 'f-30', progressThreshold: 0.6, xPercent: 28.5, yPercent: 62.6, size: 'lg', src: '/assets/itinerary/lotus-flower-base.webp', rotation: 16 },
  { id: 'f-31', progressThreshold: 0.62, xPercent: 36.3, yPercent: 65.0, size: 'sm', src: '/assets/itinerary/lotus-flower-side.webp', rotation: 15 },
  { id: 'f-32', progressThreshold: 0.64, xPercent: 45.8, yPercent: 67.4, size: 'md', src: '/assets/itinerary/lotus-flower-mid.webp', rotation: 14 },
  { id: 'f-33', progressThreshold: 0.66, xPercent: 56.1, yPercent: 69.8, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: 12 },
  { id: 'f-34', progressThreshold: 0.68, xPercent: 66.4, yPercent: 72.1, size: 'lg', src: '/assets/itinerary/lotus-flower-base.webp', rotation: 15 },
  { id: 'f-35', progressThreshold: 0.7, xPercent: 75.2, yPercent: 74.3, size: 'sm', src: '/assets/itinerary/lotus-flower-side.webp', rotation: 10 },
  { id: 'f-36', progressThreshold: 0.72, xPercent: 80.0, yPercent: 76.5, size: 'md', src: '/assets/itinerary/lotus-flower-mid.webp', rotation: -4 },
  { id: 'f-37', progressThreshold: 0.74, xPercent: 78.0, yPercent: 78.6, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: -12 },
  { id: 'f-38', progressThreshold: 0.76, xPercent: 73.0, yPercent: 80.7, size: 'lg', src: '/assets/itinerary/lotus-flower-base.webp', rotation: -15 },
  { id: 'f-39', progressThreshold: 0.78, xPercent: 65.8, yPercent: 82.8, size: 'sm', src: '/assets/itinerary/lotus-flower-side.webp', rotation: -14 },
  { id: 'f-40', progressThreshold: 0.8, xPercent: 57.2, yPercent: 85.0, size: 'md', src: '/assets/itinerary/lotus-flower-mid.webp', rotation: -16 },
  { id: 'f-41', progressThreshold: 0.82, xPercent: 47.8, yPercent: 87.2, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: -12 },
  { id: 'f-42', progressThreshold: 0.84, xPercent: 38.4, yPercent: 89.5, size: 'lg', src: '/assets/itinerary/lotus-flower-base.webp', rotation: -14 },
  { id: 'f-43', progressThreshold: 0.86, xPercent: 29.8, yPercent: 91.8, size: 'sm', src: '/assets/itinerary/lotus-flower-side.webp', rotation: -10 },
  { id: 'f-44', progressThreshold: 0.88, xPercent: 23.5, yPercent: 94.1, size: 'md', src: '/assets/itinerary/lotus-flower-mid.webp', rotation: -4 },
  { id: 'f-45', progressThreshold: 0.9, xPercent: 21.0, yPercent: 96.0, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: 4 },
  { id: 'f-46', progressThreshold: 0.92, xPercent: 23.5, yPercent: 97.2, size: 'lg', src: '/assets/itinerary/lotus-flower-base.webp', rotation: 8 },
  { id: 'f-47', progressThreshold: 0.94, xPercent: 28.5, yPercent: 98.0, size: 'sm', src: '/assets/itinerary/lotus-flower-side.webp', rotation: 10 },
  { id: 'f-48', progressThreshold: 0.96, xPercent: 35.0, yPercent: 98.6, size: 'md', src: '/assets/itinerary/lotus-flower-mid.webp', rotation: 8 },
  { id: 'f-49', progressThreshold: 0.98, xPercent: 42.5, yPercent: 99.1, size: 'sm', src: '/assets/itinerary/lotus-flower-sm.webp', rotation: 4 },
  { id: 'f-50', progressThreshold: 1.0, xPercent: 50.0, yPercent: 99.6, size: 'lg', src: '/assets/itinerary/lotus-flower-base.webp', rotation: 0 },
];

// Event reveal milestones along the spaced-out journey
const EVENT_THRESHOLDS: Record<string, number> = {
  'day-1-mehendi': 0.08,
  'day-1-sangeet': 0.28,
  'day-2-haldi': 0.48,
  'day-2-wedding': 0.68,
  'day-2-pheras': 0.88,
};

export const SectionItineraryJourney: React.FC = () => {
  const { itinerary } = WEDDING_DATA;
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  // Set of unlocked event IDs (starts with Mehendi unlocked for instant delight)
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set(['day-1-mehendi']));

  // Expanded scroll range to slow down the cursor progress and make it graceful & sophisticated
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 80%', 'end 20%'],
  });

  // Sophisticated, weighted physics spring for leisurely, fluid lotus gliding
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 60,
    damping: 24,
    mass: 1.3,
    restDelta: 0.001,
  });

  const [currentProgress, setCurrentProgress] = useState(0);
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 1.25 });

  // Trigger celebratory confetti burst from an event card
  const popEventConfetti = (eventId: string) => {
    const cardEl = document.getElementById(`event-card-${eventId}`);
    if (!cardEl) return;
    const rect = cardEl.getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height * 0.35) / window.innerHeight;

    if (y >= 0 && y <= 1.1) {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { x, y },
        colors: ['#DF7B9A', '#E09F3E', '#F5C75B', '#FFFDF9', '#B83B64'],
        ticks: 130,
        gravity: 0.95,
        scalar: 0.9,
      });
    }
  };

  // Unlock an event manually or on scroll
  const unlockEvent = (id: string, withConfetti = true) => {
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

  // Monitor scroll progress to update cursor position & reveal upcoming events
  useEffect(() => {
    const unsubscribe = smoothProgress.on('change', (latest) => {
      setCurrentProgress(latest);

      // 1. Calculate lotus cursor coordinates along SVG path
      if (pathRef.current) {
        try {
          const totalLen = pathRef.current.getTotalLength();
          const targetLen = Math.min(Math.max(latest, 0.001), 0.999) * totalLen;
          const pt = pathRef.current.getPointAtLength(targetLen);
          // Convert viewBox (0 0 200 2400) coordinates to percentages
          setCursorPos({
            x: (pt.x / 200) * 100,
            y: (pt.y / 2400) * 100,
          });
        } catch {}
      }

      // 2. Check event reveal thresholds
      Object.entries(EVENT_THRESHOLDS).forEach(([eventId, threshold]) => {
        if (latest >= threshold && !revealedIds.has(eventId)) {
          unlockEvent(eventId, true);
        }
      });
    });

    return () => unsubscribe();
  }, [smoothProgress, revealedIds]);

  // Separate events for desktop staggered 2-column layout:
  // Left: Event 1 (Mehendi), Event 3 (Haldi), Event 5 (Pheras)
  // Right: Event 2 (Sangeet), Event 4 (Wedding Ceremony)
  const leftEvents = [itinerary[0], itinerary[2], itinerary[4]].filter(Boolean);
  const rightEvents = [itinerary[1], itinerary[3]].filter(Boolean);

  // Render an Event Card: completely hidden/opaque before scroll, unveiling with confetti on reveal
  const renderEventCard = (ceremony: typeof itinerary[0]) => {
    const isUnlocked = revealedIds.has(ceremony.id);

    return (
      <div
        key={ceremony.id}
        id={`event-card-${ceremony.id}`}
        className="relative transition-all duration-700 ease-out"
      >
        {isUnlocked ? (
          /* =========================================================================
              REVEALED / UNLOCKED EVENT CARD
              Fully revealed with celebratory styling, confetti, and complete details
              ========================================================================= */
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl p-5 sm:p-7 border-2 border-blush-200/90 bg-white/95 shadow-xl hover:shadow-2xl relative overflow-hidden backdrop-blur-xs transition-all duration-500"
          >
            {/* Top Header: Day, Date & Unlock Status */}
            <div className="flex items-center justify-between border-b border-blush-100/80 pb-2.5 mb-3.5">
              <span className="text-[11px] sm:text-xs font-sans font-bold tracking-widest uppercase text-marigold-700 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-marigold-500 animate-pulse" />
                {ceremony.dayDate} · {ceremony.dayNumber}
              </span>

              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blush-100/80 border border-blush-200 text-[10px] sm:text-[11px] font-sans font-bold text-blush-700 uppercase">
                <CheckCircle2 className="w-3 h-3 text-kumaon-pine" />
                <span>UNLOCKED</span>
              </span>
            </div>

            {/* Hindi Title & Ceremony Name */}
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-cream-100 border border-blush-300 flex items-center justify-center shrink-0 shadow-2xs">
                  {getCeremonyIcon(ceremony.icon)}
                </div>
                <div>
                  <h3 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal tracking-tight">
                    {ceremony.name}
                  </h3>
                </div>
              </div>
              <span className="text-xs sm:text-sm font-devanagari font-bold text-blush-600 shrink-0">
                {ceremony.hindiTitle}
              </span>
            </div>

            {/* Subtitle */}
            <p className="text-xs sm:text-sm font-serif italic text-charcoal-soft mb-3.5">
              "{ceremony.subTitle}"
            </p>

            {/* Timings & Courtyard */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3.5 text-xs font-sans">
              <div className="flex items-center gap-2 p-2 rounded-xl bg-cream-50 border border-marigold-200/60 shadow-2xs">
                <Clock className="w-3.5 h-3.5 text-marigold-600 shrink-0" />
                <div>
                  <span className="font-bold text-charcoal block text-[10px] uppercase tracking-wider">Timing</span>
                  <span className="text-charcoal-muted text-[11px] font-medium">{ceremony.time}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 p-2 rounded-xl bg-cream-50 border border-blush-200/60 shadow-2xs">
                <MapPin className="w-3.5 h-3.5 text-blush-500 shrink-0" />
                <div>
                  <span className="font-bold text-charcoal block text-[10px] uppercase tracking-wider">Courtyard</span>
                  <span className="text-charcoal-muted text-[11px] font-medium line-clamp-1">{ceremony.venueArea}</span>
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
          </motion.div>
        ) : (
          /* =========================================================================
              OPAQUE SEALED CARD BEFORE SCROLL REVEAL
              100% solid, opaque royal parchment - ceremony details completely hidden
              ========================================================================= */
          <div className="rounded-3xl p-7 sm:p-9 border-2 border-dashed border-marigold-300/90 bg-[#FFFDF9] shadow-md flex flex-col items-center justify-center text-center relative overflow-hidden transition-all duration-500">
            {/* Ambient Watermark Floral Pattern */}
            <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#E09F3E_1px,transparent_1px)] [background-size:20px_20px]" />

            <div className="relative z-10 flex flex-col items-center">
              {/* Royal Seal Padlock Icon */}
              <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-marigold-100 to-amber-50 border-2 border-marigold-400 flex items-center justify-center text-marigold-600 mb-3.5 shadow-sm">
                <Lock className="w-6 h-6 text-blush-600 animate-pulse" />
              </div>

              {/* Day & Date Tag */}
              <span className="text-[11px] sm:text-xs font-sans font-bold tracking-[0.2em] uppercase text-marigold-700 mb-1.5">
                {ceremony.dayDate} · {ceremony.dayNumber}
              </span>

              {/* Ceremony Name */}
              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal tracking-tight mb-1">
                {ceremony.name}
              </h3>

              {/* Hindi Title */}
              <p className="text-xs sm:text-sm font-devanagari font-semibold text-blush-600 mb-2.5">
                {ceremony.hindiTitle}
              </p>

              {/* Teaser Note */}
              <p className="text-xs font-serif italic text-charcoal-muted max-w-xs mb-4">
                "Scroll with the blooming lotus trail to unveil this ceremony with celebratory confetti ✧"
              </p>

              {/* Manual Reveal Button */}
              <button
                onClick={() => unlockEvent(ceremony.id, true)}
                className="px-5 py-2 rounded-full bg-cream-50 hover:bg-blush-50 border border-blush-300 text-xs font-sans font-bold text-blush-700 shadow-2xs hover:shadow-xs transition-all"
              >
                Tap to Reveal Now ✧
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <section
      id="itinerary"
      ref={containerRef}
      className="py-24 md:py-32 px-3 sm:px-6 md:px-8 bg-gradient-to-b from-cream-100 via-blush-50/35 to-cream-100 relative overflow-hidden"
    >
      {/* Background floral ambience */}
      <div className="absolute inset-0 pointer-events-none opacity-30 bg-[radial-gradient(#F5C75B_1px,transparent_1px)] [background-size:28px_28px]" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center mb-20 md:mb-28">
          <GlideIn direction="up" distance={30}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-blush-200 shadow-xs text-xs font-sans font-semibold text-blush-600 tracking-widest uppercase mb-4">
              <Sparkles className="w-3.5 h-3.5 text-marigold-500" />
              <span>॥ उत्सव यात्रा · Ceremony Itinerary ॥</span>
              <Sparkles className="w-3.5 h-3.5 text-marigold-500" />
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal tracking-tight">
              Two Days of Himalayan Celebrations
            </h2>

            <p className="text-sm md:text-base font-serif italic text-charcoal-soft mt-3 max-w-xl mx-auto">
              "Follow the blooming lotus trail as our sacred ceremonies unfold amidst mountain breezes and forest echoes."
            </p>
          </GlideIn>
        </div>

        {/* =========================================================================
            DESKTOP STAGGERED FORMATION (Left Col, Center Serpentine Lotus Vine, Right Col)
            Spaced significantly apart vertically (gap-72 lg:gap-88) for an uncrowded journey
            ========================================================================= */}
        <div className="hidden md:flex items-start justify-between relative min-h-[2400px]">
          {/* Left Column: Events 1 (Mehendi), 3 (Haldi), 5 (Pheras) */}
          <div className="w-[43%] flex flex-col gap-64 lg:gap-80 z-20">
            {leftEvents.map((ceremony) => renderEventCard(ceremony))}
          </div>

          {/* Center Column: Sinuous Vine Pathway & 52 DENSE Blooming Watercolor Lotuses */}
          <div className="w-[14%] self-stretch relative min-h-[2400px] z-10 pointer-events-none">
            {/* 1. Sinuous SVG Green Stem Vine */}
            <svg
              viewBox="0 0 200 2400"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full overflow-visible"
            >
              {/* Faint Guide Stem Path */}
              <path
                d="M 100 30
                   C 50 100, 30 180, 40 280
                   C 50 420, 150 600, 160 760
                   C 170 920, 50 1100, 40 1260
                   C 30 1420, 150 1600, 160 1760
                   C 170 1920, 50 2100, 40 2240
                   C 35 2320, 75 2370, 100 2390"
                fill="none"
                stroke="rgba(92, 116, 87, 0.25)"
                strokeWidth="4"
                strokeDasharray="4 6"
              />

              {/* Active Growing Vine Stem */}
              <path
                ref={pathRef}
                d="M 100 30
                   C 50 100, 30 180, 40 280
                   C 50 420, 150 600, 160 760
                   C 170 920, 50 1100, 40 1260
                   C 30 1420, 150 1600, 160 1760
                   C 170 1920, 50 2100, 40 2240
                   C 35 2320, 75 2370, 100 2390"
                fill="none"
                stroke="#475f42"
                strokeWidth="4.5"
                strokeLinecap="round"
                style={{
                  strokeDasharray: 2800,
                  strokeDashoffset: 2800 * (1 - Math.min(Math.max(currentProgress, 0.005), 1)),
                }}
              />
            </svg>

            {/* 2. DENSE Blooming Watercolor Lotus Trail Nodes along Path (Packed Close Together) */}
            {DENSE_VINE_FLOWER_NODES.map((node) => {
              const isBloomed = currentProgress >= node.progressThreshold;
              const sizeClasses =
                node.size === 'lg'
                  ? 'w-13 h-13 sm:w-15 sm:h-15'
                  : node.size === 'md'
                  ? 'w-10 h-10 sm:w-12 sm:h-12'
                  : 'w-7 h-7 sm:w-8 sm:h-8';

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
                {/* Golden Radial Halo */}
                <div className="absolute w-14 h-14 rounded-full bg-gradient-to-tr from-marigold-300/80 via-blush-400/50 to-transparent blur-md animate-pulse" />
                <img
                  src="/assets/itinerary/lotus-cursor.webp"
                  alt="Lotus Cursor"
                  className="w-13 h-13 object-contain select-none drop-shadow-[0_4px_12px_rgba(184,59,100,0.65)]"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Events 2 (Sangeet), 4 (Wedding Ceremony) */}
          {/* Shifted down significantly (pt-[460px] lg:pt-[520px]) so cards are completely separated vertically */}
          <div className="w-[43%] flex flex-col gap-64 lg:gap-80 pt-[460px] lg:pt-[520px] z-20">
            {rightEvents.map((ceremony) => renderEventCard(ceremony))}
          </div>
        </div>

        {/* =========================================================================
            MOBILE LAYOUT (Sequential with Winding Vine alongside cards)
            ========================================================================= */}
        <div className="md:hidden relative space-y-16">
          {/* Mobile Serpentine Vine line on left */}
          <div className="absolute top-4 bottom-4 left-4 w-1 bg-gradient-to-b from-marigold-400 via-kumaon-pine to-amber-600 rounded-full opacity-60 pointer-events-none" />

          {itinerary.map((ceremony) => (
            <div key={ceremony.id} className="pl-9 relative">
              {/* Node Blossom Indicator */}
              <div className="absolute left-1 top-6 -translate-x-1/2 w-6 h-6 rounded-full bg-cream-50 border-2 border-blush-400 flex items-center justify-center shadow-xs">
                <span className="w-2 h-2 rounded-full bg-blush-500" />
              </div>
              {renderEventCard(ceremony)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
