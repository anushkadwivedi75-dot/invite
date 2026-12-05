import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export const SangeetLiveArtwork: React.FC = () => {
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

    // Floating champagne-gold dust motes & twinkling floor firefly stars
    const sparks = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random() * width,
      y: i % 3 === 0 ? height * (0.65 + Math.random() * 0.3) : Math.random() * height * 0.85,
      vx: (Math.random() - 0.5) * 0.14,
      vy: i % 3 === 0 ? 0 : 0.14 + Math.random() * 0.22,
      size: i % 3 === 0 ? 1.2 + Math.random() * 1.4 : 1.0 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
      speed: 0.025 + Math.random() * 0.03,
      isFloorStar: i % 3 === 0,
      isRose: i % 5 === 0,
    }));

    let tick = 0;
    const render = () => {
      animId = requestAnimationFrame(render);
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (const s of sparks) {
        if (!s.isFloorStar) {
          s.x += s.vx + Math.sin(s.y * 0.02 + s.phase) * 0.18;
          s.y += s.vy;
          if (s.y > height * 0.92 || s.x < 0 || s.x > width) {
            s.x = Math.random() * width;
            s.y = Math.random() * height * 0.28;
          }
        }

        const twinkle = 0.2 + 0.75 * (0.5 + 0.5 * Math.sin(tick * s.speed + s.phase));
        ctx.save();
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = s.isRose
          ? 'rgba(244, 184, 180, 0.85)'
          : 'rgba(255, 226, 165, 0.9)';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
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
      className="relative w-full aspect-[790/644] rounded-2xl overflow-hidden select-none bg-[#020203] border border-amber-300/25 shadow-md"
    >
      {/* LAYER 1: Pure Midnight Black Backdrop, Orb Lanterns, Starry Lawn & Chevron Dance Floor */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none z-10"
      >
        <picture>
          <source srcSet="/assets/sangeet/sangeet-backdrop.webp" type="image/webp" />
          <img
            src="/assets/sangeet/sangeet-backdrop.png"
            alt="Nighttime Sangeet stage backdrop with lanterns and runway"
            className="w-full h-full object-contain block"
          />
        </picture>
      </motion.div>

      {/* Warm Nighttime Spotlight & Lantern Candle Glow Overlays */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background: [
            'radial-gradient(ellipse at 51% 62%, rgba(255, 214, 150, 0.14) 0%, rgba(2, 2, 3, 0) 50%)',
            'radial-gradient(circle at 19.8% 67.5%, rgba(255, 218, 155, 0.22) 0%, rgba(2, 2, 3, 0) 13%)',
            'radial-gradient(circle at 73.5% 62%, rgba(255, 218, 155, 0.20) 0%, rgba(2, 2, 3, 0) 12%)',
            'radial-gradient(circle at 86.5% 59%, rgba(255, 210, 140, 0.18) 0%, rgba(2, 2, 3, 0) 10%)',
          ].join(', '),
          animation: 'sangeetLanternPulse 4.6s ease-in-out infinite',
        }}
      />

      {/* LAYER 2A: Shimmering Hanging Champagne Fairy-Light Curtain */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-0 left-0 w-full pointer-events-none z-20"
      >
        <picture>
          <source srcSet="/assets/sangeet/sangeet-curtain.webp" type="image/webp" />
          <img
            src="/assets/sangeet/sangeet-curtain.png"
            alt="Hanging fairy light curtain"
            className="w-full h-auto block"
            style={{
              transformOrigin: '50% 0%',
              animation:
                'sangeetCurtainSway 6.2s ease-in-out infinite, sangeetCurtainShimmer 3.8s ease-in-out infinite',
            }}
          />
        </picture>
      </motion.div>

      {/* LAYER 2B: Soft Night Breeze on Pink Pampas Grass Plumes */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none z-20"
      >
        <picture>
          <source srcSet="/assets/sangeet/sangeet-pampas.webp" type="image/webp" />
          <img
            src="/assets/sangeet/sangeet-pampas.png"
            alt="Blush pampas plumes framing the dance aisle"
            className="w-full h-full object-contain block"
            style={{
              transformOrigin: '50% 96%',
              animation: 'sangeetPampasSway 5.5s ease-in-out infinite',
            }}
          />
        </picture>
      </motion.div>

      {/* LAYER 3: Rishabh & Vaishali Dancing Under Starlight */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.0, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 pointer-events-none z-30"
      >
        <picture>
          <source srcSet="/assets/sangeet/sangeet-couple.webp" type="image/webp" />
          <img
            src="/assets/sangeet/sangeet-couple.png"
            alt="Rishabh and Vaishali dancing during Sangeet Night"
            className="w-full h-full object-contain block"
            style={{
              transformOrigin: '53% 84%',
              animation: 'sangeetCoupleDance 5.2s ease-in-out infinite',
            }}
          />
        </picture>
      </motion.div>

      {/* LAYER 4: Drifting Champagne Glitter Canvas & Starlight Sparkles */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-40"
      />

      <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden">
        {/* Curtain Twinkle Stars */}
        <span
          className="absolute text-amber-100/90 text-[10px] leading-none"
          style={{ left: '12.2%', top: '23%', animation: 'sangeetStarTwinkle 2.8s ease-in-out infinite' }}
        >
          ✦
        </span>
        <span
          className="absolute text-amber-200/85 text-[9px] leading-none"
          style={{ left: '47.6%', top: '24.5%', animation: 'sangeetStarTwinkle 3.2s ease-in-out 0.9s infinite' }}
        >
          ✦
        </span>
        <span
          className="absolute text-amber-100/90 text-[10px] leading-none"
          style={{ left: '84.5%', top: '20.5%', animation: 'sangeetStarTwinkle 3.0s ease-in-out 1.6s infinite' }}
        >
          ✦
        </span>

        {/* Vaishali Rose-Gold Gown Shimmer */}
        <span
          className="absolute w-1.5 h-1.5 rounded-full bg-amber-100/90 blur-[0.4px]"
          style={{ left: '50.6%', top: '57.2%', animation: 'sangeetStarTwinkle 2.6s ease-in-out 0.4s infinite' }}
        />
        <span
          className="absolute w-1.5 h-1.5 rounded-full bg-rose-200/85 blur-[0.4px]"
          style={{ left: '47.5%', top: '72%', animation: 'sangeetStarTwinkle 3.1s ease-in-out 1.2s infinite' }}
        />
        <span
          className="absolute w-1.5 h-1.5 rounded-full bg-amber-200/90"
          style={{ left: '54.2%', top: '75%', animation: 'sangeetStarTwinkle 2.9s ease-in-out 1.9s infinite' }}
        />
      </div>

      {/* Component Keyframes */}
      <style>{`
        @keyframes sangeetCoupleDance {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-2.5px) rotate(-0.55deg); }
        }
        @keyframes sangeetCurtainSway {
          0%, 100% { transform: translateX(0px) rotate(0deg); }
          50% { transform: translateX(1.5px) rotate(0.22deg); }
        }
        @keyframes sangeetCurtainShimmer {
          0%, 100% { opacity: 0.9; filter: brightness(0.98); }
          50% { opacity: 1; filter: brightness(1.12); }
        }
        @keyframes sangeetPampasSway {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(0.75deg); }
        }
        @keyframes sangeetLanternPulse {
          0%, 100% { opacity: 0.72; }
          50% { opacity: 1; }
        }
        @keyframes sangeetStarTwinkle {
          0%, 100% { opacity: 0.2; transform: scale(0.7); }
          50% { opacity: 1; transform: scale(1.3); }
        }
      `}</style>
    </div>
  );
};
