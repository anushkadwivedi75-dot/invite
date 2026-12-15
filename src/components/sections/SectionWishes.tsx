import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { Send, Heart, Flame, MessageCircle, Sparkles } from 'lucide-react';
import { audioEngine } from '@/utils/audioEngine';
import { GlideIn } from '@/components/animations/GlideIn';

interface Wish {
  id: string;
  name: string;
  relation: string;
  message: string;
  timestamp: string;
  isRoast: boolean;
}

export const SectionWishes: React.FC = () => {
  const { couple, rsvpCloudWebhookUrl } = WEDDING_DATA;

  const [wishes, setWishes] = useState<Wish[]>(() => {
    try {
      const saved = localStorage.getItem('vr_wedding_wishes');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [name, setName] = useState<string>('');
  const [relation, setRelation] = useState<string>("Bride's Gang");
  const [message, setMessage] = useState<string>('');
  const [isRoast, setIsRoast] = useState<boolean>(false);
  const [isPosting, setIsPosting] = useState<boolean>(false);
  const [justPosted, setJustPosted] = useState<boolean>(false);

    const persistWishesCache = (list: Wish[]) => {
      try {
        localStorage.setItem('vr_wedding_wishes', JSON.stringify(list));
      } catch {
        // ignore storage restrictions
      }
    };

    const mergeWishesLists = (remoteList: Wish[], currentList: Wish[]): Wish[] => {
      const seen = new Map<string, Wish>();
      for (const item of remoteList) {
        if (item && item.id && !seen.has(item.id)) {
          seen.set(item.id, item);
        }
      }
      for (const item of currentList) {
        if (item && item.id && !seen.has(item.id)) {
          seen.set(item.id, item);
        }
      }
      return Array.from(seen.values());
    };

    useEffect(() => {
      let isCancelled = false;

      const fetchSharedWishes = async () => {
        const collected: Wish[] = [];

        try {
          const res = await fetch('/api/wishes', { cache: 'no-store' });
          const contentType = res.headers.get('content-type') || '';
          if (res.ok && contentType.includes('application/json')) {
            const data = await res.json();
            if (Array.isArray(data?.wishes)) {
              collected.push(...data.wishes);
            }
          }
        } catch {
          // ignore if endpoint unavailable
        }

        if (rsvpCloudWebhookUrl) {
          try {
            const cloudRes = await fetch(rsvpCloudWebhookUrl, { cache: 'no-store' });
            const contentType = cloudRes.headers.get('content-type') || '';
            if (cloudRes.ok && contentType.includes('application/json')) {
              const cloudData = await cloudRes.json();
              if (Array.isArray(cloudData?.wishes)) {
                collected.push(...cloudData.wishes);
              }
            }
          } catch {
            // ignore if Google Apps Script doGet not configured for JSON yet
          }
        }

        if (!isCancelled && collected.length > 0) {
          setWishes((prev) => {
            const merged = mergeWishesLists(collected, prev);
            persistWishesCache(merged);
            return merged;
          });
        }
      };

      fetchSharedWishes();

      const onFocus = () => fetchSharedWishes();
      window.addEventListener('focus', onFocus);

      const pollInterval = window.setInterval(() => {
        if (document.visibilityState === 'visible') {
          fetchSharedWishes();
        }
      }, 20000);

      return () => {
        isCancelled = true;
        window.removeEventListener('focus', onFocus);
        window.clearInterval(pollInterval);
      };
    }, [rsvpCloudWebhookUrl]);

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!name.trim() || !message.trim() || isPosting) return;

      setIsPosting(true);
      const formattedTime = new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });

      const newWish: Wish = {
        id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: name.trim(),
        relation,
        message: message.trim(),
        timestamp: formattedTime,
        isRoast,
      };

      const optimistic = [newWish, ...wishes];
      setWishes(optimistic);
      persistWishesCache(optimistic);
      audioEngine.playDiyaChime();

      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.7 },
        colors: isRoast ? ['#E09F3E', '#B83B64', '#F5C75B'] : ['#F7D6E0', '#FDE6A8', '#B83B64'],
      });

      setMessage('');
      setName('');
      setJustPosted(true);
      setTimeout(() => setJustPosted(false), 3500);

      try {
        const res = await fetch('/api/wishes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newWish),
        });
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          const data = await res.json();
          if (Array.isArray(data?.wishes)) {
            setWishes((prev) => {
              const merged = mergeWishesLists(data.wishes, prev);
              persistWishesCache(merged);
              return merged;
            });
          }
        }
      } catch {
        // ignore local failure
      }

      if (rsvpCloudWebhookUrl) {
        fetch(rsvpCloudWebhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'wish', ...newWish }),
        }).catch(() => { });
      }

      setIsPosting(false);
    };

    return (
      <section id="wishes" className="py-14 sm:py-20 md:py-28 px-4 bg-cream-100 overflow-hidden">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-10 sm:mb-12">
            <GlideIn direction="up" distance={30}>
              <div className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-white/80 border border-blush-200 shadow-xs text-[10px] sm:text-xs font-sans font-semibold text-blush-600 tracking-wider sm:tracking-widest uppercase mb-4 max-w-full">
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-marigold-500 shrink-0" />
                <span>॥ शुभकामना एवं हास्य · Blessings & Loving Roasts ॥</span>
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-marigold-500 shrink-0" />
              </div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal tracking-tight">
                Bless Them or Roast Them Lovingly
              </h2>

              <p className="text-sm md:text-base font-serif italic text-charcoal-soft mt-3 max-w-lg mx-auto">
                "Every great love story deserves heartfelt blessings and a few laughs from their closest people."
              </p>
            </GlideIn>
          </div>

          {/* Input Form Box */}
          <GlideIn direction="scale" distance={35} delay={0.15}>
            <div className="mb-12 sm:mb-14 p-5 sm:p-8 rounded-3xl bg-white border-2 border-blush-300 shadow-xl max-w-2xl mx-auto">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-sans font-bold uppercase tracking-wider text-charcoal mb-1.5">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Simran or Rohan"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-2.5 text-base sm:text-sm rounded-xl border border-blush-300 bg-cream-50 focus:outline-none focus:ring-2 focus:ring-blush-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-sans font-bold uppercase tracking-wider text-charcoal mb-1.5">
                      Your Gang / Relation
                    </label>
                    <select
                      value={relation}
                      onChange={(e) => setRelation(e.target.value)}
                      className="w-full px-4 py-2.5 text-base sm:text-sm rounded-xl border border-blush-300 bg-cream-50 focus:outline-none focus:ring-2 focus:ring-blush-400"
                    >
                      <option value="Bride's Gang">Bride's Gang</option>
                      <option value="Groom's Crew">Groom's Crew</option>
                      <option value="Family">Family / Relatives</option>
                      <option value="College / School Friend">College / School Friend</option>
                      <option value="Well-Wisher">Well-Wisher</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center gap-2 mb-1.5">
                    <label className="text-xs font-sans font-bold uppercase tracking-wider text-charcoal">
                      {isRoast ? "Your Loving Roast" : "Your Heartfelt Blessing"} *
                    </label>
                    <span className={`text-[11px] font-sans shrink-0 ${message.length > 260 ? 'text-rose-600 font-bold' : 'text-charcoal-muted'}`}>
                      {280 - message.length} characters left
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    required
                    maxLength={280}
                    placeholder={
                      isRoast
                        ? `Drop your funniest, most loving roast for ${couple.bride.fullName} & ${couple.groom.fullName} here!`
                        : `Share your heartfelt blessings & wishes for ${couple.bride.fullName} & ${couple.groom.fullName}...`
                    }
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-4 py-2.5 text-base sm:text-sm rounded-xl border border-blush-300 bg-cream-50 focus:outline-none focus:ring-2 focus:ring-blush-400"
                  />
                </div>

                {/* Loving Roast Toggle & Submit Button */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isRoast}
                      onChange={(e) => setIsRoast(e.target.checked)}
                      className="rounded text-blush-500 focus:ring-blush-400 w-4 h-4 cursor-pointer"
                    />
                    <span className="text-xs font-sans font-semibold text-charcoal flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-amber-500" />
                      <span>Roast lovingly 😄</span>
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={isPosting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-blush-500 hover:bg-blush-600 disabled:opacity-60 text-white font-sans text-xs font-semibold shadow-md transition-all cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isPosting ? 'Posting...' : 'Post on the Wall'}</span>
                  </button>
                </div>

                {justPosted && (
                  <p className="text-center text-xs font-semibold text-emerald-700 animate-fadeIn pt-2">
                    ✨ Your message is live on the wall below!
                  </p>
                )}
              </form>
            </div>
          </GlideIn>

          {/* Wishes Wall Feed */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-serif font-bold text-charcoal flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-blush-500" />
                <span>Wishes & Roasts Wall</span>
                <span className="text-xs font-sans font-normal text-charcoal-muted">
                  ({wishes.length})
                </span>
              </h3>
            </div>

            {wishes.length === 0 ? (
              <div className="text-center py-12 px-4 rounded-3xl bg-white/70 border-2 border-dashed border-blush-200 text-charcoal-muted max-w-lg mx-auto">
                <div className="w-12 h-12 rounded-full bg-blush-100 text-blush-500 flex items-center justify-center mx-auto mb-3">
                  <Heart className="w-6 h-6" />
                </div>
                <p className="text-sm font-serif font-bold text-charcoal">
                  The wall is waiting for your words!
                </p>
                <p className="text-xs font-sans text-charcoal-muted mt-1">
                  Be the very first to post a blessing or loving roast for {couple.bride.firstName} & {couple.groom.firstName} above ✨
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {wishes.map((w) => (
                  <div
                    key={w.id}
                    className={`p-5 rounded-2xl border transition-all duration-300 shadow-sm ${w.isRoast
                        ? 'bg-gradient-to-br from-amber-50 to-orange-50/50 border-amber-300'
                        : 'bg-white border-blush-200'
                      }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="min-w-0">
                        <h4 className="text-sm font-sans font-bold text-charcoal flex items-center gap-1.5 break-words">
                          {w.isRoast ? (
                            <Flame className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          ) : (
                            <Heart className="w-3.5 h-3.5 text-blush-500 fill-blush-200 shrink-0" />
                          )}
                          <span className="break-words">{w.name}</span>
                        </h4>
                        <span className="text-[10px] text-charcoal-muted font-sans font-medium uppercase tracking-wider">
                          {w.relation} · {w.timestamp}
                        </span>
                      </div>

                      {w.isRoast && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-sans font-bold shrink-0">
                          LOVING ROAST 🔥
                        </span>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm font-serif italic text-charcoal-soft leading-relaxed mt-2 break-words">
                      "{w.message}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  };
