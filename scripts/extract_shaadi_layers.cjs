const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const SRC_PATH =
  'C:/Users/anush/.gemini/antigravity/brain/1265f2b6-28bd-4c80-ba46-130310306333/.user_uploaded/media_1796483762124_f406139e.jpg';
const OUT_DIR = path.resolve('public/assets/shaadi');
const SCRATCH_DIR =
  'C:/Users/anush/.gemini/antigravity/brain/1265f2b6-28bd-4c80-ba46-130310306333/scratch';

function keepLargestComponent(buf, width, height) {
  const visited = new Uint8Array(width * height);
  const comps = [];
  let maxIdx = -1;
  let maxLen = 0;
  for (let i = 0; i < width * height; i++) {
    if (visited[i] || buf[i * 4 + 3] === 0) continue;
    const comp = [i];
    visited[i] = 1;
    let head = 0;
    while (head < comp.length) {
      const p = comp[head++];
      const x = p % width;
      const y = (p - x) / width;
      if (x > 0 && !visited[p - 1] && buf[(p - 1) * 4 + 3] > 0) {
        visited[p - 1] = 1;
        comp.push(p - 1);
      }
      if (x < width - 1 && !visited[p + 1] && buf[(p + 1) * 4 + 3] > 0) {
        visited[p + 1] = 1;
        comp.push(p + 1);
      }
      if (y > 0 && !visited[p - width] && buf[(p - width) * 4 + 3] > 0) {
        visited[p - width] = 1;
        comp.push(p - width);
      }
      if (y < height - 1 && !visited[p + width] && buf[(p + width) * 4 + 3] > 0) {
        visited[p + width] = 1;
        comp.push(p + width);
      }
    }
    if (comp.length > maxLen) {
      maxLen = comp.length;
      maxIdx = comps.length;
    }
    comps.push(comp);
  }
  for (let c = 0; c < comps.length; c++) {
    if (c === maxIdx) continue;
    for (const p of comps[c]) buf[p * 4 + 3] = 0;
  }
}

/**
 * Removes the translucent white 4-pointed diamond watermark at bottom-right (~cx=979, cy=641)
 * on the sage palm foliage.
 */
function removeCornerStarWatermark(buf, width, height, channels) {
  const cx = 979;
  const cy = 641;
  const rx = 21;
  const ry = 21;
  for (let y = cy - 23; y <= cy + 23; y++) {
    if (y < 0 || y >= height) continue;
    for (let x = cx - 23; x <= cx + 23; x++) {
      if (x < 0 || x >= width) continue;
      // Protect white studio gap between outer leaves at top-right (y <= 626, x >= 992)
      if (y <= 626 && x >= 992) continue;

      const dx = Math.abs(x - cx) / rx;
      const dy = Math.abs(y - cy) / ry;
      const starDist = Math.pow(dx, 0.72) + Math.pow(dy, 0.72);
      if (starDist > 1.07) continue;

      const idx = (y * width + x) * channels;
      const r = buf[idx];
      const g = buf[idx + 1];
      const b = buf[idx + 2];

      const mn = Math.min(r, g, b);
      if (mn < 112 || mn > 225) continue;

      const falloff = starDist <= 0.86 ? 1.0 : Math.max(0, (1.08 - starDist) / 0.22);
      const alpha = 0.44 * falloff;
      const denom = 1 - alpha;
      buf[idx] = Math.max(0, Math.min(255, Math.round((r - 255 * alpha) / denom)));
      buf[idx + 1] = Math.max(0, Math.min(255, Math.round((g - 255 * alpha) / denom)));
      buf[idx + 2] = Math.max(0, Math.min(255, Math.round((b - 255 * alpha) / denom)));
    }
  }
}

