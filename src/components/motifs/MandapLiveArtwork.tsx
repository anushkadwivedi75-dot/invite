import React, { useEffect, useRef } from 'react';

export const MandapLiveArtwork: React.FC = () => {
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
      ctx.scale(dpr, dpr);
    };

    resize();
    window.addEventListener('resize', resize);

    // Drifting soft white/ivory watercolor petals & leaves (matching source.jpg)
    const petalCount = 20;
    const petals: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      rotation: number;
      rotSpeed: number;
      flip: number;
      flipSpeed: number;
      swaySpeed: number;
      swayAmp: number;
      phase: number;
      alpha: number;
      maxAlpha: number;
      age: number;
    }> = [];

    for (let i = 0; i < petalCount; i++) {
      petals.push({
        x: Math.random() * width * 0.65,
        y: Math.random() * height * 0.55,
        vx: 0.35 + Math.random() * 0.5,
        vy: 0.6 + Math.random() * 0.85,
        size: 7 + Math.random() * 10,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.025,
        flip: Math.random() * Math.PI,
        flipSpeed: 0.015 + Math.random() * 0.02,
        swaySpeed: 0.018 + Math.random() * 0.025,
        swayAmp: 0.7 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.6,
        maxAlpha: 0.55 + Math.random() * 0.3,
        age: Math.floor(Math.random() * 220)
      });
    }

    const render = () => {
      animId = requestAnimationFrame(render);
      ctx.clearRect(0, 0, width, height);

      petals.forEach((p) => {
        p.age++;
        p.x += p.vx + Math.sin(p.age * p.swaySpeed + p.phase) * p.swayAmp;
        p.y += p.vy;
        p.rotation += p.rotSpeed;
        p.flip += p.flipSpeed;

        if (p.age < 45) {
          p.alpha = Math.min(p.maxAlpha, p.alpha + 0.015);
        } else if (p.y > height * 0.75) {
          p.alpha = Math.max(0, p.alpha - 0.02);
        }

        if (p.y > height + 20 || p.x > width + 20 || (p.alpha <= 0 && p.age > 45)) {
          p.x = Math.random() * width * 0.6;
          p.y = -15 - Math.random() * 25;
          p.alpha = 0;
          p.age = 0;
        }

        if (p.alpha > 0) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.scale(Math.cos(p.flip), 1);
          ctx.globalAlpha = p.alpha;

          const rad = p.size * 0.5;
          const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, rad);
          grad.addColorStop(0, 'rgba(255, 253, 249, 0.95)');
          grad.addColorStop(0.55, 'rgba(255, 251, 244, 0.75)');
          grad.addColorStop(0.85, 'rgba(255, 248, 238, 0.35)');
          grad.addColorStop(1, 'rgba(255, 246, 230, 0)');
          ctx.fillStyle = grad;

          ctx.beginPath();
          ctx.moveTo(0, -rad);
          ctx.bezierCurveTo(rad * 0.7, -rad * 0.5, rad * 0.7, rad * 0.5, 0, rad);
          ctx.bezierCurveTo(-rad * 0.5, rad * 0.5, -rad * 0.5, -rad * 0.5, 0, -rad);
          ctx.fill();

          ctx.restore();
        }
      });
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
      className="relative w-full aspect-square select-none mx-auto overflow-hidden bg-[#F8F0DB]"
    >
      {/* LAYER 0: Seamless 3:4 Watercolor Paper Background */}
      <img
        src="/live-illustration/assets/layer0_paper_bg.png"
        alt="Watercolor Paper"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none z-0"
      />

      {/* LAYER 1: Drifting Soft White Petals Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-10"
      />

      {/* LAYER 2: 4 Pink Watercolor Butterflies Fluttering in the Sky */}
      <div className="absolute inset-0 pointer-events-none z-20">
        {/* Butterfly 1 */}
        <div
          className="absolute top-[4.5%] left-[34%] w-[6.5%]"
          style={{ animation: 'mandapButterfly1 6.5s ease-in-out infinite' }}
        >
          <img
            src="/live-illustration/assets/butterfly_1.png"
            alt="Butterfly"
            className="w-full h-auto drop-shadow-xs"
            style={{ animation: 'mandapFlap1 1.4s ease-in-out infinite alternate', transformOrigin: 'center' }}
          />
        </div>

        {/* Butterfly 2 */}
        <div
          className="absolute top-[6.5%] left-[70%] w-[9.2%]"
          style={{ animation: 'mandapButterfly2 7.2s ease-in-out infinite' }}
        >
          <img
            src="/live-illustration/assets/butterfly_2.png"
            alt="Butterfly"
            className="w-full h-auto drop-shadow-xs"
            style={{ animation: 'mandapFlap2 1.8s ease-in-out infinite alternate', transformOrigin: 'center' }}
          />
        </div>

        {/* Butterfly 3 */}
        <div
          className="absolute top-[7.5%] left-[16%] w-[9.2%]"
          style={{ animation: 'mandapButterfly3 8.0s ease-in-out infinite' }}
        >
          <img
            src="/live-illustration/assets/butterfly_3.png"
            alt="Butterfly"
            className="w-full h-auto drop-shadow-xs"
            style={{ animation: 'mandapFlap3 1.6s ease-in-out infinite alternate', transformOrigin: 'center' }}
          />
        </div>

        {/* Butterfly 4 */}
        <div
          className="absolute top-[12.5%] left-[13%] w-[9.2%]"
          style={{ animation: 'mandapButterfly4 7.6s ease-in-out infinite' }}
        >
          <img
            src="/live-illustration/assets/butterfly_4.png"
            alt="Butterfly"
            className="w-full h-auto drop-shadow-xs"
            style={{ animation: 'mandapFlap4 2.1s ease-in-out infinite alternate', transformOrigin: 'center' }}
          />
        </div>
      </div>

      {/* SCALED ARTWORK ELEMENTS: Scaled from bottom center so green foliage & trees fit card boundaries */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          transform: 'scale(1.22)',
          transformOrigin: 'center bottom',
        }}
      >
        {/* LAYER 3: 100% Continuous Mandap Architecture, Pines & Lotus Pond (Zero Cutoffs) */}
        <div className="absolute inset-0 pointer-events-none z-30">
          <img
            src="/live-illustration/assets/layer_scenery.png"
            alt="Mandap, Pine Foliage & Lotus Pond"
            className="w-full h-full object-contain object-bottom"
          />
        </div>

        {/* LAYER 4: Pink Roof Blossoms (Gentle Rustle) */}
        <div
          className="absolute inset-0 pointer-events-none z-40"
          style={{
            transformOrigin: '50% 50%',
            animation: 'mandapBlossom 5.6s ease-in-out infinite'
          }}
        >
          <img
            src="/live-illustration/assets/layer_roof_blossoms.png"
            alt="Roof Blossoms"
            className="w-full h-full object-contain object-bottom"
          />
        </div>

        {/* LAYER 5: Dancing Bride & Groom (Romantic Living Sway inside the Arch) */}
        <div className="absolute inset-0 pointer-events-none z-50">
          <div
            className="absolute bottom-0 left-[32.6%] w-[34.1%] h-[33.3%]"
            style={{
              transformOrigin: 'center bottom',
              animation: 'mandapCoupleBreathe 4.8s ease-in-out infinite alternate'
            }}
          >
            <img
              src="/live-illustration/assets/layer_couple.png"
              alt="Dancing Bride & Groom"
              className="w-full h-full object-contain object-bottom drop-shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Soft Vignette Overlay */}
      <div className="absolute inset-0 pointer-events-none z-60 bg-gradient-to-t from-black/5 via-transparent to-transparent" />

      {/* CSS Keyframes */}
      <style>{`
        @keyframes mandapButterfly1 {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
          50% { transform: translate3d(-3px, -8px, 0) rotate(-3deg); }
        }
        @keyframes mandapButterfly2 {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
          50% { transform: translate3d(5px, -10px, 0) rotate(4deg); }
        }
        @keyframes mandapButterfly3 {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
          50% { transform: translate3d(5px, -8px, 0) rotate(3deg); }
        }
        @keyframes mandapButterfly4 {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
          50% { transform: translate3d(-4px, -9px, 0) rotate(-3deg); }
        }
        @keyframes mandapFlap1 {
          0%, 100% { transform: scaleX(1); }
          50% { transform: scaleX(0.44); }
        }
        @keyframes mandapFlap2 {
          0%, 100% { transform: scaleX(1); }
          50% { transform: scaleX(0.46); }
        }
        @keyframes mandapFlap3 {
          0%, 100% { transform: scaleX(1); }
          50% { transform: scaleX(0.48); }
        }
        @keyframes mandapFlap4 {
          0%, 100% { transform: scaleX(1); }
          50% { transform: scaleX(0.42); }
        }
        @keyframes mandapBlossom {
          0%, 100% { transform: scale(1) rotate(0deg); }
          50% { transform: scale(1.012) rotate(0.4deg); }
        }
        @keyframes mandapCoupleBreathe {
          0% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-1.8px) rotate(0.35deg); }
          100% { transform: translateY(0.3px) rotate(-0.2deg); }
        }
      `}</style>
    </div>
  );
};
