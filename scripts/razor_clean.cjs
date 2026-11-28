const sharp = require('sharp');
const fs = require('fs');

async function razorClean() {
  const imgPath = 'public/assets/destination/dest-frame-landscape.png';
  const { data, info } = await sharp(imgPath).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;

      // 1. Clean the top region above horizontal cornice (y < 3)
      // Note: Center ornamental finial extends up to y=0 between x=495 and x=529
      if (y < 3) {
        if (x < 494 || x > 530) {
          data[idx + 3] = 0;
        }
      }

      // 2. Clean top-left outer space outside rectangular border (x < 85, y < 178)
      if (x < 85 && y < 178) {
        data[idx + 3] = 0;
      }

      // 3. Clean top-right outer space outside rectangular border (x > 938, y < 178)
      if (x > 938 && y < 178) {
        data[idx + 3] = 0;
      }

      // 4. Far left (x < 7) and far right (x > 1016)
      if (x < 7 || x > 1016) {
        data[idx + 3] = 0;
      }

      // 5. Very bottom edge (y > 574)
      if (y > 574) {
        data[idx + 3] = 0;
      }
    }
  }

  // Save the master razor-clean frame
  await sharp(data, { raw: { width, height, channels: 4 } })
    .png()
    .toFile('public/assets/destination/dest-frame-clean.png');

  await sharp(data, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile('public/assets/destination/dest-frame-clean.webp');

  // Save 2x version (2048 x 1152) for retina screens
  await sharp(data, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .webp({ quality: 96 })
    .toFile('public/assets/destination/dest-frame-clean-2x.webp');

  await sharp(data, { raw: { width, height, channels: 4 } })
    .resize(2048, 1152, { kernel: 'lanczos3' })
    .png()
    .toFile('public/assets/destination/dest-frame-clean-2x.png');

  // Generate composite test preview
  const bg = await sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 227, g: 232, b: 216, alpha: 1 }
    }
  }).png().toBuffer();

  await sharp(bg)
    .composite([{ input: 'public/assets/destination/dest-frame-clean.png' }])
    .png()
    .toFile('public/assets/destination/test-composite-clean.png');

  console.log('Saved razor-clean frame and test preview');
}

razorClean().catch(console.error);
