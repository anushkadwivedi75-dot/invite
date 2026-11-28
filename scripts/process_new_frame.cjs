const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const imgPath = 'C:/Users/anush/.gemini/antigravity/brain/1265f2b6-28bd-4c80-ba46-130310306333/.user_uploaded/media_1795874918369_4cd5f1dd.jpg';

async function processFrame() {
  const image = sharp(imgPath);
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  console.log(`Processing image ${width}x${height}...`);

  // Mask: 0 = transparent, 255 = opaque artwork
  const mask = new Uint8Array(width * height).fill(255);

  function isCheckerColor(r, g, b) {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const diff = max - min;
    // Greyscale checkerboard: diff is very small (<= 8) and brightness is high (>= 155)
    return diff <= 8 && min >= 155;
  }

  // 1. Initial pass: identify all checkerboard pixels
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      if (isCheckerColor(r, g, b)) {
        mask[y * width + x] = 0;
      }
    }
  }

  // 2. Also remove any grey halo along edges of checkerboard
  // If a pixel has diff <= 12 and min >= 170 and touches transparency, set its alpha lower
  const refinedAlpha = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      if (mask[i] === 0) {
        refinedAlpha[i] = 0;
        continue;
      }

      const idx = i * channels;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const diff = max - min;

      // Check if any neighbor within 2px is transparent
      let nearTrans = false;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            if (mask[ny * width + nx] === 0) {
              nearTrans = true;
              break;
            }
          }
        }
        if (nearTrans) break;
      }

      if (nearTrans && diff <= 12 && min >= 165) {
        // Soft fringe transition
        refinedAlpha[i] = Math.max(0, Math.min(255, (diff - 4) * 30));
      } else {
        refinedAlpha[i] = 255;
      }
    }
  }

  // 3. Construct 4-channel RGBA buffer
  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const srcIdx = i * channels;
    const dstIdx = i * 4;
    rgba[dstIdx] = data[srcIdx];
    rgba[dstIdx + 1] = data[srcIdx + 1];
    rgba[dstIdx + 2] = data[srcIdx + 2];
    rgba[dstIdx + 3] = refinedAlpha[i];
  }

  // Output directory
  const outDir = path.resolve('public/assets/destination');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  // 4. Save clean transparent frame (1024x576)
  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(path.join(outDir, 'dest-frame-landscape.png'));

  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .webp({ quality: 95 })
    .toFile(path.join(outDir, 'dest-frame-landscape.webp'));

  console.log('Saved dest-frame-landscape.png & .webp');

  // 5. Save High-Res 2x version (2048x1152) for crisp rendering on retina/4K displays
  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 95 })
    .toFile(path.join(outDir, 'dest-frame-landscape-2x.webp'));

  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .png()
    .toFile(path.join(outDir, 'dest-frame-landscape-2x.png'));

  console.log('Saved dest-frame-landscape-2x.webp & .png');
}

processFrame().catch(console.error);
