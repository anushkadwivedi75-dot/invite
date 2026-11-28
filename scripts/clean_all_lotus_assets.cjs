const sharp = require('sharp');
const path = require('path');

async function cleanAllLotusAssets() {
  const dir = 'public/assets/itinerary';

  // 1. Clean lotus-cursor.png / webp
  console.log('Cleaning lotus-cursor...');
  const cursorImg = sharp(path.join(dir, 'lotus-cursor.png'));
  const { data: cData, info: cInfo } = await cursorImg.raw().toBuffer({ resolveWithObject: true });
  const { width: cW, height: cH } = cInfo;

  for (let y = 0; y < cH; y++) {
    for (let x = 0; x < cW; x++) {
      const idx = (y * cW + x) * 4;
      const a = cData[idx + 3];
      if (a === 0) continue;

      const r = cData[idx];
      const g = cData[idx + 1];
      const b = cData[idx + 2];

      // Remove the stem stub at the bottom center (x: 115..135, y >= 160)
      if (y >= 160 && x >= 118 && x <= 135) {
        cData[idx + 3] = 0;
        continue;
      }

      // Remove stray floating pixels on right (x >= 180, y >= 160)
      if (y >= 160 && x >= 170) {
        cData[idx + 3] = 0;
        continue;
      }

      // Remove stray floating pixels at bottom left (x <= 30, y >= 180)
      if (y >= 180 && x <= 30) {
        cData[idx + 3] = 0;
        continue;
      }

      // If any pixel in lower 30% has olive/green or dark brown color (g > r || (r < 100 && g < 100 && b < 100))
      if (y > cH * 0.75) {
        if (g > r || (r < 110 && b < 80)) {
          cData[idx + 3] = 0;
          continue;
        }
      }
    }
  }

  await sharp(cData, { raw: { width: cW, height: cH, channels: 4 } })
    .png()
    .toFile(path.join(dir, 'lotus-cursor.png'));

  await sharp(cData, { raw: { width: cW, height: cH, channels: 4 } })
    .webp({ quality: 96 })
    .toFile(path.join(dir, 'lotus-cursor.webp'));

  console.log('Saved 100% stem-free lotus-cursor.png & .webp');

  // 2. Clean all other lotus flower assets (sm, side, mid, base)
  const otherFlowers = [
    'lotus-flower-sm',
    'lotus-flower-side',
    'lotus-flower-mid',
    'lotus-flower-base'
  ];

  for (const name of otherFlowers) {
    console.log(`Cleaning ${name}...`);
    const fPath = path.join(dir, `${name}.png`);
    const { data: fData, info: fInfo } = await sharp(fPath).raw().toBuffer({ resolveWithObject: true });
    const { width: fW, height: fH } = fInfo;

    for (let y = 0; y < fH; y++) {
      for (let x = 0; x < fW; x++) {
        const idx = (y * fW + x) * 4;
        const a = fData[idx + 3];
        if (a === 0) continue;

        const r = fData[idx];
        const g = fData[idx + 1];
        const b = fData[idx + 2];

        // Green / olive stem or sepal pixel: G > R + 3 || G > B + 10 || olive (G > 50 && B < 80 && R < 140)
        const isGreenStem = (g > r + 3 && g > b + 3) || (g > 45 && g > b + 12 && r < 140 && (r - g) < 20);
        // Dark brown dead stem
        const isDarkStem = (r < 80 && g < 80 && b < 60 && Math.abs(r - g) < 20);

        if (isGreenStem || isDarkStem) {
          fData[idx + 3] = 0;
        }
      }
    }

    await sharp(fData, { raw: { width: fW, height: fH, channels: 4 } })
      .png()
      .toFile(path.join(dir, `${name}.png`));

    await sharp(fData, { raw: { width: fW, height: fH, channels: 4 } })
      .webp({ quality: 96 })
      .toFile(path.join(dir, `${name}.webp`));

    console.log(`Saved clean ${name}.png & .webp`);
  }

  console.log('All lotus flower assets cleaned successfully!');
}

cleanAllLotusAssets().catch(console.error);
