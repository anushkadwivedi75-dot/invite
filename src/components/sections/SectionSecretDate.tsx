import React, { useRef, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { Calendar, Clock, Lock, CheckCircle2 } from 'lucide-react';
import { audioEngine } from '@/utils/audioEngine';
import { GlideIn } from '@/components/animations/GlideIn';

interface SectionSecretDateProps {
  onDateUnlocked?: () => void;
}

export const SectionSecretDate: React.FC<SectionSecretDateProps> = ({ onDateUnlocked }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);
  const [guessInput, setGuessInput] = useState<string>('');
  const [guessFeedback, setGuessFeedback] = useState<string | null>(null);
  const [scratchProgress, setScratchProgress] = useState<number>(0);
  const isDrawing = useRef<boolean>(false);
  const hasScratched = useRef<boolean>(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  const { secretDateReveal, eventDate, mediaPlaceholders } = WEDDING_DATA;

  // Initialize & respond to resize on Canvas Scratch Surface
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;

    const drawFoilSurface = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      canvas.width = rect.width * 2;
      canvas.height = rect.height * 2;
      ctx.setTransform(2, 0, 0, 2, 0, 0);

      // Create glamorous pastel metallic rose-gold & butter-gold foil gradient
      const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
      grad.addColorStop(0, '#F7D6E0');
      grad.addColorStop(0.3, '#FDE6A8');
      grad.addColorStop(0.5, '#F5C75B');
      grad.addColorStop(0.8, '#EBA8BE');
      grad.addColorStop(1, '#E09F3E');

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, rect.width, rect.height);

      // Delicate decorative crosshatch pattern
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 1;
      for (let i = 0; i < rect.width + rect.height; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(0, i);
        ctx.stroke();
      }

      // Dynamically scaled typography so text never clips on narrow mobile phones
      const mainFontSize = Math.max(11, Math.min(15, Math.floor(rect.width * 0.036)));
      const subFontSize = Math.max(10, Math.min(12, Math.floor(rect.width * 0.03)));

      ctx.fillStyle = '#2A1E22';
      ctx.font = `bold ${mainFontSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✨ SCRATCH WITH FINGER OR CURSOR ✨', rect.width / 2, rect.height / 2 - 12);

      ctx.font = `italic ${subFontSize}px "Playfair Display", serif`;
      ctx.fillStyle = '#736368';
      ctx.fillText('To unveil the wedding date & timings', rect.width / 2, rect.height / 2 + 12);
    };

    drawFoilSurface();

    const ro = new ResizeObserver(() => {
      if (!isDrawing.current && !hasScratched.current) {
        drawFoilSurface();
      }
    });
    ro.observe(canvas);

    return () => ro.disconnect();
  }, [isRevealed]);

  const handleScratch = (clientX: number, clientY: number, isStarting = false) => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    hasScratched.current = true;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.globalCompositeOperation = 'destination-out';

    if (isStarting || !lastPoint.current) {
      // Draw smooth wide initial circle for effortless scratching
      ctx.beginPath();
      ctx.arc(x, y, 48, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Continuous wide interpolated stroke between points for buttery swift scratching
      ctx.beginPath();
      ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
      ctx.lineTo(x, y);
      ctx.lineWidth = 96; // Generous, effortless scratch radius
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    lastPoint.current = { x, y };

    // Check scratch progress periodically
    checkProgress();
  };

  const checkProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sample = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const totalPixels = sample.data.length / 4;
    let clearPixels = 0;

    // Fast sampling
    for (let i = 3; i < sample.data.length; i += 64) {
      if (sample.data[i] === 0) {
        clearPixels++;
      }
    }

    const ratio = clearPixels / (totalPixels / 16);
    const percent = Math.min(100, Math.round(ratio * 100));
    setScratchProgress(percent);

    // Effortless reveal threshold: triggers once user has scratched 3-4%
    if (percent >= 3 || ratio >= 0.03) {
      triggerFullReveal();
    }
  };

  const triggerFullReveal = () => {
    if (isRevealed || isFadingOut) return;
    setIsFadingOut(true);
    audioEngine.playCelebrationChime();

    // Confetti shower
    confetti({
      particleCount: 80,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#F7D6E0', '#FDE6A8', '#E09F3E', '#B83B64', '#5C7457'],
    });

    if (onDateUnlocked) onDateUnlocked();

    // Seamless fade-out of foil surface
    setTimeout(() => {
      setIsRevealed(true);
    }, 280);
  };

  const handleGuessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanGuess = guessInput.trim().toLowerCase();
    const isCorrect = secretDateReveal.correctDateGuesses.some((val) => cleanGuess.includes(val));

    if (isCorrect) {
      setGuessFeedback("Spot on! You really know us! Unlocking the card now! 🎉");
      setTimeout(() => {
        triggerFullReveal();
      }, 700);
    } else {
      const funResponses = [
        "So close! (Or are you? 😏) Scratch the card to see the real deal!",
        "Nice try! But Rishabh Agrawal and Vaishali Shukla chose a cooler date. Scratch to find out!",
        "Hmm, not quite! Our astrologer and hotel manager had other plans! Give the foil a scratch ✧",
      ];
      setGuessFeedback(funResponses[Math.floor(Math.random() * funResponses.length)]);
    }
  };

  return (
    <section id="date-reveal" className="py-20 md:py-28 px-4 bg-gradient-to-b from-cream-100 via-blush-50/50 to-cream-100">
      <div className="max-w-4xl mx-auto text-center">
        {/* Section Header */}
        <GlideIn direction="up" distance={30}>
          <p className="text-xs md:text-sm font-sans font-bold tracking-[0.25em] text-marigold-600 uppercase mb-2">
            02 / A LITTLE SURPRISE
          </p>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal tracking-tight">
            The One with the Secret Date
          </h2>

          <p className="text-sm md:text-base font-serif italic text-charcoal-soft mt-3 max-w-lg mx-auto">
            "Some dates are written in the stars; ours was confirmed amidst mountain breezes."
          </p>
        </GlideIn>

        {/* Step 1: Guess Input Box */}
        {!isRevealed && (
          <GlideIn direction="up" distance={30} delay={0.2}>
            <div className="mt-8 max-w-md mx-auto p-4 rounded-2xl bg-white/80 backdrop-blur-sm border border-blush-200 shadow-sm">
              <p className="text-xs font-sans font-semibold text-charcoal mb-2.5 flex items-center justify-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-blush-500" />
                <span>{secretDateReveal.teaserQuestion}</span>
              </p>

              <form onSubmit={handleGuessSubmit} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={guessInput}
                  onChange={(e) => setGuessInput(e.target.value)}
                  placeholder="e.g. 30 Jan or New Year"
                  className="min-w-0 flex-1 px-4 py-2.5 sm:py-2 text-base sm:text-sm rounded-xl border border-blush-300 focus:outline-none focus:ring-2 focus:ring-blush-400 bg-cream-50"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 sm:py-2 rounded-xl bg-blush-500 hover:bg-blush-600 text-white font-sans text-xs font-semibold tracking-wide transition-colors shrink-0"
                >
                  Lock it in
                </button>
              </form>

              {guessFeedback && (
                <p className="text-xs text-blush-600 mt-2.5 font-medium animate-fadeIn">
                  {guessFeedback}
                </p>
              )}
            </div>
          </GlideIn>
        )}

        {/* Step 2: Interactive Scratch Card / Revealed Card */}
        <GlideIn direction="scale" distance={40} delay={0.3} duration={0.95}>
          <div className="relative mt-8 sm:mt-10 max-w-lg mx-auto rounded-3xl p-2 bg-gradient-to-tr from-marigold-300 via-blush-200 to-cream-50 shadow-2xl border border-blush-200">
            <div className="relative rounded-2xl overflow-hidden bg-cream-50 p-4 sm:p-6 min-h-[300px] sm:min-h-[320px] flex flex-col items-center justify-center">

              {/* The Hidden Underneath Content - Centered & Enclosed in an Elegant Royal Date Box */}
              <div className="w-full text-center py-1">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blush-100/90 border border-blush-300 text-xs font-bold text-blush-700 tracking-wider uppercase mb-3 shadow-2xs">
                  <CheckCircle2 className="w-3.5 h-3.5 text-kumaon-pine" />
                  <span>OFFICIAL DATES UNLOCKED</span>
                </div>

                {/* THE DATE BOX: Elegant Elevated Plaque */}
                <div className="w-full max-w-md mx-auto p-4 sm:p-5 rounded-2xl bg-white border border-marigold-300/80 shadow-md shadow-blush-900/5 relative overflow-hidden">
                  {/* Ornate corner gold accents */}
                  <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-marigold-400/80 rounded-tl-xs pointer-events-none" />
                  <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-marigold-400/80 rounded-tr-xs pointer-events-none" />
                  <div className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b-2 border-l-2 border-marigold-400/80 rounded-bl-xs pointer-events-none" />
                  <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b-2 border-r-2 border-marigold-400/80 rounded-br-xs pointer-events-none" />

                  {/* Calendar / Sacred Date Header */}
                  <div className="flex items-center justify-center gap-1.5 mb-1.5 text-marigold-700">
                    <Calendar className="w-3.5 h-3.5 text-marigold-600" />
                    <span className="text-[10px] sm:text-[11px] font-sans font-bold tracking-[0.16em] uppercase">
                      Save The Sacred Dates
                    </span>
                    <Calendar className="w-3.5 h-3.5 text-marigold-600" />
                  </div>

                  {/* Dates in the Middle */}
                  <h3 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-charcoal tracking-tight leading-tight">
                    {eventDate.displayDates}
                  </h3>

                  <p className="text-sm sm:text-base font-devanagari text-blush-600 font-semibold mt-1">
                    {eventDate.hindiDates}
                  </p>

                  {/* Subtle Divider */}
                  <div className="my-3 border-t border-blush-100 flex items-center justify-center">
                    <span className="px-2 -mt-2 bg-white text-[10px] text-blush-400">✧ ❦ ✧</span>
                  </div>

                  {/* Day 1 & Day 2 Elegant Timeline Arrangement */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-center gap-3 sm:gap-5 text-left w-fit mx-auto">
                    {/* Day 1 */}
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-marigold-100 border border-marigold-300 flex items-center justify-center text-xs font-bold font-sans text-marigold-700 shrink-0 shadow-2xs">
                        30
                      </span>
                      <div>
                        <p className="text-[10px] font-sans font-bold tracking-wider text-marigold-700 uppercase">
                          Day 1 · Saturday
                        </p>
                        <p className="text-xs sm:text-sm font-serif font-semibold text-charcoal">
                          Mehendi & Sangeet Night
                        </p>
                      </div>
                    </div>

                    {/* Subtle Divider on Desktop */}
                    <div className="hidden sm:block w-px h-7 bg-blush-200/80" />

                    {/* Day 2 */}
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-blush-100 border border-blush-300 flex items-center justify-center text-xs font-bold font-sans text-blush-700 shrink-0 shadow-2xs">
                        31
                      </span>
                      <div>
                        <p className="text-[10px] font-sans font-bold tracking-wider text-blush-600 uppercase">
                          Day 2 · Sunday
                        </p>
                        <p className="text-xs sm:text-sm font-serif font-semibold text-charcoal">
                          Haldi, Wedding & Pheras
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Canvas Scratch Foil Layer (Ultra-smooth & Effortless Pointer Events) */}
              {!isRevealed && (
                <canvas
                  ref={canvasRef}
                  onPointerDown={(e) => {
                    isDrawing.current = true;
                    try {
                      e.currentTarget.setPointerCapture(e.pointerId);
                    } catch {}
                    handleScratch(e.clientX, e.clientY, true);
                  }}
                  onPointerUp={(e) => {
                    isDrawing.current = false;
                    lastPoint.current = null;
                    try {
                      e.currentTarget.releasePointerCapture(e.pointerId);
                    } catch {}
                  }}
                  onPointerCancel={() => {
                    isDrawing.current = false;
                    lastPoint.current = null;
                  }}
                  onPointerMove={(e) => {
                    if (isDrawing.current) {
                      handleScratch(e.clientX, e.clientY);
                    }
                  }}
                  className={`absolute inset-0 w-full h-full cursor-pointer touch-none z-20 rounded-2xl select-none transition-opacity duration-300 ${
                    isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
                  }`}
                />
              )}
            </div>
          </div>
        </GlideIn>

        {/* Quick Reveal Option */}
        {!isRevealed && (
          <GlideIn direction="up" distance={20} delay={0.4}>
            <div className="mt-4 flex flex-col items-center gap-2">
              <button
                onClick={triggerFullReveal}
                className="text-xs font-sans font-semibold text-blush-600 hover:text-blush-700 underline underline-offset-4 decoration-blush-300 hover:decoration-blush-500 transition-colors"
              >
                Tap to reveal instantly ✧
              </button>
            </div>
          </GlideIn>
        )}
      </div>
    </section>
  );
};
