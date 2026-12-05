const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const SRC_PATH =
  'C:/Users/anush/.gemini/antigravity/brain/1265f2b6-28bd-4c80-ba46-130310306333/.user_uploaded/media_1796478594668_21f79c65.jpg';
const OUT_DIR = path.resolve('public/assets/mehendi');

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
      const neighbors = [];
      if (x > 0) neighbors.push(p - 1);
      if (x < width - 1) neighbors.push(p + 1);
      if (y > 0) neighbors.push(p - width);
      if (y < height - 1) neighbors.push(p + width);
      for (const np of neighbors) {
        if (!visited[np] && buf[np * 4 + 3] > 0) {
          visited[np] = 1;
          comp.push(np);
        }
      }
    }
    if (comp.length < minSize) {
      for (const p of comp) {
        buf[p * 4 + 3] = 0;
      }
    }
  }
}

/**
 * Surgically removes the semi-transparent monochrome crown + serif 'G' watermark
 * from Vaishali's skirt without altering her lehenga embroidery, pink flowers,
 * or natural pleated fabric folds.
 */
function cleanSkirtWatermark(buf, width, height) {
  const maxRgb = new Uint8Array(width * height);
  const satArr = new Uint8Array(width * height);
  for (let y = 530; y < Math.min(height, 764); y++) {
    for (let x = 580; x < Math.min(width, 775); x++) {
      const i = (y * width + x) * 4;
      const r = buf[i];
      const g = buf[i + 1];
      const b = buf[i + 2];
      const mx = Math.max(r, g, b);
      const mn = Math.min(r, g, b);
      maxRgb[y * width + x] = mx;
      satArr[y * width + x] = mx - mn;
    }
  }

  const inCrownZone = (x, y) => {
    if (y < 552 || y >= 618) return false;
    if (x < 606 || x > 744) return false;
    if (y < 596 && x > 714 + (y - 552) * 0.58) return false;
    return true;
  };

  const inGStrokeCorridor = (x, y) => {
    if (y < 608 || y > 756 || x < 606 || x > 746) return false;
    if (y <= 642 && x >= 722) return true;
    const dx = (x - 672) / 64;
    const dy = (y - 682) / 72;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d >= 0.66 && d <= 1.07) return true;
    if (x >= 690 && x <= 731 && y >= 675 && y <= 754) return true;
    if (x >= 696 && x <= 727 && y >= 615 && y <= 645) return true;
    return false;
  };

  const wm = new Uint8Array(width * height);
  for (let y = 552; y <= 756; y++) {
    for (let x = 606; x <= 746; x++) {
      const p = y * width + x;
      if (buf[p * 4 + 3] < 150) continue;
      const mx = maxRgb[p];
      const sat = satArr[p];
      const r = buf[p * 4];
      const g = buf[p * 4 + 1];
      const b = buf[p * 4 + 2];
      const isVividBlue = b > r + 24 && b > g + 12;
      const isRedPetal = r > g + 50 && r > b + 36;

      if (inCrownZone(x, y)) {
        const maxAllow = y < 568 && x >= 624 && x <= 642 ? 188 : 210;
        if (!isVividBlue && mx <= maxAllow && sat <= 46 && (sat <= 26 || mx <= 198)) {
          wm[p] = 1;
        }
      } else if (inGStrokeCorridor(x, y)) {
        const dx = (x - 672) / 64;
        const dy = (y - 682) / 72;
        const d = Math.sqrt(dx * dx + dy * dy);
        const isThinTopOrBotArch = d >= 0.84 && d <= 1.07 && (y <= 634 || y >= 734);
        const inThickLeft = x <= 632 && y >= 628 && y <= 735;
        const inThickRight = x >= 705 && x <= 730 && y >= 675 && y <= 754;
        if (inThickLeft || inThickRight) {
          if (!isVividBlue && !isRedPetal && mx <= 200 && (sat <= 56 || mx <= 178)) {
            wm[p] = 1;
          }
        } else if (isThinTopOrBotArch) {
          if (!isVividBlue && !isRedPetal && mx <= 214 && sat <= 56) {
            wm[p] = 1;
          }
        } else if (!isVividBlue && !isRedPetal && sat <= 30 && mx <= 204) {
          wm[p] = 1;
        }
      }
    }
  }

  // Prune isolated specks (< 12px)
  const visited = new Uint8Array(width * height);
  for (let y = 552; y <= 756; y++) {
    for (let x = 606; x <= 746; x++) {
      const start = y * width + x;
      if (!wm[start] || visited[start]) continue;
      const comp = [start];
      visited[start] = 1;
      let hIdx = 0;
      while (hIdx < comp.length) {
        const p = comp[hIdx++];
        const px = p % width;
        const py = (p - px) / width;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = px + dx;
            const ny = py + dy;
            if (nx >= 604 && nx <= 748 && ny >= 550 && ny <= 758) {
              const np = ny * width + nx;
              if (wm[np] && !visited[np]) {
                visited[np] = 1;
                comp.push(np);
              }
            }
          }
        }
      }
      if (comp.length < 12) {
        for (const p of comp) wm[p] = 0;
      }
    }
  }

  // Bridge narrow 1-3px crossings across floral stems inside watermark strokes
  const wmFull = Uint8Array.from(wm);
  for (let y = 553; y <= 755; y++) {
    for (let x = 607; x <= 745; x++) {
      const p = y * width + x;
      if (wm[p] || (!inCrownZone(x, y) && !inGStrokeCorridor(x, y))) continue;
      let l = false,
        r = false,
        u = false,
        d = false;
      for (let k = 1; k <= 3; k++) {
        if (wm[y * width + (x - k)]) l = true;
        if (wm[y * width + (x + k)]) r = true;
        if (wm[(y - k) * width + x]) u = true;
        if (wm[(y + k) * width + x]) d = true;
      }
      if ((l && r) || (u && d)) wmFull[p] = 1;
    }
  }

  // Exclude 2px edge rim from clean-cream sampling so anti-aliased fringes don't darken local baseline
  const wmTainted = Uint8Array.from(wmFull);
  for (let y = 550; y <= 758; y++) {
    for (let x = 604; x <= 748; x++) {
      if (wmFull[y * width + x]) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
              wmTainted[ny * width + nx] = 1;
            }
          }
        }
      }
    }
  }

  const sampleCleanCream = (cx, cy, rad) => {
    let wSum = 0,
      rSum = 0,
      gSum = 0,
      bSum = 0;
    for (let dy = -rad; dy <= rad; dy++) {
      const ny = cy + dy;
      if (ny < 535 || ny >= height) continue;
      for (let dx = -rad; dx <= rad; dx++) {
        const nx = cx + dx;
        if (nx < 585 || nx >= 770) continue;
        const p = ny * width + nx;
        if (wmTainted[p] || buf[p * 4 + 3] < 200) continue;
        if (satArr[p] <= 25 && maxRgb[p] >= 186) {
          const wt = 1 / (dx * dx * 2.2 + dy * dy * 0.6 + 1.5);
          rSum += buf[p * 4] * wt;
          gSum += buf[p * 4 + 1] * wt;
          bSum += buf[p * 4 + 2] * wt;
          wSum += wt;
        }
      }
    }
    return wSum > 0 ? [rSum / wSum, gSum / wSum, bSum / wSum] : null;
  };
  const getCream = (cx, cy) =>
    sampleCleanCream(cx, cy, 7) || sampleCleanCream(cx, cy, 14) || [236, 226, 216];

  const srcCopy = Buffer.from(buf);
  const ATTEN = 0.295;
  for (let y = 550; y <= 758; y++) {
    for (let x = 604; x <= 748; x++) {
      const p = y * width + x;
      if (srcCopy[p * 4 + 3] < 150) continue;
      if (!inCrownZone(x, y) && !inGStrokeCorridor(x, y)) continue;

      let dist = 0;
      if (wmFull[p]) {
        dist = 1;
      } else {
        let d1 = false,
          d2 = false;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (wmFull[(y + dy) * width + (x + dx)]) {
              if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) d1 = true;
              else d2 = true;
            }
          }
        }
        if (d1) dist = 2;
        else if (d2) dist = 3;
      }
      if (dist === 0) continue;

      const idx = p * 4;
      const r = srcCopy[idx];
      const g = srcCopy[idx + 1];
      const b = srcCopy[idx + 2];
      const sat = satArr[p];
      const mx = maxRgb[p];
      const [cr, cg, cb] = getCream(x, y);
      const cMx = Math.max(cr, cg, cb);
      const drop = Math.max(0, cMx - mx);

      if (inCrownZone(x, y) && sat <= 26) {
        const wB =
          dist === 1 ? 1.0 : dist === 2 ? (drop >= 4 ? 0.94 : 0) : drop >= 6 ? 0.55 : 0;
        if (wB > 0) {
          buf[idx] = Math.max(0, Math.min(255, Math.round(r * (1 - wB) + cr * wB)));
          buf[idx + 1] = Math.max(0, Math.min(255, Math.round(g * (1 - wB) + cg * wB)));
          buf[idx + 2] = Math.max(0, Math.min(255, Math.round(b * (1 - wB) + cb * wB)));
        }
      } else if (dist >= 2 && sat <= 26 && drop >= 4) {
        const wB = dist === 2 ? 0.85 : 0.45;
        buf[idx] = Math.max(0, Math.min(255, Math.round(r * (1 - wB) + cr * wB)));
        buf[idx + 1] = Math.max(0, Math.min(255, Math.round(g * (1 - wB) + cg * wB)));
        buf[idx + 2] = Math.max(0, Math.min(255, Math.round(b * (1 - wB) + cb * wB)));
      } else {
        const m = dist === 1 ? 1.0 : drop >= 8 ? (dist === 2 ? 0.65 : 0.3) : 0;
        if (m > 0.02) {
          const rawGain = 1 / (1 - ATTEN * m);
          const gain = Math.max(1.0, mx > 0 ? Math.min(rawGain, (cMx + 3) / mx) : rawGain);
          let nr = r * gain;
          let ng = g * gain;
          let nb = b * gain;
          if (sat <= 24 && mx >= 140) {
            const targetMx = Math.min(cMx, Math.max(nr, ng, nb));
            const ratio = targetMx / (cMx || 1);
            const tR = cr * ratio;
            const tG = cg * ratio;
            const tB = cb * ratio;
            const k = m > 0.7 ? 0.75 : 0.5;
            nr = nr * (1 - k) + tR * k;
            ng = ng * (1 - k) + tG * k;
            nb = nb * (1 - k) + tB * k;
          }
          buf[idx] = Math.max(0, Math.min(255, Math.round(nr)));
          buf[idx + 1] = Math.max(0, Math.min(255, Math.round(ng)));
          buf[idx + 2] = Math.max(0, Math.min(255, Math.round(nb)));
        }
      }
    }
  }
}

