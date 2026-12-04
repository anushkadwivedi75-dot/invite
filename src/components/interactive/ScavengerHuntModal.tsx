import React from 'react';
import { useScavengerHunt } from '@/context/ScavengerHuntContext';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { Sparkles, Trophy, X, CheckCircle2 } from 'lucide-react';

export const ScavengerHuntModal: React.FC = () => {
  const { isUnlocked, showModal, setShowModal, foundItems, totalItems } = useScavengerHunt();
  const { scavengerHunt } = WEDDING_DATA;

  if (!showModal && !isUnlocked) return null;

  return (
    <>
      {/* Floating tracker pill if in progress */}
      {!isUnlocked && foundItems.length > 0 && (
        <div
          onClick={() => setShowModal(true)}
          className="fixed bottom-3 left-3 sm:bottom-6 sm:left-6 z-40 bg-white/95 border border-marigold-300 shadow-lg rounded-full px-3 sm:px-4 py-2 flex items-center gap-1.5 sm:gap-2 cursor-pointer transition-transform hover:scale-105 active:scale-95"
          title="Click to view Scavenger Hunt Clues"
        >
          <span className="text-sm sm:text-base animate-pulse">🪔</span>
          <span className="text-[11px] sm:text-xs font-sans font-bold text-charcoal">
            Diyas: {foundItems.length}/{totalItems}
          </span>
        </div>
      )}

      {/* Celebration Modal when open or unlocked */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative max-w-md w-full max-h-[90dvh] overflow-y-auto bg-cream-50 rounded-3xl p-5 sm:p-6 md:p-8 border-2 border-marigold-300 shadow-2xl text-center">
            
            {/* Close button */}
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-cream-200 hover:bg-cream-300 text-charcoal flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {isUnlocked ? (
              <div>
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-marigold-300 to-amber-400 text-amber-900 flex items-center justify-center mx-auto mb-4 shadow-lg animate-bounce">
                  <Trophy className="w-8 h-8" />
                </div>

                <div className="inline-block px-3 py-1 rounded-full bg-marigold-100 border border-marigold-300 text-[11px] font-sans font-bold text-marigold-800 uppercase tracking-widest mb-3">
                  ✦ EXCLUSIVE REWARD UNLOCKED ✦
                </div>

                <h3 className="text-2xl md:text-3xl font-serif font-bold text-charcoal">
                  {scavengerHunt.badgeTitle}
                </h3>

                <p className="text-xs md:text-sm font-sans text-charcoal-soft mt-3 leading-relaxed">
                  {scavengerHunt.badgeRewardMessage}
                </p>

                {/* Digital VIP Pass Card */}
                <div className="mt-6 p-5 rounded-2xl bg-gradient-to-br from-blush-100 via-marigold-50 to-amber-100 border-2 border-dashed border-marigold-400 text-left shadow-inner">
                  <div className="flex justify-between items-center text-xs font-sans font-bold text-blush-700 uppercase">
                    <span>VIP FRONT-ROW BADGE</span>
                    <span>#RV-2027</span>
                  </div>
                  <div className="mt-3 text-lg font-serif font-bold text-charcoal">
                    Vaishali Shukla & Rishabh Agrawal Baraat Pass
                  </div>
                  <div className="text-xs text-charcoal-muted mt-1 font-sans">
                    Valid for: Front-Row Bonfire Seating & Extra Bal Mithai!
                  </div>
                  <div className="mt-4 pt-3 border-t border-marigold-300/60 flex items-center justify-between text-[11px] font-mono text-charcoal-soft">
                    <span>STATUS: ALL 5 DIYAS DISCOVERED</span>
                    <span className="text-emerald-700 font-bold">VERIFIED ✓</span>
                  </div>
                </div>

                <button
                  onClick={() => setShowModal(false)}
                  className="mt-6 w-full py-3 rounded-full bg-blush-500 hover:bg-blush-600 text-white font-sans text-xs font-bold tracking-wider uppercase transition-colors"
                >
                  Awesome, Take Me Back!
                </button>
              </div>
            ) : (
              <div>
                <span className="text-4xl block mb-2">🪔</span>
                <h3 className="text-2xl font-serif font-bold text-charcoal">
                  Sacred Kumaon Symbols Quest
                </h3>
                <p className="text-xs text-charcoal-soft mt-2 mb-6">
                  Find all 5 glowing symbols hidden across our invitation page to unlock the digital VIP pass!
                </p>

                {/* Quest checklist */}
                <div className="space-y-2.5 text-left text-xs font-sans max-h-60 overflow-y-auto pr-1">
                  {scavengerHunt.items.map((item) => {
                    const found = foundItems.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`p-3 rounded-xl border flex items-center justify-between ${
                          found
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-cream-100 border-blush-200 text-charcoal-soft'
                        }`}
                      >
                        <div>
                          <div className="font-bold flex items-center gap-1.5">
                            <span>{found ? '✓' : '✦'}</span>
                            <span>{item.title}</span>
                          </div>
                          <div className="text-[11px] text-charcoal-muted mt-0.5">
                            Hint: {item.hint} ({item.locationName})
                          </div>
                        </div>
                        {found && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                      </div>
                    );
                  })}
                </div>

                <button
                  onClick={() => setShowModal(false)}
                  className="mt-6 w-full py-2.5 rounded-full bg-cream-200 hover:bg-cream-300 text-charcoal font-sans text-xs font-semibold transition-colors"
                >
                  Keep Searching
                </button>
              </div>
            )}

          </div>
        </div>
      )}
    </>
  );
};
