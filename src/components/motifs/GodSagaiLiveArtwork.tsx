import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export const GodSagaiLiveArtwork: React.FC = () => {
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

    // Floating blush rose petals & golden blessing motes drifting gently
    const particles = Array.from({ length: 16 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.35) * 0.25,
      vy: 0.22 + Math.random() * 0.32,
      size: i % 4 === 0 ? 2.2 + Math.random() * 2 : 4 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.018,
      phase: Math.random() * Math.PI * 2,
      isGoldMote: i % 4 === 0,
      isGoldPetal: i % 4 === 2,
      alpha: 0.3 + Math.random() * 0.35,
    }));

    const render = () => {
      animId = requestAnimationFrame(render);
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx + Math.sin(p.y * 0.022 + p.phase) * 0.32;
        p.y += p.vy;
        p.rot += p.rotSpeed;

        if (p.y > height + 14 || p.x > width + 16 || p.x < -16) {
          p.x = Math.random() * width;
          p.y = -10;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;

        if (p.isGoldMote) {
          ctx.fillStyle = 'rgba(245, 200, 92, 0.85)';
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.isGoldPetal
            ? 'rgba(242, 198, 128, 0.65)'
            : 'rgba(232, 152, 158, 0.62)';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
        }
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
      className="relative w-full aspect-[736/660] rounded-2xl overflow-hidden select-none bg-gradient-to-b from-[#FAF6EE] via-[#FFFDF9] to-[#F4EDE0] border border-blush-200/70 shadow-sm"
    >
      {/* LAYER 1: Floral Archway Backdrop & Twin Golden Brass Urns */}
      <motion.div
        initial={{ opacity: 0, scale: 1.015 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none z-10"
      >
        <picture>
          <source srcSet="/assets/godsagai/godsagai-backdrop.webp" type="image/webp" />
          <img
            src="/assets/godsagai/godsagai-backdrop.png"
            alt="Floral courtyard backdrop with brass urns"
            className="w-full h-full object-contain block"
          />
        </picture>
      </motion.div>

      {/* Subtle Warm Sunlit Halo Behind Couple */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            'radial-gradient(ellipse at 50% 44%, rgba(253, 224, 178, 0.32) 0%, rgba(250, 246, 238, 0) 60%)',
          animation: 'godsagaiAuraPulse 5.8s ease-in-out infinite',
        }}
      />

      {/* LAYER 2A: Left Floral Bouquet — Gentle Breeze Sway */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.95, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none z-20"
      >
        <picture>
          <source srcSet="/assets/godsagai/godsagai-left-bouquet.webp" type="image/webp" />
          <img
            src="/assets/godsagai/godsagai-left-bouquet.png"
            alt="Left blush rose arrangement"
            className="w-full h-full object-contain block"
            style={{
              transformOrigin: '10% 35%',
              animation: 'godsagaiLeftFlowers 6.0s ease-in-out infinite',
            }}
          />
        </picture>
      </motion.div>

      {/* LAYER 2B: Right Floral Bouquet — Counter-Phase Breeze Sway */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.95, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none z-20"
      >
        <picture>
          <source srcSet="/assets/godsagai/godsagai-right-bouquet.webp" type="image/webp" />
          <img
            src="/assets/godsagai/godsagai-right-bouquet.png"
            alt="Right blush rose arrangement"
            className="w-full h-full object-contain block"
            style={{
              transformOrigin: '90% 35%',
              animation: 'godsagaiRightFlowers 6.4s ease-in-out infinite',
            }}
          />
        </picture>
      </motion.div>

      {/* Soft Grounding Floor Shadow Under Couple */}
      <div
        className="absolute pointer-events-none z-20"
        style={{
          left: '22%',
          right: '29%',
          bottom: '1.2%',
          height: '5.5%',
          background:
            'radial-gradient(ellipse at center, rgba(135, 108, 86, 0.16) 0%, rgba(135, 108, 86, 0) 72%)',
        }}
      />

      {/* LAYER 3: Rishabh & Vaishali Foreground Hero — Gentle Breathing Pose */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.0, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none z-30"
      >
        <picture>
          <source srcSet="/assets/godsagai/godsagai-couple.webp" type="image/webp" />
          <img
            src="/assets/godsagai/godsagai-couple.png"
            alt="Rishabh and Vaishali during God-Sagai and Tilak"
            className="w-full h-full object-contain block"
            style={{
              transformOrigin: '50% 94%',
              animation: 'godsagaiCoupleBreathe 5.8s ease-in-out infinite',
            }}
          />
        </picture>
      </motion.div>

      {/* LAYER 4: Drifting Petals Canvas & Subtle Jewelry / Brass Urn Shimmers */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-40"
      />

      <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden">
        {/* Maang-Tikka Shimmer */}
        <span
          className="absolute w-1.5 h-1.5 rounded-full bg-amber-200/90 blur-[0.4px]"
          style={{ left: '47.5%', top: '28.5%', animation: 'godsagaiSparkle 3.1s ease-in-out infinite' }}
        />
        {/* Bridal Bangles Shimmer */}
        <span
          className="absolute w-1.5 h-1.5 rounded-full bg-marigold-300/85"
          style={{ left: '48.2%', top: '50.2%', animation: 'godsagaiSparkle 3.5s ease-in-out 0.9s infinite' }}
        />
        {/* Lehenga Floral Gold Embroidery Sparkle */}
        <span
          className="absolute w-1.5 h-1.5 rounded-full bg-amber-100/90"
          style={{ left: '34.5%', top: '87%', animation: 'godsagaiSparkle 3.8s ease-in-out 1.7s infinite' }}
        />
        {/* Left Brass Urn Rim Glint */}
        <span
          className="absolute w-2 h-2 rounded-full bg-amber-200/80 blur-[0.5px]"
          style={{ left: '10.5%', top: '37.2%', animation: 'godsagaiSparkle 4.1s ease-in-out 0.4s infinite' }}
        />
        {/* Right Brass Urn Rim Glint */}
        <span
          className="absolute w-2 h-2 rounded-full bg-amber-200/80 blur-[0.5px]"
          style={{ left: '89.5%', top: '37.2%', animation: 'godsagaiSparkle 4.3s ease-in-out 2.1s infinite' }}
        />
      </div>

      {/* Component Keyframes */}
      <style>{`
        @keyframes godsagaiCoupleBreathe {
          0%, 100% { transform: translateY(0px) scale(1) rotate(0deg); }
          50% { transform: translateY(-2px) scale(1.0035) rotate(0.28deg); }
        }
        @keyframes godsagaiLeftFlowers {
          0%, 100% { transform: rotate(0deg) translateY(0px); }
          50% { transform: rotate(-0.85deg) translateY(-1px); }
        }
        @keyframes godsagaiRightFlowers {
          0%, 100% { transform: rotate(0deg) translateY(0px); }
          50% { transform: rotate(0.85deg) translateY(-1px); }
        }
        @keyframes godsagaiAuraPulse {
          0%, 100% { opacity: 0.72; }
          50% { opacity: 1; }
        }
        @keyframes godsagaiSparkle {
          0%, 100% { opacity: 0.15; transform: scale(0.7); }
          50% { opacity: 0.95; transform: scale(1.3); }
        }
      `}</style>
    </div>
  );
};