async function extractMehendiLayers() {
  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  }

  const { data, info } = await sharp(SRC_PATH)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info; // 1024 x 764

  const isOuterBg = (r, g, b) => {
    const dr = Math.abs(r - 251);
    const dg = Math.abs(g - 247);
    const db = Math.abs(b - 239);
    return dr <= 11 && dg <= 11 && db <= 13 && r >= 238 && g >= 234 && b >= 224;
  };

  const isStrictStudioBg = (r, g, b) => {
    return (
      r >= 245 &&
      r <= 255 &&
      g >= 241 &&
      g <= 253 &&
      b >= 231 &&
      b <= 245 &&
      r - b <= 20
    );
  };

  // 1. Edge flood-fill for outer background (protect Vaishali's lower patterned skirt hem)
  const bgMask = new Uint8Array(width * height);
  const queue = [];

  for (let x = 0; x < width; x++) {
    queue.push(x);
    if (x < 440 || x > 815) {
      queue.push((height - 1) * width + x);
    }
  }
  for (let y = 0; y < height; y++) {
    queue.push(y * width, y * width + (width - 1));
  }

  let head = 0;
  while (head < queue.length) {
    const pos = queue[head++];
    if (bgMask[pos]) continue;
    const x = pos % width;
    const y = (pos - x) / width;
    const idx = pos * channels;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];

    // Protect Vaishali's lower patterned skirt hem AND Rishabh's floral jacket cuffs (y=325..390, x=535..580) from outer flood-fill
    const isSkirtHem = y > 700 && x >= 440 && x <= 815;
    const isGroomCuff = y >= 325 && y <= 395 && x >= 535 && x <= 575;
    const allow = isSkirtHem || isGroomCuff ? false : isOuterBg(r, g, b);
    if (!allow) continue;

    bgMask[pos] = 1;
    if (x > 0 && !bgMask[pos - 1]) queue.push(pos - 1);
    if (x < width - 1 && !bgMask[pos + 1]) queue.push(pos + 1);
    if (y > 0 && !bgMask[pos - width]) queue.push(pos - width);
    if (y < height - 1 && !bgMask[pos + width]) queue.push(pos + width);
  }

  // 2. Flood-fill trapped background pockets between limbs/bodies
  const trappedSeeds = [
    [455, 530],
    [455, 550],
    [525, 575],
    [530, 590],
    [705, 510],
    [740, 460],
    [740, 470],
    [495, 395],
  ];
  for (const [sx, sy] of trappedSeeds) {
    const startPos = sy * width + sx;
    if (bgMask[startPos]) continue;
    const sIdx = startPos * channels;
    if (!isStrictStudioBg(data[sIdx], data[sIdx + 1], data[sIdx + 2])) continue;
    const q2 = [startPos];
    let h2 = 0;
    while (h2 < q2.length) {
      const p = q2[h2++];
      if (bgMask[p]) continue;
      const px = p % width;
      const py = (p - px) / width;
      if (py < 300 || py > 630 || px < 380 || px > 780) continue;
      const idx = p * channels;
      if (!isStrictStudioBg(data[idx], data[idx + 1], data[idx + 2])) continue;
      bgMask[p] = 1;
      if (px > 0) q2.push(p - 1);
      if (px < width - 1) q2.push(p + 1);
      if (py > 0) q2.push(p - width);
      if (py < height - 1) q2.push(p + width);
    }
  }

  // 3. Build clean master RGBA with soft 1.5px anti-aliased edge decontamination
  const masterRgba = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const pos = y * width + x;
      const srcIdx = pos * channels;
      const dstIdx = pos * 4;
      let r = data[srcIdx];
      let g = data[srcIdx + 1];
      let b = data[srcIdx + 2];

      if (bgMask[pos]) {
        masterRgba[dstIdx] = r;
        masterRgba[dstIdx + 1] = g;
        masterRgba[dstIdx + 2] = b;
        masterRgba[dstIdx + 3] = 0;
        continue;
      }

      let bgNeighbors1 = 0;
      let bgNeighbors2 = 0;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            if (bgMask[ny * width + nx]) {
              if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) bgNeighbors1++;
              bgNeighbors2++;
            }
          }
        }
      }

      let alpha = 255;
      if (bgNeighbors1 > 0) {
        const dist = Math.sqrt(
          (r - 251) * (r - 251) + (g - 247) * (g - 247) + (b - 239) * (b - 239)
        );
        if (dist < 45) {
          alpha = Math.max(0, Math.min(255, Math.round((dist / 45) * 235)));
        } else if (dist < 110 && bgNeighbors1 >= 2) {
          alpha = Math.round(255 * 0.84);
        }
        if (alpha > 0 && alpha < 245 && dist < 140) {
          const factor = (255 - alpha) / 255;
          r = Math.max(0, Math.min(255, Math.round((r - 251 * factor) / (1 - factor || 1))));
          g = Math.max(0, Math.min(255, Math.round((g - 247 * factor) / (1 - factor || 1))));
          b = Math.max(0, Math.min(255, Math.round((b - 239 * factor) / (1 - factor || 1))));
        }
      } else if (bgNeighbors2 >= 4) {
        const dist = Math.sqrt(
          (r - 251) * (r - 251) + (g - 247) * (g - 247) + (b - 239) * (b - 239)
        );
        if (dist < 28) alpha = 180;
      }

      masterRgba[dstIdx] = r;
      masterRgba[dstIdx + 1] = g;
      masterRgba[dstIdx + 2] = b;
      masterRgba[dstIdx + 3] = alpha;
    }
  }

  // ---------------------------------------------------------------------------
  // LAYER A: CALLIGRAPHY TITLE ("Rish & Vaishu's Mehendi")
  // ---------------------------------------------------------------------------
  const titleCrop = { left: 36, top: 44, width: 410, height: 232 };
  const titleBuf = Buffer.alloc(titleCrop.width * titleCrop.height * 4);
  for (let ty = 0; ty < titleCrop.height; ty++) {
    for (let tx = 0; tx < titleCrop.width; tx++) {
      const sx = titleCrop.left + tx;
      const sy = titleCrop.top + ty;
      const sIdx = (sy * width + sx) * channels;
      const dIdx = (ty * titleCrop.width + tx) * 4;
      const r = data[sIdx];
      const g = data[sIdx + 1];
      const b = data[sIdx + 2];

      const dist = Math.sqrt(
        (r - 251) * (r - 251) + (g - 247) * (g - 247) + (b - 239) * (b - 239)
      );
      let a = 0;
      if (dist > 16) {
        a = Math.min(255, Math.round(((dist - 16) / 48) * 255));
      }
      let nr = r,
        ng = g,
        nb = b;
      if (a > 0 && a < 250) {
        const f = a / 255;
        nr = Math.max(0, Math.min(255, Math.round((r - 251 * (1 - f)) / f)));
        ng = Math.max(0, Math.min(255, Math.round((g - 247 * (1 - f)) / f)));
        nb = Math.max(0, Math.min(255, Math.round((b - 239 * (1 - f)) / f)));
      }
      titleBuf[dIdx] = nr;
      titleBuf[dIdx + 1] = ng;
      titleBuf[dIdx + 2] = nb;
      titleBuf[dIdx + 3] = a;
    }
  }

  // ---------------------------------------------------------------------------
  // LAYER B..E SEPARATION
  // ---------------------------------------------------------------------------
  const dholakBuf = Buffer.alloc(width * height * 4);
  const cushionsBuf = Buffer.alloc(width * height * 4);
  const groomBuf = Buffer.alloc(width * height * 4);
  const brideArtistsBuf = Buffer.alloc(width * height * 4);

  const isDholakOrFlowerPixel = (x, y, r, g, b, a) => {
    if (a < 15) return false;
    if (x > 460 || y < 598) return false;

    const isSageKurti =
      y < 715 &&
      g > r + 18 &&
      g >= b &&
      r >= 95 &&
      r <= 215 &&
      g >= 135 &&
      g <= 230 &&
      Math.abs(g - b) < 35;
    if (isSageKurti) return false;

    // Exclude peach leg corner peeking above top of right dholak
    if (x >= 265 && x <= 335 && y < 626 && r - b < 110) return false;

    // Exclude center V-gap between the two drumheads above y=628
    if (y < 628 && x > 180 && x < 295) return false;
    if (y < 620 && x > 380) return false;

    // Exclude skirt hem & blue rug at bottom-right edge of dholaks
    if (x > 410 && y > 710) {
      const isBlueRug = b > r + 6;
      const isLightSkirt = r > 160 && g > 155 && b > 150 && Math.abs(r - b) < 35;
      if (isBlueRug || isLightSkirt) return false;
    }
    if (x > 450 && y > 625) return false;

    return true;
  };

  const isCushionPixel = (x, y, r, g, b, a) => {
    if (a < 15) return false;
    if (y < 628) return false;

    const leftEdgeX = 824 + Math.max(0, (y - 668) * 0.17);
    if (x < leftEdgeX) return false;
    if (y < 658 && x < 888) return false;

    const isTealKurti = g > r + 20 && b > r + 12 && r < 165;
    if (isTealKurti) return false;

    const isChairSeat = x < 862 && y < 672 && b >= r && Math.abs(r - g) < 15 && r > 165;
    if (isChairSeat) return false;

    if (x < 846 && y > 715 && b > r + 10) return false;

    return true;
  };

  const isGroomPixel = (x, y, r, g, b, a) => {
    if (a < 15) return false;
    if (x < 380 || x > 636 || y < 85 || y > 625) return false;
    if (y < 268) return true;

    // Left Artist's dark brown hair & green shoulder on the left (x <= 452)
    if (y >= 290 && x <= 452) {
      const isSkyBlue = b > r + 20 && b > 170;
      const isKurta = r > 220 && g > 205 && b > 190 && Math.abs(r - b) < 38;
      if (!isSkyBlue && !(x >= 438 && y >= 410 && isKurta)) return false;
    }

    // Vaishali's hair & right shoulder / bodice / arm on the right (x >= 560)
    if (y >= 268 && x >= 560) {
      // Vaishali's hair (dark charcoal/black) & skin (warm peach r-b > 42)
      const isHair = r < 115 && g < 115 && b < 115;
      const isSkin = r > 175 && r - b > 42 && g < r - 8;
      if (isHair || isSkin) return false;

      // Upper-right visible sky-blue sleeve behind Vaishali's head (y < 385)
      const isSkyBlue = b > r + 18 && b > 165;
      if (isSkyBlue && y < 385) return true;

      // Include ALL of Rishabh's floral Nehru jacket & cream kurta left of Vaishali's shoulder/arm (x < 576 for y<460, x < 590 for y<520)
      if (x < 576 && y < 460) return true;
      const isKurta = r >= 218 && g >= 202 && b >= 186 && r - b <= 38;
      if (x < 590 && y < 520 && isKurta) return true;

      return false;
    }

    // Center zone (x: 452..560): Rishabh's Nehru jacket & kurta, EXCEPT where Left Artist's hands / Vaishali's forearm cross!
    if (y < 452) return true;

    if (y >= 452 && y <= 535) {
      // Foreground skin hands/arms and dark henna cone
      const isSkinOrCone = (r > 175 && r - b > 36 && g < r - 10) || r < 115;
      if (isSkinOrCone) return false;
      return true;
    }

    // Below y=535: Rishabh's grey trousers between Left Artist's skirt & Vaishali's skirt
    if (y > 535) {
      const isPants = r >= 185 && r <= 235 && Math.abs(r - b) <= 18 && g >= 180;
      if (isPants && x >= 455 && x <= 535) return true;
      return false;
    }
    return false;
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const pos = y * width + x;
      const idx = pos * 4;
      const r = masterRgba[idx];
      const g = masterRgba[idx + 1];
      const b = masterRgba[idx + 2];
      const a = masterRgba[idx + 3];
      if (a === 0) continue;

      if (x >= 35 && x <= 446 && y >= 42 && y <= 276) continue;

      if (isDholakOrFlowerPixel(x, y, r, g, b, a)) {
        dholakBuf[idx] = r;
        dholakBuf[idx + 1] = g;
        dholakBuf[idx + 2] = b;
        dholakBuf[idx + 3] = a;
        continue;
      }

      if (isCushionPixel(x, y, r, g, b, a)) {
        cushionsBuf[idx] = r;
        cushionsBuf[idx + 1] = g;
        cushionsBuf[idx + 2] = b;
        cushionsBuf[idx + 3] = a;
        continue;
      }

      if (isGroomPixel(x, y, r, g, b, a)) {
        groomBuf[idx] = r;
        groomBuf[idx + 1] = g;
        groomBuf[idx + 2] = b;
        groomBuf[idx + 3] = a;
        continue;
      }

      brideArtistsBuf[idx] = r;
      brideArtistsBuf[idx + 1] = g;
      brideArtistsBuf[idx + 2] = b;
      brideArtistsBuf[idx + 3] = a;
    }
  }

  // Clean tiny dust islands from each layer
  removeTinyComponents(groomBuf, width, height, 400);
  removeTinyComponents(brideArtistsBuf, width, height, 250);
  removeTinyComponents(dholakBuf, width, height, 150);
  removeTinyComponents(cushionsBuf, width, height, 150);

  // Remove the semi-transparent grey 'G' + crown watermark from Vaishali's skirt cleanly
  cleanSkirtWatermark(brideArtistsBuf, width, height);

  // Clean 4px underfill on Groom ONLY behind upper-shoulder overlap (y: 268..435) using sky-blue sleeve pixels
  const groomSnapshot = Buffer.from(groomBuf);
  for (let y = 268; y < 440; y++) {
    for (let x = 382; x < 636; x++) {
      const idx = (y * width + x) * 4;
      if (groomSnapshot[idx + 3] === 0 && brideArtistsBuf[idx + 3] > 0) {
        let foundIdx = -1;
        let bestDist = 999;
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
              const nIdx = (ny * width + nx) * 4;
              const nr = groomSnapshot[nIdx];
              const ng = groomSnapshot[nIdx + 1];
              const nb = groomSnapshot[nIdx + 2];
              // Only borrow sky-blue sleeve or light kurta colors (never brown hands!)
              const isCloth = nb >= nr - 15 && ng >= 170;
              if (groomSnapshot[nIdx + 3] > 200 && isCloth) {
                const d = dx * dx + dy * dy;
                if (d < bestDist) {
                  bestDist = d;
                  foundIdx = nIdx;
                }
              }
            }
          }
        }
        if (foundIdx >= 0) {
          groomBuf[idx] = groomSnapshot[foundIdx];
          groomBuf[idx + 1] = groomSnapshot[foundIdx + 1];
          groomBuf[idx + 2] = groomSnapshot[foundIdx + 2];
          groomBuf[idx + 3] = 255;
        }
      }
    }
  }

  const saveFullLayer = async (buf, w, h, name) => {
    await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
      .png()
      .toFile(path.join(OUT_DIR, `${name}.png`));
    await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
      .webp({ quality: 95 })
      .toFile(path.join(OUT_DIR, `${name}.webp`));
  };

  await saveFullLayer(titleBuf, titleCrop.width, titleCrop.height, 'mehendi-title');
  await saveFullLayer(groomBuf, width, height, 'mehendi-groom');
  await saveFullLayer(brideArtistsBuf, width, height, 'mehendi-bride-artists');
  await saveFullLayer(dholakBuf, width, height, 'mehendi-dholaks');
  await saveFullLayer(cushionsBuf, width, height, 'mehendi-cushions');

  const tealBg = await sharp({
    create: { width, height, channels: 4, background: { r: 24, g: 82, b: 82, alpha: 1 } },
  })
    .png()
    .toBuffer();

  const creamBg = await sharp({
    create: { width, height, channels: 4, background: { r: 255, g: 249, b: 245, alpha: 1 } },
  })
    .png()
    .toBuffer();

  const layers = [
    { input: path.join(OUT_DIR, 'mehendi-groom.png'), left: 0, top: 0 },
    { input: path.join(OUT_DIR, 'mehendi-bride-artists.png'), left: 0, top: 0 },
    { input: path.join(OUT_DIR, 'mehendi-dholaks.png'), left: 0, top: 0 },
    { input: path.join(OUT_DIR, 'mehendi-cushions.png'), left: 0, top: 0 },
    { input: path.join(OUT_DIR, 'mehendi-title.png'), left: titleCrop.left, top: titleCrop.top },
  ];

  await sharp(tealBg)
    .composite(layers)
    .png()
    .toFile('C:/Users/anush/.gemini/antigravity/brain/1265f2b6-28bd-4c80-ba46-130310306333/scratch/mehendi_verify_teal.png');

  await sharp(creamBg)
    .composite(layers)
    .png()
    .toFile('C:/Users/anush/.gemini/antigravity/brain/1265f2b6-28bd-4c80-ba46-130310306333/scratch/mehendi_verify_cream.png');

  console.log('Successfully perfected and saved all 5 Mehendi layers.');
}

extractMehendiLayers().catch((err) => {
  console.error(err);
  process.exit(1);
});
