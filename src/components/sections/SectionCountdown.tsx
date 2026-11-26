import React, { useState, useEffect } from 'react';
import { getGoogleCalendarUrl, downloadIcsFile } from '@/utils/calendar';
import { Calendar, Download } from 'lucide-react';
import { GlideIn, GlideStagger, GlideChild } from '@/components/animations/GlideIn';

export const SectionCountdown: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const target = new Date("2027-01-30T11:00:00+05:30").getTime();

    const updateCountdown = () => {
      const now = new Date().getTime();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, []);

  const timeBlocks = [
    { label: "DAYS", value: timeLeft.days },
    { label: "HOURS", value: timeLeft.hours },
    { label: "MINUTES", value: timeLeft.minutes },
    { label: "SECONDS", value: timeLeft.seconds },
  ];

  return (
    <section className="py-16 md:py-20 px-4 bg-cream-50/70 border-y border-blush-200/60">
      <div className="max-w-4xl mx-auto text-center">
        {/* F.R.I.E.N.D.S. Style Header */}
        <GlideIn direction="up" distance={30}>
          <p className="text-xs md:text-sm font-sans font-bold tracking-[0.25em] text-blush-600 uppercase mb-2">
            THE COUNTDOWN
          </p>

          <h3 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal tracking-tight">
            Could we BE any more excited?
          </h3>

          <p className="text-xs md:text-sm font-sans text-charcoal-muted mt-2">
            Counting down every sunrise until we celebrate in the Kumaon hills
          </p>
        </GlideIn>

        {/* Real-time Countdown Tiles with Staggered Glide */}
        <GlideStagger staggerDelay={0.12} className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto my-8">
          {timeBlocks.map((block, idx) => (
            <GlideChild key={idx} direction="up" distance={35}>
              <div
                className="p-5 md:p-6 rounded-2xl bg-white/90 border border-marigold-200/80 shadow-sm flex flex-col items-center justify-center transition-transform hover:-translate-y-1 hover:shadow-md"
              >
                <span className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal tabular-nums">
                  {String(block.value).padStart(2, '0')}
                </span>
                <span className="text-[10px] md:text-xs font-sans font-semibold tracking-widest text-marigold-600 uppercase mt-1">
                  {block.label}
                </span>
              </div>
            </GlideChild>
          ))}
        </GlideStagger>

        {/* Smart Calendar Actions */}
        <GlideIn direction="up" distance={25} delay={0.4}>
          <div className="flex flex-wrap items-center justify-center gap-4 mt-6">
            <a
              href={getGoogleCalendarUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blush-500 hover:bg-blush-600 text-white font-sans text-xs md:text-sm font-semibold tracking-wide shadow-md hover:shadow-lg transition-all"
            >
              <Calendar className="w-4 h-4" />
              <span>Add to Google Calendar</span>
            </a>

            <button
              onClick={downloadIcsFile}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-cream-100 text-charcoal border border-marigold-300 font-sans text-xs md:text-sm font-semibold tracking-wide shadow-sm hover:shadow transition-all"
            >
              <Download className="w-4 h-4 text-marigold-600" />
              <span>Download .ics (+ 2 Reminders)</span>
            </button>
          </div>

          <p className="text-[11px] text-charcoal-muted mt-3 font-sans">
            Includes automated alerts: 1 week prior (to pack shawls) & 3 hours prior to kickoff!
          </p>
        </GlideIn>
      </div>
    </section>
  );
};
