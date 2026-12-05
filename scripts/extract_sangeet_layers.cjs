const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const SRC_PATH =
  'C:/Users/anush/.gemini/antigravity/brain/1265f2b6-28bd-4c80-ba46-130310306333/.user_uploaded/media_1796481458049_8a417c7d.png';
const OUT_DIR = path.resolve('public/assets/sangeet');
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

function removeTinyComponents(buf, width, height, minSize) {
  const visited = new Uint8Array(width * height);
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
    if (comp.length < minSize) {
      for (const p of comp) buf[p * 4 + 3] = 0;
    }
  }
}

async function extractSangeetLayers() {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  if (!fs.existsSync(SCRATCH_DIR)) fs.mkdirSync(SCRATCH_DIR, { recursive: true });

  const { data, info } = await sharp(SRC_PATH).raw().toBuffer({ resolveWithObject: true });
  const width = info.width; // 790
  const srcHeight = info.height; // 651
  // Crop out the 6px grey bottom screenshot bar at y=645..650 cleanly
  const height = 644;
  const channels = info.channels;

  const px = (x, y) => {
    const i = (y * width + x) * channels;
    return [data[i], data[i + 1], data[i + 2]];
  };

  // ---------------------------------------------------------------------------
  // 1. EXTRACT HANGING FAIRY-LIGHT CURTAIN (y: 0..236)
  // ---------------------------------------------------------------------------
  const curtainHeight = 238;
  const curtainBuf = Buffer.alloc(width * curtainHeight * 4);
  for (let y = 0; y < curtainHeight; y++) {
    for (let x = 0; x < width; x++) {
      const [r, g, b] = px(x, y);
      const mx = Math.max(r, g, b);
      // Pure pitch-black sky (mx <= 6) becomes transparent; glowing champagne fairy strands keep crisp brightness
      let alpha = 0;
      if (mx > 6) {
        alpha = Math.min(255, Math.round(((mx - 6) / 36) * 255));
      }
      // Subtle top->bottom fade near bottom tips y=225..238
      if (y > 224) {
        alpha = Math.round(alpha * Math.max(0, (237 - y) / 13));
      }
      if (alpha > 0) {
        const f = alpha / 255;
        const dIdx = (y * width + x) * 4;
        curtainBuf[dIdx] = Math.min(255, Math.round(r / Math.max(0.25, f)));
        curtainBuf[dIdx + 1] = Math.min(255, Math.round(g / Math.max(0.25, f)));
        curtainBuf[dIdx + 2] = Math.min(255, Math.round(b / Math.max(0.25, f)));
        curtainBuf[dIdx + 3] = alpha;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. EXTRACT FOREGROUND PAMPAS GRASS PLUMES (bottom-left & bottom-right)
  // ---------------------------------------------------------------------------
  const pampasBuf = Buffer.alloc(width * height * 4);
  for (let y = 490; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const inLeftPampas = x >= 115 && x <= 260 && y >= 505;
      const inRightPampas = x >= 618 && x <= 748 && y >= 530;
      if (!inLeftPampas && !inRightPampas) continue;
      const [r, g, b] = px(x, y);
      const isPinkFeather = r > b + 6 && r >= 55 && !(r < 75 && g < 75 && b < 75 && Math.abs(r - g) < 12);
      const isLeafGreen = g > r + 4 && g >= 48;
      if (!isPinkFeather && !isLeafGreen) continue;
      // Avoid tiny starry dots outside main tufts
      const mx = Math.max(r, g, b);
      const alpha = Math.min(255, Math.max(0, Math.round(((mx - 38) / 40) * 255)));
      if (alpha > 15) {
        const dIdx = (y * width + x) * 4;
        pampasBuf[dIdx] = r;
        pampasBuf[dIdx + 1] = g;
        pampasBuf[dIdx + 2] = b;
        pampasBuf[dIdx + 3] = alpha;
      }
    }
  }
  removeTinyComponents(pampasBuf, width, height, 28);

  // ---------------------------------------------------------------------------
  // 3. EXTRACT COUPLE (Vaishali + Rishabh) IN CENTER DANCE POSE
  // ---------------------------------------------------------------------------
  // Working bounding box: x: 294..534, y: 264..560
  // Flood-fill outside the couple's bright/warm perimeter & cool black leather outline
  const notCouple = new Uint8Array(width * height);
  const q = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x < 294 || x > 534 || y < 264 || y > 556) {
        notCouple[y * width + x] = 1;
      } else if (x === 294 || x === 534 || y === 264 || y === 556) {
        q.push(y * width + x);
      }
    }
  }

  // Curve separating Vaishali's bottom gown hem from chevron floor:
  // Hem touches lowest point ~544 at x=395, rising gently toward ~495 at x=300 and ~508 at x=475
  const approxGownBottomY = (x) => {
    const dx = (x - 392) / 92;
    return Math.round(544 - dx * dx * 48);
  };

  const isCoupleOutsideBg = (x, y, r, g, b) => {
    const mx = Math.max(r, g, b);
    // Pure pitch black night sky everywhere around upper couple (rim light on Rishabh keeps mx >= 12)
    if (mx <= 5) return true;

    // Stray faint white vertical artifact line left of skirt around x=316..323, y=420..465
    if (x >= 312 && x <= 324 && y >= 415 && y <= 465 && mx <= 65) return true;

    // Clear trailing icy-white foliage tuft behind Vaishali's right skirt edge (x=456..490, y=452..505)
    if (x >= 456 && x <= 490 && y >= 452 && y <= 505) {
      const isCoolFoliage = b >= r - 6 && g >= r - 6 && mx >= 35 && !(x >= 472 && y <= 495 && mx < 55);
      if (isCoolFoliage) return true;
    }

    // Remove fern leaf / chevron background right of Rishabh's back trousers & shoe (x >= 514, y >= 475)
    if (y >= 475 && x >= 514) return true;

    // Bottom chevron dance aisle separation (y >= 492):
    if (y >= 492) {
      // Left skirt edge and scalloped gown hem
      if (x < 469) {
        const hemY = approxGownBottomY(x);
        if (y > hemY + 4) return true; // strictly outside gown curve (drops pink pampas tips below hem)
        if (y < hemY - 3) return mx <= 10;
        const isRoseGown = r - b >= 17 && r >= 78;
        if (!isRoseGown) return true;
        return false;
      }
      // Rishabh's trousers (y: 492..521) & chevron tiles right of/between legs
      if (y < 522) {
        const inLegBand = x >= 473 && x <= 513;
        if (!inLegBand) return true;
        // Outside crisp cool-neutral trousers/outline: olive chevron stripe
        const isWarmChevron = r - b >= 6 && mx >= 32;
        if (isWarmChevron && (x < 476 || x > 511 || (x >= 489 && x <= 497 && y >= 505))) return true;
        return false;
      }
      // Rishabh's dark black leather shoes (x: 470..515, y: 522..550)
      const isLeatherShoe = b >= r - 2 && mx >= 18 && mx <= 72 && x >= 470 && x <= 514 && y <= 548;
      if (isLeatherShoe) return false;
      return true;
    }
    return false;
  };

  let head = 0;
  while (head < q.length) {
    const p = q[head++];
    if (notCouple[p]) continue;
    const x = p % width;
    const y = (p - x) / width;
    if (x < 294 || x > 534 || y < 264 || y > 556) continue;
    const [r, g, b] = px(x, y);
    if (!isCoupleOutsideBg(x, y, r, g, b)) continue;
    notCouple[p] = 1;
    if (x > 294 && !notCouple[p - 1]) q.push(p - 1);
    if (x < 534 && !notCouple[p + 1]) q.push(p + 1);
    if (y > 264 && !notCouple[p - width]) q.push(p - width);
    if (y < 556 && !notCouple[p + width]) q.push(p + width);
  }

  // Clear trapped black/foliage pockets under raised arms and between skirt & hip
  const trappedArmSeeds = [
    [455, 345],
    [445, 355],
    [440, 325],
    [465, 420],
    [465, 475],
    [470, 488],
  ];
  for (const [sx, sy] of trappedArmSeeds) {
    const start = sy * width + sx;
    if (notCouple[start]) continue;
    const isHipPocket = sx >= 456 && sy >= 452;
    const [sr, sg, sb] = px(sx, sy);
    if (!isHipPocket && Math.max(sr, sg, sb) > 5) continue;
    const q2 = [start];
    let h2 = 0;
    while (h2 < q2.length) {
      const p = q2[h2++];
      if (notCouple[p]) continue;
      const x = p % width;
      const y = (p - x) / width;
      const [r, g, b] = px(x, y);
      const mx = Math.max(r, g, b);
      if (isHipPocket) {
        if (x < 454 || x > 480 || y < 452 || y > 505) continue;
        // Stop on Vaishali's rose-gold skirt (r - b >= 14 && r >= 80) or Rishabh's dark black trouser (mx <= 38)
        if ((r - b >= 14 && r >= 80) || (x >= 471 && mx <= 40)) continue;
      } else if (mx > 5) {
        continue;
      }
      notCouple[p] = 1;
      if (x > 294) q2.push(p - 1);
      if (x < 534) q2.push(p + 1);
      if (y > 264) q2.push(p - width);
      if (y < 556) q2.push(p + width);
    }
  }

  // Trim tiny isolated vertical pole artifact left of skirt (x=316..322, y=425..456)
  for (let y = 425; y <= 456; y++) {
    for (let x = 316; x <= 322; x++) {
      notCouple[y * width + x] = 1;
    }
  }

  // Build clean Couple RGBA with smooth edge blending against black night
  const coupleBuf = Buffer.alloc(width * height * 4);
  for (let y = 264; y <= 556; y++) {
    for (let x = 294; x <= 534; x++) {
      const p = y * width + x;
      if (notCouple[p]) continue;
      let [r, g, b] = px(x, y);
      const mx = Math.max(r, g, b);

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
      if (bgNbrs > 0 && mx < 28) {
        alpha = Math.max(0, Math.min(255, Math.round((mx / 28) * 235)));
      }
      // Tone down any harsh grey sticker edge right on Rishabh's black suit perimeter (1px edge soften)
      if (bgNbrs >= 2 && x >= 415 && y >= 278 && y <= 525 && Math.abs(r - b) <= 8 && mx >= 45 && mx <= 135) {
        alpha = 185;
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
  // 4. PURE BLACK NIGHTTIME BACKDROP + RECONSTRUCTED CHEVRON DANCE FLOOR
  // ---------------------------------------------------------------------------
  const backdropBuf = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      const dIdx = p * 4;

      // Top curtain zone (y < 235): pure pitch black night sky (fairy curtain sits animated on top!)
      if (y < 236 && curtainBuf[dIdx + 3] > 5) {
        backdropBuf[dIdx] = 2;
        backdropBuf[dIdx + 1] = 2;
        backdropBuf[dIdx + 2] = 3;
        backdropBuf[dIdx + 3] = 255;
        continue;
      }

      // Remove Couple from Backdrop:
      // - Upper body (y < 490): pure pitch black night sky [2, 2, 3]
      // - Lower floor under skirt/shoes (y: 490..556): reconstruct clean chevron stripe phase from clean adjacent tile y+54!
      if (coupleBuf[dIdx + 3] > 20 || (x >= 316 && x <= 322 && y >= 425 && y <= 456)) {
        if (y < 490) {
          backdropBuf[dIdx] = 2;
          backdropBuf[dIdx + 1] = 2;
          backdropBuf[dIdx + 2] = 3;
          backdropBuf[dIdx + 3] = 255;
        } else {
          // Chevron pattern cycles every ~18px vertically near floor horizon: sample 2 cycles lower (y + 36)
          // or from clean adjacent strip left/right if still inside shoe bbox
          let srcY = Math.min(height - 6, y + 36);
          if (x >= 470 && x <= 515 && srcY <= 548) srcY = Math.min(height - 6, y + 54);
          const [sr, sg, sb] = px(x, srcY);
          backdropBuf[dIdx] = sr;
          backdropBuf[dIdx + 1] = sg;
          backdropBuf[dIdx + 2] = sb;
          backdropBuf[dIdx + 3] = 255;
        }
        continue;
      }

      // Also darken any dim dark charcoal sky pixels (mx <= 12) in upper night zone (y < 360) to crisp pitch black [2, 2, 3]
      const [r, g, b] = px(x, y);
      if (y < 340 && Math.max(r, g, b) <= 12) {
        backdropBuf[dIdx] = 2;
        backdropBuf[dIdx + 1] = 2;
        backdropBuf[dIdx + 2] = 3;
        backdropBuf[dIdx + 3] = 255;
        continue;
      }

      backdropBuf[dIdx] = r;
      backdropBuf[dIdx + 1] = g;
      backdropBuf[dIdx + 2] = b;
      backdropBuf[dIdx + 3] = 255;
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

  await saveLayer(backdropBuf, width, height, 'sangeet-backdrop');
  await saveLayer(curtainBuf, width, curtainHeight, 'sangeet-curtain');
  await saveLayer(pampasBuf, width, height, 'sangeet-pampas');
  await saveLayer(coupleBuf, width, height, 'sangeet-couple');

  // Verification composites on Solid Dark Teal (to check couple edge) & Pure Pitch Black
  const tealBg = await sharp({
    create: { width, height, channels: 4, background: { r: 22, g: 76, b: 76, alpha: 1 } },
  })
    .png()
    .toBuffer();

  const blackBg = await sharp({
    create: { width, height, channels: 4, background: { r: 2, g: 2, b: 3, alpha: 1 } },
  })
    .png()
    .toBuffer();

  await sharp(tealBg)
    .composite([{ input: path.join(OUT_DIR, 'sangeet-couple.png'), left: 0, top: 0 }])
    .png()
    .toFile(path.join(SCRATCH_DIR, 'sn_couple_teal.png'));

  await sharp(blackBg)
    .composite([
      { input: path.join(OUT_DIR, 'sangeet-backdrop.png'), left: 0, top: 0 },
      { input: path.join(OUT_DIR, 'sangeet-curtain.png'), left: 0, top: 0 },
      { input: path.join(OUT_DIR, 'sangeet-pampas.png'), left: 0, top: 0 },
      { input: path.join(OUT_DIR, 'sangeet-couple.png'), left: 0, top: 0 },
    ])
    .png()
    .toFile(path.join(SCRATCH_DIR, 'sn_verify_black.png'));

  console.log('Successfully extracted all 4 Sangeet Night layers.');
}

extractSangeetLayers().catch((err) => {
  console.error(err);
  process.exit(1);
});
