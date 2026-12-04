import React from 'react';
import { ScavengerHuntProvider } from '@/context/ScavengerHuntContext';
import { AnimatedScenicHero } from '@/components/sections/AnimatedScenicHero';
import { HeroSection } from '@/components/sections/HeroSection';
import { SectionSecretDate } from '@/components/sections/SectionSecretDate';
import { SectionLocation } from '@/components/sections/SectionLocation';
import { SectionItineraryJourney } from '@/components/sections/SectionItineraryJourney';
import { SectionRsvp } from '@/components/sections/SectionRsvp';
import { SectionWishes } from '@/components/sections/SectionWishes';
import { SectionClosingCredits } from '@/components/sections/SectionClosingCredits';
import { FloatingAudioPill } from '@/components/FloatingAudioPill';
import { FloatingPetals } from '@/components/motifs/FloralGarlands';
import { ScavengerHuntModal } from '@/components/interactive/ScavengerHuntModal';
import { ScrollProgressBar } from '@/components/animations/GlideIn';

export const App: React.FC = () => {
  return (
    <ScavengerHuntProvider>
      <div className="min-h-screen bg-cream-100 text-charcoal font-sans relative overflow-x-clip selection:bg-blush-200 selection:text-blush-700">
        {/* Scroll Progress Indicator */}
        <ScrollProgressBar />

        {/* Floating Audio Control Pill */}
        <FloatingAudioPill />

        {/* Floating Gentle Petal Particles Across Page */}
        <FloatingPetals />

        {/* Global Scavenger Hunt Modal */}
        <ScavengerHuntModal />

        {/* Main Wedding Invitation Frames Sequence */}
        <main className="relative">
          {/* Intro Hero: Video & Typewriter First Names */}
          <AnimatedScenicHero />

          {/* Frame 1: Editorial Full Names (Vaishali Shukla & Rishabh Agrawal), Jharokha Arch, Rotating Seal & Kumaon Mountains */}
          <HeroSection />

          {/* Frame 2: Secret Date Reveal (Swift & Smooth Scratchpad) */}
          <SectionSecretDate />

          {/* Frame 3: Location Description & Clickable Google Maps Button */}
          <SectionLocation />

          {/* Frame 4: 2-Day Ceremony Itinerary with Traveling Cursor & Watercolor Modals */}
          <SectionItineraryJourney />

          {/* Frame 5: Are You Coming? RSVP Frame (Unfolds Details Below Button) */}
          <SectionRsvp />

          {/* Frame 6: Blessings & Loving Roasts Wall (Clean & Live Posting) */}
          <SectionWishes />

          {/* Frame 7: Boundless, Unboxed Cinematic Outro */}
          <SectionClosingCredits />
        </main>
      </div>
    </ScavengerHuntProvider>
  );
};

export default App;
