import React from 'react';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { Mountain, Coffee, Sparkles, Utensils } from 'lucide-react';
import { GlideIn, GlideStagger, GlideChild } from '@/components/animations/GlideIn';

export const SectionStats: React.FC = () => {
  const { weddingStats } = WEDDING_DATA;

  const iconMap: Record<string, React.ReactNode> = {
    Mountain: <Mountain className="w-6 h-6 text-kumaon-pine" />,
    Coffee: <Coffee className="w-6 h-6 text-amber-700" />,
    Sparkles: <Sparkles className="w-6 h-6 text-blush-500" />,
    Utensils: <Utensils className="w-6 h-6 text-marigold-600" />,
  };

  return (
    <section className="py-16 md:py-20 px-4 bg-gradient-to-r from-blush-100/40 via-cream-50 to-marigold-100/40 border-y border-blush-200/80">
      <div className="max-w-5xl mx-auto text-center">
        {/* Header */}
        <GlideIn direction="up" distance={30}>
          <p className="text-xs md:text-sm font-sans font-bold tracking-[0.25em] text-blush-600 uppercase mb-2">
            THE ONE WITH THE NUMBERS
          </p>

          <h3 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-charcoal tracking-tight">
            By the Foothills & The Numbers
          </h3>
        </GlideIn>

        <GlideStagger staggerDelay={0.12} className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10">
          {weddingStats.map((stat, idx) => (
            <GlideChild key={idx} direction="up" distance={35}>
              <div
                className="p-6 rounded-3xl bg-white/80 backdrop-blur-sm border border-blush-200 shadow-sm flex flex-col items-center justify-center transition-all hover:scale-105 hover:shadow-md h-full"
              >
                <div className="w-12 h-12 rounded-2xl bg-cream-100 border border-blush-300 flex items-center justify-center mb-3">
                  {iconMap[stat.icon]}
                </div>

                <div className="text-3xl sm:text-4xl font-serif font-bold text-charcoal tabular-nums">
                  {stat.value}
                  <span className="text-xl sm:text-2xl font-serif text-blush-500 font-normal">
                    {stat.suffix}
                  </span>
                </div>

                <p className="text-xs font-sans font-semibold text-charcoal-muted mt-2 max-w-[140px] leading-snug">
                  {stat.label}
                </p>
              </div>
            </GlideChild>
          ))}
        </GlideStagger>
      </div>
    </section>
  );
};
