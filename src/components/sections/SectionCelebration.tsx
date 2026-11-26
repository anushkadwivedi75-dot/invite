import React from 'react';
import { motion } from 'framer-motion';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { useCorbettWeather } from '@/hooks/useCorbettWeather';
import { DiyaMotif } from '@/components/motifs/DiyaMotif';
import { AipanBorder } from '@/components/motifs/AipanBorder';
import {
  Sun,
  Music,
  Crown,
  Heart,
  MapPin,
  Clock,
  ExternalLink,
  CloudSun,
  Shirt,
} from 'lucide-react';
import { GlideIn, GlideStagger, GlideChild } from '@/components/animations/GlideIn';

export const SectionCelebration: React.FC = () => {
  const { itinerary, venue } = WEDDING_DATA;
  const weather = useCorbettWeather();

  return (
    <section id="celebration" className="py-20 md:py-28 px-4 bg-cream-100 relative overflow-hidden">
      {/* Scavenger Hunt Diya #3 */}
      <div className="absolute top-12 right-6 md:right-16 z-20">
        <DiyaMotif
          scavengerId="diya-schedule"
          name="Sangeet Spark Diya"
          size="sm"
        />
      </div>

      <div className="max-w-5xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-14">
          <GlideIn direction="up" distance={30}>
            <p className="text-xs md:text-sm font-sans font-bold tracking-[0.25em] text-blush-600 uppercase mb-2">
              03 / THE CELEBRATION
            </p>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal tracking-tight">
              Meet Us Where the Forest Meets the Hills
            </h2>

            <p className="text-sm md:text-base font-serif italic text-charcoal-soft mt-3 max-w-xl mx-auto">
              "Two days of sunlit yellow courtyards, crisp bonfire beats, royal pheras, and Himalayan starlight."
            </p>
          </GlideIn>

          <AipanBorder variant="divider" />
        </div>

        {/* Live Corbett Weather & Venue Widget Bar */}
        <GlideIn direction="scale" distance={35} delay={0.15}>
          <div className="mb-14 p-6 rounded-3xl bg-white/90 border border-marigold-200/80 shadow-md backdrop-blur-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            {/* Weather Status */}
            <div className="md:col-span-2 flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-100/70 border border-amber-300/80 flex items-center justify-center shrink-0 text-amber-600">
                <CloudSun className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-sans font-bold tracking-wider uppercase text-kumaon-pine">
                    Live Jim Corbett Weather
                  </span>
                  {weather.isLive && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Live Open-Meteo feed"></span>
                  )}
                </div>

                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-2xl font-serif font-bold text-charcoal">
                    {weather.temperature}°C
                  </span>
                  <span className="text-xs text-charcoal-soft font-sans font-medium">
                    · {weather.condition}
                  </span>
                </div>

                <p className="text-xs text-charcoal-muted mt-1 font-sans">
                  {weather.mountainNote}
                </p>
              </div>
            </div>

            {/* Venue Pin and Directions Action */}
            <div className="md:border-l md:border-blush-200 md:pl-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-blush-600 uppercase tracking-wider">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Venue Location</span>
                </div>
                <h4 className="text-sm font-serif font-bold text-charcoal mt-1">
                  {venue.name}
                </h4>
                <p className="text-[11px] text-charcoal-muted line-clamp-1">
                  {venue.city}, {venue.state}
                </p>
              </div>

              <a
                href={venue.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blush-500 hover:bg-blush-600 text-white font-sans text-xs font-semibold transition-colors shadow-sm"
              >
                <span>Find your way to us</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </GlideIn>

        {/* Multi-Event North Indian Itinerary Cards with Staggered Entrance */}
        <GlideStagger staggerDelay={0.16} className="space-y-8">
          {itinerary.map((event, index) => (
            <GlideChild key={event.id} direction="up" distance={50}>
              <motion.div
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className={`p-6 sm:p-8 rounded-3xl bg-gradient-to-br ${event.themeColor} bg-white/70 backdrop-blur-sm border shadow-md relative overflow-hidden`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                  
                  {/* Event Main Details */}
                  <div className="flex-1">
                    {/* Day Badge & Time */}
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className="px-3 py-1 rounded-full bg-white/90 border border-charcoal/10 text-xs font-bold text-charcoal uppercase tracking-wider font-sans">
                        {event.dayNumber} · {event.date}
                      </span>
                      <div className="inline-flex items-center gap-1 text-xs font-semibold text-blush-700 bg-blush-100/90 px-3 py-1 rounded-full border border-blush-200">
                        <Clock className="w-3 h-3" />
                        <span>{event.time}</span>
                      </div>
                    </div>

                    {/* Title & Subtitle */}
                    <h3 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal">
                      {event.name}
                    </h3>
                    <p className="text-xs md:text-sm font-devanagari text-blush-600 font-semibold mt-0.5">
                      {event.hindiTitle}
                    </p>
                    <p className="text-xs font-sans font-semibold text-marigold-600 tracking-wide uppercase mt-1">
                      "{event.subTitle}"
                    </p>

                    <p className="text-xs md:text-sm text-charcoal-soft mt-3 font-sans leading-relaxed max-w-2xl">
                      {event.description}
                    </p>

                    {/* Vibes / Elements Pills */}
                    <div className="flex flex-wrap items-center gap-2 mt-4">
                      {event.vibes.map((vibe, vIdx) => (
                        <span
                          key={vIdx}
                          className="text-[11px] font-sans px-2.5 py-1 rounded-lg bg-white/80 border border-charcoal/10 text-charcoal-soft"
                        >
                          ✦ {vibe}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Event Sidebar: Venue Area & Dress Code */}
                  <div className="md:w-64 shrink-0 p-4 rounded-2xl bg-white/80 border border-charcoal/10 flex flex-col gap-3 justify-center">
                    <div>
                      <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-charcoal-muted flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-blush-500" />
                        Venue Setting
                      </span>
                      <p className="text-xs font-serif font-bold text-charcoal mt-0.5">
                        {event.venueArea}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-charcoal/10">
                      <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-charcoal-muted flex items-center gap-1">
                        <Shirt className="w-3 h-3 text-marigold-600" />
                        Dress Code
                      </span>
                      <p className="text-xs font-sans text-charcoal font-medium mt-0.5">
                        {event.dressCode}
                      </p>
                    </div>
                  </div>

                </div>
              </motion.div>
            </GlideChild>
          ))}
        </GlideStagger>
      </div>
    </section>
  );
};
