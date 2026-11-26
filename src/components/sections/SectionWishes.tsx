import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { Send, Heart, Flame } from 'lucide-react';
import { audioEngine } from '@/utils/audioEngine';
import { GlideIn, GlideStagger, GlideChild } from '@/components/animations/GlideIn';

interface Wish {
  id: string;
  name: string;
  relation: string;
  message: string;
  timestamp: string;
  isRoast: boolean;
}

export const SectionWishes: React.FC = () => {
  const [wishes, setWishes] = useState<Wish[]>(WEDDING_DATA.initialWishes);
  const [name, setName] = useState<string>('');
  const [relation, setRelation] = useState<string>('Friend');
  const [message, setMessage] = useState<string>('');
  const [isRoast, setIsRoast] = useState<boolean>(false);
  const [justPosted, setJustPosted] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("vr_wedding_wishes");
      if (saved) {
        setWishes([...JSON.parse(saved), ...WEDDING_DATA.initialWishes]);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;

    const newWish: Wish = {
      id: `w-${Date.now()}`,
      name: name.trim(),
      relation,
      message: message.trim(),
      timestamp: "Just now",
      isRoast,
    };

    const updated = [newWish, ...wishes];
    setWishes(updated);
    audioEngine.playDiyaChime();

    try {
      const userOnly = updated.filter((w) => !WEDDING_DATA.initialWishes.some((iw) => iw.id === w.id));
      localStorage.setItem("vr_wedding_wishes", JSON.stringify(userOnly));
    } catch {
      // ignore
    }

    confetti({
      particleCount: 35,
      spread: 60,
      origin: { y: 0.7 },
      colors: isRoast ? ['#E09F3E', '#B83B64', '#F5C75B'] : ['#F7D6E0', '#FDE6A8', '#B83B64'],
    });

    setMessage('');
    setJustPosted(true);
    setTimeout(() => setJustPosted(false), 3000);
  };

  return (
    <section id="wishes" className="py-20 md:py-28 px-4 bg-cream-100">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <GlideIn direction="up" distance={30}>
            <p className="text-xs md:text-sm font-sans font-bold tracking-[0.25em] text-blush-600 uppercase mb-2">
              08 / BLESSINGS & ROASTS
            </p>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal tracking-tight">
              Advice? Blessings? Roasts?
            </h2>

            <p className="text-sm md:text-base font-serif italic text-charcoal-soft mt-3 max-w-lg mx-auto">
              "Leave a sweet memory, sage marriage advice, or roast us lovingly before we step into forever."
            </p>
          </GlideIn>
        </div>

        {/* Input Form Card with Glide Entrance */}
        <GlideIn direction="up" distance={40} delay={0.15}>
          <div className="p-6 md:p-8 rounded-3xl bg-white border border-blush-200 shadow-md mb-12">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-sans font-bold text-charcoal mb-1">
                    Your Name:
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aayush & Rhea"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-blush-300 bg-cream-50 focus:outline-none focus:ring-2 focus:ring-blush-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-sans font-bold text-charcoal mb-1">
                    Relationship to Couple:
                  </label>
                  <select
                    value={relation}
                    onChange={(e) => setRelation(e.target.value)}
                    className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-blush-300 bg-cream-50 focus:outline-none focus:ring-2 focus:ring-blush-400"
                  >
                    <option value="Bride's Bestie">Bride's Bestie</option>
                    <option value="Groom's Crew">Groom's Crew</option>
                    <option value="Family / Relative">Family / Relative</option>
                    <option value="School / College Buddy">School / College Buddy</option>
                    <option value="Colleague">Colleague</option>
                    <option value="Well-Wisher">Well-Wisher</option>
                  </select>
                </div>
              </div>

              {/* Message Area with 280-char limit */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-sans font-bold text-charcoal">
                    Your Wish or Roast:
                  </label>
                  <span className={`text-[11px] font-sans ${message.length > 260 ? 'text-rose-600 font-bold' : 'text-charcoal-muted'}`}>
                    {280 - message.length} characters left
                  </span>
                </div>
                <textarea
                  rows={3}
                  required
                  maxLength={280}
                  placeholder={isRoast ? "Drop your funniest, most loving roast for Vaishali & Rishabh here!" : "Share your heartfelt blessings & wishes for their new mountain chapter..."}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs md:text-sm rounded-xl border border-blush-300 bg-cream-50 focus:outline-none focus:ring-2 focus:ring-blush-400"
                />
              </div>

              {/* Loving Roast Toggle & Submit Button */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isRoast}
                    onChange={(e) => setIsRoast(e.target.checked)}
                    className="rounded text-blush-500 focus:ring-blush-400 w-4 h-4"
                  />
                  <span className="text-xs font-sans font-semibold text-charcoal flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                    <span>Roast Rishabh & Vaishali lovingly 😄</span>
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-blush-500 hover:bg-blush-600 text-white font-sans text-xs font-semibold shadow-md transition-all cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post on Wishes Wall</span>
                </button>
              </div>

              {justPosted && (
                <p className="text-xs text-emerald-600 font-semibold text-center mt-2 animate-fadeIn">
                  ✦ Your note is live on the wall! Thank you! 🌸
                </p>
              )}
            </form>
          </div>
        </GlideIn>

        {/* Wishes Display Wall (Grid of Cards with Staggered Glide) */}
        <GlideStagger staggerDelay={0.1} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {wishes.map((wish) => (
            <GlideChild key={wish.id} direction="up" distance={30}>
              <div
                className={`p-5 rounded-2xl border transition-all h-full ${
                  wish.isRoast
                    ? 'bg-gradient-to-br from-amber-50 to-orange-50/60 border-amber-300'
                    : 'bg-white/90 border-blush-200'
                } shadow-sm hover:shadow-md`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-serif font-bold text-charcoal">
                      {wish.name}
                    </h4>
                    <span className="text-[10px] font-sans px-2 py-0.5 rounded-full bg-cream-200 text-charcoal-muted">
                      {wish.relation}
                    </span>
                  </div>

                  {wish.isRoast ? (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">
                      <Flame className="w-2.5 h-2.5 text-amber-600" />
                      Roast
                    </span>
                  ) : (
                    <Heart className="w-3.5 h-3.5 text-blush-400 fill-blush-200" />
                  )}
                </div>

                <p className="text-xs text-charcoal-soft font-sans leading-relaxed">
                  "{wish.message}"
                </p>

                <div className="text-[10px] text-charcoal-muted font-sans mt-3 text-right">
                  {wish.timestamp}
                </div>
              </div>
            </GlideChild>
          ))}
        </GlideStagger>
      </div>
    </section>
  );
};
