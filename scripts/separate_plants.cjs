const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

async function separatePlants() {
  const masterPath = 'public/assets/destination/dest-frame-clean.png';
  const { data, info } = await sharp(masterPath).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  console.log(`Analyzing frame ${width}x${height}...`);

  // We need to create:
  // 1. baseFrameNoVines: The master frame with hanging vines completely removed from background
  // 2. hangingVinesFull: Just the hanging vines in transparent canvas
  // 3. hangingVinesLeft: Left vine cluster (x < 512)
  // 4. hangingVinesRight: Right vine cluster (x >= 512)

  const baseFrameNoVines = Buffer.from(data);
  const hangingVinesFull = Buffer.alloc(width * height * 4);
  const hangingVinesLeft = Buffer.alloc(width * height * 4);
  const hangingVinesRight = Buffer.alloc(width * height * 4);

  // In the top region (y: 60 to 260, x: 120 to 904):
  // Let's identify the hanging vines.
  // The hanging vines have:
  // - Green leaves: G > R && G > B
  // - Pink small blossoms on vines: R > 170 && B > 120 && G < 140
  // - Stems: dark olive/brown tones hanging below the arch
  //
  // Where is the bottom edge of the stone arch?
  // Let's find the inner scalloped contour of the stone arch.
  // The stone arch is warm sandstone (R: 200-255, G: 160-230, B: 110-180, diff > 25, warm cream/gold).
  // The hanging vines hang BELOW the inner stone molding.

  // Let's mark hanging vine pixels:
  const isHangingVine = new Uint8Array(width * height);

  for (let y = 60; y < 260; y++) {
    for (let x = 110; x < width - 110; x++) {
      const idx = (y * width + x) * 4;
      const a = data[idx + 3];
      if (a < 30) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Green vine leaf
      const isGreen = (g > r + 8 && g > b + 8 && g > 55);
      // Pink blossom on hanging vine
      const isBlossom = (r > 165 && b > 115 && g < 155 && r > g + 25);
      // Olive/brown stem
      const isStem = (r > 70 && r < 160 && g > 70 && g < 160 && b < 100 && Math.abs(r - g) < 25);

      if (isGreen || isBlossom || isStem) {
        // Make sure it's hanging below/along the arch, not in the top spandrels
        // Spandrels are y < 75 or in the far corners
        if (y >= 70) {
          isHangingVine[y * width + x] = 1;
        }
      }
    }
  }

  // Also expand vine mask by 1px to catch antialiasing borders of leaves
  const vineMaskDilated = new Uint8Array(width * height);
  for (let y = 65; y < 255; y++) {
    for (let x = 115; x < width - 115; x++) {
      const i = y * width + x;
      if (isHangingVine[i]) {
        vineMaskDilated[i] = 1;
        continue;
      }
      // If neighbor is vine and pixel is not solid stone arch
      let nearVine = false;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (isHangingVine[(y + dy) * width + (x + dx)]) {
            nearVine = true;
            break;
          }
        }
        if (nearVine) break;
      }
      if (nearVine) {
        const idx = i * 4;
        const r = data[idx], g = data[idx+1], b = data[idx+2], a = data[idx+3];
        // If it's not the sandstone arch (sandstone has R > 200, G > 180, B > 130)
        if (a > 30 && !(r > 215 && g > 195 && b > 155)) {
          vineMaskDilated[i] = 1;
        }
      }
    }
  }

  let vineCount = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const idx = i * 4;

      if (vineMaskDilated[i]) {
        vineCount++;
        // Copy to hanging vines layer
        hangingVinesFull[idx] = data[idx];
        hangingVinesFull[idx + 1] = data[idx + 1];
        hangingVinesFull[idx + 2] = data[idx + 2];
        hangingVinesFull[idx + 3] = data[idx + 3];

        // Left cluster vs Right cluster
        if (x < 512) {
          hangingVinesLeft[idx] = data[idx];
          hangingVinesLeft[idx + 1] = data[idx + 1];
          hangingVinesLeft[idx + 2] = data[idx + 2];
          hangingVinesLeft[idx + 3] = data[idx + 3];
        } else {
          hangingVinesRight[idx] = data[idx];
          hangingVinesRight[idx + 1] = data[idx + 1];
          hangingVinesRight[idx + 2] = data[idx + 2];
          hangingVinesRight[idx + 3] = data[idx + 3];
        }

        // CRITICAL: ERASE from base frame so plants in the background are NOT visible!
        baseFrameNoVines[idx + 3] = 0;
      }
    }
  }

  console.log(`Separated ${vineCount} hanging vine pixels!`);

  const outDir = 'public/assets/destination';

  // 1. Save base frame with NO hanging vines in background
  await sharp(baseFrameNoVines, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(path.join(outDir, 'dest-frame-clean-novines.png'));

  await sharp(baseFrameNoVines, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-frame-clean-novines.webp'));

  await sharp(baseFrameNoVines, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-frame-clean-novines-2x.webp'));

  console.log('Saved dest-frame-clean-novines.webp & @2x (ZERO background vines!)');

  // 2. Save standalone hanging vines layer
  await sharp(hangingVinesFull, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-hanging.webp'));

  await sharp(hangingVinesFull, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-hanging-2x.webp'));

  // 3. Save Left and Right clusters for independent realistic swing
  await sharp(hangingVinesLeft, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-left.webp'));

  await sharp(hangingVinesLeft, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-left-2x.webp'));

  await sharp(hangingVinesRight, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-right.webp'));

  await sharp(hangingVinesRight, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-right-2x.webp'));

  console.log('Saved dest-vines-left & right webp assets!');

  // Generate a test composite of the base frame WITHOUT vines to verify it's clean
  const bg = await sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 251, g: 248, b: 242, alpha: 1 }
    }
  }).png().toBuffer();

  await sharp(bg)
    .composite([{ input: path.join(outDir, 'dest-frame-clean-novines.png') }])
    .png()
    .toFile(path.join(outDir, 'test-novines-preview.png'));

  console.log('Saved test-novines-preview.png');
}

separatePlants().catch(console.error);
