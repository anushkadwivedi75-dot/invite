const sharp = require('sharp');
const path = require('path');

async function traceCleanArch() {
  const masterPath = 'public/assets/destination/dest-frame-clean.png';
  const { data, info } = await sharp(masterPath).raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  // Let's create:
  // 1. baseFramePure: 100% clean stone arch with ZERO hanging vines or floral crumbs below it!
  // 2. vinesSwingingFull: All hanging vines + little blossoms + foliage
  // 3. vinesSwingingLeft: Left vine cluster
  // 4. vinesSwingingRight: Right vine cluster

  const baseFrame = Buffer.from(data);
  const vinesFull = Buffer.alloc(width * height * 4);
  const vinesLeft = Buffer.alloc(width * height * 4);
  const vinesRight = Buffer.alloc(width * height * 4);

  // We want to find for each X in [120, width-120] the inner bottom edge of the stone arch molding.
  // The stone arch molding is at least 15px thick and has:
  // - Top gold border
  // - Sandstone fill (warm cream/gold: R > G > B, (R-B) in [25, 95])
  // - Dark inner border line (dark brown/bronze stroke: R: 80-150, G: 50-100, B: 20-70)
  //
  // Below that dark inner border line, any pixel is hanging vine / blossom!
  // Let's find for each X the Y of that dark inner border line.

  const archBottomY = new Int32Array(width).fill(0);

  for (let x = 110; x <= width - 110; x++) {
    // Scan downwards from y=30 to find the dark inner border of the arch
    let foundInnerBorder = false;
    let lastStoneY = 0;

    for (let y = 30; y < 240; y++) {
      const idx = (y * width + x) * 4;
      const r = data[idx], g = data[idx+1], b = data[idx+2], a = data[idx+3];
      if (a < 50) continue;

      // Check if it's the stone molding or dark inner border
      const isStone = (r > 150 && g > 120 && b > 70 && (r - b) > 20 && Math.abs(r - g) < 45);
      const isDarkBorder = (r > 60 && r < 165 && g > 40 && g < 125 && b < 80 && (r - b) > 15);

      if (isStone || isDarkBorder) {
        lastStoneY = y;
      } else if (lastStoneY > 0) {
        // We encountered a non-stone pixel after stone
        // If it's a green leaf (g > r) or pink blossom (r >> g), we've exited the arch!
        if ((g > r + 5 && g > b + 5) || (r > 160 && b > 110 && g < 160)) {
          archBottomY[x] = lastStoneY;
          foundInnerBorder = true;
          break;
        }
      }
    }

    if (!foundInnerBorder) {
      archBottomY[x] = lastStoneY;
    }
  }

  // Smooth the archBottomY profile to ensure no jagged drops
  const smoothedArchY = new Int32Array(width);
  for (let x = 110; x <= width - 110; x++) {
    let sum = 0;
    let count = 0;
    for (let dx = -3; dx <= 3; dx++) {
      const val = archBottomY[x + dx];
      if (val > 30) {
        sum += val;
        count++;
      }
    }
    smoothedArchY[x] = count > 0 ? Math.round(sum / count) : archBottomY[x];
  }

  // Now, for every X in [110, width-110]:
  // Every pixel at y > smoothedArchY[x] and y < 270 is a hanging vine/blossom!
  let separatedCount = 0;
  for (let x = 110; x <= width - 110; x++) {
    const cutY = smoothedArchY[x];
    if (cutY === 0) continue;

    for (let y = cutY + 1; y < 270; y++) {
      const idx = (y * width + x) * 4;
      const a = data[idx + 3];
      if (a > 10) {
        separatedCount++;
        // Copy to vines
        vinesFull[idx] = data[idx];
        vinesFull[idx + 1] = data[idx + 1];
        vinesFull[idx + 2] = data[idx + 2];
        vinesFull[idx + 3] = a;

        if (x < 512) {
          vinesLeft[idx] = data[idx];
          vinesLeft[idx + 1] = data[idx + 1];
          vinesLeft[idx + 2] = data[idx + 2];
          vinesLeft[idx + 3] = a;
        } else {
          vinesRight[idx] = data[idx];
          vinesRight[idx + 1] = data[idx + 1];
          vinesRight[idx + 2] = data[idx + 2];
          vinesRight[idx + 3] = a;
        }

        // ERASE completely from base frame
        baseFrame[idx + 3] = 0;
      }
    }
  }

  console.log(`Separated ${separatedCount} pixels from under the stone arch!`);

  const outDir = 'public/assets/destination';

  // 1. Save pure stone frame with ZERO hanging vines
  await sharp(baseFrame, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(path.join(outDir, 'dest-frame-pure-stone.png'));

  await sharp(baseFrame, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-frame-pure-stone.webp'));

  await sharp(baseFrame, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-frame-pure-stone-2x.webp'));

  // 2. Save full swinging hanging vines layer
  await sharp(vinesFull, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(path.join(outDir, 'dest-vines-swinging-pure.png'));

  await sharp(vinesFull, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-swinging-pure.webp'));

  await sharp(vinesFull, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-swinging-pure-2x.webp'));

  // 3. Save left and right clusters
  await sharp(vinesLeft, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-left-pure.webp'));

  await sharp(vinesLeft, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-left-pure-2x.webp'));

  await sharp(vinesRight, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-right-pure.webp'));

  await sharp(vinesRight, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-right-pure-2x.webp'));

  // Test composite on website background cream-100
  const bg = await sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 251, g: 248, b: 242, alpha: 1 }
    }
  }).png().toBuffer();

  await sharp(bg)
    .composite([{ input: path.join(outDir, 'dest-frame-pure-stone.png') }])
    .png()
    .toFile(path.join(outDir, 'test-pure-stone.png'));

  console.log('Saved test-pure-stone.png');
}

traceCleanArch().catch(console.error);
