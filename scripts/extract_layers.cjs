const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function extractLayers() {
  const sourcePath = 'c:/invite/source.jpg';
  const outDir = 'c:/invite/live-illustration/assets';
  const publicOutDir = 'c:/invite/public/live-illustration/assets';

  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  if (!fs.existsSync(publicOutDir)) fs.mkdirSync(publicOutDir, { recursive: true });

  console.log('--- Step 1: 2x Upscaling with Lanczos3 ---');
  // Load original image and upscale 2x to 1350 x 2400
  const upscaledBuffer = await sharp(sourcePath)
    .resize(1350, 2400, { kernel: sharp.kernel.lanczos3 })
    .toBuffer();

  const { data: raw, info } = await sharp(upscaledBuffer)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = info.width;
  const H = info.height;
  console.log(`Working at 2x resolution: ${W} x ${H}`);

  // Helper function to get RGB at (x, y)
  function getRGB(x, y) {
    if (x < 0) x = 0;
    if (x >= W) x = W - 1;
    if (y < 0) y = 0;
    if (y >= H) y = H - 1;
    const idx = (y * W + x) * 3;
    return [raw[idx], raw[idx + 1], raw[idx + 2]];
  }

  // Sample average paper color across clean upper-right sky: x=750..1250, y=200..1000
  let pR = 0, pG = 0, pB = 0, pCount = 0;
  for (let y = 300; y < 1000; y += 10) {
    for (let x = 800; x < 1250; x += 10) {
      const [r, g, b] = getRGB(x, y);
      pR += r; pG += g; pB += b; pCount++;
    }
  }
  const paperR = Math.round(pR / pCount);
  const paperG = Math.round(pG / pCount);
  const paperB = Math.round(pB / pCount);
  console.log(`Average Paper RGB: ${paperR}, ${paperG}, ${paperB}`);

  // Helper: Save RGBA buffer to both target directories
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

  // --------------------------------------------------------------------------
  // LAYER 0: Textured Cream Paper Background (1350 x 2400)
  // Reconstruct pristine full-bleed paper background by cloning the clean sky
  // texture into the lower areas where Mandap and foliage reside
  // --------------------------------------------------------------------------
  console.log('--- Step 2: Extracting Layer 0 (Textured Cream Paper Background) ---');
  const bgRgba = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let srcX = x;
      let srcY = y;
      // If below y=1350 (where mandap/trees are) or in petal zone, sample paper texture from clean upper-right
      if (y >= 1350 || (x < 650 && y < 1000)) {
        // Sample with slight mirror/variation from clean sky (x: 750..1280, y: 250..1200)
        srcX = 750 + ((x * 37 + y * 13) % 520);
        srcY = 250 + ((y * 41 + x * 17) % 950);
      }
      const [r, g, b] = getRGB(srcX, srcY);
      const outIdx = (y * W + x) * 4;
      bgRgba[outIdx] = r;
      bgRgba[outIdx + 1] = g;
      bgRgba[outIdx + 2] = b;
      bgRgba[outIdx + 3] = 255;
    }
  }
  // Soft subtle paper vignette on outer 4% borders
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const edgeDistX = Math.min(x, W - 1 - x) / (W * 0.08);
      const edgeDistY = Math.min(y, H - 1 - y) / (H * 0.08);
      const vig = Math.min(1, Math.min(edgeDistX, edgeDistY));
      if (vig < 1) {
        const outIdx = (y * W + x) * 4;
        const factor = 0.94 + 0.06 * Math.sin(vig * Math.PI / 2);
        bgRgba[outIdx] = Math.round(bgRgba[outIdx] * factor);
        bgRgba[outIdx + 1] = Math.round(bgRgba[outIdx + 1] * factor);
        bgRgba[outIdx + 2] = Math.round(bgRgba[outIdx + 2] * factor);
      }
    }
  }
  await saveRGBA(bgRgba, W, H, 'layer0_paper_bg.png');

  // --------------------------------------------------------------------------
  // LAYER 2: Extract 4 Pink Butterflies
  // 1: top-center-left [404, 108] in 2x coords
  // 2: upper-left [88, 312]
  // 3: mid-upper-left [210, 756]
  // 4: lower-mid-left [166, 940]
  // --------------------------------------------------------------------------
  console.log('--- Step 3: Extracting Layer 2 (Butterflies) ---');
  const butterflyConfigs = [
    { id: 1, cx: 404, cy: 108, r: 40, name: 'butterfly_1.png' },
    { id: 2, cx: 88, cy: 312, r: 60, name: 'butterfly_2.png' },
    { id: 3, cx: 210, cy: 756, r: 60, name: 'butterfly_3.png' },
    { id: 4, cx: 166, cy: 940, r: 60, name: 'butterfly_4.png' }
  ];

  for (const b of butterflyConfigs) {
    const size = b.r * 2;
    const bRgba = Buffer.alloc(size * size * 4);
    for (let py = 0; py < size; py++) {
      for (let px = 0; px < size; px++) {
        const sx = b.cx - b.r + px;
        const sy = b.cy - b.r + py;
        const [r, g, bVal] = getRGB(sx, sy);
        // Distance from cream paper
        const diffR = paperR - r;
        const diffG = paperG - g;
        const diffB = paperB - bVal;
        const colorDist = Math.sqrt(diffR * diffR + diffG * diffG + diffB * diffB);
        // Is it pink? (r higher than g and b)
        const isPink = (r > g + 15) && (r > bVal - 5);
        let alpha = 0;
        if (isPink && colorDist > 16) {
          alpha = Math.min(255, Math.round((colorDist - 16) / 45 * 255));
        }
        // Soft circular fade near crop boundary
        const distFromCenter = Math.hypot(px - b.r, py - b.r);
        const edgeFade = Math.max(0, Math.min(1, (b.r - distFromCenter) / 8));
        alpha = Math.round(alpha * edgeFade);

        const outIdx = (py * size + px) * 4;
        bRgba[outIdx] = r;
        bRgba[outIdx + 1] = g;
        bRgba[outIdx + 2] = bVal;
        bRgba[outIdx + 3] = alpha;
      }
    }
    await saveRGBA(bRgba, size, size, b.name);
  }

  // --------------------------------------------------------------------------
  // LAYER 1: White Petals & Leaves Particle Sprites
  // Sample 4 authentic watercolor white petals
  // --------------------------------------------------------------------------
  console.log('--- Step 4: Extracting Layer 1 (White Petal Sprites) ---');
  const petalCenters = [
    { cx: 330, cy: 300, r: 35, name: 'petal_1.png' },
    { cx: 200, cy: 450, r: 30, name: 'petal_2.png' },
    { cx: 140, cy: 600, r: 32, name: 'petal_3.png' },
    { cx: 280, cy: 700, r: 35, name: 'petal_4.png' }
  ];

  for (const p of petalCenters) {
    const size = p.r * 2;
    const pRgba = Buffer.alloc(size * size * 4);
    for (let py = 0; py < size; py++) {
      for (let px = 0; px < size; px++) {
        const sx = p.cx - p.r + px;
        const sy = p.cy - p.r + py;
        const [r, g, bVal] = getRGB(sx, sy);
        // White petals are brighter than cream paper
        const bright = (r + g + bVal) / 3;
        const paperBright = (paperR + paperG + paperB) / 3;
        const diffBright = bright - paperBright;
        let alpha = 0;
        if (diffBright > 5) {
          alpha = Math.min(255, Math.round((diffBright - 5) / 18 * 255));
        }
        const distFromCenter = Math.hypot(px - p.r, py - p.r);
        const edgeFade = Math.max(0, Math.min(1, (p.r - distFromCenter) / 6));
        alpha = Math.round(alpha * edgeFade);

        const outIdx = (py * size + px) * 4;
        pRgba[outIdx] = r;
        pRgba[outIdx + 1] = g;
        pRgba[outIdx + 2] = bVal;
        pRgba[outIdx + 3] = alpha;
      }
    }
    await saveRGBA(pRgba, size, size, p.name);
  }

  // --------------------------------------------------------------------------
  // LAYER 3: Left & Right Pine Foliage
  // Left: x=0..260, y=1600..2400
  // Right: x=1100..1350, y=1650..2400
  // --------------------------------------------------------------------------
  console.log('--- Step 5: Extracting Layer 3 (Pine Foliage) ---');
  // Left Pine Foliage
  {
    const cropW = 320;
    const cropH = 800;
    const startY = 1600;
    const fRgba = Buffer.alloc(cropW * cropH * 4);
    for (let py = 0; py < cropH; py++) {
      for (let px = 0; px < cropW; px++) {
        const sx = px;
        const sy = startY + py;
        const [r, g, bVal] = getRGB(sx, sy);
        // Pine needles are green/sage (g > b and darker than paper)
        const isPine = (g < 175 && r < 170 && bVal < 160) || (g > r - 5 && g < 190 && (paperR - r) > 30);
        let alpha = 0;
        if (isPine) {
          const dist = Math.hypot(paperR - r, paperG - g, paperB - bVal);
          alpha = Math.min(255, Math.round(Math.max(0, dist - 15) / 35 * 255));
        }
        const outIdx = (py * cropW + px) * 4;
        fRgba[outIdx] = r;
        fRgba[outIdx + 1] = g;
        fRgba[outIdx + 2] = bVal;
        fRgba[outIdx + 3] = alpha;
      }
    }
    await saveRGBA(fRgba, cropW, cropH, 'layer3_foliage_left.png');
  }

  // Right Pine Foliage
  {
    const cropW = 320;
    const cropH = 800;
    const startX = W - cropW;
    const startY = 1600;
    const fRgba = Buffer.alloc(cropW * cropH * 4);
    for (let py = 0; py < cropH; py++) {
      for (let px = 0; px < cropW; px++) {
        const sx = startX + px;
        const sy = startY + py;
        const [r, g, bVal] = getRGB(sx, sy);
        const isPine = (g < 175 && r < 170 && bVal < 160) || (g > r - 5 && g < 190 && (paperR - r) > 30);
        let alpha = 0;
        if (isPine) {
          const dist = Math.hypot(paperR - r, paperG - g, paperB - bVal);
          alpha = Math.min(255, Math.round(Math.max(0, dist - 15) / 35 * 255));
        }
        const outIdx = (py * cropW + px) * 4;
        fRgba[outIdx] = r;
        fRgba[outIdx + 1] = g;
        fRgba[outIdx + 2] = bVal;
        fRgba[outIdx + 3] = alpha;
      }
    }
    await saveRGBA(fRgba, cropW, cropH, 'layer3_foliage_right.png');
  }

  // --------------------------------------------------------------------------
  // LAYER 4: Ornate Rajasthani Marble Mandap / Pavilion
  // Spans x=240..1110, y=1430..2400 (centered at x=675)
  // --------------------------------------------------------------------------
  console.log('--- Step 6: Extracting Layer 4 (Mandap Pavilion & Roof Blossoms) ---');
  {
    const mandapW = 900;
    const mandapH = 970;
    const startX = Math.round((W - mandapW) / 2); // 225
    const startY = 1430; // Starts right around finial tip
    const mRgba = Buffer.alloc(mandapW * mandapH * 4);
    const blossomRgba = Buffer.alloc(mandapW * mandapH * 4);

    for (let py = 0; py < mandapH; py++) {
      for (let px = 0; px < mandapW; px++) {
        const sx = startX + px;
        const sy = startY + py;
        const [r, g, bVal] = getRGB(sx, sy);

        // Check if inside inner arch where couple is: sx=450..900, sy=1960..2400
        // We mask out the couple from the Mandap layer so the couple sits on Layer 5!
        const isCoupleZone = (sx >= 450 && sx <= 900 && sy >= 1960);

        // Alpha calculation for Mandap stone & blossoms against cream paper
        const dist = Math.hypot(paperR - r, paperG - g, paperB - bVal);
        let alpha = 0;
        if (dist > 14) {
          alpha = Math.min(255, Math.round((dist - 14) / 25 * 255));
        }

        // Blossoms are pinkish clusters (r > 180, g < 170, bVal < 185, r > g + 25)
        const isBlossom = (r > 180 && g < 175 && r > g + 20 && sy < 1850);

        const outIdx = (py * mandapW + px) * 4;

        if (!isCoupleZone) {
          mRgba[outIdx] = r;
          mRgba[outIdx + 1] = g;
          mRgba[outIdx + 2] = bVal;
          mRgba[outIdx + 3] = alpha;
        }

        if (isBlossom) {
          blossomRgba[outIdx] = r;
          blossomRgba[outIdx + 1] = g;
          blossomRgba[outIdx + 2] = bVal;
          blossomRgba[outIdx + 3] = alpha;
        }
      }
    }
    await saveRGBA(mRgba, mandapW, mandapH, 'layer4_mandap.png');
    await saveRGBA(blossomRgba, mandapW, mandapH, 'layer4_roof_blossoms.png');
  }

  // --------------------------------------------------------------------------
  // LAYER 5: Dancing Bride & Groom
  // Positioned inside the Mandap arch: sx=450..890, sy=1950..2400
  // --------------------------------------------------------------------------
  console.log('--- Step 7: Extracting Layer 5 (Dancing Bride & Groom) ---');
  {
    const coupleW = 460;
    const coupleH = 450;
    const startX = 440;
    const startY = 1950;
    const cRgba = Buffer.alloc(coupleW * coupleH * 4);

    for (let py = 0; py < coupleH; py++) {
      for (let px = 0; px < coupleW; px++) {
        const sx = startX + px;
        const sy = startY + py;
        const [r, g, bVal] = getRGB(sx, sy);

        // Negative space inside arch is white/pale cream: r>240, g>235, bVal>225
        const isArchWhite = (r >= 242 && g >= 238 && bVal >= 230);
        let alpha = 0;
        if (!isArchWhite) {
          // Color contrast against arch opening
          const diffFromWhite = Math.hypot(248 - r, 245 - g, 240 - bVal);
          if (diffFromWhite > 12) {
            alpha = Math.min(255, Math.round((diffFromWhite - 12) / 28 * 255));
          }
        }

        const outIdx = (py * coupleW + px) * 4;
        cRgba[outIdx] = r;
        cRgba[outIdx + 1] = g;
        cRgba[outIdx + 2] = bVal;
        cRgba[outIdx + 3] = alpha;
      }
    }
    await saveRGBA(cRgba, coupleW, coupleH, 'layer5_couple.png');
  }

  // --------------------------------------------------------------------------
  // LAYER 6: Foreground Lotus Pond, Lily Pads & Stone Balustrade
  // Spans full width: W=1350, H=380, sy=2020..2400
  // --------------------------------------------------------------------------
  console.log('--- Step 8: Extracting Layer 6 (Foreground Lotus Pond & Balustrade) ---');
  {
    const fgW = W;
    const fgH = 380;
    const startY = H - fgH; // 2020
    const fgRgba = Buffer.alloc(fgW * fgH * 4);

    for (let py = 0; py < fgH; py++) {
      for (let px = 0; px < fgW; px++) {
        const sx = px;
        const sy = startY + py;
        const [r, g, bVal] = getRGB(sx, sy);

        // Foreground elements:
        // Left pads & balustrade (sx < 460)
        // Right lotus & pads & balustrade (sx > 880)
        // Center ground edge (sy > 2340)
        const isFgZone = (sx < 460) || (sx > 880) || (sy > 2340);
        let alpha = 0;
        if (isFgZone) {
          const dist = Math.hypot(paperR - r, paperG - g, paperB - bVal);
          if (dist > 15) {
            alpha = Math.min(255, Math.round((dist - 15) / 25 * 255));
          }
        }

        const outIdx = (py * fgW + px) * 4;
        fgRgba[outIdx] = r;
        fgRgba[outIdx + 1] = g;
        fgRgba[outIdx + 2] = bVal;
        fgRgba[outIdx + 3] = alpha;
      }
    }
    await saveRGBA(fgRgba, fgW, fgH, 'layer6_foreground_lotus.png');
  }

  console.log('--- All 8 layers successfully extracted at high resolution! ---');
}

extractLayers().catch(console.error);
