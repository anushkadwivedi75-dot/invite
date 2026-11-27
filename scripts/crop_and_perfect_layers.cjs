const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function extractPerfect3x4() {
  const sourcePath = 'c:/invite/source.jpg';
  const outDir = 'c:/invite/live-illustration/assets';
  const publicOutDir = 'c:/invite/public/live-illustration/assets';

  console.log('=== CROPPED 3:4 HIGH-RESOLUTION EXTRACTION (ZERO CUTOFFS, ZERO DEBRIS) ===');

  // Load and 2x upscale with Lanczos3
  const upscaled = await sharp(sourcePath)
    .resize(1350, 2400, { kernel: sharp.kernel.lanczos3 })
    .toBuffer();

  const { data: raw, info } = await sharp(upscaled).raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const origH = info.height;

  // Crop top excessive negative space:
  // Original H=2400. Start crop at cropY0 = 600.
  // New H = 1800. New W = 1350.
  // Aspect ratio is 1350 / 1800 = 3:4!
  const cropY0 = 600;
  const newH = 1800;

  function getRGB(x, y) {
    x = Math.max(0, Math.min(W - 1, x));
    y = Math.max(0, Math.min(origH - 1, y));
    const idx = (y * W + x) * 3;
    return [raw[idx], raw[idx + 1], raw[idx + 2]];
  }

  // --------------------------------------------------------------------------
  // 1. LAYER 0: SEAMLESS 3:4 PAPER BACKGROUND
  // --------------------------------------------------------------------------
  console.log('1. Building 3:4 paper background...');
  const bgData = Buffer.alloc(W * newH * 4);

  // Inpaint the 2 butterflies in the cropped sky:
  // Butterfly 3: cy = 756 in orig coords
  // Butterfly 4: cy = 940 in orig coords
  const skyButterflies = [
    { cx: 210, cy: 756, r: 52 },
    { cx: 166, cy: 940, r: 52 }
  ];

  for (let y = 0; y < newH; y++) {
    const origY = cropY0 + y;
    for (let x = 0; x < W; x++) {
      let [r, g, b] = getRGB(x, origY);

      // Inpaint butterflies in the sky
      for (const bfly of skyButterflies) {
        const dx = x - bfly.cx;
        const dy = origY - bfly.cy;
        const dist = Math.hypot(dx, dy);
        if (dist <= bfly.r + 14) {
          const [pr, pg, pb] = getRGB(bfly.cx + 380 + dx, bfly.cy + dy);
          let t = 1;
          if (dist > bfly.r - 6) {
            t = (bfly.r + 14 - dist) / 20;
            t = 0.5 - 0.5 * Math.cos(t * Math.PI);
          }
          r = Math.round(pr * t + r * (1 - t));
          g = Math.round(pg * t + g * (1 - t));
          b = Math.round(pb * t + b * (1 - t));
        }
      }

      // Inpaint lower architecture area (origY >= 1420)
      if (origY >= 1420) {
        const blendFactor = Math.min(1, Math.max(0, (origY - 1420) / 75));
        const smoothT = 0.5 - 0.5 * Math.cos(blendFactor * Math.PI);

        const pX0 = 650, pY0 = 700, pW = 600, pH = 650;
        const relY = (origY - 1420) % pH;
        const py = pY0 + relY;
        const relX = x % pW;
        const px = pX0 + relX;

        let [pr, pg, pb] = getRGB(px, py);
        if (relX > pW - 50) {
          const blendX = (relX - (pW - 50)) / 50;
          const [wrapR, wrapG, wrapB] = getRGB(pX0 + (relX - (pW - 50)), py);
          pr = Math.round(pr * (1 - blendX) + wrapR * blendX);
          pg = Math.round(pg * (1 - blendX) + wrapG * blendX);
          pb = Math.round(pb * (1 - blendX) + wrapB * blendX);
        }

        r = Math.round(pr * smoothT + r * (1 - smoothT));
        g = Math.round(pg * smoothT + g * (1 - smoothT));
        b = Math.round(pb * smoothT + b * (1 - smoothT));
      }

      const outIdx = (y * W + x) * 4;
      bgData[outIdx] = r;
      bgData[outIdx + 1] = g;
      bgData[outIdx + 2] = b;
      bgData[outIdx + 3] = 255;
    }
  }

  await saveRGBA(bgData, W, newH, 'layer0_paper_bg.png');

  // Paper color reference
  let sumR = 0, sumG = 0, sumB = 0, count = 0;
  for (let y = 100; y < 600; y += 10) {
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
  console.log(`Paper Ref RGB: ${refPaperR.toFixed(1)}, ${refPaperG.toFixed(1)}, ${refPaperB.toFixed(1)}`);

  // --------------------------------------------------------------------------
  // 2. LAYER SCENERY: 100% CONTINUOUS ARCHITECTURE & BOTANICALS (ZERO CUTOFFS)
  // Contains Mandap, scalloped arch, dome, finial, roof blossoms, left pine,
  // right pine, and foreground lotus pond completely continuous!
  // ONLY the couple opening inside the arch is transparent!
  // --------------------------------------------------------------------------
  console.log('2. Building continuous scenery layer (zero cutoffs)...');
  const sceneryMask = new Uint8Array(W * newH);
  const sceneryRgba = Buffer.alloc(W * newH * 4);

  for (let y = 0; y < newH; y++) {
    const origY = cropY0 + y;
    for (let x = 0; x < W; x++) {
      const [r, g, b] = getRGB(x, origY);

      // Above finial tip (origY < 1430), no architectural elements
      if (origY < 1430) continue;

      const dist = Math.hypot(refPaperR - r, refPaperG - g, refPaperB - b);

      // The couple area inside the arch is transparent:
      // Inside the arch: x: 450..890, origY: 1960..2400
      // Arch inner contour has soft pale white background: r >= 242, g >= 238, b >= 230
      // We mask out the couple so the animated couple layer sits inside the arch!
      const isCoupleArea = (x >= 450 && x <= 890 && origY >= 1960 && origY <= 2400);

      let alpha = 0;
      if (!isCoupleArea && dist > 14) {
        alpha = Math.min(255, Math.round((dist - 14) / 25 * 255));
      }

      sceneryMask[y * W + x] = alpha;
      const outIdx = (y * W + x) * 4;
      sceneryRgba[outIdx] = r;
      sceneryRgba[outIdx + 1] = g;
      sceneryRgba[outIdx + 2] = b;
    }
  }

  // Smooth blur on alpha mask (1.5px) for soft watercolor edges
  const blurredScenery = blurMask(sceneryMask, W, newH, 1);
  for (let i = 0; i < W * newH; i++) {
    sceneryRgba[i * 4 + 3] = blurredScenery[i];
  }
  await saveRGBA(sceneryRgba, W, newH, 'layer_scenery.png');

  // --------------------------------------------------------------------------
  // 3. LAYER ROOF BLOSSOMS (GENTLE BREEZE RUSTLE)
  // Pure color-based mask (Pink: r > 175, g < 170, r > g + 18)
  // ZERO coordinate cutoffs on left or right!
  // --------------------------------------------------------------------------
  console.log('3. Extracting uncut roof blossoms...');
  const blossomMask = new Uint8Array(W * newH);
  const blossomRgba = Buffer.alloc(W * newH * 4);

  for (let y = 0; y < newH; y++) {
    const origY = cropY0 + y;
    for (let x = 0; x < W; x++) {
      const [r, g, b] = getRGB(x, origY);
      // Blossom zone is on the roof: origY: 1550..1880
      const isBlossomZone = (origY >= 1550 && origY <= 1880);
      const isPinkHue = (r > 175 && g < 170 && r > g + 16);
      const dist = Math.hypot(refPaperR - r, refPaperG - g, refPaperB - b);

      let alpha = 0;
      if (isBlossomZone && isPinkHue && dist > 14) {
        alpha = Math.min(255, Math.round((dist - 14) / 26 * 255));
      }

      blossomMask[y * W + x] = alpha;
      const outIdx = (y * W + x) * 4;
      blossomRgba[outIdx] = r;
      blossomRgba[outIdx + 1] = g;
      blossomRgba[outIdx + 2] = b;
    }
  }

  const blurredBlossom = blurMask(blossomMask, W, newH, 1);
  for (let i = 0; i < W * newH; i++) {
    blossomRgba[i * 4 + 3] = blurredBlossom[i];
  }
  await saveRGBA(blossomRgba, W, newH, 'layer_roof_blossoms.png');

  // --------------------------------------------------------------------------
  // 4. LAYER COUPLE (CLEAN SILHOUETTE INSIDE THE ARCH)
  // --------------------------------------------------------------------------
  console.log('4. Extracting Dancing Couple...');
  const coupleW = 460;
  const coupleH = 450;
  const cStartX = 440;
  const cStartY = 1950 - cropY0; // 1350 in cropped coords
  const coupleMask = new Uint8Array(coupleW * coupleH);
  const coupleRgba = Buffer.alloc(coupleW * coupleH * 4);

  for (let py = 0; py < coupleH; py++) {
    for (let px = 0; px < coupleW; px++) {
      const sx = cStartX + px;
      const sy = cropY0 + cStartY + py;
      const [r, g, b] = getRGB(sx, sy);

      const isArchWhite = (r >= 244 && g >= 240 && b >= 232);
      let alpha = 0;
      if (!isArchWhite) {
        const diffFromWhite = Math.hypot(248 - r, 245 - g, 240 - b);
        if (diffFromWhite > 15) {
          alpha = Math.min(255, Math.round((diffFromWhite - 15) / 28 * 255));
        }
      }

      coupleMask[py * coupleW + px] = alpha;
      const outIdx = (py * coupleW + px) * 4;
      coupleRgba[outIdx] = r;
      coupleRgba[outIdx + 1] = g;
      coupleRgba[outIdx + 2] = b;
    }
  }

  // Remove speckles and blur
  const cleanedCouple = removeSpeckles(coupleMask, coupleW, coupleH, 120);
  const blurredCouple = blurMask(cleanedCouple, coupleW, coupleH, 1);
  for (let i = 0; i < coupleW * coupleH; i++) {
    coupleRgba[i * 4 + 3] = blurredCouple[i];
  }
  await saveRGBA(coupleRgba, coupleW, coupleH, 'layer_couple.png');

  // --------------------------------------------------------------------------
  // 5. BUTTERFLIES IN THE CROPPED SKY (CLEAN CUTOUTS)
  // Butterfly 3: cx = 210, cy = 756 (in cropped coords: y = 156)
  // Butterfly 4: cx = 166, cy = 940 (in cropped coords: y = 340)
  // Butterfly 1 & 2: top butterflies
  // --------------------------------------------------------------------------
  console.log('5. Extracting butterflies...');
  const bConfigs = [
    { id: 1, cx: 404, origCy: 108, r: 42, name: 'butterfly_1.png' },
    { id: 2, cx: 88, origCy: 312, r: 62, name: 'butterfly_2.png' },
    { id: 3, cx: 210, origCy: 756, r: 62, name: 'butterfly_3.png' },
    { id: 4, cx: 166, origCy: 940, r: 62, name: 'butterfly_4.png' }
  ];

  for (const b of bConfigs) {
    const size = b.r * 2;
    const rawMask = new Uint8Array(size * size);
    const spriteRgba = Buffer.alloc(size * size * 4);

    for (let py = 0; py < size; py++) {
      for (let px = 0; px < size; px++) {
        const sx = b.cx - b.r + px;
        const sy = b.origCy - b.r + py;
        const [r, g, bVal] = getRGB(sx, sy);

        const dist = Math.hypot(refPaperR - r, refPaperG - g, refPaperB - bVal);
        const isPinkHue = (r > g + 14) && (r > bVal - 8);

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

  // Helper functions
  function removeSpeckles(mask, width, height, minPixels) {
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

  function blurMask(mask, width, height, radius) {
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

  console.log('=== EXTRACTION SUCCESSFUL ===');
}

extractPerfect3x4().catch(console.error);
