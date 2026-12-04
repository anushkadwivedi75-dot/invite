import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Send, CheckCircle2, User, Users, CalendarCheck, MessageSquare, Sparkles, ChevronDown, Heart } from 'lucide-react';
import { audioEngine } from '@/utils/audioEngine';
import { GlideIn } from '@/components/animations/GlideIn';

export const SectionRsvp: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [formData, setFormData] = useState({
    guestName: '',
    guestCount: '2',
    attendance: 'both',
    note: '',
    songRequest: '',
    honeyPot: '', // bot trap
  });

  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.honeyPot) return;

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      audioEngine.playCelebrationChime();

      confetti({
        particleCount: 75,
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
    <section id="rsvp" className="py-14 sm:py-20 md:py-28 px-4 bg-cream-100 relative overflow-hidden">
      <div className="max-w-2xl mx-auto text-center">
        {/* Header */}
        <GlideIn direction="up" distance={30}>
          <div className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-white/80 border border-blush-200 shadow-xs text-[10px] sm:text-xs font-sans font-semibold text-blush-600 tracking-wider sm:tracking-widest uppercase mb-4 max-w-full">
            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-marigold-500 shrink-0" />
            <span>॥ उपस्थिति सूचना · RSVP ॥</span>
            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-marigold-500 shrink-0" />
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal tracking-tight">
            Are You Coming?
          </h2>

          <p className="text-sm md:text-base font-serif italic text-charcoal-soft mt-2.5 max-w-lg mx-auto">
            "Together with our families, we can't wait to celebrate amidst the misty Kumaon hills."
          </p>
        </GlideIn>

        {/* =========================================================================
            PROPER RSVP FRAME LIKE REFERENCE SITE
            Shows "I'm Coming" hero button, and smoothly unfolds details right below it!
            ========================================================================= */}
        <GlideIn direction="scale" distance={35} delay={0.15}>
          <div className="mt-8">
          {isSubmitted ? (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-8 sm:p-10 rounded-3xl bg-white/95 border-2 border-emerald-300 shadow-xl text-center"
            >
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
                Pack your warmest shawls and comfortable dancing shoes. Jim Corbett awaits! 🏔️✨
              </div>

              <button
                onClick={() => {
                  setIsSubmitted(false);
                  setIsExpanded(true);
                }}
                className="mt-6 text-xs font-semibold text-blush-600 underline underline-offset-4 cursor-pointer"
              >
                Modify my RSVP details
              </button>
            </motion.div>
          ) : (
            <div className="p-5 sm:p-8 md:p-10 rounded-3xl bg-white/95 border-2 border-blush-300 shadow-xl relative overflow-hidden">
              {/* "I'm Coming" Button */}
              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className="group relative inline-flex items-center justify-center gap-2.5 sm:gap-3 px-7 sm:px-12 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-blush-500 via-blush-600 to-marigold-500 hover:from-blush-600 hover:to-marigold-600 text-white font-sans font-bold text-xs sm:text-sm tracking-[0.16em] sm:tracking-[0.2em] uppercase shadow-lg shadow-blush-500/30 hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer border border-white/80"
              >
                <Heart className="w-4 h-4 fill-white" />
                <span>{isExpanded ? "Hide Details" : "I'm Coming!"}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-300 ${
                    isExpanded ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <p className="text-[11px] sm:text-xs font-serif italic text-charcoal-muted mt-3">
                {isExpanded ? "Please provide your guest details below" : "Tap above to fill in your guest details"}
              </p>

              {/* Unfolded Details Section (Smoothly appears right below button) */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, y: -10 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -10 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden pt-8 mt-6 border-t border-blush-100 text-left"
                  >
                    <form onSubmit={handleSubmit} className="space-y-5">
                      {/* Honeypot */}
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
                          className="w-full px-4 py-3 text-base sm:text-sm rounded-xl border border-blush-300 focus:outline-none focus:ring-2 focus:ring-blush-400 bg-cream-50 text-charcoal"
                        />
                      </div>

                      {/* Number of Guests & Attendance Selection */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-sans font-bold uppercase tracking-wider text-charcoal mb-2 flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5 text-marigold-600" />
                            Number of Guests *
                          </label>
                          <select
                            value={formData.guestCount}
                            onChange={(e) => setFormData({ ...formData, guestCount: e.target.value })}
                            className="w-full px-4 py-3 text-base sm:text-sm rounded-xl border border-blush-300 focus:outline-none focus:ring-2 focus:ring-blush-400 bg-cream-50 text-charcoal"
                          >
                            <option value="1">1 Person (Just me)</option>
                            <option value="2">2 People (Couple / +1)</option>
                            <option value="3">3 People</option>
                            <option value="4">4 People (Family)</option>
                            <option value="5">5+ People</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-sans font-bold uppercase tracking-wider text-charcoal mb-2 flex items-center gap-1.5">
                            <CalendarCheck className="w-3.5 h-3.5 text-blush-500" />
                            Ceremony Attendance *
                          </label>
                          <select
                            value={formData.attendance}
                            onChange={(e) => setFormData({ ...formData, attendance: e.target.value })}
                            className="w-full px-4 py-3 text-base sm:text-sm rounded-xl border border-blush-300 focus:outline-none focus:ring-2 focus:ring-blush-400 bg-cream-50 text-charcoal"
                          >
                            <option value="both">Both Days (30th & 31st Jan)</option>
                            <option value="day1">Day 1 Only (Mehendi & Sangeet)</option>
                            <option value="day2">Day 2 Only (Wedding & Pheras)</option>
                          </select>
                        </div>
                      </div>

                      {/* Song Request */}
                      <div>
                        <label className="block text-xs font-sans font-bold uppercase tracking-wider text-charcoal mb-2 flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5 text-blush-500" />
                          Sangeet Dance Song Recommendation
                        </label>
                        <input
                          type="text"
                          placeholder="Which banger will get you dancing by the bonfire?"
                          value={formData.songRequest}
                          onChange={(e) => setFormData({ ...formData, songRequest: e.target.value })}
                          className="w-full px-4 py-3 text-base sm:text-sm rounded-xl border border-blush-300 focus:outline-none focus:ring-2 focus:ring-blush-400 bg-cream-50 text-charcoal"
                        />
                      </div>

                      {/* Personal Note */}
                      <div>
                        <label className="block text-xs font-sans font-bold uppercase tracking-wider text-charcoal mb-2">
                          Special Note / Dietary Preferences (Optional)
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Vegetarian, Jain food, or travel notes..."
                          value={formData.note}
                          onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                          className="w-full px-4 py-3 text-base sm:text-sm rounded-xl border border-blush-300 focus:outline-none focus:ring-2 focus:ring-blush-400 bg-cream-50 text-charcoal"
                        />
                      </div>

                      {/* Submit */}
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3.5 rounded-full bg-blush-500 hover:bg-blush-600 active:scale-95 text-white font-sans text-xs sm:text-sm font-bold uppercase tracking-wider shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        <span>{isSubmitting ? "Confirming..." : "Confirm My Reservation"}</span>
                      </button>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
          </div>
        </GlideIn>
      </div>
    </section>
  );
};