async function extractShaadiLayers() {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  if (!fs.existsSync(SCRATCH_DIR)) fs.mkdirSync(SCRATCH_DIR, { recursive: true });

  const { data: rawData, info } = await sharp(SRC_PATH)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info; // 1024 x 686

  const data = Buffer.from(rawData);
  removeCornerStarWatermark(data, width, height, channels);

  const px = (x, y) => {
    const i = (y * width + x) * channels;
    return [data[i], data[i + 1], data[i + 2]];
  };

  // ---------------------------------------------------------------------------
  // 1. EXTRACT OUTER STUDIO WHITE BACKGROUND VIA EDGE FLOOD-FILL (protects interior marble!)
  // ---------------------------------------------------------------------------
  const outerBg = new Uint8Array(width * height);
  const bgQueue = [];
  for (let x = 0; x < width; x++) {
    bgQueue.push(x, (height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    bgQueue.push(y * width, y * width + (width - 1));
  }

  const isStudioWhite = (r, g, b) =>
    r >= 243 && g >= 243 && b >= 240 && Math.abs(r - b) <= 12;

  let head = 0;
  while (head < bgQueue.length) {
    const p = bgQueue[head++];
    if (outerBg[p]) continue;
    const x = p % width;
    const y = (p - x) / width;
    const [r, g, b] = px(x, y);
    if (!isStudioWhite(r, g, b)) continue;
    outerBg[p] = 1;
    if (x > 0 && !outerBg[p - 1]) bgQueue.push(p - 1);
    if (x < width - 1 && !outerBg[p + 1]) bgQueue.push(p + 1);
    if (y > 0 && !outerBg[p - width]) bgQueue.push(p - width);
    if (y < height - 1 && !outerBg[p + width]) bgQueue.push(p + width);
  }

  // Clear interior white gaps between marble chhatri pillars & Mughal gold arch!
  const archInteriorSeeds = [
    [500, 320], // center Mughal arch interior!
    [130, 480], // left chhatri left bay
    [200, 480], // left chhatri center bay
    [280, 480], // left chhatri right bay
    [735, 510], // right chhatri left bay
    [795, 510], // right chhatri center bay
    [855, 510], // right chhatri right bay
    [405, 545], // gap between Vaishali & arch left wall
    [665, 520], // gap between Rishabh & arch right wall
  ];
  for (const [sx, sy] of archInteriorSeeds) {
    const start = sy * width + sx;
    if (outerBg[start]) continue;
    const [sr, sg, sb] = px(sx, sy);
    if (!isStudioWhite(sr, sg, sb)) continue;
    const q2 = [start];
    let h2 = 0;
    while (h2 < q2.length) {
      const p = q2[h2++];
      if (outerBg[p]) continue;
      const x = p % width;
      const y = (p - x) / width;
      const [r, g, b] = px(x, y);
      if (!isStudioWhite(r, g, b)) continue;
      outerBg[p] = 1;
      if (x > 0 && !outerBg[p - 1]) q2.push(p - 1);
      if (x < width - 1 && !outerBg[p + 1]) q2.push(p + 1);
      if (y > 0 && !outerBg[p - width]) q2.push(p - width);
      if (y < height - 1 && !outerBg[p + width]) q2.push(p + width);
    }
  }

  // ---------------------------------------------------------------------------
  // 2. EXTRACT TITLE CALLIGRAPHY ("Vaishu & Rish's शादी समारोह")
  // ---------------------------------------------------------------------------
  const titleCrop = { left: 342, top: 112, width: 335, height: 172 };
  const titleBuf = Buffer.alloc(titleCrop.width * titleCrop.height * 4);
  for (let ty = 0; ty < titleCrop.height; ty++) {
    for (let tx = 0; tx < titleCrop.width; tx++) {
      const sx = titleCrop.left + tx;
      const sy = titleCrop.top + ty;
      // Avoid clipping the inner gold Mughal arch edges at very top-left/top-right corners of title crop
      if (sy < 142 && (sx < 362 || sx > 654)) continue;
      const [r, g, b] = px(sx, sy);
      const dist = Math.sqrt((r - 254) * (r - 254) + (g - 254) * (g - 254) + (b - 252) * (b - 252));
      let a = 0;
      if (dist > 14) a = Math.min(255, Math.round(((dist - 14) / 42) * 255));
      let nr = r,
        ng = g,
        nb = b;
      if (a > 0 && a < 250) {
        const f = a / 255;
        nr = Math.max(0, Math.min(255, Math.round((r - 254 * (1 - f)) / f)));
        ng = Math.max(0, Math.min(255, Math.round((g - 254 * (1 - f)) / f)));
        nb = Math.max(0, Math.min(255, Math.round((b - 252 * (1 - f)) / f)));
      }
      const dIdx = (ty * titleCrop.width + tx) * 4;
      titleBuf[dIdx] = nr;
      titleBuf[dIdx + 1] = ng;
      titleBuf[dIdx + 2] = nb;
      titleBuf[dIdx + 3] = a;
    }
  }

  // ---------------------------------------------------------------------------
  // 3. EXTRACT HERO COUPLE (Vaishali + Rishabh)
  // ---------------------------------------------------------------------------
  // Couple working box: x: 300..654, y: 282..685
  const boxL = 300,
    boxR = 668,
    boxT = 282,
    boxB = 685;
  const notCouple = new Uint8Array(width * height);
  const cq = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x < boxL || x > boxR || y < boxT || y > boxB) {
        notCouple[y * width + x] = 1;
      } else if (x === boxL || x === boxR || y === boxT || y === boxB) {
        cq.push(y * width + x);
      }
    }
  }

  // Flood-fill outside couple across white interior & bottom gold arch bar segments left/right of couple!
  const isNotCouplePixel = (x, y, r, g, b) => {
    if (isStudioWhite(r, g, b)) return true;
    // Avoid Left Marble Chhatri pavilion dome, cornice & left pillar cleanly
    if (y <= 480 && x <= 378) return true;
    if (y <= 582 && x <= 348) {
      const isCrimson = r >= 135 && r - g >= 55 && r - b >= 65;
      if (!isCrimson) return true;
    }
    if (y <= 632 && x <= 332) {
      const isCrimson = r >= 135 && r - g >= 55 && r - b >= 65;
      if (!isCrimson) return true;
    }
    // Protect right edge against inner gold arch pillar outside Rishabh's sleeve (x >= 662)
    if (x >= 662) return true;
    // Bottom horizontal gold arch bar (y: 633..650): pass cleanly everywhere EXCEPT Vaishali's crimson/gold lehenga & Rishabh's cream trousers / maroon dupatta
    if (y >= 633 && y <= 650) {
      if (x < 333 || x > 620) return true; // pure horizontal gold bar outside skirt & trousers
      // Clean gap between Vaishali's red skirt/dupatta tail and Rishabh's trouser/maroon shoe (x: 565..588)
      if (x >= 565 && x <= 582) {
        const isGoldBar = r >= 170 && g >= 100 && b <= 115 && r - g >= 55 && g - b >= 45;
        if (isGoldBar) return true;
      }
    }
    return false;
  };

  let ch = 0;
  while (ch < cq.length) {
    const p = cq[ch++];
    if (notCouple[p]) continue;
    const x = p % width;
    const y = (p - x) / width;
    if (x < boxL || x > boxR || y < boxT || y > boxB) continue;
    const [r, g, b] = px(x, y);
    if (!isNotCouplePixel(x, y, r, g, b)) continue;
    notCouple[p] = 1;
    if (x > boxL && !notCouple[p - 1]) cq.push(p - 1);
    if (x < boxR && !notCouple[p + 1]) cq.push(p + 1);
    if (y > boxT && !notCouple[p - width]) cq.push(p - width);
    if (y < boxB && !notCouple[p + width]) cq.push(p + width);
  }

  // Clear trapped white pockets between their raised arms, waist, & flowing red dupatta
  const trappedCoupleSeeds = [
    [515, 365],
    [515, 420],
    [432, 465], // tiny white pocket between Vaishali's right elbow & torso
    [555, 615], // white pocket trapped under Vaishali's flowing red dupatta!
    [560, 622],
    [598, 653], // tiny white pocket between dupatta tail & Rishabh's left maroon shoe
  ];
  for (const [sx, sy] of trappedCoupleSeeds) {
    const start = sy * width + sx;
    if (notCouple[start]) continue;
    const [sr, sg, sb] = px(sx, sy);
    if (!isStudioWhite(sr, sg, sb)) continue;
    const q3 = [start];
    let h3 = 0;
    while (h3 < q3.length) {
      const p = q3[h3++];
      if (notCouple[p]) continue;
      const x = p % width;
      const y = (p - x) / width;
      const [r, g, b] = px(x, y);
      if (!isStudioWhite(r, g, b)) continue;
      notCouple[p] = 1;
      if (x > boxL) q3.push(p - 1);
      if (x < boxR) q3.push(p + 1);
      if (y > boxT) q3.push(p - width);
      if (y < boxB) q3.push(p + width);
    }
  }

  // Directly trim remaining left Chhatri pillar shaft sliver touching Vaishali's left edge (x: 325..355, y: 470..582)
  for (let y = 470; y <= 582; y++) {
    for (let x = 325; x <= 355; x++) {
      const [r, g, b] = px(x, y);
      const isCrimson = r >= 135 && r - g >= 55 && r - b >= 65;
      if (!isCrimson) notCouple[y * width + x] = 1;
    }
  }

  const coupleBuf = Buffer.alloc(width * height * 4);
  for (let y = boxT; y <= boxB; y++) {
    for (let x = boxL; x <= boxR; x++) {
      const p = y * width + x;
      if (notCouple[p]) continue;
      let [r, g, b] = px(x, y);

      let bgNbrs = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < width && ny >= 0 && ny < height && notCouple[ny * width + nx]) {
            bgNbrs++;
          }
        }
      }
      let alpha = 255;
      if (bgNbrs > 0) {
        const dist = Math.sqrt((r - 254) * (r - 254) + (g - 254) * (g - 254) + (b - 252) * (b - 252));
        if (dist < 42) alpha = Math.max(0, Math.min(255, Math.round((dist / 42) * 235)));
        else if (dist < 105 && bgNbrs >= 2) alpha = 218;
        if (alpha > 0 && alpha < 245 && dist < 130) {
          const f = (255 - alpha) / 255;
          r = Math.max(0, Math.min(255, Math.round((r - 254 * f) / (1 - f || 1))));
          g = Math.max(0, Math.min(255, Math.round((g - 254 * f) / (1 - f || 1))));
          b = Math.max(0, Math.min(255, Math.round((b - 252 * f) / (1 - f || 1))));
        }
      }

      const dIdx = p * 4;
      coupleBuf[dIdx] = r;
      coupleBuf[dIdx + 1] = g;
      coupleBuf[dIdx + 2] = b;
      coupleBuf[dIdx + 3] = alpha;
    }
  }
  keepLargestComponent(coupleBuf, width, height);

  // ---------------------------------------------------------------------------
  // 4. ROYAL PALACE ARCH + MARBLE CHHATRIS BACKDROP (Transparent Studio Sky!)
  // ---------------------------------------------------------------------------
  const backdropBuf = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      const dIdx = p * 4;

      // Erase ONLY actual calligraphy ink pixels of animated title on backdrop (preserves curving upper gold arch!)
      if (
        x >= titleCrop.left &&
        x < titleCrop.left + titleCrop.width &&
        y >= titleCrop.top &&
        y < titleCrop.top + titleCrop.height &&
        !(y < 142 && (x < 362 || x > 654))
      ) {
        const tx = x - titleCrop.left;
        const ty = y - titleCrop.top;
        const tAlpha = titleBuf[(ty * titleCrop.width + tx) * 4 + 3];
        if (tAlpha > 6) continue;
      }

      // Erase Couple from backdrop cleanly AND reconstruct bottom gold bar across y=634..648!
      if (coupleBuf[dIdx + 3] > 20) {
        if (y >= 634 && y <= 649 && x >= 270 && x <= 730) {
          const [gr, gg, gb] = px(280, y);
          backdropBuf[dIdx] = gr;
          backdropBuf[dIdx + 1] = gg;
          backdropBuf[dIdx + 2] = gb;
          backdropBuf[dIdx + 3] = 255;
        }
        continue; // above/below bar stays transparent over palace sky!
      }

      // Transparent studio sky & interior bays
      if (outerBg[p]) continue;

      let [r, g, b] = px(x, y);
      let bgNbrs = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < width && ny >= 0 && ny < height && outerBg[ny * width + nx]) {
            bgNbrs++;
          }
        }
      }
      let alpha = 255;
      if (bgNbrs > 0) {
        const dist = Math.sqrt((r - 254) * (r - 254) + (g - 254) * (g - 254) + (b - 252) * (b - 252));
        if (dist < 42) alpha = Math.max(0, Math.min(255, Math.round((dist / 42) * 235)));
        else if (dist < 105 && bgNbrs >= 2) alpha = 218;
        if (alpha > 0 && alpha < 245 && dist < 130) {
          const f = (255 - alpha) / 255;
          r = Math.max(0, Math.min(255, Math.round((r - 254 * f) / (1 - f || 1))));
          g = Math.max(0, Math.min(255, Math.round((g - 254 * f) / (1 - f || 1))));
          b = Math.max(0, Math.min(255, Math.round((b - 252 * f) / (1 - f || 1))));
        }
      }

      backdropBuf[dIdx] = r;
      backdropBuf[dIdx + 1] = g;
      backdropBuf[dIdx + 2] = b;
      backdropBuf[dIdx + 3] = alpha;
    }
  }

  const saveLayer = async (buf, w, h, name) => {
    await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
      .png()
      .toFile(path.join(OUT_DIR, `${name}.png`));
    await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
      .webp({ quality: 95 })
      .toFile(path.join(OUT_DIR, `${name}.webp`));
  };

  await saveLayer(backdropBuf, width, height, 'shaadi-backdrop');
  await saveLayer(coupleBuf, width, height, 'shaadi-couple');
  await saveLayer(titleBuf, titleCrop.width, titleCrop.height, 'shaadi-title');

  // Visual verification composites
  const tealBg = await sharp({
    create: { width, height, channels: 4, background: { r: 22, g: 76, b: 76, alpha: 1 } },
  })
    .png()
    .toBuffer();

  const creamBg = await sharp({
    create: { width, height, channels: 4, background: { r: 253, g: 249, b: 243, alpha: 1 } },
  })
    .png()
    .toBuffer();

  await sharp(tealBg)
    .composite([{ input: path.join(OUT_DIR, 'shaadi-couple.png'), left: 0, top: 0 }])
    .png()
    .toFile(path.join(SCRATCH_DIR, 'sh_couple_teal.png'));

  await sharp(creamBg)
    .composite([
      { input: path.join(OUT_DIR, 'shaadi-backdrop.png'), left: 0, top: 0 },
      { input: path.join(OUT_DIR, 'shaadi-couple.png'), left: 0, top: 0 },
      { input: path.join(OUT_DIR, 'shaadi-title.png'), left: titleCrop.left, top: titleCrop.top },
    ])
    .png()
    .toFile(path.join(SCRATCH_DIR, 'sh_verify_cream.png'));

  await sharp(path.join(OUT_DIR, 'shaadi-backdrop.png'))
    .extract({ left: width - 90, top: height - 90, width: 90, height: 90 })
    .png()
    .toFile(path.join(SCRATCH_DIR, 'sh_corner_clean.png'));

  console.log('Successfully extracted all 3 Shaadi layers.');
}

extractShaadiLayers().catch((err) => {
  console.error(err);
  process.exit(1);
});
