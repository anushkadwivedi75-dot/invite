const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function perfectCleanExtract() {
  const sourcePath = 'c:/invite/source.jpg';
  const outDir = 'c:/invite/live-illustration/assets';
  const publicOutDir = 'c:/invite/public/live-illustration/assets';

  console.log('=== PERFECT HIGH-RESOLUTION LAYER EXTRACTION ===');

  const upscaled = await sharp(sourcePath)
    .resize(1350, 2400, { kernel: sharp.kernel.lanczos3 })
    .toBuffer();

  const { data: raw, info } = await sharp(upscaled).raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;

  function getRGB(x, y) {
    x = Math.max(0, Math.min(W - 1, x));
    y = Math.max(0, Math.min(H - 1, y));
    const idx = (y * W + x) * 3;
    return [raw[idx], raw[idx + 1], raw[idx + 2]];
  }

  // --------------------------------------------------------------------------
  // 1. BASE BACKGROUND LAYER: ZERO SEAMS, ZERO STRIPES
  // --------------------------------------------------------------------------
  console.log('Generating pristine seamless background...');
  const bgData = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 4;
      const [r, g, b] = getRGB(x, y);
      bgData[idx] = r;
      bgData[idx + 1] = g;
      bgData[idx + 2] = b;
      bgData[idx + 3] = 255;
    }
  }

  // Inpaint ONLY the 4 butterflies in the sky
  const butterflies = [
    { cx: 404, cy: 108, r: 36 },
    { cx: 88, cy: 312, r: 52 },
    { cx: 210, cy: 756, r: 52 },
    { cx: 166, cy: 940, r: 52 }
  ];

  for (const b of butterflies) {
    const patchStartX = b.cx + 380;
    const patchStartY = b.cy;
    for (let dy = -b.r - 14; dy <= b.r + 14; dy++) {
      for (let dx = -b.r - 14; dx <= b.r + 14; dx++) {
        const dist = Math.hypot(dx, dy);
        if (dist > b.r + 14) continue;

        const x = b.cx + dx;
        const y = b.cy + dy;
        const [patchR, patchG, patchB] = getRGB(patchStartX + dx, patchStartY + dy);

        let t = 1;
        if (dist > b.r - 6) {
          t = (b.r + 14 - dist) / 20;
          t = 0.5 - 0.5 * Math.cos(t * Math.PI);
        }

        const idx = (y * W + x) * 4;
        bgData[idx] = Math.round(patchR * t + bgData[idx] * (1 - t));
        bgData[idx + 1] = Math.round(patchG * t + bgData[idx + 1] * (1 - t));
        bgData[idx + 2] = Math.round(patchB * t + bgData[idx + 2] * (1 - t));
      }
    }
  }

  // Inpaint lower area starting at y = 1420 (covering finial tip completely)
  const patchW = 600;
  const patchH = 650;
  const srcX0 = 620;
  const srcY0 = 700;

  for (let y = 1420; y < H; y++) {
    const blendFactor = Math.min(1, Math.max(0, (y - 1420) / 75));
    const smoothT = 0.5 - 0.5 * Math.cos(blendFactor * Math.PI);

    const relY = y - 1420;
    const cycleY = Math.floor(relY / patchH);
    const remY = relY % patchH;
    const sampleY = (cycleY % 2 === 0) ? (srcY0 + remY) : (srcY0 + patchH - 1 - remY);

    for (let x = 0; x < W; x++) {
      // Smooth sinusoidal wrap to avoid any hard mirror seam
      const normX = (Math.sin(x / patchW * Math.PI) * 0.5 + 0.5) * (patchW - 1);
      const sampleX = srcX0 + normX;

      const [pr, pg, pb] = getRGB(Math.round(sampleX), Math.round(sampleY));

      const idx = (y * W + x) * 4;
      bgData[idx] = Math.round(pr * smoothT + bgData[idx] * (1 - smoothT));
      bgData[idx + 1] = Math.round(pg * smoothT + bgData[idx + 1] * (1 - smoothT));
      bgData[idx + 2] = Math.round(pb * smoothT + bgData[idx + 2] * (1 - smoothT));
    }
  }

  await saveRGBA(bgData, W, H, 'layer0_paper_bg.png');

  // Paper color reference
  let sumR = 0, sumG = 0, sumB = 0, count = 0;
  for (let y = 300; y < 800; y += 10) {
    for (let x = 800; x < 1250; x += 10) {
      const idx = (y * W + x) * 4;
      sumR += bgData[idx];
      sumG += bgData[idx + 1];
      sumB += bgData[idx + 2];
      count++;
    }
  }
  const refPaperR = sumR / count;
  const refPaperG = sumG / count;
  const refPaperB = sumB / count;

  // Helper: Connected Components Filter (purges speckles < minPixels)
  function removeSpeckles(mask, width, height, minPixels = 150) {
    const visited = new Uint8Array(width * height);
    const result = new Uint8Array(mask);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        if (visited[idx] || mask[idx] < 20) continue;

        const queue = [idx];
        visited[idx] = 1;
        const component = [idx];

        let head = 0;
        while (head < queue.length) {
          const curr = queue[head++];
          const cx = curr % width;
          const cy = Math.floor(curr / width);

          const neighbors = [];
          if (cx > 0) neighbors.push(curr - 1);
          if (cx < width - 1) neighbors.push(curr + 1);
          if (cy > 0) neighbors.push(curr - width);
          if (cy < height - 1) neighbors.push(curr + width);

          for (const n of neighbors) {
            if (!visited[n] && mask[n] >= 20) {
              visited[n] = 1;
              queue.push(n);
              component.push(n);
            }
          }
        }

        if (component.length < minPixels) {
          for (const c of component) {
            result[c] = 0;
          }
        }
      }
    }
    return result;
  }

  // Helper: 1.5px Gaussian/box blur smoothing on alpha mask
  function blurMask(mask, width, height, radius = 1) {
    const out = new Uint8Array(width * height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let sum = 0, count = 0;
        for (let dy = -radius; dy <= radius; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= height) continue;
          for (let dx = -radius; dx <= radius; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= width) continue;
            const weight = (dx === 0 && dy === 0) ? 2 : 1;
            sum += mask[ny * width + nx] * weight;
            count += weight;
          }
        }
        out[y * width + x] = Math.round(sum / count);
      }
    }
    return out;
  }

  // --------------------------------------------------------------------------
  // 2. EXTRACT 4 PINK BUTTERFLIES (CLEAN CUTOUTS, ZERO RECTANGULAR BOXES)
  // --------------------------------------------------------------------------
  console.log('Extracting clean butterfly sprites...');
  const butterflyConfigs = [
    { id: 1, cx: 404, cy: 108, r: 42, name: 'butterfly_1.png' },
    { id: 2, cx: 88, cy: 312, r: 62, name: 'butterfly_2.png' },
    { id: 3, cx: 210, cy: 756, r: 62, name: 'butterfly_3.png' },
    { id: 4, cx: 166, cy: 940, r: 62, name: 'butterfly_4.png' }
  ];

  for (const b of butterflyConfigs) {
    const size = b.r * 2;
    const rawMask = new Uint8Array(size * size);
    const spriteRgba = Buffer.alloc(size * size * 4);

    for (let py = 0; py < size; py++) {
      for (let px = 0; px < size; px++) {
        const sx = b.cx - b.r + px;
        const sy = b.cy - b.r + py;
        const [r, g, bVal] = getRGB(sx, sy);

        const dist = Math.hypot(refPaperR - r, refPaperG - g, refPaperB - bVal);
        const isPinkHue = (r > g + 14) && (r > bVal - 8);

        // Strict radial zeroing at r - 4 so the crop box perimeter is ALWAYS 100% transparent!
        const distFromCenter = Math.hypot(px - b.r, py - b.r);
        const circleFade = Math.max(0, Math.min(1, (b.r - 4 - distFromCenter) / 6));

        let alpha = 0;
        if (isPinkHue && dist > 18) {
          alpha = Math.min(255, Math.round((dist - 18) / 35 * 255));
        }
        alpha = Math.round(alpha * circleFade);
        rawMask[py * size + px] = alpha;

        const outIdx = (py * size + px) * 4;
        spriteRgba[outIdx] = r;
        spriteRgba[outIdx + 1] = g;
        spriteRgba[outIdx + 2] = bVal;
      }
    }

    const cleanedMask = removeSpeckles(rawMask, size, size, 40);
    const blurredMask = blurMask(cleanedMask, size, size, 1);

    for (let i = 0; i < size * size; i++) {
      spriteRgba[i * 4 + 3] = blurredMask[i];
    }
    await saveRGBA(spriteRgba, size, size, b.name);
  }

  // --------------------------------------------------------------------------
  // 3. EXTRACT MANDAP & ROOF BLOSSOMS (PURGE ANY GREEN/BROWN DEBRIS)
  // --------------------------------------------------------------------------
  console.log('Extracting Mandap and roof blossoms (zero debris)...');
  {
    const mandapW = 900;
    const mandapH = 970;
    const startX = Math.round((W - mandapW) / 2); // 225
    const startY = 1430;
    const rawMandapMask = new Uint8Array(mandapW * mandapH);
    const rawBlossomMask = new Uint8Array(mandapW * mandapH);
    const mandapRgba = Buffer.alloc(mandapW * mandapH * 4);
    const blossomRgba = Buffer.alloc(mandapW * mandapH * 4);

    for (let py = 0; py < mandapH; py++) {
      for (let px = 0; px < mandapW; px++) {
        const sx = startX + px;
        const sy = startY + py;
        const [r, g, bVal] = getRGB(sx, sy);

        const dist = Math.hypot(refPaperR - r, refPaperG - g, refPaperB - bVal);

        // Couple negative-space arch area: sx: 450..900, sy >= 1960
        const isCoupleZone = (sx >= 450 && sx <= 900 && sy >= 1960);

        // Strict architectural bounds:
        // Left pillar is at sx ~ 370..470 (px: 145..245)
        // Right pillar is at sx ~ 880..980 (px: 655..755)
        // Roof eaves span px: 80..820
        // Anything outside (px < 80 or px > 820 below y=1700) is PINE/LOTUS, NOT mandap!
        const isPineZoneLeft = (px < 110 && py > 240);
        const isPineZoneRight = (px > 790 && py > 240);
        const isOutsideMandap = isPineZoneLeft || isPineZoneRight;

        // Mandap stone color condition
        let mAlpha = 0;
        if (!isCoupleZone && !isOutsideMandap && dist > 16) {
          mAlpha = Math.min(255, Math.round((dist - 16) / 28 * 255));
        }

        // Blossoms
        const isBlossom = (r > 175 && g < 170 && r > g + 18 && sy < 1850 && !isOutsideMandap);
        let bAlpha = 0;
        if (isBlossom && dist > 15) {
          bAlpha = Math.min(255, Math.round((dist - 15) / 26 * 255));
        }

        const outIdx = (py * mandapW + px) * 4;
        rawMandapMask[py * mandapW + px] = mAlpha;
        rawBlossomMask[py * mandapW + px] = bAlpha;

        mandapRgba[outIdx] = r;
        mandapRgba[outIdx + 1] = g;
        mandapRgba[outIdx + 2] = bVal;

        blossomRgba[outIdx] = r;
        blossomRgba[outIdx + 1] = g;
        blossomRgba[outIdx + 2] = bVal;
      }
    }

    // Connected components cleanup: purge any speckles < 200 pixels!
    const cleanedMandap = removeSpeckles(rawMandapMask, mandapW, mandapH, 200);
    const blurredMandap = blurMask(cleanedMandap, mandapW, mandapH, 1);

    const cleanedBlossom = removeSpeckles(rawBlossomMask, mandapW, mandapH, 100);
    const blurredBlossom = blurMask(cleanedBlossom, mandapW, mandapH, 1);

    for (let i = 0; i < mandapW * mandapH; i++) {
      mandapRgba[i * 4 + 3] = blurredMandap[i];
      blossomRgba[i * 4 + 3] = blurredBlossom[i];
    }

    await saveRGBA(mandapRgba, mandapW, mandapH, 'layer4_mandap.png');
    await saveRGBA(blossomRgba, mandapW, mandapH, 'layer4_roof_blossoms.png');
  }

  // --------------------------------------------------------------------------
  // 4. EXTRACT PINE FOLIAGE (CLEAN SAGE/GREEN TREES, ZERO BOX EDGES)
  // --------------------------------------------------------------------------
  console.log('Extracting Pine Foliage (clean edges)...');
  // Left Pine Foliage
  {
    const cropW = 320;
    const cropH = 800;
    const startY = 1600;
    const rawMask = new Uint8Array(cropW * cropH);
    const rgba = Buffer.alloc(cropW * cropH * 4);

    for (let py = 0; py < cropH; py++) {
      for (let px = 0; px < cropW; px++) {
        const sx = px;
        const sy = startY + py;
        const [r, g, bVal] = getRGB(sx, sy);

        const dist = Math.hypot(refPaperR - r, refPaperG - g, refPaperB - bVal);
        const isPineGreen = (g < 178 && r < 175 && bVal < 165 && g >= r - 12);
        // Strict boundary: left pine stays within px < 240
        const isInsideLeftPine = (px < 235);

        let alpha = 0;
        if (isPineGreen && isInsideLeftPine && dist > 20) {
          alpha = Math.min(255, Math.round((dist - 20) / 32 * 255));
        }

        rawMask[py * cropW + px] = alpha;
        const outIdx = (py * cropW + px) * 4;
        rgba[outIdx] = r;
        rgba[outIdx + 1] = g;
        rgba[outIdx + 2] = bVal;
      }
    }

    const cleaned = removeSpeckles(rawMask, cropW, cropH, 180);
    const blurred = blurMask(cleaned, cropW, cropH, 1);
    for (let i = 0; i < cropW * cropH; i++) {
      rgba[i * 4 + 3] = blurred[i];
    }
    await saveRGBA(rgba, cropW, cropH, 'layer3_foliage_left.png');
  }

  // Right Pine Foliage
  {
    const cropW = 320;
    const cropH = 800;
    const startX = W - cropW;
    const startY = 1600;
    const rawMask = new Uint8Array(cropW * cropH);
    const rgba = Buffer.alloc(cropW * cropH * 4);

    for (let py = 0; py < cropH; py++) {
      for (let px = 0; px < cropW; px++) {
        const sx = startX + px;
        const sy = startY + py;
        const [r, g, bVal] = getRGB(sx, sy);

        const dist = Math.hypot(refPaperR - r, refPaperG - g, refPaperB - bVal);
        const isPineGreen = (g < 178 && r < 175 && bVal < 165 && g >= r - 12);
        // Strict boundary: right pine stays within px > 85
        const isInsideRightPine = (px > 80);

        let alpha = 0;
        if (isPineGreen && isInsideRightPine && dist > 20) {
          alpha = Math.min(255, Math.round((dist - 20) / 32 * 255));
        }

        rawMask[py * cropW + px] = alpha;
        const outIdx = (py * cropW + px) * 4;
        rgba[outIdx] = r;
        rgba[outIdx + 1] = g;
        rgba[outIdx + 2] = bVal;
      }
    }

    const cleaned = removeSpeckles(rawMask, cropW, cropH, 180);
    const blurred = blurMask(cleaned, cropW, cropH, 1);
    for (let i = 0; i < cropW * cropH; i++) {
      rgba[i * 4 + 3] = blurred[i];
    }
    await saveRGBA(rgba, cropW, cropH, 'layer3_foliage_right.png');
  }

  // --------------------------------------------------------------------------
  // 5. EXTRACT COUPLE (CLEAN SILHOUETTE, NO SQUISHING)
  // --------------------------------------------------------------------------
  console.log('Extracting Dancing Couple silhouette...');
  {
    const coupleW = 460;
    const coupleH = 450;
    const startX = 440;
    const startY = 1950;
    const rawMask = new Uint8Array(coupleW * coupleH);
    const rgba = Buffer.alloc(coupleW * coupleH * 4);

    for (let py = 0; py < coupleH; py++) {
      for (let px = 0; px < coupleW; px++) {
        const sx = startX + px;
        const sy = startY + py;
        const [r, g, bVal] = getRGB(sx, sy);

        // White/pale arch background
        const isArchWhite = (r >= 244 && g >= 240 && bVal >= 232);
        let alpha = 0;
        if (!isArchWhite) {
          const diffFromWhite = Math.hypot(248 - r, 245 - g, 240 - bVal);
          if (diffFromWhite > 16) {
            alpha = Math.min(255, Math.round((diffFromWhite - 16) / 28 * 255));
          }
        }

        rawMask[py * coupleW + px] = alpha;
        const outIdx = (py * coupleW + px) * 4;
        rgba[outIdx] = r;
        rgba[outIdx + 1] = g;
        rgba[outIdx + 2] = bVal;
      }
    }

    const cleaned = removeSpeckles(rawMask, coupleW, coupleH, 150);
    const blurred = blurMask(cleaned, coupleW, coupleH, 1);
    for (let i = 0; i < coupleW * coupleH; i++) {
      rgba[i * 4 + 3] = blurred[i];
    }
    await saveRGBA(rgba, coupleW, coupleH, 'layer5_couple.png');
  }

  // --------------------------------------------------------------------------
  // 6. EXTRACT FOREGROUND LOTUS POND & BALUSTRADE
  // --------------------------------------------------------------------------
  console.log('Extracting Foreground Lotus Pond...');
  {
    const fgW = W;
    const fgH = 380;
    const startY = H - fgH;
    const rawMask = new Uint8Array(fgW * fgH);
    const rgba = Buffer.alloc(fgW * fgH * 4);

    for (let py = 0; py < fgH; py++) {
      for (let px = 0; px < fgW; px++) {
        const sx = px;
        const sy = startY + py;
        const [r, g, bVal] = getRGB(sx, sy);

        const dist = Math.hypot(refPaperR - r, refPaperG - g, refPaperB - bVal);
        const isFgZone = (sx < 460) || (sx > 880) || (sy > 2320);

        let alpha = 0;
        if (isFgZone && dist > 18) {
          alpha = Math.min(255, Math.round((dist - 18) / 28 * 255));
        }

        rawMask[py * fgW + px] = alpha;
        const outIdx = (py * fgW + px) * 4;
        rgba[outIdx] = r;
        rgba[outIdx + 1] = g;
        rgba[outIdx + 2] = bVal;
      }
    }

    const cleaned = removeSpeckles(rawMask, fgW, fgH, 150);
    const blurred = blurMask(cleaned, fgW, fgH, 1);
    for (let i = 0; i < fgW * fgH; i++) {
      rgba[i * 4 + 3] = blurred[i];
    }
    await saveRGBA(rgba, fgW, fgH, 'layer6_foreground_lotus.png');
  }

  async function saveRGBA(rgbaBuffer, width, height, filename) {
    const pngBuf = await sharp(rgbaBuffer, {
      raw: { width, height, channels: 4 }
    })
      .png({ compressionLevel: 8 })
      .toBuffer();

    fs.writeFileSync(path.join(outDir, filename), pngBuf);
    fs.writeFileSync(path.join(publicOutDir, filename), pngBuf);
    console.log(`Saved: ${filename} (${width}x${height}, ${(pngBuf.length / 1024).toFixed(1)} KB)`);
  }

  console.log('=== EXTRACTION FINISHED SUCCESSFULLY ===');
}

perfectCleanExtract().catch(console.error);
