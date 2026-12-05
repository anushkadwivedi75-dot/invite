import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export const PherasLiveArtwork: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = container.clientWidth;
    let height = container.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!container || !canvas) return;
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // 1) Sacred Agni rising embers above the Havan Kund
    const embers = Array.from({ length: 14 }, () => ({
      x: width * (0.472 + Math.random() * 0.036),
      y: height * (0.62 + Math.random() * 0.16),
      vx: (Math.random() - 0.5) * 0.16,
      vy: -(0.28 + Math.random() * 0.34),
      size: 1.0 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      life: Math.random(),
    }));

    // 2) Midnight twinkling stars + subtle emerald-garden fireflies
    const nightMotes = Array.from({ length: 20 }, (_, i) => {
      const isFirefly = i % 3 === 0;
      const onLeft = i % 2 === 0;
      return {
        x: isFirefly
          ? width * (onLeft ? 0.08 + Math.random() * 0.24 : 0.68 + Math.random() * 0.24)
          : width * Math.random(),
        y: isFirefly
          ? height * (0.64 + Math.random() * 0.28)
          : height * (0.14 + Math.random() * 0.34),
        vx: isFirefly ? (Math.random() - 0.5) * 0.18 : 0,
        vy: isFirefly ? (Math.random() - 0.5) * 0.12 : 0,
        size: isFirefly ? 1.4 + Math.random() * 1.3 : 1.0 + Math.random() * 1.2,
        phase: Math.random() * Math.PI * 2,
        speed: 0.025 + Math.random() * 0.025,
        isFirefly,
      };
    });

    let tick = 0;
    const render = () => {
      animId = requestAnimationFrame(render);
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      // Embers drifting warmly upward inside Mandap
      for (const e of embers) {
        e.x += e.vx + Math.sin(e.y * 0.06 + e.phase) * 0.22;
        e.y += e.vy;
        e.life += 0.008;

        if (e.y < height * 0.48 || e.life >= 1) {
          e.x = width * (0.474 + Math.random() * 0.032);
          e.y = height * (0.74 + Math.random() * 0.04);
          e.life = 0;
        }

        const fade = Math.sin(e.life * Math.PI);
        ctx.save();
        ctx.globalAlpha = Math.max(0, fade * 0.85);
        ctx.fillStyle = e.life < 0.4 ? 'rgba(255, 224, 130, 0.95)' : 'rgba(251, 146, 60, 0.85)';
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Midnight stars & lush night garden fireflies
      for (const m of nightMotes) {
        if (m.isFirefly) {
          m.x += m.vx + Math.sin(tick * 0.02 + m.phase) * 0.14;
          m.y += m.vy + Math.cos(tick * 0.018 + m.phase) * 0.1;
        }
        const twinkle = 0.2 + 0.75 * (0.5 + 0.5 * Math.sin(tick * m.speed + m.phase));
        ctx.save();
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = m.isFirefly
          ? 'rgba(253, 224, 136, 0.82)'
          : 'rgba(226, 238, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-[1024/571] rounded-2xl overflow-hidden select-none bg-[#020610] border border-amber-300/30 shadow-md"
    >
      {/* LAYER 1: Nighttime Starry Garden, Floral Rose Mandap, Palms & Rishabh + Vaishali */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none z-10"
      >
        <picture>
          <source srcSet="/assets/pheras/pheras-backdrop.webp" type="image/webp" />
          <img
            src="/assets/pheras/pheras-backdrop.png"
            alt="Nighttime Pheras Mandap under starry sky"
            className="w-full h-full object-contain block"
          />
        </picture>
      </motion.div>

      {/* LAYER 1B: Sacred Agni Ambient Firelight & Candlelit Lantern Radiance */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background: [
            'radial-gradient(ellipse at 49% 73%, rgba(255, 168, 52, 0.24) 0%, rgba(255, 118, 24, 0.08) 26%, rgba(2, 6, 16, 0) 52%)',
            'radial-gradient(circle at 9.5% 11%, rgba(255, 214, 140, 0.16) 0%, rgba(2, 6, 16, 0) 11%)',
            'radial-gradient(circle at 29.8% 11%, rgba(255, 214, 140, 0.16) 0%, rgba(2, 6, 16, 0) 11%)',
            'radial-gradient(circle at 70.2% 11%, rgba(255, 214, 140, 0.16) 0%, rgba(2, 6, 16, 0) 11%)',
            'radial-gradient(circle at 90.5% 11%, rgba(255, 214, 140, 0.16) 0%, rgba(2, 6, 16, 0) 11%)',
          ].join(', '),
          animation: 'pherasWarmGlow 3.8s ease-in-out infinite',
        }}
      />

      {/* LAYER 2: Hanging Glass Lanterns, Fairy Lights & Side Marigold-Mogra Tassels */}
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.95, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-0 left-0 w-full pointer-events-none z-20"
      >
        <picture>
          <source srcSet="/assets/pheras/pheras-lanterns.webp" type="image/webp" />
          <img
            src="/assets/pheras/pheras-lanterns.png"
            alt="Glowing hanging glass lanterns and fairy lights"
            className="w-full h-auto block"
            style={{
              transformOrigin: '50% 0%',
              animation:
                'pherasLanternSway 6.5s ease-in-out infinite, pherasLanternGlow 4.2s ease-in-out infinite',
            }}
          />
        </picture>
      </motion.div>

      {/* LAYER 3: Sacred Havan Kund Agni Flame — Gentle Real-Time Flicker */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.85, delay: 0.12 }}
        className="absolute inset-0 pointer-events-none z-30"
      >
        <picture>
          <source srcSet="/assets/pheras/pheras-fire.webp" type="image/webp" />
          <img
            src="/assets/pheras/pheras-fire.png"
            alt="Sacred Agni flame"
            className="w-full h-full object-contain block"
            style={{
              transformOrigin: '48.8% 79.5%',
              animation: 'pherasAgniFlicker 2.4s ease-in-out infinite',
            }}
          />
        </picture>
      </motion.div>

      {/* LAYER 4: Rising Agni Embers, Midnight Stars & Garden Fireflies Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-40"
      />

      {/* Soft Starlight Cross Sparkles in the Midnight Sky */}
      <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden">
        <span
          className="absolute text-amber-100/85 text-[9px] leading-none"
          style={{ left: '12.5%', top: '31%', animation: 'pherasStarTwinkle 3.2s ease-in-out infinite' }}
        >
          ✦
        </span>
        <span
          className="absolute text-sky-100/80 text-[8px] leading-none"
          style={{ left: '37%', top: '26%', animation: 'pherasStarTwinkle 3.6s ease-in-out 1.1s infinite' }}
        >
          ✦
        </span>
        <span
          className="absolute text-sky-100/80 text-[8px] leading-none"
          style={{ left: '63.5%', top: '28%', animation: 'pherasStarTwinkle 3.4s ease-in-out 0.6s infinite' }}
        >
          ✦
        </span>
        <span
          className="absolute text-amber-100/85 text-[9px] leading-none"
          style={{ left: '87.5%', top: '30%', animation: 'pherasStarTwinkle 3.0s ease-in-out 1.8s infinite' }}
        >
          ✦
        </span>
      </div>

      {/* Component Keyframes */}
      <style>{`
        @keyframes pherasAgniFlicker {
          0%, 100% { transform: scaleY(1) scaleX(1) rotate(0deg); filter: brightness(1); }
          25% { transform: scaleY(1.06) scaleX(0.97) rotate(-1.1deg); filter: brightness(1.09); }
          50% { transform: scaleY(0.97) scaleX(1.03) rotate(0.9deg); filter: brightness(0.96); }
          75% { transform: scaleY(1.08) scaleX(0.98) rotate(-0.6deg); filter: brightness(1.12); }
        }
        @keyframes pherasLanternSway {
          0%, 100% { transform: rotate(0deg) translateX(0px); }
          50% { transform: rotate(0.25deg) translateX(1.2px); }
        }
        @keyframes pherasLanternGlow {
          0%, 100% { filter: brightness(0.97); }
          50% { filter: brightness(1.1); }
        }
        @keyframes pherasWarmGlow {
          0%, 100% { opacity: 0.72; }
          50% { opacity: 1; }
        }
        @keyframes pherasStarTwinkle {
          0%, 100% { opacity: 0.2; transform: scale(0.7); }
          50% { opacity: 0.95; transform: scale(1.25); }
        }
      `}</style>
    </div>
  );
};
