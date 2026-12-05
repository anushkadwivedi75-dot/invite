import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export const HaldiLiveArtwork: React.FC = () => {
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

    // Sunlit golden & tangerine marigold petals showering gracefully down over the couple
    const petals = Array.from({ length: 18 }, (_, i) => {
      const fromLeft = i % 2 === 0;
      const startX = fromLeft
        ? width * (0.18 + Math.random() * 0.28)
        : width * (0.54 + Math.random() * 0.28);
      return {
        x: startX,
        y: Math.random() * height,
        vx: (fromLeft ? 0.14 : -0.14) + (Math.random() - 0.5) * 0.22,
        vy: 0.34 + Math.random() * 0.42,
        size: 3.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.03,
        phase: Math.random() * Math.PI * 2,
        isTangerine: i % 3 === 0,
        alpha: 0.42 + Math.random() * 0.35,
      };
    });

    const render = () => {
      animId = requestAnimationFrame(render);
      ctx.clearRect(0, 0, width, height);

      for (const p of petals) {
        p.x += p.vx + Math.sin(p.y * 0.025 + p.phase) * 0.35;
        p.y += p.vy;
        p.rot += p.rotSpeed;

        if (p.y > height + 14) {
          const fromLeft = Math.random() < 0.5;
          p.x = fromLeft
            ? width * (0.2 + Math.random() * 0.24)
            : width * (0.56 + Math.random() * 0.22);
          p.y = height * (0.06 + Math.random() * 0.12);
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.isTangerine
          ? 'rgba(249, 148, 28, 0.82)'
          : 'rgba(251, 198, 56, 0.84)';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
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
      className="relative w-full aspect-[1024/764] rounded-2xl overflow-hidden select-none bg-gradient-to-b from-[#FFFDF8] via-[#FFFCF2] to-[#FDF5DF] border border-amber-200/80 shadow-sm"
    >
      {/* Warm Sunlit Courtyard Glow Behind Mughal Arches */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            'radial-gradient(ellipse at 50% 25%, rgba(254, 224, 128, 0.24) 0%, rgba(255, 253, 248, 0) 64%)',
          animation: 'haldiSunPulse 5.6s ease-in-out infinite',
        }}
      />

      {/* LAYER 1: 5 Floral Mughal Arches, Celebrating Family & Chevron Courtyard Floor */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none z-10"
      >
        <picture>
          <source srcSet="/assets/haldi/haldi-backdrop.webp" type="image/webp" />
          <img
            src="/assets/haldi/haldi-backdrop.png"
            alt="Sunlit Haldi ceremony with floral Mughal arches and family"
            className="w-full h-full object-contain block"
          />
        </picture>
      </motion.div>

      {/* LAYER 2: Vaishali & Rishabh Foreground Center Hero — Gentle Joyful Breathing */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.95, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none z-20"
      >
        <picture>
          <source srcSet="/assets/haldi/haldi-couple.webp" type="image/webp" />
          <img
            src="/assets/haldi/haldi-couple.png"
            alt="Rishabh applying Haldi to Vaishali"
            className="w-full h-full object-contain block"
            style={{
              transformOrigin: '48% 88%',
              animation: 'haldiCoupleBreathe 5.4s ease-in-out infinite',
            }}
          />
        </picture>
      </motion.div>

      {/* LAYER 3: Foreground Corner Marigold Bowls & Pink Floral Brass Vase */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none z-30"
      >
        <picture>
          <source srcSet="/assets/haldi/haldi-foreground-bowls.webp" type="image/webp" />
          <img
            src="/assets/haldi/haldi-foreground-bowls.png"
            alt="Marigold flower bowls and pink blooms"
            className="w-full h-full object-contain block"
          />
        </picture>
      </motion.div>

      {/* LAYER 4: Falling Marigold Petal Showers Canvas & Sunlight Shimmers */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-40"
      />

      <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden">
        {/* Tossed Left Flower Shower Shimmer */}
        <span
          className="absolute w-2 h-2 rounded-full bg-amber-300/85 blur-[0.5px]"
          style={{ left: '23%', top: '18.5%', animation: 'haldiSparkle 3.1s ease-in-out infinite' }}
        />
        {/* Tossed Right Flower Shower Shimmer */}
        <span
          className="absolute w-2 h-2 rounded-full bg-orange-300/85 blur-[0.5px]"
          style={{ left: '66%', top: '15.5%', animation: 'haldiSparkle 3.3s ease-in-out 0.8s infinite' }}
        />
        {/* Vaishali Maang-Tikka Glint */}
        <span
          className="absolute w-1.5 h-1.5 rounded-full bg-amber-100/95"
          style={{ left: '41.8%', top: '45%', animation: 'haldiSparkle 2.9s ease-in-out 0.4s infinite' }}
        />
        {/* Haldi Cheek Application Sparkle */}
        <span
          className="absolute w-2 h-2 rounded-full bg-yellow-300/85 blur-[0.4px]"
          style={{ left: '45.5%', top: '53.5%', animation: 'haldiSparkle 2.7s ease-in-out 1.3s infinite' }}
        />
        {/* Pink Ruffle Lehenga Gold Shimmer */}
        <span
          className="absolute w-1.5 h-1.5 rounded-full bg-amber-200/90"
          style={{ left: '42.5%', top: '82%', animation: 'haldiSparkle 3.6s ease-in-out 1.8s infinite' }}
        />
      </div>

      {/* Component Keyframes */}
      <style>{`
        @keyframes haldiCoupleBreathe {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-1.5px) scale(1.0028); }
        }
        @keyframes haldiSunPulse {
          0%, 100% { opacity: 0.72; }
          50% { opacity: 1; }
        }
        @keyframes haldiSparkle {
          0%, 100% { opacity: 0.15; transform: scale(0.75); }
          50% { opacity: 0.95; transform: scale(1.3); }
        }
      `}</style>
    </div>
  );
};
