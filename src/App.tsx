import React, { useState } from 'react';
import { ScavengerHuntProvider } from '@/context/ScavengerHuntContext';
import { DrapedOpeningGate } from '@/components/sections/DrapedOpeningGate';
import { HeroSection } from '@/components/sections/HeroSection';
import { SectionTwoPaths } from '@/components/sections/SectionTwoPaths';
import { SectionSecretDate } from '@/components/sections/SectionSecretDate';
import { SectionCountdown } from '@/components/sections/SectionCountdown';
import { MascotCard } from '@/components/sections/MascotCard';
import { SectionCelebration } from '@/components/sections/SectionCelebration';
import { SectionExplorer } from '@/components/sections/SectionExplorer';
import { SectionStats } from '@/components/sections/SectionStats';
import { SectionRsvp } from '@/components/sections/SectionRsvp';
import { SectionMakeItYours } from '@/components/sections/SectionMakeItYours';
import { SectionJourneyMap } from '@/components/sections/SectionJourneyMap';
import { SectionWishes } from '@/components/sections/SectionWishes';
import { SectionClosingCredits } from '@/components/sections/SectionClosingCredits';
import { FloatingAudioPill } from '@/components/FloatingAudioPill';
import { FloatingPetals } from '@/components/motifs/FloralGarlands';
import { ScavengerHuntModal } from '@/components/interactive/ScavengerHuntModal';

export const App: React.FC = () => {
  const [hasUnfolded, setHasUnfolded] = useState<boolean>(false);

  return (
    <ScavengerHuntProvider>
      <div className="min-h-screen bg-cream-100 text-charcoal font-sans relative selection:bg-blush-200 selection:text-blush-700">
        {/* Pre-Entry Draped Curtain / Envelope Gate */}
        {!hasUnfolded && (
          <DrapedOpeningGate onUnfold={() => setHasUnfolded(true)} />
        )}

        {/* Floating audio control */}
        <FloatingAudioPill />

        {/* Floating gentle petal particles across the page */}
        <FloatingPetals />

        {/* Global Scavenger Hunt Modal */}
        <ScavengerHuntModal />

        {/* Main Wedding Invitation Experience */}
        <main className="relative">
          {/* Hero Section with Jharokha & Rotating Seal */}
          <HeroSection />

          {/* 01 / Two Paths Meet in the Mountains */}
          <SectionTwoPaths />

          {/* 02 / Secret Date Reveal (Scratch Card + Guess) */}
          <SectionSecretDate />

          {/* Countdown & Smart Calendar (.ics + Google Cal) */}
          <SectionCountdown />

          {/* Mascot Easter Egg Card */}
          <MascotCard />

          {/* 03 / Multi-Event Celebration & Live Corbett Weather */}
          <SectionCelebration />

          {/* 04 / The Corbett & Uttarakhand Explorer (4 Tabs) */}
          <SectionExplorer />

          {/* Fun Stats Counters */}
          <SectionStats />

          {/* 05 / RSVP Reservation Form */}
          <SectionRsvp />

          {/* 06 / Interactive Studio (Boarding Pass, Photo Frame, Aipan) */}
          <SectionMakeItYours />

          {/* 07 / Milestone Journey Map */}
          <SectionJourneyMap />

          {/* 08 / Wishes Wall (Advice & Roasts) */}
          <SectionWishes />

          {/* Closing Sunset Mandap & End Credits */}
          <SectionClosingCredits />
        </main>
      </div>
    </ScavengerHuntProvider>
  );
};

export default App;
