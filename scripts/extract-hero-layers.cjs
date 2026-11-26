const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function extractLayers() {
  const inputPath = path.resolve(__dirname, '../public/images/hero-scenic-original.jpg');
  const outputDir = path.resolve(__dirname, '../public/images/hero-layers');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const image = sharp(inputPath);
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  const w = info.width; // 1024
  const h = info.height; // 576

  function getPixel(x, y) {
    if (x < 0 || x >= w || y < 0 || y >= h) return [235, 227, 216];
    const idx = (y * w + x) * 3;
    return [data[idx], data[idx + 1], data[idx + 2]];
  }

  // Calculate local background reference for any point
  // In the cream watercolor paper, background is generally high luminance (> 210) with low-to-medium saturation
  function isParchmentBg(r, g, b, x, y) {
    // Inside the arch center (x: 320..700, y: 140..420)
    // The background is a very light cream/mint wash: [254, 248, 232] to [220, 235, 220]
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;

    // Check if close to parchment paper
    if (lum > 218 && sat < 0.18) return true;
    if (lum > 228 && sat < 0.22) return true;
    if (lum > 240) return true;

    return false;
  }

  // 1. EXTRACT BOTTOM-LEFT ARCHITECTURE (Left Pavilion + Palm Tree)
  const leftBuf = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 3;
      const dstIdx = (y * w + x) * 4;
      const r = data[srcIdx];
      const g = data[srcIdx + 1];
      const b = data[srcIdx + 2];

      leftBuf[dstIdx] = r;
      leftBuf[dstIdx + 1] = g;
      leftBuf[dstIdx + 2] = b;

      // Region mask: Left palm and pavilion are within x: 0..275, y: 250..576
      // Also slight cascade of flowers on the left at y > 300
      if (x <= 275 && y >= 250) {
        if (isParchmentBg(r, g, b, x, y) && y < 540) {
          // Soft edge alpha
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const alpha = Math.max(0, Math.min(255, Math.round((235 - lum) * 12)));
          leftBuf[dstIdx + 3] = alpha;
        } else {
          // Solid object
          // Smooth fade near right edge x = 255..275
          let edgeFade = 1.0;
          if (x > 255) edgeFade = (275 - x) / 20;
          leftBuf[dstIdx + 3] = Math.round(255 * edgeFade);
        }
      } else {
        leftBuf[dstIdx + 3] = 0;
      }
    }
  }

  // 2. EXTRACT BOTTOM-RIGHT ARCHITECTURE (Right Pavilion + Palm Tree)
  const rightBuf = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 3;
      const dstIdx = (y * w + x) * 4;
      const r = data[srcIdx];
      const g = data[srcIdx + 1];
      const b = data[srcIdx + 2];

      rightBuf[dstIdx] = r;
      rightBuf[dstIdx + 1] = g;
      rightBuf[dstIdx + 2] = b;

      // Region mask: Right pavilion and palm are within x: 710..1024, y: 250..576
      if (x >= 710 && y >= 250) {
        if (isParchmentBg(r, g, b, x, y) && y < 540) {
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const alpha = Math.max(0, Math.min(255, Math.round((235 - lum) * 12)));
          rightBuf[dstIdx + 3] = alpha;
        } else {
          let edgeFade = 1.0;
          if (x < 730) edgeFade = (x - 710) / 20;
          rightBuf[dstIdx + 3] = Math.round(255 * edgeFade);
        }
      } else {
        rightBuf[dstIdx + 3] = 0;
      }
    }
  }

  // 3. EXTRACT BOTTOM-CENTER FOLIAGE (Banana trees, garden, railing)
  const foliageBuf = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 3;
      const dstIdx = (y * w + x) * 4;
      const r = data[srcIdx];
      const g = data[srcIdx + 1];
      const b = data[srcIdx + 2];

      foliageBuf[dstIdx] = r;
      foliageBuf[dstIdx + 1] = g;
      foliageBuf[dstIdx + 2] = b;

      // Region: x: 235..740, y: 230..576
      if (x >= 235 && x <= 740 && y >= 230) {
        // In the arch area, the parchment background should be transparent so central text is clean
        if (isParchmentBg(r, g, b, x, y)) {
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const alpha = Math.max(0, Math.min(255, Math.round((230 - lum) * 10)));
          foliageBuf[dstIdx + 3] = alpha;
        } else {
          // Smooth fade near top of banana leaves (y: 230..250)
          let topFade = 1.0;
          if (y < 260) topFade = (y - 230) / 30;
          foliageBuf[dstIdx + 3] = Math.round(255 * topFade);
        }
      } else {
        foliageBuf[dstIdx + 3] = 0;
      }
    }
  }

  // 4. EXTRACT TOP & SIDE FLORALS (Hanging cosmos, calla lilies, vines)
  const floralsBuf = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 3;
      const dstIdx = (y * w + x) * 4;
      const r = data[srcIdx];
      const g = data[srcIdx + 1];
      const b = data[srcIdx + 2];

      floralsBuf[dstIdx] = r;
      floralsBuf[dstIdx + 1] = g;
      floralsBuf[dstIdx + 2] = b;

      // Top florals span y: 0..220 across the top, and side cascades down to y: 320
      const inTopBand = y <= 165;
      const inSideCascade = (x < 220 || x > 780) && y <= 320;

      if (inTopBand || inSideCascade) {
        // If it's pink (r > g + 20) or green foliage (g > r) or calla lily pink/rose, or darker than background
        if (isParchmentBg(r, g, b, x, y)) {
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const alpha = Math.max(0, Math.min(255, Math.round((232 - lum) * 12)));
          floralsBuf[dstIdx + 3] = alpha;
        } else {
          floralsBuf[dstIdx + 3] = 255;
        }
      } else {
        floralsBuf[dstIdx + 3] = 0;
      }
    }
  }

  // 5. BASE LAYER (Textured cream/mint background and central scalloped arch)
  // Fill the foreground regions with soft background watercolor tone so foreground elements can glide in cleanly without double-vision!
  const baseBuf = Buffer.alloc(w * h * 3);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 3;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Keep the central scalloped arch completely intact
      // The arch is between x: 260..760, y: 130..576
      const inCentralArch = x >= 260 && x <= 760 && y >= 130 && y <= 576;
      
      // For areas behind side pavilions (x < 260 and y > 300, or x > 760 and y > 300)
      // and under top florals (y < 90)
      const isBehindLeftPavilion = x < 250 && y > 310;
      const isBehindRightPavilion = x > 770 && y > 310;
      const isBehindTopFlorals = y < 70;

      if (isBehindLeftPavilion || isBehindRightPavilion) {
        // Sample surrounding watercolor background tone with subtle organic texture
        const sampleY = Math.min(280, Math.max(160, y - 180));
        const sampleIdx = (sampleY * w + x) * 3;
        // Blend with warm cream watercolor
        baseBuf[idx] = Math.round(data[sampleIdx] * 0.7 + 233 * 0.3);
        baseBuf[idx + 1] = Math.round(data[sampleIdx + 1] * 0.7 + 224 * 0.3);
        baseBuf[idx + 2] = Math.round(data[sampleIdx + 2] * 0.7 + 210 * 0.3);
      } else if (isBehindTopFlorals) {
        const sampleY = 140;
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

  // Save all extracted layers as optimized PNGs
  await sharp(leftBuf, { raw: { width: w, height: h, channels: 4 } })
    .png({ quality: 95 })
    .toFile(path.join(outputDir, 'layer-bottom-left.png'));

  await sharp(rightBuf, { raw: { width: w, height: h, channels: 4 } })
    .png({ quality: 95 })
    .toFile(path.join(outputDir, 'layer-bottom-right.png'));

  await sharp(foliageBuf, { raw: { width: w, height: h, channels: 4 } })
    .png({ quality: 95 })
    .toFile(path.join(outputDir, 'layer-bottom-foliage.png'));

  await sharp(floralsBuf, { raw: { width: w, height: h, channels: 4 } })
    .png({ quality: 95 })
    .toFile(path.join(outputDir, 'layer-top-florals.png'));

  await sharp(baseBuf, { raw: { width: w, height: h, channels: 3 } })
    .jpeg({ quality: 92 })
    .toFile(path.join(outputDir, 'layer-base-arch.jpg'));

  console.log('Successfully extracted all 5 layers to public/images/hero-layers/');
}

extractLayers().catch(console.error);
