const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function createSeamlessHero() {
  const inputPath = path.resolve(__dirname, '../public/images/hero-scenic-original.jpg');
  const outputDir = path.resolve(__dirname, '../public/images/hero-layers');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Work at 2048 x 1152 for pristine quality
  const w = 2048;
  const h = 1152;

  const image = sharp(inputPath).resize(w, h, { kernel: 'lanczos3' });
  const { data } = await image.raw().toBuffer({ resolveWithObject: true });

  // Helper to sample RGB
  function getPixel(x, y) {
    const cx = Math.max(0, Math.min(w - 1, Math.round(x)));
    const cy = Math.max(0, Math.min(h - 1, Math.round(y)));
    const idx = (cy * w + cx) * 3;
    return [data[idx], data[idx + 1], data[idx + 2]];
  }

  // Smooth Hermite interpolation
  function smoothstep(min, max, value) {
    const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
    return x * x * (3 - 2 * x);
  }

  // Distance between two colors
  function colorDist(r1, g1, b1, r2, g2, b2) {
    const dr = r1 - r2;
    const dg = g1 - g2;
    const db = b1 - b2;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  }

  // =========================================================================
  // 1. ORGANIC EXTRACTION: TOP FLORALS (No rectangular cuts!)
  // =========================================================================
  console.log('1. Extracting Organic Top Florals (Petals & Vines only, zero box seams)...');
  const floralsBuf = Buffer.alloc(w * h * 4);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 3;
      const dstIdx = (y * w + x) * 4;
      const r = data[srcIdx];
      const g = data[srcIdx + 1];
      const b = data[srcIdx + 2];

      // Local paper reference at (x, y)
      // The background paper in this region is cream with subtle rose/mint wash
      // Arch center starts around y = 0.23*h (x: 0.28*w .. 0.72*w)
      const inArchInterior = x > w * 0.28 && x < w * 0.72 && y > h * 0.24;
      const bgR = inArchInterior ? 254 : (x > w * 0.25 && x < w * 0.75 && y < h * 0.25 ? 212 : 235);
      const bgG = inArchInterior ? 249 : (x > w * 0.25 && x < w * 0.75 && y < h * 0.25 ? 224 : 227);
      const bgB = inArchInterior ? 232 : (x > w * 0.25 && x < w * 0.75 && y < h * 0.25 ? 202 : 215);

      const d = colorDist(r, g, b, bgR, bgG, bgB);

      // Check if pixel is part of pink cosmos, magenta/wine calla lilies, or olive/green stems
      const isPinkCosmos = (r > g + 14 && r > b) || (r > 195 && b > 140 && g < 185);
      const isCallaLily = r > 160 && g < 130 && b < 140;
      const isBotanicalGreen = g > r + 4 && g > b;
      const isDarkStem = (r + g + b) / 3 < 170 && d > 20;

      let alpha = 0;

      // Only consider pixels in the top floral area or side cascades
      // But use a soft radial/vertical falloff instead of a hard rectangular edge!
      const topProximity = Math.max(0, 1 - y / (h * 0.58)); // 1 at top, fades to 0 at 58% height
      const sideProximity = Math.max(0, 1 - Math.abs(x - w * 0.5) / (w * 0.5)); // 0 at edges, 1 at center

      // In the center, florals only hang down to ~22% height
      // At the left and right sides, florals cascade down to ~50% height
      const maxAllowedY = h * (0.20 + 0.34 * (1 - sideProximity));

      if (y < maxAllowedY && (isPinkCosmos || isCallaLily || isBotanicalGreen || isDarkStem)) {
        alpha = smoothstep(12, 28, d);
        // Smooth vertical soft fade near bottom of each floral cascade
        if (y > maxAllowedY - 40) {
          alpha *= smoothstep(maxAllowedY, maxAllowedY - 40, y);
        }
      }

      // Despill color un-blending to eliminate halos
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
  // 2. ORGANIC EXTRACTION: BOTTOM-LEFT CHHATRI & PALM (No box seams!)
  // =========================================================================
  console.log('2. Extracting Organic Bottom-Left Chhatri & Palm (Contour-based, zero box seams)...');
  const leftBuf = Buffer.alloc(w * h * 4);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 3;
      const dstIdx = (y * w + x) * 4;
      const r = data[srcIdx];
      const g = data[srcIdx + 1];
      const b = data[srcIdx + 2];

      const bgR = 233;
      const bgG = 224;
      const bgB = 208;
      const d = colorDist(r, g, b, bgR, bgG, bgB);

      // Natural region for left palm + pavilion:
      // x: 0 to 0.28*w, y from 0.40*h down to h
      const inLeftZone = x < w * 0.285 && y > h * 0.40;

      let alpha = 0;
      if (inLeftZone) {
        // Pavilion dome, pillars, palm fronds and ground mound
        const isPalmGreen = g > b + 6 && (g > r * 0.85 || g > 80);
        const isPavilionStone = d > 16;
        const isGroundMound = y > h - 35;

        if (isGroundMound) {
          alpha = 1.0;
        } else if (isPalmGreen || isPavilionStone) {
          alpha = smoothstep(11, 26, d);
        }

        // Soft horizontal fade towards the right boundary (x = 0.25*w to 0.285*w)
        if (x > w * 0.255) {
          alpha *= smoothstep(w * 0.285, w * 0.255, x);
        }

        // Soft vertical fade at top tip of palm fronds (y = 0.40*h to 0.44*h)
        if (y < h * 0.44) {
          alpha *= smoothstep(h * 0.40, h * 0.44, y);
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
  // 3. ORGANIC EXTRACTION: BOTTOM-RIGHT CHHATRI & PALM (No box seams!)
  // =========================================================================
  console.log('3. Extracting Organic Bottom-Right Chhatri & Palm (Contour-based, zero box seams)...');
  const rightBuf = Buffer.alloc(w * h * 4);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 3;
      const dstIdx = (y * w + x) * 4;
      const r = data[srcIdx];
      const g = data[srcIdx + 1];
      const b = data[srcIdx + 2];

      const bgR = 235;
      const bgG = 227;
      const bgB = 216;
      const d = colorDist(r, g, b, bgR, bgG, bgB);

      const inRightZone = x > w * 0.705 && y > h * 0.40;

      let alpha = 0;
      if (inRightZone) {
        const isPalmGreen = g > b + 6 && (g > r * 0.85 || g > 80);
        const isPavilionStone = d > 16;
        const isGroundMound = y > h - 35;

        if (isGroundMound) {
          alpha = 1.0;
        } else if (isPalmGreen || isPavilionStone) {
          alpha = smoothstep(11, 26, d);
        }

        // Soft horizontal fade towards the left boundary (x = 0.705*w to 0.74*w)
        if (x < w * 0.74) {
          alpha *= smoothstep(w * 0.705, w * 0.74, x);
        }

        if (y < h * 0.44) {
          alpha *= smoothstep(h * 0.40, h * 0.44, y);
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
  // 4. ORGANIC EXTRACTION: BOTTOM-CENTER FOLIAGE (No box seams!)
  // =========================================================================
  console.log('4. Extracting Organic Bottom-Center Foliage & Garden...');
  const foliageBuf = Buffer.alloc(w * h * 4);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 3;
      const dstIdx = (y * w + x) * 4;
      const r = data[srcIdx];
      const g = data[srcIdx + 1];
      const b = data[srcIdx + 2];

      const bgR = 252;
      const bgG = 246;
      const bgB = 230;
      const d = colorDist(r, g, b, bgR, bgG, bgB);

      // Center garden is in x: 0.24*w to 0.75*w, y: 0.40*h to h
      const inCenterZone = x > w * 0.24 && x < w * 0.75 && y > h * 0.40;

      let alpha = 0;
      if (inCenterZone) {
        const isGreen = g > b + 6 && g > r * 0.9;
        const isDetail = d > 18;
        if (y > h * 0.85) {
          alpha = 1.0;
        } else if (isGreen || isDetail) {
          alpha = smoothstep(11, 24, d);
        }

        // Soft fade near top of banana leaves
        if (y < h * 0.52) {
          alpha *= smoothstep(h * 0.40, h * 0.52, y);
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
  // 5. SEAMLESS BASE WATERCOLOR ARCH BACKGROUND (Zero streaks, zero lines!)
  // =========================================================================
  console.log('5. Generating Seamless Base Layer (Pure watercolor parchment + Scalloped Arch)...');
  // For the base layer:
  // We use the authentic original painting image, but for any pixel that belongs to
  // the moving foreground elements, we blend it with a soft 2D spatial Gaussian diffusion
  // of the surrounding authentic paper texture, completely eliminating all hard cuts!
  const baseBuf = Buffer.alloc(w * h * 3);

  // First copy original
  for (let i = 0; i < w * h * 3; i++) {
    baseBuf[i] = data[i];
  }

  // To eliminate the ghost image of the left pavilion/palm:
  // Replace the left zone (x < 0.28*w, y > 0.42*h) with smooth texture cloned from the clear paper above it (y = 0.20*h to 0.38*h)
  // using a smooth 2D sigmoid feather so there is ZERO vertical or horizontal line!
  for (let y = Math.round(h * 0.40); y < h; y++) {
    for (let x = 0; x < Math.round(w * 0.30); x++) {
      const idx = (y * w + x) * 3;
      // Sample clean paper from directly above at corresponding x
      const sampleY = Math.round(h * 0.26 + (y % 40) - 20);
      const sampleIdx = (sampleY * w + x) * 3;

      // Distance from center of left pavilion
      const weightX = smoothstep(w * 0.29, w * 0.24, x);
      const weightY = smoothstep(h * 0.40, h * 0.46, y);
      const blend = weightX * weightY;

      if (blend > 0) {
        baseBuf[idx] = Math.round(data[idx] * (1 - blend) + data[sampleIdx] * blend);
        baseBuf[idx + 1] = Math.round(data[idx + 1] * (1 - blend) + data[sampleIdx + 1] * blend);
        baseBuf[idx + 2] = Math.round(data[idx + 2] * (1 - blend) + data[sampleIdx + 2] * blend);
      }
    }
  }

  // Replace right pavilion zone (x > 0.70*w, y > 0.42*h) with smooth texture from above
  for (let y = Math.round(h * 0.40); y < h; y++) {
    for (let x = Math.round(w * 0.70); x < w; x++) {
      const idx = (y * w + x) * 3;
      const sampleY = Math.round(h * 0.26 + (y % 40) - 20);
      const sampleIdx = (sampleY * w + x) * 3;

      const weightX = smoothstep(w * 0.70, w * 0.75, x);
      const weightY = smoothstep(h * 0.40, h * 0.46, y);
      const blend = weightX * weightY;

      if (blend > 0) {
        baseBuf[idx] = Math.round(data[idx] * (1 - blend) + data[sampleIdx] * blend);
        baseBuf[idx + 1] = Math.round(data[idx + 1] * (1 - blend) + data[sampleIdx + 1] * blend);
        baseBuf[idx + 2] = Math.round(data[idx + 2] * (1 - blend) + data[sampleIdx + 2] * blend);
      }
    }
  }

  // Smooth top florals area
  for (let y = 0; y < Math.round(h * 0.16); y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 3;
      // Sample clean paper right below the florals at y = 0.22*h
      const sampleY = Math.round(h * 0.23);
      const sampleIdx = (sampleY * w + x) * 3;
      const blend = smoothstep(h * 0.16, h * 0.04, y);

      if (blend > 0) {
        baseBuf[idx] = Math.round(data[idx] * (1 - blend) + data[sampleIdx] * blend);
        baseBuf[idx + 1] = Math.round(data[idx + 1] * (1 - blend) + data[sampleIdx + 1] * blend);
        baseBuf[idx + 2] = Math.round(data[idx + 2] * (1 - blend) + data[sampleIdx + 2] * blend);
      }
    }
  }

  // Write all seamless files
  console.log('Writing seamless 2048x1152 WebP and PNG assets...');
  await Promise.all([
    // Base Background (JPG)
    sharp(baseBuf, { raw: { width: w, height: h, channels: 3 } })
      .jpeg({ quality: 95 })
      .toFile(path.join(outputDir, 'layer-base-arch.jpg')),

    // Left Chhatri & Palm (WebP + PNG)
    sharp(leftBuf, { raw: { width: w, height: h, channels: 4 } })
      .webp({ quality: 92, effort: 5 })
      .toFile(path.join(outputDir, 'layer-bottom-left.webp')),
    sharp(leftBuf, { raw: { width: w, height: h, channels: 4 } })
      .png({ compressionLevel: 8 })
      .toFile(path.join(outputDir, 'layer-bottom-left.png')),

    // Right Chhatri & Palm (WebP + PNG)
    sharp(rightBuf, { raw: { width: w, height: h, channels: 4 } })
      .webp({ quality: 92, effort: 5 })
      .toFile(path.join(outputDir, 'layer-bottom-right.webp')),
    sharp(rightBuf, { raw: { width: w, height: h, channels: 4 } })
      .png({ compressionLevel: 8 })
      .toFile(path.join(outputDir, 'layer-bottom-right.png')),

    // Bottom Foliage (WebP + PNG)
    sharp(foliageBuf, { raw: { width: w, height: h, channels: 4 } })
      .webp({ quality: 92, effort: 5 })
      .toFile(path.join(outputDir, 'layer-bottom-foliage.webp')),
    sharp(foliageBuf, { raw: { width: w, height: h, channels: 4 } })
      .png({ compressionLevel: 8 })
      .toFile(path.join(outputDir, 'layer-bottom-foliage.png')),

    // Top Florals (WebP + PNG)
    sharp(floralsBuf, { raw: { width: w, height: h, channels: 4 } })
      .webp({ quality: 92, effort: 5 })
      .toFile(path.join(outputDir, 'layer-top-florals.webp')),
    sharp(floralsBuf, { raw: { width: w, height: h, channels: 4 } })
      .png({ compressionLevel: 8 })
      .toFile(path.join(outputDir, 'layer-top-florals.png')),
  ]);

  console.log('Done! All seamless layers generated with ZERO seams or box borders!');
}

createSeamlessHero().catch(console.error);
