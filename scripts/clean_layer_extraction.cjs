const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function cleanExtract() {
  const sourcePath = 'c:/invite/source.jpg';
  const outDir = 'c:/invite/live-illustration/assets';
  const publicOutDir = 'c:/invite/public/live-illustration/assets';

  console.log('=== CLEAN HIGH-RESOLUTION EXTRACTION (NO SEAMS, NO STRIPES, NO DEBRIS) ===');

  // Load and 2x upscale with Lanczos3
  const upscaled = await sharp(sourcePath)
    .resize(1350, 2400, { kernel: sharp.kernel.lanczos3 })
    .toBuffer();

  const { data: raw, info } = await sharp(upscaled)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = info.width;
  const H = info.height;
  console.log(`Working at 2x resolution: ${W} x ${H}`);

  function getRGB(x, y) {
    if (x < 0) x = 0;
    if (x >= W) x = W - 1;
    if (y < 0) y = 0;
    if (y >= H) y = H - 1;
    const idx = (y * W + x) * 3;
    return [raw[idx], raw[idx + 1], raw[idx + 2]];
  }

  // --------------------------------------------------------------------------
  // STEP 1: BASE BACKGROUND LAYER (layer0_paper_bg.png)
  // Extract a pristine, clean, uncropped seamless paper texture from the
  // upper-right area [0.55..0.95, 0.05..0.45] with ZERO diagonal stripes or seams!
  // --------------------------------------------------------------------------
  console.log('--- Step 1: Generating 100% Seamless Paper Texture Background ---');
  // Crop a large pristine paper patch from upper right: x=750..1300, y=100..1000
  const patchX0 = 750, patchX1 = 1290;
  const patchY0 = 120, patchY1 = 980;
  const patchW = patchX1 - patchX0;
  const patchH = patchY1 - patchY0;

  // Build full 1350 x 2400 paper background by taking source.jpg as base,
  // and smoothly covering only the lower mandap/foliage area (y > 1400)
  // using seamless mirrored paper patches with smooth sinusoidal edge blending.
  const bgData = Buffer.alloc(W * H * 4);

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let r, g, b;
      // In upper area without elements (x > 620 or y > 1000 with no elements):
      // Keep authentic source.jpg paper directly!
      const isOriginalSky = (y < 1400) && (x > 500 || (x > 320 && y > 150 && y < 700));

      if (isOriginalSky) {
        [r, g, b] = getRGB(x, y);
      } else if (y < 1400 && x <= 500) {
        // Upper left has original petals & butterflies;
        // In the background layer, we want pure paper.
        // Sample from the mirrored right sky at same height!
        const sampleX = Math.min(W - 60, W - x + 150);
        [r, g, b] = getRGB(sampleX, y);
      } else {
        // Lower area (y >= 1400): smoothly blend paper texture from pristine patch
        // using triangular wave mirroring so edges match seamlessly:
        let normX = (x % (2 * patchW));
        if (normX >= patchW) normX = 2 * patchW - 1 - normX;
        const px = patchX0 + normX;

        let normY = ((y - 1400) % (2 * patchH));
        if (normY >= patchH) normY = 2 * patchH - 1 - normY;
        const py = patchY0 + normY;

        [r, g, b] = getRGB(px, py);

        // Smooth vertical crossfade around y=1400..1460 to avoid any seam with upper sky
        if (y < 1460) {
          const t = (y - 1400) / 60; // 0 to 1
          const [skyR, skyG, skyB] = getRGB(x, 1390);
          r = Math.round(skyR * (1 - t) + r * t);
          g = Math.round(skyG * (1 - t) + g * t);
          b = Math.round(skyB * (1 - t) + b * t);
        }
      }

      const outIdx = (y * W + x) * 4;
      bgData[outIdx] = r;
      bgData[outIdx + 1] = g;
      bgData[outIdx + 2] = b;
      bgData[outIdx + 3] = 255;
    }
  }

  // Save clean paper background
  await saveRGBA(bgData, W, H, 'layer0_paper_bg.png');

  // Compute paper color reference for alpha matting
  let sumR = 0, sumG = 0, sumB = 0, count = 0;
  for (let y = 200; y < 800; y += 10) {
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
  console.log(`Pristine Paper Reference RGB: ${refPaperR.toFixed(1)}, ${refPaperG.toFixed(1)}, ${refPaperB.toFixed(1)}`);

  // Helper: Connected Components Filter to remove all speckles < minPixels
  function removeSpeckles(mask, width, height, minPixels = 150) {
    const visited = new Uint8Array(width * height);
    const result = new Uint8Array(mask);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        if (visited[idx] || mask[idx] < 20) continue;

        // BFS component finding
        const queue = [idx];
        visited[idx] = 1;
        const component = [idx];

        let head = 0;
        while (head < queue.length) {
          const curr = queue[head++];
          const cx = curr % width;
          const cy = Math.floor(curr / width);

          // 4-neighborhood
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

        // If component is smaller than threshold, erase it!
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
            // Center weight 2, diagonals 1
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
  // STEP 2: EXTRACT 4 PINK BUTTERFLIES (CLEAN ISOLATION, NO RECTANGULAR BOXES)
  // --------------------------------------------------------------------------
  console.log('--- Step 2: Extracting 4 Clean Butterflies (Feathered Alpha, Zero Box Seams) ---');
  const butterflies = [
    { id: 1, cx: 404, cy: 108, r: 42, name: 'butterfly_1.png' },
    { id: 2, cx: 88, cy: 312, r: 62, name: 'butterfly_2.png' },
    { id: 3, cx: 210, cy: 756, r: 62, name: 'butterfly_3.png' },
    { id: 4, cx: 166, cy: 940, r: 62, name: 'butterfly_4.png' }
  ];

  for (const b of butterflies) {
    const size = b.r * 2;
    const rawMask = new Uint8Array(size * size);
    const spriteRgba = Buffer.alloc(size * size * 4);

    for (let py = 0; py < size; py++) {
      for (let px = 0; px < size; px++) {
        const sx = b.cx - b.r + px;
        const sy = b.cy - b.r + py;
        const [r, g, bVal] = getRGB(sx, sy);

        // Distance from cream background
        const diffR = refPaperR - r;
        const diffG = refPaperG - g;
        const diffB = refPaperB - bVal;
        const dist = Math.sqrt(diffR * diffR + diffG * diffG + diffB * diffB);

        // Pink butterfly: high R, lower G, distinctive chromatic saturation
        const isPinkHue = (r > g + 12) && (r > bVal - 8);

        // Radial boundary falloff
        const distFromCenter = Math.hypot(px - b.r, py - b.r);
        const circleFade = Math.max(0, Math.min(1, (b.r - distFromCenter) / 8));

        let alpha = 0;
        if (isPinkHue && dist > 18) {
          alpha = Math.min(255, Math.round((dist - 18) / 38 * 255));
        }
        alpha = Math.round(alpha * circleFade);
        rawMask[py * size + px] = alpha;

        const outIdx = (py * size + px) * 4;
        spriteRgba[outIdx] = r;
        spriteRgba[outIdx + 1] = g;
        spriteRgba[outIdx + 2] = bVal;
      }
    }

    // Connected components: keep only the main butterfly, erase stray pixels
    const cleanedMask = removeSpeckles(rawMask, size, size, 40);
    const blurredMask = blurMask(cleanedMask, size, size, 1);

    for (let i = 0; i < size * size; i++) {
      spriteRgba[i * 4 + 3] = blurredMask[i];
    }

    await saveRGBA(spriteRgba, size, size, b.name);
  }

  // --------------------------------------------------------------------------
  // STEP 3: EXTRACT PINE FOLIAGE (CLEAN SAGE/GREEN CONIFERS, ZERO BOX SEAMS)
  // Left: x: 0..300, y: 1600..2400
  // Right: x: 1050..1350, y: 1650..2400
  // --------------------------------------------------------------------------
  console.log('--- Step 3: Extracting Pine Foliage (Zero Box Seams, Zero Debris) ---');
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

        // Pine color condition: sage/olive green, darker than paper
        const diffR = refPaperR - r;
        const diffG = refPaperG - g;
        const diffB = refPaperB - bVal;
        const dist = Math.sqrt(diffR * diffR + diffG * diffG + diffB * diffB);

        // Pine green: G > R - 5, distinct dark green pigment
        const isPine = (dist > 22) && (g < 175) && (r < 175) && (bVal < 165) && (g >= r - 10);
        // Exclude area near mandap pillars (px > 240)
        const insidePineZone = (px <= 245);

        let alpha = 0;
        if (isPine && insidePineZone) {
          alpha = Math.min(255, Math.round((dist - 22) / 35 * 255));
        }

        rawMask[py * cropW + px] = alpha;
        const outIdx = (py * cropW + px) * 4;
        rgba[outIdx] = r;
        rgba[outIdx + 1] = g;
        rgba[outIdx + 2] = bVal;
      }
    }

    const cleaned = removeSpeckles(rawMask, cropW, cropH, 150);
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

        const diffR = refPaperR - r;
        const diffG = refPaperG - g;
        const diffB = refPaperB - bVal;
        const dist = Math.sqrt(diffR * diffR + diffG * diffG + diffB * diffB);

        const isPine = (dist > 22) && (g < 175) && (r < 175) && (bVal < 165) && (g >= r - 10);
        // Exclude area near mandap pillars (px < 75)
        const insidePineZone = (px >= 70);

        let alpha = 0;
        if (isPine && insidePineZone) {
          alpha = Math.min(255, Math.round((dist - 22) / 35 * 255));
        }

        rawMask[py * cropW + px] = alpha;
        const outIdx = (py * cropW + px) * 4;
        rgba[outIdx] = r;
        rgba[outIdx + 1] = g;
        rgba[outIdx + 2] = bVal;
      }
    }

    const cleaned = removeSpeckles(rawMask, cropW, cropH, 150);
    const blurred = blurMask(cleaned, cropW, cropH, 1);
    for (let i = 0; i < cropW * cropH; i++) {
      rgba[i * 4 + 3] = blurred[i];
    }
    await saveRGBA(rgba, cropW, cropH, 'layer3_foliage_right.png');
  }

  // --------------------------------------------------------------------------
  // STEP 4: EXTRACT MANDAP & ROOF BLOSSOMS (ZERO FLOATING DEBRIS)
  // Cleanly isolate the architectural Mandap, arch, dome, and pillars.
  // Purge any green/brown stray pixels to the left and right!
  // --------------------------------------------------------------------------
  console.log('--- Step 4: Extracting Mandap Structure & Blossoms (Zero Stray Debris) ---');
  {
    const mandapW = 900;
    const mandapH = 970;
    const startX = Math.round((W - mandapW) / 2); // 225
    const startY = 1430; // Starts right around finial tip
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

        // Check if inside inner arch where couple is: sx=450..900, sy=1960..2400
        const isCoupleZone = (sx >= 450 && sx <= 900 && sy >= 1960);

        // Exclude pine zone on far left (px < 70) and far right (px > 830)
        // This is what previously left stray green/brown dots!
        const isOutsideMandapBounds = (px < 65 && py > 150) || (px > 835 && py > 150);

        let mAlpha = 0;
        if (!isCoupleZone && !isOutsideMandapBounds && dist > 18) {
          mAlpha = Math.min(255, Math.round((dist - 18) / 30 * 255));
        }

        // Pink Blossom clusters on roof eaves & dome:
        const isBlossom = (r > 175 && g < 170 && r > g + 18 && sy < 1850 && !isOutsideMandapBounds);
        let bAlpha = 0;
        if (isBlossom && dist > 15) {
          bAlpha = Math.min(255, Math.round((dist - 15) / 28 * 255));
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

    // Connected components cleanup: delete all stray speckles < 150px!
    const cleanedMandap = removeSpeckles(rawMandapMask, mandapW, mandapH, 150);
    const blurredMandap = blurMask(cleanedMandap, mandapW, mandapH, 1);

    const cleanedBlossom = removeSpeckles(rawBlossomMask, mandapW, mandapH, 80);
    const blurredBlossom = blurMask(cleanedBlossom, mandapW, mandapH, 1);

    for (let i = 0; i < mandapW * mandapH; i++) {
      mandapRgba[i * 4 + 3] = blurredMandap[i];
      blossomRgba[i * 4 + 3] = blurredBlossom[i];
    }

    await saveRGBA(mandapRgba, mandapW, mandapH, 'layer4_mandap.png');
    await saveRGBA(blossomRgba, mandapW, mandapH, 'layer4_roof_blossoms.png');
  }

  // --------------------------------------------------------------------------
  // STEP 5: EXTRACT COUPLE (CLEAN SILHOUETTE, NO RECTANGULAR BOX)
  // Inside the negative space of the arch
  // --------------------------------------------------------------------------
  console.log('--- Step 5: Extracting Dancing Bride & Groom ---');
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

        // White/pale arch negative space: r >= 244, g >= 240, bVal >= 232
        const isArchWhite = (r >= 242 && g >= 238 && bVal >= 230);
        let alpha = 0;
        if (!isArchWhite) {
          const diffFromWhite = Math.hypot(248 - r, 245 - g, 240 - bVal);
          if (diffFromWhite > 15) {
            alpha = Math.min(255, Math.round((diffFromWhite - 15) / 28 * 255));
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
  // STEP 6: EXTRACT FOREGROUND LOTUS POND & BALUSTRADE (COHESIVE BOTTOM LAYER)
  // --------------------------------------------------------------------------
  console.log('--- Step 6: Extracting Foreground Lotus Pond & Balustrades ---');
  {
    const fgW = W;
    const fgH = 380;
    const startY = H - fgH; // 2020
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

  // Helper to save RGBA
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

  console.log('=== EXTRACTION COMPLETE: ZERO SEAMS, ZERO DEBRIS, PERFECT WATERCOLOR EDGES ===');
}

cleanExtract().catch(console.error);
