const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const SRC_PATH =
  'C:/Users/anush/.gemini/antigravity/brain/1265f2b6-28bd-4c80-ba46-130310306333/.user_uploaded/media_1796483707549_9bf788ad.jpg';
const OUT_DIR = path.resolve('public/assets/pheras');
const SCRATCH_DIR =
  'C:/Users/anush/.gemini/antigravity/brain/1265f2b6-28bd-4c80-ba46-130310306333/scratch';

/**
 * Removes the translucent white 4-pointed diamond watermark at bottom-right
 * (~cx=982, cy=528) without altering bright mogra flower pearls.
 */
function removeCornerStarWatermark(buf, width, height, channels) {
  const cx = 982;
  const cy = 528;
  const rx = 18;
  const ry = 18;
  for (let y = cy - 20; y <= cy + 20; y++) {
    if (y < 0 || y >= height) continue;
    for (let x = cx - 20; x <= cx + 20; x++) {
      if (x < 0 || x >= width) continue;
      // Protect solid white mogra garland strands immediately to top-left (x <= 974, y <= 525)
      if (x <= 974 && y <= 525) continue;

      const dx = Math.abs(x - cx) / rx;
      const dy = Math.abs(y - cy) / ry;
      const starDist = Math.pow(dx, 0.72) + Math.pow(dy, 0.72);
      if (starDist > 1.08) continue;

      const idx = (y * width + x) * channels;
      const r = buf[idx];
      const g = buf[idx + 1];
      const b = buf[idx + 2];

      const mn = Math.min(r, g, b);
      if (mn < 64 || mn > 195) continue;

      const falloff = starDist <= 0.85 ? 1.0 : Math.max(0, (1.08 - starDist) / 0.23);
      const alpha = 0.48 * falloff;
      const denom = 1 - alpha;
      buf[idx] = Math.max(0, Math.min(255, Math.round((r - 255 * alpha) / denom)));
      buf[idx + 1] = Math.max(0, Math.min(255, Math.round((g - 255 * alpha) / denom)));
      buf[idx + 2] = Math.max(0, Math.min(255, Math.round((b - 255 * alpha) / denom)));
    }
  }
}

