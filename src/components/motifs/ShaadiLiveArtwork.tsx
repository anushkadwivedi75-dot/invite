import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export const ShaadiLiveArtwork: React.FC = () => {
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

    // Floating crimson rose petals & warm gold motes drifting softly through the courtyard
    const particles = Array.from({ length: 16 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.35) * 0.22,
      vy: 0.24 + Math.random() * 0.32,
      size: i % 3 === 0 ? 2.2 + Math.random() * 2 : 4 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.022,
      phase: Math.random() * Math.PI * 2,
      isGold: i % 3 === 0,
      alpha: 0.32 + Math.random() * 0.34,
    }));

    const render = () => {
      animId = requestAnimationFrame(render);
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx + Math.sin(p.y * 0.022 + p.phase) * 0.32;
        p.y += p.vy;
        p.rot += p.rotSpeed;

        if (p.y > height + 14 || p.x > width + 14 || p.x < -14) {
          p.x = Math.random() * width;
          p.y = -10;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;

        if (p.isGold) {
          ctx.fillStyle = 'rgba(245, 199, 91, 0.78)';
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(196, 36, 48, 0.56)';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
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
      className="relative w-full aspect-[1024/686] rounded-2xl overflow-hidden select-none bg-gradient-to-b from-[#FAF5EA] via-[#FFFDF9] to-[#F7EFE0] border border-amber-300/75 shadow-sm"
    >
      {/* Warm Sunset Palace Glow Behind Royal Mughal Arch */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(252, 211, 142, 0.25) 0%, rgba(255, 253, 249, 0) 64%)',
          animation: 'shaadiSunPulse 5.8s ease-in-out infinite',
        }}
      />

      {/* LAYER 1: Royal Gold Arch, Marble Chhatris, Perched Peacock & Palms */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none z-10"
      >
        <picture>
          <source srcSet="/assets/shaadi/shaadi-backdrop.webp" type="image/webp" />
          <img
            src="/assets/shaadi/shaadi-backdrop.png"
            alt="Royal marble chhatris, peacock, and Mughal gold arch"
            className="w-full h-full object-contain block"
          />
        </picture>
      </motion.div>

      {/* LAYER 2: Vaishali & Rishabh Framed Inside the Mughal Arch */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.95, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none z-20"
      >
        <picture>
          <source srcSet="/assets/shaadi/shaadi-couple.webp" type="image/webp" />
          <img
            src="/assets/shaadi/shaadi-couple.png"
            alt="Vaishali and Rishabh holding hands in royal wedding attire"
            className="w-full h-full object-contain block"
            style={{
              transformOrigin: '48% 92%',
              animation: 'shaadiCoupleBreathe 5.4s ease-in-out infinite',
            }}
          />
        </picture>
      </motion.div>

      {/* LAYER 3: Hand-Lettered Bilingual Calligraphy Title ("Vaishu & Rish's शादी समारोह") */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -5 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1.0, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="absolute pointer-events-none z-30"
        style={{
          left: '33.4%',
          top: '16.3%',
          width: '32.7%',
        }}
      >
        <picture>
          <source srcSet="/assets/shaadi/shaadi-title.webp" type="image/webp" />
          <img
            src="/assets/shaadi/shaadi-title.png"
            alt="Vaishu & Rish's Shaadi Samaroh"
            className="w-full h-auto block drop-shadow-[0_2px_6px_rgba(120,62,32,0.12)]"
            style={{
              animation: 'shaadiTitleFloat 5.6s ease-in-out infinite',
            }}
          />
        </picture>
      </motion.div>

      {/* LAYER 4: Drifting Crimson Rose Petals Canvas & Royal Gold Jewelry Shimmers */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-40"
      />

      <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden">
        {/* Golden Kaleere Shimmer */}
        <span
          className="absolute w-2 h-2 rounded-full bg-amber-300/90 blur-[0.4px]"
          style={{ left: '49.6%', top: '50.4%', animation: 'shaadiSparkle 2.8s ease-in-out infinite' }}
        />
        {/* Bridal Choker Sparkle */}
        <span
          className="absolute w-1.5 h-1.5 rounded-full bg-amber-100/95"
          style={{ left: '44.2%', top: '59.2%', animation: 'shaadiSparkle 3.3s ease-in-out 0.7s infinite' }}
        />
        {/* Safa Kalgi Brooch Glint */}
        <span
          className="absolute w-1.5 h-1.5 rounded-full bg-amber-200/95"
          style={{ left: '58.4%', top: '45.5%', animation: 'shaadiSparkle 3.1s ease-in-out 1.4s infinite' }}
        />
        {/* Mughal Arch Gold Apex Sparkle */}
        <span
          className="absolute w-2 h-2 rounded-full bg-amber-200/85 blur-[0.5px]"
          style={{ left: '49.8%', top: '3.2%', animation: 'shaadiSparkle 3.6s ease-in-out 0.3s infinite' }}
        />
        {/* Left Chhatri Kalash Sparkle */}
        <span
          className="absolute w-1.5 h-1.5 rounded-full bg-amber-200/85"
          style={{ left: '19.3%', top: '26%', animation: 'shaadiSparkle 3.9s ease-in-out 1.9s infinite' }}
        />
      </div>

      {/* Component Keyframes */}
      <style>{`
        @keyframes shaadiCoupleBreathe {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-2px) scale(1.003); }
        }
        @keyframes shaadiTitleFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-2.5px); }
        }
        @keyframes shaadiSunPulse {
          0%, 100% { opacity: 0.72; }
          50% { opacity: 1; }
        }
        @keyframes shaadiSparkle {
          0%, 100% { opacity: 0.15; transform: scale(0.7); }
          50% { opacity: 0.95; transform: scale(1.3); }
        }
      `}</style>
    </div>
  );
};
