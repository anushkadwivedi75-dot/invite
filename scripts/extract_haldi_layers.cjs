const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const SRC_PATH =
  'C:/Users/anush/.gemini/antigravity/brain/1265f2b6-28bd-4c80-ba46-130310306333/.user_uploaded/media_1796482427933_d081d48b.jpg';
const OUT_DIR = path.resolve('public/assets/haldi');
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
 * Removes the translucent white 4-pointed diamond watermark at the bottom-right corner
 * (~cx=975, cy=720) by inverting its white screen/alpha blend cleanly.
 */
function removeCornerStarWatermark(buf, width, height, channels) {
  const cx = 975;
  const cy = 716;
  const rx = 23;
  const ry = 23;
  for (let y = cy - 25; y <= cy + 25; y++) {
    if (y < 0 || y >= height) continue;
    for (let x = cx - 25; x <= cx + 25; x++) {
      if (x < 0 || x >= width) continue;
      if (y <= 704 && x >= 984) continue;
      const dx = Math.abs(x - cx) / rx;
      const dy = Math.abs(y - cy) / ry;
      const starDist = Math.pow(dx, 0.72) + Math.pow(dy, 0.72);
      if (starDist > 1.1) continue;

      const idx = (y * width + x) * channels;
      const r = buf[idx];
      const g = buf[idx + 1];
      const b = buf[idx + 2];

      const mn = Math.min(r, g, b);
      // Un-watermarked orange marigold / dark green leaf has mn <= 105; star lifts mn to 112..195
      if (mn < 108) continue;

      const falloff = starDist <= 0.88 ? 1.0 : Math.max(0, (1.1 - starDist) / 0.22);
      const liftRatio = Math.min(1, Math.max(0, (mn - 95) / 100));
      const alpha = 0.52 * liftRatio * falloff;
      const denom = 1 - alpha;
      const nr = (r - 255 * alpha) / denom;
      const ng = (g - 255 * alpha) / denom;
      const nb = (b - 255 * alpha) / denom;
      buf[idx] = Math.max(0, Math.min(255, Math.round(nr)));
      buf[idx + 1] = Math.max(0, Math.min(255, Math.round(ng)));
      buf[idx + 2] = Math.max(0, Math.min(255, Math.round(nb)));
    }
  }
}

