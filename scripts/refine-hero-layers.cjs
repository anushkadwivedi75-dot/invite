const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function refineLayers() {
  const inputPath = path.resolve(__dirname, '../public/images/hero-scenic-original.jpg');
  const outputDir = path.resolve(__dirname, '../public/images/hero-layers');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Upscale to 2048 x 1152 for crisp Retina & 4K display
  const w = 2048;
  const h = 1152;

  const image = sharp(inputPath).resize(w, h, { kernel: 'lanczos3' });
  const { data } = await image.raw().toBuffer({ resolveWithObject: true });

  function getPixel(x, y) {
    const cx = Math.max(0, Math.min(w - 1, x));
    const cy = Math.max(0, Math.min(h - 1, y));
    const idx = (cy * w + cx) * 3;
    return [data[idx], data[idx + 1], data[idx + 2]];
  }

  // Smooth Hermite interpolation
  function smoothstep(min, max, value) {
    const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
    return x * x * (3 - 2 * x);
  }

  // --- 1. REFINE BOTTOM-LEFT ARCHITECTURE ---
  console.log('Extracting refined Bottom-Left Architecture (Left Chhatri & Palm)...');
  const leftBuf = Buffer.alloc(w * h * 4);
  const leftXCut = Math.round(w * 0.275); // ~563px
  const leftYStart = Math.round(h * 0.43); // ~495px

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 3;
      const dstIdx = (y * w + x) * 4;
      const r = data[srcIdx];
      const g = data[srcIdx + 1];
      const b = data[srcIdx + 2];

      if (x <= leftXCut + 20 && y >= leftYStart - 40) {
        // Local background paper reference
        const bgR = 232;
        const bgG = 224;
        const bgB = 208;
        const dist = Math.sqrt(
          (r - bgR) * (r - bgR) +
          (g - bgG) * (g - bgG) +
          (b - bgB) * (b - bgB)
        );
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const bgLum = 0.299 * bgR + 0.587 * bgG + 0.114 * bgB;
        const lumDiff = Math.abs(lum - bgLum);

        // Ground mound at bottom (y > h - 40) is always solid
        let alpha = 0;
        if (y >= h - 35 && x <= leftXCut) {
          alpha = 1.0;
        } else {
          alpha = smoothstep(12, 28, Math.max(dist, lumDiff * 1.5));
        }

        // Horizontal feather at right edge
        if (x > leftXCut - 30) {
          const edgeFade = smoothstep(leftXCut + 20, leftXCut - 30, x);
          alpha *= edgeFade;
        }

        // Top feather above y = leftYStart
        if (y < leftYStart + 20) {
          const topFade = smoothstep(leftYStart - 40, leftYStart + 20, y);
          alpha *= topFade;
        }

        // Despill: un-blend background color to eliminate halos
        let cleanR = r;
        let cleanG = g;
        let cleanB = b;
        if (alpha > 0.05 && alpha < 0.98) {
          cleanR = Math.max(0, Math.min(255, (r - (1 - alpha) * bgR) / alpha));
          cleanG = Math.max(0, Math.min(255, (g - (1 - alpha) * bgG) / alpha));
          cleanB = Math.max(0, Math.min(255, (b - (1 - alpha) * bgB) / alpha));
        }

        leftBuf[dstIdx] = Math.round(cleanR);
        leftBuf[dstIdx + 1] = Math.round(cleanG);
        leftBuf[dstIdx + 2] = Math.round(cleanB);
        leftBuf[dstIdx + 3] = Math.round(alpha * 255);
      } else {
        leftBuf[dstIdx] = r;
        leftBuf[dstIdx + 1] = g;
        leftBuf[dstIdx + 2] = b;
        leftBuf[dstIdx + 3] = 0;
      }
    }
  }

  // --- 2. REFINE BOTTOM-RIGHT ARCHITECTURE ---
  console.log('Extracting refined Bottom-Right Architecture (Right Chhatri & Palm)...');
  const rightBuf = Buffer.alloc(w * h * 4);
  const rightXCut = Math.round(w * 0.705); // ~1443px

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 3;
      const dstIdx = (y * w + x) * 4;
      const r = data[srcIdx];
      const g = data[srcIdx + 1];
      const b = data[srcIdx + 2];

      if (x >= rightXCut - 20 && y >= leftYStart - 40) {
        const bgR = 235;
        const bgG = 227;
        const bgB = 216;
        const dist = Math.sqrt(
          (r - bgR) * (r - bgR) +
          (g - bgG) * (g - bgG) +
          (b - bgB) * (b - bgB)
        );
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const bgLum = 0.299 * bgR + 0.587 * bgG + 0.114 * bgB;
        const lumDiff = Math.abs(lum - bgLum);

        let alpha = 0;
        if (y >= h - 35 && x >= rightXCut) {
          alpha = 1.0;
        } else {
          alpha = smoothstep(12, 28, Math.max(dist, lumDiff * 1.5));
        }

        if (x < rightXCut + 30) {
          const edgeFade = smoothstep(rightXCut - 20, rightXCut + 30, x);
          alpha *= edgeFade;
        }

        if (y < leftYStart + 20) {
          const topFade = smoothstep(leftYStart - 40, leftYStart + 20, y);
          alpha *= topFade;
        }

        let cleanR = r;
        let cleanG = g;
        let cleanB = b;
        if (alpha > 0.05 && alpha < 0.98) {
          cleanR = Math.max(0, Math.min(255, (r - (1 - alpha) * bgR) / alpha));
          cleanG = Math.max(0, Math.min(255, (g - (1 - alpha) * bgG) / alpha));
          cleanB = Math.max(0, Math.min(255, (b - (1 - alpha) * bgB) / alpha));
        }

        rightBuf[dstIdx] = Math.round(cleanR);
        rightBuf[dstIdx + 1] = Math.round(cleanG);
        rightBuf[dstIdx + 2] = Math.round(cleanB);
        rightBuf[dstIdx + 3] = Math.round(alpha * 255);
      } else {
        rightBuf[dstIdx] = r;
        rightBuf[dstIdx + 1] = g;
        rightBuf[dstIdx + 2] = b;
        rightBuf[dstIdx + 3] = 0;
      }
    }
  }

  // --- 3. REFINE BOTTOM-CENTER FOLIAGE ---
  console.log('Extracting refined Bottom-Center Foliage & Garden...');
  const foliageBuf = Buffer.alloc(w * h * 4);
  const foliageXMin = Math.round(w * 0.24);
  const foliageXMax = Math.round(w * 0.74);
  const foliageYStart = Math.round(h * 0.40);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 3;
      const dstIdx = (y * w + x) * 4;
      const r = data[srcIdx];
      const g = data[srcIdx + 1];
      const b = data[srcIdx + 2];

      if (x >= foliageXMin && x <= foliageXMax && y >= foliageYStart) {
        // Arch interior background reference
        const bgR = 250;
        const bgG = 244;
        const bgB = 228;
        const dist = Math.sqrt(
          (r - bgR) * (r - bgR) +
          (g - bgG) * (g - bgG) +
          (b - bgB) * (b - bgB)
        );
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const lumDiff = Math.abs(lum - (0.299 * bgR + 0.587 * bgG + 0.114 * bgB));

        // Green botanical check (leaves have higher green or distinct tone)
        const isGreenBotanical = g > b + 8 && g > r * 0.9;
        const isPavilionDetail = dist > 20;

        let alpha = 0;
        if (y > h * 0.82) {
          alpha = 1.0;
        } else if (isGreenBotanical || isPavilionDetail) {
          alpha = smoothstep(10, 24, Math.max(dist, lumDiff * 1.4));
        }

        // Top edge feathering
        if (y < foliageYStart + 50) {
          const topFade = smoothstep(foliageYStart, foliageYStart + 50, y);
          alpha *= topFade;
        }

        let cleanR = r;
        let cleanG = g;
        let cleanB = b;
        if (alpha > 0.05 && alpha < 0.98) {
          cleanR = Math.max(0, Math.min(255, (r - (1 - alpha) * bgR) / alpha));
          cleanG = Math.max(0, Math.min(255, (g - (1 - alpha) * bgG) / alpha));
          cleanB = Math.max(0, Math.min(255, (b - (1 - alpha) * bgB) / alpha));
        }

        foliageBuf[dstIdx] = Math.round(cleanR);
        foliageBuf[dstIdx + 1] = Math.round(cleanG);
        foliageBuf[dstIdx + 2] = Math.round(cleanB);
        foliageBuf[dstIdx + 3] = Math.round(alpha * 255);
      } else {
        foliageBuf[dstIdx] = r;
        foliageBuf[dstIdx + 1] = g;
        foliageBuf[dstIdx + 2] = b;
        foliageBuf[dstIdx + 3] = 0;
      }
    }
  }

  // --- 4. REFINE TOP & SIDE FLORALS ---
  console.log('Extracting refined Top & Side Hanging Florals...');
  const floralsBuf = Buffer.alloc(w * h * 4);
  const floralsTopY = Math.round(h * 0.32); // ~368px
  const cascadeSideY = Math.round(h * 0.56); // ~645px
  const leftSideX = Math.round(w * 0.22);
  const rightSideX = Math.round(w * 0.77);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 3;
      const dstIdx = (y * w + x) * 4;
      const r = data[srcIdx];
      const g = data[srcIdx + 1];
      const b = data[srcIdx + 2];

      const inTopBand = y <= floralsTopY;
      const inSideCascade = (x <= leftSideX || x >= rightSideX) && y <= cascadeSideY;

      if (inTopBand || inSideCascade) {
        const bgR = 236;
        const bgG = 228;
        const bgB = 216;
        const dist = Math.sqrt(
          (r - bgR) * (r - bgR) +
          (g - bgG) * (g - bgG) +
          (b - bgB) * (b - bgB)
        );
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const lumDiff = Math.abs(lum - (0.299 * bgR + 0.587 * bgG + 0.114 * bgB));

        // Pink cosmos & calla lily check (red hue dominance or deep green stems)
        const isPinkFlower = r > g + 12 || (r > 200 && b > 160 && g < 190);
        const isStemGreen = g > r + 6 && g > b;

        let alpha = 0;
        if (isPinkFlower || isStemGreen || dist > 22) {
          alpha = smoothstep(11, 26, Math.max(dist, lumDiff * 1.5));
        }

        // Smooth bottom fade for side cascades
        if (y > cascadeSideY - 40) {
          const bottomFade = smoothstep(cascadeSideY, cascadeSideY - 40, y);
          alpha *= bottomFade;
        }

        let cleanR = r;
        let cleanG = g;
        let cleanB = b;
        if (alpha > 0.05 && alpha < 0.98) {
          cleanR = Math.max(0, Math.min(255, (r - (1 - alpha) * bgR) / alpha));
          cleanG = Math.max(0, Math.min(255, (g - (1 - alpha) * bgG) / alpha));
          cleanB = Math.max(0, Math.min(255, (b - (1 - alpha) * bgB) / alpha));
        }

        floralsBuf[dstIdx] = Math.round(cleanR);
        floralsBuf[dstIdx + 1] = Math.round(cleanG);
        floralsBuf[dstIdx + 2] = Math.round(cleanB);
        floralsBuf[dstIdx + 3] = Math.round(alpha * 255);
      } else {
        floralsBuf[dstIdx] = r;
        floralsBuf[dstIdx + 1] = g;
        floralsBuf[dstIdx + 2] = b;
        floralsBuf[dstIdx + 3] = 0;
      }
    }
  }

  // --- 5. REFINE BASE ARCH BACKGROUND ---
  console.log('Generating refined Base Layer (Watercolor Parchment + Mughal Arch)...');
  const baseBuf = Buffer.alloc(w * h * 3);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 3;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      const isBehindLeftPavilion = x < leftXCut && y > leftYStart + 20;
      const isBehindRightPavilion = x > rightXCut && y > leftYStart + 20;
      const isBehindTopFlorals = y < Math.round(h * 0.12) && (x < w * 0.35 || x > w * 0.65);

      if (isBehindLeftPavilion || isBehindRightPavilion) {
        // Synthesize organic watercolor wash from surrounding clear paper
        const sampleY = Math.round(h * 0.32);
        const sampleIdx = (sampleY * w + x) * 3;
        // Subtle vertical warm gradient
        const vertFactor = (y - leftYStart) / (h - leftYStart);
        baseBuf[idx] = Math.round(data[sampleIdx] * 0.7 + (233 - vertFactor * 5) * 0.3);
        baseBuf[idx + 1] = Math.round(data[sampleIdx + 1] * 0.7 + (224 - vertFactor * 6) * 0.3);
        baseBuf[idx + 2] = Math.round(data[sampleIdx + 2] * 0.7 + (212 - vertFactor * 7) * 0.3);
      } else if (isBehindTopFlorals) {
        const sampleY = Math.round(h * 0.22);
        const sampleIdx = (sampleY * w + x) * 3;
        baseBuf[idx] = data[sampleIdx];
        baseBuf[idx + 1] = data[sampleIdx + 1];
        baseBuf[idx + 2] = data[sampleIdx + 2];
      } else {
        baseBuf[idx] = r;
        baseBuf[idx + 1] = g;
        baseBuf[idx + 2] = b;
      }
    }
  }

  // Write high-resolution PNGs and JPG
  console.log('Writing high-resolution refined layers...');
  await Promise.all([
    sharp(leftBuf, { raw: { width: w, height: h, channels: 4 } })
      .png({ compressionLevel: 8 })
      .toFile(path.join(outputDir, 'layer-bottom-left.png')),

    sharp(rightBuf, { raw: { width: w, height: h, channels: 4 } })
      .png({ compressionLevel: 8 })
      .toFile(path.join(outputDir, 'layer-bottom-right.png')),

    sharp(foliageBuf, { raw: { width: w, height: h, channels: 4 } })
      .png({ compressionLevel: 8 })
      .toFile(path.join(outputDir, 'layer-bottom-foliage.png')),

    sharp(floralsBuf, { raw: { width: w, height: h, channels: 4 } })
      .png({ compressionLevel: 8 })
      .toFile(path.join(outputDir, 'layer-top-florals.png')),

    sharp(baseBuf, { raw: { width: w, height: h, channels: 3 } })
      .jpeg({ quality: 96 })
      .toFile(path.join(outputDir, 'layer-base-arch.jpg')),
  ]);

  console.log('All 5 refined 2048x1152 layers created successfully!');
}

refineLayers().catch(console.error);