async function extractPherasLayers() {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  if (!fs.existsSync(SCRATCH_DIR)) fs.mkdirSync(SCRATCH_DIR, { recursive: true });

  const { data: rawData, info } = await sharp(SRC_PATH)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info; // 1024 x 571

  const data = Buffer.from(rawData);
  removeCornerStarWatermark(data, width, height, channels);

  const px = (x, y) => {
    const i = (y * width + x) * channels;
    return [data[i], data[i + 1], data[i + 2]];
  };

  // Detect Mandap dome & upper palm fronds so lanterns stay cleanly behind them
  const isMandapSpireOrPalm = (x, y) => {
    if (y >= 92 && x >= 395 && x <= 635) {
      // Smooth dome arch envelope
      const t = Math.max(0, (y - 92) / 90);
      const halfSpan = 10 + t * 112;
      if (Math.abs(x - 517) <= halfSpan) return true;
    }
    // Tall palm frond tops sit strictly below y=110 at x=215..368 and x=652..812
    if (y >= 110 && ((x >= 215 && x <= 368) || (x >= 652 && x <= 812))) {
      return true;
    }
    return false;
  };

  // ---------------------------------------------------------------------------
  // 1. EXTRACT HANGING GLASS LANTERNS, FAIRY LIGHTS & TASSEL GARLANDS (y: 0..232)
  // ---------------------------------------------------------------------------
  const lanternH = 234;
  const lanternsBuf = Buffer.alloc(width * lanternH * 4);
  for (let y = 0; y < lanternH; y++) {
    for (let x = 0; x < width; x++) {
      // Below y=106 only keep outer marigold & pearl tassels on far edges (x <= 32 or x >= 992)
      if (y > 106 && x > 32 && x < width - 32) continue;
      if (y > 229) continue;
      if (isMandapSpireOrPalm(x, y)) continue;

      const [r, g, b] = px(x, y);
      const mx = Math.max(r, g, b);
      // Deep midnight sky is [3, 9, 21] (maxRGB <= 24, b > r)
      const isNightSky = b >= r && mx <= 26;
      if (isNightSky) continue;

      // Soft warm glow extraction
      const alpha = Math.min(255, Math.max(0, Math.round(((mx - 24) / 48) * 255)));
      if (alpha > 8) {
        const f = alpha / 255;
        const dIdx = (y * width + x) * 4;
        lanternsBuf[dIdx] = Math.min(255, Math.round(r / Math.max(0.32, f)));
        lanternsBuf[dIdx + 1] = Math.min(255, Math.round(g / Math.max(0.32, f)));
        lanternsBuf[dIdx + 2] = Math.min(255, Math.round(b / Math.max(0.32, f)));
        lanternsBuf[dIdx + 3] = alpha;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. EXTRACT SACRED AGNI FIRE FLAME (x: 472..528, y: 394..460)
  // ---------------------------------------------------------------------------
  const fireBuf = Buffer.alloc(width * height * 4);
  for (let y = 394; y <= 460; y++) {
    for (let x = 472; x <= 528; x++) {
      const [r, g, b] = px(x, y);
      // Warm luminous Agni flame (orange/gold/bright core) over Havan Kund
      // Exclude Rishabh's cool white dupatta (`b > 175 && r - b < 35`) except at fiery bright core (`y >= 412 && x >= 484 && x <= 518`)
      const dx = (x - 500) / 22;
      const dy = (y - 434) / 26;
      const oval = dx * dx + dy * dy;
      if (oval > 1.15) continue;

      const isFireWarm = r >= 205 && g >= 95 && r - b >= 45;
      const isWhiteCore = y >= 435 && y <= 457 && x >= 488 && x <= 512 && r >= 235 && g >= 185;
      if (!isFireWarm && !isWhiteCore) continue;

      const edgeAlpha = oval <= 0.65 ? 1 : Math.max(0, (1.15 - oval) / 0.5);
      const lum = Math.min(1, Math.max(0, (r - 175) / 70));
      const alpha = Math.round(255 * edgeAlpha * Math.max(0.45, lum));
      if (alpha > 10) {
        const dIdx = (y * width + x) * 4;
        fireBuf[dIdx] = r;
        fireBuf[dIdx + 1] = g;
        fireBuf[dIdx + 2] = b;
        fireBuf[dIdx + 3] = alpha;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. NIGHTTIME PHERAS BACKDROP (Deep Rich Midnight Sky + Cleaned Lantern/Fire Slots)
  // ---------------------------------------------------------------------------
  const backdropBuf = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      const dIdx = p * 4;
      const [r, g, b] = px(x, y);

      // Erase animated lanterns from backdrop cleanly to starry midnight sky
      if (y < lanternH && lanternsBuf[dIdx + 3] > 20) {
        backdropBuf[dIdx] = 2;
        backdropBuf[dIdx + 1] = 6;
        backdropBuf[dIdx + 2] = 16;
        backdropBuf[dIdx + 3] = 255;
        continue;
      }

      // Soft warm ember backdrop behind flickering Sacred Fire (so flicker reveals warm hearth glow!)
      if (fireBuf[dIdx + 3] > 30) {
        backdropBuf[dIdx] = Math.round(r * 0.45 + 145 * 0.55);
        backdropBuf[dIdx + 1] = Math.round(g * 0.45 + 68 * 0.55);
        backdropBuf[dIdx + 2] = Math.round(b * 0.45 + 22 * 0.55);
        backdropBuf[dIdx + 3] = 255;
        continue;
      }

      // Deepen dark midnight sky slightly ([3,9,21] -> crisp [2,6,16]) while preserving bright twinkling stars!
      if (y < 360 && b > r && Math.max(r, g, b) <= 24) {
        backdropBuf[dIdx] = Math.max(1, r - 1);
        backdropBuf[dIdx + 1] = Math.max(4, g - 3);
        backdropBuf[dIdx + 2] = Math.max(12, b - 5);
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

  await saveLayer(backdropBuf, width, height, 'pheras-backdrop');
  await saveLayer(lanternsBuf, width, lanternH, 'pheras-lanterns');
  await saveLayer(fireBuf, width, height, 'pheras-fire');

  // Verify composite + corner star cleanup
  const nightBg = await sharp({
    create: { width, height, channels: 4, background: { r: 2, g: 6, b: 16, alpha: 1 } },
  })
    .png()
    .toBuffer();

  await sharp(nightBg)
    .composite([
      { input: path.join(OUT_DIR, 'pheras-backdrop.png'), left: 0, top: 0 },
      { input: path.join(OUT_DIR, 'pheras-lanterns.png'), left: 0, top: 0 },
      { input: path.join(OUT_DIR, 'pheras-fire.png'), left: 0, top: 0 },
    ])
    .png()
    .toFile(path.join(SCRATCH_DIR, 'ph_verify_night.png'));

  await sharp(path.join(OUT_DIR, 'pheras-backdrop.png'))
    .extract({ left: width - 95, top: height - 90, width: 95, height: 90 })
    .png()
    .toFile(path.join(SCRATCH_DIR, 'ph_corner_clean.png'));

  console.log('Successfully extracted all 3 nighttime Pheras layers.');
}

extractPherasLayers().catch((err) => {
  console.error(err);
  process.exit(1);
});
