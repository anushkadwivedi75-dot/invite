const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const SRC_PATH =
  'C:/Users/anush/.gemini/antigravity/brain/1265f2b6-28bd-4c80-ba46-130310306333/.user_uploaded/media_1796480116870_5aa5e98a.jpg';
const OUT_DIR = path.resolve('public/assets/godsagai');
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

async function extractGodSagaiLayers() {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  if (!fs.existsSync(SCRATCH_DIR)) fs.mkdirSync(SCRATCH_DIR, { recursive: true });

  const { data, info } = await sharp(SRC_PATH).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info; // 736 x 660

  const px = (x, y) => {
    const i = (y * width + x) * channels;
    return [data[i], data[i + 1], data[i + 2]];
  };

  // ---------------------------------------------------------------------------
  // 1. EXTRACT FOREGROUND COUPLE (Rishabh + Vaishali) VIA OUTER-CONTOUR FLOOD FILL
  // ---------------------------------------------------------------------------
  // Flood-fill outside the central bounding box (x: 138..530, y: 122..659) to separate couple from backdrop + vines!
  // We define generous non-couple background colors OUTSIDE the couple's crisp outer ink outline:
  const isOutsideCoupleBg = (x, y, r, g, b) => {
    // Bottom pale grey margin [229,229,229] outside Vaishali's bottom hem / Rishabh's shoe
    if (y >= 633) {
      const isFlatGreyStrip =
        r >= 220 && g >= 220 && b >= 220 && Math.abs(r - g) <= 6 && Math.abs(g - b) <= 6;
      if (isFlatGreyStrip) return true;
    }
    // Marble floor cream-beige below vines (y >= 565) left of Vaishali's skirt or right of Rishabh's leg
    if (y >= 565) {
      const isDarkOutline = r < 150 && g < 145 && b < 135;
      const isPeachSkirt = r > g + 22 && r > b + 36 && r >= 180;
      const isFloor = r >= 205 && g >= 198 && b >= 184 && r - b <= 32 && r - g <= 22;
      if (!isDarkOutline && !isPeachSkirt && isFloor && (x < 245 || x > 494)) {
        return true;
      }
    }
    // Pure ivory parchment background
    const isIvory = r >= 241 && g >= 236 && b >= 230 && Math.abs(r - b) <= 18;
    if (isIvory) return true;

    // Botanical gold/olive vine backdrop behind left dress slope & right trousers leg
    if (y >= 470 && y <= 586) {
      const isDarkOutline = r < 150 && g < 145 && b < 135;
      if (isDarkOutline) return false;
      const isPeachSkirt = r > g + 22 && r > b + 36 && r >= 180;
      if (isPeachSkirt) return false;
      const isMintCoat = g > r + 10 && b >= r && g >= 165 && x >= 390 && x <= 515;
      if (isMintCoat) return false;
      const approxLeftSkirtX = 290 - (y - 325) * 0.44;
      if (x < approxLeftSkirtX - 1) return true;
      if (x > 492 && y >= 470) return true;
    }
    return false;
  };

  // Flood fill inside couple working box (x: 135..535, y: 120..659) from all outer borders of box
  const notCouple = new Uint8Array(width * height);
  const q = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x < 138 || x > 532 || y < 122) {
        notCouple[y * width + x] = 1;
      } else if (x === 138 || x === 532 || y === 122 || y === height - 1) {
        q.push(y * width + x);
      }
    }
  }
  // Seed bottom-left and bottom-right corners of box (where flat grey margin sits outside hem)
  for (let y = 635; y < height; y++) {
    if (145 < width) q.push(y * width + 145);
    if (520 < width) q.push(y * width + 520);
  }

  let head = 0;
  while (head < q.length) {
    const p = q[head++];
    if (notCouple[p]) continue;
    const x = p % width;
    const y = (p - x) / width;
    if (x < 138 || x > 532 || y < 122) continue;
    const [r, g, b] = px(x, y);
    if (!isOutsideCoupleBg(x, y, r, g, b)) continue;
    notCouple[p] = 1;
    if (x > 138 && !notCouple[p - 1]) q.push(p - 1);
    if (x < 532 && !notCouple[p + 1]) q.push(p + 1);
    if (y > 122 && !notCouple[p - width]) q.push(p - width);
    if (y < height - 1 && !notCouple[p + width]) q.push(p + width);
  }

  // Also clear small trapped ivory triangle pockets between Vaishali's elbow/hair & Rishabh's chin/collar
  // Specifically inspect trapped bright ivory spots inside box
  const trappedCoupleSeeds = [
    [340, 212], // tiny ivory triangle between her face/hair and his collar/neck
    [336, 200],
    [338, 224],
    [475, 505], // small cream pocket right of Rishabh's trousers below sherwani hem
  ];
  for (const [sx, sy] of trappedCoupleSeeds) {
    const start = sy * width + sx;
    if (notCouple[start]) continue;
    const [sr, sg, sb] = px(sx, sy);
    if (!(sr >= 242 && sg >= 238 && sb >= 232)) continue;
    const q2 = [start];
    let h2 = 0;
    while (h2 < q2.length) {
      const p = q2[h2++];
      if (notCouple[p]) continue;
      const x = p % width;
      const y = (p - x) / width;
      const [r, g, b] = px(x, y);
      if (!(r >= 240 && g >= 235 && b >= 229 && Math.abs(r - b) <= 16)) continue;
      notCouple[p] = 1;
      if (x > 138) q2.push(p - 1);
      if (x < 532) q2.push(p + 1);
      if (y > 122) q2.push(p - width);
      if (y < height - 1) q2.push(p + width);
    }
  }

  // Build clean Couple RGBA with smooth 1.5px anti-aliased edge decontamination
  const coupleBuf = Buffer.alloc(width * height * 4);
  for (let y = 122; y < height; y++) {
    for (let x = 138; x <= 532; x++) {
      const p = y * width + x;
      if (notCouple[p]) continue;
      const [r0, g0, b0] = px(x, y);
      let r = r0,
        g = g0,
        b = b0;

      // Trim stray grey-white fringe right on flat grey floor strip y>=633 outside skirt contour
      if (
        y >= 634 &&
        (x < 185 || x > 502) &&
        r >= 222 &&
        g >= 222 &&
        b >= 222 &&
        Math.abs(r - b) <= 8
      ) {
        continue;
      }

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
        const dist = Math.sqrt((r - 251) * (r - 251) + (g - 247) * (g - 247) + (b - 242) * (b - 242));
        if (dist < 42) {
          alpha = Math.max(0, Math.min(255, Math.round((dist / 42) * 235)));
        } else if (dist < 105 && bgNbrs >= 2) {
          alpha = 218;
        }
        if (alpha > 0 && alpha < 245 && dist < 130) {
          const f = (255 - alpha) / 255;
          r = Math.max(0, Math.min(255, Math.round((r - 251 * f) / (1 - f || 1))));
          g = Math.max(0, Math.min(255, Math.round((g - 247 * f) / (1 - f || 1))));
          b = Math.max(0, Math.min(255, Math.round((b - 242 * f) / (1 - f || 1))));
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
  // 2. EXTRACT LEFT & RIGHT FLORAL BOUQUETS ABOVE BRASS URN RIMS (y: 0..236)
  // ---------------------------------------------------------------------------
  const leftBouquetBuf = Buffer.alloc(width * height * 4);
  const rightBouquetBuf = Buffer.alloc(width * height * 4);

  const matteFloralPixel = (r, g, b, featherLeftRight = 1) => {
    const dist = Math.sqrt((r - 252) * (r - 252) + (g - 248) * (g - 248) + (b - 244) * (b - 244));
    // Soft alpha curve: fade ivory parchment away cleanly while preserving cream/blush petals
    let alpha = 0;
    if (dist > 14) {
      alpha = Math.min(255, Math.round(((dist - 14) / 36) * 255));
    }
    alpha = Math.round(alpha * featherLeftRight);
    let nr = r,
      ng = g,
      nb = b;
    if (alpha > 0 && alpha < 245) {
      const f = alpha / 255;
      nr = Math.max(0, Math.min(255, Math.round((r - 252 * (1 - f)) / f)));
      ng = Math.max(0, Math.min(255, Math.round((g - 248 * (1 - f)) / f)));
      nb = Math.max(0, Math.min(255, Math.round((b - 244 * (1 - f)) / f)));
    }
    return [nr, ng, nb, alpha];
  };

  // Left bouquet: above urn brass rim (y <= 232 across x=0..112, rising slightly to y=246 at x=113..228 where petals spill over edge)
  for (let y = 0; y <= 250; y++) {
    for (let x = 0; x <= 232; x++) {
      // Gold moulding vertical bars sit behind the left roses at x=50..82!
      // Keep blooms strictly outside vertical bars EXCEPT lush painted roses overlapping x<82 below y=25 or rose blooms
      const maxY = x <= 118 ? 229 : Math.min(248, 229 + (x - 118) * 0.2);
      if (y > maxY) continue;
      // Softly feather bottom edge along brass rim over 3px
      const rimFeather = y > maxY - 3 ? Math.max(0, (maxY - y) / 3) : 1;
      const [r, g, b] = px(x, y);
      // Avoid picking up vertical gold moulding lines in top-left corner unless covered by lush rose/leaf
      const inMouldingStrip = x >= 50 && x <= 84 && y < 145;
      const isLeafOrRose = g > r - 6 || r > b + 24 || distToIvory(r, g, b) > 55;
      if (inMouldingStrip && !isLeafOrRose) continue;

      const [nr, ng, nb, na] = matteFloralPixel(r, g, b, rimFeather);
      if (na > 0) {
        const idx = (y * width + x) * 4;
        leftBouquetBuf[idx] = nr;
        leftBouquetBuf[idx + 1] = ng;
        leftBouquetBuf[idx + 2] = nb;
        leftBouquetBuf[idx + 3] = na;
      }
    }
  }

  // Right bouquet: mirror geometry above right urn rim (x=504..735, y=0..250)
  for (let y = 0; y <= 250; y++) {
    for (let x = 504; x < width; x++) {
      const maxY = x >= 618 ? 229 : Math.min(248, 229 + (618 - x) * 0.2);
      if (y > maxY) continue;
      const rimFeather = y > maxY - 3 ? Math.max(0, (maxY - y) / 3) : 1;
      const [r, g, b] = px(x, y);
      const inMouldingStrip = x >= 650 && x <= 684 && y < 145;
      const isLeafOrRose = g > r - 6 || r > b + 24 || distToIvory(r, g, b) > 55;
      if (inMouldingStrip && !isLeafOrRose) continue;

      const [nr, ng, nb, na] = matteFloralPixel(r, g, b, rimFeather);
      if (na > 0) {
        const idx = (y * width + x) * 4;
        rightBouquetBuf[idx] = nr;
        rightBouquetBuf[idx + 1] = ng;
        rightBouquetBuf[idx + 2] = nb;
        rightBouquetBuf[idx + 3] = na;
      }
    }
  }

  function distToIvory(r, g, b) {
    return Math.sqrt((r - 252) * (r - 252) + (g - 248) * (g - 248) + (b - 244) * (b - 244));
  }

  // ---------------------------------------------------------------------------
  // 3. CLEAN PARCHMENT ARCH BACKDROP + BRASS URNS + INPAINTED FLOOR/COUPLE SLOT
  // ---------------------------------------------------------------------------
  const backdropBuf = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      const dIdx = p * 4;

      // Remove grey margin below y=633 on backdrop (fade into transparent over warm card background!)
      if (y >= 633) {
        const [r, g, b] = px(x, y);
        const isGreyStrip = r >= 220 && g >= 220 && b >= 220 && Math.abs(r - b) <= 8;
        if (isGreyStrip || notCouple[p] === 0) {
          // Soft bottom 4px taper at y=629..633
          backdropBuf[dIdx] = 248;
          backdropBuf[dIdx + 1] = 243;
          backdropBuf[dIdx + 2] = 235;
          backdropBuf[dIdx + 3] = 0;
          continue;
        }
      }

      // Erase couple pixels on backdrop cleanly without smearing skirt/coat colors
      if (coupleBuf[dIdx + 3] > 30) {
        if (y < 480) {
          backdropBuf[dIdx] = 252;
          backdropBuf[dIdx + 1] = 248;
          backdropBuf[dIdx + 2] = 244;
          backdropBuf[dIdx + 3] = 255;
        } else {
          // Smooth neutral ivory-cream marble blend below vine ledge
          backdropBuf[dIdx] = 242;
          backdropBuf[dIdx + 1] = 236;
          backdropBuf[dIdx + 2] = 228;
          backdropBuf[dIdx + 3] = y >= 626 ? Math.max(0, Math.round(((633 - y) / 7) * 255)) : 255;
        }
        continue;
      }

      // Erase swaying outer petals from static backdrop (x:86..232 or x:504..648, y<245) so swaying bouquets show clean parchment behind!
      if ((x >= 85 && x <= 232 && y <= 246) || (x >= 504 && x <= 649 && y <= 246)) {
        const lA = leftBouquetBuf[dIdx + 3];
        const rA = rightBouquetBuf[dIdx + 3];
        if (lA > 15 || rA > 15) {
          backdropBuf[dIdx] = 252;
          backdropBuf[dIdx + 1] = 248;
          backdropBuf[dIdx + 2] = 244;
          backdropBuf[dIdx + 3] = 255;
          continue;
        }
      }

      const [r, g, b] = px(x, y);
      // Soft 6px alpha taper at y=627..633 so floor edge melts seamlessly into card background
      let alpha = 255;
      if (y >= 626 && y <= 633) {
        alpha = Math.max(0, Math.round(((633 - y) / 7) * 255));
      }
      backdropBuf[dIdx] = r;
      backdropBuf[dIdx + 1] = g;
      backdropBuf[dIdx + 2] = b;
      backdropBuf[dIdx + 3] = alpha;
    }
  }

  // Also ensure a tiny 6px couple-backdrop underfill right around couple edge on y>=480 so gentle sway never shows seam
  const saveLayer = async (buf, name) => {
    await sharp(buf, { raw: { width, height, channels: 4 } })
      .png()
      .toFile(path.join(OUT_DIR, `${name}.png`));
    await sharp(buf, { raw: { width, height, channels: 4 } })
      .webp({ quality: 95 })
      .toFile(path.join(OUT_DIR, `${name}.webp`));
  };

  await saveLayer(backdropBuf, 'godsagai-backdrop');
  await saveLayer(leftBouquetBuf, 'godsagai-left-bouquet');
  await saveLayer(rightBouquetBuf, 'godsagai-right-bouquet');
  await saveLayer(coupleBuf, 'godsagai-couple');

  // Visual verification composites on Teal + Cream
  const tealBg = await sharp({
    create: { width, height, channels: 4, background: { r: 22, g: 76, b: 76, alpha: 1 } },
  })
    .png()
    .toBuffer();

  const creamBg = await sharp({
    create: { width, height, channels: 4, background: { r: 250, g: 245, b: 237, alpha: 1 } },
  })
    .png()
    .toBuffer();

  await sharp(tealBg)
    .composite([{ input: path.join(OUT_DIR, 'godsagai-couple.png'), left: 0, top: 0 }])
    .png()
    .toFile(path.join(SCRATCH_DIR, 'gs_couple_teal.png'));

  await sharp(creamBg)
    .composite([
      { input: path.join(OUT_DIR, 'godsagai-backdrop.png'), left: 0, top: 0 },
      { input: path.join(OUT_DIR, 'godsagai-left-bouquet.png'), left: 0, top: 0 },
      { input: path.join(OUT_DIR, 'godsagai-right-bouquet.png'), left: 0, top: 0 },
      { input: path.join(OUT_DIR, 'godsagai-couple.png'), left: 0, top: 0 },
    ])
    .png()
    .toFile(path.join(SCRATCH_DIR, 'gs_verify_cream.png'));

  console.log('Successfully extracted all 4 God-Sagai & Tilak layers.');
}

extractGodSagaiLayers().catch((err) => {
  console.error(err);
  process.exit(1);
});
