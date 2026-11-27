const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function extractPerfect1x1() {
  const sourcePath = 'c:/invite/source.jpg';
  const outDir = 'c:/invite/live-illustration/assets';
  const publicOutDir = 'c:/invite/public/live-illustration/assets';

  console.log('=== CROPPED 1:1 HIGH-RESOLUTION EXTRACTION (SQUARE ASPECT RATIO) ===');

  // Load and 2x upscale with Lanczos3 to 1350 x 2400
  const upscaled = await sharp(sourcePath)
    .resize(1350, 2400, { kernel: sharp.kernel.lanczos3 })
    .toBuffer();

  const { data: raw, info } = await sharp(upscaled).raw().toBuffer({ resolveWithObject: true });
  const W = info.width; // 1350
  const origH = info.height; // 2400

  // 1:1 Aspect Ratio: Width = 1350, Height = 1350
  // Take bottom 1350 pixels: cropY0 = 2400 - 1350 = 1050
  const cropY0 = 1050;
  const newH = 1350;

  function getRGB(x, y) {
    x = Math.max(0, Math.min(W - 1, x));
    y = Math.max(0, Math.min(origH - 1, y));
    const idx = (y * W + x) * 3;
    return [raw[idx], raw[idx + 1], raw[idx + 2]];
  }

  // Helper functions
  function blurMask(mask, width, height, radius) {
    const output = new Uint8Array(width * height);
    const kernelSize = radius * 2 + 1;
    const half = radius;

    // Horizontal pass
    const temp = new Float32Array(width * height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let sum = 0, count = 0;
        for (let k = -half; k <= half; k++) {
          const nx = x + k;
          if (nx >= 0 && nx < width) {
            sum += mask[y * width + nx];
            count++;
          }
        }
        temp[y * width + x] = sum / count;
      }
    }

    // Vertical pass
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let sum = 0, count = 0;
        for (let k = -half; k <= half; k++) {
          const ny = y + k;
          if (ny >= 0 && ny < height) {
            sum += temp[ny * width + x];
            count++;
          }
        }
        output[y * width + x] = Math.round(sum / count);
      }
    }
    return output;
  }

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

          const neighbors = [
            cy > 0 ? (cy - 1) * width + cx : -1,
            cy < height - 1 ? (cy + 1) * width + cx : -1,
            cx > 0 ? cy * width + (cx - 1) : -1,
            cx < width - 1 ? cy * width + (cx + 1) : -1,
          ];

          for (const n of neighbors) {
            if (n >= 0 && !visited[n] && mask[n] >= 20) {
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

  async function saveRGBA(buffer, width, height, filename) {
    const img = sharp(buffer, { raw: { width, height, channels: 4 } });
    const p1 = path.join(outDir, filename);
    const p2 = path.join(publicOutDir, filename);
    await img.png().toFile(p1);
    await img.png().toFile(p2);
    console.log(` Saved ${filename} (${width}x${height})`);
  }

  // --------------------------------------------------------------------------
  // 1. LAYER 0: SEAMLESS 1:1 PAPER BACKGROUND
  // --------------------------------------------------------------------------
  console.log('1. Building 1:1 paper background...');
  const bgData = Buffer.alloc(W * newH * 4);

  // Upper sky clean paper sample coordinates from source
  // In source, x=800..1250, origY=300..900 is clean paper
  for (let y = 0; y < newH; y++) {
    const origY = cropY0 + y;
    for (let x = 0; x < W; x++) {
      let [r, g, b] = getRGB(x, origY);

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

  // Compute paper reference color
  let sumR = 0, sumG = 0, sumB = 0, count = 0;
  for (let y = 50; y < 350; y += 10) {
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
  // Sized at 1350 x 1350 (1:1)
  // --------------------------------------------------------------------------
  console.log('2. Building continuous 1:1 scenery layer (zero cutoffs)...');
  const sceneryMask = new Uint8Array(W * newH);
  const sceneryRgba = Buffer.alloc(W * newH * 4);

  for (let y = 0; y < newH; y++) {
    const origY = cropY0 + y;
    for (let x = 0; x < W; x++) {
      const [r, g, b] = getRGB(x, origY);

      // Above finial tip (origY < 1430), no architectural elements
      if (origY < 1430) continue;

      const dist = Math.hypot(refPaperR - r, refPaperG - g, refPaperB - b);

      // Couple area opening inside the arch is transparent:
      // Inside arch: x: 450..890, origY: 1960..2400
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

  const blurredScenery = blurMask(sceneryMask, W, newH, 1);
  for (let i = 0; i < W * newH; i++) {
    sceneryRgba[i * 4 + 3] = blurredScenery[i];
  }
  await saveRGBA(sceneryRgba, W, newH, 'layer_scenery.png');

  // --------------------------------------------------------------------------
  // 3. LAYER ROOF BLOSSOMS (GENTLE BREEZE RUSTLE)
  // Sized at 1350 x 1350 (1:1)
  // --------------------------------------------------------------------------
  console.log('3. Extracting uncut 1:1 roof blossoms...');
  const blossomMask = new Uint8Array(W * newH);
  const blossomRgba = Buffer.alloc(W * newH * 4);

  for (let y = 0; y < newH; y++) {
    const origY = cropY0 + y;
    for (let x = 0; x < W; x++) {
      const [r, g, b] = getRGB(x, origY);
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
  // 4. LAYER COUPLE (DANCING BRIDE & GROOM)
  // Sized at 460 x 450
  // In 1:1 coords: cStartY = 1950 - 1050 = 900.
  // 900 + 450 = 1350, perfectly anchored to the bottom!
  // --------------------------------------------------------------------------
  console.log('4. Extracting Dancing Couple for 1:1 arch...');
  const coupleW = 460;
  const coupleH = 450;
  const cStartX = 440;
  const cStartY = 1950 - cropY0; // 900 in 1:1 coords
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

  const cleanedCouple = removeSpeckles(coupleMask, coupleW, coupleH, 120);
  const blurredCouple = blurMask(cleanedCouple, coupleW, coupleH, 1);
  for (let i = 0; i < coupleW * coupleH; i++) {
    coupleRgba[i * 4 + 3] = blurredCouple[i];
  }
  await saveRGBA(coupleRgba, coupleW, coupleH, 'layer_couple.png');

  console.log('=== ALL 1:1 LAYERS SUCCESSFULLY CREATED ===');
}

extractPerfect1x1().catch(err => {
  console.error('Error in extractPerfect1x1:', err);
  process.exit(1);
});
