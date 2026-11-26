import React, { useState } from 'react';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { RotateCcw, Sparkles, Navigation } from 'lucide-react';
import { GlideIn } from '@/components/animations/GlideIn';

export const SectionJourneyMap: React.FC = () => {
  const { journeyMilestones } = WEDDING_DATA;
  const [selectedMilestone, setSelectedMilestone] = useState<number>(0);
  const [activeStep, setActiveStep] = useState<number>(3); // All unlocked by default

  const current = journeyMilestones[selectedMilestone];

  const handleReplay = () => {
    setActiveStep(0);
    setSelectedMilestone(0);
    const interval = setInterval(() => {
      setActiveStep((prev) => {
        if (prev >= journeyMilestones.length - 1) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 900);
  };

  return (
    <section className="py-20 md:py-28 px-4 bg-cream-50/80 border-t border-blush-200 relative overflow-hidden">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <GlideIn direction="up" distance={30}>
            <p className="text-xs md:text-sm font-sans font-bold tracking-[0.25em] text-marigold-600 uppercase mb-2">
              07 / OUR STORY · THE HIMALAYAN ROUTE
            </p>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal tracking-tight">
              Two Paths Leading to Jim Corbett
            </h2>

            <p className="text-sm md:text-base font-serif italic text-charcoal-soft mt-3 max-w-lg mx-auto">
              "From city coffee chats to mountain ridges, every step guided us here."
            </p>
          </GlideIn>
        </div>

        {/* Interactive SVG Route Map with Glide Entrance */}
        <GlideIn direction="scale" distance={40} delay={0.2} duration={0.95}>
          <div className="p-6 md:p-8 rounded-3xl bg-white border border-blush-200 shadow-md mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-sans font-bold text-blush-600 uppercase tracking-wider">
                <Navigation className="w-3.5 h-3.5" />
                <span>Interactive Story Trail</span>
              </div>
              <button
                onClick={handleReplay}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-cream-100 hover:bg-cream-200 text-charcoal text-xs font-sans font-semibold transition-colors"
              >
                <RotateCcw className="w-3 h-3 text-blush-500" />
                <span>Replay ↺</span>
              </button>
            </div>

            {/* SVG Map Path */}
            <div className="relative w-full overflow-x-auto py-6">
              <svg viewBox="0 0 760 140" className="w-full min-w-[580px] h-32 select-none">
                <defs>
                  <linearGradient id="routeGrad" x1="0" y1="0" x2="760" y2="0" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#F7D6E0" />
                    <stop offset="50%" stopColor="#F5C75B" />
                    <stop offset="100%" stopColor="#B83B64" />
                  </linearGradient>
                </defs>

                {/* Curving Himalayan Road Path */}
                <path
                  d="M 60 70 Q 180 20 280 70 T 500 70 T 700 70"
                  fill="none"
                  stroke="#E8D8C4"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <path
                  d="M 60 70 Q 180 20 280 70 T 500 70 T 700 70"
                  fill="none"
                  stroke="url(#routeGrad)"
                  strokeWidth="4"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                />

                {/* Milestone Pins */}
                {journeyMilestones.map((milestone, idx) => {
                  const positions = [
                    { cx: 60, cy: 70 },
                    { cx: 280, cy: 70 },
                    { cx: 500, cy: 70 },
                    { cx: 700, cy: 70 },
                  ];
                  const pos = positions[idx];
                  const isSelected = selectedMilestone === idx;
                  const isPassed = activeStep >= idx;

                  return (
                    <g
                      key={milestone.id}
                      onClick={() => setSelectedMilestone(idx)}
                      className="cursor-pointer group"
                    >
                      {/* Pulsing ring if selected */}
                      {isSelected && (
                        <circle cx={pos.cx} cy={pos.cy} r="20" fill="#B83B64" opacity="0.2" className="animate-ping" />
                      )}
                      {/* Node circle */}
                      <circle
                        cx={pos.cx}
                        cy={pos.cy}
                        r={isSelected ? 14 : 10}
                        fill={isPassed ? (idx === 3 ? '#B83B64' : '#E09F3E') : '#FFFFFF'}
                        stroke={idx === 3 ? '#B83B64' : '#E09F3E'}
                        strokeWidth="3"
                        className="transition-transform group-hover:scale-125"
                      />
                      {/* Inner icon/marker */}
                      <circle cx={pos.cx} cy={pos.cy} r="4" fill="#FFFFFF" />

                      {/* Milestone Year Label */}
                      <text
                        x={pos.cx}
                        y={pos.cy - 22}
                        textAnchor="middle"
                        fill="#736368"
                        fontSize="10"
                        fontFamily="Plus Jakarta Sans"
                        fontWeight="bold"
                      >
                        {milestone.year}
                      </text>

                      {/* Location Name */}
                      <text
                        x={pos.cx}
                        y={pos.cy + 30}
                        textAnchor="middle"
                        fill={isSelected ? '#B83B64' : '#2A1E22'}
                        fontSize="11"
                        fontFamily="Plus Jakarta Sans"
                        fontWeight={isSelected ? 'bold' : 'normal'}
                      >
                        {milestone.location}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Active Milestone Detail Card */}
            <div className="mt-4 p-5 rounded-2xl bg-cream-50 border border-blush-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-sans font-bold px-2 py-0.5 rounded-full bg-blush-100 text-blush-700">
                    {current.year}
                  </span>
                  <span className="text-xs text-charcoal-muted font-sans font-semibold">
                    {current.distanceKm} km along the journey
                  </span>
                </div>
                <h4 className="text-lg font-serif font-bold text-charcoal mt-1">
                  {current.title} · <span className="font-sans font-medium text-xs text-kumaon-pine">{current.location}</span>
                </h4>
                <p className="text-xs md:text-sm text-charcoal-soft font-sans mt-2 max-w-xl">
                  {current.story}
                </p>
              </div>

              <div className="shrink-0 p-3 rounded-xl bg-white border border-marigold-200 text-xs font-sans font-semibold text-marigold-800 flex items-center gap-1.5 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-marigold-600" />
                <span>{current.highlight}</span>
              </div>
            </div>
          </div>
        </GlideIn>
      </div>
    </section>
  );
};