async function extractHaldiLayers() {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  if (!fs.existsSync(SCRATCH_DIR)) fs.mkdirSync(SCRATCH_DIR, { recursive: true });

  const { data: rawData, info } = await sharp(SRC_PATH)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info; // 1024 x 764

  const data = Buffer.from(rawData);
  removeCornerStarWatermark(data, width, height, channels);

  const px = (x, y) => {
    const i = (y * width + x) * channels;
    return [data[i], data[i + 1], data[i + 2]];
  };

  // ---------------------------------------------------------------------------
  // 1. EXTRACT CENTRAL COUPLE (Vaishali + Rishabh)
  // ---------------------------------------------------------------------------
  // Couple bounding working box: x: 196..718, y: 312..742
  const boxL = 196,
    boxR = 718,
    boxT = 312,
    boxB = 742;
  const notCouple = new Uint8Array(width * height);
  const q = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x < boxL || x > boxR || y < boxT || y > boxB) {
        notCouple[y * width + x] = 1;
      } else if (x === boxL || x === boxR || y === boxT || y === boxB) {
        q.push(y * width + x);
      }
    }
  }

  // Approximate curved bottom hem of Vaishali's pink ruffled lehenga (~x:198..602, y:670..739)
  const isCoupleOutsideBg = (x, y, r, g, b) => {
    // Hard cut cleanly separating Left Woman's yellow dress & brass thali (x <= 290, y <= 525)
    if (x <= 290 && y <= 525) {
      return true;
    }
    // Hard cut right of Rishabh's sleeve & torso (x >= 660 for y <= 502) and right of his white trousers (x >= 698)
    if (y <= 502 && x >= 660) return true;
    if (x >= 698) return true;

    // Pure white sky gaps between arches (x~395..406 and x~600..612) above y=512
    const isWhite = r >= 242 && g >= 242 && b >= 238 && Math.abs(r - b) <= 14;
    if (y < 495 && isWhite) return true;

    // Clear the yellow Mughal floral arch directly behind Vaishali's crown & Rishabh's back hair (y <= 412)
    // Note: Vaishali's crown/hair starts at y ~ 335, Rishabh's yellow kurta ONLY starts at y >= 412!
    if (y < 410 && x >= 400 && x <= 605) {
      const isVaishaliHairOrSkin = (r < 95 && g < 95 && b < 95) || (r - g >= 24 && r >= 180) || (r >= 175 && r - g >= 50 && g < 120);
      if (!isVaishaliHairOrSkin) return true;
    }

    // Blue floral arches behind Vaishali's shoulders/head & Rishabh's head/arm (x~255..396 and x~606..718, y<502)
    if (y < 502 && (x < 402 || x >= 602)) {
      const isBlueArch = b > r + 12 && b > 130;
      const isArchFlowerYellowGreen =
        x >= 290 &&
        x <= 388 &&
        y < 465 &&
        !(x >= 355 && y >= 340) &&
        g > b + 16 &&
        r >= 165;
      if (isBlueArch || isArchFlowerYellowGreen) return true;
    }

    // Center yellow Mughal arch behind Vaishali's head/shoulders and between Vaishali & Rishabh (x: 402..602, y < 502):
    if (y < 502 && x >= 402 && x <= 602) {
      const isWhiteHairGap = r >= 236 && g >= 236 && b >= 232 && Math.abs(r - b) <= 16;
      const isArchYellow = r >= 205 && g >= 170 && r - g <= 55 && g - b >= 42 && !(x >= 515 && y >= 405);
      const isArchBlueFlower = b > r + 8 && b >= 135 && !(x >= 430 && x <= 495 && y >= 390);
      const isSkinOrPink = r - g >= 24 || (r < 115 && g < 115 && b < 115);
      if (!isSkinOrPink && (isWhiteHairGap || isArchYellow || isArchBlueFlower)) return true;
    }

    // Chevron courtyard floor & Seated Left/Right Ladies below y=492:
    if (y >= 492) {
      // Everything left of Vaishali's pink torso/skirt (x < 405, y < 565 or x < 385, y >= 565) is pure floor unless it's her arm/pink lehenga!
      if (x < 405) {
        const isPinkDress = r - g >= 26 && r - b >= 22 && r >= 160;
        const isVaishaliArm = y >= 468 && y <= 525 && x >= 290 && x <= 415 && r - b >= 30 && r >= 185;
        if (!isPinkDress && !isVaishaliArm) return true;
        return false;
      }
      // Bottom floor below Vaishali's pink ruffled skirt (y >= 682, x: 196..605):
      if (y >= 682 && x <= 605) {
        const isPinkHem = r - g >= 26 && r - b >= 22 && r >= 165;
        if (!isPinkHem) return true;
        return false;
      }
      // Floor around/below Rishabh's crossed legs & bare feet (x: 560..698, y >= 648):
      if (x >= 560 && y >= 648) {
        const isYellowChevron = r >= 228 && g >= 178 && b <= 160 && !(r >= 195 && r <= 235 && b >= 100 && r - b < 95);
        const isWhiteChevron = r >= 238 && g >= 235 && b >= 220 && Math.abs(r - b) <= 22;
        if (isYellowChevron || isWhiteChevron) return true;
      }
    }

    return false;
  };

  let head = 0;
  while (head < q.length) {
    const p = q[head++];
    if (notCouple[p]) continue;
    const x = p % width;
    const y = (p - x) / width;
    if (x < boxL || x > boxR || y < boxT || y > boxB) continue;
    const [r, g, b] = px(x, y);
    if (!isCoupleOutsideBg(x, y, r, g, b)) continue;
    notCouple[p] = 1;
    if (x > boxL && !notCouple[p - 1]) q.push(p - 1);
    if (x < boxR && !notCouple[p + 1]) q.push(p + 1);
    if (y > boxT && !notCouple[p - width]) q.push(p - width);
    if (y < boxB && !notCouple[p + width]) q.push(p + width);
  }

  // Clear trapped arch/floor triangles INSIDE the couple pose:
  // 1) Yellow floral arch pocket enclosed between Vaishali's cheek/neck & Rishabh's raised cheek-touching forearm (x~500..570, y~415..490)
  // 2) White/yellow chevron triangles between Vaishali's extended right arm & torso (x~340..392, y~500..540)
  // 3) Small chevron triangle between Rishabh's left thigh/ankle & Vaishali's pink skirt (x~585..615, y~675..705)
  const trappedSeeds = [
    [418, 330],
    [495, 330],
    [538, 465],
    [555, 480],
    [365, 515],
    [378, 522],
    [592, 685],
  ];
  for (const [sx, sy] of trappedSeeds) {
    const start = sy * width + sx;
    if (notCouple[start]) continue;
    const [sr, sg, sb] = px(sx, sy);
    const isArchOrChevron =
      (sg >= 175 && sr >= 210 && sg - sb >= 48) ||
      (sr >= 235 && sg >= 235 && sb >= 225) ||
      (sb > sr + 12 && sb >= 140);
    if (!isArchOrChevron) continue;
    const q2 = [start];
    let h2 = 0;
    const isFootWedge = sy > 600;
    const isTopArch = sy < 410;
    while (h2 < q2.length) {
      const p = q2[h2++];
      if (notCouple[p]) continue;
      const x = p % width;
      const y = (p - x) / width;
      if (isFootWedge) {
        if (x < 565 || x > 625 || y < 650 || y > 720) continue;
      } else if (isTopArch) {
        if (x < 395 || x > 565 || y < 312 || y > 435) continue;
      } else {
        if (x < 330 || x > 576 || y < 380 || y > 532) continue;
      }
      const [r, g, b] = px(x, y);
      const isDarkHair = r < 95 && g < 95 && b < 95;
      const isSkinOrPink = (r >= 165 && r - g >= 18 && g - b <= 56 && b >= 100) || (r >= 165 && r - g >= 42);
      const isCheekMarigold = x >= 455 && x <= 495 && y >= 375 && y <= 415 && r >= 230 && g >= 165 && b < 45;
      if (isDarkHair || isSkinOrPink || isCheekMarigold) continue;
      const isYellowArch = r >= 205 && g >= 165 && g - b >= 48;
      const isBlueOrLeaf = b > r + 8 || (g >= 135 && g - b >= 28 && r < 220);
      const isWhiteTile = r >= 232 && g >= 230 && b >= 220 && Math.abs(r - b) <= 18;
      if (!isYellowArch && !isBlueOrLeaf && !isWhiteTile) continue;
      notCouple[p] = 1;
      if (x > 330) q2.push(p - 1);
      if (x < 625) q2.push(p + 1);
      if (y > 312) q2.push(p - width);
      if (y < 720) q2.push(p + width);
    }
  }

  // Direct surgical pre-clear of obstructed arch & floor zones around Vaishali (y<410 behind her crown; x<392 & y>=495 floor/petals outside pink lehenga)
  for (let y = 518; y <= boxB; y++) {
    for (let x = boxL; x <= boxR; x++) {
      const [r, g, b] = px(x, y);
      if ((x < 405 && y >= 522) || (x <= 605 && y >= 688)) {
        const isPinkLehenga = r - g >= 22 && r - b >= 18 && g - b <= 40 && r >= 160;
        const isSkirtCrease = x >= 270 && x <= 575 && y >= 540 && y <= 720 && r >= 185 && r - b >= 40 && g - b <= 42 && b >= 95;
        if (!isPinkLehenga && !isSkirtCrease) {
          notCouple[y * width + x] = 1;
        }
      }
      if (x >= 595 && x <= 698 && y >= 668) {
        notCouple[y * width + x] = 1;
      }
    }
  }

  // Build clean Couple RGBA with smooth anti-aliased edge decontamination
  const coupleBuf = Buffer.alloc(width * height * 4);
  for (let y = boxT; y <= boxB; y++) {
    for (let x = boxL; x <= boxR; x++) {
      const p = y * width + x;
      if (notCouple[p]) continue;
      const [r, g, b] = px(x, y);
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
      if (bgNbrs >= 2 && y < 485 && r >= 215 && g >= 215 && b >= 215) {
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
  // 2. FOREGROUND CORNER MARIGOLD BOWLS & FLORAL VASE (Solid Bowl Silhouettes!)
  // ---------------------------------------------------------------------------
  const fgBowlsBuf = Buffer.alloc(width * height * 4);
  for (let y = 550; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Left corner: pink flower brass vase (x: 0..56) & small bronze marigold bowl (x: 42..152, y>=694)
      const inLeftVase = x <= 56 && y >= 550;
      const inLeftThali = x >= 42 && x <= 152 && y >= 694;
      // Right corner: overflowing marigold bowl ellipse + small right pink basket (x >= 942, y >= 642)
      const dxBowl = (x - 878) / 86;
      const dyBowl = (y - 718) / 56;
      const inRightMarigoldBowl = dxBowl * dxBowl + dyBowl * dyBowl <= 1.0;
      const inRightPinkBasket = x >= 942 && y >= 642;
      if (!inLeftVase && !inLeftThali && !inRightMarigoldBowl && !inRightPinkBasket) continue;

      const [r, g, b] = px(x, y);
      // Only clip clean bright ivory/white floor OUTSIDE the flower petals/marigolds
      const isOuterWhiteFloor = y >= 718 && r >= 246 && g >= 242 && b >= 228 && Math.abs(r - b) <= 18 && !(x >= 952 && x <= 1002 && y <= 748);
      if (isOuterWhiteFloor) continue;
      if (inRightMarigoldBowl && y < 680 && r - g < 44 && g - b > 65) continue; // trim yellow saree corner above bowl
      if (inLeftThali && y <= 702 && r >= 242 && g >= 238 && b >= 220) continue;

      const dIdx = (y * width + x) * 4;
      fgBowlsBuf[dIdx] = r;
      fgBowlsBuf[dIdx + 1] = g;
      fgBowlsBuf[dIdx + 2] = b;
      fgBowlsBuf[dIdx + 3] = 255;
    }
  }

  // ---------------------------------------------------------------------------
  // 3. SUNLIT COURTYARD BACKDROP (5 ARCHES + FAMILY + INPAINTED COUPLE SLOT)
  // ---------------------------------------------------------------------------
  const backdropBuf = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      const dIdx = p * 4;

      if (coupleBuf[dIdx + 3] > 20) {
        // Reconstruct arches/sky above y=502 and repeated yellow-white chevron floor below y=502 behind Couple!
        if (y < 502) {
          if (x < 395) {
            // Left blue floral arch
            backdropBuf[dIdx] = 112;
            backdropBuf[dIdx + 1] = 152;
            backdropBuf[dIdx + 2] = 224;
          } else if (x <= 406 || x >= 602) {
            if (x >= 608) {
              // Right blue floral arch
              backdropBuf[dIdx] = 114;
              backdropBuf[dIdx + 1] = 154;
              backdropBuf[dIdx + 2] = 224;
            } else {
              // Crisp white sky gap between arches
              backdropBuf[dIdx] = 253;
              backdropBuf[dIdx + 1] = 253;
              backdropBuf[dIdx + 2] = 252;
            }
          } else {
            // Center warm marigold yellow arch
            backdropBuf[dIdx] = 249;
            backdropBuf[dIdx + 1] = 197;
            backdropBuf[dIdx + 2] = 74;
          }
          backdropBuf[dIdx + 3] = 255;
        } else {
          // Sample chevron floor stripes cleanly from unobstructed floor directly below Vaishali (y ~ 738..760)
          // or phase-matched clean floor band
          const bandY = 738 + (y % 24);
          const [sr, sg, sb] = px(Math.min(700, Math.max(250, x)), Math.min(height - 1, bandY));
          backdropBuf[dIdx] = sr;
          backdropBuf[dIdx + 1] = sg;
          backdropBuf[dIdx + 2] = sb;
          backdropBuf[dIdx + 3] = 255;
        }
        continue;
      }

      const [r, g, b] = px(x, y);
      backdropBuf[dIdx] = r;
      backdropBuf[dIdx + 1] = g;
      backdropBuf[dIdx + 2] = b;
      backdropBuf[dIdx + 3] = 255;
    }
  }

  const saveLayer = async (buf, name) => {
    await sharp(buf, { raw: { width, height, channels: 4 } })
      .png()
      .toFile(path.join(OUT_DIR, `${name}.png`));
    await sharp(buf, { raw: { width, height, channels: 4 } })
      .webp({ quality: 95 })
      .toFile(path.join(OUT_DIR, `${name}.webp`));
  };

  await saveLayer(backdropBuf, 'haldi-backdrop');
  await saveLayer(coupleBuf, 'haldi-couple');
  await saveLayer(fgBowlsBuf, 'haldi-foreground-bowls');

  // Visual verification renders
  const tealBg = await sharp({
    create: { width, height, channels: 4, background: { r: 22, g: 76, b: 76, alpha: 1 } },
  })
    .png()
    .toBuffer();

  const whiteBg = await sharp({
    create: { width, height, channels: 4, background: { r: 255, g: 253, b: 247, alpha: 1 } },
  })
    .png()
    .toBuffer();

  await sharp(tealBg)
    .composite([{ input: path.join(OUT_DIR, 'haldi-couple.png'), left: 0, top: 0 }])
    .png()
    .toFile(path.join(SCRATCH_DIR, 'hl_couple_teal.png'));

  await sharp(whiteBg)
    .composite([
      { input: path.join(OUT_DIR, 'haldi-backdrop.png'), left: 0, top: 0 },
      { input: path.join(OUT_DIR, 'haldi-couple.png'), left: 0, top: 0 },
      { input: path.join(OUT_DIR, 'haldi-foreground-bowls.png'), left: 0, top: 0 },
    ])
    .png()
    .toFile(path.join(SCRATCH_DIR, 'hl_verify_cream.png'));

  await sharp(path.join(OUT_DIR, 'haldi-foreground-bowls.png'))
    .extract({ left: 920, top: 680, width: 104, height: 84 })
    .png()
    .toFile(path.join(SCRATCH_DIR, 'hl_corner_clean.png'));

  console.log('Successfully extracted all 3 Haldi layers and removed corner watermark.');
}

extractHaldiLayers().catch((err) => {
  console.error(err);
  process.exit(1);
});
