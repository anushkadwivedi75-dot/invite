/**
 * ============================================================================
 * VAISHALI & RISHABH · MANDAP LIVE WATERCOLOR ANIMATION ENGINE
 * High-Performance HTML5 Canvas Particle Engine & Interactive Parallax
 * ============================================================================
 */

(function () {
  'use strict';

  const CONFIG = {
    petalCount: 22,
    dpr: Math.min(window.devicePixelRatio || 1, 2)
  };

  const stage = document.getElementById('artworkStage');
  const canvas = document.getElementById('petalCanvas');
  const ctx = canvas.getContext('2d');
  const layerCouple = document.getElementById('layerCouple');
  const layerBlossoms = document.getElementById('layerBlossoms');

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;

  let stageW = 0;
  let stageH = 0;

  function resizeCanvas() {
    const rect = stage.getBoundingClientRect();
    stageW = rect.width;
    stageH = rect.height;

    canvas.width = stageW * CONFIG.dpr;
    canvas.height = stageH * CONFIG.dpr;
    canvas.style.width = stageW + 'px';
    canvas.style.height = stageH + 'px';

    ctx.scale(CONFIG.dpr, CONFIG.dpr);
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Drifting Soft White Petals & Leaves
  class WhitePetal {
    constructor(isInitial = false) {
      this.reset(isInitial);
    }

    reset(isInitial = false) {
      this.x = Math.random() * stageW * 0.65;
      this.y = isInitial ? Math.random() * stageH * 0.60 : -20 - Math.random() * 35;
      this.size = 8 + Math.random() * 11;
      this.vx = 0.35 + Math.random() * 0.5;
      this.vy = 0.65 + Math.random() * 0.85;

      this.rotation = Math.random() * Math.PI * 2;
      this.rotSpeed = (Math.random() - 0.5) * 0.025;
      this.flip = Math.random() * Math.PI;
      this.flipSpeed = 0.015 + Math.random() * 0.02;
      this.swaySpeed = 0.018 + Math.random() * 0.025;
      this.swayAmp = 0.7 + Math.random() * 1.1;
      this.phase = Math.random() * Math.PI * 2;

      this.alpha = 0;
      this.maxAlpha = 0.55 + Math.random() * 0.30;
      this.fadeSpeed = 0.012 + Math.random() * 0.015;
      this.age = 0;
      this.lifespan = 400 + Math.random() * 400;
    }

    update() {
      this.age++;

      this.x += this.vx + Math.sin(this.age * this.swaySpeed + this.phase) * this.swayAmp;
      this.y += this.vy;

      this.rotation += this.rotSpeed;
      this.flip += this.flipSpeed;

      if (this.age < 45) {
        this.alpha = Math.min(this.maxAlpha, this.alpha + this.fadeSpeed);
      } else if (this.y > stageH * 0.78 || this.age > this.lifespan - 55) {
        this.alpha = Math.max(0, this.alpha - this.fadeSpeed * 1.2);
      }

      if (this.y > stageH + 25 || this.x > stageW + 25 || (this.alpha <= 0 && this.age > 50)) {
        this.reset(false);
      }
    }

    draw() {
      if (this.alpha <= 0) return;

      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.scale(Math.cos(this.flip), 1);
      ctx.globalAlpha = this.alpha;

      const rad = this.size * 0.5;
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
  }

  const petals = [];
  for (let i = 0; i < CONFIG.petalCount; i++) {
    petals.push(new WhitePetal(true));
  }

  function animate() {
    requestAnimationFrame(animate);

    ctx.clearRect(0, 0, stageW, stageH);

    for (let i = 0; i < petals.length; i++) {
      petals[i].update();
      petals[i].draw();
    }

    // Parallax Damping
    currentX += (targetX - currentX) * 0.05;
    currentY += (targetY - currentY) * 0.05;

    if (layerCouple) {
      layerCouple.style.transform = `translate3d(${currentX * 3.5}px, ${currentY * 1.8}px, 0)`;
    }
    if (layerBlossoms) {
      layerBlossoms.style.transform = `translate3d(${currentX * 1.5}px, ${currentY * 0.8}px, 0)`;
    }
  }

  requestAnimationFrame(animate);

  function handlePointerMove(e) {
    const rect = stage.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    const relX = (clientX - rect.left) / rect.width - 0.5;
    const relY = (clientY - rect.top) / rect.height - 0.5;

    targetX = Math.max(-1, Math.min(1, relX * 2));
    targetY = Math.max(-1, Math.min(1, relY * 2));
  }

  window.addEventListener('mousemove', handlePointerMove, { passive: true });
  window.addEventListener('touchmove', handlePointerMove, { passive: true });

  if (window.gsap) {
    gsap.from('.layer-3-scenery', {
      duration: 1.5,
      y: 35,
      opacity: 0.3,
      ease: 'power3.out',
      delay: 0.15
    });

    gsap.from('.couple-portrait', {
      duration: 1.8,
      y: 20,
      opacity: 0,
      ease: 'power2.out',
      delay: 0.4
    });

    gsap.from('.butterfly-wrap', {
      duration: 1.4,
      opacity: 0,
      scale: 0.6,
      stagger: 0.18,
      ease: 'back.out(1.5)',
      delay: 0.7
    });
  }

  console.log('✨ Mandap Live Illustration Initialized (Cropped 3:4 Proportions, Zero Buttons)');
})();
