const sharp = require('sharp');
const fs = require('fs');

async function perfectClean() {
  const imgPath = 'public/assets/destination/dest-frame-landscape.png';
  const { data, info } = await sharp(imgPath).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  // Let's inspect rows 0 to 8 across x=0..width
  // Where is the top golden beam?
  // Let's find the top beam's Y position:
  for (let y = 0; y < 10; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx+1];
      const b = data[idx+2];
      const diff = Math.max(r, g, b) - Math.min(r, g, b);
      // The golden beam has warm gold color (diff > 15, R > 170, G > 140)
      // Any grey or near-grey at the very top (y <= 4) is checkerboard remnant
      if (y <= 5 && diff < 14) {
        data[idx + 3] = 0; // make completely transparent
      }
    }
  }

  // Clear any edge remnants at the far left (x < 7) and far right (x > 1016)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < 7; x++) {
      data[(y * width + x) * 4 + 3] = 0;
    }
    for (let x = 1016; x < width; x++) {
      data[(y * width + x) * 4 + 3] = 0;
    }
  }

  // Also clean the bottom 2px if there's any checkerboard
  for (let y = height - 2; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx+1];
      const b = data[idx+2];
      const diff = Math.max(r, g, b) - Math.min(r, g, b);
      if (diff < 12) {
        data[idx + 3] = 0;
      }
    }
  }

  // Save the perfected frame
  await sharp(data, { raw: { width, height, channels: 4 } })
    .png()
    .toFile('public/assets/destination/dest-frame-perfect.png');

  await sharp(data, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile('public/assets/destination/dest-frame-perfect.webp');

  // Also generate 2x ultra high resolution (2048 x 1152) for retina screens
  await sharp(data, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 96 })
    .toFile('public/assets/destination/dest-frame-perfect-2x.webp');

  await sharp(data, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .png()
    .toFile('public/assets/destination/dest-frame-perfect-2x.png');

  // Also generate a composite test preview
  const bg = await sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 227, g: 232, b: 216, alpha: 1 }
    }
  }).png().toBuffer();

  await sharp(bg)
    .composite([{ input: 'public/assets/destination/dest-frame-perfect.png' }])
    .png()
    .toFile('public/assets/destination/test-composite-perfect.png');

  console.log('Saved perfected frame and composite preview');
}

perfectClean().catch(console.error);
