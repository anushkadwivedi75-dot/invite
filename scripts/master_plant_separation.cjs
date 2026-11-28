const sharp = require('sharp');
const path = require('path');

async function masterPlantSeparation() {
  const masterPath = 'public/assets/destination/dest-frame-clean.png';
  const { data, info } = await sharp(masterPath).raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  console.log(`Starting master plant separation on ${width}x${height}...`);

  // We need:
  // 1. baseFrameClean: The architectural stone frame with ZERO hanging vines in background!
  // 2. vinesSwingingLeft: Left hanging vine cluster (x < 512)
  // 3. vinesSwingingRight: Right hanging vine cluster (x >= 512)
  // 4. vinesSwingingFull: Both clusters together

  const baseFrame = Buffer.from(data);
  const vinesLeft = Buffer.alloc(width * height * 4);
  const vinesRight = Buffer.alloc(width * height * 4);
  const vinesFull = Buffer.alloc(width * height * 4);

  // The hanging vines are located strictly in:
  // y: 65 to 260
  // Left cluster: x in [120, 480]
  // Right cluster: x in [544, 904]
  // In the center apex (x: 480..544), there are no hanging vines, just the golden crest.

  const isHangingVine = new Uint8Array(width * height);

  for (let y = 65; y < 265; y++) {
    for (let x = 120; x <= width - 120; x++) {
      const idx = (y * width + x) * 4;
      const a = data[idx + 3];
      if (a < 20) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Green vine leaf
      const isGreen = (g > r + 4 && g > b + 4 && g > 45);
      // Pink hanging blossoms
      const isPink = (r > 135 && b > 80 && g < 165 && (r - g) > 15);
      // Brown/olive hanging stem
      const isStem = (r > 40 && r < 170 && g > 40 && g < 160 && b < 110 && Math.abs(r - g) < 30);
      // Pale bud/highlight on vine
      const isBud = (r > 190 && g > 180 && b > 140 && Math.abs(r - g) < 20 && y > 80);

      if (isGreen || isPink || isStem || isBud) {
        // Exclude the solid sandstone arch moulding:
        // Sandstone arch has warm gold/cream tones: R in 200..255, G in 165..220, B in 115..170, with R-B in 35..90
        const isSandstoneArch = (r > 200 && g > 165 && b > 115 && (r - b) > 35 && (r - b) < 90 && Math.abs(r - g) < 45 && y < 90);
        if (!isSandstoneArch) {
          isHangingVine[y * width + x] = 1;
        }
      }
    }
  }

  // Dilate by 1px to capture anti-aliased leaf/stem edges
  const dilatedVines = new Uint8Array(width * height);
  for (let y = 66; y < 264; y++) {
    for (let x = 121; x < width - 121; x++) {
      const i = y * width + x;
      if (isHangingVine[i]) {
        dilatedVines[i] = 1;
        continue;
      }
      if (isHangingVine[i - 1] || isHangingVine[i + 1] || isHangingVine[i - width] || isHangingVine[i + width]) {
        const idx = i * 4;
        const r = data[idx], g = data[idx+1], b = data[idx+2], a = data[idx+3];
        // Only absorb if not solid sandstone arch
        const isArch = (r > 205 && g > 170 && b > 120 && (r - b) > 35 && y < 85);
        if (a > 20 && !isArch) {
          dilatedVines[i] = 1;
        }
      }
    }
  }

  // Transfer dilated vine pixels to vine layers and ERASE from base frame
  let vinePixelsCount = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const idx = i * 4;

      if (dilatedVines[i]) {
        vinePixelsCount++;

        // Full vines layer
        vinesFull[idx] = data[idx];
        vinesFull[idx + 1] = data[idx + 1];
        vinesFull[idx + 2] = data[idx + 2];
        vinesFull[idx + 3] = data[idx + 3];

        // Split into Left and Right clusters for independent swinging
        if (x < 512) {
          vinesLeft[idx] = data[idx];
          vinesLeft[idx + 1] = data[idx + 1];
          vinesLeft[idx + 2] = data[idx + 2];
          vinesLeft[idx + 3] = data[idx + 3];
        } else {
          vinesRight[idx] = data[idx];
          vinesRight[idx + 1] = data[idx + 1];
          vinesRight[idx + 2] = data[idx + 2];
          vinesRight[idx + 3] = data[idx + 3];
        }

        // ERASE from base frame so background has ZERO plants visible!
        baseFrame[idx + 3] = 0;
      }
    }
  }

  console.log(`Successfully extracted ${vinePixelsCount} vine pixels!`);

  const outDir = 'public/assets/destination';

  // 1. Base frame with NO vines in background (100% clean background)
  await sharp(baseFrame, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(path.join(outDir, 'dest-frame-arch-clean.png'));

  await sharp(baseFrame, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-frame-arch-clean.webp'));

  await sharp(baseFrame, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-frame-arch-clean-2x.webp'));

  // 2. Full swinging vines layer
  await sharp(vinesFull, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(path.join(outDir, 'dest-vines-swinging.png'));

  await sharp(vinesFull, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-swinging.webp'));

  await sharp(vinesFull, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-swinging-2x.webp'));

  // 3. Left hanging vines (for natural pendulum swinging)
  await sharp(vinesLeft, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-left.webp'));

  await sharp(vinesLeft, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-left-2x.webp'));

  // 4. Right hanging vines (for natural pendulum swinging)
  await sharp(vinesRight, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-right.webp'));

  await sharp(vinesRight, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-right-2x.webp'));

  // Composite check on cream-100: Base frame alone (verify zero vines in background)
  const bg = await sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 251, g: 248, b: 242, alpha: 1 }
    }
  }).png().toBuffer();

  await sharp(bg)
    .composite([{ input: path.join(outDir, 'dest-frame-arch-clean.png') }])
    .png()
    .toFile(path.join(outDir, 'test-clean-bg-alone.png'));

  // Composite check on cream-100: Base frame + swinging vines
  await sharp(bg)
    .composite([
      { input: path.join(outDir, 'dest-frame-arch-clean.png') },
      { input: path.join(outDir, 'dest-vines-swinging.png') }
    ])
    .png()
    .toFile(path.join(outDir, 'test-clean-recomposed.png'));

  console.log('Saved all clean frame and vine assets!');
}

masterPlantSeparation().catch(console.error);
