import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Send, CheckCircle2, User, Users, CalendarCheck, MessageSquare, Sparkles } from 'lucide-react';
import { audioEngine } from '@/utils/audioEngine';
import { GlideIn } from '@/components/animations/GlideIn';

export const SectionRsvp: React.FC = () => {
  const [formData, setFormData] = useState({
    guestName: '',
    guestCount: '2',
    attendance: 'both',
    note: '',
    songRequest: '',
    honeyPot: '', // bot protection trap
  });

  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.honeyPot) {
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      audioEngine.playCelebrationChime();

      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#F7D6E0', '#FDE6A8', '#E09F3E', '#B83B64'],
      });

      try {
        localStorage.setItem("vr_wedding_rsvp", JSON.stringify(formData));
      } catch {
        // ignore
      }
    }, 600);
  };

  return (
    <section id="rsvp" className="py-20 md:py-28 px-4 bg-cream-100 relative">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <GlideIn direction="up" distance={30}>
            <p className="text-xs md:text-sm font-sans font-bold tracking-[0.25em] text-blush-600 uppercase mb-2">
              05 / GUEST RESERVATION
            </p>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal tracking-tight">
              Are You Coming? We'll Save You a Seat.
            </h2>

            <p className="text-sm md:text-base font-serif italic text-charcoal-soft mt-3 max-w-lg mx-auto">
              "Your presence in the Kumaon hills means the world to us and our families."
            </p>
          </GlideIn>
        </div>

        <GlideIn direction="scale" distance={40} delay={0.15}>
          <div className="p-8 sm:p-10 rounded-3xl bg-white/95 border-2 border-blush-300 shadow-xl relative overflow-hidden">
            {/* Honeypot field (hidden from real users, traps automated bots) */}
            <input
              type="text"
              name="honeyPot"
              value={formData.honeyPot}
              onChange={(e) => setFormData({ ...formData, honeyPot: e.target.value })}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            {isSubmitted ? (
              <div className="text-center py-10 animate-fadeIn">
                <div className="w-16 h-16 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <h3 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal">
                  We're So Excited to Have You!
                </h3>

                <p className="text-sm text-charcoal-soft font-sans mt-2 max-w-md mx-auto">
                  Thank you, <span className="font-bold text-blush-600">{formData.guestName}</span>! Your RSVP has been confirmed for {formData.guestCount} {parseInt(formData.guestCount) > 1 ? 'guests' : 'guest'}.
                </p>

                <div className="mt-6 p-4 rounded-2xl bg-cream-50 border border-marigold-200 max-w-sm mx-auto text-xs text-charcoal-muted font-sans">
                  Pack your warmest shawl and get your sangeet playlist ready. Jim Corbett is waiting! 🏔️✨
                </div>

                <button
                  onClick={() => setIsSubmitted(false)}
                  className="mt-6 text-xs font-semibold text-blush-600 underline underline-offset-4"
                >
                  Modify my RSVP details
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Guest Name */}
                <div>
                  <label className="block text-xs font-sans font-bold uppercase tracking-wider text-charcoal mb-2 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-blush-500" />
                    Your Name (or Family Name) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ananya & Kunal Sharma"
                    value={formData.guestName}
                    onChange={(e) => setFormData({ ...formData, guestName: e.target.value })}
                    className="w-full px-4 py-3 text-sm rounded-xl border border-blush-300 focus:outline-none focus:ring-2 focus:ring-blush-400 bg-cream-50 text-charcoal"
                  />
                </div>

                {/* Number of Guests & Attendance Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-sans font-bold uppercase tracking-wider text-charcoal mb-2 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-marigold-600" />
                      Number of Guests *
                    </label>
                    <select
                      value={formData.guestCount}
                      onChange={(e) => setFormData({ ...formData, guestCount: e.target.value })}
                      className="w-full px-4 py-3 text-sm rounded-xl border border-blush-300 focus:outline-none focus:ring-2 focus:ring-blush-400 bg-cream-50 text-charcoal"
                    >
                      <option value="1">1 Person (Just me)</option>
                      <option value="2">2 People (Couple / +1)</option>
                      <option value="3">3 People</option>
                      <option value="4">4 People (Family of four)</option>
                      <option value="5">5 People</option>
                      <option value="6">6 People</option>
                      <option value="7+">7+ People (Big Family Crew!)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-sans font-bold uppercase tracking-wider text-charcoal mb-2 flex items-center gap-1.5">
                      <CalendarCheck className="w-3.5 h-3.5 text-kumaon-pine" />
                      Attendance Option *
                    </label>
                    <select
                      value={formData.attendance}
                      onChange={(e) => setFormData({ ...formData, attendance: e.target.value })}
                      className="w-full px-4 py-3 text-sm rounded-xl border border-blush-300 focus:outline-none focus:ring-2 focus:ring-blush-400 bg-cream-50 text-charcoal"
                    >
                      <option value="both">Both Days (30th & 31st Jan) 🌟</option>
                      <option value="day1">Day 1 Only (30 Jan - Haldi & Sangeet)</option>
                      <option value="day2">Day 2 Only (31 Jan - Baraat & Pheras)</option>
                      <option value="afar">Cheering with love from afar ❤️</option>
                    </select>
                  </div>
                </div>

                {/* Travel / Dietary / Stay Note */}
                <div>
                  <label className="block text-xs font-sans font-bold uppercase tracking-wider text-charcoal mb-2 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-blush-500" />
                    Travel / Stay / Dietary Requirements
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Need train station pickup? Jain / vegan preferences? Traveling with infants? Let us know!"
                    value={formData.note}
                    onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-blush-300 focus:outline-none focus:ring-2 focus:ring-blush-400 bg-cream-50 text-charcoal"
                  />
                </div>

                {/* Sangeet Song Request */}
                <div>
                  <label className="block text-xs font-sans font-bold uppercase tracking-wider text-charcoal mb-2 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-marigold-600" />
                    Sangeet Song You Can't Resist Dancing To
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. London Thumakda or Gallan Goodiyaan"
                    value={formData.songRequest}
                    onChange={(e) => setFormData({ ...formData, songRequest: e.target.value })}
                    className="w-full px-4 py-3 text-sm rounded-xl border border-blush-300 focus:outline-none focus:ring-2 focus:ring-blush-400 bg-cream-50 text-charcoal"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 rounded-full bg-gradient-to-r from-blush-500 via-blush-600 to-marigold-500 hover:from-blush-600 hover:to-marigold-600 text-white font-sans font-semibold text-sm md:text-base tracking-wide shadow-lg shadow-blush-300/50 hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? "Saving your seat..." : "Confirm My RSVP"}</span>
                </button>
              </form>
            )}
          </div>
        </GlideIn>
      </div>
    </section>
  );
};
