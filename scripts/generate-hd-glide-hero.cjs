const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function generateHDGlideHero() {
  const inputPath = path.resolve(__dirname, '../public/images/hero-scenic-original.jpg');
  const outputDir = path.resolve(__dirname, '../public/images/hero-layers');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Work at 2560 x 1440 (QHD) for crisp 4K & Retina display
  const w = 2560;
  const h = 1440;

  console.log(`1. Loading artwork and upscaling to ${w}x${h} with Lanczos3 + Sharpening...`);
  const image = sharp(inputPath)
    .resize(w, h, { kernel: 'lanczos3' })
    .sharpen({ sigma: 0.7, m1: 0.5, m2: 2.0 });

  const { data } = await image.raw().toBuffer({ resolveWithObject: true });

  // Color distance
  function colorDist(r1, g1, b1, r2, g2, b2) {
    const dr = r1 - r2;
    const dg = g1 - g2;
    const db = b1 - b2;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  }

  // Smooth Hermite interpolation
  function smoothstep(min, max, value) {
    const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
    return x * x * (3 - 2 * x);
  }

  // Sample clean paper texture patch to synthesize authentic watercolor tooth
  // At 2560x1440: x: 220..500, y: 400..550 is pristine paper
  const patchW = 240;
  const patchH = 120;
  const paperPatch = [];
  let avgPaperR = 0, avgPaperG = 0, avgPaperB = 0;
  let pCount = 0;

  for (let py = 0; py < patchH; py++) {
    paperPatch[py] = [];
    for (let px = 0; px < patchW; px++) {
      const srcX = 250 + px;
      const srcY = 420 + py;
      const idx = (srcY * w + srcX) * 3;
      const pr = data[idx];
      const pg = data[idx + 1];
      const pb = data[idx + 2];
      paperPatch[py][px] = [pr, pg, pb];
      avgPaperR += pr;
      avgPaperG += pg;
      avgPaperB += pb;
      pCount++;
    }
  }
  avgPaperR /= pCount;
  avgPaperG /= pCount;
  avgPaperB /= pCount;

  console.log(`Clean paper texture sampled. Avg RGB: (${avgPaperR.toFixed(1)}, ${avgPaperG.toFixed(1)}, ${avgPaperB.toFixed(1)})`);

  function getSynthesizedPaper(x, y) {
    const mx = Math.abs((x % (patchW * 2)) - patchW);
    const my = Math.abs((y % (patchH * 2)) - patchH);
    const px = Math.min(patchW - 1, Math.max(0, mx));
    const py = Math.min(patchH - 1, Math.max(0, my));
    const grain = paperPatch[py][px];

    // Subtle paper gradient
    const yRatio = y / h;
    const baseR = 231 - yRatio * 2;
    const baseG = 224 - yRatio * 2;
    const baseB = 208 - yRatio * 2;

    const grainOffsetR = (grain[0] - avgPaperR) * 1.1;
    const grainOffsetG = (grain[1] - avgPaperG) * 1.1;
    const grainOffsetB = (grain[2] - avgPaperB) * 1.1;

    return [
      Math.max(0, Math.min(255, Math.round(baseR + grainOffsetR))),
      Math.max(0, Math.min(255, Math.round(baseG + grainOffsetG))),
      Math.max(0, Math.min(255, Math.round(baseB + grainOffsetB))),
    ];
  }

  // =========================================================================
  // LAYER 1: BASE BACKGROUND & SCALLOPED ARCH
  // Complete removal of pavilions, palms, banana foliage, and top florals!
  // Pure seamless watercolor paper + Scalloped arch + Distant misty garden.
  // =========================================================================
  console.log('2. Generating Pristine Seamless Base Watercolor Arch Background...');
  const baseBuf = Buffer.alloc(w * h * 3);

  // Initialize with original painting data
  for (let i = 0; i < w * h * 3; i++) {
    baseBuf[i] = data[i];
  }

  // A. Replace Left Pavilion & Palm (x: 0 to 680, y: 440 to h) with seamless paper
  for (let y = Math.round(h * 0.32); y < h; y++) {
    for (let x = 0; x < Math.round(w * 0.28); x++) {
      const idx = (y * w + x) * 3;
      const weightX = smoothstep(w * 0.28, w * 0.24, x);
      const weightY = smoothstep(h * 0.32, h * 0.38, y);
      const blend = weightX * weightY;

      if (blend > 0) {
        const syn = getSynthesizedPaper(x, y);
        baseBuf[idx] = Math.round(baseBuf[idx] * (1 - blend) + syn[0] * blend);
        baseBuf[idx + 1] = Math.round(baseBuf[idx + 1] * (1 - blend) + syn[1] * blend);
        baseBuf[idx + 2] = Math.round(baseBuf[idx + 2] * (1 - blend) + syn[2] * blend);
      }
    }
  }

  // B. Replace Right Pavilion & Palm (x: 1840 to w, y: 440 to h) with seamless paper
  for (let y = Math.round(h * 0.32); y < h; y++) {
    for (let x = Math.round(w * 0.72); x < w; x++) {
      const idx = (y * w + x) * 3;
      const weightX = smoothstep(w * 0.72, w * 0.76, x);
      const weightY = smoothstep(h * 0.32, h * 0.38, y);
      const blend = weightX * weightY;

      if (blend > 0) {
        const syn = getSynthesizedPaper(x, y);
        baseBuf[idx] = Math.round(baseBuf[idx] * (1 - blend) + syn[0] * blend);
        baseBuf[idx + 1] = Math.round(baseBuf[idx + 1] * (1 - blend) + syn[1] * blend);
        baseBuf[idx + 2] = Math.round(baseBuf[idx + 2] * (1 - blend) + syn[2] * blend);
      }
    }
  }

  // C. Replace Top Florals (y: 0 to 300) with seamless paper, preserving the arch peak
  for (let y = 0; y < Math.round(h * 0.22); y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 3;
      // Arch peak starts at y ~ 0.21*h, x: 0.44*w to 0.56*w
      const isArchPeak = x > w * 0.44 && x < w * 0.56 && y > h * 0.19;
      if (!isArchPeak) {
        const blend = smoothstep(h * 0.22, h * 0.04, y);
        if (blend > 0) {
          const syn = getSynthesizedPaper(x, y);
          baseBuf[idx] = Math.round(baseBuf[idx] * (1 - blend) + syn[0] * blend);
          baseBuf[idx + 1] = Math.round(baseBuf[idx + 1] * (1 - blend) + syn[1] * blend);
          baseBuf[idx + 2] = Math.round(baseBuf[idx + 2] * (1 - blend) + syn[2] * blend);
        }
      }
    }
  }

  // =========================================================================
  // LAYER 2: BOTTOM-LEFT PAVILION & DATE PALM
  // =========================================================================
  console.log('3. Extracting Bottom-Left Pavilion & Palm Tree Layer...');
  const leftBuf = Buffer.alloc(w * h * 4);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 3;
      const dstIdx = (y * w + x) * 4;
      const r = data[srcIdx];
      const g = data[srcIdx + 1];
      const b = data[srcIdx + 2];

      const bgR = 231;
      const bgG = 224;
      const bgB = 208;
      const d = colorDist(r, g, b, bgR, bgG, bgB);

      const inLeftZone = x < w * 0.29 && y > h * 0.35;

      let alpha = 0;
      if (inLeftZone) {
        const isPalm = g > b + 4 && (g > r * 0.82 || g > 65);
        const isTrunk = r > g && g > b && (r + g + b) / 3 < 160 && d > 18;
        const isStone = d > 14;
        const isGround = y > h - 45;

        if (isGround) {
          alpha = 1.0;
        } else if (isPalm || isTrunk || isStone) {
          alpha = smoothstep(10, 24, d);
        }

        if (x > w * 0.26) {
          alpha *= smoothstep(w * 0.29, w * 0.26, x);
        }
      }

      let cleanR = r;
      let cleanG = g;
      let cleanB = b;
      if (alpha > 0.04 && alpha < 0.98) {
        cleanR = Math.max(0, Math.min(255, (r - (1 - alpha) * bgR) / alpha));
        cleanG = Math.max(0, Math.min(255, (g - (1 - alpha) * bgG) / alpha));
        cleanB = Math.max(0, Math.min(255, (b - (1 - alpha) * bgB) / alpha));
      }

      leftBuf[dstIdx] = Math.round(cleanR);
      leftBuf[dstIdx + 1] = Math.round(cleanG);
      leftBuf[dstIdx + 2] = Math.round(cleanB);
      leftBuf[dstIdx + 3] = Math.round(alpha * 255);
    }
  }

  // =========================================================================
  // LAYER 3: BOTTOM-RIGHT PAVILION & DATE PALM
  // =========================================================================
  console.log('4. Extracting Bottom-Right Pavilion & Palm Tree Layer...');
  const rightBuf = Buffer.alloc(w * h * 4);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 3;
      const dstIdx = (y * w + x) * 4;
      const r = data[srcIdx];
      const g = data[srcIdx + 1];
      const b = data[srcIdx + 2];

      const bgR = 232;
      const bgG = 224;
      const bgB = 208;
      const d = colorDist(r, g, b, bgR, bgG, bgB);

      const inRightZone = x > w * 0.71 && y > h * 0.35;

      let alpha = 0;
      if (inRightZone) {
        const isPalm = g > b + 4 && (g > r * 0.82 || g > 65);
        const isTrunk = r > g && g > b && (r + g + b) / 3 < 160 && d > 18;
        const isStone = d > 14;
        const isGround = y > h - 45;

        if (isGround) {
          alpha = 1.0;
        } else if (isPalm || isTrunk || isStone) {
          alpha = smoothstep(10, 24, d);
        }

        if (x < w * 0.74) {
          alpha *= smoothstep(w * 0.71, w * 0.74, x);
        }
      }

      let cleanR = r;
      let cleanG = g;
      let cleanB = b;
      if (alpha > 0.04 && alpha < 0.98) {
        cleanR = Math.max(0, Math.min(255, (r - (1 - alpha) * bgR) / alpha));
        cleanG = Math.max(0, Math.min(255, (g - (1 - alpha) * bgG) / alpha));
        cleanB = Math.max(0, Math.min(255, (b - (1 - alpha) * bgB) / alpha));
      }

      rightBuf[dstIdx] = Math.round(cleanR);
      rightBuf[dstIdx + 1] = Math.round(cleanG);
      rightBuf[dstIdx + 2] = Math.round(cleanB);
      rightBuf[dstIdx + 3] = Math.round(alpha * 255);
    }
  }

  // =========================================================================
  // LAYER 4: BOTTOM-CENTER GARDEN FOLIAGE & BANANA LEAVES
  // =========================================================================
  console.log('5. Extracting Bottom-Center Garden Foliage & Banana Leaves...');
  const foliageBuf = Buffer.alloc(w * h * 4);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 3;
      const dstIdx = (y * w + x) * 4;
      const r = data[srcIdx];
      const g = data[srcIdx + 1];
      const b = data[srcIdx + 2];

      const bgR = 250;
      const bgG = 246;
      const bgB = 230;
      const d = colorDist(r, g, b, bgR, bgG, bgB);

      // Center garden spans x: 0.24*w to 0.76*w, y: 0.42*h to h
      const inCenterZone = x >= w * 0.24 && x <= w * 0.76 && y > h * 0.42;

      let alpha = 0;
      if (inCenterZone) {
        const isGreenLeaf = g > b + 5 && g > r * 0.88;
        const isGardenDetail = d > 16;
        const isBottomEdge = y > h - 45;

        if (isBottomEdge) {
          alpha = 1.0;
        } else if (isGreenLeaf || isGardenDetail) {
          alpha = smoothstep(11, 24, d);
        }

        if (y < h * 0.52) {
          alpha *= smoothstep(h * 0.42, h * 0.52, y);
        }
      }

      let cleanR = r;
      let cleanG = g;
      let cleanB = b;
      if (alpha > 0.04 && alpha < 0.98) {
        cleanR = Math.max(0, Math.min(255, (r - (1 - alpha) * bgR) / alpha));
        cleanG = Math.max(0, Math.min(255, (g - (1 - alpha) * bgG) / alpha));
        cleanB = Math.max(0, Math.min(255, (b - (1 - alpha) * bgB) / alpha));
      }

      foliageBuf[dstIdx] = Math.round(cleanR);
      foliageBuf[dstIdx + 1] = Math.round(cleanG);
      foliageBuf[dstIdx + 2] = Math.round(cleanB);
      foliageBuf[dstIdx + 3] = Math.round(alpha * 255);
    }
  }

  // =========================================================================
  // LAYER 5: TOP & SIDE HANGING FLORALS
  // =========================================================================
  console.log('6. Extracting Top & Side Hanging Florals...');
  const floralsBuf = Buffer.alloc(w * h * 4);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 3;
      const dstIdx = (y * w + x) * 4;
      const r = data[srcIdx];
      const g = data[srcIdx + 1];
      const b = data[srcIdx + 2];

      const bgR = 231;
      const bgG = 224;
      const bgB = 208;
      const d = colorDist(r, g, b, bgR, bgG, bgB);

      const inCenterArch = x > w * 0.28 && x < w * 0.72 && y > h * 0.22;
      const inFloralZone = !inCenterArch && (y < h * 0.23 || ((x < w * 0.24 || x > w * 0.76) && y < h * 0.58));

      let alpha = 0;
      if (inFloralZone) {
        const isPink = (r > g + 12 && r > b) || (r > 190 && b > 140 && g < 185);
        const isCalla = r > 155 && g < 135 && b < 145;
        const isCenterGold = r > 200 && g > 150 && b < 120;
        const isGreen = g > r + 3 && g > b;
        const isDarkStem = (r + g + b) / 3 < 165 && d > 16;

        if (isPink || isCalla || isCenterGold || isGreen || isDarkStem) {
          alpha = smoothstep(10, 24, d);
        }
      }

      let cleanR = r;
      let cleanG = g;
      let cleanB = b;
      if (alpha > 0.04 && alpha < 0.98) {
        cleanR = Math.max(0, Math.min(255, (r - (1 - alpha) * bgR) / alpha));
        cleanG = Math.max(0, Math.min(255, (g - (1 - alpha) * bgG) / alpha));
        cleanB = Math.max(0, Math.min(255, (b - (1 - alpha) * bgB) / alpha));
      }

      floralsBuf[dstIdx] = Math.round(cleanR);
      floralsBuf[dstIdx + 1] = Math.round(cleanG);
      floralsBuf[dstIdx + 2] = Math.round(cleanB);
      floralsBuf[dstIdx + 3] = Math.round(alpha * 255);
    }
  }

  // =========================================================================
  // WRITE ALL HIGH-DEFINITION ASSETS (2560x1440 WebP + PNG + JPG)
  // =========================================================================
  console.log(`Writing high-definition 2560x1440 assets to ${outputDir}...`);
  await Promise.all([
    // Base Background: High-quality WebP + JPG
    sharp(baseBuf, { raw: { width: w, height: h, channels: 3 } })
      .jpeg({ quality: 95, chromaSubsampling: '4:4:4' })
      .toFile(path.join(outputDir, 'layer-base-arch.jpg')),
    sharp(baseBuf, { raw: { width: w, height: h, channels: 3 } })
      .webp({ quality: 94, effort: 5 })
      .toFile(path.join(outputDir, 'layer-base-arch.webp')),

    // Left Architecture
    sharp(leftBuf, { raw: { width: w, height: h, channels: 4 } })
      .webp({ quality: 93, effort: 5 })
      .toFile(path.join(outputDir, 'layer-bottom-left.webp')),
    sharp(leftBuf, { raw: { width: w, height: h, channels: 4 } })
      .png({ compressionLevel: 6 })
      .toFile(path.join(outputDir, 'layer-bottom-left.png')),

    // Right Architecture
    sharp(rightBuf, { raw: { width: w, height: h, channels: 4 } })
      .webp({ quality: 93, effort: 5 })
      .toFile(path.join(outputDir, 'layer-bottom-right.webp')),
    sharp(rightBuf, { raw: { width: w, height: h, channels: 4 } })
      .png({ compressionLevel: 6 })
      .toFile(path.join(outputDir, 'layer-bottom-right.png')),

    // Center Foliage
    sharp(foliageBuf, { raw: { width: w, height: h, channels: 4 } })
      .webp({ quality: 93, effort: 5 })
      .toFile(path.join(outputDir, 'layer-bottom-foliage.webp')),
    sharp(foliageBuf, { raw: { width: w, height: h, channels: 4 } })
      .png({ compressionLevel: 6 })
      .toFile(path.join(outputDir, 'layer-bottom-foliage.png')),

    // Top Florals
    sharp(floralsBuf, { raw: { width: w, height: h, channels: 4 } })
      .webp({ quality: 93, effort: 5 })
      .toFile(path.join(outputDir, 'layer-top-florals.webp')),
    sharp(floralsBuf, { raw: { width: w, height: h, channels: 4 } })
      .png({ compressionLevel: 6 })
      .toFile(path.join(outputDir, 'layer-top-florals.png')),
  ]);

  console.log('SUCCESS! All 2560x1440 HD layers generated!');
}

generateHDGlideHero().catch(err => {
  console.error('Error generating HD hero layers:', err);
  process.exit(1);
});
