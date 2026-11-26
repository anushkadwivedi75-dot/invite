import React, { useState } from 'react';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { DiyaMotif } from '@/components/motifs/DiyaMotif';
import { AipanBorder } from '@/components/motifs/AipanBorder';
import {
  UtensilsCrossed,
  Compass,
  Landmark,
  Route,
  ExternalLink,
  Car,
  Train,
  Plane,
} from 'lucide-react';
import { GlideIn, GlideStagger, GlideChild } from '@/components/animations/GlideIn';

export const SectionExplorer: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'food' | 'detours' | 'temples' | 'travel'>('food');
  const { explorer } = WEDDING_DATA;

  const tabs = [
    { id: 'food', label: 'Taste of Kumaon', icon: UtensilsCrossed, subtitle: 'Bal Mithai, Thalis & Cafes' },
    { id: 'detours', label: 'Jungle & Lake Detours', icon: Compass, subtitle: 'Safaris, Falls & Nainital' },
    { id: 'temples', label: 'Temple Blessings', icon: Landmark, subtitle: 'Garjiya Devi & Hanuman Dham' },
    { id: 'travel', label: 'Getting to Virasat Resort', icon: Route, subtitle: 'Road, Train & Air Hub' },
  ];

  const travelIcons: Record<string, React.ReactNode> = {
    Car: <Car className="w-5 h-5 text-blush-500" />,
    Train: <Train className="w-5 h-5 text-marigold-600" />,
    Plane: <Plane className="w-5 h-5 text-kumaon-pine" />,
  };

  return (
    <section id="explorer" className="py-20 md:py-28 px-4 bg-cream-50/70 relative overflow-hidden">
      {/* Scavenger Hunt Diya #4 */}
      <div className="absolute top-12 left-6 md:left-14 z-20">
        <DiyaMotif
          scavengerId="diya-explorer"
          name="Corbett Sal Diya"
          size="sm"
        />
      </div>

      <div className="max-w-5xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <GlideIn direction="up" distance={30}>
            <p className="text-xs md:text-sm font-sans font-bold tracking-[0.25em] text-marigold-600 uppercase mb-2">
              04 / THE ONE WITH THE MOUNTAIN GETAWAY
            </p>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal tracking-tight">
              Make a Trip of It. We'll Be Your Tour Guides.
            </h2>

            <p className="text-sm md:text-base font-serif italic text-charcoal-soft mt-3 max-w-xl mx-auto">
              "Because you came all the way to the hills—and Kumaon has too many wonders to rush home!"
            </p>
          </GlideIn>

          <AipanBorder variant="divider" />
        </div>

        {/* Tab Navigation Pill Bar */}
        <GlideIn direction="up" distance={25} delay={0.15}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 p-2 rounded-2xl bg-cream-100 border border-blush-200/80 max-w-4xl mx-auto mb-10 shadow-sm">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex flex-col items-center justify-center py-3 px-2 rounded-xl text-center transition-all ${
                    isActive
                      ? 'bg-white shadow-md border border-blush-300 text-blush-700'
                      : 'text-charcoal-soft hover:bg-white/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 mb-1 ${isActive ? 'text-blush-500' : 'text-charcoal-muted'}`} />
                  <span className="text-xs font-sans font-bold leading-tight">{tab.label}</span>
                  <span className="text-[10px] text-charcoal-muted font-sans hidden sm:block mt-0.5 line-clamp-1">{tab.subtitle}</span>
                </button>
              );
            })}
          </div>
        </GlideIn>

        {/* Tab Content Display with Staggered Card Entrance */}
        <div className="min-h-[380px]">
          {/* 1. Taste of Kumaon */}
          {activeTab === 'food' && (
            <GlideStagger key="food" staggerDelay={0.12} className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {explorer.kumaonTaste.map((spot, idx) => (
                <GlideChild key={idx} direction="up" distance={40}>
                  <div className="p-6 rounded-3xl bg-white/90 border border-blush-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow h-full">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-[10px] font-sans font-bold px-2 py-0.5 rounded-full bg-blush-100 text-blush-700 uppercase tracking-wider">
                          {spot.tag}
                        </span>
                        <span className="text-[11px] text-charcoal-muted font-sans font-medium">
                          {spot.distance}
                        </span>
                      </div>

                      <h4 className="text-lg font-serif font-bold text-charcoal">
                        {spot.name}
                      </h4>
                      <p className="text-xs font-sans text-blush-600 font-semibold mt-0.5">
                        {spot.category}
                      </p>

                      <p className="text-xs text-charcoal-soft mt-3 font-sans leading-relaxed">
                        {spot.description}
                      </p>

                      <div className="mt-4 p-3 rounded-xl bg-cream-50 border border-marigold-200 text-xs font-sans text-charcoal">
                        <span className="font-semibold text-marigold-700 block mb-0.5">✦ Pro-tip:</span>
                        {spot.recommendation}
                      </div>
                    </div>

                    <a
                      href={spot.mapLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-flex items-center justify-center gap-1.5 text-xs font-sans font-semibold text-blush-600 hover:text-blush-700 transition-colors pt-3 border-t border-blush-100"
                    >
                      <span>View on Google Maps</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </GlideChild>
              ))}
            </GlideStagger>
          )}

          {/* 2. Jungle & Lake Detours */}
          {activeTab === 'detours' && (
            <GlideStagger key="detours" staggerDelay={0.12} className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {explorer.detours.map((spot, idx) => (
                <GlideChild key={idx} direction="up" distance={40}>
                  <div className="p-6 rounded-3xl bg-white/90 border border-marigold-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow h-full">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-[10px] font-sans font-bold px-2 py-0.5 rounded-full bg-kumaon-pine/15 text-kumaon-forest uppercase tracking-wider">
                          {spot.tag}
                        </span>
                        <span className="text-[11px] text-charcoal-muted font-sans font-medium">
                          {spot.distance}
                        </span>
                      </div>

                      <h4 className="text-lg font-serif font-bold text-charcoal">
                        {spot.name}
                      </h4>
                      <p className="text-xs font-sans text-kumaon-pine font-semibold mt-0.5">
                        {spot.category}
                      </p>

                      <p className="text-xs text-charcoal-soft mt-3 font-sans leading-relaxed">
                        {spot.description}
                      </p>

                      <div className="mt-4 p-3 rounded-xl bg-kumaon-mist/30 border border-kumaon-sage/40 text-xs font-sans text-charcoal">
                        <span className="font-semibold text-kumaon-forest block mb-0.5">✦ Helpful Advice:</span>
                        {spot.recommendation}
                      </div>
                    </div>

                    <a
                      href={spot.mapLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-flex items-center justify-center gap-1.5 text-xs font-sans font-semibold text-kumaon-forest hover:text-kumaon-pine transition-colors pt-3 border-t border-kumaon-mist/60"
                    >
                      <span>Explore Location</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </GlideChild>
              ))}
            </GlideStagger>
          )}

          {/* 3. Temple Blessings & Heritage */}
          {activeTab === 'temples' && (
            <GlideStagger key="temples" staggerDelay={0.12} className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {explorer.temples.map((temple, idx) => (
                <GlideChild key={idx} direction="up" distance={40}>
                  <div className="p-7 rounded-3xl bg-white/95 border border-blush-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow h-full">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-[10px] font-sans font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 uppercase tracking-wider">
                          {temple.tag}
                        </span>
                        <span className="text-xs text-charcoal-muted font-sans font-medium">
                          {temple.distance}
                        </span>
                      </div>

                      <h4 className="text-2xl font-serif font-bold text-charcoal">
                        {temple.name}
                      </h4>
                      <p className="text-xs font-sans text-blush-600 font-semibold mt-0.5">
                        {temple.category}
                      </p>

                      <p className="text-xs md:text-sm text-charcoal-soft mt-3 font-sans leading-relaxed">
                        {temple.description}
                      </p>

                      <div className="mt-4 p-4 rounded-xl bg-cream-50 border border-marigold-200 text-xs font-serif italic text-charcoal">
                        <span className="font-sans font-bold text-marigold-700 not-italic block mb-0.5">✦ Couple's Witty Note:</span>
                        "{temple.recommendation}"
                      </div>
                    </div>

                    <a
                      href={temple.mapLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-flex items-center justify-center gap-1.5 text-xs font-sans font-semibold text-blush-600 hover:text-blush-700 transition-colors pt-3 border-t border-blush-100"
                    >
                      <span>View Directions & Maps</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </GlideChild>
              ))}
            </GlideStagger>
          )}

          {/* 4. Getting to Virasat Resort (Travel Hub) */}
          {activeTab === 'travel' && (
            <GlideStagger key="travel" staggerDelay={0.12} className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {explorer.travelHub.map((travel, idx) => (
                <GlideChild key={idx} direction="up" distance={40}>
                  <div className="p-6 rounded-3xl bg-white/95 border border-marigold-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow h-full">
                    <div>
                      <div className="w-12 h-12 rounded-2xl bg-cream-100 border border-marigold-300 flex items-center justify-center mb-4">
                        {travelIcons[travel.icon]}
                      </div>

                      <span className="text-xs font-sans font-bold text-marigold-700 uppercase tracking-wider">
                        {travel.mode}
                      </span>
                      <h4 className="text-lg font-serif font-bold text-charcoal mt-0.5">
                        {travel.title}
                      </h4>

                      <div className="mt-2 text-xs font-semibold text-blush-600 font-sans">
                        ⏱ Duration: {travel.duration}
                      </div>

                      <p className="text-xs text-charcoal-muted mt-1 font-mono text-[11px] bg-cream-50 p-2 rounded-lg border border-charcoal/5">
                        {travel.route}
                      </p>

                      <p className="text-xs text-charcoal-soft mt-3 font-sans leading-relaxed">
                        {travel.description}
                      </p>

                      <div className="mt-3 p-2.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs font-sans text-charcoal">
                        <span className="font-semibold text-amber-800">💡 Travel Tip: </span>
                        {travel.tip}
                      </div>
                    </div>

                    {travel.actionLabel && travel.actionUrl && (
                      <a
                        href={travel.actionUrl}
                        target={travel.actionUrl.startsWith('http') ? '_blank' : '_self'}
                        rel="noopener noreferrer"
                        className="mt-6 inline-flex items-center justify-center gap-1.5 text-xs font-sans font-semibold text-blush-600 hover:text-blush-700 transition-colors pt-3 border-t border-blush-100"
                      >
                        <span>{travel.actionLabel}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </GlideChild>
              ))}
            </GlideStagger>
          )}
        </div>
      </div>
    </section>
  );
};
