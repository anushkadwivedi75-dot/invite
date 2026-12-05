import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export const MehendiLiveArtwork: React.FC = () => {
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

    // Floating rose & marigold petals drifting across the courtyard
    const petals = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0.15 + Math.random() * 0.25,
      vy: 0.28 + Math.random() * 0.38,
      size: 4.5 + Math.random() * 5.5,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.02,
      phase: Math.random() * Math.PI * 2,
      isGold: i % 3 === 0,
      alpha: 0.35 + Math.random() * 0.35,
    }));

    const render = () => {
      animId = requestAnimationFrame(render);
      ctx.clearRect(0, 0, width, height);

      for (const p of petals) {
        p.x += p.vx + Math.sin(p.y * 0.025 + p.phase) * 0.35;
        p.y += p.vy;
        p.rot += p.rotSpeed;

        if (p.y > height + 14 || p.x > width + 14) {
          p.x = Math.random() * width * 0.85;
          p.y = -10;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.isGold
          ? 'rgba(245, 199, 91, 0.72)'
          : 'rgba(223, 123, 154, 0.65)';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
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
      className="relative w-full aspect-[1024/764] rounded-2xl overflow-hidden select-none bg-gradient-to-b from-[#FAF6ED] via-[#FFFDF9] to-[#F7EFE1] border border-marigold-200/70 shadow-sm"
    >
      {/* Warm Sunlight Courtyard Glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 60% 35%, rgba(253, 230, 168, 0.28) 0%, rgba(250, 246, 237, 0) 65%)',
        }}
      />

      {/* LAYER 1: Ambient Floating Petals Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-40"
      />

      {/* LAYER 2: Groom (Rishabh with Mehendi Hands) — Gentle breathing sway behind Bride */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none z-10"
      >
        <picture>
          <source srcSet="/assets/mehendi/mehendi-groom.webp" type="image/webp" />
          <img
            src="/assets/mehendi/mehendi-groom.png"
            alt="Rishabh showing Mehendi hands"
            className="w-full h-full object-contain block"
            style={{
              transformOrigin: '50% 75%',
              animation: 'mehendiGroomSway 5.4s ease-in-out infinite',
            }}
          />
        </picture>
      </motion.div>

      {/* LAYER 3: Bride (Vaishali) & Mehendi Artists Foreground */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.95, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none z-20"
      >
        <picture>
          <source srcSet="/assets/mehendi/mehendi-bride-artists.webp" type="image/webp" />
          <img
            src="/assets/mehendi/mehendi-bride-artists.png"
            alt="Vaishali getting bridal Mehendi applied"
            className="w-full h-full object-contain block"
            style={{
              transformOrigin: '58% 95%',
              animation: 'mehendiBrideBreathe 6.2s ease-in-out infinite',
            }}
          />
        </picture>
      </motion.div>

      {/* LAYER 4: Embroidered Floor Cushions (Bottom-Right Foreground) */}
      <motion.div
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.9, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none z-30"
      >
        <picture>
          <source srcSet="/assets/mehendi/mehendi-cushions.webp" type="image/webp" />
          <img
            src="/assets/mehendi/mehendi-cushions.png"
            alt="Embroidered cushions"
            className="w-full h-full object-contain block"
          />
        </picture>
      </motion.div>

      {/* LAYER 5: Twin Dholaks & Rose Petals Bed (Bottom-Left) — Rhythmic Beat Pulse */}
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.9, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none z-30"
      >
        <picture>
          <source srcSet="/assets/mehendi/mehendi-dholaks.webp" type="image/webp" />
          <img
            src="/assets/mehendi/mehendi-dholaks.png"
            alt="Festive Dholaks and rose flowers"
            className="w-full h-full object-contain block"
            style={{
              transformOrigin: '22% 92%',
              animation: 'mehendiDholakBeat 2.6s ease-in-out infinite',
            }}
          />
        </picture>
      </motion.div>

      {/* LAYER 6: Hand-Lettered Calligraphy Title ("Rish & Vaishu's Mehendi") */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: -6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1.0, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="absolute pointer-events-none z-30"
        style={{
          left: '3.5%',
          top: '5.7%',
          width: '40%',
        }}
      >
        <picture>
          <source srcSet="/assets/mehendi/mehendi-title.webp" type="image/webp" />
          <img
            src="/assets/mehendi/mehendi-title.png"
            alt="Rish & Vaishu's Mehendi"
            className="w-full h-auto block drop-shadow-[0_2px_6px_rgba(120,62,32,0.12)]"
            style={{
              animation: 'mehendiTitleFloat 5.5s ease-in-out infinite',
            }}
          />
        </picture>
      </motion.div>

      {/* LAYER 7: Delicate Musical Notes Floating Over the Dholaks & Sparkles on Henna Hands */}
      <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden">
        {/* Musical Note 1 */}
        <span
          className="absolute text-blush-500/70 font-serif text-xs sm:text-sm"
          style={{ left: '16%', bottom: '20%', animation: 'mehendiNoteFloat 4.2s ease-in-out infinite' }}
        >
          ♪
        </span>
        {/* Musical Note 2 */}
        <span
          className="absolute text-marigold-600/75 font-serif text-sm sm:text-base"
          style={{ left: '31%', bottom: '21%', animation: 'mehendiNoteFloat 4.8s ease-in-out 1.4s infinite' }}
        >
          ♫
        </span>

        {/* Soft Gold Sparkles on Henna Hands & Bridal Jewelry */}
        <span
          className="absolute w-2 h-2 rounded-full bg-marigold-300/80 blur-[0.5px]"
          style={{ left: '46.5%', top: '34%', animation: 'mehendiSparkle 3.0s ease-in-out infinite' }}
        />
        <span
          className="absolute w-1.5 h-1.5 rounded-full bg-marigold-400/85"
          style={{ left: '53.5%', top: '34%', animation: 'mehendiSparkle 3.4s ease-in-out 1.1s infinite' }}
        />
        <span
          className="absolute w-1.5 h-1.5 rounded-full bg-amber-200/90"
          style={{ left: '63%', top: '46.5%', animation: 'mehendiSparkle 2.8s ease-in-out 0.6s infinite' }}
        />
        <span
          className="absolute w-1.5 h-1.5 rounded-full bg-blush-300/80"
          style={{ left: '47%', top: '61.5%', animation: 'mehendiSparkle 3.2s ease-in-out 1.7s infinite' }}
        />
      </div>

      {/* Component Keyframes */}
      <style>{`
        @keyframes mehendiGroomSway {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-2.5px) rotate(0.45deg); }
        }
        @keyframes mehendiBrideBreathe {
          0%, 100% { transform: scale(1) translateY(0px); }
          50% { transform: scale(1.005) translateY(-1px); }
        }
        @keyframes mehendiDholakBeat {
          0%, 100% { transform: scale(1); }
          18% { transform: scale(1.016) rotate(-0.35deg); }
          32% { transform: scale(1); }
          48% { transform: scale(1.011) rotate(0.3deg); }
          65% { transform: scale(1); }
        }
        @keyframes mehendiTitleFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-2px); }
        }
        @keyframes mehendiNoteFloat {
          0% { transform: translateY(0px) translateX(0px) scale(0.75); opacity: 0; }
          25% { opacity: 0.85; }
          75% { opacity: 0.65; }
          100% { transform: translateY(-32px) translateX(8px) scale(1.1); opacity: 0; }
        }
        @keyframes mehendiSparkle {
          0%, 100% { transform: scale(0.4); opacity: 0.2; }
          50% { transform: scale(1.35); opacity: 0.95; }
        }
      `}</style>
    </div>
  );
};
