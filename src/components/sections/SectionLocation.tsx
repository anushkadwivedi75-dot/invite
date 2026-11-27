import React from 'react';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { MapPin, Navigation, Sparkles } from 'lucide-react';
import { GlideIn } from '@/components/animations/GlideIn';

export const SectionLocation: React.FC = () => {
  const { venue } = WEDDING_DATA;

  return (
    <section id="location" className="py-20 md:py-28 px-4 bg-cream-100 relative overflow-hidden">
      {/* Subtle decorative background aura */}
      <div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(#DF7B9A_1px,transparent_1px)] [background-size:24px_24px]" />

      <div className="max-w-3xl mx-auto text-center relative z-10">
        {/* Eyebrow */}
        <GlideIn direction="up" distance={25}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cream-50 border border-blush-200 shadow-xs text-xs font-sans font-semibold text-blush-600 tracking-widest uppercase mb-4">
            <Sparkles className="w-3.5 h-3.5 text-marigold-500" />
            <span>॥ विवाह स्थल · The Destination ॥</span>
            <Sparkles className="w-3.5 h-3.5 text-marigold-500" />
          </div>
        </GlideIn>

        {/* Location Name */}
        <GlideIn direction="up" distance={30} delay={0.15}>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-charcoal tracking-tight">
            {venue.name}
          </h2>
          <p className="text-base sm:text-lg md:text-xl font-serif italic text-blush-600 mt-2">
            {venue.resortSubname}, {venue.state}
          </p>
        </GlideIn>

        {/* Location Description */}
        <GlideIn direction="up" distance={25} delay={0.25}>
          <div className="my-8 max-w-xl mx-auto">
            <p className="text-sm sm:text-base font-serif italic text-charcoal-soft leading-relaxed">
              "{venue.aestheticNotes}. An intimate mountain sanctuary framed by whistling pines and riverstone courtyards where our forever begins."
            </p>
            <div className="mt-4 flex items-center justify-center gap-1.5 text-xs sm:text-sm font-sans font-medium text-charcoal-muted">
              <MapPin className="w-4 h-4 text-blush-500 shrink-0" />
              <span>{venue.address}</span>
            </div>
          </div>
        </GlideIn>

        {/* Clickable Google Maps Button */}
        <GlideIn direction="up" distance={25} delay={0.35}>
          <div className="pt-2">
            <a
              href={venue.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center gap-3 px-8 sm:px-10 py-4 rounded-full bg-gradient-to-r from-blush-500 via-blush-600 to-marigold-500 hover:from-blush-600 hover:to-marigold-600 text-white font-sans font-bold text-xs sm:text-sm tracking-[0.18em] uppercase shadow-lg shadow-blush-500/25 hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 border border-white/60"
            >
              <Navigation className="w-4 h-4 transition-transform group-hover:rotate-45" />
              <span>Open in Google Maps</span>
              <span className="text-sm font-bold transition-transform group-hover:translate-x-1">
                ↗
              </span>
            </a>
          </div>
        </GlideIn>
      </div>
    </section>
  );
};
