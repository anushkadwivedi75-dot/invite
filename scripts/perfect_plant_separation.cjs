const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

async function perfectPlantSeparation() {
  const masterPath = 'public/assets/destination/dest-frame-clean.png';
  const { data, info } = await sharp(masterPath).raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  console.log(`Processing perfect plant separation on ${width}x${height}...`);

  // We will create:
  // 1. baseFrameClean: Arch + Pillars + Balustrade with ZERO hanging vines in background
  // 2. vinesHangingLeft: Left hanging vines
  // 3. vinesHangingRight: Right hanging vines
  // 4. vinesHangingFull: Full hanging vines layer

  const baseFrame = Buffer.from(data);
  const vinesFull = Buffer.alloc(width * height * 4);
  const vinesLeft = Buffer.alloc(width * height * 4);
  const vinesRight = Buffer.alloc(width * height * 4);

  // Let's find for each X in [110, 914] where the arch stone molding ends.
  // The stone arch molding is defined by sandstone tones (warm gold/cream: R > G && G > B, diff > 20, R > 150)
  // followed by a dark inner border stroke (dark brown/ochre: R: 90-160, G: 50-110, B: 20-70).
  // Below that dark inner stroke, the hanging vines begin!

  // Let's map each pixel in y: 50..260, x: 110..914:
  // If it is a leaf, flower blossom, or hanging stem, copy to vines and ERASE from baseFrame!

  let extractedCount = 0;

  for (let y = 50; y < 265; y++) {
    for (let x = 110; x < width - 110; x++) {
      const idx = (y * width + x) * 4;
      const a = data[idx + 3];
      if (a < 20) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // 1. Green leaf: (g > r + 5 && g > b + 5 && g > 50)
      const isGreen = (g > r + 6 && g > b + 6 && g > 50);

      // 2. Pink blossom on hanging vines: (r > 150 && b > 100 && g < 155 && r > g + 20)
      const isBlossom = (r > 150 && b > 100 && g < 155 && r > g + 20);

      // 3. Brown / olive stem or leaf shadow:
      const isStem = (r > 50 && r < 160 && g > 50 && g < 160 && b < 100 && Math.abs(r - g) < 30);

      // 4. White / cream tiny floral buds:
      const isBud = (r > 210 && g > 200 && b > 170 && Math.abs(r - g) < 15 && (r - b) > 25 && y > 90);

      // Hanging elements only hang below y=68 in the center or y=80 towards the sides
      // Let's make sure we don't erase the top horizontal beam or spandrel corners
      const isUnderArch = (y >= 68 && x >= 120 && x <= width - 120);

      if (isUnderArch && (isGreen || isBlossom || isStem || isBud)) {
        extractedCount++;

        // Copy to vines layers
        vinesFull[idx] = r;
        vinesFull[idx + 1] = g;
        vinesFull[idx + 2] = b;
        vinesFull[idx + 3] = a;

        if (x < 512) {
          vinesLeft[idx] = r;
          vinesLeft[idx + 1] = g;
          vinesLeft[idx + 2] = b;
          vinesLeft[idx + 3] = a;
        } else {
          vinesRight[idx] = r;
          vinesRight[idx + 1] = g;
          vinesRight[idx + 2] = b;
          vinesRight[idx + 3] = a;
        }

        // ERASE from base frame
        baseFrame[idx + 3] = 0;
      }
    }
  }

  // Second pass: Clean any remaining floating crumbs / specks under the arch (isolated small pixels)
  for (let y = 80; y < 260; y++) {
    for (let x = 130; x < width - 130; x++) {
      const idx = (y * width + x) * 4;
      if (baseFrame[idx + 3] > 0) {
        // Count how many neighbors within 3px are non-transparent
        let solidNeighbors = 0;
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (baseFrame[((y + dy) * width + (x + dx)) * 4 + 3] > 50) {
              solidNeighbors++;
            }
          }
        }
        // If it's a floating speck (fewer than 12 solid neighbors out of 49)
        if (solidNeighbors < 14) {
          // Copy to vines if it has color
          vinesFull[idx] = baseFrame[idx];
          vinesFull[idx + 1] = baseFrame[idx + 1];
          vinesFull[idx + 2] = baseFrame[idx + 2];
          vinesFull[idx + 3] = baseFrame[idx + 3];

          if (x < 512) {
            vinesLeft[idx] = baseFrame[idx];
            vinesLeft[idx + 1] = baseFrame[idx + 1];
            vinesLeft[idx + 2] = baseFrame[idx + 2];
            vinesLeft[idx + 3] = baseFrame[idx + 3];
          } else {
            vinesRight[idx] = baseFrame[idx];
            vinesRight[idx + 1] = baseFrame[idx + 1];
            vinesRight[idx + 2] = baseFrame[idx + 2];
            vinesRight[idx + 3] = baseFrame[idx + 3];
          }

          baseFrame[idx + 3] = 0;
        }
      }
    }
  }

  console.log(`Extracted ${extractedCount} vine pixels and cleaned floating specks!`);

  const outDir = 'public/assets/destination';

  // 1. Save base frame with NO hanging vines in background
  await sharp(baseFrame, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(path.join(outDir, 'dest-frame-novines.png'));

  await sharp(baseFrame, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-frame-novines.webp'));

  await sharp(baseFrame, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 96 })
    .toFile(path.join(outDir, 'dest-frame-novines-2x.webp'));

  // 2. Save standalone hanging vines layer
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

  // 3. Save Left and Right clusters for independent swinging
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

  // Composite check: Base frame without vines on cream-100
  const bg = await sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 251, g: 248, b: 242, alpha: 1 }
    }
  }).png().toBuffer();

  await sharp(bg)
    .composite([{ input: path.join(outDir, 'dest-frame-novines.png') }])
    .png()
    .toFile(path.join(outDir, 'test-novines-perfect.png'));

  // Composite check: Base frame + swinging vines
  await sharp(bg)
    .composite([
      { input: path.join(outDir, 'dest-frame-novines.png') },
      { input: path.join(outDir, 'dest-vines-swinging.png') }
    ])
    .png()
    .toFile(path.join(outDir, 'test-recomposed.png'));

  console.log('Successfully saved all assets and test previews!');
}

perfectPlantSeparation().catch(console.error);
