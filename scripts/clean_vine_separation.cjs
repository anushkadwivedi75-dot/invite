const sharp = require('sharp');
const path = require('path');

async function cleanVineSeparation() {
  const masterPath = 'public/assets/destination/dest-frame-clean.png';
  const { data, info } = await sharp(masterPath).raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  console.log(`Running clean vine separation on ${width}x${height}...`);

  // We want to separate the hanging vines with 100% completeness:
  // Green leaves + pink blossoms + stems
  // And leave the stone arch 100% intact and clean!

  const baseFrame = Buffer.from(data);
  const vinesFull = Buffer.alloc(width * height * 4);
  const vinesLeft = Buffer.alloc(width * height * 4);
  const vinesRight = Buffer.alloc(width * height * 4);

  // Mask: 1 = hanging vine
  const isVine = new Uint8Array(width * height);

  // 1. Mark all core vine pixels (green leaves and pink blossoms under arch)
  for (let y = 65; y < 270; y++) {
    for (let x = 110; x < width - 110; x++) {
      const idx = (y * width + x) * 4;
      const a = data[idx + 3];
      if (a < 30) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Green leaf
      const isGreen = (g > r + 4 && g > b + 4 && g > 45);
      // Pink blossom
      const isPink = (r > 140 && b > 85 && g < 165 && (r - g) > 15);
      // Olive/brown stem
      const isStem = (r > 50 && r < 170 && g > 45 && g < 160 && b < 110 && Math.abs(r - g) < 35 && (r - b) > 10);
      // White/cream bud
      const isBud = (r > 200 && g > 190 && b > 160 && y > 85);

      // We only target pixels under the arch (not spandrels at y < 65 or outer pillars)
      if (isGreen || isPink || isStem || isBud) {
        // Double check it's not the sandstone arch (sandstone: R > 215, G > 185, B > 135, diff in 30..80)
        const isSolidSandstone = (r > 215 && g > 180 && b > 130 && (r - b) > 35 && (r - b) < 85 && Math.abs(r - g) < 40);
        if (!isSolidSandstone || y > 100) {
          isVine[y * width + x] = 1;
        }
      }
    }
  }

  // 2. Flood fill / expand vine mask to catch all connecting pixels (anti-aliasing, tiny stems)
  // Run 3 iterations of dilation strictly on non-sandstone pixels
  for (let iter = 0; iter < 3; iter++) {
    const toAdd = [];
    for (let y = 68; y < 270; y++) {
      for (let x = 110; x < width - 110; x++) {
        const i = y * width + x;
        if (isVine[i]) continue;
        const idx = i * 4;
        if (data[idx + 3] < 30) continue;

        // Check 4-neighbors
        if (isVine[i - 1] || isVine[i + 1] || isVine[i - width] || isVine[i + width]) {
          const r = data[idx], g = data[idx+1], b = data[idx+2];
          // Don't bleed into the main sandstone arch
          const isMainSandstone = (r > 210 && g > 175 && b > 125 && (r - b) > 35 && (r - b) < 85);
          if (!isMainSandstone || y > 130) {
            toAdd.push(i);
          }
        }
      }
    }
    for (const i of toAdd) isVine[i] = 1;
  }

  // 3. Transfer vine pixels to vines layers and ERASE from base frame
  let totalVines = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const idx = i * 4;

      if (isVine[i]) {
        totalVines++;
        vinesFull[idx] = data[idx];
        vinesFull[idx + 1] = data[idx + 1];
        vinesFull[idx + 2] = data[idx + 2];
        vinesFull[idx + 3] = data[idx + 3];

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

        // ERASE from base frame
        baseFrame[idx + 3] = 0;
      }
    }
  }

  console.log(`Separated ${totalVines} vine pixels!`);

  const outDir = 'public/assets/destination';

  // Save clean base frame (NO hanging vines in background!)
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

  // Save full hanging vines
  await sharp(vinesFull, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(path.join(outDir, 'dest-vines-hanging.png'));

  await sharp(vinesFull, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-hanging.webp'));

  await sharp(vinesFull, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-hanging-2x.webp'));

  // Save left & right clusters
  await sharp(vinesLeft, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-left.webp'));

  await sharp(vinesLeft, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-left-2x.webp'));

  await sharp(vinesRight, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-right.webp'));

  await sharp(vinesRight, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-vines-right-2x.webp'));

  // Composite test: Base frame on cream-100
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
    .toFile(path.join(outDir, 'test-arch-clean-preview.png'));

  console.log('Saved test-arch-clean-preview.png');
}

cleanVineSeparation().catch(console.error);
